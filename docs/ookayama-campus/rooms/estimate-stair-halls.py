"""Faces of the two B1 stair halls, IMG_1381.MOV in filming order.
1080 x 608, same coordinates and intrinsics convention as estimate-basement.
Plan regularisation from jsme_ktconf16_program2.pdf p.8. A blank point
does not contribute. The two diagrams inside the hall are independent.
"""
from pathlib import Path
import runpy
import numpy as np
library=Path('docs/ookayama-campus/rooms/estimate-basement.py')
if not library.exists():library=Path(__file__).with_name("estimate-basement.py")
lib=runpy.run_path(str(library))
project,intersect,solve=[lib[k] for k in ('project','intersect','solve')]

# Lift lobby. Leaf plane and reveals are separate; x positive towards
# screen left on approach, the control box is east of the sliding doors.
vest=[47.407,49.467,3.677,1.448,48.463,.905,2.10,.154,2.384,
      .195,.135,2.27,2.481,2.028,48.408,2.622,49.589,4.616,50.56,2.325]
vs=[.112,.111,.079,.103,.048,.062,.076,.041,.065,.046,.05,.153,.015,.108,.27,.34,.394,.175,.394,.071]
def lobby(d):
    l,r,y,t,x,w,h,a,z,q,b,j,H,F,u,v,LX,LY,A,B=d
    p={}
    def col(s,t,*heights):return [[s,t,c] for c in heights]
    for side,S,k in [('e',r,1),('w',l,-1)]:
        X=x+k*w/2
        p[side+'in']=col(S,t+a,0,q,z)
        p[side+'front']=col(S,y,0,q,z)
        p[side+'back']=col(S,y-b,0,q,z)
        p[side+'leaf']=col(X,t,0,h)
        p[side+'reveal']=col(X+.019*k,t+a,0,h,h+.046)
    p['line']=col(x,t,0,h)
    p['button']=col(x+w/2+.138,t+a+.018,.865,.988,1.062,1.247,1.46,1.599)
    p['latch']=col(l+.025,j,.995)
    for side,Y in [('cabA',j-.53),('cabB',j),('cabC',j+.53)]:p[side]=col(l+.009,Y,0,1.013,1.979)
    p['spot']=col(u,v,z)
    p['board']=col(l-.305,y+.031,1.283,1.431,1.588)
    p['end']=col(46.474,3.683,0,1.746,2.49)
    p['hose']=col(46.108,3.052,1.277,1.417)
    p['north']=col(46.668,5.718,0,1.746,2.49)
    p['corner']=col(47.40,5.537,0,1.746,2.49)
    p['divider']=col(51.406,5.451,0,2.49)
    p['exitL']=col(54.00,5.484,0,F)
    p['exitR']=col(54.00,3.879,0,F)
    p['exitB']=col(53.712,5.766,1.736)
    p['corrL']=col(51.013,3.558,0,F)
    p['corrR']=col(49.87,3.558,0,F)
    p['bar']=[[LX+i,LY,H] for i in [-.609,0,.609]]
    p['arrow']=col(A,LY,B)
    return p
