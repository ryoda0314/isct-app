"""Honkan basement, IMG_1381.MOV, 1080 x 608. Coordinates in m.
The JPG extracts are for measurements only. No image is read at runtime.
s increases east, t increases north. Floor elevation 30.60 m. Individual
cameras may roll and pitch independently. Bearings clockwise from north.
Points on obscured corners are omitted (None). Manual digitisation.
"""
import numpy as np
def project(cam,points,w,h):
    s,t,z,a,e,f,r=cam
    yaw,pitch,fov,roll=np.deg2rad([a-7.7,e-90.,f/2,r])
    x,y,z0=(points[:,:3]-[s,t,z]).T
    ahead=x*np.sin(yaw)+y*np.cos(yaw)
    k=h*.5/np.tan(fov)/(ahead*np.cos(pitch)+z0*np.sin(pitch))
    u=k*(x*np.cos(yaw)-y*np.sin(yaw))
    v=k*(ahead*np.sin(pitch)-z0*np.cos(pitch))
    return np.column_stack((w/2+u*np.cos(roll)+v*np.sin(roll),h/2+v*np.cos(roll)-u*np.sin(roll)))



# Names ending in L/R follow the image, not the compass.
# North column faces, south column faces, wall step, ceiling, band and
# skirting. The east opening and both double doors retain plan anchors.
base=np.array([5.36,5.69,1.242,.893,2.652,1.868,.16,2.123,5.874,
               46.478,3.672,46.14,2.947,.84,.17,1.626,44.914,1.762,
               44.317,2.178,.36,39.059,1.438,1.138,1.296,4.53,2.531])
spread=np.array([.094,.126,.096,.091,.197,.058,.041,.079,.143,
                 .067,.069,.103,.22,.103,.055,.147,.129,.174,
                 .44,.27,.16,.104,.13,.082,.133,.375,.411])
def landmarks(d):
    N,W,S,V,H,b,h,L,D,x,y,X,Y,w,l,r,U,J,fx,fy,fr,s,t,z,Z,a,A=d
    out={}
    # Foot, cap of skirting, line around column, ceiling contact.
    def column(name,x,y):
        out[name]=[[x,y,k] for k in [0,h,b,H]]
    for j,(left,right) in enumerate([(32.081,33.12),(35.608,36.648),(39.133,40.147),(42.656,43.661)]):
        for n,Y0,Y1 in [('n',N,W),('s',S,V)]:
            column(n+str(j)+'w',left,Y0)
            column(n+str(j)+'e',right,Y0)
            column(n+str(j)+'b',left,Y1)
            column(n+str(j)+'r',right,Y1)
    # Portal outline, clockwise from upper left as seen looking at it.
    def door(name,p,q,hi=L,low=0):
        out[name]=[[*p,hi],[*q,hi],[*q,low],[*p,low]]
    door('nw',(29.678,D),(31.631,D))
    door('ne',(44.056,D),(46.112,D))
    door('sw',(41.407,V),(42.433,V))
    door('se',(U-.466,J),(U+.466,J))
    door('fire',(X,Y+w/2),(X,Y-w/2),r,l)
    column('east',x,y)
    column('back',46.59,5.49)
    column('turn',s,S)
    column('west',36.716,S)
    out['lid']=[[fx,fy,0],[fx,fy+fr,0],[fx,fy-fr,0],[fx-fr,fy,0],[fx+fr,fy,0]]
    out['alarm']=[[X,Y,r-.107],[X,Y,r-.254]]
    out['post']=[[s-.053,t,0],[s-.053,t,z],[s-.053,t,Z]]
    out['bolt']=[[X-.004,Y+.328,l+.429]]
    out['lamps']=[[31.84,a,H],[37.85,a,H],[43.975,a,H],[31.84,A,H],[37.85,A,H],[43.975,A,H]]
    return {k:np.asarray(v,dtype=float) for k,v in out.items()}
