"""Reprojection check for the two side bays by the Honkan entrance.
Coordinates in metres, local axes as in campus3dHonkanFoyerPlan.js.
Heights from the lower floor at 34.30 m. No images needed. NumPy only.
"""
import numpy as np

# Near / far: relative to the phone end of the case as one looks east.
east_prior=np.array([1.72,2.61,1.01,1.65,.63,2.53,1.32,1.27,1.82,3.65,.81,6.67,.89,.69,3.22,1.34])
east_spread=np.array([.24,.30,.15,.20,.38,.17,.22,.092,.18,.22,.115,.31,.10,.08,.27,.26])
def east(v):
    y,w,z,H,u,h,t,q,b,a,r,x,dx,top,s,sill=v
    g=dict(
        tl=[8.33,y+w,z+H],tr=[8.33,y,z+H],bl=[8.33,y+w,z],br=[8.33,y,z],
        lamp=[8.34,u,h],tel=[7.98,t,q],tf=[7.98,t,.30],
        lf=[8.126,a,0],lt=[8.126,a,r],rf=[8.126,b,.30],rt=[8.126,b,r+.30],
        cl=[x-dx*.5,5.06,top],cr=[x+dx*.5,5.06,top],
        fl=[x-dx*.5,5.06,0],fr=[x+dx*.5,5.06,0],
        wl=[6.32,5.44,sill],wm=[7.07,5.44,sill],wr=[7.82,5.44,sill],
        a=[8.45,5.48,0],c=[8.45,5.48,s],o=[8.45,-.775,.30],
        p=[4.82,-.8,.30],n=[4.82,0,.30],i=[5.77,-.8,.30],k=[5.77,0,.30],
        lamp2=[4.81,-.37,4.86],j=[4.433,5.46,0],
        riser=[6.54,2.51,.30],foot=[6.54,2.925,.0],
        low=[8.26,2.925,0],high=[8.26,2.51,.30],
        ramp=[6.30,.59,.64],wall=[4.78,-2.80,.30])
    return g

# Centroids at the lower edge of the three windows. Door and step
# corners, screen housing, posts, phone shelf and box match across views.
east_views=[
("1380-66.967",960,540,[1.19,3.27,1.73,114,94,64,5],
 dict(tl=[264,276],tr=[409,260],br=[419,347],bl=[273,368],lamp=[475,255],
      tel=[433,347],tf=[434,385],lf=[305,423],lt=[300,373],rt=[405,344],rf=[409,390],
      fl=[171,485],fr=[213,457],cl=[168,414],cr=[210,401],a=[226,434],c=[224,263],
      n=[556,409],p=[626,399],lamp2=[532,27],ramp=[465,375])),
("1380-112.860",960,540,[3.29,4.75,1.57,111,92,64,0],
 dict(tl=[216,135],tr=[388,148],bl=[225,247],br=[390,244],lamp=[454,157],
      tel=[406,245],tf=[405,280],lf=[264,306],lt=[263,258],rf=[381,281],rt=[379,235],
      wall=[687,281],ramp=[475,271],foot=[339,331],riser=[348,317])),
("1380-114.260",960,540,[4.01,4.83,1.62,108,85,65,0],
 dict(tl=[140,101],tr=[378,130],bl=[155,257],br=[381,249],lamp=[458,141],
      tel=[403,251],tf=[402,296],lf=[217,340],lt=[213,270],rf=[372,299],rt=[370,242],
      o=[501,274],low=[286,326],high=[309,302],foot=[332,381],riser=[338,341],ramp=[514,290])),
("1380-116.700",960,540,[5.43,4.23,1.56,98,82,63,0],
 dict(bl=[458,217],br=[780,225],tel=[850,232],tf=[845,321],lf=[518,341],lt=[520,242],
      rf=[758,316],rt=[782,209],a=[364,323],low=[601,336],high=[645,301])),
("1381-886.390",1232,694,[6.49,-1.65,1.88,16,81,64,-2],
 dict(tl=[605,124],tr=[685,66],bl=[603,275],br=[670,310],
      tel=[646,323],tf=[637,422],lf=[582,364],lt=[583,294],rf=[618,389],rt=[625,292],
      fl=[398,345],fr=[470,344],cl=[395,282],cr=[470,282],
      wl=[420,195],wm=[481,195],wr=[542,197],a=[578,336],c=[579,107],o=[831,567],
      j=[264,345])),
("1381-887.870",1232,694,[6.33,.10,1.87,20,84,64,-2],
 dict(tl=[683,146],tr=[889,16],bl=[675,343],br=[840,428],
      tel=[808,465],tf=[813,652],lf=[650,464],lt=[654,368],rf=[741,549],rt=[757,390],
      fl=[405,432],fr=[501,431],cl=[403,355],cr=[501,352],
      wl=[448,238],wm=[522,240],wr=[594,243],a=[653,415],c=[654,126],
      j=[245,437]))]