ev=[
(702.24,[44.174,4.552,1.387,100.,89.,63.5,5.2],{
    "hose":[[855,345],[851,309]],"end":[None,[676,256],[657,94]],
    "north":[None,[225,296]],"corner":[[334,586],[315,306]],
    "wfront":[[654,579],None,[615,177]],"efront":[[591,475],None,[568,248]],
    "eback":[[609,474],[608,454],[586,246]],"board":[[644,344],[644,315],[642,292]],
    "corrL":[[569,442],[557,294]],"corrR":[[589,463],[571,286]],
    "divider":[[417,458],[404,277]],
    "exitL":[[464,416],[458,319]],"exitR":[[541,405],[537,311]],
    "exitB":[[440,324]],"bar":[[484,239],[486,251],[490,263]],"arrow":[[492,271]]
}),
(704.2,[46.501,4.593,1.395,143.,87.,63.,4.1],{
    "efront":[[410,597],None,[347,123]],"eback":[[441,576],[439,540],[382,123]],
    "ein":[[679,459],[677,434],[647,139]],"ereveal":[[750,473],[711,173],[710,167]],
    "eleaf":[[770,464],[732,173]],"spot":[[665,46]],
    "button":[[722,356],[720,337],[717,325],[713,306],[708,277],[707,254]],
    "corrL":[[324,506],[299,244]],"corrR":[[399,566],[338,215]],
    "exitL":[[84,479],[53,300]],"exitR":[[246,436],[236,287]],
    "bar":[[91,49],[107,111],[123,155]],"arrow":[[130,185]]
}),
(705.52,[48.2,4.27,1.36,177.,68.,66.,-6.],{
    "efront":[[133,579]],"eback":[[192,535],[185,465]],"ein":[[445,305],[448,278]],
    "win":[[757,358],[763,328]],"ereveal":[[519,316]],"wreveal":[[666,341]],
    "eleaf":[[535,304]],"wleaf":[[660,325]],"line":[[595,315]],
    "button":[[514,193],[515,174],[516,160],[519,134],[521,96],[524,63]],
    "latch":[[840,218]],"cabA":[[757,357],[802,199]],"cabB":[[780,418]],"cabC":[[822,513],[920,267]]
})]
# Area below the upper flight. The sliding leaf at 707.11 is parked on
# the left, covering the actual doorway, and has an exposed track.
service=[47.75,1.024,2.107,49.695,.978,1.963,1.743,51.573,5.459,
         49.864,7.54,2.721,47.04,8.204,.896,51.421,9.773]
ss=[.085,.114,.079,.145,.103,.093,.043,.129,.19,.345,.565,.198,.179,.352,.141,.115,.283]
def under(d):
    x,w,H,u,b,h,z,X,Y,s,t,q,e,j,r,L,J=d
    p={}
    def col(s,t,*heights):return [[s,t,c] for c in heights]
    for name,i in [('a',-1),('b',1)]:
        p[name]=col(x+i*w*.5,10.684,0,z,H)
        p['s'+name]=col(u+i*b*.5,10.598,0,h-.124,h)
        p['lamp'+name]=col(s,t-i*.603,q)
        p['cart'+name]=col(e+.277,j+i*.486,.136,r)
        p['bin'+name]=col(L-.288,J+i*.266,.073,1.218)
    p['track']=col(u+1.288*b,10.603,.01,h-.124,h)
    p['vent']=col(x,10.661,2.367)
    p['notice']=col(u+.1,10.549,1.306)
    p['handle']=col(u-.426,10.551,1.019)
    p['far']=col(X,10.677,0,z,2.39)
    p['near']=col(51.41,Y,0,2.448)
    p['alarm']=col(u,10.59,2.146)
    return p
