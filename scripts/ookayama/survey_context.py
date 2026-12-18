"""Build numeric context geometry. No photograph, texture or colour input.

Input directory: 09LD46[4567][456]-lp.las, corresponding -grd25.tif,
exclude.json from context-plan.mjs. Second argument: OSM Overpass JSON.
Dependencies: numpy scipy shapely>=2 laspy pyproj tifffile.
Derived street footprints remain available as open ODbL data in public/.
"""
import json
from math import cos, radians
from pathlib import Path
import sys
import numpy as np
import shapely as sh
import pyproj
import laspy
import scipy.ndimage as nd
import tifffile

CEN=np.array([139.6835,35.6048])
SCALE=np.array([111320*cos(radians(CEN[1])),110950])
CRS=pyproj.Transformer.from_crs(4326,6677,always_xy=True)
BACK=pyproj.Transformer.from_crs(6677,4326,always_xy=True)
LEFT, TOP=-14400, -43200
SIZE=2400

def grid(p):
    a=np.asarray(p)/SCALE+CEN
    x,y=CRS.transform(a[...,0],a[...,1])
    return np.stack([(x-LEFT)*2-.5,(TOP-y)*2-.5],axis=-1)

def local(p):
    a=(np.asarray(p)+.5)*.5
    x,y=BACK.transform(a[...,0]+LEFT,TOP-a[...,1])
    return (np.stack([x,y],axis=-1)-CEN)*SCALE

def layers(directory):
    # Half-metre grid of highest, lowest and multiple returns + bare earth.
    cache=directory/'model.npy'
    if cache.exists():return np.load(cache,mmap_mode="r")
    img=np.full((4,SIZE,SIZE),-100,dtype=np.float32)
    for r in range(4):
        for c in range(3):
            tile="09LD46"+str(r+4)+str(c+4)
            pc=laspy.read(directory/(tile+"-lp.las"))
            i=np.clip(np.floor((np.asarray(pc.x)-LEFT-400*c)*2).astype('int32'),0,799)+c*800
            j=np.clip(np.floor((TOP-300*r-np.asarray(pc.y))*2).astype('int32'),0,599)+r*600
            z=np.asarray(pc.z).astype(np.float32)
            np.maximum.at(img[0],(j,i),z)
            np.maximum.at(img[1],(j,i),-z)
            s=np.asarray(pc.number_of_returns)>1
            np.maximum.at(img[3],(j[s],i[s]),z[s])
            h=tifffile.imread(directory/(tile+'-grd25.tif'))
            h[h<0]=np.nan
            img[2,r*600:(r+1)*600,c*800:(c+1)*800]=np.nanmean(h.reshape(600,2,800,2),axis=(1,3))
    img[1]*=-1
    np.save(cache,img)
    return img

def sample(poly):
    shape=sh.Polygon(grid(poly.exterior.coords)).buffer(-1.4)
    if shape.is_empty:return
    x0,y0,x1,y1=np.round(shape.bounds).astype(int)
    if x1<0 or y1<0 or x0>=SIZE or y0>=SIZE:return
    x,y=np.meshgrid(np.arange(max(0,x0),min(SIZE,x1+1)),np.arange(max(0,y0),min(SIZE,y1+1)))
    inside=sh.contains_xy(shape,x,y)
    if np.sum(inside)>6:return y[inside],x[inside]

def mask(geometries, xy):
    # Avoid a complex union containing thousands of tiny slivers.
    if not geometries or not len(xy):return np.ones(len(xy),bool)
    candidates=sh.STRtree(geometries)
    found=candidates.query(sh.points(xy),predicate="intersects")
    keep=np.ones(len(xy),dtype=bool)
    keep[found[0]]=False
    return keep

def buffered(items):
    return [sh.LineString(p).buffer(width) for p,width in items if len(p)>1]

def rectangles(shape):
    # Only choose a hip/gable for approximately rectangular footprints.
    # Orient the ridge along the longer dimension.
    if len(shape.exterior.coords)!=5:return 0
    xy=np.asarray(shape.exterior.coords)
    v=xy[1:]-xy[:-1]
    u=v/np.maximum(.01,np.linalg.norm(v,axis=1))[:,None]
    if np.max(np.abs((u*np.roll(u,1,axis=0)).sum(axis=1)))>.25:return 0
    return 1 if np.linalg.norm(v[0])>=np.linalg.norm(v[1]) else 2

