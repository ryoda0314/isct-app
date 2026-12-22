// Called by the local map studio in ../after-class. Optical effects run on the 3D
// depth buffer before readback. Nothing here uses a still as a moving background.
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..')
const file=(name)=>path.join(root,name)
const write=(name,data)=>fs.writeFileSync(file(name),JSON.stringify(data,null,1))
module.exports=async(ctx,j)=>{
 const {run,page,wait}=ctx
 await page.addScriptTag({path:'optics.js'})
 await page.addScriptTag({path:'shoot.js'})
 if(j.survey){
  const stops=await run(()=>stops())
  write('work/stops.json',stops)
  console.log(stops.length,'stops',stops.filter(s=>!s.exact).map(s=>s.key),'off floor')
  const info=await run(()=>({sky:film.skyRef.current?.colors,sun:film.envRef.current?.sun,weather:film.weatherRef.current,vis:document.visibilityState,dimensions:[innerWidth,innerHeight],doors:film.doorsRef.current.list.map((d,i)=>[i,d.a,d.b,d.z0,d.z1,d.motif,!!d.gate])}))
  write('work/geo.json',info)
 }
 if(j.eval){
  const q=await page.evaluate(j.eval)
  write('work/'+j.tag+'.json',q)
  console.log('sample',j.tag,JSON.stringify(q).slice(0,160))
 }
 const stops=JSON.parse(fs.readFileSync(file('work/stops.json')))
 if(j.clearance){
  const a=await require('./clearance.cjs')(run,j,stops)
  write('work/'+(j.clearTag||'clearance')+'.json',a)
  console.log('scanned',Object.keys(a).length,'plans')
 }
 const by=Object.fromEntries(stops.map(s=>[s.key,s.a]))
 const prep=async s=>{
  await run(s=>storyFrame(s),{...s,w:240,hold:940})
  await page.waitForFunction('film.extrasRef.current && !film.extrasRef.current.materialsPending',{polling:125,timeout:160000})
 }
 if(j.profile)return require('./transport.cjs').profile({...ctx,prep},j)
 if(j.views){
  for(const [name,v,options={}] of j.views){
   const a=typeof v==='string'?by[v]:v
   if(!a)throw Error('Missing stop '+v)
   const spec={id:name,a,glass:{f:9,ap:.58,gain:1,warm:.26,gold:.28},sec:36775,time:0,w:j.px||1024,hold:128,quality:.973,...options}
   if(j.warm!==false)await prep(spec)
   const jpg=await run(s=>storyFrame(s),spec)
   fs.writeFileSync(file('preview/'+name+'.jpg'),Buffer.from(jpg,'base64'))
  }
 }
 if(j.benchmark){
  for(const spot of j.benchmark)for(const encoder of (j.encoders||['data'])){
   const a=by[spot].concat([0,9])
   const spec={a,encoder,below:!!j.below,sec:j.sec??36900,time:1,glass:{ap:.51,f:9,gain:1,warm:.14},quality:.968}
   await prep(spec)
   const start=Date.now()
   const times=await run(async({spec,spot,n})=>{
    let z=[]
    for(let i=0;i<n;i++){
     const t=performance.now()
     spec.a[3]+=.075
     spec.time+=1/60
     await storyFrame({...spec,filename:'jw_bench'+spot+'_'+i})
     z.push(Math.round(performance.now()-t))
    }
    return z
   },{spec,spot,n:j.count||12})
   console.log('bench',spot,encoder,(1000*times.length/(Date.now()-start)).toFixed(2),JSON.stringify(times))
  }
 }
 if(j.roll||j.scout||j.resolve)await require('./camera.cjs')({...ctx,prep,stops},j)
}
