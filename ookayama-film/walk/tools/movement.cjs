// Audit the uncut camera, independent of decode cadence and network load.
const fs=require('node:fs'),path=require('node:path')
const {frame}=require('./locomotion.cjs'),route=require('./route.cjs')
process.chdir(path.join(__dirname,'..'))
const pct=(v,k=.98)=>v.toSorted((a,b)=>a-b)[Math.min(v.length-1,Math.floor(v.length*k))]
const fixed=x=>Math.round(x*1000)/1000
const point=(a,j)=>a.slice(0,j)
function describe(values){
 const max=Math.max(...values)
 return {median:fixed(pct(values,.5)),p98:fixed(pct(values)),max:fixed(max),time:fixed(values.indexOf(max)/60)}
}
let previous=null,all=[]
for(const c of route){
 const [ch]=require('../chapters/'+c.id+'.cjs').shots
 const file='work/takes/'+ch.id+'.json'
 const log=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):null
 const s=log?.shot||ch
 let last,dist=[],height=[],gaze=[],roll=[],fov=[],length=0,gap
 for(let i=0;i<s.frames;i++){
  const p=frame(s,i).a
  if(i===0){
   if(previous)gap=Math.hypot(...point(previous,3).map((x,k)=>p[k]-x))
  }else{
   const d=p.map((v,k)=>v-last[k]),step=Math.hypot(d[0],d[1])
   const az=d[3]-360*Math.round(d[3]/360)
   length+=step
   dist.push(step*60);height.push(Math.abs(d[2])*60)
   gaze.push(Math.hypot(az,d[4])*60)
   roll.push(Math.abs(d[6])*60)
   fov.push(Math.abs(d[5])*60)
  }
  last=p
 }
 previous=last
 const v={id:c.id,recorded:!!log,frames:s.frames,gap:fixed(gap||0),length:fixed(length),speed:describe(dist),rise:describe(height),turn:describe(gaze),roll:describe(roll),optic:describe(fov),motion:log?.motion}
 all.push(v)
}
for(const t of all.filter(t=>t.turn.max>100||t.speed.max>4||t.rise.max>2.5||t.optic.max>15||t.roll.max>20)){
 console.log(t.id,'speed',t.speed.max,'rise',t.rise.max,'turn',t.turn.max,'at',t.turn.time,'lens',t.optic.max,'roll',t.roll.max)
}
const walking=all.filter(t=>!['home','daybreak'].includes(t.id))
console.log('recorded',all.filter(t=>t.recorded).length,'least relocation',Math.min(...all.slice(1).map(t=>t.gap)),'metres on foot',Math.round(walking.reduce((n,v)=>n+v.length,0)))
fs.writeFileSync('work/qa/camera-motion.json',JSON.stringify(all,null,1))
