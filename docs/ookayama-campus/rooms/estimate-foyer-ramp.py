"""Main building, slope and two short stair flights.
Fit the two curbs as solids observed in several IMG_1380.MOV views.
Handpicked image points in pixels, fit in metres from the lower floor.
This script needs numpy, not the videos. See foyer-observations.md.
"""
from pathlib import Path
from runpy import run_path
import numpy as np
side=run_path(str(Path(__file__).with_name('estimate-foyer-sides.py')))
project=side['project']
known=side['east'](side['east_used'])
known.update(
    post=[2.96,-1.12,.30], cap=[2.96,-1.12,1.113], mid=[.987,-1.12,1.113],
    sign=[2.27,-2.01,1.71], near=[1.56,-2.10,2.62], light=[1.754,-4.969,5.12],
    far=[-1.56,-2.10,2.62], dial=[0,-5.15,4.378], l=[-1.754,-4.969,5.12],
    se=[4.315,5.30,.02], end=[4.384,4.511,.02], shut=[4.315,5.30,2.99],
    tag=[4.345,4.934,1.55], mat1=[4.02,3.14,.02], mat2=[2.72,3.14,.02])
def geometry(p):
    x,e,y,depth,h,n,k,t,w,b,d=p
    return dict(known,
        # South curb: two short edges, cap, and connection to both risers
        sw=[x,y,0],sl=[x,y,.15],su=[x,y-depth,.30],
        st=[x,y,h],sh=[x,y-depth,h],sb=[x,y-depth,.15],
        ramp=[e,y,h],rise=[e,y,.30],tail=[e,y-depth,h],
        # North curb, upper edge about level with the east landing
        nw=[n,t,0],nf=[n,t-w,0],nt=[n,t,b],nc=[n,t-w,b],
        ne=[k,t,d],ni=[k,t-w,d])
def extend(i,points):
    return dict({k:v for k,v in side['east_views'][i][-1].items() if k not in ('riser','foot')},**points)
cuts=[
  # 960 x 540
  (109.49,960,[-3.24,3.825,1.60,132,98,65,1],
   dict(tl=[216,282],tr=[330,283],bl=[217,354],br=[329,345],lamp=[377,285],
     lt=[240,358],rt=[325,343],end=[200,427],tag=[171,337],mat1=[277,423],mat2=[279,440],
     lamp2=[437,174],light=[690,154],dial=[797,153],cap=[507,344],post=[508,384],
     near=[640,245],sign=[560,309],st=[432,383],sh=[452,381],sw=[433,431],
     ramp=[370,363],rise=[370,384],nw=[296,452],nf=[314,449],nt=[295,424],nc=[312,422])),
  (111.24,960,[-1.12,3.88,1.58,128,78,66,-1],
   dict(tl=[211,141],tr=[353,147],bl=[222,230],br=[357,221],lamp=[411,154],
     lt=[253,241],rt=[348,220],lf=[257,278],rf=[349,255],tel=[374,227],
     se=[114,337],end=[202,324],shut=[65,49],tag=[145,197],
     mat1=[303,321],mat2=[304,350],k=[457,257],p=[523,267],
     cap=[600,229],post=[598,279],mid=[738,236],sign=[687,178],near=[747,104],
     st=[522,280],sh=[548,277],sw=[523,348],sb=[548,331],sl=[523,335],su=[548,319],
     ramp=[410,247],rise=[410,270],nw=[330,371],nf=[354,367],nt=[329,333],nc=[352,331])),
  (112.86,960,[.654,3.895,1.593,127.72,81.89,68.32,-.16],
   extend(1,dict(end=[205,393],tag=[114,193],mat1=[359,387],mat2=[388,461],
     k=[531,290],p=[621,299],cap=[763,228],post=[751,322],sign=[926,179],
     st=[781,346],sh=[811,341],sw=[775,461],sb=[804,431],sl=[775,441],su=[806,409],
     ramp=[473,272],rise=[473,299],nw=[471,531],nf=[510,516],nt=[469,459],nc=[509,447],
     ne=[346,303],ni=[366,312]))),
  (114.26,960,[2.292,3.755,1.682,131.19,81.2,66.05,-.87],
   extend(2,dict(k=[585,301],p=[703,311],ramp=[515,289],rise=[515,328],
      ne=[338,342],ni=[362,350]))),
  (66.967,960,[-.33,1.329,1.726,104.99,94.10,64.13,8.16],
   extend(0,dict(end=[146,535],tag=[80,365],st=[570,507],sh=[639,493],tail=[482,375],
      ramp=[462,379],rise=[465,411],cap=[747,333],post=[765,425]))),
  (86.73,960,[3.605,-2.857,1.991,3.045,79.081,58.844,-1.51],
   dict(st=[331,305],sh=[312,312],su=[313,351],nt=[410,295],nc=[400,301])),
  (62.65,1280,[-.45,4.90,1.602,175.99,96.15,63.45,.64],
   dict(lamp2=[289,127],light=[630,244],l=[831,230],dial=[728,279],near=[594,351],
     far=[881,344],cap=[441,474],sign=[541,412],mid=[617,476],st=[463,550],sh=[480,542],
     sw=[461,651],sl=[462,631],su=[481,599],sb=[481,615])),
  # 1412 x 794. The camera poses are constrained by the door fit.
  (61.50,1412,[.0482,6.7147,1.4265,181.8546,96.6633,62.267,-.8547],
   dict(light=[681,277],l=[875,274],dial=[776,314],near=[656,386],far=[912,386],sign=[603,443],
     cap=[511,498],mid=[677,501],st=[568,552],sh=[560,551],sw=[558,645],sl=[558,623],su=[559,599])),
]
def lm(e,x,rounds=40):
 for it in range(rounds):
    r=e(x);w=(1+(r/1.8)**2)**(-.25)
    j=np.column_stack([(e(x+d*1e-5)-r)*1e5 for d in np.eye(len(x))])
    dx=np.linalg.lstsq(j*w[:,None],-r*w,rcond=1.e-8)[0]
    y=min((x+dx*t for t in (1,.5,.25,.125,.0625,0)),key=lambda a:np.sqrt(1+(e(a)/1.8)**2).sum())
    if max(abs(x-y))<1e-5:break
    x=y
 return x