bay=[
(707.11,[49.024,4.29,1.388,18,99,64,2.],{
    'a':[[275,536],None,[282,345]],'b':[[364,528],[365,373],[367,343]],
    'vent':[[327,314]],'sa':[[465,520],[464,370],[464,357]],
    'sb':[[550,512],[544,366]],'track':[[615,506],[612,365],[611,351]],
    'notice':[[522,404]],'handle':[[471,432]],'alarm':[[504,339]],
    'far':[[643,504],[632,361]],'lampa':[[548,274]],'lampb':[[582,235]],
    'cartb':[[229,547],[244,451]],'bina':[[643,517],[629,407]]
}),
(708.15,[50.1,4.325,1.403,17,94,65,2.],{
    'a':[[203,475],None,[205,291]],'b':[[293,464],[291,319],[290,288]],
    'vent':[[247,260]],'sa':[[398,460],[391,315],[390,300]],
    'sb':[[481,452],[473,312]],'track':[[553,444],[548,310],[545,296]],
    'notice':[[453,351]],'handle':[[399,378]],'alarm':[[433,285]],
    'near':[None,[851,20]],'far':[[554,445],[547,312]],'lampa':[[447,214]],'lampb':[[430,170]],
    'carta':[[37,526],[32,409]],'cartb':[[143,489],[162,396]],'bina':[[559,461],[543,391]]
})]
# Lower flight from below. Tread indices count back from the landing.
# The bottom riser is cropped. Do not infer the total by counting the
# vertical strips that happen to be above the image edge.
def flight(d):
    offset,B,H,u,h,r,v,w,y,z,q,e,j,k,D,x0,x1,front,span,top,wX,wT,wL,wZ,bar=d
    out={}
    for sign,name in [(1,'e'),(-1,'w')]:
        s=37.876+sign*(15.98 if sign>0 else 15.94)
        a=6.225 if sign>0 else 6.195
        b=10.795 if sign>0 else 10.775
        for i in range(16):
            Y=b-(b-a)*i/15
            Z=(16-i)/6+.008
            out[name+str(i)]=[[s-sign*(2.03+offset),Y,Z],[s-sign*B,Y,Z]]
        out[name+'rim']=[[s-sign*2.036,b-.039,3.612],[s-sign*2.028,a,.981]]
        out[name+'bar']=[[s-sign*.202,b,3.479],[s-sign*.202,a-.263,h+.019],[s-sign*.202,a-u,h]]
        out[name+'head']=[[s-sign*.118,b,3.65],[s-sign*.118,a-.118,.98],[s-sign*.118,a-u,.98]]
        s0=13.65 if sign>0 else 13.61
        out[name+'lamp']=[[37.876+sign*X,13.176,H] for X in [s0-bar/2,s0,s0+bar/2]]
    out['wh']=[[x1,y,top] for y in (front,front+span)]
    out['whL']=[[x0,y,top] for y in (front,front+span)]
    out['wsill']=[[wX,y,wZ] for y in (wT,wT+wL)]
    out['elip']=[[53.722,5.949,2.426],[53.722,7.182,3.049]]
    out['plate']=[[53.712,j,k]]
    out['guide']=[[53.705,v+d,Z] for d in [.121,-.121] for Z in [w,w+D]]
    out['joint']=[[53.706,y,z],[53.706,y-.066,2.843]]
    out['sill']=[[s,t,e] for s,t in [(53.881,9.061),(53.881,9.794)]]
    # Corner of the front upright on this side (708.15 / 709.13).
    # Two samples on the same infinite vertical line. Their heights
    # are arbitrary. Only perpendicular image residuals are scored.
    out['return']=[[51.426,5.459,h] for h in (1.23,1.73)]
    out['right']=[[53.723,5.527,r],[53.723,5.517,q]]
    return out
initial=[0,.117,5.339,.506,.791,.984,6.24,1.325,6.659,1.349,2.047,3.191,5.88,1.803,.373]
stdev=[.034,.032,.273,.228,.083,.051,.199,.096,.315,.096,.098,.236,.164,.12,.039]
initial.extend([22.057,24.173,6.72,.414,3.098,22.055,8.968,1.075,3.25,1.236])
stdev.extend([.056,.066,.137,.108,.145,.069,.24,.179,.212,.184])
stairs=[
 (709.13,[51.53,4.68,1.419,38.,96.,65.,6.8],{
    'e0':[[312,270],[453,272]],'e1':[None,[467,280]],'e2':[None,[477,288]],
    'e3':[None,[490,297]],'e4':[None,[504,307]],'e5':[None,[519,319]],'e6':[None,[534,331]],
    'e7':[None,[555,345]],'e8':[None,[576,361]],'e9':[None,[595,378]],
    'e10':[None,[623,400]],'e11':[None,[652,427]],'e12':[None,[690,461]],
    'e13':[None,[733,513]],'e14':[None,[789,569]],
    'erim':[[298,196]],'ehead':[[448,194],[877,412],[995,418]],
    'ebar':[[450,213],[907,496],[955,507]],
    'plate':[[911,221]],'guide':[[800,331],[796,267],[850,324],[843,256]],
    'joint':[[766,345],[740,88]],'elip':[[847,104],[632,108]],'sill':[[532,191],[487,224]],
    'return':[[128,555],[146,34]],'right':[[996,422],[972,166]],'elamp':[None,[278,133]]
 }),
 (710.18,[52.317,5.1,1.381,26.,114.,65.,10.],{
    'e0':[[350,423],[516,406]],'e1':[[348,432],[523,414]],'e2':[[346,443],[531,423]],
    'e3':[[343,456],[541,432]],'e4':[[340,472],[552,445]],'e5':[[334,491],[563,458]],
    'e6':[[328,510],[578,473]],'e7':[[319,534],[595,491]],'e8':[[310,562],[607,511]],
    'e9':[[300,596],[632,538]],'e10':[None,[657,567]],'e11':[None,[696,601]],
    'erim':[[352,355]],'ehead':[[510,336]],'ebar':[[509,348]],
    'plate':[[998,286]],'guide':[[886,482],[850,376],[966,468],[923,355]],
    'joint':[[825,459],[721,150]],'elip':[[828,141],[630,209]],'sill':[[560,310],[528,358]],
    'elamp':[None,[345,296]]
 }),
 (660.65,[23.423,5.198,1.472,33.,112.,65.,6.6],{
    'w0':[[328,397],[85,425]],'w1':[[334,408],[76,441]],'w2':[[339,422],[61,456]],
    'w3':[[347,438],[49,475]],'w4':[[355,455],[32,495]],'w5':[[366,476],[13,516]],
    'w6':[[378,496]],'w7':[[399,519]],'w8':[[417,546]],'w9':[[441,578]],
    'wh':[[526,119],[488,169]],'wrim':[[320,322]],'wbar':[[86,339]],'wlamp':[None,[313,264]]
 }),
 (660.08,[22.39,5.071,1.536,8.,102.,64.,1.],{
    'w0':[[490,477],[313,500]],'w1':[[502,487],[308,510]],'w2':[[511,498],[303,519]],
    'w3':[[522,511],[299,532]],'w4':[[532,524],[296,546]],'w5':[[545,540],[291,561]],
    'w6':[[559,557]],'w7':[[576,581]],'wrim':[[486,410]],'wbar':[[318,432]],
    'wlamp':[[499,352],[463,354],[428,355]],
    'wh':[[701,237],[661,274]],'whL':[[217,214],[242,267]],'wsill':[[283,391],[306,443]]
 }),
 (660.43,[22.788,5.122,1.512,22.,104.,65.,3.],{
    'w0':[[465,436],[279,462]],'w1':[[473,445],[273,472]],'w2':[[482,455],[267,484]],
    'w3':[[489,467],[261,496]],'w4':[[500,480],[253,510]],'w5':[[512,494],[245,528]],
    'w6':[[521,509]],'w7':[[534,526]],'w8':[[549,553]],'wrim':[[457,366]],'wbar':[[280,391]],
    'wlamp':[[479,309],[442,311],[403,315]],
    'wh':[[652,173],[620,218]],'whL':[[77,150],[126,211]],'wsill':[[217,356],[260,407]]
 })]
