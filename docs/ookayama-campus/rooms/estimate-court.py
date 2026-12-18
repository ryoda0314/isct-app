"""B1 court at Entrance 8. Coordinates in the axes of estimate-basement.py.
Scale from the building and path plan in ktconf16 p.8. Fit heights,
positions and the old stair profile against two passes in IMG_1381.MOV.
All observations are (x,y) on 1080x608 JPEG extracts, in pixels.
"""
from pathlib import Path
import runpy
import numpy as np
library=Path('docs/ookayama-campus/rooms/estimate-basement.py')
if not library.exists():library=Path(__file__).with_name("estimate-basement.py")
lib=runpy.run_path(str(library))
project,intersect,solve=[lib[k] for k in ('project','intersect','solve')]

# Origin is the intersection of the central axis and the top straight
# nosing in the floor plan. +x toward B32, +y toward B38. Lower grade.
origin=[37.891,-10.323,29.75]
# Top platform height, top radius, radial pitch, pitch of rectangular treads,
# lower deck edge, soffit, concrete post line and width/depth, post offsets,
# outer arch wall, entrance arch wall, spring of arches, width of lower
# portal, radius/height of circular border, centre, ramp position/size,
# arch depth, half width of recess, difference between arch springs.
prior=np.array([.715,2.314,.304,.302,-.495,3.96,-4.755,.685,.411,2.817,
                5.606,1.26,2.882,2.13,1.514,.822,.245,0.,0.,-.21,1.407,2.82,.795,2.75,.027])
sigma=np.array([.032,.093,.025,.023,.364,.244,.302,.064,.08,.161,
                .138,.162,.178,.176,.151,.089,.065,.071,.134,.095,.106,.15,.086,.122,.22])
def model(d):
    H,R,r,t,edge,L,P,w,depth,inset,end,outer,mouth,head,half,ring,rim,dx,dy,ramp,width,start,thick,wing,rise=d
    marks={}
    circles={}
    for i in range(5):
        radius=R+i*r
        distance=np.sqrt(radius**2-(i*t)**2)
        top=H*(5-i)/5
        bottom=H*(4-i)/5
        for sign,key in [(-1,"w"),(1,"e")]:
            marks[key+str(i)]=[[sign*distance,-t*i,z] for z in [top,bottom]]
            marks[key+'end'+str(i)]=[[sign*7.36,-t*i,z] for z in [top,bottom]]
        circles["step"+str(i)]=(0.,0.,radius,top)
        circles["rise"+str(i)]=(0.,0.,radius,bottom)
    marks['centre']=[[dx,dy,H+rim],[dx,dy,H],[dx,dy,H+.247]]
    circles["lip"]=(dx,dy,ring,H+rim)
    circles["base"]=(dx,dy,ring,H)
    circles["soil"]=(dx,dy,.65*ring,H+rim)
    for s,key in [(-1,'w'),(1,'e')]:
        for j,k in enumerate([inset,end]):
            # Top edges left to right, bottom left to right from the
            # door looking out. Then the same on the southern face.
            marks[key+"post"+str(j)]=[
              [s*k+b*w/2,P+a*depth/2,z] for a in [1,-1] for z in [L,0] for b in [1,-1]]
        marks[key+"core"]=[[s*6.078,-8.796,z] for z in (L,0)]
        # Seen from the west at 137.18, from east at 122.84
        marks[key+"corner"]=[[s*wing,outer,z] for z in [H,H+head]]
        marks[key+"join"]=[[s*wing,mouth,z] for z in [H,H+head]]
        marks[key+"central"]=[[s*half,mouth,z] for z in [H,H+head]]
        marks[key+"inner"]=[[s*half,mouth+thick,z] for z in [H,H+head]]
        for k,x in enumerate([4.073,7.11,8.124,11.078]):
            marks[key+'edge'+str(k)]=[[s*x,outer,z] for z in [H,H+head+rise]]
        marks[key+"outer"]=[[s*7.862,0.,H],[s*7.862,-1.279,H],[s*7.862,-1.279,0]]
        marks[key+"bridge"]=[[s*2.459,mouth,L],[s*2.459,edge,L]]
        marks[key+"roof"]=[[s*6.769,edge,L]]
        # Front corners of the entry plate. Only the west leaf is open.
        marks[key+'mat']=[[ramp+s*width*.5,start,H+.009]]
        marks[key+'door']=[[s*.977,5.581,z] for z in [.85,2.794,3.408]]
    marks["mid"]=[[0,mouth,H+head+half]]
    for i,axis in enumerate([4.073+1.519,8.124+1.477]):
        for s,key in [(-1,'w'),(1,'e')]:
            marks[key+"crown"+str(i)]=[[s*axis,outer,H+head+rise+(1.519 if not i else 1.477)]]
    marks['middle']=[[.026,5.581,z] for z in [.85,2.794,3.408]]
    circles["arch"]=(0.,H+head,half,mouth)
    circles["inner"]=(0.,H+head,half,mouth+thick)
    return marks,circles

