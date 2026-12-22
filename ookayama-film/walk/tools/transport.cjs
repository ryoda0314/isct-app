// Recorded shots have a fixed camera clock. Make exactly one synchronous
// MapLibre redraw per exposure and pass the full-quality JPEG directly
// to the local encoder. Extra redraws between exposures are unnecessary.
const fs=require('node:fs'), http=require('node:http'),path=require('node:path')
const {once}=require('node:events')
const {randomUUID}=require('node:crypto')
const root=path.resolve(__dirname,'..')
async function transport(ctx){
 const token=randomUUID(),origin=new URL(ctx.page.url()).origin
 const pending=new Map(),max=12*1024*1024
 const server=http.createServer((req,res)=>{
  const url=req.url
  const len=Number(req.headers['content-length'])
  function reply(code){
   res.writeHead(code,{'cache-control':'no-store','Access-Control-Allow-Origin':origin})
   res.end()
  }
  if(req.method!=='POST'||req.headers.origin!==origin||!url.startsWith('/'+token+'/')||!Number.isSafeInteger(len)||len<5000||len>max)return reply(403)
  const key=Number(url.split('/')[2])
  if(!Number.isSafeInteger(key)||key<0||pending.has(key)||pending.size>=24)return reply(409)
  const parts=[]
  req.on('data',data=>parts.push(data))
  req.on('end',()=>{
   const data=Buffer.concat(parts)
   if(data.length!==len||data[0]!==255||data[1]!==216||data.at(-2)!==255||data.at(-1)!==217)return reply(422)
   pending.set(key,data)
   reply(204)
  })
  req.on('error',()=>res.destroy())
 })
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 const url='http://127.0.0.1:'+server.address().port+'/'+token+'/'
 const script=fs.readFileSync(path.resolve(root,'../after-class/shoot.js'),'utf8').replace(/\r/g,'')
 const i=script.indexOf('    const send=async blob=>{')
 const j=script.lastIndexOf('   }catch(err){reject(err)}')
 const k=script.lastIndexOf('  m.triggerRepaint()')
 if(i<0||j<=i||k<=j){server.close();throw Error('Review the map capture callbacks')}
 const body=script.slice(0,i)
    .replace('window.storyFrame=', 'window.takeExposure=')
    .replace("if(filename==='bench')window.tt?.push(Math.round(performance.now()-before))","if(spec.timer)spec.timer.push(+(performance.now()-before).toFixed(2))")
  +`
    if(spec.worker){
     const sent=window.queueSensor(cv,spec.url,quality??.983)
     stamp()
     resolve({matrix,sent})
     return
    }
    const str=cv.toDataURL('image/jpeg',quality??.983).slice(23)
    const bytes=Uint8Array.fromBase64(str)
    stamp()
    // Each payload has its own index. Wait for outstanding HTTP writes
    // before crossing the block boundary, even if a tile is pending.
    const sent=fetch(spec.url,{method:'POST',body:bytes,cache:'no-store'})
      .then(r=>r.ok?true:String(r.status)).catch(e=>e.message)
    resolve({matrix,sent})
`+script.slice(j,k)+'  if(spec.fast)m.redraw(); else m.triggerRepaint()'+script.slice(k+'  m.triggerRepaint()'.length)
 const sensor=fs.readFileSync(path.join(__dirname,'sensor.js'),'utf8').replace('__worker__',()=>JSON.stringify(fs.readFileSync(path.join(__dirname,'exposure-worker.js'),'utf8')))
 await ctx.page.addScriptTag({content:sensor})
 await ctx.page.addScriptTag({content:body})
 const block=async(specs,sync=true,measure=false,worker=false)=>{
  const z=await ctx.run(async({specs,url,sync,measure,worker})=>{
   const t=performance.now(),m=ref.current.getMap()
   const done=[],times=[],inFlight=[],sends=[]
   let frames=0,failure=null,waiting=0
   const count=()=>frames++
   m.on('render',count)
   const collect=async pair=>{
    const [start,wait]=pair
    const ok=await wait
    if(ok!==true)failure=ok
    sends.push(Math.round(performance.now()-start))
   }
   try{
    for(const spec of specs){
     const timer=measure?[]:null
     const expose=()=>window.takeExposure({...spec,fast:sync,worker,timer,url:url+spec.no})
     let r=await expose()
     // The pending branch exits the render callback before the image is
     // read. Keep the time and camera fixed until MapLibre settles. This
     // avoids draining the encoder merely for a newly visible DEM tile.
     for(let attempt=0;worker&&r==='pending'&&attempt<3;attempt++){
      waiting++
      const t1=performance.now()
      m.triggerRepaint()
      do{
       await new Promise(done=>setTimeout(done,10))
       if(m.areTilesLoaded()&&!film.extrasRef.current.materialsPending&&film.meshSeqRef.current===film.meshShownRef.current&&film.insideSeqRef.current===film.insideShownRef.current)break
      }while(performance.now()-t1<485)
      r=await expose()
     }
     if(r==='pending')break
     done.push(r.matrix)
     if(timer)times.push(timer)
     inFlight.push([performance.now(),r.sent])
     // An extra look-ahead lets the socket make progress while the
     // graphics driver is rendering the next camera position.
     if(inFlight.length>(worker?4:2))await collect(inFlight.shift())
     if(failure)break
    }
    for(const pair of inFlight)await collect(pair)
    if(failure)throw Error('Could not send an exposure '+failure)
    return {done,ms:Math.round(performance.now()-t),times,sends,frames,waiting}
   }finally{m.off('render',count)}
  },{specs,url,sync,measure,worker})
  const pictures=z.done.map((matrix,i)=>{
   const n=specs[i].no,jpg=pending.get(n)
   if(!jpg||matrix?.length!==16)throw Error('Missing exposure '+n)
   pending.delete(n)
   return {n,matrix,jpg}
  })
  if(pending.size)throw Error('Extra exposures')
  return {pictures,stats:{ms:z.ms,times:z.times,frames:z.frames,sends:z.sends,waiting:z.waiting}}
 }
 return {block,close(){server.close();server.closeAllConnections()}}
}
async function profile(ctx,j){
 const {run,prep}=ctx,{frame}=require('./locomotion.cjs')
 const s=require('../chapters/'+j.profile+'.cjs').shots[0]
 const start=Math.round((j.at||0)*60)
 const shots=Array.from({length:j.count||12},(_,no)=>({...frame(s,start+no),filename:'jw_clock',no,quality:.983,lock:{hosts:require('./rooms.cjs').length,stamps:69}}))
 const here=path.join(root,'work','qa','clock')
 fs.mkdirSync(here,{recursive:true})
 const t=await transport(ctx)
 try{
  await prep(shots[0])
  await ctx.page.waitForFunction("ref.current.getMap().areTilesLoaded() && !film.extrasRef.current.materialsPending")
  const check=async(sync,n,worker=false)=>{
   // A newly visited district can add a tile in the middle of a block.
   // Warm the full path, then compare identical sets of exposures.
   let all,pictures,stats
   for(let attempt=0;attempt<10;attempt++){
    all=Date.now()
    ;({pictures,stats}=await t.block(shots,sync,true,worker))
    if(n==='warm'||pictures.length===shots.length)break
    const stop=pictures.length
    await prep(shots[stop])
    await ctx.page.waitForFunction("ref.current.getMap().areTilesLoaded() && !film.extrasRef.current.materialsPending")
   }
   if(n!=='warm'&&pictures.length!==shots.length)throw Error('Tiles are still pending during '+n)
   console.log('clock',j.profile,n,sync?'manual':'repaint',pictures.length,(pictures.length*1000/(Date.now()-all)).toFixed(2),stats.frames,'draws',stats.ms,'ms',JSON.stringify(stats.times.slice(-6)))
   for(const {n:q,jpg} of pictures)fs.writeFileSync(path.join(here,j.profile+'-'+n+'-'+q+'.jpg'),jpg)
   return pictures
  }
  await check(false,'warm')
  const a=await check(false,'basic'),b=await check(true,'burst'),c=await check(true,'confirm')
  if(j.workers){
   const d=await check(true,'thread',true),e=await check(false,'parallel',true)
   if([d,e].some(r=>JSON.stringify(r.map(v=>v.matrix))!==JSON.stringify(b.map(v=>v.matrix))))throw Error('Unsteady sensor')
   return
  }
  const timed=[],rest=Date.now(),mats=[]
  for(const x of shots){
   const it=Date.now()
   const r=await run(async spec=>{const m=ref.current.getMap();let count=0
    const f=()=>count++
    m.on('render',f)
    try{const v=await storyFrame(spec);return [v,count]}
    finally{m.off('render',f)}
   },x)
   if(r[0]==='pending')throw Error('Unsteady reference')
   mats.push(r[0])
   fs.writeFileSync(path.join(here,j.profile+'-disk-'+x.no+'.jpg'),fs.readFileSync(path.join(root,'work/plates/jw_clock.jpg')))
   timed.push([Date.now()-it,r[1]])
  }
  const same=[a,b,c].map(q=>JSON.stringify(q.map(item=>item.matrix))===JSON.stringify(mats))
  console.log('clock',j.profile,'old',((shots.length*1000)/(Date.now()-rest)).toFixed(2),JSON.stringify(timed),JSON.stringify(same))
  if(!same.every(Boolean))throw Error('Check frame transforms')
 }finally{t.close()}
}
module.exports={transport,profile}
