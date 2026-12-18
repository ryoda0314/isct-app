"""Honkan small arched windows. Camera controls and frame numbers from
estimate-pendants.py. Image coordinates at 960 x 540 (IMG_1380.MOV).
Use --grilles to check the grid counts from two original 3840 x 2160
frames. Pass the path to IMG_1380.MOV after the flag. Grille measurement
only needs the original movie, NumPy, Pillow and imageio-ffmpeg.
No pictures are used by the viewer.
"""
import runpy
import sys
from pathlib import Path
import numpy as np
lamp=runpy.run_path(str(Path(__file__).with_name("estimate-pendants.py")))
project=lamp["project"]
frames=lamp["frames"]
used=lamp["used"]
globalcam=lamp["globalcam"]
prediction=lamp["prediction"]
review=lamp["review"]

# Calibrated on lamps and doors before observing the smaller apertures.
# Order 50.500, 51.900, 53.250, 54.100, 55.147, 17.330, 18.500,
# 19.400, 20.450. Apex and sill from innermost to outermost.
def inv(a):
    x,y,z,*e=a
    u,v=.99097643968,-.13403617422
    r,h=x-39.077238113,y-6.324150001
    return np.r_[r*u+h*v,h*u-r*v,z-34.30,e]
cams=[inv(a) for a in [[51.31867,14.81457,35.78248,254.40828,103.25516,65.16792,4.68397],
    [49.88954,15.26892,35.83197,241.12532,112.80368,64.60653,8.31679],
    [48.34214,15.70416,35.76826,235.48744,105.52414,63.6816,4.99162],
    [47.17083,15.90365,35.76542,230.5154,100.33346,64.63241,0.55555],
    [45.69848,16.01198,35.81438,214.55133,98.52206,67.46703,0.31526],
    [29.6629,17.69788,35.81802,107.75951,124.84816,62.22474,2.56426],
    [29.87028,17.22299,35.99485,106.47636,130.43334,63.81914,5.70248],
    [29.99254,16.85668,35.80494,100.80911,121.21404,62.32783,5.22587],
    [30.68816,15.99445,35.88581,92.71976,113.36013,62.29037,2.67713]]]
def predict(cams,v):
    x,p,y,h,z=v
    out=[]
    for i,c in enumerate(cams):
        out.append(project(c,np.array([[ (1 if i<5 else -1)*(x+p*j),y,l] for j in range(3) for l in (h,z)]),960,540))
    return np.array(out)
initial=[6.457,.801,5.808,3.224,1.931]
obs=[
 [[326,269],
    [329,361],None,None,None,None],
 [[339,335],
    [342,446],
    [284,329],
    [280,452],
    [215,321],
    [208,459]],
 [[242,253],
    [236,378],
    [162,241],
    [149,381],
    [60,225],
    [35,383]],
 [[166,175],
    [155,310],None,[48,303],None,None],
 [[177,159],
    [166,293],None,[65,288],None,None],
 [[800,392],
    [859,527],
    [849,365],
    [925,516],None,None],
 [[808,415],None,None,None,None,None],
 [[834,313],
    [910,463],None,None,None,None],
 [[899,202],None,None,None,None,None]
]
ii=[[i,j] for i,p in enumerate(obs) for j,v in enumerate(p) if v is not None]
targets=np.array([obs[i][j] for i,j in ii])
def error(v):
    pp=predict(cams,v)
    return (np.array([pp[i,j] for i,j in ii])-targets).ravel()

def report(v):
    d=error(v).reshape(-1,2)
    q=np.linalg.norm(d,axis=1)
    print(len(d),"points",np.round(v,4),"median/max px",np.round([np.median(q),np.max(q)],1))
