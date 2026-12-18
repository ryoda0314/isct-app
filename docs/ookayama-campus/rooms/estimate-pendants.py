"""Main building carriage porch, dimensions in metres in foyerPoint coordinates.
NumPy only. The chat image (1108 x 1477, filename not provided) looks east.
All other observations are seconds in the author's IMG_1380.MOV at 960 x 540.
Manual image observations in pixels, measured from the upper left; lower
endpoints in the chat view can be hidden by the slope. Camera scales, trim
depth and aperture fitted jointly. Door axes and pitch from the survey.
The second set of seven frames does not determine the lamp dimensions.
"""
import numpy as np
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

def globalcam(cam):
    x,y,z=cam[:3]
    a,b=.99097643968,-.13403617422
    return np.r_[x*a-y*b+39.077238113,y*a+x*b+6.324150001,z+34.30,cam[3:]]
# key, initial camera, cap centre x/y, apparent width of shade / frame,
# lowest *image* row of cage, then edges of portals and top mounts.
# Order from east to west except for still photograph, which is reversed.
frames=[
('chat',[-47,14.2,-1.5,104,96.8,12.6,.1],
 [(679,551,125,74,622),(602,623,117,68,690),(533,690,109,65,753),
  (470,749,102,62,810),(414,801,94,57,859)],
 dict(wl=[293,1221],wr=[959,1242],wa=[629,434],wt=[48,70],eb=[571,1232])),
('48.500',[13.4,9.3,1.56,275,94,65,0],
 [(491,60,55,33,94),(524,142,35,21,162),(539,179,26,16,194),
  (548,202,21,13,213),(554,216,18,11,227)],
 dict(h1=[524,73],h2=[537,128],h3=[545,161],el=[284,434],er=[780,492],
      wl=[618,313],wr=[527,313],wa=[567,209],l2=[414,325],r2=[383,336],
      a2=[398,138],a1=[447,175],a0=[472,198])),
('49.500',[12.3,9.4,1.55,274,104,64,-2],
 [(446,123,58,34,157),(485,208,36,22,230),(503,247,27,16,263),
  (513,270,21,13,282),(520,284,18,11,295)],
 dict(h1=[482,143],h2=[499,196],ea=[507,19],wr=[494,384],wl=[580,384],wa=[535,278],
      r2=[334,427],l2=[360,417],a2=[349,209],a1=[401,248],a0=[434,268])),
('50.500',[11.7,9.7,1.55,268,103,64,4],
 [(481,100,68,40,139),(558,202,42,25,225),(591,245,30,18,262),
  (610,270,25,15,282),(623,285,20,12,296)],
 dict(h1=[546,129],h2=[580,189],wr=[602,392],wl=[704,385],wa=[648,275],
      r2=[416,459],l2=[450,446],a2=[419,223],a1=[483,256],a0=[522,278])),
('51.900',[9.4,10.4,1.56,251,113,64,7],
 [(462,105,84,50,152),(615,224,53,32,251),(680,273,39,23,293),
  (717,301,30,18,317),(744,319,27,16,332)],
 dict(h0=[445,1],h1=[591,144],h2=[657,213],wr=[748,465],wl=[892,438],wa=[790,305],
      a2=[464,278],t2=[478,367],a1=[555,308],a0=[617,320])),
('53.250',[7.74,10.76,1.56,241,108,64,2],
 [None,(592,124,67,40,159),(691,198,48,28,223),(742,236,38,23,255),(771,262,29,17,276)],
 dict(h1=[573,22],h2=[671,124],h3=[724,177],wa=[827,244],wr=[774,421],
      r2=[395,515],l2=[482,486],a2=[425,202],t2=[429,301],a1=[545,244],a0=[620,267])),
('54.100',[6.722,11.122,1.54,227.828,100.213,65.394,.229],
 [None,(581,34,81,48,82),(712,146,58,35,176),(776,198,46,27,221),(811,230,35,21,248)],
 dict(h2=[700,56],h3=[765,129],h4=[805,174],wa=[853,214],wr=[790,405],
      l2=[448,447],r2=[338,463],t2=[400,248],grip2=[399,378],l1=[585,419],r1=[533,431],
      t1=[554,274],l0=[658,406],r0=[636,408],t0=[638,292],a2=[394,146],a1=[547,193],a0=[631,226])),
('55.147',[5.652,11.142,1.512,215.256,98.24,62.965,-.089],
 [None,None,(827,60,90,53,102),(945,130,69,40,161)],
 dict(h3=[927,36],l2=[482,442],r2=[353,453],a2=[421,117],t2=[425,226],grip2=[429,369],
      l1=[662,416],r1=[590,427],a1=[610,163],t1=[618,246],l0=[773,406],r0=[735,409],
      a0=[728,198],t0=[742,267]))]
