"""Skyline in D | original score for Ookayama
Render with Python 3.12, numpy and imageio_ffmpeg, from this directory:
    python score.py
No samples, soundfonts, or external audio. 120 bpm | 20 bars | 40 seconds.
The final WAV is stereo 24-bit PCM at 48 kHz.
"""
from pathlib import Path
import subprocess, re, json, wave, time
from functools import lru_cache
import numpy as np
import imageio_ffmpeg

S = 48000
N = S*40
TAU = np.pi*2
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
rng = np.random.default_rng(170128)
U = rng.uniform
B = .5
now = time.time()
def log(*a): print(round(time.time()-now,2), *a, flush=True)
def clock(d):
    return np.arange(int(S*d),dtype=np.float32)/S

def bus(): return np.zeros((N,2),np.float32)
lead, keys, harp, cloud, bass, kit, cym, fx, kick = (bus() for _ in range(9))
def put(y, start, x, level=1., pan=0):
    l = round(S*start)
    z = min(l+len(x),N)
    if max(l,0) >= z: return
    src = x[max(0,-l):z-l]
    if src.ndim==1:
        y[max(0,l):z,0] += src*(level*(1-pan)**.5)
        y[max(0,l):z,1] += src*(level*(1+pan)**.5)
    else:
        y[max(0,l):z] += src*level

def tonal(m): return 440*2.**((m-69)/12)
def env(t, rise, hold, fall):
    return np.minimum(t/rise,1.)**.65 * np.exp(-np.maximum(0,t-hold)/fall)
def taper(x, sec=.01):
    n=min(len(x),int(S*sec))
    x[-n:]*=np.linspace(1,0,n)
    return x
def filter_fft(x, lo, hi):
    f=np.fft.rfftfreq(len(x),1/S)
    response=(1+(lo/np.maximum(.1,f))**6)**-.5 * (1+(f/hi)**6)**-.5
    return np.fft.irfft(np.fft.rfft(x)*response,len(x)).astype('f')
def noise(size,lo,hi):
    buf=filter_fft(rng.standard_normal(size).astype('f'),lo,hi)
    return buf/np.std(buf)
@lru_cache(None)
def bank(lo,hi):
    return noise(262144,lo,hi)
def air(t,lo,hi):
    x=bank(lo,hi)
    k=rng.integers(0,len(x)-len(t))
    return x[k:k+len(t)]

# Soft piano strings with an inharmonic upper register, detuned duplex,
# and a hammer that speaks through wood before the partials open out.
@lru_cache(None)
def piano(m, bright):
    f=tonal(m)
    t=clock(4.25)
    q=TAU*f*(t+.000009*(1-np.exp(-60*t)))
    r=(f/330)**.42
    x=np.zeros_like(t)
    for i,v in enumerate((1,.54,.34,.122,.148,.077,.033,.030,.020),1):
        if f*i>10200: break
        p=i*(1+.000080*(i*i-1)*r)
        phase=U(-1.5,1.5)
        a=np.sin(p*q+phase)
        if i<=3: a=.7*a+.30*np.sin(p*1.00155*q+phase+.12)
        x+=a*(v*bright**min(i-1,4))*np.exp(-t*(.86+(i-1)*.62)*r)
    x*=np.minimum(t/.0037,1)
    click=t[:5100]
    x[:len(click)]+=(.07*air(click,400,1370)+.036*air(click,1300,4700))*env(click,.001,0,.012)
    return x

def key(dst,at,m,d,a,p=0,br=.85):
    w=piano(m,br)
    t=clock(min(4.25,d+.65))
    x=w[:len(t)]*np.exp(-np.maximum(t-d,0)/.096)
    put(dst,at,taper(x),a,p)

# A pair of differently tuned physical resonators under each lead note.
def mark(at,m,d,a,p=0):
    f=tonal(m)
    t=clock(min(d+1.45,3.25))
    q=TAU*f*(t+.000017*(1-np.exp(-75*t))) + .064*np.sin(36*t)*np.minimum(t*3,1)
    y=(np.sin(q)+.33*np.sin(1.997*q+.25)*np.exp(-3.8*t)
       +.177*np.sin(3.007*q-.51)*np.exp(-8.2*t)
       +.102*np.sin(4.017*q)*np.exp(-21*t)
       +.060*np.sin(5.65*q+.23)*np.exp(-39*t)
       +.13*np.sin(1.003*q)*np.exp(-1.2*t))
    y*=env(t,.00285,d,.184)*np.exp(-1.84*t)
    y+=.17*np.sin(q*.5)*env(t,.005,d,.18)*np.exp(-2.55*t)
    y+=.085*air(t,1200,5300)*env(t,.001,0,.0095)
    put(lead,at,taper(y),a*.79,p)
    key(lead,at+.0085,m,d+.04,.41*a,-p,1.035)
    key(lead,at+.013,m-12,d+.04,.33*a,p-.07,.82)

