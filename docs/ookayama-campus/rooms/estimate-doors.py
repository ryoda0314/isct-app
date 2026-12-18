"""Honkan 1F side doors; width 1080 x 608 pixels. Distances in metres
on the same s, t, z grid as estimate-passage.py. Outer ends from the
stone walls, height of the head, service panel and camera height are
soft priors. Internal divisions and sign locations are shared by views.
Run with --detail to show pixel residuals per view.
"""
from pathlib import Path
import runpy
import sys
import numpy as np

project=runpy.run_path(str(Path(__file__).with_name("estimate-stairs.py")))["project"]

# End, opening centre, half travel, other end, height of track.
original=[43.305,44.97,.84,47.276,2.79,8.703,-.069,
          .195,1.91,.302,.415,1.512,.439,.304,1.355,.133,1.24,
          48.526,.859,2.00,.29,46.396,10.717]
bounds=[.005,.38,.19,.006,.009,.003,.039,
        .202,.144,.112,.128,.14,.106,.093,.115,.065,.082,
        .006,.009,.024,.138,.095,.126]

def model(v):
    l,x,r,R,h,y,o,q,z,w,H,k,W,K,a,b,c,S,U,J,Q,T,M=v[:len(original)]
    d={}
    for key,s in zip("ABCDE",[l,x-r,x,x+r,R]):
        t=y+o if key=="C" else y
        d[key]=[s,t,0]
        d[key+"h"]=[s,t,h]
    # Four visible corners of the no-entry sign and yellow pair.
    for key,edge in zip("lr",[-1,1]):
        d[key+"t"]=[x+r+q+edge*w/2,y+.03,z+H/2]
        d[key+"b"]=[x+r+q+edge*w/2,y+.03,z-H/2]
        d[key+"u"]=[x+r+Q+edge*W/2,y+.03,k+K/2]
        d[key+"d"]=[x+r+Q+edge*W/2,y+.03,k-K/2]
        d[key+"a"]=[x+edge*b,y+o,a]
        d[key+"c"]=[x+edge*b,y+o,c]
    d["proximity"]=[x,y+.252,h-.035]
    d["outer"]=[l,6.43,.02]
    d["far"]=[47.416,10.719,.008]
    d["near"]=[46.609,10.718,.008]
    d["wall"]=[46.47,6.414,.012]
    d["wallS"]=[46.47,5.476,.011]
    d["wallT"]=[47.411,6.414,.013]
    d["pier"]=[43.619,10.706,0]
    d["pierL"]=[42.699,10.706,0]
    d["pierR"]=[43.621,11.501,0]
    d["rim"]=[T,M,0]
    for side,dy in [("s",-.062),("n",.078)]:
        for key,u in zip("LR",[S-U/2,S+U/2]):
            d[key+side]=[u,y+dy,.01]
            d[key+side+"h"]=[u,y+dy,J]
        d["kn"+side]=[S-U/2+.081,y+dy*1.16,1.017]
        d["ma"+side]=[S,y+dy*.48,1.47]
    return d
priors=[
 [45.2,13.25,1.515,165,82.8,62,-.89],
 [45.46,12.54,1.535,161,85.5,63,-.87],
 [44.776,11.424,1.5,147,85,61,-2.4],
 [48.06,6.12,1.55,341,81,62,-.42],
 [47.37,6.63,1.55,340,81,62,-2.09],
 [46.31,7.21,1.56,333,86,62,-1.2],
 [44.74,11.11,1.55,138,83,63,-1.8]]
spread=[.68,.68,.084,14,8,5,4]
timing=[123.50,124.03,124.91,883.10,883.64,884.34,125.68]
views=[
 dict(E=[502,379],D=[645,397],C=[739,406],B=[847,422],A=[981,440],
      Eh=[510,111],Dh=[661,97],Ch=[762,91],Bh=[882,80],Ah=[1025,68],
      rt=[620,178],lt=[652,176],rb=[618,222],lb=[650,222],
      ru=[600,224],lu=[647,226],rd=[600,257],ld=[647,259],
      ra=[734,262],la=[765,263],rc=[734,273],lc=[764,274],proximity=[767,78],
      outer=[885,376],wall=[623,347],wallT=[555,341],rim=[484,491]),
 dict(E=[474,416],D=[630,440],C=[738,454],B=[867,473],A=[1035,504],
      Eh=[480,120],Dh=[645,101],Ch=[761,89],Bh=[897,71],Ah=[1076,53],
      rt=[598,189],lt=[636,188],rb=[596,241],lb=[634,241],
      ru=[582,243],lu=[630,246],rd=[579,279],ld=[629,281],
      ra=[734,285],la=[769,288],rc=[731,297],lc=[766,299],proximity=[762,73],
      outer=[914,407],wall=[620,378],wallT=[545,371],rim=[397,575],knn=[407,307]),
 dict(E=[542,461],D=[737,532],C=[917,585],Eh=[556,106],Dh=[763,52],Ch=[958,6],
      rt=[695,183],lt=[749,177],rb=[692,250],lb=[746,252],
      ru=[668,254],lu=[740,256],rd=[666,304],ld=[738,306],
      ra=[905,315],la=[971,318],rc=[903,336],lc=[969,340],
      wall=[754,430],wallT=[657,406],rim=[322,594],
      Rn=[425,425],Lnh=[488,231],Rnh=[430,235],knn=[480,328],man=[472,281]),
 dict(A=[149,348],B=[211,363],C=[286,386],D=[385,409],E=[600,462],
      lu=[365,147],ru=[427,146],ld=[363,200],rd=[431,202],
      la=[244,198],ra=[280,201],lc=[246,213],rc=[281,216],
      Ls=[720,501],Rs=[943,547],Lsh=[766,77],Rsh=[1054,54],kns=[763,288],
      mas=[875,177],pier=[379,297],pierL=[313,288],pierR=[410,278]),
 dict(A=[183,390],B=[248,411],C=[333,440],D=[445,482],E=[750,576],
      lt=[427,56],rt=[475,46],lb=[433,154],rb=[482,153],
      lu=[436,155],ru=[516,153],ld=[439,227],rd=[518,230],
      la=[289,225],ra=[323,226],lc=[289,242],rc=[326,245],
      kns=[1061,366],pier=[417,328],pierL=[346,319],pierR=[460,311],rim=[668,367]),
 dict(A=[265,463],B=[341,511],C=[442,576],
      lt=[635,28],rt=[740,4],lb=[632,180],rb=[735,171],
      lu=[637,178],ru=[801,173],ld=[639,291],rd=[800,302],
      la=[405,278],ra=[446,281],lc=[406,303],rc=[447,308],
      pier=[512,382],pierL=[439,369],pierR=[560,360],rim=[870,467]),
 dict(E=[656,556],Eh=[675,126],
      rt=[856,194],lt=[940,175],rb=[852,294],lb=[938,293],
      ru=[815,299],lu=[934,296],rd=[814,365],ld=[930,377],
      wall=[994,553],wallT=[847,503],Rn=[540,482],Lnh=[603,273],Rnh=[551,279],
      knn=[592,383],man=[586,325])]
