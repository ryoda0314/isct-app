// Read-only local path checks against the same walking mesh as CampusMap3D.
import {sampleSite} from '../../../scripts/ookayama/ground-test.mjs'
import http from 'node:http'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
const req=createRequire(import.meta.url),root=new URL('../',import.meta.url)
process.chdir(fileURLToPath(root))
const site=await sampleSite({day:'2026-04-03'}),w=site.world()
const r=Math.PI/180
const axes={taki:[84.2095248165,133.30642500006,6.629],seven:[0,0,7.7],south:[0,0,7.7],hon:[0,0,7.7],rail:[172.600563013,286.528375,-19.29],map:[0,0,0]}
const near=n=>Math.round(n*1000)/1000
function basis(axesID){
 const [x,y,a]=Array.isArray(axesID)?axesID:axes[axesID||'map']
 const cs=Math.cos(a*r),sn=Math.sin(a*r)
 return {eff:(u,v)=>[x+cs*u+sn*v,y-sn*u+cs*v],back:(X,Y)=>[(X-x)*cs-(Y-y)*sn,(X-x)*sn+(Y-y)*cs]}
}
function status(x,y,hint,tol=.27){
 let f=hint==null?w.routeFloor(x,y):w.floorBelow(x,y,hint+tol)
 if(!f||!Number.isFinite(f.z))return [null,9]
 const z=f.z
 return [near(z),w.blocked(x,y,z)?1:Math.abs(z-(hint??z))>Math.max(.41,tol)?2:0]
}
function doIt(j){
 const {eff,back}=basis(j.basis)
 if(j.op==='points')return j.p.map(([u,v,z])=>status(...eff(u,v),z??j.z,j.tol))
 if(j.op==='spots'){
  const list=req('../work/stops.json')
  return list.filter(s=>!j.ids||j.ids.includes(s.key)).map(({key,a})=>[key,...back(...a).map(near),near(a[2]-1.605),near(a[3])])
 }
 if(j.op==='plan'){
  const {box:[x1,y1,x2,y2],step=.25,z=null}=j
  const H=Math.round((y2-y1)/step),W=Math.round((x2-x1)/step)
  if(H*W>130000||Math.min(H,W)<1)throw Error('size limit')
  const rows=[]
  for(let i=0;i<=H;i++){
   let row=''
   for(let k=0;k<=W;k++){
    const x=x1+k*step,y=y2-i*step
    const [h,b]=status(...eff(x,y),z,j.tol)
    row+=b===9?'?':b===1?'#':b===2?'~':z!=null&&h-z>.113?'+':z!=null&&h-z<-.113?'-':'.'
   }
   rows.push(row)
  }
  return {...j,rows}
 }
 if(j.op==='path'){
  const d=awaitedPath(j)
  return d
 }
 if(j.op==='door'){
  const [l,b,r,t]=j.box
  return req('../work/geo.json').doors.map(([i,a,b,z,h,m,k])=>[i,back(...a).map(near),back(...b).map(near),near(z),near(h),m,k]).filter(([i,[u,v],p,z])=>u>=l&&v>=b&&u<=r&&v<=t&&(j.z==null||Math.abs(z-j.z)<.5))
 }
 if(j.op==='check'){
  if(!/^[a-z0-9_]+$/i.test(j.name))throw Error('bad name')
  Object.keys(req.cache).filter(x=>x.includes(fileURLToPath(root))).forEach(x=>delete req.cache[x])
  const {frame}=req('./locomotion.cjs'),ch=req('../chapters/'+j.name+'.cjs')
  return ch.shots.map(s=>{
   const bad=[],span=[],flags=[]
   let max=[0,0,0,0],last,travel=0,lo=99,hi=-99
   for(let i=0;i<s.frames;i+=3){
    let [x,y,z,yaw,pit]=frame(s,i).a
    const f=w.floorBelow(x,y,z-.27)
    const h=f?.z,d=z-h,k=!f||d<.81||d>2.081||w.blocked(x,y,h)
    lo=Math.min(lo,d);hi=Math.max(hi,d)
    if(k){
     let a=bad.at(-1)
     if(!a||i>a[1]+3){a=[i,i,...back(x,y).map(near),near(d)];bad.push(a)}else a[1]=i
    }
    if(last){
     const [X,Y,Z,Q,P]=last
     const diff=[Math.hypot(x-X,y-Y),Math.abs(z-Z),Math.abs(yaw-Q),Math.abs(pit-P)]
     diff.forEach((x,k)=>max[k]=Math.max(max[k],x*20))
     travel+=diff[0]
     if(diff[2]*20>66||diff[3]*20>46||diff[1]*20>2)flags.push(near(i/60))
    }
    if(j.every && i%Math.round(j.every*60)===0)span.push([i/60,...back(x,y).map(near),near(d),near(yaw),near(pit)])
    last=[x,y,z,yaw,pit]
   }
   return {key:s.key,seconds:s.duration,travel:near(travel),range:[near(lo),near(hi)],max:max.map(near),fast:flags.length,first:flags[0],bad:bad.map(([a,b,...q])=>[near(a/60),near(b/60),...q]).slice(0,25),span}
  })
 }
 throw Error('operation')
}
function awaitedPath(j){
 const {eff}=basis(j.basis),S=j.step||.24,h=j.z
 const cap=j.limit||4200,cache=new Map(),dist=new Map()
 const cell=(x,y)=>{
  const k=x+','+y
  if(cache.has(k))return cache.get(k)
  const loc=eff(x*S,y*S),[z,b]=status(...loc,h,j.tol)
  const v={x,y,z,k,b,valid:!b,loc}
  cache.set(k,v)
  return v
 }
 function find([x,y]){
  let d=1e9,best
  const u=Math.round(x/S),v=Math.round(y/S)
  for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){
   const c=cell(u+a,v+b),l=Math.hypot(x-c.x*S,y-c.y*S)
   if(c.valid&&l<d){d=l;best=c}
  }
  if(!best)throw Error('No foothold near '+x+', '+y)
  return best
 }
 function clear(a,b){
  const d=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)*S/.094))
  let H=a.z
  for(let i=1;i<=d;i++){
   const [z,k]=status(...eff((a.x+(b.x-a.x)*i/d)*S,(a.y+(b.y-a.y)*i/d)*S),h,j.tol)
   if(k||Math.abs(H-z)>.26)return false
   H=z
  }
  return true
 }
 function route(start,end){
  const src=find(start),dst=find(end)
  if(clear(src,dst))return [src,dst]
  const g=q=>Math.hypot(q.x-dst.x,q.y-dst.y)
  const frontier=[{q:src,c:0,est:g(src)}],seen=new Map(),costs=new Map([[src.k,0]])
  while(frontier.length&&seen.size<cap){
   let n=0
   for(let i=1;i<frontier.length;i++)if(frontier[i].est<frontier[n].est)n=i
   const e=frontier[n];frontier[n]=frontier.at(-1);frontier.pop()
   const {q,c}=e
   if(seen.has(q.k))continue
   seen.set(q.k,e)
   if(q===dst){
    const rev=[]
    for(let v=e;v;v=v.prev)rev.push(v.q)
    rev.reverse()
    const p=[src]
    for(let i=0;i<rev.length-1;){
     let t=rev.length-1;while(t>i+1&&!clear(rev[i],rev[t]))t--
     p.push(rev[t]);i=t
    }
    return p
   }
   for(const [u,v] of dirs){
    const a=cell(q.x+u,q.y+v)
    if(!a.valid||seen.has(a.k)||Math.abs(q.z-a.z)>.27)continue
    if(u&&v&&(!cell(q.x+u,q.y).valid||!cell(q.x,q.y+v).valid))continue
    const w=c+(u&&v?1.4142:1)+(e.prev&&(e.prev.q.x!==q.x-u||e.prev.q.y!==q.y-v)?.113:0)
    if(w>=(costs.get(a.k)??1e10))continue
    costs.set(a.k,w);frontier.push({q:a,c:w,prev:e,est:w+1.131*g(a)})
   }
  }
  return []
 }
 const dirs=[[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]],out=[]
 for(let k=1;k<j.p.length;k++){
  const path=route(j.p[k-1],j.p[k]);out.push(path.length?path.map(p=>[near(p.x*S),near(p.y*S),p.z]):null)
 }
 return out
}
const server=http.createServer((req,res)=>{
 if(req.method!=='POST'||req.url!=='/walk'){res.writeHead(404);res.end();return}
 let raw='';req.setEncoding('utf8')
 req.on('data',s=>{raw+=s;if(raw.length>500000)req.destroy()})
 req.on('end',()=>{
  try{
   const j=JSON.parse(raw)
   if(j.op==='stop'){res.end('done');server.close();return}
   const out=JSON.stringify(Array.isArray(j)?j.map(doIt):doIt(j))
   res.setHeader('Content-Type','application/json; charset=utf-8');res.end(out)
  }catch(e){res.statusCode=400;res.end(String(e.stack))}
 })
})
server.listen(0,'127.0.0.1',()=>{
 fs.writeFileSync('work/nav-port.txt',String(server.address().port));console.log('ready',server.address().port)
})

