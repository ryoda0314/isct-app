"""Continuous two-hand choreography for the piano. Work in mm, Y up, +Z to performer.
Fit wrist pose and joint angles jointly to the performance under constraints on
speed, acceleration, contact with moving keys, and separation of the digits.
No animation from footage. All three bones of every ray keep their lengths.
"""
import os,sys,math,json,subprocess
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
os.environ['OPENBLAS_NUM_THREADS']='1'
os.environ['OMP_NUM_THREADS']='1'
sys.path.insert(0,'work/lib')
import numpy as np
import scipy.linalg as la
from scipy import sparse
from scipy.ndimage import gaussian_filter1d
from scipy.interpolate import CubicSpline
from types import SimpleNamespace
from time import perf_counter
clock=perf_counter()
HZ=60
T=np.arange(int(45.5*HZ)+1)/HZ
N=len(T)
D=21
S=np.array([100.,104.,80.]+[66.,67.,39.]*5)
rad=np.pi/180
# First ray starts at the trapezium. Other rays start at the metacarpal heads.
base=np.array([[-16,-5.25,-20.5],[-24.8,2.8,-71],[-8.1,4.2,-74.1],[8.5,3.02,-70.7],[23.9,-.1,-61.4]])
bones=np.array([[39.4,28.4,20.75],[35.4,22.0,16.6],[39.6,24.4,17.08],[36.8,23.74,16.09],[30.55,18.35,14.72]])
tipR=np.array([7.55,6.08,6.19,5.92,5.2])
spread=np.array([[0,9,18],[0,0,0],[0,0,0],[0,0,0],[0,0,0]])*rad
couple=np.array([[0,1,1.45],[0,1,1.61],[0,1,1.62],[0,1,1.63],[0,1,1.61]])
def ease(t,a,b):
 v=np.clip((t-a)/(b-a),0,1)
 return v*v*(3-2*v)
def rot(a):
 # Columns are the transformed local axes (right hand space).
 yaw,pitch,roll=a.T
 c,u=np.cos(yaw),np.sin(yaw)
 p,v=np.cos(pitch),np.sin(pitch)
 r,w=np.cos(roll),np.sin(roll)
 return np.stack([c*r-u*v*w,-c*w-u*v*r,-u*p,p*w,p*r,-v,u*r+c*v*w,-u*w+c*v*r,c*p],1).reshape(-1,3,3)
def fk(q,deriv=True):
 n=len(q)
 angles=q[:,3:]/S
 r=rot(angles[:,:3])
 a=angles[:,3:].reshape(n,5,3)
 az=a[:,:,0,None]+spread
 el=a[:,:,1,None]+a[:,:,2,None]*couple
 sin,cos,down,front=np.sin(az),np.cos(az),np.sin(el),np.cos(el)
 rays=bones[...,None]*np.stack([sin*front,-down,-cos*front],3)
 local=np.concatenate([np.broadcast_to(base[:,None,:],(n,5,1,3)),rays],axis=2).cumsum(2)
 world=local.reshape(n,20,3)@r.transpose(0,2,1)+q[:,None,:3]
 world=world.reshape(n,5,4,3)
 if not deriv:return world,r
 tip=local[:,:,3]
 J=np.zeros((n,5,3,D))
 J[:,:,:,:3]=np.eye(3)
 for i in range(3):
  dx=np.eye(3)[i,:]*1.e-5
  d=(rot(angles[:,:3]+dx)-r)*1.e5/S[i]
  J[:,:,:,i+3]=tip@d.transpose(0,2,1)
 daz=bones[...,None]*np.stack([cos*front,0*front,sin*front],3)
 delv=bones[...,None]*np.stack([-sin*down,-front,cos*down],3)
 for i,dx in enumerate([daz,delv,delv*couple[...,None]]):
  g=dx.sum(2)@r.transpose(0,2,1)/S[3+i]
  for j in range(5):J[:,j,:,6+3*j+i]=g[:,j]
 return world,J
