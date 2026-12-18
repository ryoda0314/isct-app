"""West arch in IMG_1380.MOV. Rays at the central radial joints.
0 = the 1108 x 1477 photograph supplied in chat, the filename is unknown.
75, 76, 77 = the corresponding local comparison views in capture order.
Camera, arch and ground are in the foyer coordinate frame, metres.
These points are for fitting only, no photographs are used by the app.
"""
import numpy as np
from pathlib import Path
import runpy

project=runpy.run_path(str(Path(__file__).resolve().with_name("estimate-pendants.py")))["project"]
cameras={
    0:[-54.60183,15.64447,-2.52817,105.31801,96.87139,10.691,-0.18517],
    75:[-10.8538,10.00937,1.518,107.76,124.85,62.22,2.56],
    76:[-10.585,9.5664,1.695,106.48,130.43,63.82,5.7],
    77:[-10.41405,9.22019,1.505,100.81,121.21,62.33,5.23],
}
def arc(x,a,rad=1.96):
    return np.array([np.full_like(a,-x),9.194+rad*np.sin(a),2.79+rad*np.cos(a)]).T

def line(xy,k):
    x,y,z,yaw,pitch,fov,roll=cameras[k]
    w,h=(960,540) if k else (1108,1477)
    a,e,b,r=np.deg2rad([yaw-7.704,pitch-90,fov*.5,roll])
    i,j=np.array(xy,float).T
    I=(i-w/2)*2*np.tan(b)/h
    J=(h/2-j)*2*np.tan(b)/h
    u=I*np.cos(r)+J*np.sin(r)
    v=-I*np.sin(r)+J*np.cos(r)
    d=np.cos(e)-v*np.sin(e)
    dx=u*np.cos(a)+d*np.sin(a)
    dy=-u*np.sin(a)+d*np.cos(a)
    dz=np.sin(e)+v*np.cos(e)
    return np.array([x,y,z]),np.array([dx,dy,dz]).T

def face(xy,k,x=9.515):
    p,d=line(xy,k)
    return p+d*((-x-p[0])/d[:,0:1])
def inv(xy,k,x=8.379):
    _,t,z=face(xy,k,x).T
    return np.column_stack([np.rad2deg(np.arctan2(t-9.194,z-2.79)),np.hypot(t-9.194,z-2.79)])

# IMG_1380.MOV 17.330, 18.500, 19.400. Central 9 lines identified
# on all three returns. Positions in the untrimmed 960x540 frames.
joints={
    75:[[282,212],[335,175],[390,149],[446,136],[502,134],[558,140],[614,155],[668,177],[723,210]],
    76:[[238,265],[292,223],[351,196],[406,180],[464,174],[519,176],[575,184],[631,204],[686,230]],
    77:[[157,158],[224,112],[289,78],[354,56],[422,45],[489,44],[554,51],[621,67],[687,90]]}
# Outer angle and end height of the joints seen in the 1108 x 1477 still.
# Several joints on the surface are concealed by the branches.
front=np.array([[396,426],[484,340],[584,257],[711,262],[815,359],[891,451]])
direction=np.arange(4.5,-4,-1)

def stats(dist):
    return np.round([np.median(dist),np.max(dist)],2)

def report():
    turns=[]
    for k,xy in joints.items():
        phi=inv(xy,k)[:,0]
        turns.extend(zip(direction,phi))
        widths=np.linalg.norm(np.diff(xy[2:8],axis=0),axis=1)
        print(k,"joint pitch, offset",np.polyfit(direction,phi,1).round(2),
              "px spacing",np.median(widths).round(2))
    phi=inv(front,0,9.515)[:,0]
    turns.extend(zip(np.arange(2.5,-3,-1),phi))
    print("front",phi.round(2),"tops above paving",face(front,0)[:,2].round(3))
    print("common interval, offset",np.polyfit(*np.transpose(turns),1).round(3))
    # Project both models at fixed poses. Compare the run of joints
    # counted outwards from the key; no nearest-neighbour reassignment.
    for k,xy in joints.items():
        for pitch,phase in [(180/21,0),np.rad2deg([.2539,-.048])]:
            pos=project(cameras[k],arc(8.379,np.deg2rad(direction*pitch+phase)),960,540)
            e=np.linalg.norm(pos-xy,axis=1)
            px=np.median(np.linalg.norm(np.diff(pos[2:8],axis=0),axis=1))
            print(k,round(pitch,2),round(px,2),stats(e))

# Additional points on the west wall from the user's 1108 x 1477 photo.
# Each level above the paving, model offsets from the arch axis (m),
# observed (column,row). Curved joints are listed at their upper ends.
# In the last few rows the sign, branches and the moulding partially
# obscure the bed joints. Level and offset are estimates.
beds=[
    (6.383,[2.852,1.832,0.861,-0.124],[(142,142),(317,152),(482,162),(648,172)]),
    (5.797,[2.852,2.416,1.32,0.2379,-0.5315,-1.517],[(141,235),(216,239),(403,248),(584,257),(711,262),(881,269)]),
    (5.272,[2.886,1.655,0.8581,-1.1348,-1.517],[(134,325),(345,334),(485,339),(816,359),(890,362)]),
    (4.747,[2.886,2.465,1.655,1.3011,-1.5915,-2.135],[(131,416),(208,418),(345,423),(396,426),(892,451),(990,454)]),
    (4.222,[2.465,1.5997,-2.135],[(205,506),(346,512),(986,543)]),
    (3.697,[2.775,1.7583],[(151,593),(314,599)]),
    (3.172,[2.987,1.9265],[(114,689),(300,693)]),
    (2.647,[2.524,1.964],[(193,781),(299,783)]),
    (2.122,[3.016,2.224],[(107,871),(241,874)]),
    (1.597,[2.788,1.964],[(144,962),(296,967)]),
]

