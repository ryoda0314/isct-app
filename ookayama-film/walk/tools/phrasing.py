"""Perform small, hand-written chamber parts in real time in the virtual room."""
from players import *
class Session(Group):
 def part(self,which,text,trim=0,delay=0):
  # t key dynamic [length] [articulation] [optional tail]. No quantisation.
  for line in text.strip().splitlines():
   raw=line.split('//')[0].strip()
   for e in raw.split('|'):
    if not e.strip():continue
    a=e.split()
    t,k,d=float(a[0])+delay,a[1],float(a[2])
    if which=='keys':
     change=int(round(d+trim/.279))
     self.piano(t,k,change,*map(float,a[3:]))
     continue
    v=d+trim
    if which=='bow':
     length=float(a[3])
     pressure='mp' if a[4].startswith('m') else 'p'
     self.bow(t,k,length,v,pressure,a[4][-1],*map(float,a[5:]))
    elif which=='wind':
     if a[3]=='s':self.stacc(t,k,v,int(a[4]) if len(a)>4 else 37)
     else:
      length=float(a[3])
      self.clar(t,k,length,v,int(a[4]) if len(a)>4 else 40,min(.056,length*.086),min(.247,length*.279))
    elif which=='air':
     length=float(a[3])
     self.flute(t,k,length,v,int(a[4]) if len(a)>4 else 42,min(.131,length*.129),min(.31,length*.285),len(a)>5)
    elif which=='bass':
     self.pizz(t,k,v,float(a[3]) if len(a)>3 else 1.382,int(a[4]) if len(a)>4 else 2)
    elif which=='violin':
     self.vn(t,k,v,int(a[3]) if len(a)>3 else 41,float(a[4]) if len(a)>4 else 1.226)
    elif which in ('mallet','harp'):
     getattr(self,which)(t,k,v,*map(float,a[3:]))
    else:raise ValueError(which)
  return self
 def pedals(self,times):
  for t in times:
   if t!=times[0]:self.pedal(t-.112,False)
   if t!=times[-1]:self.pedal(t)
 def from_hall(self,knots):
  # The virtual listener moves toward the instrument and then turns away.
  # The soft field is written on a separate return, so its tail can stay in
  # the hall while the direct sound turns to one ear.
  a=self.p.copy()
  left=stereo(eq(a,58,11276),.829,-.574)
  centre=stereo(eq(a,48,12966),.978,.024)
  right=stereo(eq(a,58,10690),.814,.542)
  far=space(eq(stereo(a,1.17,.014),101,3389),2.64,.699,.037,464,4315)
  self.p.fill(0)
  u=np.arange(len(a),dtype=np.float32)/S
  t,l,c,r,f=zip(*knots)
  for x,d in [(left,l),(centre,c),(right,r),(far,f)]:
   self.p+=x*np.interp(u,t,d).astype('float32')[:,None]
