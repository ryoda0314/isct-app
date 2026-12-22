// At eye level, test both optical layers at Kuramae A, including static shell glass.
import {sampleSite} from '../../../scripts/ookayama/ground-test.mjs'
import {buildMesh,worldOf} from '../../../campus-sns/campus3dMesh.js'
import {raycastMesh} from '../../../campus-sns/campus3dDebug.js'
import {PALETTES} from '../../../campus-sns/campusBasemap.js'
import {toXY} from '../../../campus-sns/campus3dFeatures.js'
import clip from 'polygon-clipping'
const {features,groundAt}=await sampleSite({detail:true})
const near=features.filter(f=>{
 const p=(f.coords||[]).map(toXY)
 return p.length&&!p.every(([x,y])=>x>100)&&!p.every(([x,y])=>x<94)&&!p.every(([x,y])=>y<284)&&!p.every(([x,y])=>y>292)
})
function list(arr){
 const m=buildMesh(arr,{groundAt,clip,pal:PALETTES.light})
 const hits=[]
 for(const y of [287.683,288,288.272]){
  const [a,b]=worldOf([98.217,y]),[c,d]=worldOf([97.217,y])
  for(const k of ['','cull','glass','veil','glassRoofs','smoke']){
   const r=raycastMesh(m,{o:[a,b,36.508],d:[c-a,d-b,0]},[k])
   if(r&&r.t<1.82)hits.push([y,k,+r.t.toFixed(4),...r.normal.map(q=>+q.toFixed(3))])
  }
 }
 return [hits,m.doors.filter(v=>Math.hypot(v.a[0]-97.116,v.a[1]-288.853,v.z0-34.903)<.8)]
}
console.log('near',near.length,'whole',JSON.stringify(list(features.filter(f=>f.id.startsWith("kura-")))))
for(const f of near){
 const [hits,doors]=list([f])
 if(!hits.length&&!doors.length)continue
 console.log(f.id,f.type,f.kind,groundAt(f.groundRef),f.z,JSON.stringify(hits),JSON.stringify(doors))
 if(f.type==='floor'){
  const n=([x,y])=>[+(x).toFixed(3),+y.toFixed(3)]
  for(const [j,w] of f.walls.entries()){
   const p=w.coords.map(toXY)
   if(p.every(q=>q[0]<95)||p.every(q=>q[0]>99)||p.every(q=>q[1]<286)||p.every(q=>q[1]>290))continue
   console.log(j,JSON.stringify({...w,coords:p.map(n)}))
  }
 }
}
