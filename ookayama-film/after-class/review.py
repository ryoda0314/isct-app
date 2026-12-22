"""Delivery checks run on the encoded MP4, with no dependency on source renders."""
from pathlib import Path
import os,sys,json,subprocess,re
import numpy as np
from master import exe,measure

def decode(path,fps,seconds=202):
 meta=subprocess.run([exe,'-hide_banner','-i',str(path)],capture_output=True).stderr.decode('utf-8','replace')
 assert 'Duration: 00:03:22.00' in meta and f'{fps} fps' in meta,meta
 assert 'Audio: aac' in meta and '48000 Hz, stereo' in meta
 assert ('1920x1080' in meta or '1280x720' in meta) and 'Video: h264' in meta
 assert meta.count('Chapter #')==10
 with open(path,'rb') as source:
  # Inspect top-level MP4 boxes rather than searching a fixed-size byte window.
  boxes=[]
  while True:
   off=source.tell()
   data=source.read(8)
   if len(data)!=8:break
   extent=int.from_bytes(data[:4],'big')
   if extent==1:extent=int.from_bytes(source.read(8),'big')
   assert extent>=8
   boxes.append(data[4:])
   if data[4:]==b'mdat':break
   source.seek(off+extent)
  assert boxes.index(b'moov')<boxes.index(b'mdat')
 assert 'bt709' in meta,meta
 titles=re.findall(r'^title=(.+)$',Path('chapters.ffmeta').read_text(encoding='utf8'),re.M)
 assert len(titles)==10 and all(t in meta for t in titles),meta
 spans=[(int(a)/1000,int(b)/1000) for a,b in re.findall(r'^START=(\d+)\s+END=(\d+)',Path('chapters.ffmeta').read_text(encoding='utf8'),re.M)]
 actual=[(float(a),float(b)) for a,b in re.findall(r'Chapter #[^:]+:[^:]+: start ([\d.]+), end ([\d.]+)',meta)]
 assert len(actual)==len(spans)==10 and np.allclose(actual,spans,rtol=0,atol=.001),actual
 # Decode every picture through the H.264 decoder. Also decode both audio
 # channels and check for gaps rather than just trusting the MP4 duration.
 stem=Path(path).stem
 tmp=Path('work')/(stem+'.decoded.f32')
 w,h=160,90
 cmd=[exe,'-v','error','-xerror','-y','-threads','5','-i',str(path),'-map','0:v:0','-vf',f'scale={w}:{h}:flags=area','-pix_fmt','gray','-threads','2','-fps_mode','passthrough','-f','rawvideo','pipe:1','-map','0:a:0','-c:a','pcm_f32le','-f','f32le',str(tmp)]
 p=subprocess.Popen(cmd,stdout=subprocess.PIPE)
 lum=[];diff=[];zig=[];f=0
 prev=prior=None
 while True:
  data=p.stdout.read(w*h)
  if not data:break
  a=np.frombuffer(data,np.uint8).reshape(h,w)[7:-7].astype('float32')
  lum.append(float(a.mean()))
  diff.append(float(np.abs(a-prev).mean()) if f else 0.)
  if f>=2:zig.append(float(np.abs(a-2*prev+prior).mean()/(np.abs(a-prior).mean()+.5)))
  else:zig.append(0.)
  prior,prev=prev,a
  f+=1
  if f%(1500)==0:print(stem,'decoded',f,flush=True)
 assert p.wait()==0
 assert f==round(fps*seconds),(f,fps,seconds)
 print('video',f,'frames',flush=True)
 pcm=np.memmap(tmp,np.float32,'r').reshape(-1,2)
 samples=len(pcm)
 assert abs(samples-48000*seconds)<1025,samples
 assert np.isfinite(pcm).all()
 chunks=pcm[:48000*seconds].reshape(seconds*10,4800,2)
 rms=np.sqrt((chunks*chunks).mean(axis=1))
 silent=np.where(rms[10:-10].max(axis=1)<.000001)[0]+10
 assert not len(silent),silent
 # Check chapter-by-chapter alignment with the stereo source, including the
 # quiet transitions. Swapped L/R or an AAC delay anywhere must fail this.
 def read_wav(name):
  a=subprocess.check_output([exe,'-v','error','-xerror','-i','audio/'+name+'.wav','-ar','48000','-ac','2','-f','f32le','pipe:1'])
  return np.frombuffer(a,np.float32).reshape(-1,2)
 def correlation(x,y):
  return round(float(np.corrcoef(x.ravel(),y.ravel())[0,1]),6)
 master=read_wav('Master')
 align=[]
 for a,b in spans:
  span=slice(round(a*48000),round(b*48000))
  align.append([correlation(pcm[span,c],master[span,c]) for c in range(2)])
 assert np.min(align)>.97,align
 solo=read_wav('After-Class-piano')
 pos=round(133.8*48000)
 sync=[correlation(pcm[pos+i:pos+i+240000],solo[i:i+240000]) for i in range(0,45*48000,240000)]
 print('stereo audio match',np.min(align),'piano alignment in 5s windows',sync,flush=True)
 assert min(sync)>.97,sync
 del master,solo
 del chunks,pcm
 tmp.unlink()
 # Match cuts to their intended frame, then inspect unusual changes elsewhere.
 a=np.asarray(lum);d=np.asarray(diff);z=np.asarray(zig)
 summary=json.loads(subprocess.check_output(['node','-e',"""const {tracks,START}=require('./timeline.cjs'),{shots}=require('./staging.cjs')
 console.log(JSON.stringify([...tracks.map(m=>m.start-START),...shots.flatMap(s=>[s.a/30-START,s.b/30-START])]))"""]))
 ignore=np.zeros(f,dtype=bool)
 for t in summary:
  k=round(fps*t)
  ignore[max(0,k-2):k+3]=True
 times=np.arange(f)/fps
 unexpected=np.where((a<12)&(times>.5)&(times<201.45))[0]
 suspect=d.copy();suspect[ignore]=0
 peak=sorted([(round(i/fps,3),round(float(d[i]),2)) for i in np.argsort(suspect)[-15:]])
 def runs(v,minlen):
  edges=np.where(np.diff(np.r_[False,v,False].astype(int)))[0].reshape(-1,2)
  return [(round(l/fps,3),round((r-l)/fps,3)) for l,r in edges if r-l>=minlen]
 freezes=runs((d<.04)&(times>.65)&(times<201.4),.45*fps)
 flagged=runs((z>1.92)&(times>.5)&(times<201.5)&(d>1.85),.4*fps)
 print('dark',np.round(unexpected[:16]/fps,2),'freezes',freezes,'zig',flagged)
 drift=np.abs(a[1:-1]-.5*(a[:-2]+a[2:]))
 alarms=runs((drift>.48)&(~ignore[1:-1]),fps*.1)
 print('exposure oscillations',alarms,flush=True)
 print('largest gradients outside cuts',peak,flush=True)
 stats=measure(path)
 print('audio',samples,stats,flush=True)
 assert -18.4<stats['i']<-16.95 and stats['tp']<-.92
 result={'file':str(path),'bytes':Path(path).stat().st_size,'frames':f,'fps':fps,'seconds':f/fps,'chapters':10,'dark':[round(i/fps,3) for i in unexpected],'freezes':freezes,'alternations':flagged,'oscillations':alarms,'peaks':peak,'audio_samples':samples,'audio':stats}
 result.update(stereo_correlation=align,piano_in_film_correlation=sync)
 (Path('work')/(stem+'.review.json')).write_text(json.dumps(result,indent=2),encoding='utf8')
 np.save(Path('work')/(stem+'.review.npy'),np.array([lum,diff,zig]))
 assert not len(unexpected) and not freezes and not flagged and not alarms,(unexpected,freezes,flagged,alarms)
 return result
if __name__=='__main__':
 for path in sys.argv[2:]:
  decode(path,int(sys.argv[1]))