# The second service bay is viewed obliquely from the corridor towards
# the north-east, then walking back towards the B35 directory.
westbase=[26.644,6.124,8.081,1.298,1.991,25.789,1.015,2.087,
          26.164,6.391,24.148,5.873,3.648,22.895,1.048,1.383,25.573,4.658,
          25.4,1.941,24.763,.933,.851,25.447,21.755,5.507,1.986,27.262,4.39,29.053,5.574,6.054,2.143]
westtau=[.126,.131,.321,.137,.106,.167,.099,.084,.163,.339,.054,.118,.09,.166,.141,.109,.52,.248,
         .139,.096,.108,.109,.076,.096,.131,.141,.12,.243,.1,.109,.116,.076,.091]
def west(d):
    x,y,t,b,h,X,w,H,s,T,v,l,j,f,a,z,L,u,p,k,S,A,q,U,C,V,O,I,J,P,Y,K,Z=d
    g={}
    def col(a,b,*h):return [[a,b,c] for c in h]
    for key,i in [('a',-1),('b',1)]:
        g[key]=col(X+i*w/2,10.716,0,1.746,H)
        g['side'+key]=col(x,t-i*b/2,0,h)
        g['mid']=col(x-.03,t,0,.989,h)
        g['end'+key]=col(27.247+i*1.021,3.434,0,2.136)
        g['sign'+key]=col(S-i*A/2,3.633,q,1.552,1.68)
        g['top'+key]=col(U-i*.236,3.633,1.289,1.674)
        g['under'+key]=col(U-i*.196,3.633,q,1.281)
        g['fire'+key]=col(f-a*i,j,.014,Z)
        g['label'+key]=col(f-.537*a*i,j+.031,z)
        g['bars'+key]=col(L+i*.6,u,2.48)
    g['screw']=col(f,j+.04,.949,Z)
    g['portal']=col(C,V,0,O)
    g['portalR']=col(C,j,0,O)
    g['fL']=col(C+.779,V,.912,1.392,2.028)
    g['plate']=col(23.817,3.677,0,2.493)
    g['B35']=col(26.055,3.629,1.744)
    g['band']=col(26.212,3.631,1.745)
    g['cap']=col(p,3.633,k)
    g['face']=col(x,y,0,.144,2.475)
    g['base']=col(P,K,0,1.747)
    g['pier']=col(P,Y,0,1.746,2.49)
    g['riser']=col(P-.229,K-.1,.156,.736)
    g['cheek']=col(v,l,0,2.468)
    g['foot']=col(23.941,6.197,.962)
    g['intercom']=col(I,J,.014)
    g['vent']=col(27.247,3.397,2.334)
    g['ring']=col(s,T,.012)

    return g
