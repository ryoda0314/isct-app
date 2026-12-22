"""Encode a 60 fps proof with the synchronous location track."""
from pathlib import Path
import json,os,subprocess as sp,sys
import imageio_ffmpeg
os.chdir(Path(__file__).resolve().parents[1])
ff=imageio_ffmpeg.get_ffmpeg_exe()
def cut(key,dest=None,w=1280,only=None):
 if '+' in key:
  return sequence(key.split('+'),dest,w)
 c=json.loads(sp.check_output(['node','-e',"process.stdout.write(JSON.stringify(require('./chapters/'+process.argv[1]+'.cjs')))",key]).decode())
 shots=[s for s in c['shots'] if not only or s['key'] in only]
 start=shots[0]['start']
 n=sum(s['frames'] for s in shots)
 assert shots[-1]['start']+shots[-1]['frames']==n+start
 rows=[]
 for s in shots:
  path=Path('work/takes')/(s['id']+'.mp4')
  info=json.loads(path.with_suffix('.json').read_text(encoding='utf8'))
  assert info['n']==s['frames'] and info['validated'] and info['rate']==60 and info['assets']['compiled'] and info['assets']['floors']==228
  rows += ["file 'takes/"+path.name+"'","duration %.9f"%(info['n']/60)]
 listing=Path('work')/('proof-'+key+'.txt')
 listing.write_text('\n'.join(rows)+'\n')
 mix=Path('work/mix')/(key+'.wav')
 target=Path('preview')/((dest or key)+'.mp4')
 tmp=Path('work')/('proof-'+key+'.mp4')
 cmd=[ff,'-y','-v','error','-xerror','-f','concat','-safe','1','-threads','4','-i',str(listing)]
 if mix.exists():cmd+=['-ss',str(start/60),'-t',str(n/60),'-i',str(mix),'-af','afade=t=in:d=0.25,afade=t=out:st=%.3f:d=0.52'%(n/60-.52),'-c:a','aac','-b:a','256k']
 vf=f'scale={w}:{int(w*9/16)}:flags=lanczos+accurate_rnd:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv420p,setsar=1,fade=in:0:15,fade=out:{n-32}:32'
 sp.run(cmd+['-vf',vf,'-c:v','libx264','-preset','veryfast','-threads','6','-crf','15','-g','120','-color_range','tv','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-movflags','+faststart','-metadata','title='+c['title'],str(tmp)],check=True)
 res=sp.check_output([ff,'-v','error','-xerror','-threads','4','-i',str(tmp),'-map','0:v:0','-vf','scale=64:36:flags=area,format=gray','-fps_mode','passthrough','-f','rawvideo','pipe:1'])
 assert len(res)==64*36*n,(n,len(res))
 tmp.replace(target)
 print(target,n,n/60,target.stat().st_size,'bytes',flush=True)
def sequence(keys,dest,w):
 import wave
 lengths=[];rows=[];frames=0
 for key in keys:
  c=json.loads(sp.check_output(['node','-e',"process.stdout.write(JSON.stringify(require('./chapters/'+process.argv[1]+'.cjs')))",key]).decode())
  for sh in c['shots']:
   a=Path('work/takes')/(sh['id']+'.mp4')
   z=json.loads(a.with_suffix('.json').read_text(encoding='utf8'))
   assert z['validated'] and z['rate']==60 and z['n']==sh['frames'] and z['assets']['compiled']
   rows+=["file 'takes/"+a.name+"'","duration %.9f"%(z['n']/60)]
   frames+=z['n']
  lengths.append(c['n'])
 name='-'.join(keys)
 p=Path('work')/('proof-'+name+'.txt')
 p.write_text('\n'.join(rows)+'\n')
 wavefile=p.with_suffix('.wav')
 with wave.open(str(wavefile),'wb') as o:
  o.setparams((2,3,48000,0,'NONE','not compressed'))
  for k,l in zip(keys,lengths):
   with wave.open('work/mix/'+k+'.wav') as f:
    assert f.getnframes()==l*800 and f.getsampwidth()==3
    o.writeframes(f.readframes(l*800))
 target=Path('preview')/(dest+'.mp4')
 tmp=p.with_suffix('.mp4')
 vf=f'scale={w}:{w*9//16}:flags=lanczos+accurate_rnd:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv420p,setsar=1,fade=in:0:21,fade=out:{frames-36}:36'
 sp.run([ff,'-y','-v','error','-xerror','-f','concat','-safe','1','-threads','4','-i',str(p),'-i',str(wavefile),'-vf',vf,'-c:v','libx264','-preset','veryfast','-threads','5','-crf','15','-g','120','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:a','aac','-b:a','256k','-movflags','+faststart',str(tmp)],check=True)
 res=sp.check_output([ff,'-v','error','-xerror','-threads','4','-i',str(tmp),'-map','0:v:0','-vf','scale=64:36:flags=area,format=gray','-fps_mode','passthrough','-f','rawvideo','pipe:1'])
 assert len(res)==64*36*frames,(frames,len(res))
 tmp.replace(target)
 print(target,frames,frames/60,target.stat().st_size)
if __name__=='__main__':
 cut(*sys.argv[1:3],int(sys.argv[3]) if len(sys.argv)>3 else 1280,sys.argv[4:] or None)