# Axis, height, overall width of shade and frame, drop, mounting point,
# side portal axis, width, crown and east / west pitch.

# Reverse sequence, not used in the dimension fit. Report apparent
# widths and lower limits using ONLY the centres and building as controls.
checks=[
("17.330",[-11.5,9.45,1.56,91,119,64,-2],
 [(552,256,69,42,295),(495,377,43,26,402),(469,432,31,19,453),
  (454,465,24,14,482),(443,488,21,12,501)],
 dict(h0=[536,166],h1=[491,301],h2=[467,373],a0=[661,366],a1=[587,422],
      a2=[549,457],ea=[418,479],wi=[485,134],j1=[319,342],j2=[341,408])),
("18.500",[-11.5,9.35,1.56,93,116,64,-3],
 [(531,292,71,42,331),(492,422,49,28,446),(475,483,33,20,504),(464,519,26,16,537)],
 dict(h0=[512,202],h1=[485,343],h2=[469,416],a0=[665,398],a1=[601,462],
      a2=[564,501],wi=[463,174],wa=[476,35],j1=[307,396],j2=[343,464])),
("19.400",[-10.7,9.11,1.56,95,114,64,1],
 [(521,189,78,46,230),(504,332,46,28,358),(496,393,32,19,412),
  (492,426,26,15,441),(490,448,20,12,461)],
 dict(h0=[507,94],h1=[496,258],a0=[686,305],a1=[622,374],a2=[591,412],ea=[474,443],
      wi=[480,44],j1=[316,313],j2=[366,382],j3=[393,418])),
("20.450",[-10.1,8.8,1.56,99,106,65,2],
 [(489,62,95,56,119),(510,252,51,30,279),(517,320,34,20,340),
  (521,354,26,16,370),(522,375,21,12,388)],
 dict(h1=[504,172],h2=[513,269],h3=[516,317],a0=[725,214],a1=[654,308],
      a2=[622,339],el=[455,513],er=[569,507],ea=[511,370],
      j1=[308,234],j2=[382,310],j3=[420,345],j4=[444,368])),
("22.400",[-7.33,8.85,1.56,50,153,64,3],
 [(425,176,112,67,229),(679,381,73,46,422),(804,485,56,35,518)],
 dict(h0=[425,120],h1=[623,296],h2=[737,398],h3=[811,464],
      j0=[164,358],j1=[459,473])),
("24.780",[-6.62,8.64,1.53,330,147,64,2],
 [(340,190,112,67,241)],
 dict(h0=[353,113],j0=[559,329],j1=[824,166])),
("29.320",[.5,8.6,1.56,103,89,65,-2],
 [None,None,None,None,(554,37,46,27,65)],
 dict(el=[444,290],er=[646,292],ea=[543,46],
      j4=[372,34],fl=[436,287],r4=[383,293]))]
frames+=checks

origin=np.array([8.64,4.1,.755,.458,.447,5.09,8.72,4.2,5.05,3.52])
sigmas=np.array([.31,.51,.17,.12,.12,.23,.3,.71,.31,.085])
theta=np.linspace(0,np.pi*2,32,endpoint=False)
ca,sa=np.cos(theta),np.sin(theta)
def prediction(p,cam,i):
    y,h,d,w,b,m,o,l,a,pitch=p
    edges=frames[i][3]
    W,H=(960,540) if i else (1108,1477)
    x=np.arange(2,-3,-1)*pitch*(1 if i in range(1,8) else -1)
    pts={'h'+str(j):[v,y,m] for j,v in enumerate(x)}
    for j,u in enumerate([-3.515,0,3.515]):
        for t,r,z in [('l',-.912,.02),('r',.912,.02),('t',0,2.99),('a',0,4.61),('grip',0,1.106)]:
            pts[t+str(j)]=[u+r,5.482,z]
    for side,s in [('e',1),('w',-1)]:
        X=s*(9.515 if s==(1 if i in range(1,8) else -1) else 8.38)
        pts[side+'a']=[X,o,a]
        pts[side+'l']=[X,o+l*.5,0]
        pts[side+'r']=[X,o-l*.5,0]
    pts["ea"][0]=8.38
    pts['eb']=pts['er']
    pts['wt']=[-9.53,12.64,6.70]
    if 1<=i<8:
        pts['el'],pts['er']=pts['er'],pts['el']
    else:
        pts['wi']=[-8.38,o,a]
        pts['fl']=[8.379,11.54,0]
        pts['r4']=[5.88,11.54,0]
        for j in range(5):pts['j'+str(j)]=[(j-2)*3.518,11.54,4.96]
    anchors=project(cam,np.array([pts[k] for k in edges]),W,H)
    circle=np.column_stack((ca,sa,sa*0.))
    # Shade plane, shoulder and four sections down to the pole.
    body=np.array([circle*d*.5]+[circle*w*.5*np.cos(f)+[0,0,-b+w*.5*(1-np.sin(f))] for f in (0,.4,.8,1.2,np.pi*.5)])
    pp=body[None]+np.stack((x,x*0+y,x*0+h),axis=1)[:,None,None,:]
    u=project(cam,pp.reshape(-1,3),W,H).reshape(*pp.shape[:3],2)
    face=u[:,0]
    obs=np.column_stack(((face.min(axis=1)+face.max(axis=1))*.5,np.ptp(face[:,:,0],axis=1),
              np.ptp(u[:,1,:,0],axis=1),np.max(u[:,1:,:,1],axis=(1,2))))
    return anchors,obs
