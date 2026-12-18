"""Honkan south court, outer columns and the two stone wings.
Independent cuts from IMG_1381.MOV at 1080 x 608. Measurements in pixels.
Use the axes and reprojection of estimate-court.py. The unknowns in
each check are only that camera's position, bearing, pitch, FOV and roll.
"""
from pathlib import Path
import runpy
import numpy as np

lib=runpy.run_path(str(Path(__file__).with_name("estimate-court.py")))
model,built,project,solve,arc_distance=[lib[k] for k in
    ('model','built','project','solve','arc_distance')]

# The centreline of the outer wall, its northern end, the north and
# south spring stations, the gap heights, spring and top of the profile.
original=[8.961,-1.022,-1.481,1.354,-5.789,.45,.45,1.71,3.25]
retained=[8.961,-2.892,-5.789,1.322,-9.697,.45,.45,1.75,3.25]
def side_marks(d):
    m,c=model(d[:25])
    U,end1,start1,half1,start2,l1,l2,upper,T=d[25:]
    H,R,r,t,edge,L,P,w,depth,inset,end,outer,mouth,head,half,ring,rim,dx,dy,ramp,width,start,thick,wing,rise=d[:25]
    for s,k in [(1,'e'),(-1,'w')]:
        m[k+"curb"]=[[s*x,y,h] for x,y in [(11.55,-.784),(11.511,-.591),(7.867,-1.283)] for h in (H+.063,-.13)]
        m[k+"top"]=[[s*x,1.162,h] for x in (12.43,wing) for h in (5.8,5.645)]
        m[k+"endwall"]=[[s*x,2.702,h] for x in [15.845,12.374] for h in [5.125,-.13]]
        m[k+"niche"]=[[s*x,2.702,h] for x in [13.041,14.217] for h in [2.108,3.622]] + [[s*13.629,2.702,4.21]]
        m[k+"lip"]=[[s*x,2.482,h] for x in [12.951,14.309] for h in [2.13,1.975]]
    m['post']=[[-inset+a*w/2,P+b*depth/2,h] for a in [1,-1] for h in [L,0] for b in [-1,1]]
    m['cip']=[[-8.713,y,h] for y,h in [(-11.053,3.07),(-9.711,.45),(-9.711,1.75),(-8.43,.45),(-8.43,1.71),(-7.11,3.07),(-5.79,1.71),(-5.79,.45)]]
    m['beam']=[[-6.01,-8.79,h] for h in (0,3.25,L)] + [[-6.019,-1.024,L],[-8.727,-1.024,3.25]]
    m['red']=[[-4.46,-8.672,h] for h in (1.158,.962)]
    m['strip']=[[-7.53,-5.44,0]]
    m['valve']=[[wing-.16,1.764,H+.912]]
    m['cab']=[[-u,3.28,h] for u in [5.173,4.083] for h in (H,H+.831)]
    m['fan']=[[-5.652,3.145,H+.422]]
    m['tower']=[[U+dx,Y,h] for dx in [.15,-.15] for Y,h in [(end1,T),(end1,l1),(start1,l1),(start1,upper),(start1-half1,upper+half1),(start1-2*half1,upper),(start1-2*half1,l2),(start2,l2),(start2,upper),(start2-half1,upper+half1),(start2-2*half1,upper),(start2-2*half1,.025)]]
    m['hsteel']=[[6.849+a*.15,-4.989+b*.17,h] for a in [1,-1] for b in [-1,1] for h in (3.25,0)]
    m['site']=[[x,end1+.134,0] for x in [U+.385,9.96,11.487]]
    m['outerpost']=[[5.177+sx*.377,-4.125+sy*.198,h] for sy in [-1,1] for sx in [-1,1] for h in (L,0)]
    m["water"]=[[8.291,3.079,h] for h in [H+.317,H+.896]]
    return m,c

