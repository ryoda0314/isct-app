"""M-B101/104/107. Hand matched corners from each university room sheet.
Source photos in the one-page PDFs are image 17 (native JPEG dimensions).
Axes x to the right when facing the teaching wall, y away from that wall,
z above the room floor. Used to estimate a camera, not to survey the rooms.
Run python estimate-lecture.py [--marks] [--fixtures] [--json] with NumPy.
"""
from pathlib import Path
import json
import runpy
import sys
import numpy as np

project = runpy.run_path(str(Path(__file__).with_name("estimate-stairs.py")))["project"]
cameras = {}


def fit(room, size, initial, panel, marks, tables, extra):
    w, h = size
    front, sign, offset = {101:(-19.24,-1,2.24),104:(-41.077,1,1.84),
                           107:(-51.925,1,2.24)}[room]
    def world(x, y, z, *etc):
        return [37.93-x*sign, front+y*sign, z, *etc]
    data = []
    bottom = .955 if room == 104 else .852
    for z, line in zip([bottom+1.745, bottom+.878, bottom],marks):
        for x, (u, v) in zip([-panel/2, 0, panel/2],line):
            data.append(world(x+{101:.096,104:-.122,107:.025}[room],.232,z,u,v))
    for row, col, corners in tables:
        x=(col-1.5)*2.6
        y=offset+row*1.05
        for (dx,dy), pixel in zip([(-.975,0),(.975,0),(.975,.45),(-.975,.45)], corners):
            if pixel:
                data.append(world(x+dx, y+dy, .72, *pixel))
    data.extend(world(*pos) for pos in extra)
    points = np.array(data)
    x,y,z,a,b,c,d=initial
    start=np.array(world(x,y,z,(187.704 if sign>0 else 7.704)+a,b,c,d))
    prior = [1.2,1,.17,12,6,8,2.8]
    view = start.copy()

    def project_points(v):
        return project(v,points,w,h)

    def errors(v):
        return np.r_[(project_points(v)-points[:,3:]).ravel()/(.011*w), (v-start)/prior]

    for _ in range(70):
        e=errors(view)
        weight=(1+e**2)**(-.25)
        jac=np.column_stack([(errors(view+v*1e-5)-e)*1e5 for v in np.eye(7)])
        step=np.linalg.lstsq(jac*weight[:,None],-e*weight,rcond=None)[0]
        new=min((view+step*t for t in (1,.5,.25,.125,0)),
                key=lambda v: np.sqrt(1+errors(v)**2).sum())
        if np.max(abs(new-view))<1e-6:
            break
        view=new
    pred=project_points(view)
    pct=np.linalg.norm(pred-points[:,3:],axis=1)/w*100
    if "--marks" in sys.argv:
        print(room, np.round(view,2), "eye",round(sign*(37.93-view[0]),3),round(sign*(view[1]-front),3))
        print(np.column_stack([points[:,3:],np.round(pred),np.round(pct,1)]))
    cameras[str(room)]=dict(points=len(data),size=size,camera=list(view.round(4)),
        median=round(float(np.median(pct)),2),maximum=round(float(max(pct)),2))
    if "--fixtures" in sys.argv:
        # Intersect image rays with an assumed mounting depth. Compare
        # several edges instead of treating one suspended lamp as a scale.
        def invert(samples, depth):
            out=[]
            for pixel in samples:
                x,z=0,3.4
                def probe(x,z):
                    return project(view,np.array([world(x,depth,z)]),w,h)[0]
                for _ in range(7):
                    q=probe(x,z)
                    J=np.column_stack([(probe(x+.01,z)-q)*100,(probe(x,z+.01)-q)*100])
                    x,z=np.array([x,z])+np.linalg.solve(J,np.array(pixel)-q)
                out.append((round(float(x),2),round(float(z),2)))
            return out

        ends={
            101:[(92,39),(219,36),(237,34),(366,32),(384,31),(514,30),(535,29),(669,28)],
            104:[(141,75),(218,75),(229,73),(303,72),(315,71),(389,71),(401,71),(476,71)],
            107:[(250,166),(302,155),(312,154),(379,140),(390,135),(465,124),(487,118),(605,101)]
        }
        print(room,"blackboard light ends (x,z), y=.80 m",invert(ends[room],.80))
        if room==107:
            print(room,"ceiling (x,z), y=.067 m",
                  invert([(255,126),(395,93),(640,38),(831,0)],.067))
        if room==104:
            rows=[[(86,57),(148,57),(212,57),(275,57),(340,56),(405,53),(472,52),(539,51)],
                  [(50,39),(124,39),(198,38),(270,36),(344,37),(420,35),(497,33)],
                  [(3,16),(89,14),(176,14),(263,13),(350,11),(440,9),(531,7)]]
            for i,line in enumerate(rows):
                print(room,"pendant row",i+1,invert(line,1.161+i*1.281))

# Desk marks are clockwise from far left. Omit corners hidden by a seat.
fit(101, (716,537), [0,7.42,1.48,0,84,44,0], 5.40, [
    [(162,123),(376,120),(599,118)],
    [(165,194),(377,192),(596,191)],
    [(165,265),(377,265),(596,266)]], [
    (0,1,[(122,300),(330,301),(325,310),(101,309)]),
    (0,2,[(401,301),(612,302),(637,312),(403,310)]),
    (1,1,[(49,321),(320,322),(314,336),(23,335)]),
    (1,2,[(412,322),(683,323),(716,338),(418,337)]),
    (2,1,[None,(313,357),(304,384),None]),
    (2,2,[(424,357),None,None,(433,384)]),
    (3,1,[None,(267,462),(225,533),None]),
    (3,2,[(462,445),None,None,(488,523)])], [])

fit(104, (592,444), [0,10.66,1.46,0,84,46,0], 5.22, [
    [(171,107),(307,106),(448,105)],
    [(172,154),(308,154),(447,154)],
    [(174,199),(308,199),(446,200)]], [
    (0,1,[(182,229),(304,229),(303,233),(176,233)]),
    (0,2,[(338,229),(461,229),(467,233),(336,233)]),
    (1,1,[(158,237),(300,237),(299,242),(148,242)]),
    (2,1,[(134,248),(296,248),(294,254),(123,254)]),
    (2,2,[(348,248),(515,248),(532,255),(351,255)]),
    (3,1,[(94,261),(292,262),(291,271),(80,270)]),
    (3,2,[(349,262),(555,262),(571,271),(350,271)]),
    (4,1,[(58,282),(297,283),(296,298),(32,297)]),
    (4,2,[(354,283),None,None,(358,299)]),
    (5,1,[None,(283,324),(276,351),None]),
    (5,2,[(373,324),None,None,(382,354)]),
    (6,1,[None,(267,405),(258,443),None]),
    (6,2,[(419,411),None,None,(428,443)])], [])

fit(107,(833,555), [3.18,6.31,1.50,-27,86,56,0], 5.40, [
    [(322,215),(450,203),(649,189)],
    [(321,268),(447,268),(645,268)],
    [(319,324),(445,333),(642,352)]], [
    (0,2,[(335,360),(486,383),(465,392),(308,366)]),
    (0,3,[(525,390),(799,431),(783,448),(500,400)]),
    (1,2,[(268,376),(414,402),(379,416),(233,385)]),
    (1,3,[(449,416),(786,482),(775,505),(417,430)]),
    (2,2,[(131,383),(283,424),(218,438),(82,395)]),
    (2,3,[(351,435),None,None,(286,453)])], [])

if __name__ == "__main__":
    print(json.dumps(cameras,indent=2 if "--json" in sys.argv else None))