# Lines sampled on a projected arc are constrained normal to the arc
# only. This lets each digitised sample slide around its horizontal rim.
def arc_distance(camera,xy,params,vertical=False):
    x,y,r,z=params
    xy=np.asarray(xy,float)
    def dist(pts):
        q=intersect(camera,pts,z,1)[:,[0,2]]-[x,y] if vertical else intersect(camera,pts,z,2)[:,:2]-[x,y]
        return np.linalg.norm(q,axis=1)-r
    r0=dist(xy)
    gx=dist(xy+[.12,0])-r0
    gy=dist(xy+[0,.12])-r0
    return .12*r0/np.sqrt(1e-9+gx*gx+gy*gy)
cuts=[
(123.41,[3.87,-3.196,1.52,315,82,63,7],{
 'e0':[[781,333],[783,354]],'e1':[[797,374],[798,399]],
 'e2':[[815,425],[818,458]],'e3':[[830,489],[836,527]],'e4':[[850,578]],
 'centre':[[570,287],[573,307]],
 'wcorner':[[527,305]],'ecorner':[[977,284]],
 'wcentral':[[694,276],[676,126]],'winner':[[727,274]],'ecentral':[[876,258],[848,78]],
 'mid':[[763,12]],
 'wedge0':[[500,303],[490,203]],'wedge1':[[465,309],[458,208]],
 'wcrown0':[[473,150]],'wcrown1':[[434,191]],
 'wouter':[[414,323],[374,330],[374,357]],
 'wbridge':[[601,108],[436,116]],'wroof':[[371,203]]
},{
 'lip':[[509,321],[554,303],[632,291],[642,296],[600,313],[540,320]],
 'base':[[510,337],[559,342],[635,317]],
 'step0':[[348,389],[432,397],[527,391],[735,344]],
 'step1':[[315,419],[420,439],[512,436],[743,384]],
 'step2':[[282,455],[372,479],[493,481],[733,448]],
 'step3':[[244,505],[395,548],[541,541],[755,509]],
 'step4':[[205,561],[321,604],[735,609]]
}),
(137.18,[-4.34,-2.6,1.291,50.31,86,68,7.62],{
 'w0':[[570,405],[571,424]],'w1':[[590,434],[592,453]],
 'w2':[[613,467],[614,489]],'w3':[[645,508],[648,537]],'w4':[[688,562],[694,596]],
 'centre':[[650,344],[652,358]],
 'ecorner':[[630,343]],'wcorner':[[399,416]],
 'einner':[[472,367]],'ecentral':[[504,364],[493,251]],
 'wedge0':[[228,443],None],
 'eedge0':[[651,344],[640,248]],'ecrown0':[[651,202]],'ecrown1':[[685,226]],
 'mid':[[429,166]],
 'epost0':[[958,114],[997,103],[994,395],[1038,394]],
 'epost1':[[918,164],[944,156],[949,373],[977,373]],
 'ebridge':[[537,200],[692,167]],'eroof':[[737,219]],
 'eouter':[[737,339],[791,327],[801,355]]
},{
 'lip':[[596,354],[649,346],[707,342],[713,348],[653,356],[603,358]],
 'base':[[596,371],[650,378],[711,366]],
 'step0':[[604,405],[698,398],[801,388],[883,368]],
 'step1':[[598,435],[694,432],[832,409],[924,385]],
 'step2':[[631,469],[745,465],[871,435],[969,402]],
 'step3':[[654,507],[848,495],[945,456],[1019,428]],
 'step4':[[708,562],[831,553],[1023,494],[1076,478]]
}),
(138.74,[-3.097,-1.437,1.461,52.29,83,67,6.36],{
 'w0':[[529,451],[532,486]],'w1':[[578,527],[582,562]],
 'centre':[[627,310],[629,330]],
 'ecorner':[[582,316]],'wcorner':[[200,493]],
 'ecentral':[[425,341],[405,222]],'einner':[[383,343]],
 'eedge0':[[597,295],[586,192]],'ecrown0':[[601,128]],
 'ecrown1':[[637,162]],'mid':[[307,63]],
 'epost0':[None,None,[1015,343],[1065,343]],
 'epost1':[None,None,[941,315],[969,314]],
 'ebridge':[[452,124],[655,73]],'eroof':[[691,151]],
 'eouter':[[700,282],[746,279],[748,307]]
},{
 'lip':[[552,330],[605,314],[682,310],[710,315],[657,332],[568,337]],
 'base':[[552,351],[620,361],[704,343]],
 'step0':[[566,451],[694,444],[805,427],[962,390],[990,354]],
 'step1':[[593,527],[759,514],[960,459],[1064,395]]
}),
(140.24,[-2.882,-.162,1.775,69,89,64,12.3],{
 'centre':[[805,371],[811,405]],
 'ecorner':[[688,349]],
 'ecentral':[[496,404],[451,226]],'wcentral':[[264,521],[198,209]],
 'einner':[[447,402]],'mid':[[297,93]],
 'eedge0':[[704,318],[688,183]],'ecrown0':[[675,120]],
 'ebridge':[[509,139],[754,31]],'eroof':[[779,136]],
 'emat':[[469,418]],'wmat':[[339,484]]
},{
 'lip':[[683,406],[744,375],[878,353],[950,362],[966,378],[903,409],[800,426],[704,425]],
 'base':[[693,449],[812,476],[959,455]],
 'soil':[[727,396],[792,371],[897,374],[876,394],[750,411]]
}),
(687.64,[.129,2.661,2.12,186.49,75,64,4.36],{
 'centre':[[550,393]],
 'epost0':[[167,50],[242,48],[247,378],[306,373],None,[259,54],None,[318,363]],
 'epost1':[None,[24,55],None,[118,393],None,[44,57],None,[139,383]],
 'wpost0':[[706,34],[767,31],[702,330],[752,323],[691,44],None,[688,323]],
 'wpost1':[[861,29],[919,21],[842,315],[889,311],None,None,[818,307]],
 
},{
 'lip':[[422,427],[463,394],[561,362],[655,374],[698,414],[666,461],[583,494],[477,481],[433,453]],
 'base':[[434,489],[490,530],[595,542],[655,512],[705,451]],
 'soil':[[467,424],[498,395],[575,373],[643,397],[618,440],[563,457],[507,450]],
 'step0':[[139,467],[238,412],[330,368],[500,328],[620,323],[744,341],[884,373]]
}),
(688.15,[.057,2.482,2.176,215.6,75,63,-4.9],{
 'centre':[[296,478]],
 
 'wpost0':[[444,62],[497,69],[464,355],[509,348],[427,69],None,[449,346]],
 'wpost1':[[572,89],[613,95],[578,323],[607,321],[558,96],None,[561,319]]
},{
 'lip':[[53,602],[90,534],[217,454],[364,419],[438,441],[481,484],[458,538],[382,596]],
 'base':[[468,566],[482,493],[436,599]],'soil':[[157,585],[152,545],[238,466],[371,439],[410,468],[412,511],[342,561],[237,595]],
 'step0':[[4,473],[101,427],[234,381],[404,359],[551,360],[621,372]]
}),
(141.45,[-1.78,.181,2.068,32.7,89.4,65,13.12],{
 'ecentral':[[799,494]],'einner':[[725,483]],'ejoin':[[888,449]],
 'edoor':[[565,449],[541,314],[534,264]],'middle':[[505,469],[473,314],[467,269]],
 'wmat':[[594,595]],'emat':[[749,517]],'mid':[[567,106]]
},{
 "arch":[[452,188],[477,153],[528,114],[598,108],[668,142],[720,207],[743,287]],
 "inner":[[451,193],[479,163],[539,146],[614,179],[670,248],[693,331]]
}),
(142.21,[-1.18,.602,2.216,24.2,90.3,64,9.6],{
 'ecentral':[[923,549]],'einner':[[818,518]],'ejoin':[[1068,495]],
 'edoor':[[627,446],[606,285],[598,242]],'middle':[[554,467],[529,291],[522,246]],
 'emat':[[856,579]],'mid':[[601,22]]
},{
 "arch":[[446,194],[466,130],[505,74],[575,28],[668,29],[747,71],[801,142],[837,217],[850,275]],
 "inner":[[447,180],[480,132],[543,94],[613,93],[692,140],[753,208],[778,282]]
}),
(142.86,[-.456,1.043,2.213,12.85,90.5,64,4.19],{
 'ecentral':[[1023,568]],'einner':[[893,510]],
 'edoor':[[666,452],[651,256],[645,206]],'middle':[[577,471],[556,261],[549,211]],
 'wdoor':[[473,486],[463,267],[455,214]]
},{
 "inner":[[398,213],[416,142],[448,81],[495,33],[563,7],[640,6],[699,24],[755,61],[811,135],[846,233]]
})]