# All frames are 1080x608, with their own field of view and roll.
cuts=[
(672.65,[29.86,4.253,1.58,68,86,60,.5],{
    'nw':[None,[488,162],[507,605]],
    'n0b':[[558,563],[556,525],[545,238],[530,89]],
    'n0w':[[609,579],[607,538],[596,233],[587,84]],
    'n0e':[[674,504],[674,475],[666,242],[664,122]],
    'n1b':[[724,406],[724,390],[719,252],[718,184]],
    'n1w':[[752,411],[752,392],[749,252],[749,185]],
    'n1e':[[768,385],[768,374],[766,257],[766,205]],
    'n2w':[[795,361],[795,351],[794,259],[795,214]],
    'n3w':[[817,338],[817,329],[817,262],[818,230]],
    'east':[[905,322],[905,316],[905,258],[905,231]],
    'fire':[[914,263],[954,263],[954,315],[914,315]],
    'alarm':[[935,268],[935,274]],'lid':[[1026,332]],
    'lamps':[None,[853,197],[862,229]]
}),
(675.51,[33.54,3.449,1.59,110,92,62,-.6],{
    'n1e':[None,None,[27,300]],
    'n2b':[[211,505],[211,485],[209,319],[203,247]],
    'n2w':[[243,501],[243,480],[240,318],[240,246]],
    'n2e':[[276,460],[276,449],[274,322],[275,267]],
    'n3w':[[324,431],[324,418],[320,326],[319,280]],
    'n3e':[[338,414],[338,402],[336,327],[334,295]],
    'east':[[432,391],[432,385],[431,324],[431,299]],
    'fire':[[438,330],[472,329],[473,384],[440,386]],
    'alarm':[[455,336],[455,342]], 'lid':[[524,399]],
    'se':[[552,302],[537,306],[539,393],[556,401]],
    'sw':[[609,289],[583,296],[585,407],[610,423]],
    's3w':[[570,408],[569,397],[566,315]],
    'turn':[[654,453],[653,437],[641,303],[641,231]],
    'post':[[644,455],[634,366],[633,351]],
    's1w':[None,[1008,596],[972,253]],
    's1e':[[831,565],[831,518],[811,277]],
    'lamps':[None,[300,208],[382,287],None,[633,213],[516,286]]
}),
(676.64,[35.14,3.253,1.616,140,87,62,3.4],{
    'east':[[135,445],[134,434],[127,348],[122,304]],
    'fire':[[141,357],[197,354],[201,427],[147,436]],
    'alarm':[[173,361],[173,368]],'lid':[[286,438],[266,442],[308,435]],
    'se':[[323,309],[304,318],[310,414],[325,423]],
    'sw':[[404,286],[373,298],[377,443],[407,458]],
    's3w':[[356,446],[355,432],[348,324]],
    's3e':[[335,425],[335,414],[329,328]],
    'turn':[[494,496],[494,476],[475,299],[475,194]],
    'post':[[482,504],[469,386],[466,358]],

    'lamps':[None,None,[19,287],None,[502,151],[281,280]]
}),
(698.35,[38.631,3.051,1.603,94,85,63,3.5],{
    'n3b':[[207,497],[206,468],[174,285],[162,195]],
    'n3w':[[243,504],[240,476],[210,286],[202,194]],
    'n3e':[[321,437],[317,421],[295,286],[286,205]],
    'ne':[[292,256],[382,260],[398,398],[319,439]],
    'back':[[425,374],[425,365],[412,281],[404,240]],
    'east':[[535,379],[535,368],[526,264],[520,223]],
    'fire':[[531,274],[588,268],[600,362],[547,368]],
    'alarm':[[564,281],[566,292]],'lid':[[693,409],[660,410],[726,408],[698,418],[689,399]],
    'se':[[735,198],[714,209],[735,359],[753,374]],
    'sw':[[1005,36],[849,135],[888,479]],
    's3b':[[863,478],[863,441],[847,200]],
    's3w':[[817,484],[814,444],[790,206],[769,77]],
    's3e':[[758,413],[756,389],[748,222]],
    'lamps':[None,None,[376,197],None,None,[650,152]]
}),
(699.37,[39.725,3.194,1.579,95.5,89,64,3.2],{
    'n3b':[None,[34,577],[35,282],[29,130]],
    'n3w':[[122,605],[117,564],[94,273],[84,128]],
    'n3e':[[266,513],[265,493],[245,278],[232,178]],
    'ne':[[236,243],[359,263],[377,444],[266,506]],
    'back':[[410,414],[410,403],[395,292],[389,239]],
    'east':[[549,413],[549,401],[540,279],[534,215]],
    'fire':[[557,292],[622,283],[631,395],[567,404]],
    'alarm':[[591,297],[591,308]],'lid':[[796,471],[748,470],[846,470],[803,486],[789,454]],
    'se':[[832,193],[778,226],[791,400],[847,425]],
    'lamps':[None,None,[365,167],None,None,[773,115]]
}),
(700.24,[40.818,3.275,1.561,94.5,89,64,2.1],{
    'n3e':[None,None,[178,282],[157,124]],
    'ne':[[181,229],[357,268],[376,501],[210,604]],
    'back':[[428,480],[424,452],[405,306],[386,229]],
    'east':[[598,459],[597,440],[581,286],[575,205]],
    'fire':[[608,298],[694,293],[708,439],[626,448]],
    'alarm':[[651,308],[653,323]], 'lid':[[1023,566],[941,543]],
    'se':[[1003,170],[889,214],[917,437],[1041,489]],
    'lamps':[None,None,[361,86],None,None,[971,45]]
})]

