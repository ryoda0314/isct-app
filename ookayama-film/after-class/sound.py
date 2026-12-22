"""Point-of-view edit. All times relative to the first picture frame."""
from acoustics import *
from listen import sounds
import subprocess
class Field:
 def __init__(self,dur):
  self.dur=dur
  self.start=-8.4
  self.out=blank(dur-self.start)
  self.markers=[]
 def cue(self,x,t,level,span=(.003,.04),anchor='rms',maxpk=-9):
  x=x.copy()
  scale=min(gain(level)/(rms(x) if anchor=='rms' else peak(x)),gain(maxpk)/peak(x))
  place(self.out,fade(x,*span),t-self.start,scale)
 def fx(self,name,t,dur,level,skip=0,pan=0,wide=1,eqs=(42,14000),span=(.5,.8),rate=1,pk=False,room=None,maxpk=-10):
  if t>self.dur:return
  a=eq(file(sounds[name],skip,dur*rate,rate),*eqs)
  if len(a)==0:raise RuntimeError(name)
  self.markers.append([name,t,len(a)/S,level])
  a=stereo(a,wide,pan)
  if room is not None:a=space(np.vstack([a,blank(room[0]*.74)]),*room)
  self.cue(a,t,level,span,'peak' if pk else 'rms',maxpk)
 def tap(self,t,kind='tap',pitch=1,pan=.14):
  if t>=self.dur:return
  if kind=='bell':
   # Soft mechanical vibration inside a pocket, two little drags against fabric.
   for off,ratio,l in [(0,.72,-25),(.181,.78,-27)]:
    a=foot('D1' if not off else 'U2')[:frames(.20)]
    a=eq(a,105,370)
    a=signal.resample(a,frames(.16)).astype('float32')
    self.cue(stereo(a,.44,pan),t+off,l,(.013,.055),'peak')
    self.fx("page1",t+off,.14,l-6,.391,pan,.33,(120,1640),(.01,.03),ratio,True)
  else:self.fx('walk-leather-shoes1',t-.015,.125,-32,1.45,pan,.53,(195,3300),(.002,.081),1.51*pitch,True)
 def reader(self,t,pan=.2):
  y=blank(.36)
  for off,freq,dur in [(0,1773,.089),(.119,2048,.071)]:
   a=np.arange(frames(dur),dtype=np.float32)[:,None]/S
   b=np.sin(2*np.pi*a*freq)+.105*np.sin(4*np.pi*a*freq+.14)
   place(y,fade(b,.0035,.013),off)
  self.cue(space(stereo(y,p=pan),.51,.22),t,-23,(0,.06),'peak')
 def walking(self):
  subprocess.run(['node','timeline.cjs'],check=True)
  rng=np.random.default_rng(1876)
  samples={}
  for name in ['walk-asphalt1','walk-school1','walk-leather-shoes1']:
   a=file(sounds[name])
   p=eq(a,150,7500)
   e=np.max(np.abs(p[:len(p)//480*480].reshape(-1,960)),axis=1)
   I=signal.find_peaks(e,distance=43,prominence=np.max(e)*.085)[0]
   samples[name]=[a[i*480-4080:i*480+frames(.39)].copy() for i in I if 10<i<len(e)-29]
  for j,(t,s,l,side) in enumerate(json.load(open('work/footfalls.json'))):
   if t>=self.dur:continue
   ext=s in ('street','street2','walk','park')
   stairs=s.startswith('steps')
   pan=(.17 if side else -.17)+rng.uniform(-.075,.075)
   for k,name in enumerate((['walk-asphalt1','walk-school1'] if ext else ['walk-school1','walk-asphalt1'])):
    hits=samples[name]
    x=hits[(j*7+k*3+rng.integers(0,2))%len(hits)]
    rate=rng.uniform(.925,1.035)*(1.035 if stairs else 1 if ext else .928)
    x=signal.resample_poly(x,100,round(100*rate),axis=0)
    x=eq(stereo(x,.45,pan),68,6500 if k==0 else 2900)
    if not ext and k==0:
     rt,wet={'metro':(1.21,.31),'gate':(.69,.18),'foyer':(1.31,.23),'corridor':(1.42,.31),'steps-in':(1.49,.34),'hall':(1.61,.29),'piano':(1.71,.31)}.get(s,(.52,.09))
     x=space(np.vstack([x,blank(.8)]),rt,wet,seed=5812)
    self.cue(x,t-.0845/rate+rng.uniform(-.006,.005),(-16.0 if k==0 else -24.5)+db(l)+rng.uniform(-1.9,1.1)-(0 if side else .88)-(0 if s!='piano' else 2.2),(.022,.116),'peak')
 def tunnel(self):
  self.fx('rail_station',-8.4,15.07,-32.2,5.743,.06,1.03,(50,5400),(.21,1.32))
  self.fx('subway-passage1',-7.5,19.98,-36.6,3.62,-.23,1,(210,7600),(.35,1.4))
  self.fx('train-door1',-3.282,1.78,-19.2,0,.39,.89,(63,9300),(.012,.021),.875,True,(1.07,.22))
  self.fx('train-start2',-2.13,8.145,-27.8,.43,.45,.85,(52,6200),(.86,1.06))
  self.fx('subway_gate_ent',7.51,7.77,-31.2,17.5,.12,1,(50,12300),(.95,1.17))
  self.fx('subway-passage1',8.02,6.77,-34.1,36.2,.3,.78,(89,7500),(.78,1.15))
  self.reader(10.913,.38)
  self.fx('kan_ge_densyahome01',-8.4,4.3,-32.4,1.8,-.12,.49,(53,6800),(.26,1.91))
  self.fx('escalator1',.85,8.327,-35.9,5.18,.39,.71,(96,7400),(1.63,1.75))
  self.fx('subway_gate_ent',5.35,4.63,-36.81,7.33,-.37,.67,(170,9800),(1.62,1.2))
  self.fx('page2',11.08,.347,-24.9,.07,.29,.69,(45,1700),(.043,.134),.638,True,(.54,.06))
  self.fx('morning_city',13.79,8.62,-31.7,.42,-.23,.89,(67,8500),(1.27,2.22))
  self.fx('city_daytime',14.32,21.23,-35.4,20.6,.34,1,(47,5400),(.91,2.9))
  self.fx('quiet-residential-area1',19.21,17.72,-39.2,3.5,.12,1,(70,5900),(1.52,.99))
  self.tap(19.15,'bell')
  self.fx('page1',19.52,.456,-30,.134,.23,.82,(134,4200),(.092,.11),.81,True)
  self.tap(21.28)
  a=file('audio/letter.wav')
  self.cue(a,21.43,-23.45,(.011,.06),'rms',-7)
  self.tap(26.18,pitch=.975)
  self.tap(28.47,pitch=.911)
  self.tap(30.83,pitch=.79)
  self.fx('sparrow-morning1',30.824,5.57,-36.1,2.2,-.41,.82,(510,12200),(.64,1.62),maxpk=-19.4)
  self.fx('morning_city',30.1,9.8,-32.2,5.88,-.21,1,(55,9300),(1.8,2.12))
  self.tap(35.89)
 def morning(self):
  self.cue(file('audio/spring.wav'),35.52,-25.8,(.18,.58),'rms',-7)
  self.fx('big-city-sky1',35.12,19.76,-37.7,1.28,.15,1,(70,7800),(1.12,2.8))
  self.fx('plants-swaying1',36.22,20.61,-43.8,4.33,.23,1,(80,5200),(1.16,2.77))
  self.fx('sparrow-morning1',41.2,14.41,-42.1,15.23,-.29,.95,(78,10900),(.9,1.65))
  self.fx('natural-park1',42.44,13.93,-40.2,14.5,-.16,1.15,(48,6300),(1.25,1.52))
  self.fx('quiet-residential-area1',50.74,12.4,-37,18.8,.12,.94,(70,5900),(1.1,1.56))
  self.fx('employee_cafeteria2',58,7.45,-43,6.27,-.34,.99,(80,2400),(1.35,1.16))
  self.fx('class-room-quiet1',63.82,6.77,-35.2,8.74,.27,1,(69,7700),(.62,1.03))
  self.fx('page1',65.18,.84,-20.8,.011,.18,.85,(90,11400),(.01,.029),1.04,True,(.67,.12))
  self.fx('page2',66.52,1.65,-21.8,.06,-.24,.95,(120,8500),(.041,.132),.88,True)
 def afternoon(self):
  # Paper and a chair carry us across the dissolve to the end of orientation.
  self.fx('employee_cafeteria2',67.43,8.98,-39.8,77.9,.19,1,(93,3300),(.72,1.62))
  self.fx('class-room-quiet1',67.81,7.8,-36.31,.88,-.14,.84,(62,7100),(.46,.82),maxpk=-17)
  self.tap(67.973,'bell')
  self.fx('page2',68.11,.49,-28.4,2.12,.17,.83,(110,2300),(.054,.14),.684,True)
  self.tap(70.591,'bell')
  self.fx('page1',74.043,.584,-26.74,.151,.15,.93,(98,3100),(.058,.148),.734,True)
  # Library plaza, moving through trees towards the light well.
  self.fx('natural-park1',74.23,12.86,-36.7,3.84,.13,1.03,(55,6100),(.73,2.06))
  self.fx('quiet-residential-area2',74,27.13,-37.8,14.32,-.16,1,(53,6200),(1.12,2.12))
  self.fx('plants-swaying1',75.7,24.36,-43.6,6.46,.26,.95,(135,6800),(1.3,1.36),.91)
  self.fx('sparrow-morning1',76.2,5.92,-39,47.13,.47,.89,(380,7400),(.78,1.11),.951)
  self.cue(file('audio/steps.wav'),76.35,-28.6,(.09,.77),'rms',-7)
  self.tap(80.91,pitch=1.07)
  self.fx('natural-park1',87.31,12.4,-37.4,29.5,-.31,.87,(50,4600),(1.91,1.53))
  self.fx('evening-crow1',88.81,3.96,-42.1,4.34,.47,.8,(160,4700),(.72,1.04),1.014,room=(.87,.13))
  # The two glazed doors have staggered motors. Muffle outdoor sounds after the second one.
  self.fx('subway-passage1',96.56,15.85,-39.3,13.34,-.18,1,(78,3200),(1.66,3.97))
  for i,t in enumerate([98.0,100.47]):
   self.fx('escalator2',t,1.415,-37.21,3.5+i*2,.21-i*.55,.72,(115,4700),(.39,.437),1.11-i*.19)
   self.fx('page2',t+.087,.824,-29.56,1.474,-.11+i*.35,.91,(152,1550),(.093,.159),.415+i*.05,True,(.91,.218))
   self.fx('page2',t+2.446,.567,-29,2.171,.21-i*.57,.77,(90,1160),(.064,.131),.642+i*.05,True,(1.23,.29))
  self.fx('employee_cafeteria2',100.35,25.67,-39.86,142.41,.15,1.12,(61,2950),(2.64,5.62))
  self.fx('employee_cafeteria1',105.375,17.131,-41.41,7.18,-.19,.92,(138,3850),(1.17,4.63))
  # Give the bench, phone, and the pedal time to settle before the first note.
  self.fx('class-room-quiet1',117.46,6.183,-43.18,11.14,.34,.67,(65,4900),(1.13,.73))
  self.fx('class-room-quiet1',120.585,1.52,-23.63,14.87,-.21,.82,(67,3900),(.151,.209),.793,True,(1.17,.27))
  self.fx('page2',120.791,.518,-26.4,1.468,.12,.81,(175,2300),(.101,.128),.62,True)
  self.cue(stereo(eq(foot('D2')[:frames(.6)],68,1600),.48,-.12),121.532,-24.3,(.008,.227),'peak')
  self.fx('page1',123.526,.483,-28.6,.153,.54,.83,(91,4360),(.067,.186),.634,True)
  self.tap(124.371,pan=.46)
  self.fx('employee_cafeteria2',119.88,56.43,-49.63,190.28,-.14,.98,(93,1220),(4.71,3.3),maxpk=-33)
  self.fx('quiet-residential-area1',123.253,49.342,-50.2,2.32,.18,1,(50,1340),(3.13,2.91),maxpk=-34)
  self.cue(file('audio/After-Class-piano.wav'),125.4,-22.95,(.082,.441),'rms',-4.2)
  # The room comes back after the final resonance.
  self.fx('employee_cafeteria2',168.36,13.751,-42.62,303.6,.15,.841,(73,2570),(3.35,1.65))
  self.fx('page1',170.829,.695,-31.76,.084,.35,.71,(74,2900),(.013,.167),.61,True)
  self.tap(172.113,pitch=.914)
  self.tap(174.757,'bell')
  self.tap(178.719,pitch=1.031)
  self.fx('page2',180.311,.612,-29.91,1.477,.13,.68,(107,2340),(.103,.184),.731,True)
  self.cue(file('audio/goodnight.wav'),180.43,-25.32,(.12,.76),'rms',-6.12)
  self.fx('night_urban_road3',180.68,12.73,-39.62,31.18,.19,.93,(62,4910),(1.13,2.36))
  self.fx('plants-swaying1',180.63,10.43,-44.5,18.12,-.29,1.09,(91,5600),(1.48,2.37),.754)
  self.fx('night_wind1',184.1,9.237,-43.21,10.45,-.11,.94,(58,7300),(1.89,2.26))
 def run(self):
  self.tunnel()
  if self.dur>36:self.morning()
  if self.dur>68:self.afternoon()
  self.walking()
  self.out=fade(self.out,.078,.6)
  json.dump(self.markers,open('work/effects.json','w'))
  return self.out
if __name__=='__main__':
 dur=float(sys.argv[1]) if len(sys.argv)>1 else 36.2
 a=Field(dur).run()
 save('work/location.wav',a,'FLOAT')
 save('work/audition.wav',a,top=-1.6)