dev=np.array([.552,.551,.243,10.,8.,7.17,6.1])
def err(d,cam,i,verbose=False):
    marks,circles=model(d)
    tags=[];src=[];dst=[]
    for key,p in cuts[i][2].items():
        for j,q in enumerate(p):
            if q:
                src.append(marks[key][j]);dst.append(q)
                tags.append(key+str(j))
    xy=project(cam,np.asarray(src),1080,608)-np.asarray(dst)
    gaps=np.linalg.norm(xy,axis=1)
    if verbose:
        print(cuts[i][0],cam.round(4).tolist(),len(xy),'median,max',np.median(gaps).round(2),gaps.max().round(2))
        print(" ".join(k+str(e.round().astype(int).tolist()).replace(' ','') for k,p,e in zip(tags,gaps,xy) if p>21.))
    r=[];output=[]
    for key,p in cuts[i][3].items():
        a=arc_distance(cam,p,circles[key],key in ('arch','inner'))
        r.extend(a)
        if verbose:output.append(key+':'+str(np.median(a).round(1)))
    if verbose:print('rims:',len(r),np.median(np.abs(r)).round(1),np.max(np.abs(r)).round(1)," ".join(output))
    return np.r_[xy.ravel(),r]
def adjust(d):
    return np.vstack([solve(np.array(c),dev,lambda v:err(d,v,i)) for i,(_,c,*_) in enumerate(cuts)])