def solve(initial,scale,err):
    v=np.array(initial,dtype=float)
    def e(u):
        return np.r_[err(u)/6.2,(u-initial)/scale]
    for _ in range(40):
        r=e(v)
        j=np.column_stack([(e(v+vec*1.e-5)-r)*1.e5 for vec in np.eye(len(v))])
        w=(1+r*r)**(-.25)
        step=np.linalg.lstsq(j*w[:,None],-r*w,rcond=None)[0]
        q=min([v+step*d for d in (1,.5,.2,.1,0)],key=lambda p:np.sqrt(1+e(p)**2).sum())
        if np.max(np.abs(v-q))<1e-6:break
        v=q
    return v


def residual(v,cam,i):
    d=model(v)
    xy=np.asarray([d[k] for k in views[i]])
    return (project(cam,xy,1080,608)-np.array(list(views[i].values()))).ravel()
def fit(train):
    def err(v):
        return np.concatenate([residual(v,v[n:n+7],i) for n,i in
               zip(range(len(original),len(v),7),train)])
    v=solve(original+sum([priors[i] for i in train],[]),bounds+len(train)*spread,err)
    return v[:len(original)]
def report(v,verbose=False):
    print(np.round(v,4).tolist())
    for i,d in enumerate(views):
        e=lambda c:residual(v,c,i)
        cam=solve(priors[i],spread,e)
        r=e(cam).reshape(-1,2)
        dist=np.linalg.norm(r,axis=1)
        print(timing[i],cam.round(4).tolist(),len(r),np.round([np.median(dist),dist.max()],2).tolist())
        if verbose:print([(k,*q) for k,q in zip(d,r.round().astype(int).tolist()) if np.linalg.norm(q)>12])

# Geometry used in the app, including clear pockets for the two moving
# leaves and the original stonework at both ends of the service bay.
built=[43.138,44.909,.843,47.277,2.795,8.703,-.075,
       .18,1.887,.302,.428,1.4965,.454,.323,1.329,.126,1.227,
       48.526,.859,1.961,.274,46.396,10.717]

def soffit():
    # Infer lamp positions and the proximity detector in the foyer frame
    # used by campus3dHonkanFoyer.js. Height is inferred, not measured.
    pts=[[(784,24),(751,127),(767,77)],[(777,8),(750,135),(764,74)],
         [(378,73),(955,91)],[],[],[(582,11)],[(466,109),(738,178)]]
    for i,spots in enumerate(pts):
        if not spots:continue
        s,t,h,yaw,pitch,fov,roll=solve(priors[i],spread,lambda c:residual(built,c,i))
        a,e,v,r=np.deg2rad([yaw-7.704,pitch-90,fov/2,roll])
        f=304/np.tan(v)
        data=[]
        for X,Y in spots:
            x,z=(X-540)/f,(304-Y)/f
            u=x*np.cos(r)+z*np.sin(r)
            q=z*np.cos(r)-x*np.sin(r)
            d=np.cos(e)-q*np.sin(e)
            l=(2.80-h)/(np.sin(e)+q*np.cos(e))
            data.append([s+l*(d*np.sin(a)+u*np.cos(a))-37.876,t+l*(d*np.cos(a)-u*np.sin(a))-11.505])
        print(timing[i],np.round(data,2).tolist())

if __name__=="__main__":
    print("Free fit (123.50, 124.91, 125.68 and 883.10, 884.34)")
    print(np.round(fit([0,2,3,5,6]),4).tolist())
    print("Implemented, camera refit only. 124.03 and 883.64 held out.")
    print("s t height yaw tilt vertical-FOV roll, count, median and maximum in pixels")
    report(built,"--detail" in sys.argv)
    print("Ceiling spot positions, metres")
    soffit()
