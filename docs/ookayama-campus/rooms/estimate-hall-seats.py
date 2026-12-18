"""Fit the chair spacing of the front stalls to four directions. NumPy only."""
import numpy as np
from pathlib import Path
import runpy

# Measurements in untrimmed photos. Each entry gives the row counted
# from the stage (0=A), the seat counted from the aisle (0=first),
# then x and y of the crown. Left as viewed from the stage is north.
def line(j, xs, ys):
    return [(j,k,x,y) for k,(x,y) in enumerate(zip(xs,ys))]

# (north/south, inner/outer bay, observations)
crowns=[
    # images (1).jpg. The stage edge occludes the bases of the seats.
    (516,387,[
        (1,0, line(0,[220,191,161,132,102,73,45],[345,345,345,346,346,347,348])
             +line(1,[224,198,172,148,123,98,73],[333,334,334,334,334,335,336])
             +line(2,[225,202,180],[322,322,323])
             +line(10,[236,225,214,204],[275,275,275,275])),
        (-1,0,line(0,[299,327,355,384,413,441,468],[344,344,344,343,343,343,343])
             +line(1,[295,320,344,370,395,419,444],[333,333,333,333,333,333,333])
             +line(2,[292,314,337],[322,322,322])
             +line(10,[277,287,298,309],[274,274,274,274])),
        (1,1,[(2,0,15,324),(5,0,67,298),(9,0,107,278)]),
        (-1,1,[(2,0,491,321),(5,0,443,298),(9,0,404,278)])
    ]),
    # 43967_195550703781330506958_900.jpg. Reverse direction.
    (900,638,[
        (-1,0,line(0,[418,403,388,373,357,343,327],[430,430,429,429,429,428,427])
             +line(11,[405,379,354,328,304,279,254],[492,492,492,491,491,490,490])),
        (1,0,line(0,[463,478,494,509,524,539,555],[430,430,429,429,429,428,427])
             +line(11,[479,503,528,553,576,600,622],[492,492,491,490,489,488,488])),
        (-1,1,[(0,0,286,428),(0,2,256,425),(9,0,213,473)]),
        (1,1,[(0,0,598,428),(0,2,626,424),(9,0,664,473)])
    ]),
    # DSC06057.jpg downsampled to 756 pixels wide, looking along the
    # north wall. Read the three first exposed outlines on the outside.
    (756,567,[
        (1,1, line(0,[390,345,301],[498,492,486])
             +line(1,[440,399,357,319],[473,469,465,460])
             +[(2,4,361,440),(3,5,369,424),(11,0,597,357),(11,3,536,357)]),
        (1,0,[(0,6,556,521),(0,5,627,533),(1,6,586,491),(2,6,599,460),
              (3,6,617,438),(11,6,663,358)])
    ]),
    # University manual p.8, k70-28.jpeg, no added crop. The three
    # first rows beside the lighting control panel in the wing.
    (736,1116,[
        (1,1,[(0,2,550,643),(0,1,659,651),(1,3,463,576),
              (1,2,559,585),(2,3,480,526),(2,2,561,531),(2,1,642,535)])
    ])]

def layout(params,measurements):
    inside,pitch,margin,outer,start,run,bow,mid,height=params
    sgn,side,obs=measurements
    j,k,u,v=np.transpose(obs)
    n=np.take([3,4,5,6,6,6,6,7,7,7,7,4],j) if side else 7
    delta=outer if side else pitch
    sep=margin if side else inside*.5
    t=sgn*(sep+delta*n*.5)
    a=2*bow*t
    # From the seat centre to the ridge at the crown.
    b=sgn*(k+.5-n*.5)*delta
    x=start+j*run-bow*t*t+.223*np.cos(a)-b*np.sin(a)
    y=mid+t+.223*np.sin(a)+b*np.cos(a)
    # Smooth approximation to the triangulated carpet under the seat.
    line=(x-.266+bow*(y-mid)**2+22.47)/.815
    z=.006+1.094*line/12+.126*np.sin(np.pi*line/12)+height
    return np.column_stack((x,y,z,u,v))

