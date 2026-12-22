// Inspect the actual leading edges of rendered treads on both lifts at the movie frame rate.
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {prepareEscalators,escalatorMesh} from '../../campus-sns/campus3dEscalator.js'
import {ESC} from '../../campus-sns/campus3dInterior.js'
const load=createRequire(import.meta.url)
const stations=load('../../public/map-3d/features.json')
const station=(stations.features||stations).find(p=>p.id==='stnb1-p12')
const {frame,START}=load('./timeline.cjs')
const FPS=60
const gs=prepareEscalators(station.escalators.map(e=>({e,zf:25.95})))
assert.deepEqual(gs.map(g=>g.dirSign),[1,-1])
for(const g of gs){
 let last,delta=[]
 for(let i=Math.round(START*FPS);i<Math.round(8.4*FPS);i++){
  const fr=frame(i/FPS)
  const {solid:{pos,nrm,col}}=escalatorMesh([g],fr.time-START)
  // Grey, horizontal faces only. Select the step nearest half-height on the straight run.
  const dz=g.k/Math.hypot(1,g.k)
  let l=Infinity
  for(let v=0;v<pos.length/3;v+=6){
   if(nrm[v*3+2]<.999 || Math.abs(col[4*v]-col[0])>.01)continue
   const offset=(pos[v*3+2]-g.zA-.008-g.rise/2)/dz
   if(Math.abs(offset)<Math.abs(l))l=offset
  }
  assert.ok(Math.abs(l)<ESC.pitch*.501)
  if(last!==undefined){
   const dx=l-last-Math.round((l-last)/ESC.pitch)*ESC.pitch
   assert.ok(Math.abs(dx-g.dirSign*.5/FPS)<.000011,'lift speed at '+fr.time+'s = '+dx*FPS)
   delta.push(dx)
  }
  last=l
 }
 console.log(g.dirSign===1?'Up':'Down',delta.length,'intervals, speed', (delta.reduce((a,b)=>a+b,0)*FPS/delta.length).toFixed(6),'m/s, step movement range', ...[Math.min(...delta),Math.max(...delta)].map(x=>(1000*x).toFixed(3)),'mm/frame')
}