def pluck(at,m,d,a,p):
    t=clock(d+.34)
    q=TAU*tonal(m)*(t+.000041*(1-np.exp(-39*t)))
    y=np.sin(q-.135*np.exp(-18*t)*np.sin(q*2))
    for h,v in ((2,.54),(3,.35),(4,.23),(6,.095),(7,.08)):
        y+=v*np.sin(q*h+.16*h)*np.exp(-t*(h-1)*6.9)
    y+=.079*air(t,2100,6550)*np.exp(-t*59)
    y*=env(t,.0018,d,.056)*np.exp(-5.1*t)
    put(harp,at,taper(y),a,p)

def pad(at,m,d,a,p):
    t=clock(d+1.75)
    f=tonal(m)
    for side in (-1,1):
        q=TAU*f*t*2**((side*U(3.6,6.7))/1200)
        q+=.15*np.sin(TAU*U(.3,.9)*t)
        y=np.sin(q)+.4*np.sin(q*2+.3)+.19*np.sin(q*3)+.09*np.sin(q*4)+.036*np.sin(q*6)
        y*=env(t,.18,d,.36)*(.78+.22*np.sin(4.2*t+U(0,5)))
        put(cloud,at,taper(y,.23),a*.55,side*.82+p*.18)

def low(beat,m,d,a=1.,into=0):
    t=clock(d*B+.129)
    f=tonal(m)
    f2=tonal(into) if into else f
    phase=TAU*(f*(t+.00091*(1-np.exp(-45*t)))+(f2-f)*.02*(1-np.exp(-t*50)))
    y=np.sin(phase)+.32*np.sin(phase*2+.2)+.161*np.sin(phase*3+.6)
    y+=np.exp(-6.*t)*(.17*np.sin(phase*2)+.14*np.sin(phase*4)+.056*np.sin(phase*6))
    y=np.tanh(1.1*y)*env(t,.006,d*B,.023)*np.exp(-.56*t)
    put(bass,beat*B,taper(y),.338*a)
log('instruments')

# Score in quarter-note units. Each entry gives duration, bass, piano voicing,
# a high broken figure (index order), dynamics and accompaniment.
G    = (31, (50,54,57,59,62))
A    = (33, (52,57,59,61,64))
Ag   = (31, (52,57,59,61,64))
D    = (38, (50,54,57,61,64))
D6   = (38, (50,54,57,59,64))
Df   = (30, (50,57,61,64,66))
E    = (28, (52,55,59,62,66))
F    = (30, (52,54,57,61,64))
Bm   = (35, (50,54,57,61,66))
B7   = (35, (51,54,57,61,66))
Csh  = (37, (52,55,59,61,64))
Fs   = (30, (52,56,58,61,66))
As   = (33, (50,55,59,62,64))
Ab   = (33, (49,55,59,64,66))
G6   = (31, (50,55,59,64,69))

