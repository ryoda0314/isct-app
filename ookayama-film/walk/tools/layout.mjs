import fs from 'node:fs'
import {detailView,parseFeatures,toXY} from '../../../campus-sns/campus3dFeatures.js'
import {plazaAB} from '../../../campus-sns/campus3dTakiSpace.js'
const fsn=new URL('../../../public/map-3d/features.json',import.meta.url)
const features=detailView(parseFeatures(JSON.parse(fs.readFileSync(fsn))))
const rounds=v=>+v.toFixed(3)
const points=(coords,taki)=>coords.map(q=>(taki?plazaAB(toXY(q)):toXY(q)).map(rounds))
const block=(i,taki)=>{
 const p=points(i.coords||[],taki)
 if(!p.length)return {id:i.id}
 const x=p.map(a=>a[0]),y=p.map(a=>a[1]),X=Math.min(...x),Y=Math.min(...y),U=Math.max(...x),V=Math.max(...y)
 return {kind:i.style||i.fitting||i.type||i.kind||i.id,id:i.id,a:rounds((X+U)*.5),b:rounds((Y+V)*.5),da:rounds(U-X),db:rounds(V-Y),z:i.z0,h:i.z1,angle:i.angle,p:p.length>8?[]:p}
}
const list={}
for(const f of features.filter(f=>f.type==='floor')){
 const taki=f.id.startsWith('taki-int-')
 const B=(q)=>block(q,taki)
 list[f.id]={z:f.z,host:f.host,outline:B(f),items:(f.items||[]).map(B),steps:(f.stairs||[]).map(s=>({...B(s),steps:s.steps,rise:s.rise,width:s.width})),walls:(f.walls||[]).map(B)}
}
fs.writeFileSync(new URL('../work/layout.json',import.meta.url),JSON.stringify(list))
