// One continuous interval from a location, never a return to the same roll.
// All numbers refer to the 60 Hz original camera, before any titles or mix.
const {get}=require('./edit.cjs'),{frame}=require('./locomotion.cjs')
const {plates}=require('./lettering.cjs')
const rows=[
 ['daybreak',0,13.4,'大岡山の朝'],
 ['arrival',0,44,'大岡山駅',3.014],
 ['square',24.6,10,'東急ストア　大岡山店',4.265],
 ['entrance',4.2,12.1,'大岡山キャンパス　正門'],
 ['plaza',103.6,18.7,'Taki Plaza　地下2階'],
 ['library',94,15.2,'大岡山図書館'],
 ['auditorium',16.9,15.6,'70周年記念講堂',3.782],
 ['honkan',19,27.4,'本館　時計塔と玄関ホール'],
 ['window',0,16.8,'セブン-イレブン　イートイン'],
 ['ridge',39.1,12.8,'石川台1号館'],
 ['nine',47,20.5,'西9号館　ディジタル多目的ホール',3.421],
 ['terrace',8,10.4,'つばめテラス'],
 ['pond',14.5,10.3,'ひょうたん池'],
 ['north',37,12.9,'ロマンス坂　大井町線と目黒線'],
 ['green',5,10,'緑が丘　呑川沿いの緑道'],
 ['dusk',38.2,9.7,'日暮れの屋上庭園'],
 ['home',0,40.2,'大岡山駅　帰りの電車',4.22]
]
function clips(){
 let first=0,last=null,seq=-1
 const out=rows.map(([id,at,dur,title,tt=.758],n)=>{
  const c=get(id),shot=require('../chapters/'+id+'.cjs').shots[0]
  const k=Math.round(at*60),frames=Math.round(dur*60)
  if(c.n<=seq||k+frames>c.frames||k<0)throw Error(id)
  seq=c.n
  const src=frame(shot,k).a.slice(0,3)
  const separation=last?Math.hypot(...src.map((x,i)=>x-last[i])):0
  last=frame(shot,k+frames-1).a.slice(0,3)
  const events=id==='daybreak'?c.events:[{id:'t-'+id,type:'label',title,start:Math.round(tt*60),end:Math.round((tt+3.941)*60),fade:24,zone:c.area,number:n}]
  if(id==='home')events.push(c.events.find(q=>q.type==='end'))
  if(events.some(e=>e.end>frames))throw Error(title)
  const clip={id,key:c.key,title,n,sourceFrames:c.frames,offset:k,frames,duration:dur,first,separation:+separation.toFixed(2),events}
  first+=frames
  return clip
 })
 if(first!==18000)throw Error('Programme length '+first)
 return out
}
async function main(){
 const cc=clips()
 if(process.argv[2]==='plates')return plates(cc.flatMap(c=>c.events))
 if(process.argv[2]==='areas'){process.stdout.write(JSON.stringify(cc));return}
 for(const c of cc)console.log(c.id,c.first/60,c.duration,c.separation)
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1})
module.exports=clips