wsteps=[
(657.9,[20.332,4.741,1.466,106.,87.,63.5,3.],{
    'portal':[None,[264,138]],'portalR':[None,[878,129]],
    'fL':[[367,482],[338,381],[357,218]],
    'screw':[[708,412],[681,212]],'labela':[[628,323]],'labelb':[[765,324]],
    'firea':[[627,489],[604,268]],'fireb':[None,[870,142]],
    'plate':[[598,475],[573,229]],'riser':[[391,423],[389,385]],
    'base':[[399,421],[383,331]],'pier':[[438,429],[426,325],[426,292]],
    'enda':[[567,437],[548,286]],'endb':[[542,415],[530,296]],
    'barsa':[[482,259]],'barsb':[[485,243]],'intercom':[[495,435]]
}),
(658.5,[21.349,4.659,1.42,121.,89.,65.,2.2],{
    'face':[[132,453],[130,439]],'cheek':[[102,561],[94,147]],
    'base':[[168,410],[162,287]],'riser':[[172,411],[170,363]],
    'pier':[[235,417],[234,286],[233,262]],
    'enda':[[405,427],[397,257]],'endb':[[370,399],[375,267]],
    'barsa':[[317,192]],'barsb':[[311,207]],
    'firea':[[482,508],[475,233]],'fireb':[None,[948,17]],
    'labela':[[502,303]],'labelb':[[732,311]],
    'screw':[[617,425],[606,145]],'intercom':[[318,426]]
}),
(659.48,[22.432,4.945,1.455,80.,90.,64.,5.5],{
    'foot':[[535,427]],'cheek':[[598,598],[550,126]],
    'face':[[629,450],[627,441],[602,207]],
    'base':[[658,412],[642,283]],'riser':[[656,403],[652,355]],
    'pier':[[715,412],[696,276],[689,243]],
    'enda':[[970,476],[933,194]],'endb':[[887,419],[869,220]],
    'barsa':[[806,112]],'barsb':[[784,163]],'intercom':[[817,446]],
    'band':[[952,230]],'cap':[[981,190]]
}),
(661.62,[24.236,5.304,1.395,64.,88.,66.,10.],{
    'b':[None,[183,321],None],'sidea':[[344,485],[305,285]],'sideb':[[466,501],[420,258]],
    'mid':[[398,492],[382,370],[357,274]],'face':[[673,528],[672,512],[597,84]],
    'riser':[[720,421],[706,343]],'base':[[716,428],[690,217]],
    'pier':[[827,428],[794,204],[788,104]],'ring':[[590,584]]
}),
(661.96,[24.672,5.233,1.442,63.,84.,66.,9.],{
    'b':[[191,457],[153,284],[147,268]],
    'sidea':[[320,451],[275,246]],'sideb':[[442,477],[388,216]],'mid':[[373,462],[352,332],[326,232]],
    'face':[[650,517],[649,499],[580,14]],'riser':[[712,394],[704,310]],
    'base':[[718,401],[690,179]],'pier':[[833,411],[810,158],[798,61]],'ring':[[556,574]]
}),
(661.81,[24.27,4.918,1.436,59.,84.,65.,8.2],{
    'a':[[64,509],None,[9,309]],'b':[[222,461],[182,289],[178,282]],
    'sidea':[[347,459],[302,260]],'sideb':[[467,483],[415,230]],'mid':[[401,472],[379,347],[355,246]],
    'face':[[676,519],[671,497],[599,35]],'riser':[[741,403],[732,316]],
    'base':[[744,412],[711,190]],'pier':[[846,414],[819,172],[811,91]],
    'ring':[[587,574]]
}),
(662.89,[25.414,4.643,1.372,192.,89.,64.,7.4],{
    'signa':[[608,485],[595,161],[594,110]],'signb':[[1036,489],[1063,118],[1066,59]],
    'topa':[[380,276],[357,149]],'topb':[[556,270],[542,129]],
    'undera':[[409,489],[398,285]],'underb':[[556,493],[546,275]],
    'B35':[[158,121]],'band':[[126,131]],'cap':[[408,9]]
}),
(668.68,[25.592,4.817,1.537,159.,92.,65.,5.3],{
    'enda':[None,[508,234]],'endb':[None,[154,319]],
    'band':[[518,360]],'B35':[[548,355]],'cap':[[799,245]],
    'topa':[[757,515],[730,386]],'topb':[[991,525],[983,357]],
    'undera':[None,[782,535]],'underb':[None,[981,548]],'vent':[[293,215]]
})]
dev=np.array([.408,.454,.112,11.,9.,4.823,5.334])
def err(c,p,o,log=False):
    marks=[(key+str(j),p[key][j],pt) for key,q in o.items() for j,pt in enumerate(q) if pt is not None]
    diff=project(c,np.array([m[1] for m in marks]),1080,608)-np.array([m[2] for m in marks])
    if 'return' in o:
        i=[j for j,m in enumerate(marks) if m[0].startswith('return')]
        u,v=project(c,np.asarray(p['return']),1080,608)
        normal=(v-u)[::-1]*[1.,-1.]/max(1e-7,np.linalg.norm(v-u))
        diff[i]=np.outer(diff[i]@normal,normal)
    if log:
        dist=np.linalg.norm(diff,axis=1)
        print(log,c.round(4).tolist(),len(dist),'median,max',*np.round([np.median(dist),dist.max()],2))
        print(' '.join('%s[%d,%d]'%(m[0],round(q[0]),round(q[1])) for m,q,z in zip(marks,diff,dist) if z>10))
    return diff.ravel()
