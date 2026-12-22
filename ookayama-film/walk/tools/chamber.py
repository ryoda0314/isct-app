"""Original incidental music for the walk. Events are hand-timed in seconds.
No generated vocals or backing track. Piano attack, key release, pedal and
cello bow direction come from the local recordings in OOKAYAMA_SOUNDS.
"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'after-class'))
from acoustics import *
FOLDER=Path(__file__).resolve().parents[1]
SAMPLES=ROOT/'karoryfer_bigcat_cello'/'x'/'Karoryfer_Bigcat_cello'/'Samples'
@lru_cache(60)
def cello_sample(k,kind,art):
 c=max(36,min(72 if kind=='pluck' else 84,3*round(k/3)))
 # This particular library names its low C C1. Its recorded fundamental is 65.4 Hz.
 title=('C','Eb','Gb','A')[(c%12)//3]+str(c//12-2)
 p=SAMPLES/('pizzcato' if kind=='pluck' else 'sus')/(title+'_'+art+'.wav')
 a=eq(file(p,rate=2**((k-c)/12)),49,12800)
 t=.21 if kind=='pluck' else .63
 return a/(rms(a[:frames(t)])+.00001)
class Duo:
 def __init__(self,duration):
  self.p,self.c=blank(duration),blank(duration)
  self.duration=duration
  self.cues=[]
 def piano(self,on,note,vel=46,hold=1.83,tail=.284,tone=.635):
  k=key(note)
  x=sal(k,max(1,min(16,velIndex(vel))))
  y=felt(k,hi=int(vel>72))
  n=min(len(x),len(y),frames(hold+tail))
  a=x[:n]*tone+y[:n]*(1-tone)
  # Pedal and monochord releases are separate recordings.
  v=gain(-32.41+(vel-45)*.279-abs(k-63)*.0265)
  p=.087+(k-65)*.0104
  place(self.p,fade(stereo(a,.848,p),.00178,min(tail,hold*.8)),on,v)
  if 25<k<97 and hold<3.33:
   place(self.p,stereo(damper(k),.54,p),on+hold-.004,v*.0317)
  self.cues.append(('piano',on,k,vel,hold))
 def pedal(self,on,lower=True):
  place(self.p,stereo(foot('D1' if lower else 'U2'),.72,.12),on,gain(-55.34))
 def notes(self,*lines):
  for l in lines:
   for event in l:self.piano(*event)
 def pizz(self,on,note,level=-34.5,duration=1.54,finger=1):
  k=key(note); b=cello_sample(k,'pluck',str(finger))
  a=b[:frames(duration)]
  place(self.c,fade(stereo(a,.73,-.224),.00074,min(.285,duration*.512)),on,gain(level))
  self.cues.append(('pizz',on,k,level,duration))
 def bow(self,on,note,duration,level=-35.78,pressure='p',draw='d',attack=.171,release=.316):
  k=key(note);b=cello_sample(k,'bow',pressure+'_'+draw)
  a=b[:frames(duration)].copy()
  # Taper the point of contact with each change of bow.
  u=np.linspace(0,1,len(a),dtype=np.float32)[:,None]
  a*=.792+.321*np.sin(np.pi*u**1.39)
  place(self.c,fade(stereo(a,.71,-.235),attack,release),on,gain(level-3.72))
  self.cues.append(('arco',on,k,level,duration))
 def play(self,name,trim=0):
  a=eq(self.p,38,14500)
  b=eq(self.c,52,10900)
  a=space(a,1.788,.271,.023,1628,5730)+space(b,1.612,.293,.021,464,5620)
  a=fade(a,.023,.657)
  a*=gain(trim)
  d=FOLDER/'work'/'music';d.mkdir(exist_ok=True)
  target=d/(name+'.wav')
  save(target,a)
  target.with_suffix('.json').write_text(json.dumps(self.cues))
  return a
velIndex=vel
def morning():
 r=Duo(19.95)
 for t in [.461,3.273,6.117,9.025,12.173,14.388,16.277]:
  if t>1:r.pedal(t-.12,False)
  r.pedal(t,True)
 r.notes(
  [(.502,'E4',41,2.357),(.969,'A4',50,1.955),(1.662,'C#5',53,1.364),(2.325,'B4',44,.81)],
  [(1.047,'D3',37,4.63),(1.084,'A3',34,4.39),(1.691,'F#4',31,1.615)],
  [(3.439,'E5',55,2.34),(4.788,'C#5',48,1.626),(5.289,'A4',42,1.079)],
  [(3.36,'G#3',36,2.634),(3.419,'D4',32,2.558),(4.086,'F#4',39,1.695)],
  [(6.286,'F#3',44,2.62),(6.345,'B3',38,2.583),(6.406,'E4',46,2.551),(6.932,'G#4',51,2.071)],
  [(7.866,'C#5',54,1.228),(8.462,'B4',43,.685)],
  [(9.033,'B2',40,3.106),(9.098,'F#3',35,3.169),(9.68,'D4',40,2.554),(9.737,'A4',50,2.556),(11.04,'G#4',41,1.014)],
  [(12.301,'D3',35,2.34),(12.344,'E4',47,1.603),(12.793,'A4',52,1.462),(13.596,'C#5',48,1.154)],
  [(14.429,'E3',36,2.105),(14.465,'B3',32,1.95),(14.52,'F#4',39,2.04),(14.537,'B4',47,1.963)],
  [(16.405,'A2',36,3.17,.679),(16.489,'C#4',37,2.8,.761),(16.553,'E4',42,2.89,.85),(16.604,'A4',40,2.77,.79),(17.119,'B4',27,2.27,.65)])
 r.pizz(1.038,'D3',-36.22,1.97,2);r.pizz(3.395,'B2',-37.91,2.02,4)
 r.bow(5.709,'A3',1.61,-37.926,'p','g',.342,.184)
 r.bow(7.177,'G#3',1.002,-36.58,'p','d',.083,.187)
 r.bow(8.01,'F#3',1.733,-35.219,'mp','g',.12,.311)
 r.bow(9.402,'E3',2.563,-36.977,'p','d',.216,.694)
 r.pizz(12.298,'D3',-39.35,2.22,1);r.pizz(14.424,'E3',-37.901,1.78,3);r.pizz(16.398,'A2',-39.021,2.35,1)
 return r.play('morning')
if __name__=='__main__':
 for name in sys.argv[1:]:globals()[name]()
