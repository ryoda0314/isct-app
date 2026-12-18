"""Upper clock. IMG_1380.MOV 61.500, 62.650, 63.287 and 109.490 seconds.
Projected centre and total span of the Arabic numerals in four frames.
Camera poses fitted from room features can still miss the horizontal
coordinate by about 15 px on the oblique 109.49 s shot. See estimate-foyer-ramp.
"""
import numpy as np

def project(camera, points, width, height=None):
    s,t,z,yaw,pitch,fov,roll=camera
    if height is None: height=round(width*9/16)
    a,e,v,r=np.deg2rad([yaw-7.704,pitch-90,fov/2,roll])
    dx,dy,dz=(points[:,:3]-np.array([s,t,z])).T
    d=dx*np.sin(a)+dy*np.cos(a)
    depth=d*np.cos(e)+dz*np.sin(e)
    q=dz*np.cos(e)-d*np.sin(e)
    u=dx*np.cos(a)-dy*np.sin(a)
    f=.5*height/np.tan(v)
    X=width/2+f*(u*np.cos(r)-q*np.sin(r))/depth
    Y=height/2-f*(u*np.sin(r)+q*np.cos(r))/depth
    return np.array([X,Y]).T

def lm(e,x,rounds=40):
 for it in range(rounds):
    r=e(x);w=(1+(r/1.8)**2)**(-.25)
    j=np.column_stack([(e(x+d*1e-5)-r)*1e5 for d in np.eye(len(x))])
    dx=np.linalg.lstsq(j*w[:,None],-r*w,rcond=1.e-8)[0]
    y=min((x+dx*t for t in (1,.5,.25,.125,.0625,0)),key=lambda a:np.sqrt(1+(e(a)/1.8)**2).sum())
    if max(abs(x-y))<1e-5:break
    x=y
 return x


def fromWorld(c):
   X,Y,Z,yaw,p,f,r=c
   x=X-39.077238113
   y=Y-6.324150001
   return np.array([.99097644*x-.13403617*y,.13403617*x+.99097644*y,Z-34.30,yaw,p,f,r])
poses=[[0.0482,6.7104,1.449,181.867,96.4614,62.1861,-0.8334],[-0.349,5.04,1.536,176.871,97.211,63.422,-0.78],fromWorld([39.24,10.82,35.98,166.37,105.62,66.54,0]),[-4.626,3.352,1.665,123.944,95.873,62.219,2.453]]

def check(v):
 h,R=v
 res=[]
 for (cam,w),(x,y,a,b) in zip(zip(poses,[1412,1280,1300,960]),[[776,315,32,31],[729,278,32,33],[828,356,36,34],[797,154,33,32]]):
    p=project(cam,np.array([[0,-5.15,h],[R,-5.15,h],[-R,-5.15,h],[0,-5.15,h-R],[0,-5.15,h+R]]),w)
    res.extend(p[0]-[x,y]);res.extend(np.ptp(p,axis=0)-[a,b])
 return np.array(res)
fit=lm(check,np.array([4.48,.30]))
for v in [[4.89,.46],fit,[4.378,.295]]:
 print(v,check(v).reshape((-1,4)).round(1))
