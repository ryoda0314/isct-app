// Platform numbers and screen-space passes on a particular day of the map.
import fs from 'node:fs'
import {parseFeatures} from '../../../campus-sns/campus3dFeatures.js'
import {prepareTrains,trainsAt,trainLength} from '../../../campus-sns/campus3dTrains.js'
import {stationService} from '../../../campus-sns/campus3dRailService.js'
const load=x=>JSON.parse(fs.readFileSync('../../public/map-3d/'+x+'.json'))
const tracks=parseFeatures(load('features').features).filter(f=>f.type==='track')
const prep=prepareTrains(load('trains'),{tracks})
const service=stationService(prep,load('departures'),'weekday')
const [from,to,X]=process.argv.slice(2).map(Number)
const range=prep.routes.map(r=>{
 const xy=r.xy
 for(let i=1;i<xy.length;i++)if((xy[i][0]-X)*(xy[i-1][0]-X)<=0&&Math.abs(xy[i][1]-X*.352-221)<95){
  const f=(X-xy[i-1][0])/(xy[i][0]-xy[i-1][0])
  return {s:r.cum[i-1]+f*(r.cum[i]-r.cum[i-1]),y:Math.round(xy[i-1][1]+f*(xy[i][1]-xy[i-1][1])),dir:xy[i][0]>xy[i-1][0]?'East':'West'}
 }
})
const last=[]
console.log('x',X,range)
for(let sec=from;sec<=to;sec+=.1){
 const rows=trainsAt(prep,{day:'weekday',sec},service)
 for(let i=0;i<range.length;i++){
  if(!range[i])continue
  const found=rows.find(r=>r.route===i&&Math.abs(r.s-range[i].s)<trainLength(r.cars,r.carLen)*.5)
  if(found&&!last[i])last[i]={a:sec,m:sec,dst:service.cabs[found.cab-8],car:found.cars}
  if(found&&found.s<=range[i].s)last[i].m=sec
  if(!found&&last[i]){
   const k=last[i];last[i]=null
   console.log([4,1,3,2][i],range[i].dir,+k.a.toFixed(1),+k.m.toFixed(1),+sec.toFixed(1),k.car,k.dst?.name||k.dst)
  }
 }
}
