// The navigation view uses the real camera path and the map's metre grid.
import fs from 'node:fs'
import {BASEMAP as base} from '../../../campus-sns/campusBasemapData.js'
import {detailView,featuresAt,parseFeatures,toXY,replacedBuildings} from '../../../campus-sns/campus3dFeatures.js'
const data=JSON.parse(fs.readFileSync(new URL('../../../public/map-3d/features.json',import.meta.url),'utf8'))
const src=featuresAt(parseFeatures(data),'2026-04-03')
const ignore=replacedBuildings(src,base.buildings)
const layers={park:[],green:[],court:[],water:[],major:[],mid:[],minor:[],ped:[],rail:[],tunnel:[],paving:[],blocks:[],built:[],bridge:[],tracks:[],trees:[]}
const xy=q=>toXY(q).map(x=>Math.round(x*10)/10)
const lnglat=p=>p.map(([lat,lng])=>xy([lng,lat]))
function add(key,p){
 if(!p||!p.length||p.some(v=>v.some(n=>!Number.isFinite(n))))return
 if(p.every(v=>v[0]>650)||p.every(v=>v[0]<-950)||p.every(v=>v[1]>680)||p.every(v=>v[1]<-900))return
 let q=p.filter(([x,y],i)=>i===0||p[i-1][0]!==x||p[i-1][1]!==y)
 if(q.length<2)return
 layers[key].push(q.flat())
}
for(let i=0;i<base.buildings.length;i++)if(!ignore.has(i))add('blocks',lnglat(base.buildings[i].p))
for(const p of base.green)add('park',lnglat(p.p))
for(const p of base.water)add('water',lnglat(p))
for(const k of ['major','mid','minor','ped'])for(const p of base.streets[k])add(k,lnglat(p))
for(const p of base.rail.surface)add('rail',lnglat(p))
for(const p of base.rail.tunnel)add('tunnel',lnglat(p))
let seen=new Set()
for(const f of src){
 if(!f.coords?.length)continue
 let p=f.coords.map(xy)
 if(f.type==='building'){
  const a=Math.abs(p.reduce((s,[x,y],i)=>{let [a,b]=p[(i+1)%p.length];return s+x*b-y*a},0))/2
  if(a<24||f.height<2.8||(f.base||0)>14)continue
  const id=p.flat().join(',')
  if(!seen.has(id)){seen.add(id);add('built',p)}
 }
 if(f.type==='surface'){
  const k=f.kind||f.style||f.color
  if(['green','lawn','shrubs','grove','turf'].includes(k))add('green',p)
  if(['court','yard','soil'].includes(k))add('court',p)
  if(k==='pond')add('water',p)
  if(['walk','plaza','tile','gravel','road','brick','stones'].includes(k))add('paving',p)
 }
 if(f.type==='track'&&f.id.startsWith('stn'))add('tracks',p)
 if(f.type==='road')add('mid',p)
 if(f.type==='bridge')add('bridge',p)
 if(f.type==='tree'&&(f.height||4)>2.5)layers.trees.push([...p[0],Math.round(10*Math.min(4.2,(f.crown||4)*.45))/10,f.kind==='sakura'?1:0])
}
fs.writeFileSync(new URL('../work/atlas.json',import.meta.url),JSON.stringify(layers))
console.log(Object.entries(layers).map(([k,a])=>k+' '+a.length).join(', '))

const floors={}
for(const f of detailView(parseFeatures(data))){
 if(f.type!=='floor'||!/^((taki|lib|hon)-int-(b1|b2|1f|1f-ent|2f)|k70-int-(hall|hall-rear|1f)|hon-lect-int|kura-[ab]-[12]f|s4-7e-1f|w5-(2f|1f|4f)-floor|w(4|7)-3f|wl1-3f-lobby|w9-2f|stnb1-p12|stnb1-p34|stn1fp-paid|stn1fu-free)$/.test(f.id))continue
 // Keep just outlines and the broad furniture that gives a floor its rhythm.
 const pt=a=>(a.coords||[]).map(xy).flat()
 const items=(f.items||[]).filter(a=>/^(table|core|books|journals|counterHigh|readingShell|loungeWeave|loungeSofa|mintStool|studs|honkanDesk|honkanBoard|honkanTable|seat|woodchair|roundTable|column|pillar|castPier|fanPier|northPier|chair|stage|desk|hallSeat|sofa|step|coreLanding)$/.test(a.style||a.fitting||a.type||a.kind)||/^(table|woodchair|seat|lounge|chair|desk|sofa)$/.test(a.kind))
 const walls=(f.walls||[]).map(pt).filter(x=>x.length>3)
 const seats=items.map(pt).filter(x=>x.length>5)
 floors[f.id]={outline:pt(f),walls,furniture:seats,steps:(f.stairs||[]).map(pt)}
}
fs.writeFileSync(new URL('../work/floors.json',import.meta.url),JSON.stringify(floors))
console.log('indoor outlines',Object.keys(floors).length)
