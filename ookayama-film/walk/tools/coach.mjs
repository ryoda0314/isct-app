// Match the actual map's leading or intermediate car during departure.
import fs from 'node:fs'
import {parseFeatures} from '../../../campus-sns/campus3dFeatures.js'
import {prepareTrains,trainsAt} from '../../../campus-sns/campus3dTrains.js'
import {doorOffsets,MID_HALF,CAB_REACH,carPitch} from '../../../campus-sns/campus3dRailDoors.js'
import {stationService} from '../../../campus-sns/campus3dRailService.js'
const load=x=>JSON.parse(fs.readFileSync('../../public/map-3d/'+x+'.json'))
const tracks=parseFeatures(load('features').features).filter(f=>f.type==='track')
const prep=prepareTrains(load('trains'),{tracks}),service=stationService(prep,load('departures'),'weekday')
const [k=2,car=2,door=2,dep=64740,n=600]=process.argv.slice(2).map(Number)
const pi=Math.PI*19.29/180,cs=Math.cos(pi),sn=Math.sin(pi)
const uv=([x,y])=>[(x-172.600563013)*cs+(y-286.528375)*sn,(y-286.528375)*cs-(x-172.600563013)*sn]
const aim=JSON.parse(fs.readFileSync('work/trains.json')).find(r=>r.k===k&&r.dep===dep)
const rows=[]
const fmt=p=>p.map(x=>+x.toFixed(5))
function frame(sec,index){
 const t=trainsAt(prep,{day:'weekday',sec},service).find(r=>r.route===k&&Math.abs(r.s-aim.s)<120)
 const r=prep.routes[k]
 if(!t||t.carLen!==20)throw Error('Not the intended train')
 const at=s=>{
  const i=r.cum.findIndex(q=>q>=s)
  const f=(s-r.cum[i-1])/(r.cum[i]-r.cum[i-1])
  return [0,1].map(a=>r.xy[i-1][a]*(1-f)+f*r.xy[i][a])
 }
 const center=t.s+((t.cars-1)*.5-index)*carPitch(t.carLen)
 const p=at(center-(index===t.cars-1?CAB_REACH:MID_HALF))
 const q=at(center+(index===0?CAB_REACH:MID_HALF))
 const a=Math.atan2(q[1]-p[1],q[0]-p[0]),x=Math.cos(a),y=Math.sin(a)
 const z=(index===t.cars-1?CAB_REACH:MID_HALF)
 const map=(u,v=0)=>[p[0]+x*(u+z)-y*v,p[1]+y*(u+z)+x*v]
 return {a:90-a*180/Math.PI,map,t}
}
for(let i=0;i<4;i++){
 const {a,map,t}=frame(dep-17,i)
 console.log('car',i,a,t.door,service.cabs[t.cab-8],doorOffsets(20).map(h=>fmt(uv(map(h,1.428*t.door)))))
}
for(let i=0;i<=n;i++){
 const {map,t,a}=frame(dep+i/60,car)
 const p=map(doorOffsets(20)[door],0)
 rows.push(fmt([...p,a]))
 if(i%120===0)console.log(i,fmt(uv(p)),a)
}
const [x,y,a]=rows[0]
const moves=rows.map(([u,v,b])=>fmt([u-x,v-y,b-a]))
fs.writeFileSync('chapters/rolling.json',JSON.stringify({dep,car,door,k,anchor:[x,y,a],moves}))