old=np.array([1.42,.472,4.98,.451,-22.04,.815,.010,120.35,.92])
prior=np.array([1.09,.478,4.98,.455,-22.04,.815,.010,120.35,.92])
sigma=np.array([.19,.025,.1,.012,.054,.004,.00092,.02,.015])
start=np.array([[-29.534,120.44,2.23,97.98,99.76,51.4,-.39],
                [.846,120.174,6.13,278.85,86.66,55.87,.427],
                [-25.92,123.1,2.50,62.54,95.4,59.96,-.224],
                [-28.57738,126.21239,2.52562,88.906,79.57,39.264,.582]])
scale=np.array([[.86,.19,.19,1.,2.,3.5,.71],
                [.76,.19,.19,1.,2.,3.5,.71],
                [1.03,.62,.27,6.,5.,8.,1.39],
                [.31,.08,.072,1.6,1.1,2.2,.56]])

def error(c,params,i):
    w,h,groups=crowns[i]
    arr=np.concatenate([layout(params,g) for g in groups])
    return project(c,arr,w,h)-arr[:,3:]

def fit(shape=None,omit=-1,iterations=28,trace=False):
    rows=[observations(i,[-1.28,3.425,3.38]) for i in range(4)]
    # Match the adjusted stage front and the shelf, not the earlier
    # low speaker positions used when the ceiling study was made.
    rows[0][0][8,0]= -23.584
    rows[1][0][6:8,2]=5.21
    rows[2][0][0,:3]=[-21.22,128.62,5.46]
    def unpack(x):
        return x[:28].reshape(4,7),x[28:] if shape is None else shape
    def residual(x):
        cams,params=unpack(x)
        delta=(params-prior)/sigma
        e=[((cams-start)/scale).ravel(),delta,4*np.maximum(0.,np.abs(delta)-1.6)]
        for i,c in enumerate(cams):
            d=error(c,params,i)
            if i!=omit:e.append(d.ravel()/[3.4,4.8,5.6,10.5][i])
            if i<3:
                a,n=measure(c,i,[11.40,.54,.70],rows)
                a[n:]*=[.75,.46,.39][i]
                if i==0:a[8,1]*=2.6
                if i==1:a[:6]*=1.55
                e.append(a.ravel()/[4.2,5.2,6.4][i])
                if i==1:e.append([max(0.,c[2]-6.4)/.036])
                if i==2:e.append([max(0.,c[0]+23.2)/.03])
            else:
                p=np.array(pa[:11]+pa[15:22])
                a=project(c,p,736,1116)-p[:,3:]
                a[12,1]=0.
                e.append(a.ravel()/15.)
                e.append([max(0.,c[1]-.273*(c[0]+30.985)-125.636+.082)/.013])
        return np.concatenate(e)
    x=np.r_[start.ravel(),prior if shape is None else []]
    for _ in range(iterations):
        e=residual(x)
        w=(1+e**2)**(-.25)
        j=np.column_stack([(residual(x+d*1e-5)-e)*1e5 for d in np.eye(len(x))])
        step=np.linalg.lstsq(j*w[:,None],-e*w,rcond=1e-8)[0]
        new=min((x+step*t for t in (1,.5,.25,.125,.01,0)),key=lambda k:np.sqrt(1+residual(k)**2).sum())
        if np.max(abs(x-new))<1e-5:
            break
        x=new
    cams,params=unpack(x)
    def stats(d):
        r=np.linalg.norm(d,axis=1)
        return np.round([np.median(r),np.max(r)],2)
    print("shape",np.round(params,5))
    for i,c in enumerate(cams):
        if omit not in (-1,i):continue
        j=error(c,params,i)
        print(i,np.round(c,4),"n",len(j),"median/max px",stats(error(c,old,i)),stats(j))
        if trace:
            for g in crowns[i][2]:
                a=layout(params,g)
                print(*g[:2],np.round(project(c,a,*crowns[i][:2])-a[:,3:]).astype(int).T.tolist())
    return cams,params

if __name__=="__main__":
    folder=Path(__file__).resolve().parent
    b=runpy.run_path(str(folder/"estimate-hall-banks.py"))
    project,observations,measure=(b[name] for name in ("project","observations","measure"))
    pa=runpy.run_path(str(folder/"estimate-hall.py"))["pa"]
    print("Fit including all camera and shape parameters")
    fit()
    print("Rounded layout constrained by three walking paths, existing row centres and the fixed wing seats")
    chosen=[1.,.516,4.98,.451,-22.04,.815,.010,120.35,.92]
    fit(chosen)
