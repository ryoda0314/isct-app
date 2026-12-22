import {parseFeatures,detailView,toXY} from "../../campus-sns/campus3dFeatures.js"
import {plazaAB} from "../../campus-sns/campus3dTakiSpace.js"
import fs from 'node:fs'
const data=JSON.parse(fs.readFileSync('../../public/map-3d/features.json','utf8')).features
const select=detailView(parseFeatures(data))
let log={}
for(let [id,test] of [['taki-int-b2',(x,y)=>x<20&&y<40&&x>-2&&y>10],['taki-int-b1',(x,y)=>x<27&&y>36&&x>10&&y<55],['mb',(x,y)=>x>25&&x<39&&y<-45&&y>-57]]){
 let items=[]
 for(let f of select)if(f.type==='floor'&&(id==='mb'?f.host==='hon-lect-core':f.id===id)){
  for(let it of [...(f.items||[]),...(f.walls||[])]){
   const p=it.coords.map(v=>id==='mb'?toXY(v):plazaAB(toXY(v)))
   const s=p.reduce(([x,y],[a,b])=>[x+a/p.length,y+b/p.length],[0,0])
   if(!test(...s))continue
   items.push({name:it.style||it.kind||it.name||'wall',m:s,height:it.z1||1,foot:it.z0||0,ring:p})
  }
 }
 log[id]=items;console.log(id,items.length,[...new Set(items.map(a=>a.name))].slice(0,33).join(','))
}
fs.writeFileSync('work/plan.json',JSON.stringify(log))