def residual(d,c,k,exclude=('lamps',)):
    pts=landmarks(d)
    src,dst=[],[]
    for key,values in cuts[k][2].items():
        if key in exclude: continue
        for i,xy in enumerate(values):
            if xy:
                src.append(pts[key][i]);dst.append(xy)
    return project(c,np.array(src),1080,608)-np.array(dst)
prior=np.array([a[1] for a in cuts])
sd=np.array([.51,.44,.117,12,7,6,4])
def solve(initial,scale,err):
    v=np.array(initial,dtype=float)
    def e(u):
        return np.r_[err(u)/8,(u-initial)/scale]
    for _ in range(24):
        r=e(v)
        j=np.column_stack([(e(v+vec*1.e-5)-r)*1.e5 for vec in np.eye(len(v))])
        w=(1+r*r)**(-.25)
        a=j*w[:,None]
        step=np.linalg.solve(a.T@a,-a.T@(r*w))
        q=min([v+step*d for d in (1,.5,.2,.1,0)],key=lambda p:np.sqrt(1+e(p)**2).sum())
        if np.max(np.abs(v-q))<1e-6:break
        v=q
    return v
def cameras(d):
    return np.vstack([solve(c,sd,lambda v:residual(d,v,i).ravel()) for i,c in enumerate(prior)])
def fit(which=None):
    n=len(base)
    if which is None:which=range(len(cuts))
    def err(v):
        c=v[n:].reshape(-1,7)
        return np.hstack([residual(v[:n],c[i],k).ravel() for i,k in enumerate(which)])
    v=solve(np.r_[base,prior[list(which)].ravel()],np.r_[spread,np.tile(sd,len(which))],err)
    return v[:n],v[n:].reshape(-1,7)
def report(d,c,verbose=24):
    print(d.round(4).tolist())
    for i,(sec,_,m) in enumerate(cuts):
        r=residual(d,c[i],i)
        gap=np.linalg.norm(r,axis=1)
        print(sec,len(gap),c[i].round(4).tolist(),'median, max',np.median(gap).round(2),gap.max().round(2))
        if verbose:
            idx=0
            for k,a in m.items():
                if k=='lamps':continue
                for j,p in enumerate(a):
                    if p:
                        if gap[idx]>verbose:print(k+str(j),r[idx].round().astype(int).tolist(),end=' ')
                        idx+=1
            print()
def intersect(cam,xy,plane,dim):
    s,t,h,a,e,f,r=cam
    az,tilt,v,roll=np.deg2rad([a-7.7,e-90.,f/2,r])
    x,y=np.array(xy,float).T
    w,H=1080,608
    u=(x-w*.5)*2*np.tan(v)/H
    w=(H*.5-y)*2*np.tan(v)/H
    l=u*np.cos(roll)+w*np.sin(roll)
    b=-u*np.sin(roll)+w*np.cos(roll)
    fore=np.cos(tilt)-b*np.sin(tilt)
    d=np.column_stack([l*np.cos(az)+fore*np.sin(az),-l*np.sin(az)+fore*np.cos(az),np.sin(tilt)+b*np.cos(tilt)])
    start=np.array([s,t,h])
    return start+d*((plane-start[dim])/d[:,dim])[:,None]

