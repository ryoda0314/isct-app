"""Stereo recording tools for つづきは、大岡山で。  All files are read from the supplied bank."""
from pathlib import Path
import os,sys,re,math,json
from functools import lru_cache
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE/'work/lib'))
os.chdir(HERE)
import numpy as np
from scipy import signal
import soundfile as sf
from fractions import Fraction
S=48000
ROOT=Path(os.environ.get('OOKAYAMA_SOUNDS',r'C:\Users\edama\AppData\Local\Temp\claude\b786918604930590\4500d488-745f-4885-ac5a-d280e2ed697e\scratchpad\promo26\music2\dl'))
KWD=next((ROOT/'upright_piano_kw/x').rglob('*.sfz'))
SAL=ROOT/'accurate_salamander/x_noct/48khz24bit'
def frames(x):return round(x*S)
def gain(db):return 10**(db/20)
def rms(a):return float(np.mean(a*a)**.5)
def peak(a):return np.max(np.abs(a))
def db(v):return round(20*math.log10(float(v)+1.e-12),2)
def blank(t):return np.zeros((frames(t),2),np.float32)
def file(path,skip=0,length=None,rate=1):
 with sf.SoundFile(str(path)) as f:
  hz=f.samplerate
  f.seek(round(hz*skip))
  a=f.read(round(length*hz) if length else -1,always_2d=True,dtype='float32')
 if a.shape[1]==1:a=np.repeat(a,2,axis=1)
 elif a.shape[1]>2:a=a[:,:2]
 if rate*hz!=S:
  u=Fraction(S/(rate*hz)).limit_denominator(1600)
  a=signal.resample_poly(a,u.numerator,u.denominator,axis=0).astype('float32')
 return a
def eq(a,lo=0,hi=0,n=2):
 for hz,typ in ((lo,'highpass'),(hi,'lowpass')):
  if hz:a=signal.sosfilt(signal.butter(n,hz,btype=typ,output='sos',fs=S),a,axis=0).astype('float32')
 return a
def stereo(a,w=1,p=0):
 if w!=1:
  m=a.mean(axis=1,keepdims=True);a=m+(a-m)*w
 if p!=0:a=a*np.sqrt(np.array([1-p,1+p],np.float32))
 return a
def fade(a,s=.005,e=.025):
 for y,k in [(a,s),(a[::-1],e)]:
  n=min(len(y),frames(k))
  if n:y[:n]*=np.sin(np.linspace(0,np.pi/2,n,dtype=np.float32)[:,None])**2
 return a
def place(dst,src,start=0,level=1):
 i=frames(start)
 if i<0:src=src[-i:];i=0
 n=min(len(dst)-i,len(src))
 if n>0:dst[i:i+n]+=src[:n]*level
def space(a,rt=1.12,wet=.16,gap=.021,seed=811,bright=6500):
 # A low cluster of reflections off the floor, sides and far glazing, followed by a diffuse tail.
 out=a.copy();rnd=np.random.default_rng(seed);r=blank(rt*1.08)
 for i,(t,l,p) in enumerate([(0,.51,-.68),(.0097,.42,.63),(.0167,.29,.1),(.0206,.22,-.8),(.0378,.21,.53),(.0456,.145,-.12),(.061,.115,.65)]):
  az=math.asin(p);dif=round(math.sin(az)*S*.00051)
  for c in range(2):r[frames(gap+t)+(dif if c==0 else 0),c]=l*math.sqrt(1+(1 if c else -1)*p)*(-1 if i%2 else 1)
 T=np.arange(len(r),dtype=np.float32)[:,None]/S
 for freq,cut,decay,amp in [(95,670,1.11,.56),(610,2600,1,.76),(2400,5800,.81,.47),(5500,12830,.53,.23)]:
  b=eq(rnd.standard_normal(r.shape,dtype=np.float32),freq,cut)
  b*=np.exp(-6.908*T/(rt*decay))*np.clip((T-gap-.009)/.055,0,1)
  r+=b*(amp/(np.sum(b*b)*.5)**.5)
 r=eq(r,80,bright)
 for ch in range(2):out[:,ch]+=signal.oaconvolve(.76*a[:,ch]+.24*a[:,1-ch],r[:,ch])[:len(a)]*wet
 return out
def save(file,a,bits='PCM_24',top=None):
 if top is not None:a=a*(gain(top)/peak(a))
 sf.write(file,a,S,subtype=bits)
 print(file,round(len(a)/S,3),'pk',db(peak(a)),'avg',db(rms(a)))
def env(a,n=80):
 return [round(float(peak(b)),5) for b in np.array_split(a,n)]
def key(note):
 if isinstance(note,int):return note
 m=re.fullmatch('([A-G])([b#]?)([0-8])',note)
 return 12*(int(m[3])+1)+'C.D.EF.G.A.B'.index(m[1])+{'':0,'#':1,'b':-1}[m[2]]
kw={}
for a,b,k,n in re.findall(r'lokey=(\d+) hikey=(\d+)\s+pitch_keycenter=(\d+)[^<]*?sample=(\S+)',KWD.read_text()):
 for i in range(int(a),int(b)+1):kw[i,n[-5]]=(int(k),KWD.parent/n)
@lru_cache(maxsize=72)
def felt(k,hi=0):
 center,path=kw[k,'H' if hi else 'L']
 a=file(path,length=6.5,rate=2**((k-center)/12))
 return a/rms(a[:frames(.42)])
@lru_cache(maxsize=72)
def sal(k,v):
 center=3*round(k/3); path=next(SAL.glob(f'{center:03}_*v{v:02}.flac'))
 a=file(path,length=7,rate=2**((k-center)/12))
 return a/rms(a[:frames(.42)])
def vel(v):return int(np.searchsorted([26,32,37,42,47,52,58,64,71,79,87,95,103,111,119,127],v))+1
@lru_cache(maxsize=90)
def damper(k):
 a=file(SAL/f'rel{k-20}.flac',length=.48);a=fade(eq(a,88,5200),.001,.14)
 return a/rms(a[:frames(.10)])
@lru_cache(maxsize=4)
def foot(mode):
 a=file(SAL/f'pedal{mode}.flac',length=1.1);a=fade(eq(a,60,4400),.003,.11)
 return a/rms(a[:frames(.15)])
if __name__=='__main__':
 for n in ['F2','Ab3','C4','Db4','Ab4','Bb4','C5','Eb5','Ab5','Db6']:
  for f in [felt(key(n)),sal(key(n),6)]:
   t=lambda b:np.nonzero((np.abs(f)>b).any(axis=1))[0][0]/48
   print(n,round(len(f)/S,2),round(t(.5),1),round(t(.05),1),[db(rms(f[frames(k):frames(k+.24)])) for k in [0,.4,1,2,4]],db(peak(f)))