def err(d,cam,i,verbose=False):
    marks,circles=side_marks(d)
    tags=[];src=[];dst=[]
    for key,p in cuts[i][2].items():
        for j,q in enumerate(p):
            if q:
                src.append(marks[key][j]);dst.append(q)
                tags.append(key+str(j))
    xy=project(cam,np.asarray(src),1080,608)-np.asarray(dst)
    gaps=np.linalg.norm(xy,axis=1)
    if verbose:
        print(cuts[i][0],cam.round(4).tolist(),len(xy),'median,max',np.median(gaps).round(2),gaps.max().round(2))
        print(" ".join(k+str(e.round().astype(int).tolist()).replace(' ','') for k,p,e in zip(tags,gaps,xy) if p>21.))
    r=[];output=[]
    for key,p in cuts[i][3].items():
        a=arc_distance(cam,p,circles[key],key in ('arch','inner'))
        r.extend(a)
        if verbose:output.append(key+':'+str(np.median(a).round(1)))
    if verbose and r:print('rims:',len(r),np.median(np.abs(r)).round(1),np.max(np.abs(r)).round(1)," ".join(output))
    return np.r_[xy.ravel(),r]
def adjust(d):
    return np.vstack([solve(np.array(c),dev,lambda v:err(d,v,i)) for i,(_,c,*_) in enumerate(cuts)])
def report(d,c):
    print("dimensions",d.round(4).tolist())
    for i,w in enumerate(c):err(d,w,i,True)


east=[
 (115.47,[12.467,-7.8815,1.5234,344.8634,96.5244,58.0108,4.7617],{
    "eedge1":[[479,415],[467,295]],"eedge2":[[538,411],[515,282]],"eedge3":[[688,403],[668,251]],
    "ecrown0":[[413,247]],"ecrown1":[[582,204]],
    "ecurb":[[742,422],[752,512]],"etop":[[720,76],[721,91]],
    "tower":[[379,116],[396,500],[194,589],[193,273]],"site":[[459,531]],
    "hsteel":[None,[126,583],None,[133,580]],"water":[[549,384],[545,357]],
    "eendwall" :[[966,65],[1042,414],[728,131],[763,438]],
    "eniche":[[815,319],[805,228],[884,311],[871,211],[833,196]],"elip":[[812,318],[815,334],[891,312],[895,326]],

 },{}),
 
 (111.46,[10.6302,-12.2218,1.3874,355.5418,98.7091,61.7279,4.0741],{
  "tower":[[546,243],[556,430],[532,442],[521,338],[463,208],[424,310],[430,490],[333,532],[334,289]],
  "ecurb":[[706,398],[709,448]],"eedge2":[[572,400],[560,326]],"eedge3":[[677,395],[664,320]],"ecrown1":[[610,272]],
  "etop":[[699,199],[698,210]],"eendwall":[[839,200],[873,405],[699,221],[718,425]],
  "eniche":[[745,346],[742,294],[786,344],[781,290],[761,271]],"site":[[570,453]],
  "outerpost":[[258,266],[263,483]]
 },{}),
 (113.68,[10.3452,-9.9839,1.2532,361.0377,99.2997,57.8915,6.0583],{
   "eedge2":[[517,414],[505,336]],"eedge3":[[647,408],[631,300]],
   "ecrown1":[[552,248]],"ecurb":[[696,408],[709,473]],
   "etop":[[670,154],[670,164]],"eendwall":[[834,157],[898,405],[671,191],[705,437]],
   "eniche":[[738,336],[726,269],[785,330],[778,265],[745,247]],
   "elip":[[735,342],[735,350],[789,336],[790,344]],
   "tower":[[458,194],[484,469],[422,504],[411,313]],
   "hsteel":[[256,194],[267,573],[274,204],[289,558]],"site":[[501,498]]
 },{}),
 (109.51,[10.8128,-14.7838,1.1581,353.7163,92.44,65.4027,7.0894],{
   "tower":[[561,211],[578,355],[566,358],[559,274],[526,197],[506,262],[518,375],[490,390],[474,262],[355,92],[310,210],[328,463]],
   "ecurb":[[697,323],[700,359]],"eedge2":[[581,332],[578,266]],"eedge3":[[664,320],[650,246]],
   "ecrown1":[[604,222]],"etop":[[681,159],[682,167]],
   "eendwall":[[796,158],[818,322],[682,178],[698,338]],
   "eniche":[[724,280],[721,230],[756,274],[754,230],[740,217]],"site":[[584,370]]
 },{}),
 (117.15,[11.7081,-3.9619,1.4719,327.9784,97.8505,68.9084,6.6751],{
   "tower":[[282,17],[309,577]],"site":[[451,608]],
   "ecorner":[[407,432]],"eedge0":[[441,426],[421,306]],"eedge1":[[555,418],[531,279]],
   "eedge2":[[592,410],[573,261]],"eedge3":[[831,407],[779,211]],
   "ecrown0":[[475,226]],"ecrown1":[[684,134]],"ecurb":[[917,443],[951,588]],
   "water":[[645,372],[647,342]],"eouter":[[418,454],[423,466],[423,521]]
 },{})]