form = [
(0,4,D6,'open',.66),(4,4,As,'open',.72),
(8,4,G,'ring',1.),(12,4,A,'skip',.96),
(16,2,Df,'skip',.97),(18,2,Bm,'push',.98),
(20,4,E,'run',.97),(24,2,F,'run',1.),(26,2,B7,'push',.96),
(28,2,E,'push',.95),(30,2,As,'push',1.),
(32,4,D,'glass',1.),(36,2,Csh,'glass',.91),(38,2,Fs,'push',.9),
(40,2,Bm,'ring',.98),(42,2,A,'skip',.87),
(44,4,G6,'float',.94),(48,4,Df,'float',.91),
(52,2,E,'ring',.97),(54,2,Ab,'push',1.),
(56,4,G,'run',1.04),(60,4,Ag,'skip',1.),
(64,2,F,'ring',1.),(66,2,Bm,'run',1.02),
(68,2,E,'push',1.),(70,2,As,'push',.97),
(72,8,D6,'close',.97)]
stabs={
'open':[(0,3.1,.82)],
'ring':[(0,1.21,1.),(1.56,.65,.86),(2.76,.64,.73),(3.5,.39,.79)],
'skip':[(0,.63,.92),(.80,.37,.59),(1.5,1.12,1.),(3.23,.53,.84)],
'run':[(0,.75,1.),(1.26,.36,.62),(1.75,.60,.8),(2.5,.36,.78),(3.52,.35,.9)],
'push':[(0,.75,1.),(.79,.38,.69),(1.51,.43,.81)],
'glass':[(0,1.9,.94),(2.52,.80,.87),(3.27,.47,.68)],
'float':[(0,3.52,1.),(2.78,.71,.66)],
'close':[(0,6.2,1.)],
}
lines={
'open':[(2.5,2),(3.5,3)],
'ring':[(.51,2),(.78,3),(1.27,4),(2.,1),(2.49,3),(3.,4),(3.74,2)],
'skip':[(.27,3),(.52,4),(1.24,2),(1.76,3),(2.02,1),(2.51,4),(3.51,3)],
'run':[(.25,2),(.52,1),(.78,3),(1.,4),(1.5,2),(1.78,0),(2.,1),(2.28,3),(2.53,4),(3.,2),(3.52,3),(3.77,1)],
'push':[(.27,4),(.51,3),(1.,2),(1.29,1),(1.75,3)],
'glass':[(.75,4),(1.5,2),(2.,1),(2.26,3),(3.,4),(3.49,2)],
'float':[(.52,1),(1.03,2),(1.56,3),(2.28,4),(3.04,3),(3.82,2)],
'close':[(.26,1),(.52,2),(.77,3),(1.,4)]}
for i,(pos,dur,(root,v),style,dyn) in enumerate(form):
    for start,length,vel in stabs[style]:
        if start>dur-.37 or (style=='run' and dur<3 and start>1.57): continue
        if pos in (4,30,42,54,70) and start>=dur-.6:continue
        for k,m in enumerate(v):
            if start>0 and k==0:continue
            stagger=.026 if style in ('open','close','float') else .0046
            vel2=vel*dyn*U(.89,1.08)*(.82 if k==3 else 1)
            key(keys,(pos+start)*B+stagger*k+U(0,.004),m,min(dur-start,length)*B,
                .093*vel2,(k-2)*.227-.024,.92 if pos<44 or pos>=55 else .75)
    for k,m in enumerate(v):
        vel=.038 if pos<8 or pos>=44 else .029
        if pos==72:vel=.033
        pad(pos*B+.012*k,m+(12 if k in (1,3) else 0),dur*B*(.59 if pos==72 else .985),
            vel*dyn,(k-2)*.3)
    if pos==0:continue
    for j,(start,k) in enumerate(lines[style]):
        if start>dur-.14 or (pos in (30,42,54,70) and start>=dur-.55): continue
        level=.08 if style=='float' else .061 if style in ('run','push','close') else .072
        shift=12 if k<2 or (j%4==1 and v[k]<=61) else 0
        pluck(B*(pos+start)+U(-.005,.005),v[k]+shift,.19,level*U(.78,1.19),
              (-1)**(j+i)*U(.53,.87))

# Resolve the last suspended dominant, and add the long low strings at the logo.
for m in (49,55,61,64):
    key(keys,35.50+U(0,.025),m,.206,.060,-.28)
for at,m,d,velocity in ((0,38,1.85,.116),(2,45,1.6,.09),(22,43,1.45,.09),
                        (24,42,1.5,.099),(36,38,3.25,.15),(36.023,45,2.68,.065)):
    key(keys,at,m,d,velocity,-.22,.85)

