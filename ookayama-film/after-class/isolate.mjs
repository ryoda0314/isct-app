import {readFileSync} from "node:fs"
import clip from 'polygon-clipping'
import {PALETTES} from '../../campus-sns/campusBasemap.js'
import {screenRay,raycastMesh,fromWorld,pointOnRay} from '../../campus-sns/campus3dDebug.js'
import {parseFeatures,detailView,burnsGround,toXY} from '../../campus-sns/campus3dFeatures.js'
import {dem} from '../../campus-sns/campusDem.js'
import {buildMesh} from '../../campus-sns/campus3dMesh.js'
import {stationPlan} from '../../campus-sns/campus3dStationVolume.js'
const raw=JSON.parse(readFileSync('../../public/map-3d/features.json')).features
const source=detailView(parseFeatures(raw))
const station=source.filter(f=>f.id.startsWith('stn'))
const {local}=stationPlan(station.find(f=>f.id==='stnb1-p12').groundRef,toXY)
const M=JSON.parse(readFileSync('work/rushes/xP00075.json'))
const coord=p=>{let {x,y,z}=fromWorld(p);return [...local([x,y]),z].map(x=>+x.toFixed(3))}
dem.baseAt=()=>33.4
dem.setBurns(source.filter(burnsGround))
const at=(ll)=>dem.groundAt(ll)
const near=source.filter(f=>f.coords?.some(p=>{let [x,y]=local(toXY(p));return x>-35&&x<46&&y>-40&&y<25}))
const alt=process.argv[2]
const scope=!alt?station:alt==='other'?near.filter(f=>!f.id.startsWith('stn')):alt==='all'?near:alt==='empty'?[]:source.filter(f=>f.id===alt)
const result=buildMesh(scope,{groundAt:at,clip,digs:dem.digs,town:true,slopes:dem.slopes,terraces:dem.terraces,pal:PALETTES.light,trees:false,plantings:false})
console.log('features',scope.length,'digs',dem.digs.length,'tri',result.count/3)
for(const x of [554,610,665,709,756,787,959]){
 const ray=screenRay(M,x,662,1920,1080)
 const hit=raycastMesh(result,ray)
 if(!hit){console.log(x,'no hit');continue}
 const m=hit.pass?result[hit.pass]:result
 const I=[0,1,2].map(d=>m.index?m.index[hit.tri*3+d]:hit.tri*3+d),i=I[0]
 const pts=I.map(i=>coord(m.pos.slice(i*3,i*3+3)))
 const rgb=Array.from(m.col.slice(i*4,i*4+4)).map(x=>Math.round(x*(m.col instanceof Uint8Array?1:255)))
 console.log(x,hit.pass,hit.tri,rgb.join(' '),coord(pointOnRay(ray,hit.t)),JSON.stringify(pts))
}

