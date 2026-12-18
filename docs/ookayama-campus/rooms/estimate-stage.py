"""Check the splayed reflector over the concert platform in two photographs.
Repeat the house-bay fit with two closer views of the hood and stage floor.
The short image is only 250 x 166. Pixel positions are approximate.
"""
from pathlib import Path
import runpy
import numpy as np

B=runpy.run_path(str(Path(__file__).with_name("estimate-hall-banks.py")))
project=B["project"]

# Left and right members of each pair. Outer shoulders, near and far
# corners of the inner hood, back and front corners of the platform.
photos=[
    ("43967_195550703781330506958_900.jpg",(900,638),
     [[266,198],[614,200],[308,196],[574,197],[342,258],[540,259],
      [332,384],[552,384],[267,410],[610,411]]),
    ("2018-01_clip_image003.jpg",(250,166),
     [[61,54],[188,54],[78,54],[171,54],[87,68],[163,68],
      [87,119],[163,119],[62,129],[188,129]])]

previous=np.array([[0.94446,120.29803,5.899,278.954,86.54,50.632,0.166],[-6.25254,120.42927,3.864,277.701,96.146,53.08,0.03]])

def points(p):
    s,shoulder,inner,z,back,half,h=p[:7]
    def pair(s,w,z):
        return [[s,120.46-w,z],[s,120.46+w,z]]
    return np.array(pair(s,shoulder,z)+pair(s,inner,z)+pair(back,half,h)+
        pair(-31.,5.48,.95)+pair(-24.15,7.05,.95))

def errors(p,cams):
    return [project(c,points(p),*size)-xy for c,(_,size,xy) in zip(cams,photos)]

# 2018-01_clip_image003.jpg row 67 is dark and the stone is visible
# in five patches at row 74. In the larger image only the transition
# at rows 258..266 can be read. No individual crests are counted there.
def crowns(h):
    return np.array([[-30.62,120.46+2.192*j,h] for j in range(-2,3)])

def fit():
    # The nearest edge of the stone wings is fixed by the stage plan.
    start=np.array([-24.22,7.06,5.35,9.11,-29.22,5.07,8.04,7.34])
    spread=np.array([.04,.04,.45,.26,.55,.3,.33,.39])
    weight=np.array([.36,.128,.143,.32,.42,1.7,.28])
    grid=[-1.28,3.425,3.38]
    rows=[B["observations"](i,grid) for i in range(4)]
    def residual(x):
        p=x[:8]
        cameras=x[8:].reshape((2,7))
        r=[(p-start)/spread,((cameras-previous)/weight).ravel()]
        r.append(np.array([max(.0,cameras[0,0]-1.00)/.014,
                           min(.0,cameras[0,2]-5.78)/.017]))
        for i,(c,e) in enumerate(zip(cameras,errors(p,cameras))):
            r.append(e.ravel() / [10.,2.9][i])
            # The bottom line seen in the small photograph is sharper.
            if i==1:
                r.append(e[4:6,1]/1.29)
                r.append((project(c,crowns(p[7]),250,166)[:,1]-74.)/1.18)
            else:
                r.append(np.array([(project(c,crowns(p[7]),900,638)[:,1].mean()-264.)/7.1]))
            j=[1,3][i]
            other,n=B["measure"](c,j,[11.40,.54,.70],rows)
            r.append(other[n:].ravel()/8.)
            r.append(other[6:8].ravel()/9.)
        return np.concatenate(r)
    x=np.r_[start,previous.ravel()]
    for _ in range(50):
        e=residual(x)
        w=(1+e**2)**(-.25)
        j=np.column_stack([(residual(x+d*1e-5)-e)*1e5 for d in np.eye(x.size)])
        step=np.linalg.lstsq(j*w[:,None],-e*w,rcond=1e-8)[0]
        new=min((x+step*t for t in (1,.5,.25,.125,.01,0)),key=lambda k:np.sqrt(1+residual(k)**2).sum())
        if np.max(abs(x-new))<1e-5: break
        x=new
    return x[:8],x[8:].reshape((2,7))