# The opening fourth and rising second return in three different registers.
# Each tuple is onset, MIDI pitch, length and intensity.
melody=[
(0,69,.81,.93),(.98,74,.56,1.03),(1.75,76,.82,.85),(2.52,78,1.21,.89),
(4.02,76,1.,.78),(5.5,71,.75,.77),(6.26,69,.75,.62),
(8,74,.78,1.1),(8.76,76,.44,.83),(9.50,78,1.28,.96),(11,81,.57,.9),
(11.75,76,1.32,.96),(13.52,73,.59,.76),(14.26,71,.53,.77),(15,69,.7,.9),
(16,73,.76,.91),(16.77,74,.56,.8),(17.51,76,.84,.94),(18.5,69,.44,.7),
(19,66,.46,.67),(19.5,64,.37,.63),
(20,67,.88,.94),(21,71,.37,.73),(21.52,74,.81,.93),(22.51,76,.64,.84),
(23.25,74,.37,.73),(23.76,73,.92,.89),(25.27,69,.41,.74),
(26,71,.81,.94),(27,75,.55,.9),(27.76,76,.84,.92),(29,78,.53,.81),
(29.53,79,1.03,.81),(30.76,76,.58,.71),
(32,69,.82,.89),(32.76,74,.48,.98),(33.52,76,.86,.87),
(35,73,.73,.75),(36,71,.82,.86),(37,67,.47,.71),(37.51,64,.51,.63),
(38,70,.82,.88),(39.25,73,.37,.67),(39.76,74,1.49,.95),
(41.51,78,.51,.76),(42.28,76,.92,.7),
(44,74,1.45,.76),(45.76,69,.83,.63),(46.51,71,1.26,.73),
(48.0,69,.92,.68),(49.5,66,.78,.62),(50.52,64,1.,.61),
(52,67,.72,.87),(52.78,69,.49,.74),(53.52,71,.71,.89),
(54.25,73,.4,.74),(54.77,76,.62,.77),
(56,74,.77,1.12),(56.77,76,.44,.88),(57.5,78,1.12,1.03),
(58.76,81,.84,.9),(60,83,.86,.91),(61,81,.46,.74),(61.52,76,.89,.96),
(62.52,73,.59,.78),(63.27,74,.4,.81),(63.74,76,1.18,.93),
(65.26,78,.55,.87),(66,81,.78,.95),(67,78,.42,.8),(67.5,76,.47,.75),
(68,74,.81,.91),(69,71,.57,.8),(69.76,69,.58,.9),(70.5,76,.47,.76),
(71,73,.54,.89),(72,74,3.6,1.05)]
for i,(pos,m,d,v) in enumerate(melody):
    at=pos*B+U(-.004,.003) if pos%4 else pos*B
    mark(at,m,d*B,.154*v*(440/tonal(m))**.19,.067*np.sin(i*1.41))
    if 44<=pos<52 or 56<=pos<=72:
        key(lead,at+.018,m-12,d*B+.12,.083*v,.25,1.02)
        if 56<=pos<70: pad(at+.006,m-12,d*B,.048*v,-.38)
log('harmony, figures and theme')

# A played bass line rather than a sustained root. Rests let the kicks through.
for pos,dur,(r,v),style,amp in form:
    if pos==0:continue
    if pos==4:
        low(4.02,r,2.36,.38);continue
    if pos==72:
        low(pos,r,4.7,.77);continue
    if style=='float':
        low(pos,r,2.97,.60); low(pos+3.28,r+7,.44,.34); continue
    if dur==4:
        if style=='ring':
            phrase=[(0,0,1.18,1.),(1.53,12,.42,.68),(2.,0,.87,.95),(3.28,7,.44,.7)]
        elif style=='skip':
            phrase=[(0,0,1.34,1.),(1.52,0,.72,.9),(2.51,7,.66,.75),(3.53,12,.34,.64)]
        elif style=='run':
            phrase=[(0,0,.86,1.),(1.,0,.46,.83),(1.53,12,.33,.64),(2.,0,1.,.96),(3.28,7,.45,.72)]
        else:
            phrase=[(0,0,1.57,.83),(2.25,-5,.73,.65),(3.26,0,.61,.86)]
    elif pos in (30,42,54,70): phrase=[(0,0,1.25,.94)]
    elif pos in (18,26,38,66): phrase=[(0,0,.96,.96),(1.27,12,.46,.67)]
    else: phrase=[(0,0,1.27,.94),(1.51,7,.365,.69)]
    for off,j,d,a in phrase:
        low(pos+off+.01,r+j,d,a*(.86 if 32<=pos<44 else 1.),r if j else 0)

# Short round kicks, slap and two microflams, rim, hats and sand.
kick_marks=[]
def thump(pos,a=1.):
    t=clock(.46)
    phi=TAU*(49*t+92*.024*(1-np.exp(-t/.024))+147*.003*(1-np.exp(-t/.003)))
    x=np.sin(phi)+.14*np.sin(2*phi+.38)
    x=np.tanh(1.5*x)*env(t,.0012,.016,.073)
    x+=.105*air(t,1700,5400)*env(t,.0004,0,.006)
    put(kick,pos*B,taper(x),a*.724)
    kick_marks.append((pos*B,a))