def buildings(osm,ex,arrays,campus):
    hi,lo,d,m=arrays
    elems=osm["elements"]
    nodes={i['id']:([i['lon'],i['lat']]-CEN)*SCALE for i in elems if i['type']=="node"}
    existing=[sh.Polygon(r).buffer(.35) for r in ex["bld"] if len(r)>=3]
    lanes=buffered(ex["asphalt"]+[[p,1.0] for p in ex['paths']]+[[p,2.0] for p in ex["rail"]])
    near=campus.buffer(165,quad_segs=4)
    border=campus.buffer(465,quad_segs=5)
    exclusion=sh.STRtree(existing+lanes)
    taken=sh.STRtree([campus.buffer(.6)]+existing)
    all_geo=[]
    rows=[]
    for e in elems:
        t=e.get('tags',{})
        if e['type']!="way" or t.get('building','no') in ('no','roof','construction','ruins','train_station'):continue
        if not all(k in nodes for k in e['nodes']):continue
        if len(e['nodes'])<4 or e['nodes'][0]!=e['nodes'][-1]:continue
        p=sh.Polygon([nodes[k] for k in e["nodes"]]).simplify(.23)
        if not p.is_valid or p.is_empty or p.area<12 or p.area>5900:continue
        mid=p.centroid
        if not sh.contains(border,mid):continue
        if len(taken.query(mid,predicate="intersects")) or p.intersects(campus):continue
        if len(exclusion.query(p.buffer(-.15),predicate="intersects")):continue
        # First priority is the surveyed form. Only the unmeasured fringe
        # uses a neutral massing estimate derived from levels and plan area.
        ix=sample(p)
        height=ground=variation=None
        valid=False
        if ix is not None:
            heights=hi[ix]
            z=heights[(heights>0)&(m[ix]<0)]
            if len(z)<15:z=heights[heights>0]
            terrain=d[ix]
            if len(z)>8 and np.isfinite(terrain).any():
                low,midz,upper=np.percentile(z,[15,55,89])
                ground=round(float(np.nanmedian(terrain)),1)
                height=upper-ground
                variation=upper-low
                if height<2.25 or midz-ground<1.55:continue
                if height>49:height=midz-ground
                if variation>4.3 and midz-ground>2.5:height=midz-ground+.5
                valid=2.2<height<65
        if not valid:
            try:height=float(t.get("height", str(float(t['building:levels'])*3.12)))
            except (KeyError,ValueError):
                try:height=float(t['height'])
                except (KeyError,ValueError):height=6.9+(e['id']%8)*.36 if p.area<145 else min(24,8.6+np.sqrt(p.area)*.27+(e['id']%3)*2.14)
        rect=rectangles(p)
        if not rect and p.area<155:
            rect_shape=p.minimum_rotated_rectangle
            if p.area>.945*rect_shape.area:
                p=rect_shape
                rect=rectangles(p)
        house=height<13.8 and p.area<185
        pitch=0.
        if rect and house and (variation is not None and .64<variation<3.98 or variation is None and e["id"]%5):
            pitch=min(height*.3,2.55,max(.8,(variation or 1.05)*1.32))
        # Decimetre units; one ring and no names, addresses or building use.
        flat=np.rint(np.array(p.exterior.coords[:-1])*10).astype(int).flatten().tolist()
        if not sh.Polygon(np.asarray(flat).reshape(-1,2)).is_valid:continue
        detail=2 if near.intersects(p) else 1
        code=detail if valid else -detail
        rows.append([round(float(height)*10),round((ground or 0)*10),round(pitch*10)*(1 if rect==1 else -1),code,*flat])
        all_geo.append(p)
    return rows,all_geo

