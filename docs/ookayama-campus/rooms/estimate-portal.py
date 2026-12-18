"""Reprojection check for the Honkan door and fanlight heights.
Coordinates in metres, local axes as in campus3dHonkanFoyerPlan.js.
Heights from the lower floor at 34.30 m. No images needed. NumPy only.
"""
import numpy as np

# The three axes are known from plan. Heights are over the lower landing.
prior=np.array([.94,2.85,.22,4.10,4.43,6.35,.61,.755,1.29])
spread=np.array([.065,.31,.08,.44,.51,.36,.11,.16,.2])
def geometry(v):
    r,t,b,h,u,cl,d,size,k=v
    p=dict(p=[4.82,-.8,.30],n=[4.82,0,.30],i=[5.77,-.8,.30],
        cap=[2.96,-1.12,1.114],foot=[2.96,-1.12,.30],cap2=[.987,-1.12,1.114],foot2=[.987,-1.12,.30],
        ab=[1.77,.587,.64],case=[8.33,1.58,1.04],
        lamp=[8.34,.24,2.67],tel=[7.98,1.26,1.03],tf=[7.98,1.26,.30],
        w=[-1.76,5.24,u],e=[1.76,5.24,u],wc=[-1.76,5.24,u-.28],ec=[1.76,5.24,u-.28])
    for j,x in enumerate([-3.515,0,3.515]):
        g=lambda name,x,z:p.update({name+str(j):[x,5.482,z]})
        g("l",x-r,.02);g("r",x+r,.02);g("c",x,.02)
        g("u",x-r,t);g("v",x+r,t);g("t",x,t);g("b",x,t+b)
        g("aa",x-r,t+b);g("bb",x+r,t+b);g("a",x,h);g("grip",x,k)
        g("s",x-d,cl);g("y",x+d,cl);g("sz",x-d,cl+size*.81);g("yz",x+d,cl+size*.81)
    return p
cuts=[
("1380-84.500",1100,618,[1.95,-3.94,1.86,8,90,61,0],
 dict(l0=[180,418],a0=[229,181],t0=[230,269],b0=[230,254],grip0=[221,357],
      r1=[447,427],l1=[349,422],t1=[397,265],b1=[397,251],a1=[398,178],
      l2=[527,428],r2=[639,438],a2=[585,174],t2=[584,266],b2=[584,249],
      w=[302,163],e=[485,159],s0=[205,71],y0=[267,66],s1=[369,61],y1=[440,57],
      s2=[548,53],y2=[625,49],sz1=[369,34],yz2=[624,20],
      p=[765,584],i=[913,591],cap=[493,466],foot=[496,596],foot2=[173,575],
      ab=[401,443],case=[1034,435],tf=[1091,506])),
("1380-84.942",960,540,[2.03,-3.88,1.86,12,88,62,0],
 dict(l0=[78,338],a0=[129,115],t0=[130,197],b0=[130,182],grip0=[118,280],
      r1=[344,351],a1=[300,118],b1=[298,186],t1=[298,199],l1=[249,344],
      l2=[415,349],r2=[511,354],a2=[466,121],t2=[468,204],b2=[468,190],
      w=[202,102],e=[379,103],s1=[267,2],y1=[337,4],s2=[438,6],y2=[506,8],
      p=[605,467],i=[722,469],n=[579,411],cap=[384,377],foot=[385,482],
      cap2=[86,371],foot2=[83,479],ab=[296,361],case=[839,336],
      lamp=[955,193],tel=[862,346],tf=[852,391])),
("1380-85.523",960,540,[2.15,-3.48,1.84,12,84,62,0],
 dict(l0=[92,300],a0=[139,71],t0=[139,160],b0=[139,141],
      r1=[351,316],a1=[309,76],b1=[309,150],t1=[309,164],
      l2=[427,312],r2=[527,323],a2=[484,83],t2=[483,171],b2=[483,157],
      w=[206,55],e=[391,63],p=[631,443],i=[752,451],n=[597,382],
      cap=[400,345],foot=[398,451],foot2=[92,439],ab=[312,327],
      case=[881,314],tel=[887,321],tf=[891,368])),
("1380-86.730",960,540,[2.1,-2.61,1.84,11,78,62,0],
 dict(r0=[191,272],a0=[115,9],b0=[123,95],t0=[124,115],grip0=[148,208],
      r1=[370,286],a1=[312,10],b1=[313,98],t1=[313,115],
      l2=[456,290],r2=[560,291],a2=[517,10],t2=[516,119],b2=[516,101],
      wc=[195,8],ec=[408,8],cap=[420,372],foot=[425,526],ab=[312,315],p=[773,511],n=[688,430])),
("1380-55.147",960,540,[6.24,10.21,1.57,218,96,60,0],
 dict(l2=[482,442],r2=[353,453],a2=[421,117],t2=[425,226],b2=[428,205],grip2=[429,369],
      l1=[662,416],r1=[590,427],a1=[610,163],t1=[618,246],b1=[615,236],
      l0=[773,406],r0=[735,409],a0=[728,198],t0=[742,267],b0=[741,260])),
("1380-57.500",960,540,[4.32,9.57,1.6,209,99,65,0],
 dict(l2=[349,481],r2=[142,494],a2=[271,72],t2=[268,202],b2=[268,180],grip2=[267,380],
      l1=[625,454],r1=[492,465],a1=[537,119],t1=[551,229],b1=[550,210],
      l0=[812,437],r0=[735,446],a0=[740,154],t0=[756,252],b0=[753,231],grip0=[761,376])),
("1380-59.085",960,540,[.87,9.2,1.62,192,101,65,0],
 dict(l2=[284,516],r2=[75,521],a2=[245,42],t2=[227,185],b2=[226,161],grip2=[212,390],
      l1=[688,514],r1=[486,519],a1=[574,45],t1=[577,190],b1=[577,162],
      r0=[901,506],a0=[902,47],b0=[943,165],t0=[942,191])),
]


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
def solve(fixed=None,debug=False,cuts=cuts):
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