def fit(model,cuts,d,tau,built=None):
    n=len(d)
    def adj(d):
        p=model(d)
        return np.vstack([solve(c,dev,lambda v:err(v,p,o)) for _,c,o in cuts])
    def e(v):
        p=model(v[:n])
        return np.concatenate([err(c,p,o) for (_,_,o),c in zip(cuts,v[n:].reshape(-1,7))])
    qi=adj(d)
    a=solve(np.r_[d,qi.ravel()],np.r_[tau,np.tile(dev,len(cuts))],e)
    print("fit",a[:n].round(4).tolist())
    if built is None:built=a[:n]
    for (sec,_,o),cam in zip(cuts,adj(built)):err(cam,model(built),o,sec)

# Design coordinates, rounded to the model. Some are references rather
# than a specific mesh corner: e.g. the B35 threshold is placed within
# the width of its reveal. Stairs use the nominal level split. Reporting
# the fit at these fixed dimensions avoids credit for unconstrained moves.
vestModel=[47.342,49.465,3.615,1.255,48.406,.922,2.09,.212,2.427,.201,
           .183,2.15,2.481,2.024,48.268,2.611,49.735,4.534,50.472,2.384]
storeModel=[47.718,.987,2.107,49.89,1.042,1.987,1.746,51.445,5.45,
            50.061,7.892,2.522,47.,8.626,.984,51.361,9.743]
stepsModel=[0,.118,5.354,.501,.693,.982,6.127,1.344,6.416,
            1.39,2.024,3.25,5.766,1.736,.32,
            22.05,24.176,6.627,.382,2.966,22.055,8.753,1.112,3.18,1.262]
westModel=[26.694,6.113,8.331,1.402,1.857,25.81,1.092,1.87,
           26.197,6.352,24.17,5.823,3.755,22.307,1.276,1.419,25.461,4.563,
           25.436,1.943,24.515,.996,.743,25.331,21.036,5.507,2.048,
           27.018,4.389,28.59,5.39,6.115,2.127]
if __name__=='__main__':
    for fn,cuts,d,tau,built in [(west,wsteps,westbase,westtau,westModel),
                               (lobby,ev,vest,vs,vestModel),
                               (under,bay,service,ss,storeModel),
                               (flight,stairs,initial,stdev,stepsModel)]:
        print(fn.__name__)
        fit(fn,cuts,d,tau,built)