west=[(126.44,[.406,-5.278,1.477,295,89,64,4.5],{
    "post":[[517,8],[572,3],[580,524],[640,516]],"beam":[[316,458],[293,210],None,[744,179]],
    "red":[[241,380],[242,394]],"strip":[[490,424]],
    "cip":[None,[346,397],None,[404,389],[395,308],[462,236],[541,292],[545,374]],
    "wouter":[None,[745,345],[761,400]],
    "wcrown1":[[820,161]],"wcrown0":[[1019,44]],"wedge2":[[878,326],[857,224]],"wedge1":[[969,324],[938,197]],
    "wend0":[[834,342]],"wend1":[[812,355]],"wend2":[[795,368]],"wend3":[[779,382]],"wend4":[[759,398]]
 },{"step4":[[825,604],[839,538],[861,490],[894,464]],"step3":[[908,590],[866,521],[873,493],[925,448]]}),
 (135.62,[-6.82,-2.917,1.394,46.13,86.7,64,11.32],{
    "w0":[[650,367],[659,380]],"w1":[[665,390],[669,401]],"w2":[[679,411],[680,429]],"w3":[[700,431],[700,447]],"w4":[[725,456],[724,476]],
    "wedge0":[[469,397],[441,211]],"wedge1":[[150,491],[113,184]],"wcrown0":[[247,60]],
    "wcorner":[[532,375]],"ecorner":[[722,315]],"eedge0":[[739,311],[722,228]],
    "ecrown0":[[732,177]],"ecrown1":[[780,191]],"eouter":[[835,299],[900,289],[908,313]],
    "ebridge":[[629,196],[839,178]],"ecentral":[[609,343],[590,243]],"einner":[[585,347]],
    "valve":[[696,281]],"centre":[[739,314],[738,322]],"fan":[[254,374]],"cab":[[218,423],[210,364]]
 },{"lip":[[681,328],[728,321],[773,313],[782,316],[718,328]],"base":[[681,343],[730,340],[779,330]],
     "step0":[[655,365],[746,351],[851,333],[921,315]],"step1":[[679,385],[812,373],[910,349],[969,320]],
     "step2":[[688,406],[802,395],[917,376],[1006,342]],"step3":[[702,425],[837,417],[977,385],[1054,352]],"step4":[[729,452],[849,443],[1002,408]]})
]

if __name__=="__main__":
    # The western controls at the fan and low white cabinet are the
    # original ones used to register the view. These fittings were
    # later moved to the west and east sides identified at 135.62 s.
    for cuts,name,wing,dev in [
        (east,"extra opening",original,[.865,.875,.23,16.,7.5,4.4,6.1]),
        (east,"terminal blade",retained,[.865,.875,.23,16.,7.5,4.4,6.1]),
        (west,"reverse",retained,[.552,.551,.243,10.,8.,7.17,6.1])]:
        print(name)
        dev=np.array(dev)
        d=np.r_[built,wing]
        report(d,adjust(d))
