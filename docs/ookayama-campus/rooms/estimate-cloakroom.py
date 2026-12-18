"""Cloakroom, auditorium manual p.31, k70-120.jpeg and k70-121.jpeg.
Both JPEGs are read by eye. The fitting uses no photo textures.
Local s,t axes match lobbyFrame. Height is relative to 34.35 m.
The counter opening constrains scale. Many other dimensions covary.
The narrowest controls are only several pixels in the first photograph.
"""
import numpy as np
def project(cam,points,w,h):
    s,t,z,a,e,f,r=cam
    yaw,pitch,fov,roll=np.deg2rad([a-7.704,e-90.,f/2,r])
    x,y,z0=(points[:,:3]-[s,t,z]).T
    ahead=x*np.sin(yaw)+y*np.cos(yaw)
    k=h*.5/np.tan(fov)/(ahead*np.cos(pitch)+z0*np.sin(pitch))
    u=k*(x*np.cos(yaw)-y*np.sin(yaw))
    v=k*(ahead*np.sin(pitch)-z0*np.cos(pitch))
    return np.column_stack((w/2+u*np.cos(roll)+v*np.sin(roll),h/2+v*np.cos(roll)-u*np.sin(roll)))


prior=np.array([[4.7347,128.2702,1.694,32.58,82.88,46.98,0],[5.9294,130.9405,1.801,99.63,89.55,38.6,0]])
sizes=[(670,503),(665,498)]
# camera, original size; origin z=34.35
# Four corners clockwise starting at the upper left as seen from the counter.
observed=[
 {"frame":[[10,35],[620,61]],"rail":[[23,52],[570,68]],"ledge":[[50,430],[600,326]],"back":[[48,387],[526,309]],
  "counter":[[289,359],[351,347],[385,355],[321,372]],"dial":[[517,304]],
  "shelf":[[183,61],[185,136],[189,208],[192,273],[326,67],[329,132],[331,197],[334,259]],
  "box":[[403,144],[441,142],[440,245],[403,237]],
  "middle":[[442,126],[492,123],[493,254],[442,245]],"rear":[[509,252]],
  "light":[[449,136],[483,135],[482,166],[449,166]],
  "middleBlack":[[449,175],[483,176],[483,208],[448,205]],
  "bottom":[[496,202],[556,208]],"display":[[513,97],[541,95],[541,128],[513,130]],
  "red":[[546,107]],"lock":[[502,142]],"foil":[[502,133]]},
 {"right":[[170,50],[464,25],[143,470]],"rearRight":[[478,47]],
  "display":[[238,111],[367,104],[362,219],[232,219]],"red":[[383,142]],"lock":[[185,258]],"foil":[[187,229]],
  "lightEdge":[[97,232],[91,340]],"blackEdge":[[91,375],[85,477]],
  "top":[[138,197]],"badge":[[261,455],[304,460],[303,474],[260,469]]}
]
old=np.array([
 5.463,6.564,132.746,.983,.492,6.53,130.422,1.027,
 6.99,131.747,132.274,1.196,1.847,
 6.95,131.126,131.73,1.154,1.895,
 7.028,130.632,131.115,1.434,2.16,
 130.881,1.9055,.218,.179,130.728,1.906,131.072,1.699,1.772,
 131.431,.398,1.647,1.825,1.422,1.594,
 130.88,1.451,.113,.019,
])
bounds=np.array([.10,.14,.033,.145,.06,.13,.085,.038]+[.045,.071,.071,.09,.073]*3+
 [.042,.06,.024,.024,.045,.045,.049,.067,.069]+[.028,.048,.047,.065,.06,.056]+[.033,.065,.038,.009])
def model(d):
    sx,SX,st,sz,pitch,X,Y,Z=d[:8]
    points={
     "frame":[[4.631,130.137,2.14],[6.951,130.137,2.14]],
     "rail":[[4.665,130.166,2.092],[6.856,130.324,2.092]],
     "ledge":[[4.641,130.12,.94],[6.971,130.12,.94]],
     "back":[[4.648,130.57,.94],[6.895,130.554,.94]],
     "counter":[[5.542,130.398,.948],[5.836,130.463,.948],[5.885,130.256,.948],[5.591,130.191,.948]],
     "dial":[[X,Y,Z]],
     "shelf":[[s,st,sz+pitch*j]for s in [sx,SX]for j in range(3,-1,-1)],
    }
    if d is old:
        points.update(frame=[[4.592,130.137,2.14],[6.942,130.137,2.14]],
                      rail=[[4.665,130.166,2.092],[6.895,130.547,2.092]],
                      back=[[4.648,130.57,.94],[6.895,130.555,.94]],
                      counter=[[5.642,130.414,.95],[5.98,130.414,.95],[5.977,130.235,.95],[5.64,130.234,.95]])
    def front(x,t,T,z,h):return [[x,T,h],[x,t,h],[x,t,z],[x,T,z]]
    for i,label in enumerate(["box","middle","right"]):
        x,t,T,z,h=d[8+5*i:13+5*i]
        points[label]=front(x,t,T,z,h)
        if i==1:points.update(top=[[x,t,h]],rear=[[7.124,t,z]])
        if i==2:
            points.update(bottom=[[x,T,z],[x,t,z]],rearRight=[[7.124,t,h]])
            points[label].pop(2)
    x=d[18]
    t,z,w,h,r,l,u,b,p=d[23:32]
    points.update(display=front(x-.011,t-w/2,t+w/2,z-h/2,z+h/2),
                  red=[[x-(.042 if d is old else .023),r,l]],lock=[[x-.015,u,b]],foil=[[x-.013,u,p]])
    c,w,a,A,b,B=d[32:38]
    for label,edge,y,Y in [("light","lightEdge",a,A),("middleBlack","blackEdge",b,B)]:
        q=front(d[13]-.011,c-w/2,c+w/2,y,Y)
        points.update({label:q,edge:q[1:3]})
    t,z,w,h=d[38:42]
    points.update(badge=front(x-.011,t-w/2,t+w/2,z,z+h))
    return points

