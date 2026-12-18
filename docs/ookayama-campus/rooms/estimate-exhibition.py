"""Reproject the south bays of the Honkan cross passage. Units in m
(s east, t north, h above the 34.60 m floor). Horizontal 1080 x 608
cuts from IMG_1380 and IMG_1381. Fit common objects using the fixed
column grid without applying images to those objects.
"""
from pathlib import Path
import numpy as np
import runpy
project=runpy.run_path(str(Path(__file__).with_name('estimate-stairs.py')))['project']

# South cornice, door/carved panelling, sconce axis, timber sign stand,
# glass exhibition cabinet. Depth of a narrow cove is inferred.
params=[2.404,2.314,.937,1.799,.908,2.751,1.47,
        40.11,2.475,1.12,1.802,36.17,2.53,1.54,.848,1.851,.901]
bounds=[.138,.102,.149,.157,.155,.134,.189,
        .444,.327,.186,.194,.561,.327,.218,.133,.179,.108]
def scene(v):
    H,h,y,w,d,c,Y,x,t,L,z,s,T,W,D,Z,k=v
    P={}
    for i,(left,right) in enumerate([(43.662,42.659),(40.148,39.132),(36.65,35.61),(33.12,32.093)]):
        r="abcd"[i]
        P[r]=[left,1.245,0]
        P[r+"r"]=[right,1.245,0]
        P[r+"h"]=[left,1.245,H]
        P[r+"rh"]=[right,1.245,H]
        P[r+"s"]=[(left+right)*.5,Y,c]
    for i,xx in enumerate([41.414,37.91,34.383]):
        r="efg"[i]
        u=d if i==1 else y
        P[r+"h"]=[xx+w*.5,u,h]
        P[r+"rh"]=[xx-w*.5,u,h]
        P[r]=[xx+w*.5,u,.014]
        P[r+"r"]=[xx-w*.5,u,.014]
        P[r+"m"]=[xx,u,1.055]
    P.update({
        'x':[46.381,.936,.011],'xr':[29.382,.936,.011],
        'ext':[46.036,1.031,.774],'exw':[29.691,1.031,.774],
        'y':[46.385,3.658,.007],'yr':[29.385,3.658,.007],
        'p':[x+L*.5,t,.114],'pr':[x-L*.5,t,.114],'ph':[x+L*.5,t,z],'prh':[x-L*.5,t,z],
        'v':[s+W*.5,T-D*.5,.018],'v0':[s+W*.5,T+D*.5,.018],'vr':[s-W*.5,T+D*.5,.018],
        'vk':[s+W*.5,T-D*.5,k],'vk0':[s+W*.5,T+D*.5,k],'vkr':[s-W*.5,T+D*.5,k],
        'vh':[s+W*.5,T-D*.5,Z],'vh0':[s+W*.5,T+D*.5,Z],'vhr':[s-W*.5,T+D*.5,Z],
        'west':[20.786,4.72,1.36],'j':[33.157,5.37,.014],'jr':[29.344,5.375,.014]
    })
    P.update({"table":[36.548,2.694,.731],
      "foot":[36.548,2.694,.023],"green":[35.3,1.981,.017],"greenn":[33.41,1.981,.017],
      "tactile":[30.066,4.383,.02],"pier":[32.05,5.417,.012],"covered":[29.448,5.33,.017]})
    return P

obs=[
 (1380,131.42,[45.01,5.972,1.507,213.,86,64,.1],
  dict(x=(315,418),ext=(336,346),y=(230,565),a=(530,400),ar=(606,393),ah=(524,222),
   arh=(605,219),eh=(622,223),erh=(737,223),e=(622,379),em=(676,306),
   bs=(814,196),brh=(833,224),fh=(835,224),frh=(927,224),f=(834,361),fm=(875,297),
   cs=(984,201),p=(716,402),pr=(811,389),ph=(714,250),prh=(810,250),
   v=(932,371),vh=(930,224))),
 (1380,132.57,[43.91,4.995,1.513,247,83,64,.1],
  dict(a=(165,491),ar=(312,451),ah=(146,194),arh=(305,209),eh=(326,214),erh=(472,228),
   e=(333,426),er=(463,394),em=(405,328),bs=(541,209),bh=(509,226),brh=(560,232),
   f=(561,367),fr=(625,351),fh=(559,235),frh=(621,238),fm=(588,306),cs=(660,223),
   xr=(743,322),exw=(742,295),yr=(856,325),west=(926,281),
   p=(458,445),pr=(551,415),ph=(451,257),prh=(547,260),
   v=(641,376),v0=(691,382),vr=(722,364),vk=(637,322),vk0=(691,325),vkr=(721,317),
   vh=(635,247),vh0=(689,247),vhr=(726,248))),
 (1380,133.46,[42.183,4.592,1.534,250,84,64,.1],
  dict(e=(29,529),eh=(14,191),erh=(285,223),em=(183,361),bh=(345,230),brh=(411,238),
   bs=(387,205),f=(417,400),fr=(493,375),fh=(414,244),frh=(489,250),fm=(450,329),cs=(529,235),
   xr=(606,334),exw=(606,310),yr=(706,338),west=(747,283),
   p=(242,547),pr=(397,469),ph=(232,262),prh=(391,271),
   v=(509,405),v0=(566,410),vr=(596,389),vk=(506,342),vk0=(565,346),vkr=(596,334),
   vh=(504,257),vh0=(565,261),vhr=(595,263))),
 (1380,135.41,[40.815,4.843,1.509,254.,84,63.5,.1],
  dict(bh=(134,215),brh=(304,235),br=(308,534),bs=(242,176),f=(308,504),fr=(461,441),
  fh=(307,245),frh=(458,265),fm=(398,379),cs=(521,242),exw=(629,341),xr=(631,369),yr=(750,371),
  west=(779,302),prh=(76,280),v=(469,514),v0=(561,529),vr=(614,471),
  vk=(461,410),vk0=(558,417),vkr=(613,387),vh=(456,266),vh0=(556,264),vhr=(611,279))),
]

