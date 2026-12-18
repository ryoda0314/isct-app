"""Check Honkan double doors against IMG_1380.MOV at five times on
approach and 86.730 walking out. Run with numpy. Local s east, t north
in metres. Entrance level is zero. Points in scaled video pixels.
The widths of the hinges and lens distortion are not independently known.
This is a constrained estimate, not a measurement of the opening angle.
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


ts=[60.90,61.50,61.70]
obs=np.array([
 [[753,330],[665,295],[845,293],[646,396],[880,396],[646,532],[880,531],[601,450],[530,501],[990,503]],
 [[776,314],[681,277],[875,274],[656,386],[912,386],[652,553],[916,554],[603,443],[511,498],[1040,505]],
 [[781,308],[684,268],[882,261],[657,377],[921,377],[657,540],[921,540],[605,435],[510,491],[1054,497]]
])
knobs=np.array([
 [[574,513],[570,653],[1023,519],[1020,665]],
 [[505,528],[500,717],[1102,537],[1109,758]],
 [[466,526],[462,744],[1141,543],[1164,789]],
])
anchors=np.array([[0,-5.15,4.378],[1.754,-4.969,5.12],[-1.754,-4.969,5.12],[1.56,-2.1,2.62],[-1.56,-2.1,2.62],[1.56,-2.1,.33],[-1.56,-2.1,.33],[2.27,-2.01,1.71],[2.96,-1.12,1.113],[-2.96,-1.12,1.113]])
def tips(deg=83,gap=.86,t=5.49,h=1.35,dh=.489,d=.776,w=.03):
    u=np.deg2rad(deg)
    x=gap-d*np.cos(u)-w*np.sin(u)
    y=t-d*np.sin(u)+w*np.cos(u)
    return np.array([[x,y,h],[x,y,h-dh],[-x,y,h],[-x,y,h-dh]])
c0=np.array([[0,7.4-.77*j,1.68,194,95,64,0] for j in [0,1,1.333]])
sig=np.array([.42,.78,.12,7,5,4,3])
def fit(k,ph):
    return lm(lambda c:np.r_[((project(c,anchors,1412)-obs[k])/3.).ravel(),(c-ph)/sig],ph)
cams=np.array([fit(k,v) for k,v in enumerate(c0)])

# Grip and frame variables shared across the moving-camera frames
def bars(deg=101,gap=.86,y=5.49,h=1.35,dh=.489,d=.776,w=.03):
   return tips(deg,gap,y,h,dh,d,w)
def image(deg=101,gap=.86,y=5.49,*rest,pane=-1.04,z=1.58):
    u=np.deg2rad(deg)
    n=np.array([np.sin(u),-np.cos(u)])
    pt=np.array([pane,-2.10])
    a,b=pt-2*n*np.dot(pt-[gap,y],n)
    return np.array([[a,b,z],[-a,b,z]])
def corners(deg=101,gap=.86,y=5.49,*rest,sign=1):
    a=np.deg2rad(deg)
    reach=.84 if deg==82.9 else .792
    return np.array([[sign*x,y0,z] for x,y0 in [(gap,y),(gap-reach*np.cos(a),y-reach*np.sin(a))] for z in [2.99,.02]])
def positions(q):
   return q[:21].reshape((-1,7)),q[21:]
pr=np.array([101,.86,5.49,1.35,.489,.776,.03])
sc=np.array([16,.042,.132,.154,.064,.067,.013])
def residual(q,kn=4):
   cc,params=positions(q)
   return np.r_[np.concatenate([np.r_[((project(c,anchors,1412)-obs[k])/5).ravel(),
      (c-c0[k])/sig,((project(c,bars(*params),1412)-knobs[k])/kn).ravel()] for k,c in enumerate(cc)]),
      np.diff(cc[:,5])/1.35,(params-pr)/sc]
# Interior return, 960 x 540
rev0=np.array([3.292,-3.091,1.985,5.65,78.67,59.89,-1.67])
rr0=np.array([.62,.67,.13,6,5,4,3])
rp=np.array([[ctr+x,5.50,z] for ctr in [-3.515,0,3.515] for x in [-.911,.911] for z in [3.258,.02]]+[[x,5.50,4.61] for x in [-3.515,0,3.515]])
ro=np.array([[73,93],[95,273],[179,96],[196,278],[263,97],[275,280],[368,99],[373,283],[454,100],[451,289],[577,103],[573,295],[116,11],[310,13],[519,12]])
rc=lm(lambda v: np.r_[((project(v,rp,960)-ro)/3).ravel(),(v-rev0)/rr0],rev0)
rTips=np.array([[228,103],[242,287],[355,108],[356,297]])
def tipProject(v,u):
   return project(v,np.vstack([corners(*u,sign=-1)[2:],corners(*u,sign=1)[2:]]),960)

# Hinge and grip centreline observations are approximate; a hand pick at the
# level of the top pull. The far shot constrains the upper transom too.
hinge=np.array([[564,1056],[418,1202],[339,1298]])
topTargets=np.array([[570,34],[1031,16]])
def extra(q):
    cc,params=positions(q)
    deg,gap,depth,h,dh,d,w=params
    line=np.array([[gap,depth,h],[-gap,depth,h]])
    top=np.array([[gap,depth,2.99],[-gap,depth,2.99]])
    return np.r_[residual(q),np.concatenate([(project(c,line,1412)[:,0]-hinge[k])/7 for k,c in enumerate(cc)]),((project(cc[0],top,1412)-topTargets)/8).ravel(),(tipProject(rc,params)[:,0]-rTips[:,0])/4]
def fit2(start=np.r_[c0.ravel(),pr]):
    return positions(lm(extra,start))

# Two other times. Fit just the camera using the same knob/hinge
# geometry. Do not use the virtual image to steer the camera or door.
checks=[
 (60.40, [[732,340],[649,309],[819,307],[633,404],[851,406],[634,536],[855,536],[590,454],[536,502],[966,504]],[[589,503],[585,625],[949,506],[958,628]], [601,978]),
 (61.90, [[777,302],[678,267],[880,257],[648,376],[921,375],[645,548],[928,548],[593,439],[496,496],[1057,500]],[[415,537],[405,787],[1193,553]],[233,1430])]
def hold(case,u):
   t,ref,grips,hinges=case
   p=c0[0 if t<61 else 2].copy()
   p[1]=8.13 if t<61 else 6.12
   line=np.array([[u[1],u[2],u[3]],[-u[1],u[2],u[3]]])
   def err(c):
      return np.r_[((project(c,anchors,1412)-ref)/5.).ravel(),(c-p)/sig,
        ((project(c,bars(*u),1412)[:len(grips)]-grips)/5).ravel(),(project(c,line,1412)[:,0]-hinges)/12.]
   return lm(err,p)

cc,new=fit2()
v=np.array([103.31,.800,5.30,1.24,.612,.749,.031])
old=np.array([82.9,.859,5.49,1.35,.489,.776,.028])
print('fit (deg, half hinge spacing, northing, top, span, reach, offset)',new.round(5))
for tm,vv in zip(ts+[c[0] for c in checks],np.vstack((cc,*[hold(case,v) for case in checks]))):
    print(tm,vv.round(4))
    # Each side door reflects a different part of the display as we walk.
    # Project the *virtual* centres first, then check actual visibility in
    # the renderer. At 61.5 the bright bands are near x=464 and 1128.
    for fit in [old,v]:
        centres=[project(vv,image(*fit,pane=p),1412)[:,0] for p in [1.04,0,-1.04]]
        print('nearest / middle / far panel, each door',np.round(np.array(centres).T,1).ravel())
print('reverse, camera and observed horizontal positions',rc.round(3),rTips[:,0])
for fit in [old,v]:
    print('outer edges',tipProject(rc,fit)[:,0].round(1))