# Half width, leaf, horizontal rail, crown, sconce centre, clerestory
# sill, distance of its two centres from door axis, width, pull centre.
old=[0.912,2.65,0.083,3.59,3.99,6.174,0.433,0.529,1.038]
used=[0.912,2.99,0.268,4.61,4.89,6.93,0.676,0.739,1.106]
# Two additional exterior cuts. Camera uses jamb feet, grips and the
# underside of the rail. Neither edge of the fanlight enters this fit.
controls=[
("1380-54.100",960,540,[5.65,11.98,1.55,216,97,64,0],
 dict(l2=[448,447],r2=[338,463],t2=[400,248],grip2=[399,378],
      l1=[585,419],r1=[533,431],t1=[554,274],l0=[658,406],r0=[636,408],t0=[638,292])),
("1380-56.800",960,540,[3.82,10.74,1.55,214,98,64,0],
 dict(l2=[361,501],r2=[163,528],t2=[284,239],grip2=[287,415],
      l1=[613,462],r1=[499,479],t1=[546,260],
      l0=[771,440],r0=[713,449],t0=[717,273],grip0=[719,392]))
]
checkpoints=[
 dict(a2=[394,146],a1=[547,193],a0=[631,226],b2=[401,231],b1=[550,265],b0=[637,281]),
 dict(a2=[282,116],a1=[534,161],a0=[695,193],b2=[286,215],b1=[543,241],b0=[712,258])
]
def validate(cams):
    for (key,W,H,_,_),frame,camera in zip(controls,checkpoints,cams):
        print(key,'withheld',len(frame))
        for v in [old,used]:
            src=np.array([geometry(v)[key] for key in frame])
            delta=project(camera,src,W,H)-np.array(list(frame.values()))
            pct=100*np.linalg.norm(delta,axis=1)/W
            print("median, max",round(np.median(pct),3),round(max(pct),3))

if __name__=="__main__":
    print('free fit')
    solve()
    for block in (old,used):
        print('fixed dimensions',block)
        solve(block)
    print('two additional views')
    validate(solve(used,cuts=controls).reshape((-1,7)))