# Additional time and angle for independent projection. These
# shots are not used in the common fit of the cabinet and screen.
checks=[
 (1380,136.19,[40.271,4.041,1.591,251.844,85,65,.1],
  dict(brh=(192,177),br=(209,564),bs=(65,79),f=(208,524),fh=(189,185),fm=(351,351),
  cs=(507,196),exw=(644,311),xr=(648,343),yr=(779,347),west=(802,279),
  v=(418,538),v0=(531,571),vr=(613,477),vk=(406,404),vk0=(530,424),vkr=(615,378),
  vh=(399,221),vh0=(523,205),vhr=(612,225),table=(619,396),foot=(625,471))),
 (1380,137.43,[38.616,3.896,1.517,256,83.6,65,.15],
   dict(vr=(409,599),vkr=(396,454),vhr=(389,178),table=(410,478),foot=(434,588),
   grh=(433,228),gr=(437,383),drh=(509,233),exw=(540,309),xr=(543,344),yr=(686,349),
   west=(707,278),green=(423,436),greenn=(498,389),tactile=(739,360))),

 (1381,875.15,[43.752,5.123,1.552,251,86,65,.5],
  dict(ar=(47,522),arh=(42,215),e=(81,486),eh=(70,226),erh=(274,245),em=(188,356),
   bh=(321,247),brh=(374,253),bs=(356,227),f=(381,393),fr=(447,370),fh=(378,258),
   frh=(445,264),fm=(411,328),cs=(481,250),exw=(558,315),xr=(560,336),yr=(646,337),
   p=(254,489),pr=(368,444),ph=(249,281),prh=(364,283),
   v=(462,395),v0=(510,398),vr=(537,381),vk=(457,341),vk0=(509,344),vkr=(536,335),
   vh=(456,271),vh0=(509,269),vhr=(536,272))),
 (1380,138.94,[36.943,3.572,1.576,248.94,88,64,.1],
  dict(c=(170,590),cr=(372,517),ch=(159,151),crh=(369,185),cs=(284,110),
   gh=(393,206),grh=(549,227),g=(395,457),gr=(545,422),d=(607,429),dr=(654,413),dh=(606,226),
   drh=(655,235),exw=(711,335),xr=(714,384),yr=(945,411),west=(1001,295)))]

fitted=[2.196,2.203,.841,1.84,.983,2.51,1.389,
        41.368,2.454,1.209,1.726,37.674,2.515,1.345,.824,1.937,.838]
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


spread=[1.021,.613,.097,11,6.4,4.125,3.09]
def error(p,cam,o):
    d=scene(p)
    return (project(cam,np.array([d[k] for k in o]),1080,608)-np.array(list(o.values()))).ravel()
def fit():
    start=np.r_[params,np.ravel([q[2] for q in obs])]
    def e(v):
        return np.concatenate([error(v[:17],v[17+7*i:24+7*i],q[3]) for i,q in enumerate(obs)])
    return solve(start,bounds+spread*len(obs),e)[:17]
def report(geo):
    print(np.round(geo,4).tolist())
    for i,(_,sec,init,o) in enumerate(obs+checks):
        e=lambda c:error(geo,c,o)
        v=solve(init,spread,e)
        q=e(v).reshape(-1,2)
        d=np.linalg.norm(q,axis=1)
        print(sec,v.round(4).tolist(),len(o),np.round([np.median(d),np.max(d)],2).tolist())
        print([(k,*r) for k,r in zip(o,q.round().astype(int).tolist()) if np.linalg.norm(r)>15])
if __name__=="__main__":
    print("Fit to four views",fit().round(4).tolist())
    print("Implemented geometry and median and max reprojection errors in pixels")
    report(fitted)
