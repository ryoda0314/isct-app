"""A walk recorded in perspective. Use the user's local banks, at 48 kHz."""
from pathlib import Path
import sys,os,json,subprocess,zlib
WALK_ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(WALK_ROOT.parent/'after-class'))
from acoustics import *
from listen import sounds
os.chdir(WALK_ROOT)
out=WALK_ROOT/'work'/'mix'
out.mkdir(exist_ok=True)
def chapter(key):
 return json.loads(subprocess.check_output(['node','-e',"process.stdout.write(JSON.stringify(require('./chapters/'+process.argv[1]+'.cjs')))",key]).decode())
durations=json.loads(Path('work/sources.json').read_text())
@lru_cache(None)
def shoes(name):
 x=file(sounds[name])
 y=eq(x,150,7500)
 env=np.max(np.abs(y[:len(y)//480*480].reshape(-1,960)),axis=1)
 ix=signal.find_peaks(env,distance=43,prominence=np.max(env)*.085)[0]
 return [x[i*480-4080:i*480+frames(.39)].copy() for i in ix if 10<i<len(env)-29]
from soundwalk import Listening
from campustone import Rooms
from outskirts import Outskirts
from afternoon import Afternoon
class Track(Listening,Rooms,Outskirts,Afternoon):
 def __init__(self,q):
  self.meta=q
  self.t=q['duration']
  self.a=blank(self.t)
  self.seed=zlib.crc32(q['id'].encode())
  self.rng=np.random.default_rng(self.seed)
  self.cues=[]
 def add(self,x,t,d,env=(.01,.06),mode='pk',limit=-12):
  if not len(x) or peak(x)<1e-7:return
  level=min(gain(d)/(peak(x) if mode=='pk' else rms(x)),gain(limit)/peak(x))
  place(self.a,fade(x,*env),t,level)
 def fx(self,name,t,d,length=1,skip=0,pan=0,wide=1,hz=(64,12000),env=(.02,.19),mode='pk',limit=-11,rate=1,room=None):
  x=eq(file(sounds[name],skip,min(length*rate,durations[name]-skip-.003),rate),*hz)
  loc=self.meta['amb']
  # External sound reaches the underground reading rooms only through the well.
  # Keep the nearby page turns, card readers and footfalls in the foreground.
  calm=loc in ('plaza','stage','library','lessons','clock','terrace','nine','links')
  if mode=='rms' and name.startswith('quiet-residential'):
   if loc=='library' or (loc=='stage' and t>16) or (loc=='plaza' and t>51):
    x=eq(x,123,661 if loc=='library' else 944,4);d-=7.29 if loc=='library' else 4.18
   if (loc=='plaza' and t<51) or (loc=='clock' and t>=40) or (loc=='lessons' and t>=15):
    x=eq(x,104,1016,3);d-=3.22
  if mode=='rms' and name=='natural-park1' and loc in ('stage','clock'):
   x=eq(x,171,4789,3);d-=3.64
  if mode=='rms' and name=='plants-swaying1' and loc in ('stage','clock'):
   d-=3.11
  if name=='class-room-quiet1' and mode=='rms':
   # The room recording contains a handful of chair impacts. Keep the diffuse
   # part behind the close shoe contacts, without replaying the same clicks.
   from scipy import ndimage
   stride=480
   energy=np.sqrt(np.add.reduceat((x*x).mean(axis=1),np.arange(0,len(x),stride))/stride)
   gate=np.percentile(energy,42)*1.21
   atten=np.minimum(1,(gate/np.maximum(energy,1.e-7))**.937)
   atten=ndimage.gaussian_filter1d(ndimage.minimum_filter1d(atten,6),1.43)
   x*=np.interp(np.arange(len(x))/stride,np.arange(len(atten)),atten).astype('float32')[:,None]
   x=eq(x,75,1645)
   if calm:
    from chambertone import airprint
    offset=self.rng.uniform(1,51-len(x)/S)
    b=eq(airprint('quiet-residential-area1',offset,len(x)/S),89,1826,3)
    # Small, occasional movements behind a steady room ambience.
    if len(b)==len(x):
     x=b+(.069 if loc=='library' else .109 if loc=='stage' else .14)*rms(b)/max(1e-8,rms(x))*x
    d-=2.652 if loc=='library' else 2.193
   else:d-=6.246
  if name=='kan_ge_school01' and mode=='rms':
   x=eq(x,171,1360);d-=6.78
  x=stereo(x,wide,pan)
  if room:x=space(np.vstack((x,blank(room[0]*.83))),*room)
  self.cues.append([name,t,len(x)/S,d])
  self.add(x,t,d,env,mode,limit)
 def bed(self,name,t,b,d,pan=0,wide=1,hz=(53,8100),ramp=1.44,skip=None,limit=-14):
  last=t
  while last<b-.002:
   dur=durations[name]-.38
   if skip is None:offset=float(self.rng.uniform(.03,max(.034,dur-min(b-last,dur-.2))))
   else:offset=min(skip,dur-.33)
   length=min(b-last,dur-offset)
   r=min(ramp,length*.28)
   self.fx(name,last,d,length=length,skip=offset,pan=pan,wide=wide,hz=hz,env=(min(.29 if last<=.01 else r,r),min(.43 if last+length>=self.t-.01 else r,r)),mode='rms',limit=limit)
   if last+length>b-.005:break
   last+=length-r*1.03
   skip=None
 def walk(self):
  for sh in self.meta['shots']:
   if not sh.get('contacts'):continue
   surface=sh.get('amb',self.meta['amb'])
   outdoor=surface in ['square','avenue','lawn','park','street','pond','court','out','evening','green','riverside']
   if surface in ('east','south','slope','ridge','courts','portico','residence','green','school','field','west','north','dusk','labs'):outdoor=True
   b=sh['start']/60
   scale=sh['stride'][3]
   room=(.43,.07) if outdoor else ((1.49,.239) if surface in ['lobby','stage','metro','hall','ride','atrium','foyer'] else (.64,.151))
   for j,u in enumerate(sh['contacts']):
    if u<0 or u>sh['duration']-.068:continue
    if surface in ('east','south','slope','ridge','courts','portico','residence'):
     arcade=surface=='portico' or (surface=='ridge' and 6.415<u<13.743) or (surface=='south' and 3.714<u<9.615)
     room=(.81,.189) if arcade else (.513,.096)
    if surface=='links':
     outdoor=u>3.93
     room=(.743,.123) if not outdoor or u>53.29 else (.379,.071)
    if surface=='west':
     outdoor=not (65.793<u<77.837)
     room=(.47,.079) if outdoor else (.924,.193)
    if surface=='nine':
     outdoor=u<36.813
     room=(.467,.086) if outdoor else (1.268,.193) if u<48.625 else (1.79,.219)
    if surface=='terrace':
     outdoor=u>33.584
     room=(.419,.093) if outdoor else (1.186,.188) if u<30.337 else (.784,.216)
    if surface=='field':
     outdoor=not (43.611<u<62.552)
     room=(.447,.075) if outdoor else (1.449,.304)
    if surface=='labs':
     room=(.934,.186) if 32.479<u<41.128 else (.486,.097)
    if surface=='skyway':
     outdoor=13.278<u<17.647 or u>31.938
     room=(.495,.081) if outdoor else (1.39,.213)
    if surface=='home':
     room=(1.613,.211) if u<16.943 else (.513,.114)
    if surface=='clock':
     outdoor=u<37.978
     room=(.491,.078) if outdoor else (1.86,.264) if u<54.61 else (1.31,.247)
    if surface=='lessons':
     outdoor=6.717<u<16.029 or 24.881<u<32.774
     room=(1.308,.232) if outdoor else (.841,.165)
    if surface=='lunch':
     room=(1.257,.194)
    if surface=='stage':
     outdoor=u<11.72
     room=(.571,.079) if outdoor else (1.176,.158) if u<19.49 else (2.046,.284)
    if surface=='library':
     room=(1.041,.184) if 16<u<53 or 103<u<114 else (.611,.117)
    if surface=='kuramae':
     outdoor=u<21.3
     room=(.82,.148) if outdoor else (1.93,.227) if 18.2<u<51 else (.89,.172)
    if surface=='plaza':
     room=(1.278,.224) if u<56 else (1.724,.206) if u<72 or u>98 else (.846,.132)
    if surface=='ride':
     room=(1.16,.166) if u<2.81 else (1.59,.217) if u<25.28 else (1.188,.194) if u<37.7 else (.632,.098)
    p=(-1 if j%2==0 else 1)*self.rng.uniform(.088,.22)
    for k,name in enumerate(['walk-asphalt1','walk-school1'] if outdoor else ['walk-school1','walk-leather-shoes1']):
     pool=shoes(name);v=pool[int(self.rng.integers(len(pool)))]
     v=eq(v,73 if k==0 else 143,4100 if k==0 else 2600)
     v=signal.resample(v,round(len(v)*self.rng.uniform(.93,1.079))).astype('float32')
     v=space(stereo(np.vstack((v,blank(.34))),.46,p),*room)
     level=(-20.4 if k==0 else -28.4)+self.rng.uniform(-2.3,1.1)+db(scale/.8)+db(sh['power'][j] if 'power' in sh else 1)
     if surface in ('school','pond','green','dusk','field','labs'):level-=1.636
     if surface=='pond':level-=2.042
     if surface=='field' and u<9.064:level-=3.859
     if surface=='home':level+=1.872
     if surface=='nine' and u>48.624:level-=2.271
     if surface=='ride':level+=(3.43 if 10.57<u<24 else 2.8 if 3<u<37 else 1.9)
     if surface in ['library','stage','lessons','quiet']:level-=4.8
     if surface in ['plaza','library','kuramae','clock','lessons','stage']:level-=1.754
     if surface=='stage' and (u<18.8 or u>40.52):level+=3.28
     if surface=='library':level+=2.28
     if surface in ('clock','lessons','stage','plaza'):level+=2.069
     self.add(v,b+u-.079+.012*k,level,(.031,.183))
 def cue(self,name,t,d,ramp=(.151,.66),skip=0,length=None):
  src=file(WALK_ROOT/'work'/'music'/(name+'.wav'),skip,length)
  self.add(src,t,d,ramp,mode='rms',limit=-10.61)
  self.cues.append(['score/'+name,t,len(src)/S,d])
 def dawn(self):
  self.bed('quiet-residential-area1',0,self.t,-42.639,.04,.92,(172,4000),1.64,17.42)
  self.bed('plants-swaying1',.05,self.t,-42.317,.178,1.143,(90,7628),1.57,8.43)
  self.bed('sparrow-morning1',0,13.281,-42.48,-.32,.9,(650,9740),1.52,27.61)
  self.bed('morning_city',11.406,self.t,-40.06,-.13,.96,(70,3800),1.22,4.091)
  self.fx('Jpn_white_eye1',.02,-31.626,3.096,1,-.266,.9,(1681,10416),(.238,.656))
  # Music is placed in the final mix, so the real pedal release can ring into the train.
  self.fx('subway_arrive',self.t-1.88,-27.418,1.883,14.284,.283,1.015,(48,2017),(1.304,.094))
 def foyer(self):
  self.bed('employee_cafeteria2',0,self.t,-38.514,-.231,1.062,(168,4130),1.33,242.211)
  self.bed('class-room-quiet1',0,self.t,-44.61,.32,.926,(152,2330),1.335,5.56)
  self.bed('quiet-residential-area1',0,self.t,-38.291,.318,1.01,(184,1696),1.45,19.23)
  self.fx('page1',6.907,-33.619,.61,.106,-.53,.766,(249,4310),(.026,.187),rate=.881,room=(1.423,.36))
 def at(self,key):
  return next(s['start']/60 for s in self.meta['shots'] if s['key']==key)
 def square(self):
  self.bed('city_daytime',0,self.t,-34.915,.08,1.096,(55,7860),1.31,5.14)
  self.bed('morning_city',0,13.324,-37.871,-.45,.915,(102,6982),1.354,2.417)
  self.bed('subway-passage1',8.471,19.438,-42.3,.22,.771,(233,3167),2.347,28.518)
  self.bed('plants-swaying1',9.181,20.814,-41.511,.34,1.188,(182,6104),2.113,9.52)
  self.fx('sparrows',11.681,-30.836,4.396,2.423,.47,.838,(1342,8860),(.378,1.273))
  self.bed('quiet-residential-area1',19.114,29.753,-38.115,-.274,1.21,(118,5209),1.937,13.064)
  self.fx('city_daytime',20.157,-27.745,8.794,25.326,-.504,.878,(67,3420),(.779,2.166))
  self.fx('corvus-macrorhynchos-cry1',24.618,-34.866,.531,0,-.224,.426,(163,7130),(.014,.119),room=(1.118,.198))
  self.bed('morning_city',28.193,self.t,-36.524,.264,.911,(122,6465),1.771,1.883)
 def kuramae(self):
  self.bed('city_daytime',0,23.189,-35.642,-.278,1.02,(67,4870),2.23,6.539)
  self.bed('quiet-residential-area1',0,22.514,-37.145,.278,.975,(68,7242),1.53,14.085)
  self.bed('plants-swaying1',0,15.45,-39.754,.192,1.043,(315,6586),1.53,10.361)
  self.bed('employee_cafeteria3',5.431,24.438,-41.948,-.369,.804,(157,3536),1.58,258.05)
  self.fx('walk-leather-shoes1',15.666,-30.378,2.97,.337,.346,.371,(312,3692),(.391,1.284),room=(.868,.249))
  self.bed('quiet-residential-area1',20.36,self.t,-36.454,.17,.889,(101,1511),1.34,17.84)
  self.bed('class-room-quiet1',21.931,self.t,-40.061,-.31,1.097,(91,3184),1.78,7.26)
  self.bed('employee_cafeteria3',24.384,39.473,-43.217,.3,.779,(201,2144),1.829,226.842)
  self.fx('page2',31.118,-33.402,.796,1.188,-.372,.612,(242,4343),(.052,.223),rate=.797,room=(1.466,.295))
  self.fx('page1',59.303,-34.461,.547,.052,.241,.745,(160,2650),(.037,.225),rate=.927,room=(2.036,.21))
 def street(self):
  t=self.at
  self.bed('city_daytime',0,self.t,-33.919,.027,1.128,(55,8428),1.295,3.46)
  self.bed('morning_city',0,t('fronts')+1,-37.09,-.48,.891,(99,7972),1.454,1.47)
  self.bed('subway-passage1',0,t('fronts')-.146,-42.21,.226,.755,(230,3130),1.247,28.518)
  self.bed('plants-swaying1',.37,t('fronts')+.814,-41.523,.33,1.188,(121,6001),1.353,9.42)
  self.bed('quiet-residential-area1',t('fronts')-1.08,t('tokyu')+2.26,-38.218,-.274,1.218,(127,5200),1.036,13.064)
  self.fx('sparrows',t('fronts')+.857,-30.812,4.293,2.916,.47,.84,(1342,8860),(.416,1.142))
  self.fx('city_daytime',t('lights')+1.812,-28.619,8.685,25.087,-.497,.89,(64,3392),(.662,2.17))
  self.fx('corvus-macrorhynchos-cry1',t('banks')+1.194,-34.88,.538,0,-.237,.384,(166,7680),(.019,.141),room=(1.181,.216))
  self.bed('morning_city',t('tokyu')-.671,self.t,-36.01,.267,.914,(151,6835),1.741,.993)
  self.fx('passer-montanus-cry1',t('canopy')+1.05,-27.145,5.804,6.85,.121,.92,(1659,12190),(.531,1.13))
 def lobby(self,t=None):
  if t is None:t=self.at
  g=t('kuraGallery');b=t('kuraDeck');e=t('kuraMeeting');d=t('blueTerminal')
  self.bed('quiet-residential-area1',0,g+1.115,-36.271,.187,1.023,(86,8050),2.026,15.581)
  self.bed('plants-swaying1',.05,g+.433,-39.722,.328,1.118,(113,8220),1.23,10.303)
  self.bed('city_daytime',.09,g+2.734,-34.586,-.272,.99,(54,4762),1.6,3.813)
  self.bed('quiet-residential-area2',4.1,g+.085,-40.522,-.52,1.118,(407,8900),.883,25.96)
  self.bed('employee_cafeteria3',g-.56,b+.365,-42.453,-.259,.923,(148,2392),.78,230.08)
  self.bed('quiet-residential-area1',g-.475,b+1.94,-36.145,.173,.925,(93,1426),1.47,6.14)
  self.bed('class-room-quiet1',t('kuraHall')-2.01,b+.595,-42.443,.149,.85,(106,2222),1.372,4.616)
  self.fx('page2',t('royalBlue')+3.07,-32.682,.821,1.09,-.508,.71,(152,5422),(.129,.143),rate=.771,room=(1.72,.287))
  self.bed('plants-swaying1',b-.294,e+.515,-37.377,.351,1.228,(94,7400),1.142,18.801)
  self.bed('quiet-residential-area2',b-.131,e+.13,-39.105,-.138,1.132,(168,7701),.471,12.364)
  self.bed('city_daytime',b-.44,e+.411,-35.841,.19,1.067,(81,4290),.787,31.667)
  self.bed('class-room-quiet1',e-.187,d+2.465,-38.068,-.31,1.096,(116,2314),1.16,11.738)
  self.bed('quiet-residential-area1',e-.686,self.t,-37.333,.245,.816,(104,1427),1.049,25.28)
  self.bed('employee_cafeteria2',d-.566,self.t,-36.011,.118,.964,(149,4123),.681,198.54)
 def ride(self):
  t=self.t
  self.bed('rail_station',0,3.732,-32.41,.16,.84,(53,1400),1.2,38.195)
  self.bed('rail_station',1.099,26.382,-34.003,-.23,.99,(53,6240),1.125,20.503)
  self.bed('subway-passage1',.915,16.137,-38.943,.039,.912,(226,4037),1.42,39.715)
  self.fx('train-stop1',.081,-21.208,1.854,15.197,.307,.83,(51,3111),(.291,.544),rate=.953)
  self.fx('train-door1',.295,-15.102,1.773,.004,.164,.87,(89,10314),(.015,.28),room=(1.19,.195))
  self.fx('train-door1',.517,-25.136,1.587,.131,-.54,.61,(136,7350),(.148,.327),rate=1.127,room=(1.329,.183))
  self.bed('kan_ge_densyahome01',3.013,13.021,-37.212,-.556,1.14,(115,5847),2.17,9.43)
  self.bed('escalator2',6.124,25.923,-35.185,.479,.896,(78,4833),2.397,9.885)
  self.bed('escalator1',11.54,19.644,-38.644,.551,.78,(102,3895),1.299,.47)
  self.bed('subway-passage1',14.927,34.142,-37.923,-.158,.972,(157,4220),1.698,6.217)
  self.bed('rail_station',24.183,39.982,-36.815,-.18,.996,(51,2390),1.68,10.624)
  self.bed('subway_gate_ent',26.519,41.616,-34.226,.109,.948,(122,6784),1.968,14.551)
  tap=self.meta['shots'][0]['tapAt']
  self.reader(tap+.024,.314)
  self.fx('escalator1',tap+.07,-28.183,.584,1.439,.18,.714,(92,3945),(.054,.222),rate=1.281)
  self.bed('city_daytime',36.137,t,-36.095,-.081,.83,(63,2234),2.513,16.17)
  self.bed('morning_city',38.15,t,-34.888,-.316,1.042,(63,7216),1.643,.783)
  self.fx('passer-montanus-cry1',41.714,-30.86,2.28,4.179,.398,.68,(1706,10510),(.549,.38))
 def metro(self):
  # The train is on the right of the person waiting. Cross the threshold
  # into a short, upholstered room, then back to a much longer reflection.
  self.bed('rail_station',0,18.55,-35.62,-.15,.95,(52,6700),.74,33.96)
  self.bed('subway-passage1',.02,17.93,-42.4,-.46,.78,(215,3310),1.07,38.89)
  self.bed('subway_arrive',0,12.1,-29.61,.26,1.03,(47,4480),1.53,16.204,-12)
  self.fx('train-stop1',.428,-13.8,14.424,.106,.44,.88,(49,9550),(.994,2.15),rate=1.046,room=(1.52,.183))
  self.fx('train-brake1',6.72,-27.39,3.849,.116,.36,.95,(270,5490),(.68,.31),rate=1.032)
  self.fx('train-door1',12.847,-14.07,1.78,.003,.126,.88,(113,10300),(.02,.304),room=(1.314,.149))
  self.fx('train-stop1',13.27,-20.24,1.92,15.28,-.074,.67,(66,4680),(.176,.63),rate=1.102)
  self.bed('rail_station',16.5,25.512,-32.83,.04,.72,(38,970),1.22,42)
  self.bed('subway-passage1',16.72,24.91,-41,-.42,.85,(96,1820),1.42,41.06)
  self.bed('rail_station',24.02,35.82,-34.65,-.25,.99,(48,5710),.97,25.51)
  self.bed('subway-passage1',24.18,36,-39.23,.21,.927,(201,3990),.684,15.02)
  self.bed('kan_ge_densyahome01',24.31,35.9,-38.35,.54,.85,(93,4720),1.67,4.55)
  self.bed('rail_station',35.21,39.05,-33,-.21,.89,(45,1654),.77,29.89)
  self.bed('subway-passage1',37.067,53.13,-37.1,.24,1.12,(179,4920),.78,38.21)
  self.bed('rail_station',37.28,self.t,-34.91,-.303,1.07,(55,7940),1.3,29.72)
  self.bed('escalator2',45.09,self.t,-33.99,.133,.96,(81,5631),3.12,10.372)
  self.bed('escalator1',51.23,self.t,-37,-.27,.86,(52,2710),1.8,.92)
  self.fx('train_start1',52.13,-26.3,7.127,9.37,-.23,.9,(46,1840),(1.72,.557))
 def reader(self,t,pan=.136):
  y=blank(.67)
  for off,f,duration in [(0,1760,.079),(.1145,2093,.074)]:
   x=np.arange(frames(duration),dtype=np.float32)/S
   b=np.sin(2*np.pi*x*f)+.055*np.sin(4*np.pi*x*f+.09)
   place(y,fade(b[:,None],.002,.012),off)
  self.add(space(stereo(y,1,pan),.93,.228),t,-28.62 if self.meta['amb']=='library' else -22.65,(0,.065))
  self.fx('page2',t-.101,-29.4,.275,1.105,pan,.31,(165,3070),(.02,.09),rate=.865)
 def exit(self):
  self.bed('escalator2',0,7.686,-35.69,.07,1.07,(69,7400),2.18,19.25)
  self.bed('subway-passage1',0,23.628,-38.3,.24,.93,(118,4610),2.21,9.12)
  self.bed('rail_station',0,26.21,-34.71,-.31,.835,(38,3290),1.33,2.057)
  self.bed('subway_gate_ent',10.9,34.84,-34.83,.04,1.06,(81,7100),2.458,7.72)
  self.bed('rail_station',22.96,36.593,-38.33,-.22,.947,(86,4130),1.731,38.102)
  self.bed('subway-passage1',27.734,self.t,-42.483,.49,.867,(135,4130),1.61,45.608)
  gate=next(a for a in self.meta['shots'] if 'tapAt' in a)
  t=gate['start']/60+gate['tapAt']
  self.reader(t+.019)
  self.fx('escalator1',t+.04,-28.34,.65,1.506,-.37,.62,(229,5057),(.05,.231),rate=1.21,room=(.77,.164))
  self.bed('morning_city',28.56,self.t,-35.83,-.19,.96,(86,7731),4.629,1.395)
  self.fx('passer-montanus-cry1',37.206,-24.83,3.464,4.16,-.39,.78,(1770,11798),(.763,.587))
 def seat(self):
  self.bed('employee_cafeteria2',0,self.t,-36.65,-.271,1.018,(184,3431),skip=273.324)
  self.bed('quiet-residential-area1',0,self.t,-40.02,.311,1.115,(128,1012),skip=23.064)
  self.bed('employee_cafeteria3',1.79,11.463,-41.03,.199,.894,(184,2990),1.53,249.123)
  self.bed('quiet-residential-area2',12.751,self.t,-40.646,.064,.825,(198,1693),1.78,22.616)
  self.fx('page2',.386,-29.385,.51,.754,.436,.786,(129,4781),(.03,.194),rate=.724)
  self.fx('class-room-quiet1',13.089,-23.91,1.476,14.87,.251,.767,(78,4263),(.117,.316),room=(.64,.178))
  self.fx('page2',14.298,-27.226,.56,1.337,-.089,.748,(119,1821),(.047,.189),rate=.612)
  self.fx('page1',15.144,-33.44,.47,.117,-.395,.59,(183,2450),(.038,.126),rate=.779)
 def lounge(self):
  self.bed('employee_cafeteria2',0,self.t,-36.21,-.27,1.01,(203,3520),skip=273.06)
  self.bed('quiet-residential-area1',0,self.t,-39.98,.26,1.07,(121,1950),skip=18.733)
  self.bed('employee_cafeteria3',2.22,16.68,-40.58,.19,.871,(203,3220),2.14,249.1)
  self.bed('quiet-residential-area2',19.2,self.t,-38.7,.14,.8,(210,5700),1.23,22.59)
  self.fx('page2',7.12,-31.8,.52,.74,.58,.69,(125,4300),(.03,.19),rate=.72)
  self.fx('class-room-quiet1',19.062,-23.31,1.46,14.875,.21,.76,(74,4200),(.123,.29),room=(.63,.177))
  self.fx('page2',20.26,-26.9,.53,1.3,-.15,.75,(111,1750),(.045,.198),rate=.593)
  self.fx('page1',21.11,-32.4,.46,.145,-.34,.54,(170,2210),(.04,.113),rate=.82)
 def finish(self):
  self.walk()
  self.a=fade(self.a,.2,.34)
  scale=min(gain(-26.3)/rms(self.a),gain(-3.05)/peak(self.a))
  self.a*=scale
  target=out/(self.meta['id']+'.wav')
  save(target,self.a)
  target.with_suffix('.json').write_text(json.dumps(self.cues))
if __name__=='__main__':
 for key in sys.argv[1:]:
  q=chapter(key)
  tr=Track(q)
  getattr(tr,q['amb'])()
  tr.finish()
