"""Assemble without re-encoding the picture. Chapter edges land on whole frames."""
from develop import *
from field import file,fade,blank,save,eq,frames,stereo,place,gain,rms,peak,db,sf,sounds,S
from scipy import signal,ndimage
import numpy as np, re, shutil

# Local room tone carries across each picture cut. Keep the listener's foot
# contacts on the exact camera frame. No handles or black frames in the image.
music=[
 ('daybreak',0,'morning',-24.04),
 ('square',14.426,'crossings',-24.857),
 ('entrance',9.907,'gate',-25.428),
 ('plaza',6.876,'gears',-26.826),
 ('plaza',100.423,'lightwell',-25.904),
 ('library',11.811,'verso',-27.121),
 ('library',91.426,'leaves',-26.843),
 ('auditorium',11.743,'rosin',-23.892),
 ('honkan',7.194,'tower',-24.669),
 ('classrooms',4.859,'chalk',-25.733),
 ('dining',2.573,'luncheon',-23.988),
 ('east',31.436,'wing',-25.262),
 ('south',45.464,'sill',-25.718),
 ('slope',13.124,'switchback',-25.173),
 ('ridge',16.298,'petals',-25.461),
 ('courts',6.944,'alley',-25.514),
 ('portico',6.208,'shade',-25.625),
 ('links',5.797,'span',-25.652),
 ('west',8.195,'stairs',-25.727),
 ('west',66.198,'brick',-25.514),
 ('nine',40.872,'fan',-24.672),
 ('terrace',6.714,'breeze',-24.576),
 ('field',11.257,'circuit',-25.715),
 ('labs',15.613,'shadows',-25.677),
 ('pond',18.384,'ripples',-26.872),
 ('north',2.198,'crossing',-25.514),
 ('green',5.872,'canal',-25.717),
 ('dusk',6.891,'roof',-24.573),
 ('skyway',9.734,'glass',-25.792),
 ('home',5.496,'ticket',-23.975),
]
links={
 'arrival':('subway_arrive',14.007,-31.384,.05,5326),
 'square':('morning_city',6.361,-32.127,-.17,4171),
 'kuramae':('plants-swaying1',8.156,-33.086,.271,6190),
 'entrance':('city_daytime',12.548,-33.282,-.28,4105),
 'plaza':('class-room-quiet1',16.143,-35.727,.152,2609),
 'library':('quiet-residential-area1',11.378,-36.237,-.26,2315),
 'auditorium':('quiet-residential-area2',33.24,-37.157,.141,2371),
 'honkan':('quiet-residential-area1',27.128,-35.116,.233,3621),
 'classrooms':('class-room-quiet1',11.573,-36.492,-.23,2112),
 'dining':('employee_cafeteria2',213.411,-35.077,.1,2862),
 'window':('employee_cafeteria3',138.071,-35.622,.069,3446),
 'terrace':('employee_cafeteria2',239.452,-33.92,-.219,3316),
 'pond':('warbler3',84.39,-37.18,.212,5379),
 'green':('quiet-residential-area2',31.167,-33.92,.183,5971),
 'home':('rail_station',11.245,-32.879,-.151,5369)
}
# Individual programme trims in dB. These preserve the hushed library.
location_trim={'daybreak':-2.264,'arrival':.608,'square':-.04,'kuramae':-.785,'entrance':-3.361,'plaza':-1.773,'library':-6.266,'honkan':-2.611,'auditorium':-2.826,'classrooms':-4.377,'window':-3.14,'pond':-1.463,'green':-1.419}
location_trim.update({
 'dining':-3.171,'east':-3.15,'south':-3.719,'slope':-2.496,'ridge':-2.53,'courts':-2.869,
 'portico':-2.356,'residence':-2.577,'links':-2.671,'west':-2.972,'nine':-3.023,'terrace':-1.977,
 'field':-2.383,'labs':-2.773,'pond':-3.365,'north':-1.999,'green':-2.638,'school':-2.451,
 'dusk':-3.098,'skyway':-3.133,'home':-.746
})
def read_program(ids,release=False):
 cc=areas(ids)
 running=0
 for i,c in enumerate(cc):
  if release:assert c['n']==i
  q=json.loads((d/(c['id']+'.json')).read_text(encoding='utf8'))
  assert q==c,(c['id'],'out of date plates')
  c['first']=running
  running+=c['frames']
 if release:assert len(cc)==len(playlist())
 return cc,running