def report(d,c):
    print("dimensions",d.round(4).tolist())
    for i,w in enumerate(c):err(d,w,i,True)

def joint(d,ps):
    # Include the path plan as a prior. The handrail line on it is
    # not a dimensioned survey, particularly the north end of the deck.
    n=len(d)
    def f(v):
        return np.hstack([err(v[:n],w,i) for i,w in enumerate(v[n:].reshape(-1,7))])
    q=solve(np.r_[d,ps.ravel()],np.r_[sigma,np.tile(dev,len(cuts))],f)
    return q[:n],q[n:].reshape(-1,7)

# Rounded section used by the rendered model. Hold it fixed to report
# per-frame residuals. The camera still moves with the operator.
built=np.array([0.775,2.283,0.279,0.271,-0.205,3.751,-4.125,0.754,0.396,2.992,5.177,1.237,2.895,1.904,1.269,0.684,0.224,0,0,-0.046,1.435,2.842,0.65,2.81,0])
if __name__=="__main__":
    print("Final geometry")
    adjusted=adjust(built)
    report(built,adjusted)
    print('Control points on the lecture wall / tactile strip, outside the fit')
    for i,lens,p0,p1 in [
        (4,'reverse',[[683,222]],[[506,320],[636,307]]),
        (5,'oblique',[[435,243]],[[227,372],[445,325]])]:
        cam=adjusted[i]
        print(lens,cuts[i][0],"red",intersect(cam,p0,-8.796,1).round(3))
        print("strip",intersect(cam,p1,.002,2).round(3))
    print("Unrounded joint fit")
    report(*joint(prior,adjust(prior)))