def outside(steps=12):
    """Refine the long-lens view without changing the five pendants."""
    fit=runpy.run_path(str(Path(__file__).resolve().with_name("estimate-pendants.py")))
    seen=np.array(fit["frames"][0][2])
    xy=np.vstack([q for z,u,q in beds])
    xyz=np.array([[-9.594,9.194+a,z] for z,u,q in beds for a in u])
    start=np.array(cameras[0])
    def residual(cam,report=False):
        projected=project(cam,xyz,1108,1477)
        edge,lamps=fit["prediction"](fit["used"],cam,0)
        delta=edge-np.array(list(fit["frames"][0][3].values()))
        if report:
            print("camera",cam.round(6).tolist(),"app",fit["globalcam"](cam).round(7).tolist())
            print("joint distances",len(xy),stats(np.linalg.norm(projected-xy,axis=1)),
                  "upper x / y deviations",np.round(projected[:10]-xy[:10],1).tolist())
            print("lamps",np.round(lamps-seen,1).tolist())
            print("west aperture, top, far edge",np.round(delta,1).tolist())
        return np.r_[((projected-xy)/[5.4,5.4]).ravel(),
                     ((lamps-seen)/[1.46,1.46,2.,1.6,2.2]).ravel(),
                     (delta/[6.,7.]).ravel(),
                     (cam-start)/[.34,.18,.18,.32,.27,.15,1.55]]
    cam=start.copy()
    residual(cam,True)
    loss=lambda c:np.hypot(1.4,residual(c)).sum()
    for _ in range(steps):
        d=residual(cam)
        w=np.hypot(1.4,d)**(-.5)
        j=np.column_stack([(residual(cam+u*1.e-5)-d)*1.e5 for u in np.eye(7)])
        step=np.linalg.lstsq(j*w[:,None],-w*d,rcond=1.e-8)[0]
        new=min((cam+a*step for a in [1,.5,.25,.125,0]),key=loss)
        if np.linalg.norm(cam-new)<1.e-7:
            break
        cam=new
    residual(cam,True)
    # The unconstrained camera helped the joints while moving the
    # innermost lamp. The render keeps the original direction and focal
    # length and shifts the lateral position by 16 mm instead.
    print("adopted, checked against all five rendered globes")
    adopted=start.copy()
    adopted[1]-=.016
    residual(adopted,True)
    return adopted

def check_tone(names):
    """Compare only visible soffit between the moulding and inner edge.

    The uncorrected sRGB mean is a visual check, not photometry.
    Example: python estimate-west-arch.py P71 P72b P73
    Read-only. Nothing from this comparison enters a material or texture.
    """
    import re
    from PIL import Image
    root=Path(__file__).resolve().parents[3]/"out"/"ookayama-study"
    if not all(re.fullmatch("[a-zA-Z0-9]+",v) for v in names):
        raise ValueError("specify render names, without file extensions")
    labels=[]
    levels=[]
    print("reference and renders", ["IMG_1380.MOV"]+names)
    for k,t in zip((75,76,77),("17.33","18.5","19.4")):
        files=[root/"ax-photo"/f"1380-{t}-960.jpg"]+[root/f"axh{v}-v{k}.png" for v in names]
        y,x=np.mgrid[0:480:2,0:960:2]
        p,d=line(np.column_stack([x.ravel(),y.ravel()]),k)
        # Rays from inside the infinite horizontal cylinder hit its far side.
        q=p-np.array([0.,9.194,2.79])
        a=(d[:,1:]**2).sum(1)
        b=(d[:,1:]*q[1:]).sum(1)
        c=(q[1:]**2).sum()-1.96**2
        r=q+d*((-b+np.sqrt(b*b-a*c))/a)[:,None]
        angle=np.arctan2(r[:,1],r[:,2])
        inset=9.515+r[:,0]
        keep=(inset>.274)&(inset<1.03)&(np.abs(angle)<1.566)
        samples=[]
        for file in files:
            with Image.open(file) as img:
                assert img.size==(960,540),file
                pixels=np.array(img.convert("RGB"))[y,x].reshape(-1,3)[keep]
                samples.append(pixels.mean(axis=1))
        L=np.column_stack(samples)
        e=np.abs(L[:,0:1]-L[:,1:])
        print(t,"sample count",len(L),"mean abs. error",np.round(e.mean(0),2),
              "median abs. error",np.round(np.median(e,axis=0),2))
        labels.append(np.floor((angle[keep]+.048)/.2539+.5))
        levels.append(L)
    group=np.concatenate(labels)
    light=np.vstack(levels)
    for i in range(-6,7):
        v=light[group==i]
        print(i,len(v),"means",v.mean(0).round(1),"standard deviations",v.std(0).round(1))

if __name__=="__main__":
    import sys
    report()
    outside()
    if len(sys.argv)>1:
        check_tone(sys.argv[1:])