def downsample_envelope(a,ms=5):
 step=ms*48
 v=np.max(np.abs(a.reshape(-1,2)),axis=1)
 return np.maximum.reduceat(v,np.arange(0,len(v),step))
def master(a,extra=0):
 # Smooth stereo-linked gain only on the handful of loudest incidental transients.
 a*=gain(4.41+extra)
 e=downsample_envelope(a)
 top=gain(-2.23)
 limit=np.minimum(1,top/np.maximum(e,.001))
 g=ndimage.minimum_filter1d(limit,size=17,origin=4,mode='nearest')
 g=ndimage.gaussian_filter1d(g,2.1,mode='nearest')
 g=np.interp(np.arange(0,len(a))/240,np.arange(len(g)),g).astype('float32')
 a*=g[:,None]
 if peak(a)>.844:a*=.844/peak(a)
 return a

def bed(c):
 name,skip,d,pan,high=links.get(c['id'],('quiet-residential-area1',17.728+(c['n']%7)*1.667,-34.672,.062,4417))
 a=stereo(eq(file(sounds[name],skip,2.059),83,high),1.051,pan)
 return fade(a,.698,.913)*min(gain(-13.9)/peak(a),gain(d)/rms(a))
def score(cues,cc):
 spans=[]
 starts={c['id']:c['first']/60 for c in cc}
 for id,offset,k,vol in cues:
  if id not in starts:continue
  path=Path('work/music')/(k+'.wav')
  if not path.is_file():raise FileNotFoundError(path)
  spans.append((starts[id]+offset,k,path,vol))
 return spans
def sound(cc,path,cues=music):
 # Work a chapter at a time, with a little room for the stereo limiter release.
 spans=score(cues,cc)
 n=sum(c['frames'] for c in cc)
 log=[]
 with sf.SoundFile(str(path),'w',samplerate=S,channels=2,subtype='PCM_24') as out:
  for i,c in enumerate(cc):
   ident=c['id'];t0=c['first']/60;t1=t0+c['duration']
   a=file(Path('work/mix')/(ident+'.wav'),c.get('offset',0)/60,c['duration'] if 'offset' in c else None)
   if 'offset' in c:
    # Edges cut in mid-walk need short ramps against the room tone.
    if c['offset']:fade(a,.138,0)
    if c['offset']+c['frames']<c['sourceFrames']:fade(a,0,.192)
   assert len(a)==c['frames']*800,(ident,len(a),c['frames']*800)
   a*=gain(location_trim.get(ident,0))
   if ident=='home':
    # Keep the acceleration in picture. With the end card, allow the
    # last piano notes to outlast the wheels without a sudden dip.
    x=np.clip((np.arange(len(a),dtype=np.float32)/S-33.152)/5.776,0,1)
    a*=(1-.862*(x*x*(3-2*x)))[:,None]
   if i:place(a,bed(c),-.931)
   if i+1<len(cc):place(a,bed(cc[i+1]),c['duration']-.931)
   active=[]
   for ts,k,p,vol in spans:
    if ts>=t1 or ts+sf.info(str(p)).duration<=t0:continue
    m=file(p)
    m*=min(gain(vol)/rms(m),gain(-8.36)/peak(m))
    if 'offset' in c and k=='roof':
     t=np.arange(len(m))/S
     m*=np.interp(t,[6.4,10.977,17.412,21.62],[1,.318,.413,1]).astype('float32')[:,None]
    if k=='morning':
     # Leave a window in the acoustic for the pneumatic sound of the train doors.
     t=np.arange(len(m))/S
     m*=np.interp(t,[11.917,13.542,15.245,17.95],[1,.528,.443,.509]).astype('float32')[:,None]
    place(a,m,ts-t0)
    active.append([k,round(ts,3),vol])
   if i==0:fade(a,.583,0)
   if i==len(cc)-1:fade(a,0,1.133)
   a=master(a)
   out.write(a)
   log.append([ident,c['first'],len(a),db(peak(a)),db(rms(a)),active])
 assert sf.info(str(path)).frames==n*800
 path.with_suffix('.json').write_text(json.dumps(log,ensure_ascii=False,indent=1),encoding='utf-8')
 print('sound',round(n/60,2),'s',n*800,'samples/ch',flush=True)
def esc(s):
 return str(s).replace('\\','\\\\').replace(';','\\;').replace('#','\\#').replace('=','\\=').replace('\n',' ')