obs={
0:[[790,27],[853,197],[861,228]],
1:[[300,208],[382,287],[633,213],[516,286],[426,214],[697,214]],
2:[[19,287],[502,151],[281,280],[66,96],[561,174]],
3:[[376,197],[650,152],[514,249]],
4:[[365,167],[773,115],[513,259]],
5:[[361,86],[971,45],[510,265]]}
ends={0:[[780,49]],1:[[266,188],[325,228],[598,230],[661,193]],2:[[432,184],[546,117]],3:[[339,192],[406,209],[650,136],[647,171]],4:[[324,142],[403,188],[731,151],[807,77]],5:[[308,35],[422,155],[887,97],[1024,1]]}
tiles={0:[[620,600],[779,445],[902,565],[818,583],[838,500],[849,451],[859,414],[867,384],[939,399],[952,433],[973,478],[871,339]],
1:[[304,595],[424,594],[557,595],[140,532],[433,530],[492,466],[439,440],[382,423],[444,403]],
3:[[285,588],[486,588],[708,589],[924,583],[449,530],[469,476],[495,432],[511,402],[607,457],[601,529],[784,440],[814,501]],
4:[[277,564],[527,571],[752,557],[960,550],[537,513],[551,453],[822,482],[764,522]],
5:[[302,589],[525,579],[832,564],[656,532],[622,540],[607,508],[598,490]]}
def infer(c,d):
    for i in range(len(c)):
        print(i,'lamps',intersect(c[i],obs[i],d[4],2)[:,:2].round(2).tolist())
        print('spacing',intersect(c[i],ends[i],d[4],2)[:,:2].round(2).tolist())
        if i in tiles:print('tiles',intersect(c[i],tiles[i],0,2)[:,:2].round(2).tolist())
    print('vents')
    print(intersect(c[0],[[676,196],[689,230]],d[1],1)[:,[0,2]])
    print(intersect(c[1],[[112,241],[135,289],[276,293],[282,308]],d[1],1)[:,[0,2]])
    for i,k in [(3,[[339,227],[343,249],[308,324]]),(4,[[301,215],[314,235],[306,352],[320,368]]),(5,[[283,200],[297,232],[259,409],[260,446]])]:
        print(intersect(c[i],k,d[8],1)[:,[0,2]].round(3))

built=np.array([5.426,5.745,1.198,0.889,2.49,1.745,0.204,2.078,5.761,46.468,3.681,46.135,3.052,0.778,0.187,1.531,45.537,0.897,44.197,1.688,0.333,39.076,1.381,1.048,1.245,4.55,1.844])

