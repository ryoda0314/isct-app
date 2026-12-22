"""The smaller ensemble. Play individual recorded samples from VSCO 2 CE.
All times in the score denote the start of a real attack, including air and bow.
"""
from chamber import *
LIB=ROOT/'vsco2ce'/'VSCO-2-CE'
@lru_cache(None)
def regions(name):
 s=(LIB/(name+'.sfz')).read_text(encoding='utf-8-sig')
 path=LIB/re.search(r'default_path=(.+)',s).group(1).strip()
 patches=[]
 for item in s.split('<region>')[1:]:
  p=item.split('<group>')[0]
  get=lambda label,default=0:int(re.search(r'\b'+label+r'=(\d+)',p).group(1)) if re.search(r'\b'+label+r'=(\d+)',p) else default
  q=path/re.search('sample=(.+)',p).group(1).strip()
  patches.append([get('lokey'),get('hikey',127),get('pitch_keycenter'),get('lovel'),get('hivel',127),q])
 return patches
@lru_cache(65)
def instrument(name,k,v=46,n=0):
 items=[p for p in regions(name) if p[3]<=v<=p[4]]
 matches=[p for p in items if p[0]<=k<=p[1]]
 if not matches:matches=sorted(items,key=lambda p:abs(k-p[2]))[:1]
 a,b,c,u,w,path=matches[n%len(matches)]
 if abs(k-c)>6:raise ValueError((name,k,path))
 x=file(path,rate=2**((k-c)/12))
 # Keep the ambience and original transient. Trim just the digital pre-roll.
 env=np.max(np.abs(x[:len(x)//96*96].reshape(-1,192)),axis=1)
 i=max(0,(np.argmax(env>np.max(env)*.027)-6)*96)
 x=x[i:]
 x=eq(x,48,15200)
 sustained='Sus' in name or 'Exp' in name
 ref=x[:frames(1.27 if sustained else .297)]
 return x/(rms(ref)+.000001)
class Group(Duo):
 def __init__(self,duration):
  super().__init__(duration)
  self.w,self.h=blank(duration),blank(duration)
  self.count={}
 def tone(self,name,on,note,length,level,attack,decay,vel,pan):
  k=key(note)
  idx=self.count.get((name,k),0);self.count[(name,k)]=idx+1
  a=instrument(name,k,vel,idx%2)
  b=a[:frames(length)].copy()
  if len(b)<frames(.129):raise ValueError((name,note))
  reeds=('Clarinet' in name or 'Flute' in name)
  if reeds and length>.318:
   u=np.linspace(0,1,len(b),dtype=np.float32)[:,None]
   b*=.828+.223*np.sin(u*np.pi*1.014)
  v=stereo(fade(b,attack,min(decay,.49*len(b)/S)),.54 if reeds else .761,pan)
  place(self.w if reeds else self.h,v,on,gain(level))
  self.cues.append((name,on,k,level,round(len(b)/S,4),vel))
 def clar(self,t,k,d,vol=-36,v=36,attack=.047,off=.139):
  self.tone('ClarinetSus',t,k,d,vol,attack,off,v,.181)
 def flute(self,t,k,d,vol=-39,v=43,air=.099,off=.238,vib=False):
  self.tone('FluteExpVib' if vib else 'FluteSusNV',t,k,d,vol,air,off,v,-.138)
 def stacc(self,t,k,vol=-38,v=30,d=.655):
  self.tone('ClarinetStac',t,k,d,vol,.001,.114,v,.181)
 def harp(self,t,k,vol=-35,d=2.26):
  self.tone('Harp',t,k,d,vol,.0016,.36,49,-.141+(key(k)-64)*.0072)
 def mallet(self,t,k,vol=-40,d=1.56):
  self.tone('Marimba',t,k,d,vol,.0017,.312,54,.157)
 def vn(self,t,k,vol=-39,v=46,d=1.326):
  self.tone('SViolinPizz',t,k,d,vol,.0017,.289,v,.246)
 def play(self,name,trim=0,rt=1.607,wet=.231):
  # The same early room for all players, with a different seat for each.
  a=space(eq(self.p,39,15000),rt,wet,.021,2040,5930)
  a+=space(eq(self.c,46,11750),rt*1.031,wet*1.084,.0176,121,5517)
  a+=space(eq(self.w,102,10800),rt*.974,wet*1.241,.0241,143,5271)
  a+=space(eq(self.h,50,13900),rt*1.017,wet*1.169,.0185,242,5879)
  a=fade(a,.023,.786)
  a*=gain(trim)
  d=FOLDER/'work'/'music';d.mkdir(exist_ok=True)
  target=d/(name+'.wav')
  save(target,a)
  target.with_suffix('.json').write_text(json.dumps(self.cues))
  return a
if __name__=='__main__':
 for name in ('SViolinPizz','Marimba','Harp','FluteSusNV','FluteExpVib','ClarinetSus','ClarinetStac'):
  ps=regions(name)
  print(name,min(p[0] for p in ps),max(p[1] for p in ps),len(ps),sum(not p[-1].is_file() for p in ps))
  for n in ['A3','C#4','D4','F#4','A4','A5']:
   try:x=instrument(name,key(n),35)[:,0]
   except ValueError:continue
   a=x[:S//2];spectrum=np.abs(np.fft.rfft(a*np.hanning(len(a)),n=S))
   print(n,len(x)/S//.01/100,np.argmax(spectrum),end=' / ')
  print()