def solve(fixed=None, subset=range(8),verbose=False):
    n=len(origin) if fixed is None else 0
    start=np.r_[origin[:n],np.ravel([frames[i][1] for i in subset])]
    spread=np.r_[sigmas[:n],np.ravel([[1.08,1.,.122,10,11,3.9,4.2] if i else [10,1.8,.88,8,5,4,2] for i in subset])]
    def residual(v,report=False):
        p=fixed if not n else v[:n]
        values=[(v-start)/spread]
        for i,cam in zip(subset,v[n:].reshape(-1,7)):
            name,U,lamps,edges=frames[i]
            pts,repro=prediction(p,cam,i)
            delta=pts-np.array(list(edges.values()))
            for j,k in enumerate(edges):
                values.append(delta[j]/(np.array([6.,125. if k in ("wl","wr","eb") else 9.]) if not i else
                              3.4 if k[0]=='h' else 7.5 if k[0] in 'we' else 5.5))
            m=[j for j,l in enumerate(lamps) if l]
            e=repro[m]-[l for l in lamps if l]
            weights=e/np.array([2.8,2.8,2.05,1.6,2.85])
            if i>=8:weights=weights[:,:2]
            if i==7:weights[1,2:4]=0 # cropped
            values.append(weights.ravel())
            if report:
                print(name,globalcam(cam).round(5).tolist())
                print('centres, widths and base',np.median(np.abs(e),axis=0).round(2),
                      np.max(np.abs(e),axis=0).round(2))
                if verbose:print('errors',dict(zip(edges,delta.round().astype(int).tolist())),e.round().astype(int).tolist())
        return np.concatenate(values)
    p=start.copy()
    for _ in range(18):
        e=residual(p)
        w=(1+(e/1.8)**2)**(-.25)
        j=np.column_stack([(residual(p+d*1e-5)-e)*1e5 for d in np.eye(len(p))])
        step=np.linalg.lstsq(j*w[:,None],-e*w,rcond=1e-7)[0]
        new=min((p+step*t for t in (1,.5,.25,.125,0)),key=lambda x:np.sqrt(1+(residual(x)/1.8)**2).sum())
        if np.max(abs(p-new))<3e-6:break
        p=new
    print("dimensions",np.round(p[:n] if n else fixed,4))
    residual(p,True)
    return p

used=np.array([8.535,4.435,.768,.454,.444,5.89,9.194,3.92,4.75,3.518])
# Bounding dimensions only. The old basket was pointed, and its narrow
# polygonal finial has no exact equivalent on the new crossing straps.
previous=np.array([8.535,4.565,.560,.420,.715,5.25,8.733,2.32,4.96,3.518])

def review(idx,cameras):
    print("Absolute deviations in pixels. Order: centre distance, shade width, basket width, lowest row")
    for title,model in [("old envelope",previous),("adopted",used)]:
        errors=[]
        for i,cam in zip(idx,cameras):
            a,b=prediction(model,cam,i)
            for value,seen in zip(b,frames[i][2]):
                if seen is None or (i==7 and seen[0]>930):continue
                e=value-seen
                errors.append([np.linalg.norm(e[:2]),*abs(e[2:])])
        print(title,len(errors),"median",np.round(np.median(errors,axis=0),2),
              "max",np.round(np.max(errors,axis=0),2))

if __name__=="__main__":
    print("Calibration. Still from the west and seven cuts from the east")
    free=solve()
    cameras=solve(used).reshape((-1,7))
    review([0],cameras[:1])
    review(range(1,8),cameras[1:])
    print("Reverse. Fit the camera to centres and architecture only")
    holdout=range(8,len(frames))
    review(holdout,solve(used,holdout).reshape((-1,7)))