def rim(pos,a,pan):
    t=clock(.118)
    x=.54*np.sin(TAU*516*t)*np.exp(-t*62)
    x+=.53*np.sin(TAU*932*t)*np.exp(-t*85)+.37*np.sin(TAU*1660*t)*np.exp(-t*124)
    x+=.48*air(t,1600,4990)*np.exp(-t*106)
    put(kit,pos*B,x*env(t,.0005,1.,.1),.31*a,pan)
def clap(pos,a):
    t=clock(.241)
    hit=pos*B+U(.004,.009)
    sine=TAU*(193*t+.86*(1-np.exp(-t/.010)))
    x=(np.sin(sine)+.31*np.sin(1.69*sine))*env(t,.001,0,.038)
    x+=.26*air(t,710,5300)*env(t,.0008,0,.060)
    put(kit,hit,taper(x),.289*a)
    for h,p in ((-.009,-.39),(.002,.29),(.016,-.15)):
        y=air(t,780,2420)*env(t,.0007,0,.011)+.36*air(t,2500,7600)*env(t,.001,0,.021)
        put(kit,hit+h,taper(y),.128*a,p)
def hat(pos,a,p,opened=False):
    t=clock(.29 if opened else .112)
    y=air(t,6310,12800)+.37*air(t,9450,15810)+.19*air(t,3800,5300)
    y*=env(t,.001,0,.048 if opened else .013)
    put(cym,pos*B+U(-.0015,.004),taper(y),.085*a,p)
def sand(pos,a,p):
    t=clock(.165)
    y=.68*air(t,4330,8150)+.31*air(t,8150,13100)
    y*=env(t,.018,.019,.019)
    put(cym,pos*B-.013+U(-.005,.004),taper(y),a*.049,p)
drums=[
# time | kick accents | backbeats | shaker intensity
(4,[],[],.33),
(8,[0,1.5,2.,3.28],[1,3],.83),
(12,[0,1,2.,2.76,3.5],[1,3],.81),
(16,[0,1,2,3.25],[1,3],.88),
(20,[0,1.,2.,3.,3.75],[1,3],.97),
(24,[0,1.,2.,3.],[1,3],.96),
(28,[0,1.,1.75,2.],[1,3],.91),
(32,[0,1.5,2.27],[],.55),
(36,[0,1.52,2.,3.49],[],.65),
(40,[0,1,2.],[1],.68),
(44,[0],[],.15),
(48,[],[],.25),
(52,[0,1,2.],[1],.64),
(56,[0,1,2,3.,3.75],[1,3],1.),
(60,[0,1,2,3.],[1,3],.93),
(64,[0,1.,1.75,2.,3.],[1,3],1.),
(68,[0,1.,2.,2.75],[1,3],.84),
(72,[0],[],0.)]
for start,beats,accents,strength in drums:
    for p in beats:
        thump(start+p,(1 if p==0 else .84 if p%1==0 else .62)*
              (.52 if start==44 else .75 if start in (32,36,40,52,72) else 1.))
    for p in accents:
        clap(start+p,.69 if start in (40,52) else .87)
    if start in (32,36,40):
        rim(start+1.026,.79,-.17)
        if start!=40:rim(start+3.012,.86,.16)
    if not strength:continue
    for j in range(4):
        pos=start+j
        if pos in (7,31,43,55,71):continue
        hat(pos+.505,strength*U(.79,1.),.26,j in (1,3) and strength>.75)
        if strength>.49:
            hat(pos+.012,strength*U(.22,.45),.22)
        if strength>.92 or (strength>.5 and j%2):
            for k in range(4):
                sand(pos+k*.25+.018*(k%2),strength*U(.79,1.09)*(.39,.76,.48,.86)[k],-.49)
        elif strength>=.23:
            sand(pos+.767,strength*.76,-.48)
for pos in (6.77,11.78,15.27,17.25,18.77,23.77,25.25,29.76,34.27,37.76,41.74,51.79,53.26,57.27,62.76,65.27,69.75):
    rim(pos,U(.21,.41),U(-.6,.6))
