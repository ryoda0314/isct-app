"""Scored voicings and pedalled VCSL vibes. Time is in seconds throughout."""
from sections import *
vibes=ROOT/'vcsl'/'VCSL'/'Idiophones'/'Struck Idiophones'/'Vibraphone'/'Soft Mallets'

@lru_cache(33)
def pad_note(k,touch):
 # A2 in this library sounds at 220 Hz (concert A3).
 samples=[(key(p.name.split('_')[2])+12,p) for p in sorted(vibes.glob('*_v'+str(touch)+'_*'))]
 root,path=min(samples,key=lambda it:abs(it[0]-k))
 if abs(root-k)>4:raise ValueError((path,k))
 a=file(path,0,5.042,rate=2**((k-root)/12))
 env=np.max(np.abs(a[:len(a)//96*96].reshape(-1,192)),axis=1)
 on=max(0,int(np.argmax(env>np.max(env)*.049))-5)*96
 a=eq(a[on:],135,14062)
 return a/max(1e-6,rms(a[:frames(.498)]))

class Combo(Band):
 def vibes(self,notes,trim=0,delay=0):
  for line in notes.strip().splitlines():
   for event in line.split('//')[0].split('|'):
    if not event.strip():continue
    p=event.strip().split()
    u=float(p[0])+delay;note=p[1];level=float(p[2])+trim
    span=float(p[3]) if len(p)>3 else 1.765
    vel=int(p[4]) if len(p)>4 else 1
    k=key(note)
    a=pad_note(k,vel)[:frames(span)].copy()
    b=fade(stereo(a,.917,.196+(k-65)*.007),.0016,min(.221,.25*span))
    place(self.h,b,u,gain(level))
    self.cues.append(('vibraphone',u,k,level,span,vel))
  return self
 def voicing(self,notes,trim=0,delay=0):
  for line in notes.strip().splitlines():
   for event in line.split('//')[0].split('|'):
    if not event.strip():continue
    p=event.strip().split()
    u=float(p[0])+delay
    duration=float(p[2]);offset=0
    spread=float(p[3]) if len(p)>3 else .026
    for j,tone in enumerate(p[1].split(',')):
     name,v=tone.split('/')
     self.piano(u+offset,name,int(v)+trim,max(.105,duration-offset),min(.31,.21*duration),.731)
     offset+=spread*(1.019 if j==0 else .739 if j==1 else .859)
  return self
 def phrase(self,which,rows,level,default=.815,delay=0):
  # Short instrumental parts, with tiny releases at each change of bow or
  # breath. Starts, rubato and accents are written into each performance.
  for line in rows.strip().splitlines():
   events=[]
   for token in re.sub(r'(?<=\d)\s+(?=[A-G][b#]?\d)',',',line.split('//')[0]).split():
    a=token.split(',')
    events.append([float(a[0])+delay,a[1],float(a[2]) if len(a)>2 else 0,float(a[3]) if len(a)>3 else None])
   for j,(t,k,g,span) in enumerate(events):
    next_t=events[j+1][0] if j+1<len(events) else None
    if span is None:
     span=default if next_t is None else max(.184,min(3.19,next_t-t+.082))
    level0=level+g
    v=round(min(68,max(27,40+g*3)))
    if which=='bow':
     self.bow(t,k,span,level0,'p' if g<1.5 else 'mp','dg'[j%2],min(.143,span*.152),min(.304,span*.312))
    elif which=='air':
     self.flute(t,k,span,level0,v,min(.116,span*.209),min(.265,span*.256),j%3==2 and span>=1.25)
    elif which=='wind':
     self.clar(t,k,span,level0,v,min(.056,span*.129),min(.17,span*.293))
    elif which=='harp':
     self.harp(t,k,level0,span if events[j][3] else default)
    elif which=='bass':
     self.pizz(t,k,level0,span,1+(j%4))
    elif which=='violin':
     self.vn(t,k,level0,v,span if events[j][3] else default)
    elif which=='vibes':
     self.vibes(f'{t} {k} {level0} {span} {2 if g>1 else 1}')
    else:
     self.line(which,f'{t} {k} {level0} {span} {v}')
  return self