# Additional times. Keep the same piers. In 670.72 the westernmost
# luminaire is visible on the other side of the fire-door jamb.
u=(
(670.72,[28.51,4.57,1.59,124.7,90.4,62,1.42],{
    "nw":[None,[88,206],[99,586]],
    "n0w":[[177,536],[177,505],[172,271],[169,168]],
    "n0e":[[195,468],[194,449],[192,285],[192,228]],
    "n1w":[[218,421],[217,407],[216,288],[213,227]],
    "n2w":[[234,380],[234,373],[234,294],[234,255]],
    "east":[[304,347],[304,342],[303,300],[303,283]],
    "fire":[[308,302],[336,302],[336,342],[309,342]],
    "alarm":[[322,306],[323,310]],"lid":[[368,351]],
    "turn":[[446,358],[446,351],[444,294],[444,260]],
    "s1w":[[512,388],[512,377],[510,288]],
    "s1b":[[531,388],[529,374],[529,289]],
    "s0w":[[649,434],[648,415],[649,278]],
    "s0b":[[672,432],[672,416],[671,279]],
    "s0e":[[600,402],[599,392],[599,280]],
    "post":[[439,367],[438,321],[436,315]],
}),
(694.30,[37.738,-2.619,1.59,18,84,62.6,4.6],{
    "n1e":[[364,370],[360,360],[352,270],[345,228]],
    "n2w":[[500,354],[499,340],[493,260],[491,217]],
    "n2e":[[556,342],[553,332],[545,254],[541,218]],
    "turn":[[587,404],[587,391],[571,233],[560,154]],
    "west":[[312,460],[310,436],[288,256],[278,173]],
    "post":[[576,406]],
    "ext":[[361,325],[377,324],[380,358],[365,361]],
    "vent":[[416,239],[431,239],[432,251],[417,253]],
}),
(678.50,[37.477,2.802,1.53,175,88,63,2.66],{
    "turn":[None,None,[148,230]],
    "west":[None,None,[1037,114]],
    "glazing":[[557,210],[697,195],[709,387],[564,390]],
    "sill":[[547,386],[549,377],[545,272]],
    "other":[[729,384],[728,371],[722,259]],
    "glassmid":[[561,251],[700,241],[629,245],[630,385]],
    "mat":[[624,417],[709,419],[702,381],[638,383]],
    "post":[None,[112,465],[83,408]],
}),
(680.50,[37.612,-.614,1.565,191,86,64,3],{
    "glazing":[[362,153],[611,141],[627,447],[385,467]],
    "sill":[[361,473],[359,444],[345,266]],
    "other":[[656,450],[654,427],[645,248]],
    "glassmid":[[375,235],[612,218],[492,226],[508,454]],
    "mat":[[494,568],[662,561],[616,447],[514,453]],
}),
(691.58,[37.476,-7.566,1.514,6.6,84.52,64,.61],{
    "glazing":[None,None,[396,510],[808,488]],
    "glassmid":[[781,96],[392,114],[584,99],[610,493]],
    "mat":[[594,409],[495,412],[424,502],[601,495]],
    "ext":[[521,299],[530,299],[531,323],[522,323]],
    "vent":[[559,243],[567,243],[568,252],[560,253]],
}),
)
extra=np.array([-4.575,37.937,1.938,2.529,1.937,37.374,.985,1.812])
exc=np.array([.398,.044,.071,.107,.072,.097,.062,.24])
def exit_marks(d):
    a,b,c,h,k,m,w,l=d
    L=b+c/2;R=b-c/2
    return {
     "ext":[[36.697,5.359,.573],[36.991,5.359,.573],[36.991,5.359,.033],[36.697,5.359,.033]],
     "vent":[[37.784,5.74,2.22],[38.016,5.74,2.22],[38.016,5.74,1.967],[37.784,5.74,1.967]],
     "glazing":[[L,a,h],[R,a,h],[R,a,0],[L,a,0]],
     "glassmid":[[L,a,k],[R,a,k],[b,a,k],[b,a,0]],
     "sill":[[39.076,a,z] for z in [0,.204,1.745]],
     "other":[[36.716,a,z] for z in [0,.204,1.745]],
     "mat":[[m+w/2,a+.077+l,.005],[m-w/2,a+.077+l,.005],[m-w/2,a+.077,.005],[m+w/2,a+.077,.005]]
    }
def extra_errors(d,camera,i):
    known={**landmarks(built),**exit_marks(d)}
    src,dst=[],[]
    for key,pts in u[i][2].items():
        for j,xy in enumerate(pts):
            if xy is not None:
                src.append(known[key][j]);dst.append(xy)
    return project(camera,np.asarray(src),1080,608)-np.asarray(dst)
def extra_pose(d):
    return np.vstack([solve(np.array(c),sd,lambda v:extra_errors(d,v,i).ravel()) for i,(_,c,_) in enumerate(u)])
def extra_fit():
    def fun(v):
        c=v[8:].reshape(-1,7)
        return np.hstack([extra_errors(v[:8],w,i+2).ravel() for i,w in enumerate(c)])
    init=np.array([p[1] for p in u[2:]])
    return solve(np.r_[extra,init.ravel()],np.r_[exc,np.tile(sd,len(init))],fun)[:8]
def extra_report(d):
    a=extra_pose(d)
    print("Court",d.round(4).tolist())
    for i,c in enumerate(a):
        e=extra_errors(d,c,i)
        r=np.linalg.norm(e,axis=1)
        print(u[i][0],c.round(4).tolist(),len(e),'median, max',np.median(r).round(2),r.max().round(2))
        if i==0:
            p=intersect(c,[[322,162],[285,251],[276,271],[622,201],[432,256],[371,273],[340,258]],built[4],2)
            print('lamp centres and sign',p[:,:2].round(2))
        if i==1: print("south shade",intersect(c,[[426,177],[422,215],[466,7]],built[4],2)[:,:2].round(2))
        if i==3: print("lamp",intersect(c,[[450,22]],built[4],2)[:,:2].round(2))