for base in (19,31,55,71):
    for j in range(3):
        hat(base+.25*j,.32+.13*j,.38-j*.39)
    if base in (19,55):
        rim(base+.256,.42,-.4);rim(base+.52,.54,.2)
log('bass, drums')

# Reverse keys, spun-glass flourishes and two layers of filtered breeze.
def crossing(sec,d,a,notes):
    for k,m in enumerate(notes):
        length=int(S*(d-.05*k))
        x=piano(m,.87)[:length][::-1].copy()
        x*=np.linspace(0,1,len(x),dtype='f')**1.85
        put(fx,sec-length/S-.019,taper(x,.038),a*.079,(-1)**k*.51)
    for p in (-.81,.81):
        t=clock(d+1.16)
        span=np.minimum(t/d,1)
        y=air(t,780,3100)*(1.06-span*.83)+air(t,2800,8440)*span*.64
        y*=span**2.1*np.exp(-np.maximum(0,t-d)/.215)
        put(fx,sec-d,taper(y,.22),a*.036,p)
def bloom(sec,level):
    t=clock(1.23)
    x=np.sin(TAU*(42*t+2.18*(1-np.exp(-9*t))))*env(t,.024,.024,.195)
    put(fx,sec,taper(x),.262*level)
    for p in (-.7,.7):
        y=(air(t,5300,15120)+.46*air(t,2700,6430))*env(t,.008,.012,.24)
        put(fx,sec,taper(y),.016*level,p)
for s,d,a,v in [
    (4,1.48,.94,[59,62,69,74]),(10,.72,.7,[55,59,64]),
    (16,1.,.8,[57,61,64]),(22,.91,.67,[59,62,64,69]),
    (28,1.36,1.,[59,62,66,69]),(36,.78,.74,[57,62,66])]:
    crossing(s,d,a,v)
    bloom(s,a)
for pos,notes,a,step in [(6.5,[62,64,69,71,74],.87,.094),
                          (31.1,[81,76,74,69],.65,.078),
                          (44.07,[67,69,71,74,78,81],.83,.118),
                          (54.47,[61,64,66,69,71,73,76],.83,.091),
                          (72.10,[62,69,74,76,81],.67,.131)]:
    for j,m in enumerate(notes):
        pluck(pos*B+j*step,m,.43,.071*a,(-1)**j*.59)
# Sidechain: soft gain dips under the drum and a natural return.
duck=np.zeros(N,'f')
for at,amt in kick_marks:
    t=clock(.323)
    i=int(S*(at-.009))
    duck[i:i+len(t)]=np.maximum(duck[i:i+len(t)],amt*env(t,.009,.051,.071))
bass*=(1-.64*duck)[:,None]
for group,g in ((keys,.21),(cloud,.42),(harp,.21),(fx,.17)):
    group*=(1-g*duck)[:,None]
def feedback(x,delay,amount,reps):
    acc=bus()
    for k in range(1,reps+1):
        i=round(S*k*delay)
        acc[i:]+=x[:-i,::(-1)**k]*amount**k
    return acc
def room(x,d,predelay,fall,lo,hi):
    # Diffuse field with a warmer and longer decay in the lower octaves.
    t=clock(d)
    y=bus()
    length=2**int(np.ceil(np.log2(N+len(t))))
    for j in range(2):
        h=noise(len(t),lo,hi)*np.exp(-t/fall)+.65*noise(len(t),hi,hi*2.2)*np.exp(-t/fall*1.72)
        h*=np.minimum(t/.021,1)
        h/=np.linalg.norm(h)
        for early in (.006,.013,.019,.026,.034,.043,.067):
            h[int(S*early*U(.92,1.08))]+=U(.071,.19)*rng.choice([-1,1])
        inp=x[:,j]*.83+x[:,1-j]*.17
        conv=np.fft.irfft(np.fft.rfft(inp,length)*np.fft.rfft(h,length),length)
        i=int(S*predelay)
        y[i:,j]=conv[:N-i]
    return y
echo=feedback(lead*.85+harp*.49,.375,.248,4)
echo[:,0]*=.73
echo+=feedback(harp*.64,.25,.22,3)
wet=room((lead*.182+keys*.141+harp*.206+cloud*.21+echo*.31+fx*.154),2.47,.032,.405,255,3510)
wet+=room(kit*.183+cym*.125+keys*.108,.67,.012,.109,350,4950)
log('space')
def rms(x):
    return 20*np.log10(np.sqrt(np.mean(x*x))+1e-8)
