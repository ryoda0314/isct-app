// Intersect the moving eye with actual static triangles. A legal step on
// the collision mesh can still cross a decorative or transparent surface.
// Use short pieces of the camera track as the bounds tree, so we can test
// a whole building without making a second copy of the heavy geometry.
import {sampleSite} from '../../../scripts/ookayama/ground-test.mjs'
import {buildMesh,worldOf} from '../../../campus-sns/campus3dMesh.js'
import {raycastMesh,MESH_PASSES} from '../../../campus-sns/campus3dDebug.js'
import {PALETTES} from '../../../campus-sns/campusBasemap.js'
import {toXY} from '../../../campus-sns/campus3dFeatures.js'
import {createRequire} from 'node:module'
import fs from 'node:fs'
import clip from 'polygon-clipping'
const req=createRequire(import.meta.url),{frame}=req('./locomotion.cjs')
const {features,groundAt,world,dem}=await sampleSite({detail:true,day:'2026-04-03'})
const w=world()
const target=new URL('../work/qa/',import.meta.url)
fs.mkdirSync(target,{recursive:true})
function tree(P,i=0,j=P.length-1){
 const key=P[i]
 if(j===i+1){
  const next=P[j],o=key.q,d=next.q.map((x,k)=>x-o[k])
  return {lo:o.map((x,k)=>Math.min(x,next.q[k])),hi:o.map((x,k)=>Math.max(x,next.q[k])),ray:{o,d},a:key,b:next}
 }
 const mid=(i+j)>>1,L=tree(P,i,mid),R=tree(P,mid,j)
 return {lo:L.lo.map((x,k)=>Math.min(x,R.lo[k])),hi:L.hi.map((x,k)=>Math.max(x,R.hi[k])),L,R}
}
const overlap=(node,x,X,y,Y,z,Z)=>x<=node.hi[0]&&X>=node.lo[0]&&y<=node.hi[1]&&Y>=node.lo[1]&&z<=node.hi[2]&&Z>=node.lo[2]
function search(node,x,X,y,Y,z,Z,cb){
 if(!overlap(node,x,X,y,Y,z,Z))return
 if(node.ray)return cb(node)
 search(node.L,x,X,y,Y,z,Z,cb)
 search(node.R,x,X,y,Y,z,Z,cb)
}
function readPoint(s,i){
 const [x,y,h]=frame(s,i).a
 let z=h
 if(s.follow&&!s.heights){
  const floor=w.routeFloor(x,y,h-1.605)
  if(floor&&Math.abs(floor.z+1.605-h)<1.57)z=floor.z+1.605
 }
 return {i,p:[x,y,z],q:[...worldOf([x,y]),z]}
}
for(const name of process.argv.slice(2)){
 const [shot]=req('../chapters/'+name+'.cjs').shots
 const take=new URL('../work/takes/'+shot.id+'.json',import.meta.url)
 if(fs.existsSync(take)){
  const log=JSON.parse(fs.readFileSync(take,'utf8'))
  if(JSON.stringify(log.shot.keys)===JSON.stringify(shot.keys)&&log.shot.heights)shot.heights=log.shot.heights
 }
 const points=[]
 for(let i=0;i<shot.frames-1;i+=3)points.push(readPoint(shot,i))
 points.push(readPoint(shot,shot.frames-1))
 const path=tree(points),result=[]
 function covers(f){
  if(!f.coords?.length||['surface','road','paint','mark','sign','railway','marking','label'].includes(f.type))return false
  const p=f.coords.map(q=>worldOf(toXY(q)))
  const ext=1.56*Math.abs(worldOf([1,0])[0]-worldOf([0,0])[0])
  const xs=p.map(q=>q[0]),ys=p.map(q=>q[1])
  if(!overlap(path,Math.min(...xs)-ext,Math.max(...xs)+ext,Math.min(...ys)-ext,Math.max(...ys)+ext,-1e3,1e3))return false
  let near=false
  search(path,Math.min(...xs)-ext,Math.max(...xs)+ext,Math.min(...ys)-ext,Math.max(...ys)+ext,-1e3,1e3,()=>near=true)
  return near
 }
 const list=features.filter(covers)
 function draw(batch){
  const ids=new Set(batch.map(f=>f.id))
  const slopes=dem.slopes.filter(it=>ids.has(it.f.id))
  const terraces=dem.terraces.filter(it=>ids.has(it.f.id))
  return buildMesh(batch,{groundAt,slopes,terraces,clip,pal:PALETTES.light})
 }
 const report=(involved,m,log,detail=false)=>{
  for(const layer of MESH_PASSES){
   const b=layer?m[layer]:m
   if(!b?.count||!b.pos)continue
   const idx=b.index,v=b.pos
   const one={count:3,index:[0,1,2],pos:v,nrm:b.nrm}
   let n=0
   const probe=({a,b,ray})=>{
    const h=raycastMesh(one,ray,[''])
    if(h?.t<=1){
     n++
     if(n<=15)log.push({t:+((a.i+(b.i-a.i)*h.t)/60).toFixed(4),layer:layer||'solid',p:a.p.map((x,k)=>+(x+h.t*(b.p[k]-x)).toFixed(4)),ids:detail?involved.map(f=>f.id):undefined})
    }
   }
   for(let k=0;k+2<b.count;k+=3){
    const i=idx?idx[k]:k,j=idx?idx[k+1]:k+1,l=idx?idx[k+2]:k+2
    const u=3*i,t=3*j,r=3*l
    const z=Math.min(v[u+2],v[t+2],v[r+2]),Z=Math.max(v[u+2],v[t+2],v[r+2])
    if(z>path.hi[2]||Z<path.lo[2])continue
    const x=Math.min(v[u],v[t],v[r]),X=Math.max(v[u],v[t],v[r])
    const y=Math.min(v[u+1],v[t+1],v[r+1]),Y=Math.max(v[u+1],v[t+1],v[r+1])
    if(!overlap(path,x,X,y,Y,z,Z))continue
    one.index[0]=i;one.index[1]=j;one.index[2]=l
    search(path,x,X,y,Y,z,Z,probe)
   }
  }
 }
 // Draw a floor or a small group of neighbouring exterior features at a time.
 const batches=list.filter(f=>f.type==='floor').map(f=>[f])
 const rest=list.filter(f=>f.type!=='floor')
 for(let i=0;i<rest.length;i+=36)batches.push(rest.slice(i,i+36))
 if(process.env.TOGETHER!=='no')batches.splice(0,batches.length,list)
 for(const batch of batches){
  const hits=[],m=draw(batch)
  report(batch,m,hits,batch.length===1)
  if(hits.length&&batch.length>1){
   const h=[]
   for(const f of batch)report([f],draw([f]),h,true)
   result.push(...hits.map(hit=>({...hit,ids:h.find(item=>Math.abs(item.t-hit.t)<.003&&item.layer===hit.layer)?.ids})))
  }else result.push(...hits)
 }
 result.sort((a,b)=>a.t-b.t)
 console.log(name,list.length,'features',points.length,'positions',result.length,'static intersections',JSON.stringify(result.slice(0,8)))
 fs.writeFileSync(new URL(name+'-clearance.json',target),JSON.stringify({name,features:list.map(f=>f.id),count:points.length,hits:result},null,1))
}