def canopy(ex,arrays,all_geo,campus):
    hi,lo,d,m=arrays
    H=np.nan_to_num(np.clip(hi-d,0,28))
    # Buildings have a uniform top, trees have multiple significant echoes
    # well above grade and rapidly changing surface height around a peak.
    leaf=(m>d+1.7)&(H>3.5)&((hi-lo>1.3)|(hi-m<1.))
    density=nd.uniform_filter(leaf.astype('f'),size=9,mode='constant')
    rough=nd.uniform_filter(((hi-lo>1.35)&(H>2.4)).astype('f'),size=9,mode="constant")
    score=nd.gaussian_filter(H*(.22+.78*leaf),sigma=1.98)
    peaks=(score==nd.maximum_filter(score,size=9))&(density>.35)&(score>3.55)&(rough>.22)
    y,x=np.nonzero(peaks)
    q=local(np.stack([x,y],axis=-1))
    roads=buffered(ex["streets"]+ex["asphalt"]+[[p,1.22] for p in ex["paths"]]+[[p,2.65] for p in ex["rail"]])
    walls=[sh.Polygon(r).buffer(1.05) for r in ex["bld"] if len(r)>=3]+[p.buffer(1.12) for p in all_geo]
    other=[sh.Polygon(r).buffer(.75) for r in ex["pitch"]+ex["water"]]
    other+=[sh.Point(px,py).buffer(max(crown*.46,2.9)) for px,py,h,crown in ex["existing"]]
    # Pond, footbridge, north courts and river. No trees through the decks.
    other+=buffered([[[[-327,191],[-330,262],[-333,367]],2.8],[[[-297,192],[-345,196]],2.1]])
    urban=sh.contains(campus.buffer(14),sh.points(q))
    # Terraced roofs at the edge of the OSM extract can give several
    # echoes. Be more conservative in the surrounding residential area.
    good=mask(walls+roads+other,q) & sh.contains(campus.buffer(245),sh.points(q))
    good &= (density[y,x] > np.where(urban,.45,.645)) & (rough[y,x] > np.where(urban,.29,.44))
    good &= (q[:,0]>-638)
    out=[]
    buckets={}
    for i in np.argsort(-score[y,x]):
        if not good[i]:continue
        cx,cy=q[i]
        u,v=x[i],y[i]
        if u<6 or v<6 or u>=SIZE-6 or v>=SIZE-6:continue
        sel=H[v-4:v+5,u-4:u+5]
        h=float(np.percentile(sel,88))
        if not 3.7<h<25 or not np.isfinite(d[v,u]):continue
        radius=min(5.95,max(1.75,h*(.165+.25*min(.86,density[v,u]))))
        # Avoid regular rows from sampling the same continuous canopy.
        bx,by=int(cx//8),int(cy//8)
        if any((cx-tx)**2+(cy-ty)**2<(.76*(radius+tr))**2 for i1 in range(bx-2,bx+3) for j1 in range(by-2,by+3) for tx,ty,tr in buckets.get((i1,j1),[])):continue
        buckets.setdefault((bx,by),[]).append((cx,cy,radius))
        out.append([round(float(k*10)) for k in (cx,cy,h,radius,d[v,u])])
    return out

def main(directory,source,dest):
    ex=json.loads((directory/"exclude.json").read_text())
    arrays=layers(directory)
    osm=json.loads(source.read_text(encoding='utf8'))
    campus=sh.Polygon(ex["boundary"]).buffer(0)
    rows,all_geo=buildings(osm,ex,arrays,campus)
    trees=canopy(ex,arrays,all_geo,campus)
    print("Town",len(rows),"measured",sum(1 for r in rows if r[3]>0),"near",sum(1 for r in rows if abs(r[3])==2),"pitched",sum(1 for r in rows if r[2]),"crowns",len(trees))
    out={"source":"© OpenStreetMap contributors, ODbL 1.0. https://www.openstreetmap.org/copyright ; 東京都デジタルツイン実現プロジェクト 2023年度点群 23区（加工） https://www.geospatial.jp/ckan/dataset/tokyopc-23ku-2024",
         "osm":osm["osm3s"]["timestamp_osm_base"], "blocks":rows,"trees":trees}
    dest.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+"\n",encoding="utf8")

if __name__=="__main__":
    main(*map(Path,sys.argv[1:4]))