prior=np.array([1.76,6.26,1.1,.24,.60,1.96,6.33,2.73,.19,.31,.43])
spread=np.array([.24,.25,.33,.087,.077,.3,.2,.32,.055,.088,.094])
poses=np.array([v[2] for v in cuts])
pose_sd=np.array([[.53,.57,.11,5.7,4.3,3.5,2.7]]*(len(cuts)-3)+[[.097,.12,.066,1.2,1.0,1.1,.8],[.18,.21,.114,2.,2.,2.,1.4],[.057,.11,.069,1.5,1.3,1.9,.85]])
def err(v,fixed=None,report=False):
    params=v[:11] if fixed is None else fixed
    cams=(v[11:] if fixed is None else v).reshape(-1,7)
    world=geometry(params)
    equations=[(params-prior)/spread, np.array([(params[1]-6.08)/.204,(params[6]-6.27)/.215,(params[7]-2.855)/.17]),((cams-poses)/pose_sd).ravel()]
    for (time,w,cam,obs),c in zip(cuts,cams):
        ref=np.array(list(obs.values()))
        sim=project(c,np.array([world[p] for p in obs]),w,round(w*9/16))
        e=sim-ref
        scale=np.array([.0048 if p not in known else .008 for p in obs])*w
        equations.append((e/scale[:,None]).ravel())
        if report:
           d=np.linalg.norm(e,axis=1)
           print(time,np.round(c,3),'median/max',np.round([np.median(d),max(d)],2))

    return np.concatenate(equations)
fit=lm(err,np.r_[prior,poses.ravel()],28)
print('result',fit[:11].round(4))
err(fit,report=True)

# Respect the surveyed wall of the side bay, the fixed landing and the
# second set of steps. The short curb's eastern end is uncertain and
# partly occluded on approach. To keep the low curb touching that stair
# use its nosing line, independently checked in estimate-foyer-sides.
adopt=np.array([1.665,5.90,1.077,.317,.707,2.02,6.559,2.919,.209,.358,.39])
print('used dimensions (m)',adopt)
chosen=lm(lambda q:err(q,adopt),fit[11:])
err(chosen,adopt,True)
