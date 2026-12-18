"""Lecture hall, PDF p.9 (k70-31.jpeg) and four views. NumPy only.

The plan is a circuit sketch. Only the count and relative arrangement
are directly visible. Fit the two scales independently. One observed
square represents one fixture, irrespective of the number of emitters.
Image coordinates refer to the stated width / height, before lens correction.
"""
import numpy as np


def plan():
    # Original 2339 x 1654 image. Centres of five pairs of pier symbols
    # from rear to front, matching the retained building plan.
    piers=np.array([[1567,1568],[1652,1652],[1736,1736],[1819,1819],[1905,1905]])
    a,b=np.polyfit(piers.mean(axis=1),[-2.394,-6.185,-9.974,-13.765,-17.454],1)
    x=np.array([1542,1619,1695,1772,1848,1925,2001])
    y=np.array([683,753,822,892,961,1031])
    # The last bank has only the inner four symbols in the sketch.
    first=[1,1,1,1,1,1,0]
    assert sum(4+2*t for t in first)==40
    s=a*x+b
    pitch,start=np.polyfit(np.arange(7),s,1)
    # Straight parts of the side walls, y=657..1056 px, t=110.85..130.25.
    cross=(y-856.5)*(19.40/399)
    delta=np.polyfit(np.arange(6),cross,1)[0]
    print("plan s",s.round(3),"fit",round(start,3),round(pitch,3),"side",round(delta,3))
    print("back, central apron",np.round(a*np.array([1484,2047])+b,3))
    return np.array([start,-pitch,delta])


# Station, transverse offset, elevation (floor +0.00 = 29.80 m), pixel x,y.
# Banks counted from rear. Horizontal observation order follows the photograph.
views=[
    ("images (1).jpg",[520,390],[
        [1.1,124.75,6.87,200,195],
        [1.1,120.34,6.87,258,195],
        [1.1,115.8,6.87,315,195],
        [1.1,120.35,8.54,258,152],
        [-11,128.63,2.175,61,266],
        [-11,112.1,2.175,450,266],
        [-11.87,130.07,3.38,34,236],
        [-11.87,111.03,3.38,477,236],
        [-23.8,120.4,0.95,260,358],
        [1.1,130.14,7.63,129,161],
        [1.1,110.96,7.63,384,160]],[
        [4,[54,137,219,301,379,457],[32,26,22,25,31,40]],
        [3,[96,162,227,292,355,417],[77,73,69,70,75,82]],
        [2,[122,178,232,285,339,392],[101,96,94,95,99,104]],
        [1,[142,189,236,282,328,372],[125,122,120,121,123,128]],
        [0,[156,198,237,278,317,358],[150,147,145,145,147,151]]]),
    ("43967_195550703781330506958_900.jpg",[520,369],[
        [-31,114.97,6.6,197,149],
        [-31,125.91,6.6,310,149],
        [-31,114.97,0.95,197,222],
        [-31,125.91,0.95,310,222],
        [-24.2,113.38,0.95,155,240],
        [-24.2,127.44,0.95,353,240],
        [-20.74,112.27,4.6,131,186],
        [-20.74,128.63,4.6,381,186],
        [-23.17,113.04,9.5,154,114],
        [-23.17,127.95,9.5,351,114],
        [-11.02,120.34,2.19,258,290],
        [-11.02,120.34,1.1,258,320]],[
        [3,[33,120,210,300,388,472],[23,15,10,12,18,28]],
        [4,[83,151,220,290,357,425],[55,50,47,47,51,57]],
        [5,[113,170,227,284,339,394],[76,70,66,67,71,79]],
        [6,[181,230,279,328],[87,85,84,87]]]),
    ("DSC06057.jpg",[540,405],[
        [-20.73,128.41,3.78,158,98],
        [-17.45,130.12,0.66,248,303],
        [-17.45,130.12,9,248,None],
        [-13.77,130.12,1.07,341,258],
        [-11.86,130.07,3.37,324,217],
        [-9.97,130.12,1.74,365,236],
        [-11.04,128.62,2.17,350,247],
        [-11.04,125.51,2.17,442,247],
        [-1.1,128.41,5.187,404,191],
        [-1.1,125.73,5.187,466,187],
        [1.12,124.75,6.86,481,165],
        [1.12,124.75,4.55,481,198],
        [1.12,130.07,7.49,400,139]],[
        [4,[337],[5]],
        [3,[375,447],[48,21]],
        [2,[396,459,533],[73,53,30]],
        [1,[413,468,530],[99,82,66]],
        [0,[427,475,530],[123,111,98]]]),
    ("2018-01_clip_image003.jpg",[520,345],[
        [-30.8,114.97,6.54,183,141],
        [-30.8,125.91,6.54,337,141],
        [-30.8,114.97,0.95,183,248],
        [-30.8,125.91,0.95,337,248],
        [-24.15,113.38,0.95,122,265],
        [-24.15,127.45,0.95,394,265],
        [-20.74,112.29,4.6,68,146],
        [-20.74,128.64,4.6,451,146],
        [-23.18,113.15,9.48,128,104],
        [-23.18,127.74,9.48,392,104]],[
        [6,[155,225,294,364],[47,44,44,47]]])]

initial=np.array([[-29.725,120.3086,2.31,97.35,98.12,49.39,0],
                  [0.1372,120.3199,6.08,278.23,85.46,46.6,0],
                  [-22.8749,125.2891,2.14,59.6,95.95,67.1,0],
                  [-6.605,120.4793,3.73,277.68,93.56,55.1,0]],float)
