// Match the 3D map's actual north crossing and pedestrian signal to the shot.
import { createRequire } from 'node:module'
import { signalPhase } from '../../../campus-sns/campus3dSignalCycle.js'
import { junctionMasts } from '../../../campus-sns/campus3dJunctionPlan.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const req=createRequire(import.meta.url)
const {frame}=req('./locomotion.cjs')
const shot=req('../chapters/'+(process.argv[2]||'square')+'.cjs').shots[0]
const source=new URL('../work/takes/'+shot.id+'.json',import.meta.url)
const log=fs.existsSync(source)?JSON.parse(fs.readFileSync(source,'utf8')):null
const s=log?.shot||shot,zero=Date.parse('2026-04-03T00:00:00+09:00')
const history=new Map((log?.signals||[]).map(([time,...phase])=>[time,phase]))
let start=null,end=null,gap=1e3,dx=0,speed=0,turn=0,zoom=0,prev=null,states=[],checked=0,worst,point
const heading=21.119*Math.PI/180,mx=Math.cos(heading),my=Math.sin(heading)
for(let k=0;k<s.frames;k++){
 const {a,sec}=frame(s,k)
 const [x,y,z,b,p,f]=a
 const t=k/60
 const phase=signalPhase(zero+Math.round(sec*1000))
 if(log){
  assert.deepEqual(history.get(sec),phase,'clock drift at '+k)
  checked++
 }
 if(!states.length||states.at(-1)[1]!==phase[3])states.push([t,phase[3]])
 // The band width is 5.28 m. Use the middle of the walked strip,
 // ignoring the triangular taper where the kerb turns away at the end.
 const length=(x-146.06)*mx+(y-264.494)*my
 const lateral=-(x-146.06)*my+(y-264.494)*mx-.603
 if(t>16&&t<28&&length>-.454&&length<7.5*.908){
  if(start===null)start=t
  end=t;dx=Math.max(dx,Math.abs(lateral))
  assert.ok(Math.abs(lateral)<2.64-.28,'Outside crosswalk at '+t+' '+lateral)
  assert.deepEqual(phase.slice(1),[0,3,7],'Signal closed at '+t)
 }
 for(const [name,{p:[u,v]}] of Object.entries(junctionMasts)){
  const d=Math.hypot(u-x,v-y)
  if(d<gap){gap=d;point=[t,name]}
 }
 if(prev){
  const [X,Y,Z,B,P,F]=prev
  const rot=60*Math.hypot(b-B,p-P)
  if(turn<rot){turn=rot;worst=t}
  speed=Math.max(speed,60*Math.hypot(x-X,y-Y));zoom=Math.max(zoom,60*Math.abs(f-F))
 }
 prev=a
}
const info={checked,frames:s.frames,states,start,end,gap,point,dx,speed,turn,worst,zoom}
console.log(info)
assert.ok(end-start>3&&end-start<6)
assert.ok(speed<2.85&&turn<79&&zoom<18&&gap>.56)
fs.writeFileSync(new URL('../work/qa/crossing-signal.json',import.meta.url),JSON.stringify(info,null,1))