# Western reception bay. Looking west, left is the lamp (south) side.
west_prior=np.array([1.24,3.17,1.05,1.77,.27,2.65,.84,1.4,.22,1.98,.85,-7.75,.9,.75,3.09,1.79])
west_spread=np.array([.21,.26,.09,.13,.30,.13,.21,.15,.19,.27,.09,.36,.1,.10,.14,.20])
def west(v):
    y,w,z,H,u,h,t,q,b,a,r,x,dx,top,s,sill=v
    return dict(
        tl=[-8.42,y,z+H],tr=[-8.42,y+w,z+H],bl=[-8.42,y,z],br=[-8.42,y+w,z],
        lamp=[-8.34,u,h],aed=[-8.21,t,q],end=[-8.20,y-.11,z],
        lf=[-8.13,a,0],lt=[-8.13,a,r],rt=[-8.13,b,r+.30],
        cl=[x-dx*.5,5.06,top],cr=[x+dx*.5,5.06,top],side=[x+dx*.5,5.43,top],
        fl=[x-dx*.5,5.06,0],fr=[x+dx*.5,5.06,0],foot=[x+dx*.5,5.43,0],
        wl=[-7.82,5.44,sill],wm=[-7.07,5.44,sill],wr=[-6.32,5.44,sill],
        a=[-8.45,5.48,0],c=[-8.45,5.48,s],o=[-8.45,-.775,.30],
        p=[-4.82,-.8,.30],n=[-4.82,0,.30],i=[-5.77,-.8,.30],k=[-5.77,0,.30],
        lamp2=[-4.81,-.37,4.86],j=[-4.433,5.46,0],d=[-2.599,5.46,0],
        post=[-2.96,-1.12,.30],cap=[-2.96,-1.12,1.114],
        pane=[-4.78,-2.8,.30],pane2=[-4.78,-2.8,3.08],
        stair=[-8.48,1.516,0],step=[-8.48,.71,.3],low=[-8.48,1.516,0])
west_views=[
("1380-88.642",960,540,[3.14,-1.42,1.85,311,88,67,1],
 dict(tl=[206,149],tr=[319,157],bl=[211,224],br=[321,221],aed=[194,203],end=[207,226],
      lt=[230,234],lf=[232,265],cr=[351,232],fr=[351,258],foot=[365,259],
      wr=[381,190],c=[352,141],p=[101,291],n=[175,286],j=[428,274],d=[486,282],
      cap=[63,261],post=[78,328])),
("1380-90.955",960,540,[-.44,-.78,1.91,275,92,66,0],
 dict(tl=[644,256],tr=[788,250],bl=[651,342],br=[797,339],aed=[634,319],end=[644,344],
      lamp=[590,266],lt=[671,353],lf=[674,394],cl=[826,354],cr=[857,355],side=[885,355],
      fl=[827,390],fr=[859,400],foot=[889,400],wl=[864,286],wm=[899,286],wr=[932,286],
      p=[527,424],n=[596,427],lamp2=[538,83],pane=[394,402],pane2=[388,211],
      cap=[466,400],post=[470,487])),
("1380-91.598",960,540,[-1.27,-.84,1.89,268,89,64,0],
 dict(tl=[703,243],tr=[887,227],bl=[712,339],br=[901,334],aed=[692,312],end=[704,341],
      lamp=[640,255],lt=[738,352],lf=[741,400],p=[566,445],n=[651,448],lamp2=[581,38],
      pane=[397,416],pane2=[398,197],cap=[484,422],post=[489,531])),
("1380-99.760",960,540,[-7.61,-1.87,1.86,10,78,65,0],
 dict(tl=[443,114],tr=[501,163],bl=[451,356],br=[507,299],aed=[458,292],end=[467,364],
      lt=[504,369],lf=[509,476],rt=[414,460],cl=[516,313],cr=[578,312],
      fl=[516,362],fr=[579,364],wl=[556,232],wm=[610,228],wr=[666,224],
      j=[827,360])),
("1380-101.88",960,540,[-6.43,1.21,1.67,43,87,63,1],
 dict(cr=[146,425],fr=[139,520],wl=[129,306],wm=[218,305],wr=[293,309],
      j=[438,451],d=[540,431])),
("1381-889.45",960,540,[6.18,1.87,1.67,301,80,65,-4],
 dict(tl=[177,108],tr=[283,108],bl=[191,172],br=[291,167],aed=[174,156],end=[187,176],
      lamp=[123,111],lt=[206,180],lf=[212,209],cr=[315,174],fr=[319,198],foot=[334,197],
      p=[69,228],n=[130,225],j=[362,210],step=[167,202],low=[184,214]))]