spread=np.array([[1.40,.56,.24,2.1,6,5,1.5],[1.3,.56,.22,2.1,6,5,1.5],
                 [1.50,1.3,.45,10.,6,8,1.4],[2.80,.72,.60,2.1,6,6,1.2]])

def project(cam,points,w,h):
    s,t,z,a,e,f,r=cam
    yaw,pitch,fov,roll=np.deg2rad([a-7.704,e-90.,f/2,r])
    x,y,z0=(points[:,:3]-[s,t,z]).T
    ahead=x*np.sin(yaw)+y*np.cos(yaw)
    k=h*.5/np.tan(fov)/(ahead*np.cos(pitch)+z0*np.sin(pitch))
    u=k*(x*np.cos(yaw)-y*np.sin(yaw))
    v=k*(ahead*np.sin(pitch)-z0*np.cos(pitch))
    return np.column_stack((w/2+u*np.cos(roll)+v*np.sin(roll),h/2+v*np.cos(roll)-u*np.sin(roll)))


def observations(i,grid):
    _,_,fixed,groups=views[i]
    p=np.array([q[:5] for q in fixed],float)
    s0,pitch,across=grid
    lamps=[]
    for b,xs,ys in groups:
        for j,(x,y) in enumerate(zip(xs,ys)):
            d=((1.5 if b==6 else 2.5)-j)*across*(1 if i in [0,2] else -1)
            lamps.append([s0-b*pitch,120.55+d,0,x,y])
    return p,np.asarray(lamps,float)


def ceiling(s,t,shape):
    top,rise,fall=shape
    return top+rise*(1.40-s)/24.58-fall*((t-120.55)/9.7)**2


def measure(c,i,shape,rows):
    fixed,lamps=rows[i]
    p=np.vstack((fixed,lamps))
    n=len(fixed)
    p[n:,2]=ceiling(p[n:,0],p[n:,1],shape)-.15
    # Upper joints at the rear and a north pier move with the lining.
    # The end of the stage hood stays in place.
    for j in [[3,9,10],[],[2,12],[]][i]:
        p[j,2]=ceiling(*p[j,:2],shape)
    d=project(c,p,*views[i][1])-p[:,3:]
    return np.nan_to_num(d),n


def fit(grid,start=(10.31,-.25,.84),vary=True,omit=-1):
    rows=[observations(i,grid) for i in range(len(views))]
    def unpack(x):
        return x[:28].reshape(4,7), x[28:] if vary else start
    def residual(x):
        cams,shape=unpack(x)
        e=[((cams-initial)/spread).ravel()]
        for i,c in enumerate(cams):
            d,n=measure(c,i,shape,rows)
            # Keep camera for a withheld view tied solely to walls,
            # door heads, screen and platform corners, not to lamps.
            if i==omit:
                d=d[:n]
            else:
                d[n:]*=.70
            s,t,z=c[:3]
            low,high=[(2.14,2.84),(5.78,6.42),(1.55,2.81),(3.12,4.70)][i]
            near,far=[(-30.53,-24.55),(-.8,1.1),(-23.82,-21.22),(-9.6,-4.72)][i]
            e.extend([d.ravel()/6.4,[min(0,z-low)/.026,max(0,z-high)/.026,
                       min(0,s-near)/.03,max(0,s-far)/.03]])
        if vary:
            e.append((np.asarray(shape)-[10.35,-.3,.89])/[.77,1.12,.43])
        return np.concatenate(e)
    x=np.r_[initial.ravel(),start if vary else []]
    for _ in range(60):
        e=residual(x)
        w=(1+e**2)**(-.25)
        j=np.column_stack([(residual(x+d*1e-5)-e)*1e5 for d in np.eye(len(x))])
        step=np.linalg.lstsq(j*w[:,None],-e*w,rcond=1e-8)[0]
        new=min((x+step*t for t in (1,.5,.25,.125,.01,0)),key=lambda k:np.sqrt(1+residual(k)**2).sum())
        if np.max(abs(x-new))<1e-5:
            break
        x=new
    cams,shape=unpack(x)
    print("shape",np.round(shape,4))
    def stats(d):
        a=np.linalg.norm(d,axis=1)
        return np.round([np.median(a),np.max(a)],1)
    for i,c in enumerate(cams):
        if omit>=0 and i!=omit:
            continue
        d,n=measure(c,i,shape,rows)
        print(views[i][0],np.round(c,3), "px median/max",stats(d[:n]),stats(d[n:]))
    return cams,shape


def comparison(grid,cams,shape):
    rows=[observations(i,grid) for i in range(4)]
    for i,c in enumerate(cams):
        d,n=measure(c,i,shape,rows)
        before=observations(i,[.25,3.7,3.28])[1]
        s,t=before[:,0],before[:,1]
        before[:,2]=8.59-.052*(s-1.4)-(.0105-.00011*s)*(t-120.55)**2-.15
        old=project(c,before,*views[i][1])-before[:,3:]
        def stats(v):
            err=np.linalg.norm(v,axis=1)
            return np.round([np.median(err),np.max(err)],1)
        print(views[i][0],"lights",len(before),"same camera (px median/max)",
              stats(old),"to",stats(d[n:]))


if __name__=="__main__":
    grid=plan()
    print("Four-view fit. Order: rear crown, lengthwise rise, transverse fall (m)")
    fit(grid)
    # Allow each view to constrain the camera by room features, while
    # withholding its lamp pixels from the shape estimation.
    for i in range(4):
        print("Withheld lights",views[i][0])
        fit(grid,omit=i)
    print("Rounded geometry used in the application")
    chosen=[-1.28,3.425,3.38]
    cams,shape=fit(chosen,start=(11.40,.54,.70),vary=False)
    comparison(chosen,cams,shape)