def errors(d,cam,i,exclude=()):
    built=model(d)
    pts=[k for k in observed[i] if k not in exclude]
    xy=np.vstack([observed[i][k] for k in pts])
    modelXYZ=np.vstack([built[k] for k in pts])
    return project(cam,modelXYZ,*sizes[i])-xy

def solve(initial,scale,err):
    v=np.array(initial,dtype=float)
    def e(u):
        return np.r_[err(u)/2.85,(u-initial)/scale]
    for _ in range(40):
        r=e(v)
        j=np.column_stack([(e(v+vec*1.e-5)-r)*1.e5 for vec in np.eye(len(v))])
        w=(1+r*r)**(-.25)
        step=np.linalg.lstsq(j*w[:,None],-r*w,rcond=None)[0]
        q=min([v+step*d for d in (1,.5,.2,.1,0)],key=lambda p:np.sqrt(1+e(p)**2).sum())
        if np.max(np.abs(v-q))<1e-6:break
        v=q
    return v



spread=np.array([[.34,.36,.17,7,6,7,3],[.23,.32,.144,12,9,9,4]])
def fit(d=old,exclude=()):
    def err(v):
        return np.hstack([errors(v[:-14],v[-14:].reshape(2,7)[i],i,exclude).ravel() for i in range(2)])
    v=solve(np.r_[d,prior.ravel()],np.r_[bounds,spread.ravel()],err)
    return v[:-14],v[-14:].reshape(2,7)
def pose(d,exclude=()):
    return np.vstack([solve(prior[i],spread[i],lambda v:errors(d,v,i,exclude).ravel()) for i in range(2)])
def show(d,c,verbose=False):
    print("design",d.round(4).tolist())
    for i in range(2):
        e=errors(d,c[i],i)
        lens=np.linalg.norm(e,axis=1)
        print(i,c[i].round(4).tolist(),len(lens),"median and maximum",np.median(lens).round(2),lens.max().round(2))
        if verbose:
            offset=0
            for name,xy in observed[i].items():
                print(name,e[offset:offset+len(xy)].round(1).tolist())
                offset+=len(xy)
built=np.array([5.644,6.714,132.742,0.907,0.481,6.655,130.41,1.041,7.049,131.726,132.231,1.119,1.777,7.031,131.137,131.675,1.141,1.876,7.039,130.605,131.101,1.435,2.119,130.85,1.925,0.215,0.17,130.711,1.95,131.037,1.776,1.8225,131.393,0.375,1.636,1.815,1.411,1.579,130.853,1.465,0.071,0.02])
def intersect(cam,xy,k,plane,dim):
    s,t,h,a,e,f,r=cam
    az,tilt,v,roll=np.deg2rad([a-7.704,e-90.,f/2,r])
    x,y=np.array(xy,float).T
    w,H=sizes[k]
    u=(x-w*.5)*2*np.tan(v)/H
    w=(H*.5-y)*2*np.tan(v)/H
    l=u*np.cos(roll)+w*np.sin(roll)
    b=-u*np.sin(roll)+w*np.cos(roll)
    fore=np.cos(tilt)-b*np.sin(tilt)
    d=np.column_stack([l*np.cos(az)+fore*np.sin(az),-l*np.sin(az)+fore*np.cos(az),np.sin(tilt)+b*np.cos(tilt)])
    start=np.array([s,t,h])
    return start+d*((plane-start[dim])/d[:,dim])[:,None]

if __name__=="__main__":
    import sys
    print("earlier geometry and camera")
    show(old,prior)
    print("earlier geometry, refitted camera")
    show(old,pose(old))
    print("joint fit, with the fixed edge and ticket corrected")
    fitted,c=fit()
    show(fitted,c)
    print("model used in the comparison, refitted camera")
    cameras=pose(built)
    show(built,cameras,"--detail" in sys.argv)
    # Width between the four bent pipe axes. Read at heights just
    # above the central box, and just below the upper saddles.
    wire=[[55,198],[89,197],[115,198],[147,197],[86,49],[116,43],[147,41],[176,31],[16,193],[22,52]]
    print("conduit axes t,z (face plane s=7.079)")
    print(intersect(cameras[1],wire,1,7.079,0)[:,1:].round(3))
    # Hold the layout fixed. Refit the cameras without the small
    # controls, then test their image positions independently of pose.
    small=["red","lock","foil"]
    other=pose(built,small)
    for i in range(2):
        offsets=[]
        for k in small:
            p=np.asarray(model(built)[k])
            offsets.append(np.linalg.norm(project(other[i],p,*sizes[i])-observed[i][k]))
        print("without button, lock or sticker in pose fit",i,np.array(offsets).round(2))
