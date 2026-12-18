"""Calibrate the east lift from the two ends of the camera move.
s (east), t (north), h above 1F are in metres. Pixel observations at
1080 x 608. Width, jamb, ceiling, inset, trim and passage position are
constrained by the existing plan and common to the three shots.
IMG_1381.MOV at 879.03 s is used for a camera-only check. Width 1080 px. One pixel
coordinate on a cropped leaf marks the lower image bound (y=608).
"""
from pathlib import Path
import runpy
import numpy as np

project=runpy.run_path(str(Path(__file__).with_name("estimate-stairs.py")))["project"]

# x of centre, elevator surround half-width, front, leaf, height, door
# top, arch top, radius, west and east wall, cross wall front, side leaf
original=[48.493,.616,1.508,1.339,2.65,2.096,2.039,.412,47.468,49.514,3.741,51.094]
bounds=[.114,.061,.12,.162,.203,.112,.142,.074,.108,.079,.094,.092]
priors=[
    [48.28,5.22,1.47,188.7,85,64,-.2],
    [49.755,5.08,1.503,191,84,65,.3],
    [49.473,4.827,1.527,191.5,85,65,.2]]
spread=[.811,.68,.091,9.3,6.95,4.5,3.58]
def model(v):
    x,r,y,t,H,h,a,w,left,right,P,D=v[:12]
    return np.array([
      [x+r,y,.012],[x-r,y,.012],[x+r,y,H],[x-r,y,H],
      [x+r-.041,y,h],[x-r+.041,y,h],[x,t,a],[x,t,.024],
      [x-.015,y+.017,h+.089],[x+w,t,a-w],[x-w,t,a-w],
      [right,y-.041,.007],[left,y-.041,.004],[right,y-.041,H],[left,y-.041,H],
      [right,P,H],[right+.233,P,H],[right,P,.003],[right+.233,P,.003],
      [x+r+.075,y-.009,.801],[x+r+.076,y-.009,1.247],
      [D,3.312,.052],[D,3.312,2.243],[D,2.171,.026],[D,2.171,2.087],
      [D,2.946,1.143],[D,2.947,1.937],[D,3.105,1.143],[D,3.105,1.937],
      [x-.05,y+1.099,H],[left+.263,y+.695,H],
      [51.089,P,2.391],[51.284,P,2.491],
      [x,t,.682],[x,t,a- w],[x,t,a-.35],
      [x+r+.201,y-.01,1.39],[D,1.039,2.235],
      [50.373,-1.554,.032],[50.373,-1.554,2.121]])
views=[
 {0:(496,448),1:(630,463),2:(491,134),3:(633,122),4:(498,174),
  5:(626,169),6:(567,192),7:(568,442),8:(562,158),9:(530,230),10:(604,228),
  11:(430,440),12:(706,468),13:(422,139),14:(720,113),
  15:(116,19),16:(75,29),17:(167,610),18:(136,599),19:(484,342),
  20:(482,281),25:(77,307),26:(64,186),27:(49,311),28:(33,183),29:(506,73),
  30:(661,84),33:(568,355),36:(462,259)},
 {0:(764,516),1:(929,527),2:(757,181),3:(923,171),4:(765,221),5:(916,216),
  6:(826,240),7:(830,505),8:(839,207),9:(782,280),10:(871,281),
  12:(1029,533),14:(1020,165),15:(727,55),16:(659,60),
  19:(750,398),20:(748,331),21:(349,608),22:(339,146),
  23:(437,529),24:(433,223),25:(374,372),26:(372,232),27:(360,371),28:(357,229),
  29:(934,116),30:(1043,135),31:(274,90),32:(226,59),33:(828,408),36:(746,311),
  37:(482,218),38:(606,419),39:(604,266)},
 {0:(650,540),1:(814,564),2:(639,200),3:(803,184),4:(644,242),5:(799,234),
  6:(721,257),7:(726,536),8:(718,221),9:(676,299),10:(765,297),
  11:(568,531),12:(921,577),13:(562,207),14:(905,171),15:(389,101),16:(341,110),
  19:(633,418),20:(630,351),22:(181,186),23:(330,528),24:(330,247),
  25:(235,381),26:(236,258),27:(212,384),28:(212,256),29:(721,136),30:(870,140),
  31:(90,147),32:(24,133),33:(722,427),36:(606,330)}
]

def solve(initial,scale,err):
    v=np.array(initial,dtype=float)
    def e(u):
        return np.r_[err(u)/9.7,(u-initial)/scale]
    for _ in range(40):
        r=e(v)
        j=np.column_stack([(e(v+vec*1.e-5)-r)*1.e5 for vec in np.eye(len(v))])
        w=(1+r*r)**(-.25)
        step=np.linalg.lstsq(j*w[:,None],-r*w,rcond=None)[0]
        q=min([v+step*d for d in (1,.5,.2,.1,0)],key=lambda p:np.sqrt(1+e(p)**2).sum())
        if np.max(np.abs(v-q))<1e-6:break
        v=q
    return v

def residual(params,cam,j):
    d=views[j]
    return (project(cam,model(params)[list(d)],1080,608)-np.array(list(d.values()))).ravel()
def optimize():
    def err(v):
        return np.r_[residual(v,v[12:19],0),residual(v,v[19:26],1)]
    v=solve(original+priors[0]+priors[1],bounds+2*spread,err)
    return v[:12]
def report(params,verbose=False):
    print("geometry", np.round(params,4).tolist())
    for i,sec in enumerate([878.22,880.58,879.03]):
        e=lambda c:residual(params,c,i)
        cam=solve(priors[i],spread,e)
        r=e(cam).reshape(-1,2)
        d=np.linalg.norm(r,axis=1)
        print(sec,cam.round(4).tolist(),len(d),np.round([np.median(d),d.max()],2).tolist())
        if verbose:print([(k,*q) for k,q in zip(views[i],r.round().astype(int).tolist()) if np.linalg.norm(q)>10])
# As built. The service door face cannot move into the existing pier.
# Keep the surveyed partition and the inset leaf within the jamb.
fitted=[48.442,0.506,1.592,1.355,2.349,2.058,1.95,0.297,47.465,49.5,3.738,51.111]

if __name__=="__main__":
    print("Unconstrained estimate using 878.22 and 880.58")
    print(optimize().round(4).tolist())
    print("Prior with the camera refitted; median and maximum pixels")
    report(original)
    print("Implemented, including the check view")
    report(fitted)