def combined(fixed,free=True,limit=15):
    start=np.r_[fixed if free else [],np.ravel(cams)]
    n=5 if free else 0
    sig=np.r_[[.21,.063,.105,.14,.13] if free else [],np.tile([.47,.443,.097,3.,3.,2.85,2.5],len(cams))]
    def total(p,report=False):
        faces=p[:5] if free else fixed
        c=p[n:].reshape((-1,7))
        win=predict(c,faces)
        parts=[(p-start)/sig]
        for j,cam in enumerate(c):
            i=j+3
            name,U,lamps,edges=frames[i]
            pts,repro=prediction(used,cam,i)
            delta=pts-np.array(list(edges.values()))
            for q,k in enumerate(edges):
                parts.append(delta[q]/(3.4 if k[0]=='h' else 7.5 if k[0] in 'we' else 5.5))
            m=[a for a,l in enumerate(lamps) if l]
            e=repro[m]-[l for l in lamps if l]
            weights=e/np.array([2.8,2.8,2.05,1.6,2.85])
            if i>=8:weights=weights[:,:2]
            if i==7:weights[1,2:4]=0
            parts.append(weights.ravel())
            winout=[]
            for k,y in enumerate(obs[j]):
                if y is not None:
                    d=win[j,k]-y
                    parts.append(d/4.4)
                    winout.append(d)
            if report:
                print(name,globalcam(cam).round(5).tolist())
                print("apex, sill vs. centres", np.round(winout).astype(int).ravel(),round(np.median(np.linalg.norm(e[:,:2],axis=1)),2))
        return np.concatenate(parts)
    p=start.copy()
    for _ in range(limit):
        e=total(p)
        w=(1+(e/1.8)**2)**(-.25)
        j=np.column_stack([(total(p+d*1e-5)-e)*1e5 for d in np.eye(len(p))])
        step=np.linalg.lstsq(j*w[:,None],-e*w,rcond=1e-7)[0]
        new=min((p+step*t for t in (1,.5,.25,.125,0)),key=lambda x:np.sqrt(1+(total(x)/1.8)**2).sum())
        if np.max(abs(p-new))<3e-6:break
        p=new
    print("dims",p[:n] if free else fixed)
    total(p,True)
    b=p[n:].reshape((-1,7))
    pp=predict(b,p[:n] if free else fixed)
    E=np.array([pp[i,j] for i,j in ii])-targets
    print("win",np.round([np.median(np.linalg.norm(E,axis=1)),np.max(np.linalg.norm(E,axis=1))],1))
    review(range(3,8),b[:5])
    review(range(8,12),b[5:])
    return p


def grid(movie,frame,base,pts):
    import io, subprocess, imageio_ffmpeg as ff
    from PIL import Image
    data=subprocess.check_output([ff.get_ffmpeg_exe(),"-hide_banner","-nostdin","-loglevel","error",
        "-ss",str(frame),"-i",movie,"-an","-frames:v","1","-f","image2pipe","-vcodec","png","-"])
    img=Image.open(io.BytesIO(data))
    if img.size!=(3840,2160):
        raise ValueError("The annotations refer to the original 3840 x 2160 video")
    # Four corners of the pierced panel, folded back to a rectangular
    # luminance grid. Compare spatial frequencies along each image axis.
    q=np.array(pts)+np.array(base)
    a=[]
    for (x,y),(i,j) in zip(q,[(0,0),(1,0),(1,1),(0,1)]):
        a.extend([[1,i,j,0,0,0,-i*x,-j*x],[0,0,0,1,i,j,-i*y,-j*y]])
    M=np.r_[np.linalg.solve(a,q.ravel()),1].reshape(3,3)
    M[2]=np.roll(M[2],1)
    r,t=np.meshgrid(np.linspace(.0,1,121),np.linspace(.0,1,481))
    x,y,d=M@np.array([np.ones(r.size),r.ravel(),t.ravel()])
    x,y=x/d,y/d
    raw=np.asarray(img.convert("L"),float)
    z=raw[np.rint(y).astype(int),np.rint(x).astype(int)].reshape(t.shape)
    print(frame,z.shape)
    for k,axis in enumerate([1,0]):
        n=[6,18][k]
        b=z-z.mean(axis,keepdims=True)
        p=np.mean(abs(np.fft.rfft(b,axis=axis)),axis=k)
        print("spectrum",[(u,int(p[u])) for u in sorted(range(n//2,n*2+3),key=lambda u:-p[u])[:4]])

if __name__=="__main__":
    chosen=[6.32,.75,5.808,3.224,1.846]
    print("Fixed cameras, original and adopted openings")
    report(initial)
    report(chosen)
    print("Free and constrained estimates with camera adjustment")
    combined(initial)
    combined(chosen,False)
    if "--grilles" in sys.argv:
        movie=sys.argv[sys.argv.index("--grilles")+1]
        grid(movie,19.4,[3250,1181],[[116,221],[207,179],[442,570],[322,598]])
        grid(movie,53.25,[428,936],[[141,155],[281,169],[237,516],[84,517]])