def target(hand,notes):
 side=2*hand-1
 q=np.zeros((N,D))
 anchor=np.zeros((N,3))
 ref=np.zeros((N,5,3))
 weight=np.zeros_like(ref)
 floor=np.zeros((N,5))
 access=np.zeros_like(floor)
 coupling=np.zeros((N,5))
 floating=np.zeros(N)
 # A small lift gives the palm clearance during each large change of position.
 # Do not interrupt simultaneous sustained harmonies.
 for j in range(1,len(notes)):
  a,b=notes[j-1],notes[j]
  dx=abs(a['wx']-b['wx'])
  if dx<52 or b['t']-a['t']<.22:continue
  amp=min(13.8,(dx-52)*.154)
  center=(b['t']+a['end'])*.5-.024
  width=max(.121,min(.231,(b['t']-a['end'])*.68))
  floating+=amp*np.exp(-((T-center)/width)**2)
 breathing=1.75*np.sin(3.57*T+hand)+.82*np.sin(1.52*T)
 for v in notes:
  e=SimpleNamespace(**v)
  t,end,f=e.t,e.end,e.f
  at=t+.32*(end-t)
  rang=np.exp(-.5*((T-at)/(.257+.2*(end-t)))**2)
  anchor[:,0]+=rang*side*e.wx
  anchor[:,1]+=rang*e.wz
  anchor[:,2]+=rang
  pressure=ease(T,t-.087,t+.011)*(1-ease(T,end,end+.129))
  guide=ease(T,t-.219,t-.049)*(1-ease(T,end+.014,end+.157))
  strike=ease(T,t-.103,t-.029)*(1-ease(T,end-.01,end+.103))
  touch=ease(T,t-.146,t-.046)*(1-ease(T,end+.032,end+.154))
  rest=(752.72 if e.black else 738.04)
  y=rest+tipR[f]-.25-np.sin(pressure*e.angle)*e.z
  # The key is ready underneath before the accented downstroke.
  y+=3.55*(1-ease(T,t-.151,t-.084))+2.62*ease(T,end+.084,end+.149)
  if t in (13.851,40.99,41.158):
   guide*=1-ease(T,end,end+.069)
   strike*=1-ease(T,end,end+.042)
   touch*=1-ease(T,end+.013,end+.089)
  if t in (14.166,41.158,41.312):
   guide*=ease(T,t-.126,t-.014)
   strike*=ease(T,t-.089,t-.005)
   touch*=ease(T,t-.111,t-.019)
  goal=np.column_stack((np.full(N,e.x*side),y,np.full(N,e.z)))
  w=np.column_stack((guide**2*.25+strike*3.48,touch**2*3.71,guide**2*(.258 if e.black else .532)))
  u=weight[:,f]
  ref[:,f]=np.where(w>u,goal,ref[:,f])
  weight[:,f]=np.maximum(u,w)
  access[:,f]=np.maximum(access[:,f],ease(T,t-.172,t-.115)*(1-ease(T,end+.115,end+.194)))
  for l in range(1,5):
   if l==f:continue
   # The non-playing fingers follow a little of the active finger's motion.
   coupling[:,l]+=np.exp(-((T-t-.045)/.145)**2)*(2.97 if abs(l-f)==1 else -.853)
  breathing-=1.56*np.exp(-((T-t-.053)/.157)**2)
  breathing+=1.4*np.exp(-((T-t+.184)/.164)**2)
  floor[:,f]=np.maximum(floor[:,f],pressure)
 near=anchor[:,2]>1.e-6
 t0,t1=notes[0]['t'],notes[-1]['end']
 q[:,0]=np.interp(T,T[near],(anchor[near,0]/anchor[near,2]))
 q[:,1]=795.12+breathing+floating
 q[:,2]=322+.68*(np.interp(T,T[near],(anchor[near,1]/anchor[near,2]))-322)
 # Small wrist swings lift adjacent fingers, while the ring fingers ride lower.
 q[:,3:]=np.array([-3.2, -2.75,-1.5,
        -35.5,13.4,12.7, -7.1,8.83,25.8, -1.5,9.37,25.73, 6.74,10.86,26.7, 14.7,13.4,26.58])*rad*S
 q[:,3]+=np.clip((q[:,0]-127)*.111,-14,15)
 q[:,5]+=3.04*np.sin(T*2.9+1.6*hand)
 for f in range(5):
  q[:,7+3*f]+=2.71*np.sin(2.54*T+hand+f*.72)
  q[:,7+3*f]+=coupling[:,f]-.12*floating
  q[:,8+3*f]+=1.27*np.cos(2.31*T+f)
 # Light hesitation before answering the ten-second message.
 if hand:
  q[:,1]+=6.82*np.sin(np.pi*ease(T,1.183,2.64))**2

 return q,ref,weight,access



def limit(angles):
 return np.r_[[-999,755,222],np.array(angles)*S*rad]
qmin=limit([-27,-13,-17,-62,-8,3,-28,-14,9,-16,-13,9,-15,-14,9,-8,-14,9])
qmax=limit([27,11,19,-8,41,27,10,43,32,16,43,32,21,43,32,28.5,43,32])
qmax[:3]=[999,838,435]
# Time derivatives act on physical trajectories, not on note-to-note pose samples.
sd=np.array([.046,.206,.067,.094,.105,.109,.076,.082,.127]+[.083,.087,.123]*4)
vweight=1/np.array([375.,148,230,185,156,151]+[240,246,169]*5)
aweight=1/np.array([2320.,1120,1630,1570,1320,1280]+[2580,3240,1790]*5)
jweight=1/np.array([38900.,29300,31600,29800,30000,26000]+[52400,90800,60400]*5)
vweight*=1.76
aweight*=3.23
jweight*=8.72
def regularization():
 n=D*N
 M=np.zeros((3*D+1,n),dtype=np.float64)
 # Position parameters are packed by frame. Orders 1 through 3 form a narrow band.
 for order,w in [(1,vweight),(2,aweight),(3,jweight)]:
  p=np.diff(np.eye(order+1),axis=0,n=order).ravel()
  for i,coeff in enumerate(p):
   for j in range(i+1):
    M[(i-j)*D,j*D:(j+N-order)*D].reshape(-1,D)[:]+=coeff*p[j]*(w*HZ**order)**2
 return M