court=np.array([-4.742,37.917,1.955,2.558,1.944,37.471,.903,1.585])

def check_lights(cams):
    # Independent of the pier/door/camera fit. At 672.65 the nearest
    # light runs out of the frame. Only the two distant centres count.
    errors=[]
    for k,cam in enumerate(cams):
        src=landmarks(built)['lamps']
        pix=cuts[k][2]['lamps']
        pairs=[(src[j],p) for j,p in enumerate(pix) if p is not None]
        loc,xy=map(np.asarray,zip(*pairs))
        residual=np.linalg.norm(project(cam,loc,1080,608)-xy,axis=1)
        errors.extend(residual)
        print(cuts[k][0],residual.round(2))
    print("lamps",len(errors),"median",np.round(np.median(errors),2),"max",np.round(max(errors),2))

def cross_check():
    # Withdraw the entire second outward view. Estimate only its pose
    # against the derived measurements. This is not a physical survey.
    idx=4
    d,_=fit([0,1,2,3,5])
    cam=solve(prior[idx],sd,lambda v:residual(d,v,idx).ravel())
    distances=np.linalg.norm(residual(d,cam,idx),axis=1)
    print("pose only",cuts[idx][0],len(distances),np.median(distances).round(2),np.max(distances).round(2))


# Fit lamp pairs using the two visible ends of each strip. Keep the
# independently observed general layout fixed; allow the lens to move.
def paired_ends(d):
    s,g,t,u,h,l=d
    return np.array([[s0+delta,t0,h] for t0 in [t,u] for s0 in [s-g,s,s+g] for delta in (-l/2,l/2)])
lum0=np.array([37.86,6.056,4.55,1.844,2.49,1.206])
lum_sd=np.array([.11,.142,.063,.075,.037,.034])
# One end of the last light cut off at the top edge. [1024,1] is
# the point where it meets the top of the frame, not its actual end.
associations={0:[1],1:[2,3,9,8],2:[9,8],3:[4,5,10,11],4:[4,5,11,10],5:[4,5,11]}
def lamp_edges(d,c,k):
    src=paired_ends(d)
    return (project(c,src[associations[k]],1080,608)-np.array(ends[k])[:len(associations[k])])
def lamp_pairs(d,c,k):
    table=[(j,xy) for j,xy in enumerate(cuts[k][2]['lamps']) if xy]
    j,xy=map(np.asarray,zip(*table))
    t=paired_ends(d).reshape(-1,2,3).mean(axis=1)
    return project(c,t[j],1080,608)-xy
def lum_fit(init):
    def errors(v):
        p=v[len(lum0):].reshape(-1,7)
        d=v[:len(lum0)]
        a=[np.r_[residual(built,q,i).ravel(),lamp_edges(d,q,i).ravel()] for i,q in enumerate(p)]
        return np.hstack(a)
    v=solve(np.r_[lum0,init.ravel()],np.r_[lum_sd,np.tile([.16,.082,.067,1.119,1.373,1.876,1.892],len(init))],errors)
    return v[:len(lum0)],v[len(lum0):].reshape(-1,7)
def lum_report(d,cams):
    print("lum",d.round(4).tolist())
    for fn in [lamp_edges,lamp_pairs]:
        print(fn.__name__)
        combined=[]
        for i,c in enumerate(cams):
            err=np.linalg.norm(fn(d,c,i),axis=1)
            combined.extend(err)
            print(cuts[i][0],err.round(2))
        print("total",len(combined),"median",np.median(combined).round(2),"max",np.max(combined).round(2))

if __name__=="__main__":
    print("joint adjustment",fit()[0].round(4).tolist())
    print("south opening",extra_fit().round(4).tolist())
    poses=cameras(built)
    print('Poses from architectural landmarks alone')
    report(built,poses)
    check_lights(poses)
    dims,final=lum_fit(poses)
    print('Adding eighteen observed endpoints. Measurements and fitted cameras used for rendering.')
    lum_report(dims,final)
    report(built,final)
    extra_report(court)
    cross_check()
    infer(final,built)