for label,x in [('melody',lead),('piano',keys),('pluck',harp),('pad',cloud),('bass',bass),
    ('kit',kit),('cym',cym),('fx',fx),('kick',kick),('wet',wet),('echo',echo)]:
    log(label,'RMS %.1f | peak %.2f'%(rms(x),np.max(np.abs(x))))
mix=(lead*1.09+keys*.92+harp*1.22+cloud*1.13+bass+kit*1.33+cym*1.51+fx*1.13+kick+wet+echo*1.18)
# Widen the upper instruments, keeping bass and kick centered.
mid=mix.mean(1)
side=filter_fft((mix[:,0]-mix[:,1])*.5,180,17200)*1.42
mix[:,0]=mid+side
mix[:,1]=mid-side
# DC / sub rolloff and gentle high-end trim, then low-ratio program compression.
for ch in range(2):
    f=np.fft.rfftfreq(N,1/S)
    slope=np.interp(np.log2(f+.001),np.log2([16,50,110,340,465,680,1100,2400,5300,9600,15300,21500]),
                    [-18,-1.,0.,-.3,-1.,.65,2.0,4.4,4.5,3.6,2.9,-7.5])
    x=filter_fft(mix[:,ch],29,17000)
    mix[:,ch]=np.fft.irfft(np.fft.rfft(x)*10**(slope/20),N)
def shape(x):
    lev=np.sqrt(np.mean(x.reshape(-1,480,2)**2,axis=(1,2))+1.e-7)
    g=np.ones_like(lev)
    for j in range(1,len(lev)):
        g0=min(1,(.202/lev[j])**.31)
        g[j]=g[j-1]+(.27 if g0<g[j-1] else .054)*(g0-g[j-1])
    return np.interp(np.arange(N),np.arange(len(g))*480,g).astype('f')[:,None]
mix*=shape(mix)
mix=np.tanh(mix*.915)
mix[-int(S*1.6):]*=np.cos(np.linspace(0,np.pi/2,int(S*1.6)))[:,None]**2
mix[:250]*=np.linspace(0,1,250)[:,None]
log('bar RMS',*[round(float(rms(x)),1) for x in np.split(mix,20)])
def measure(x):
    r=subprocess.run([ffmpeg,'-hide_banner','-nostats','-f','f32le','-ac','2','-ar',str(S),
        '-i','pipe:0','-af','loudnorm=I=-16:TP=-1.3:LRA=9:print_format=json','-f','null','-'],
        input=x.astype('<f4').tobytes(),capture_output=True,check=True)
    obj=json.loads(re.findall(r'\{[^{}]+\}',r.stderr.decode())[-1])
    log('loudness',obj['input_i'],'LUFS / true peak',obj['input_tp'],'dBTP / range',obj['input_lra'],'LU')
    return float(obj['input_i']),float(obj['input_tp'])
loud,pk=measure(mix)
target=-16.
if pk+target-loud>-1.4:
    # Catch the handful of loudest transients with linked lookahead limiting.
    ceiling=10**((loud-target-1.6)/20)
    peak=np.max(np.abs(mix.reshape(-1,96,2)),axis=(1,2))
    gain=np.minimum(1,ceiling/(peak+1.e-7))
    envg=np.ones_like(gain)
    for j in range(1,len(gain)): envg[j]=min(gain[j],envg[j-1]*.958+.042)
    for j in range(len(gain)-2,-1,-1):envg[j]=min(envg[j],.59*envg[j+1]+.41)
    g=np.minimum(envg,np.roll(envg,1))
    mix*=np.interp(np.arange(N),np.arange(len(g))*96,g).astype('f')[:,None]
    loud,pk=measure(mix)
mix*=10**(min(target-loud,-1.27-pk)/20)
measure(mix)
# 24-bit stereo PCM, one least significant bit TPDF dither.
y=np.rint(mix*8388607+rng.random(mix.shape)-rng.random(mix.shape)).astype('<i4')
with wave.open('score.wav','wb') as f:
    f.setparams((2,3,S,N,'NONE','NONE'))
    f.writeframes(y.view('u1').reshape(-1,4)[:,:3].tobytes())
log('written',Path('score.wav').stat().st_size,'bytes')