P=regularization()
ii,jj=np.tril_indices(D)
dix=ii-jj
cols=np.arange(0,N*D,D)[:,None]+jj
def solve(hand,events,near=None,steps=48):
 default,goal,weight,access=target(hand,events[hand])
 q=default.copy()
 for it in range(steps):
  w,J=fk(q)
  # The first pass can choose a landing position on the key, then the
  # contact patch is fixed until release. Its depth follows the key as it pivots.
  if it==13:
   for event in events[hand]:
    e=SimpleNamespace(**event)
    attended=(T>=e.t+.01)&(T<=e.end-.012)
    depth=float(np.clip(np.median(w[attended,e.f,3,2]),143 if e.black else 226,206 if e.black else 260))
    touch=ease(T,e.t-.083,e.t-.021)*(1-ease(T,e.end-.007,e.end+.089))
    goal[touch>0,e.f,2]=depth
    weight[:,e.f,2]=np.maximum(weight[:,e.f,2],2.72*touch)
    hit=ease(T,e.t-.087,e.t+.011)*(1-ease(T,e.end,e.end+.129))
    goal[:,e.f,1]-=(depth-e.z)*np.sin(hit*e.angle)
    hold=ease(T,e.t-.067,e.t+.003)*(1-ease(T,e.end-.014,e.end+.048))
    weight[:,e.f,0]+=hold*3.7
    weight[:,e.f,1]+=hold*3.5
    weight[:,e.f,2]+=hold*(6.3 if e.t==41.158 else 3.9)

  tip=w[:,:,3]
  # Schedule contact weights and enforce the bone stops as the solution settles.
  intensity=min(1.,.12+.2*it)
  ww=(weight*intensity)**2
  val=ww*(tip-goal)
  # Leave a finite contact patch inside the cut end of each key.
  nearEdge=tip[:,:,2]-np.where(goal[:,:,2]<220,207.7,262)
  anchorDepth=(nearEdge>0)*np.minimum(1.,weight[:,:,2]*2.3)*1.22
  ww[:,:,2]+=anchorDepth
  val[:,:,2]+=anchorDepth*nearEdge
  # Smooth clearance, tighter above the black keys than above the white lips.
  gap=tip[:,:,1]-(740.45+tipR+13.74*(1-ease(tip[:,:,2],213,228)))
  k=(1-access)**2*(gap<0)*.892*intensity
  ww[:,:,1]+=k
  val[:,:,1]+=k*gap
  J0=J.reshape(N,15,D)
  A=(J0.transpose(0,2,1)*ww.reshape(N,1,15))@J0
  g=(J0.transpose(0,2,1)@val.reshape(N,15,1)).reshape(N,D)
  # Prevent crossovers between fingers of a single hand.
  for f in range(4):
   dif=tip[:,f+1]-tip[:,f]
   dist=np.sqrt(np.einsum('ij,ij->i',dif,dif)+.01)
   for horizontal in [False,True]:
    if horizontal:
     deficit=dif[:,0]-(7.4 if f else -.5)
     L=J[:,f+1,0]-J[:,f,0]
    else:
     deficit=dist-[19.6,17.42,16.66,15.64][f]
     L=np.einsum('ni,nij->nj',dif/dist[:,None],J[:,f+1]-J[:,f])
    mask=deficit<0
    M=L[mask]
    s=1.2*intensity
    g[mask]+=s*deficit[mask,None]*M
    A[mask]+=s*M[:,:,None]*M[:,None,:]
  if near is not None:
   # Both thumb shafts have to clear the opposing thenar pad, too.
   dx=tip[:,0,0]-near[:,0,0]
   dz=tip[:,0,2]-near[:,0,2]
   dy=tip[:,0,1]-near[:,0,1]
   cross=(dx<24)&(np.abs(dz)<61)&(np.abs(dy)<58)
   if cross.any():
    L=J[cross,0,0]
    A[cross]+=2.26*L[:,:,None]*L[:,None,:]
    g[cross]+=2.26*(dx[cross,None]-24)*L
   # Maintain a small space between the two thumbs during the central hand-off.
   for f in (0,1):
    for j in (0,1):
     d=tip[:,f]-near[:,j]
     dist=np.linalg.norm(d,axis=1)
     mask=dist<21
     if not mask.any():continue
     L=np.einsum('ni,nij->nj',d[mask]/dist[mask,None],J[mask,f])
     A[mask]+=1.5*L[:,:,None]*L[:,None,:]
     g[mask]+=1.5*(dist[mask,None]-22.)*L
  defic=q-np.clip(q,qmin,qmax)
  wlim=(defic!=0)*(26.55*intensity)
  g+=defic*wlim
  A[:,np.arange(D),np.arange(D)]+=wlim
  damp=max(.065,.23*(.768**it))**2
  H=P.copy()
  H[dix[None,:],cols]+=A[:,ii,jj]
  H[0].reshape(N,D)[:]+=sd**2+damp
  rhs=(A@q[:,:,None])[:,:,0]-g+sd**2*default+damp*q
  x=la.solveh_banded(H,rhs.ravel(),lower=True,overwrite_ab=True,check_finite=False).reshape(N,D)
  delta=x-q
  q+=delta*min((.357 if it>13 else .676),19/max(np.abs(delta).max(),1.))
  if it in (0,3,steps-1):
   err=np.abs(tip-goal)
   print('L' if not hand else 'R',it,'step',round(np.max(abs(delta)),2),'contact',np.round([np.percentile(err[:,:,j][weight[:,:,j]>.921*m],99) for j,m in enumerate([1.91,3.6,.36])],2),'elapsed',round(perf_counter()-clock,2),flush=True)
 return q
