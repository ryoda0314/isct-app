"""Fit the 70th Anniversary Hall entrance from three IMG_0727.MOV cuts.
North (t) is to the right when looking into the building. Heights are
relative to the terrace, 34.30 m. 1080 x 608, no crops. NumPy only.
"""
import numpy as np

# Door group clockwise from bottom left, two lower middle mullions,
# transom (same order), intermediate rail, plaque, tactile band centre.
views = [
    (23.612, [(296,165),(294,66),(553,74),(551,173),(380,168),(466,170),
              (280,55),None,None,(701,67),None,None,(610,134),(485,177)]),
    (25.578, [(250,378),(251,279),(535,285),(533,385),(343,381),(438,383),
              (237,258),(243,127),(697,144),(693,278),(240,192),(695,212),(598,345),(457,389)]),
    (27.547, [(486,443),(492,330),(801,347),(799,470),(591,452),(694,460),
              (473,320),(485,177),(1017,182),(1012,347),(479,248),(1016,261),(883,427),(704,468)])]

def project(cam, pts):
    s,t,z,yaw,pitch,fov,roll=cam
    a,e,b,r=np.deg2rad([yaw-7.704,pitch-90,fov*.5,roll])
    dx,dy,dz=(np.asarray(pts)-[s,t,z]).T
    d=dx*np.sin(a)+dy*np.cos(a)
    scale=304./np.tan(b)/(d*np.cos(e)+dz*np.sin(e))
    u=dx*np.cos(a)-dy*np.sin(a)
    v=dz*np.cos(e)-d*np.sin(e)
    return np.column_stack((540+scale*(u*np.cos(r)-v*np.sin(r)),
                            304-scale*(v*np.cos(r)+u*np.sin(r))))

def landmarks(ds,dw,h,us,u,w,z,Z,H,p,q):
    l=ds;r=l+dw
    return [(7.5,l,.05),(7.5,l,h),(7.5,r,h),(7.5,r,.05),(7.5,l+dw/3,.05),(7.5,l+2*dw/3,.05),
            (us,u,z),(us,u,Z),(us,u+w,Z),(us,u+w,z),(us,u,H),(us,u+w,H),
            (7.61,p,q),(7.84,128.1,.024)]

# Width of the three sets of leaves, upper glazing and axis of the
# tactile band are constrained by existing geometry. Other dimensions
# have wider priors to estimate the shift between doors and upper glass.
c0=[[27.8,128.02,1.39,282.1,75.8,42,1.5],
    [25.5,128.02,1.39,284.1,91.4,42,1.9],
    [23.2,128.02,1.39,266.7,96,42,3.8]]
base=[124.36,6.38,2.47,9.00,123.00,10.5,2.85,5.45,4.35,132.29,1.28]
prior=[123.5,6.38,2.47,7.84,123.00,10.5,2.72,5.59,4.14,131.55,1.1]
width=[.53,.12,.12,.43,.21,.16,.18,.16,.22,.56,.2]
weight=np.array([5,4,4,5,5,5,3,3,3,3,4,4,4,4])[:,None]

def fit(fix=None):
    n=0 if fix is not None else len(prior)
    v0=np.r_[prior[:n],np.ravel(c0)]
    limit=np.r_[width[:n],np.tile([2.8,.48,.13,8,5,3,3],3)]
    def errors(v,report=False):
        marks=landmarks(*(v[:n] if n else fix))
        out=list((v-v0)/limit)
        cams=v[n:].reshape((-1,7))
        for (sec,points),cam in zip(views,cams):
            a=project(cam,marks)
            keep=np.array([p is not None for p in points])
            q=np.array([p for p in points if p])
            delta=a[keep]-q
            out.extend((delta/weight[keep]).flatten())
            if report:
                err=np.linalg.norm(delta,axis=1)/10.8
                print(sec,len(q),np.round(cam,4),round(np.median(err),3),round(max(err),3))
        for x,y in zip(cams,cams[1:]):
            out.extend([(x[0]-y[0]-2.5)/.85,(x[1]-y[1])/.44,(x[2]-y[2])/.092,(x[5]-y[5])/.51])
        return np.array(out)
    v=v0.copy()
    for _ in range(36):
        e=errors(v)
        w=(1+e**2)**(-.25)
        j=np.column_stack([(errors(v+d*1e-5)-e)*1e5 for d in np.eye(len(v))])
        step=np.linalg.lstsq(j*w[:,None],-e*w,rcond=1e-7)[0]
        new=min((v+step*t for t in (1,.5,.25,.125,0)),key=lambda x:np.sqrt(1+errors(x)**2).sum())
        if np.max(abs(v-new))<1e-5:break
        v=new
    if n:print("dimensions",np.round(v[:n],3))
    errors(v,True)
    return v

# Two withheld frames. Determine each camera with just the outside of
# the upper window ribbon, a horizontal rail and the tactile strip.
# The six door/plinth points do not participate in the camera fit.
final=[123.44,6.38,2.47,7.78,123.10,10.415,2.70,5.70,4.245,131.37,1.04]
others=[
    (26.250,[25.50,128.19,1.40,283.2,91.,41.4,-2.2],18,
     [[215,245],[223,101],[703,132],[695,273],[219,173],[699,207],[445,385]],
     [[228,368],[232,255],[528,272],[524,380],[329,372],[427,376]]),
    (28.060,[23.53,128.16,1.4,259,95.,41.4,-3.0],12,
     [[611,342],[621,194],[997,186],[991,357],[616,267],[996,270],[870,505]],
     [[628,470],[632,352],[975,368],[974,505],[742,481],[852,492]])]

def check_camera(at,cam,n,anchor,test):
    marks=np.array(landmarks(*final))
    obs=marks[[6,7,8,9,10,11,13]].copy()
    obs[[2,3,5],1]=final[4]+final[5]*n/18
    diff=[1.08,.32,.126,6.,5.,.76,2.]
    def residual(v):
        err=project(v,obs)-anchor
        return np.r_[err.flatten()/3.,(v-cam)/diff]
    v=np.array(cam,dtype=float)
    for _ in range(23):
        e=residual(v)
        j=np.column_stack([(residual(v+d*1e-5)-e)*1e5 for d in np.eye(len(v))])
        step=np.linalg.lstsq(j,-e,rcond=1e-7)[0]
        v+=step
        if np.max(abs(step))<1e-6:break
    print("held out",at,np.round(v,4))
    for params in (base,final):
        err=project(v,landmarks(*params)[:6])-test
        r=np.linalg.norm(err,axis=1)/10.8
        print("door median/max",round(np.median(r),3),round(max(r),3))
    return v

if __name__=="__main__":
    fit(base)
    fit()
    fit(final)
    for cut in others:
        check_camera(*cut)
