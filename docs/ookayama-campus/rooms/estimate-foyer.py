"""Approximate pinhole bundle fit, IMG_1380.MOV. Only landmark coordinates.
Run with numpy. No image files, camera telemetry, or texture data needed.
Scaled frame widths are 924, 659, 1412, 659 and 659. Roll is fitted but
not applied to the walk camera. Priors are estimates in metres/degrees.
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

times=[62.65,67.55,68.90,69.28,72.80]
widths=[924,659,1412,659,659]
# Local s east, t north and heights above the lower level of the foyer.
prior=np.array([
    -.33,4.49,1.68,175,96.27,65,.6,
    1.4,.88,1.79,130,94,66,6,
    1.28,-.25,1.88,148,88,67,4,
    1.87,-.58,1.89,154,89,68,3,
    3.97,-3.,1.89,248,84,68,4,
    1.93,-2.86,2.66,2.33,-4.30,-3.79,
    2.72,-2.51,1.62,3.34,-1.74,-4.56,1.10
])
spread=np.array(([.7,.67,.107,14,10,4.25,5.3]*len(times))+
    [.29,.35,.16,.20,.32,.31,.35,.31,.17,.46,.28,.32,.125])

def landmarks(v):
    # half-width, front, top, back half-width, rear support and hood
    g,y,h,b,d,k,c,l,m,r,s,t,z=v[7*len(times):]
    return [
        [[4.81,-0.37,4.86,209,104],[1.754,-4.969,5.12,455,178],[-1.754,-4.969,5.12,600,164],[0,-5.21,4.57,527,201],[4.78,-2.8,0.3,265,369],[4.78,-2.8,3.19,271,223],[-4.78,-2.8,0.3,873,375],[-4.78,-2.8,3.19,847,195],[4.77,-5.04,0.3,319,356],[-4.77,-5.04,0.3,752,357],[4.82,-0.8,0.3,212,389],[5.74,0.03,0.3,101,394]]+
        [[g,y,h,430,254],[-g,y,h,638,248],[g,y,.33,430,382],[-g,y,.33,645,385],
         [b,d,.3,424,365],[-b,d,.3,640,360],[b,k,h,412,255],[-b,k,h,647,248],
         [c,l,m,393,297],[c,l+.25,.30,386,388],
         [r,s,z,318,343],[-r,s,z,751,343],[r/3,s,z,447,343],[-r/3,s,z,590,342],
         [-r,s,.3,756,400],[r,t,.3,372,369],[-r,t,.3,695,375]],
        [[4.81,-.37,4.86,242,19],[4.82,.02,.3,246,310],[4.82,-.8,.3,300,294],
         [4.78,-2.8,.3,373,260],[4.78,-2.8,3.2,357,122],
         [g,y,h,515,78],[g,y,.36,567,330],[c,l,m,464,172],[c,l+.249,.30,471,326],
         [r,s,z,371,249],[r,s,.30,381,311],[r/3,s,z,580,256]],
        [[4.82,-.8,.3,255,747],[4.78,-2.8,3.2,512,220],[4.78,-2.8,.3,535,593],[4.85,-5.08,.3,706,540],
         [g,y,h,965,160],[g,y,.4,1013,765],[c+.195,l,m,747,430],[c-.195,l,m,819,430],
         [b,d,.30,967,609],[b,k,h,922,228],[r,s,z,487,631],[r,t,z,912,477],[r,t,.30,916,556]],
        [[4.82,-.8,.3,68,354],[4.78,-2.8,3.2,225,90],[4.78,-2.8,.3,232,278],[4.85,-5.08,.3,321,250],
         [g,y,h,475,40],[c+.195,l,m,340,194],[c-.195,l,m,385,194],
         [b,d,.30,451,293],[b,k,h,424,99],[r,s,z,191,304],[r,t,z,419,222],[r,t,.30,420,262]],
        [[2.27,-5.06,.3,241,288],[2.27,-5.06,3.38,176,63],[1.21,-5.06,.3,278,263],
         [b,d,.3,291,323],[b,d,h,249,55],[b,k,h,304,26],[b,k,1.29,310,199],
         [-b,k,1.29,476,171],[-b,k,h,478,97],[g,y,.40,605,363],[r,t,.30,169,326],[r,t,z,154,254]]
    ]

def residual(v, report=False):
    out=[(v-prior)/spread]
    for i,rows in enumerate(landmarks(v)):
        p=np.array(rows)
        dif=project(v[7*i:7*i+7],p,widths[i])-p[:,3:]
        if report:
            print(times[i],np.round(v[7*i:7*i+7],3),
                  'median reprojection, % of width',round(np.median(np.linalg.norm(dif,axis=1))/widths[i]*100,3))
        out.append(dif.flatten()/(.012*widths[i]))
    return np.concatenate(out)

def solve():
    v=prior.copy()
    def cost(x):
        return np.sqrt(1+residual(x)**2).sum()
    for _ in range(50):
        e=residual(v)
        j=np.column_stack([(residual(v+d*1e-5)-e)*1e5 for d in np.eye(len(v))])
        w=(1+e**2)**(-.25)
        step=np.linalg.lstsq(j*w[:,None],-e*w,rcond=1e-7)[0]
        new=min((v+step*t for t in (1,.75,.5,.25,.125,0)),key=cost)
        if np.max(np.abs(new-v))<1e-5:break
        v=new
    residual(v,True)
    print('glass and hood',np.round(v[-13:-7],3))
    print('label and rail',np.round(v[-7:],3))
    return v

if __name__=='__main__':
    solve()