def world(hand,q,air=True):
 w,m=fk(q,False)
 s=2*hand-1
 t0,t1=(1.775,3.427) if not hand else (-.36,.665)
 t2,t3=(42.36,44.89) if not hand else (43.134,45.147)
 root=q[:,:3].copy()
 ready=ease(T,t0,t1)*(1-ease(T,t2,t3))
 if air:
  lift=np.sin(np.pi*ready)
  # The mirror keeps seeing the hands after they leave the bottom of the
  # frame. Both hands travel all the way to the lap, remaining in the scene.
  home=1-ease(ready,0,.532)
  x=(1-ready)*36
  y=35*lift-42*(1-ready)**3
  z=(1-ready)*327
  x+=home*(126-q[:,0]-36)
  y+=home*(614-q[:,1]+42)
  z+=home*(570-q[:,2]-327)
  a=np.column_stack((x,y,z))
  root+=a;w+=a[:,None,None,:]
 w[:,:,:,0]*=s;root[:,0]*=s;m[:,0,:]*=s
 return root,m,w,ready
def audit(poses,qall,ev):
 L,R=poses
 for hand,(root,m,w,ready) in enumerate(poses):
  print('wrist speed',round(np.max(np.linalg.norm(np.gradient(root,axis=0)*HZ,axis=1))),'fingertip',round(np.max(np.linalg.norm(np.gradient(w[:,:,3],axis=0)*HZ,axis=2))))
  print('angles',np.round((qall[hand][:,6:]/S[3:]/rad).min(0),1),np.round((qall[hand][:,6:]/S[3:]/rad).max(0),1))
  for e in ev[hand]:
   row=round((e['t']+.014)*HZ)
   v=w[row,e['f'],3]
   delta=np.abs(v-[e['x'],(752.72 if e['black'] else 738.04)-np.sin(e['angle'])*v[2]+tipR[e['f']]-.25,e['z']])
   if np.any(delta>[1.65,1.3,25]) or (e['black'] and v[2]>211):print('  note',hand,e['t'],e['n'],e['f'],np.round(delta,2),'tip',v.round(1))
 u=L[2][:,:,-1,None,:]-R[2][:,None,:,-1,:]
 g=np.linalg.norm(u,axis=3).min(axis=(1,2))
 print('closest',T[g.argmin()],g.min(),'gaps',np.round(T[g<18][::4],3))
if __name__=='__main__':
 ev=json.loads(subprocess.check_output(['node','keymotion.js']))
 if '--entrance' in sys.argv:
  q0,q1=np.load('work/joints.npy')
 else:
  q0=solve(0,ev)
  l=fk(q0,False)[0][:,:,3].copy();l[:,:,0]*=-1
  q1=solve(1,ev,l)
 poses=[world(i,q) for i,q in enumerate((q0,q1))]
 audit(poses,[q0,q1],ev)
 state=np.array([np.hstack([ready[:,None],root,m.reshape(N,9),w.reshape(N,-1)]) for root,m,w,ready in poses])
 json.dump(dict(rate=HZ,series=np.round(state,5).tolist()),open('work/pianist.json','w'),separators=(',',':'))
 np.save('work/joints.npy',np.stack([q0,q1]))