def project(cam,pts,W,H):
    x,y,z,yaw,pitch,fov,roll=cam
    a,e,b,r=np.deg2rad([yaw-7.704,pitch-90,fov*.5,roll])
    dx,dy,dz=(pts-[x,y,z]).T
    d=dx*np.sin(a)+dy*np.cos(a)
    scale=H*.5/np.tan(b)/np.maximum(.1,d*np.cos(e)+dz*np.sin(e))
    u=dx*np.cos(a)-dy*np.sin(a)
    v=dz*np.cos(e)-d*np.sin(e)
    return np.column_stack((W*.5+scale*(u*np.cos(r)-v*np.sin(r)),
                            H*.5-scale*(v*np.cos(r)+u*np.sin(r))))
def solve(cuts,geometry,prior,spread,fixed=None,debug=False):
    n=0 if fixed is not None else len(prior)
    init=np.r_[prior[:n],np.ravel([c[3] for c in cuts])]
    sd=np.r_[spread[:n],np.tile([1.,1.2,.127,16,10,5,4.7],len(cuts))]
    def residual(p,report=False):
        v=geometry(fixed if not n else p[:n])
        out=[(p-init)/sd]
        for (key,W,H,_,frame),cam in zip(cuts,p[n:].reshape(-1,7)):
            pts=np.array([v[k] for k in frame])
            delta=project(cam,pts,W,H)-np.array(list(frame.values()))
            out.append((delta/(W*.009)).ravel())
            if report:
                pct=100*np.linalg.norm(delta,axis=1)/W
                print(key,len(frame),np.round(cam,3),round(np.median(pct),3),round(max(pct),3))
                if debug:
                    print(' '.join(k+str(tuple(map(int,t))) for k,t in zip(frame,np.rint(delta)) if np.linalg.norm(t)>W*.015))
        return np.concatenate(out)
    p=init.copy()
    for _ in range(32):
        e=residual(p)
        w=(1+e**2)**(-.25)
        j=np.column_stack([(residual(p+d*1e-5)-e)*1e5 for d in np.eye(len(p))])
        step=np.linalg.lstsq(j*w[:,None],-e*w,rcond=1e-7)[0]
        new=min((p+step*t for t in (1,.5,.25,.125,0)),key=lambda x:np.sqrt(1+residual(x)**2).sum())
        if np.max(abs(p-new))<1e-5:break
        p=new
    if n:print("dimensions",np.round(p[:n],3))
    residual(p,True)
    return p
# y near, width, bottom, height of case. Lamp y, z and phone shelf y, z.
# Rail south and north, nominal height, cabinet x, width, height, soffit
# and effective sill on the room side. Sill of the outside sash is unchanged.
east_used=[1.58,2.69,1.04,1.71,.24,2.67,1.26,1.03,1.83,3.74,.86,6.53,.90,.75,3.09,1.79]
# y near, width, bottom and height of reception window. Lamp y,z and
# AED centre y,z. Last eight parameters are as on the east side.
west_used=[1.61,2.80,1.04,1.76,.425,2.66,1.25,1.55,.17,1.973,.82,-7.99,.9,.75,3.09,1.79]

if __name__=="__main__":
    for chamber,value in [
        ((east_views,east,east_prior,east_spread),east_used),
        ((west_views,west,west_prior,west_spread),west_used),
    ]:
        print("free fit (m)")
        solve(*chamber)
        print("adopted dimensions (m), poses and median/max error (% of width)")
        solve(*chamber,fixed=value)
