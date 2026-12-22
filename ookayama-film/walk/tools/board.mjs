// Validate moving gaps using the passenger service and the platform doors
// from the current map. The static world does not contain a coach floor.
import fs from 'node:fs'
import {alight} from './alight.mjs'
import {signalPhase} from '../../../campus-sns/campus3dSignalCycle.js'
import assert from 'node:assert/strict'
import clip from 'polygon-clipping'
import {createRequire} from 'node:module'
import {parseFeatures,detailView,burnsGround} from '../../../campus-sns/campus3dFeatures.js'
import {buildMesh} from '../../../campus-sns/campus3dMesh.js'
import {PALETTES} from '../../../campus-sns/campusBasemap.js'
import {dem} from '../../../campus-sns/campusDem.js'
import {prepareTrains,trainsAt,projectOnRoute} from '../../../campus-sns/campus3dTrains.js'
import {doorDistance} from '../../../campus-sns/campus3dRailDoors.js'
import {stationService} from '../../../campus-sns/campus3dRailService.js'
import {preparePsd,psdOpen} from '../../../campus-sns/campus3dPsd.js'
const require=createRequire(import.meta.url)
const {frame}=require('./locomotion.cjs')
const load=x=>JSON.parse(fs.readFileSync('../../public/map-3d/'+x+'.json'))
const raw=load('features').features
const tracks=parseFeatures(raw).filter(f=>f.type==='track')
const prep=prepareTrains(load('trains'),{tracks}),service=stationService(prep,load('departures'),'weekday')
const features=detailView(parseFeatures(raw.filter(f=>f.id.startsWith('stn'))))
dem.baseAt=()=>33.4
dem.setBurns(features.filter(burnsGround))
const mesh=buildMesh(features,{groundAt:ll=>dem.groundAt(ll),digs:dem.digs,clip,pal:PALETTES.light})
const psd=preparePsd(mesh.psd,prep,tracks)
const fromTrain='work/takes/arrival_run.json'
const take=!process.argv.includes('--plan')&&fs.existsSync(fromTrain)?JSON.parse(fs.readFileSync(fromTrain,'utf8')):null
const shot=take?.shot||require('../chapters/arrival.cjs').shots[0]
if(take?.assets.assets.junction){
 const states=new Map(take.signals.map(([sec,...phase])=>[sec,phase]))
 const midnight=Date.parse('2026-04-03T00:00:00+09:00')
 for(let i=0;i<shot.frames;i++){
  const {sec}=frame(shot,i)
  assert.deepEqual(states.get(sec),signalPhase(midnight+Math.round(sec*1000)),'station clock '+i)
 }
 console.log('station signal clock',shot.frames)
}
const roster=JSON.parse(fs.readFileSync('work/trains.json'))
function displays(roll,journey,from,to,label){
 if(!roll?.boards)return 0
 const signals=new Map(roll.boards.map(([sec,...names])=>[sec,names]))
 const lo=Math.ceil(from*60),hi=Math.min(journey.frames,Math.floor(to*60)+1)
 let n=0
 for(let i=lo;i<hi;i++){
  const {sec}=frame(journey,i)
  const labels=signals.get(sec)
  assert.ok(labels?.includes(label),'missing '+label+' at '+i+' / '+JSON.stringify(labels))
  n++
 }
 console.log('verified passenger information',label,n,'frames')
 return n
}
const arrival=alight({frame,shot,roster,prep,service,psd,trainsAt,projectOnRoute,doorDistance,psdOpen})
arrival.displayFrames=displays(take,shot,0,4,arrival.train)
fs.writeFileSync('work/qa/arrival-train.json',JSON.stringify(arrival,null,1))
const homeFile='work/takes/home_path.json'
const evening=!process.argv.includes('--plan')&&fs.existsSync(homeFile)?JSON.parse(fs.readFileSync(homeFile,'utf8')):null
const s=evening?.shot||require('../chapters/home.cjs').shots[0]
const {k,dep,car,door}=s.rail
const expected=roster.find(r=>r.k===k&&r.dep===dep)
assert.ok(expected && expected.no===3 && expected.sign.dest==='大井町')
const displayFrames=displays(evening,s,0,s.frames/60,expected.sign.dest)
const r=prep.routes[k]
const pos=[]
let open=0,closed=0,inside=0,dt=null,maxError=0
let gap=Infinity,nearest=Infinity,carrierError=0
function closest(p) {
 return psd.map(({d},i)=>{
  const cx=(d.a[0]+d.b[0])*.5,cy=(d.a[1]+d.b[1])*.5
  return {i,d,c:Math.hypot(p[0]-cx,p[1]-cy)}
 }).sort((a,b)=>a.c-b.c)[0]
}
for(let i=0;i<s.frames;i++){
 const {a,sec,time}=frame(s,i)
 const p=a.slice(0,2)
 const trains=trainsAt(prep,{day:'weekday',sec},service)
 const t=trains.find(r=>r.route===k&&Math.abs(r.s-expected.s)<110)
 assert.ok(t&&t.door===(sec<=dep?1:0)&&t.cars===expected.cars,JSON.stringify([time,sec,t]))
 assert.equal(service.cabs[t.cab-8]?.dest,expected.sign.dest,'destination at '+time)
 const foot=projectOnRoute(r,p),deviation=Math.abs(doorDistance(t,foot.s))
 if(t.open===1)open=time
 if(open && !closed && t.open===0)closed=time
 if(time>14&&foot.d>=1.19&&foot.d<=2.11){
  const {d,c,i:j}=closest(p)
  const opening=psdOpen([psd[j]],[t])[0]
  assert.equal(d.track,'stntrk-3')
  assert.equal(opening,1)
  assert.equal(t.open,1)
  const w=Math.hypot(d.b[0]-d.a[0],d.b[1]-d.a[1])
  const offset=Math.abs((p[0]-d.a[0])*(d.b[0]-d.a[0])+(p[1]-d.a[1])*(d.b[1]-d.a[1]))/w
  assert.ok(deviation<.32 && Math.abs(offset-w/2)<.68,'off door at '+time)
  maxError=Math.max(maxError,deviation)
  nearest=Math.min(nearest,c)
  gap=Math.min(gap,.65-deviation,w/2-Math.abs(offset-w/2))
  pos.push({time,j,dist:foot.d,error:deviation})
 }
 if(time>=17.55){
  if(foot.d<1.19)inside++
  assert.ok(foot.d<1.19 && deviation<.55,'Outside coach at '+time)
  if(sec>=dep)carrierError=Math.max(carrierError,deviation)
 }
 if(!dt && t.s-expected.s>.01)dt=time
}
assert.ok(pos.length>26 && inside>1300)
assert.ok(open>22 && closed<25 && closed>24 && dt>30 && dt<32)
const report={displayFrames,platform:expected.no,to:expected.sign.dest,car:car+1,door:door+1,total:s.frames,through:pos.length,first:pos[0],last:pos.at(-1),maxError,nearest,gap,open,closed,startsMoving:dt,inside,carrierError}
console.log(JSON.stringify(report))
fs.writeFileSync('work/qa/home-train.json',JSON.stringify(report,null,1))