# The lower rail is outside the crop in the small photograph. Hold
# the newly fitted stage fixed and adjust that camera a second time.
def tune(center):
    start=np.array(center,float)
    p=[-24.22,7.07,5.42,9.21,-28.87,5.19,8.23]
    points3=points(p)
    n=photos[1]
    x=start.copy()
    wall=np.array([[-11.056,120.34,2.2],[-11.056,125.45,2.2],[-11.056,115.52,2.2]])
    wash=np.array([[-24.79,120.46+i*1.91,9.09] for i in range(-2,3)])
    rows=[B["observations"](i,[-1.28,3.425,3.38]) for i in range(4)]
    def residual(c):
        e=(project(c,points3,250,166)-n[2]).ravel()
        lamps,num=B["measure"](c,3,[11.4,.54,.7],rows)
        rail=np.minimum(0.,project(c,wall,250,166)[:,1]-166.9)
        return np.concatenate([e/2.6,(c-start)/[.76,.125,.31,.36,.51,1.53,.29],
           (project(c,crowns(7.70),250,166)[:,1]-74)/1.7,
           (project(c,wash,250,166)-np.array([[92,55],[108,55],[124,55],[140,55],[158,55]])).ravel()/1.3,
           lamps[num:].ravel()/5.,rail])
    for step in range(45):
        e=residual(x)
        j=np.column_stack([(residual(x+d*1e-5)-e)*1e5 for d in np.eye(x.size)])
        update=np.linalg.lstsq(j,-e,rcond=1e-8)[0]
        xn=min((x+update*t for t in (1,.5,.25,.125,0)),key=lambda a:np.linalg.norm(residual(a)))
        if np.max(abs(x-xn))<1e-5: break
        x=xn
    print(np.round(x,4),np.round(project(x,wall,250,166)[:,1],2))
    print("residuals",np.round(np.linalg.norm(project(x,points3,250,166)-n[2],axis=1),1))
    return x

def medmax(offsets):
    d=np.linalg.norm(offsets,axis=1)
    return np.round([np.median(d),np.max(d)],2)

if __name__=="__main__":
    p,cameras=fit()
    print("fit s,outer half-width,inner half-width,z,back s,back half-width,z,crown",p.round(4))
    print("fit cameras (s,t,z,yaw,pitch,fov,roll)",cameras.round(4))
    tune(cameras[1])
    model=[-24.22,7.07,5.42,9.21,-28.87,5.19,8.23]
    # For the photograph from the rear, both the bottom of the
    # platform and the closest chairs are better framed at 54.35 deg.
    chosen=np.array([[1,120.345,5.866,278.985,87.191,54.35,0.18],[-6.454,120.502,4.076,277.757,95.508,54.493,0.025]])
    # Former wooden ceiling ended in a vertical fascia, with no inner shoulder.
    # Use the two outer corners above the jambs, and two corners where the
    # lining met the rear wall. Do not count a fictitious second pair.
    old=[-23.17,7.52,7.52,9.60,-31.09,5.26,6.67]
    ids=[0,1,4,5]
    for photo,a,b in zip(photos,errors(old,chosen),errors(model,chosen)):
        print(photo[0],photo[1],"four corners median/max (px)",medmax(a[ids]),"->",medmax(b[ids]))
        print("all ten (px)",medmax(b),"upper six",medmax(b[:6]),"floor four",medmax(b[6:]))
    for pose,(_,size,_) in zip(chosen,photos):
        print("projected y of the five crowns",project(pose,crowns(7.7),*size)[:,1].round(2))
    # On 2018-01_clip_image003.jpg y=55, the green samples in the
    # five patches reach 187, 198, 194, 196 and 199. Four dark intervals
    # between them reach 101, 98, 105 and 89. They are NOT fixture counts.
    centres=np.array([[92,55],[108,55],[124,55],[140,55],[158,55]])
    s=-24.79
    rise=(9.21-8.23)/(28.87-24.22)
    on_lining=np.array([[s,120.46+i*1.91,9.21+(s+24.22)*rise] for i in range(-2,3)])
    out=project(chosen[1],on_lining,*photos[1][1])
    print("wash on small photograph",out.round(2).tolist(),medmax(out-centres))
