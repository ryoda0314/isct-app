import fs from 'node:fs'
import {parseFeatures,toXY} from '../../../campus-sns/campus3dFeatures.js'
import {prepareTrains,trainStops,trainsAt,trainLength} from '../../../campus-sns/campus3dTrains.js'
import {stationService} from '../../../campus-sns/campus3dRailService.js'
const load=name=>JSON.parse(fs.readFileSync('../../public/map-3d/'+name+'.json'))
const tracks=parseFeatures(load('features').features).filter(f=>f.type==='track')
const prep=prepareTrains(load('trains'),{tracks}),data=load('departures')
const service=stationService(prep,data,'weekday')
const pi=Math.PI*19.29/180,cs=Math.cos(pi),sn=Math.sin(pi)
const uv=([x,y])=>[(x-172.600563013)*cs+(y-286.528375)*sn,(y-286.528375)*cs-(x-172.600563013)*sn].map(x=>+x.toFixed(3))
let roster=[]
for(let [k,r] of prep.routes.slice(0,4).entries()){
 const stop=r.stops.find(s=>s.name==='大岡山')
 const at=s=>{
  let i=r.cum.findIndex(v=>v>=s)
  if(i<=0)return null
  const f=(s-r.cum[i-1])/(r.cum[i]-r.cum[i-1])
  return uv([0,1].map(a=>r.xy[i-1][a]*(1-f)+f*r.xy[i][a]))
 }
 console.log(k,r.key,stop.anchor,at(stop.s),at(stop.s+10))
 for(const [i,[p,min]] of prep.days.weekday.entries()){
  const pat=prep.patterns[p]
  if(pat.route!==k)continue
  const ev=trainStops(prep,pat,min).find(e=>e.anchor)
  if(!ev)continue
  const {s,arr,dep}=ev
  const size=trainLength(pat.cars,pat.carLen)
  roster.push({k,i,no:[4,1,3,2][k],arr,dep,uv:at(s),size,head:at(s+size/2),rear:at(s-size/2),cars:pat.cars,car:pat.carLen,s,sign:service.cabs[service.destinations[i]-8]})
 }
}
roster.sort((a,b)=>a.arr-b.arr)
fs.writeFileSync('work/trains.json',JSON.stringify(roster))
for(const e of roster.filter(e=>e.arr>=29500&&e.arr<29700))console.log(JSON.stringify(e))