def inspect_mux(movie,cc,hi):
 # Check the packet count, chapter times and stream declarations before
 # publishing the file. continuity.py independently decodes every picture.
 proc=sp.run(cmd('-nostats','-v','info','-i',movie,'-map','0:v:0','-map_chapters','-1','-c','copy','-progress','pipe:1','-f','null','-'),check=True,capture_output=True)
 meta=proc.stderr.decode('utf8',errors='replace').split('Stream mapping:')[0]
 progress=dict(s.split('=',1) for s in proc.stdout.decode().splitlines() if '=' in s)
 assert progress.get('progress')=='end',progress
 assert int(progress['frame'])==sum(c['frames'] for c in cc)
 assert progress['dup_frames']=='0' and progress['drop_frames']=='0'
 streams=[s for s in meta.splitlines() if 'Stream #0:' in s]
 video=next(s for s in streams if 'Video:' in s)
 audio=next(s for s in streams if 'Audio:' in s)
 assert all(k in video for k in ['h264 (High)','yuv420p','bt709','60 fps','60k tbn','2560x1440' if hi else '1280x720']),video
 assert all(k in audio for k in ['aac (LC)','48000 Hz','stereo','(jpn)']),audio
 chapters=re.findall(r'Chapter #0:(\d+): start ([\d.]+), end ([\d.]+)\s+Metadata:\s+title\s+:\s+(.+)',meta)
 assert len(cc)==len(chapters),(len(cc),len(chapters))
 for i,((k,a,b,name),c) in enumerate(zip(chapters,cc)):
  assert i==int(k) and name.strip()==c['title'],(i,name,c['title'])
  assert abs(float(a)-c['first']/60)<.0011 and abs(float(b)-(c['first']+c['frames'])/60)<.0011,(name,a,b,c['first'])
 print('Streams and chapter marks checked',len(chapters),progress['frame'],'frames',flush=True)
def mux(cc,path,stem,hi=True,d=d,edition=''):
 chapters=[';FFMETADATA1','title=寄り道日和。　大岡山3Dマップ　キャンパス散歩編'+edition,'artist=ScienceTokyo App','comment=大岡山駅から、キャンパスを歩く。一人称でめぐる大岡山・石川台・緑が丘。','copyright=地図 © OpenStreetMap contributors　標高 国土地理院']
 lines=['ffconcat version 1.0']
 for c in cc:
  s=c['first'];end=s+c['frames'];x=c['id']
  chapters+=['[CHAPTER]','TIMEBASE=1/60',f'START={s}',f'END={end}','title='+esc(c['title'])]
  p=d/(x+('' if hi else '-720')+'.mp4')
  lines.append("file '"+p.name+"'")
  lines.append("duration %.9f"%c['duration'])
  assert p.is_file()
 meta=d/(path.stem+'.ffmeta')
 meta.write_text('\n'.join(chapters)+'\n',encoding='utf8')
 listing=d/(path.stem+('-full' if hi else '-lite')+'.ffconcat')
 listing.write_text('\n'.join(lines)+'\n',encoding='utf8')
 tmp=d/(path.stem+('-full' if hi else '-lite')+'.part.mp4')
 args=cmd('-f','concat','-safe',1,'-i',listing,'-i',path,'-f','ffmetadata','-i',meta,'-map','0:v:0','-map','1:a:0','-map_metadata','2','-map_chapters',2,'-c:v','copy','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-video_track_timescale',60000,'-c:a','aac','-ar',48000,'-b:a','288k' if hi else '192k','-metadata:s:a:0','language=jpn','-movflags','+faststart',tmp)
 sp.run(args,check=True)
 dest=Path(stem)
 dest.parent.mkdir(parents=True,exist_ok=True)
 inspect_mux(tmp,cc,hi)
 tmp.replace(dest)
 print(dest,'MB',round(dest.stat().st_size/1e6,2),flush=True)
if __name__=='__main__':
 release=sys.argv[1]=='release'
 name='Ookayama-Campus-Walk' if release else sys.argv[1]
 ids=[r['id'] for r in playlist()] if release else sys.argv[2:]
 cc,n=read_program(ids,release)
 path=d/(name+'.wav')
 sound(cc,path)
 if release:
  mux(cc,path,name+'.mp4')
  mux(cc,path,name+'-720p.mp4',False)
 else:mux(cc,path,'preview/'+name+'.mp4',False)
