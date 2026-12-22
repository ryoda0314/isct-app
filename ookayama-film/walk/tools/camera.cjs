// Record from the live scene in order. A fixed-size JPEG scratch frame feeds
// the 4:4:4 intermediate. Only a completed and checked take is published.
const fs=require('node:fs'),path=require('node:path')
const {execFileSync,spawn}=require('node:child_process'),{once}=require('node:events')
const {frame,fps}=require('./locomotion.cjs')
const hosts=require('./rooms.cjs')
const root=path.resolve(__dirname,'..')
const file=x=>path.join(root,x)
const ff=execFileSync('python',['-c','import imageio_ffmpeg as m;print(m.get_ffmpeg_exe())'],{encoding:'utf8'}).trim()
const send=async(out,data)=>{if(out.stdin.destroyed)throw Error('encoder offline');if(!out.stdin.write(data))await once(out.stdin,'drain')}
const write=(name,data)=>fs.writeFileSync(file(name),JSON.stringify(data,null,1))
const lock={hosts:hosts.length,stamps:69}
async function verify(ctx){
 await ctx.page.waitForFunction("ref.current.getMap().areTilesLoaded() && !film.extrasRef.current.materialsPending",{polling:180,timeout:65000})
 const data=await ctx.run(()=>{
  const f=film.extrasRef.current
  const m=ref.current.getMap()
  return {tiles:m.areTilesLoaded(),readySources:Object.keys(m.getStyle().sources).filter(k=>m.isSourceLoaded(k)),trees:!!film.vegRef.current,assets:f?.filmAssets,applied:window.builtInteriors?.loaded,hosts:Array.from(film.insideHosts.current||[]),floors:film.viewRef.current.filter(f=>f.type==='floor').length,compiled:!f?.materialsPending,mesh:[film.meshSeqRef.current,film.meshShownRef.current,film.insideSeqRef.current,film.insideShownRef.current],world:[innerWidth,innerHeight]}
 })
 const a=data.assets
 if(a?.junction===false)throw Error("Station artwork missing")
 if(!data.trees||!data.tiles||a?.compiled!==18||!data.applied||!data.compiled||hosts.some(x=>!data.hosts.includes(x))||!a?.plaza||a.stamps<lock.stamps||a.failed.length||a.waiting.length||a.ready||!a.books||!a.market||!a.geometry.mesh||!a.geometry.floors||data.floors!==228||data.mesh[0]!==data.mesh[1]||data.mesh[2]!==data.mesh[3])throw Error('Not ready '+JSON.stringify(data))
 return data
}
async function inspect(ctx,s){
 if(s.follow){
  // Sample only the intended level, then smooth the height response of the
  // body across individual kerb stones. Changing floors needs an explicit path.
  const q=Array.from({length:Math.ceil(s.frames/3)+1},(_,i)=>frame(s,Math.min(s.frames-1,i*3)).a.slice(0,3))
  const floor=await ctx.run(points=>{
   const w=film.worldForView()
   return points.map(([x,y,z])=>w.routeFloor(x,y,z-1.605)?.z??null)
  },q)
  const eyes=typeof s.follow==='number'?s.follow:1.605
  const path=floor.map((z,k)=>z==null||Math.abs(z+eyes-q[k][2])>1.57?q[k][2]:z+eyes)
  s.heights=path.map((v,i)=>{
   let h=0,w=0
   for(let j=-14;j<=14;j++){
    const t=Math.max(0,Math.min(path.length-1,i+j)),r=Math.exp(-.5*(j/5.65)**2)
    h+=path[t]*r;w+=r
   }
   return +(h/w).toFixed(6)
  })
 }
 const list=Array.from({length:Math.ceil(s.frames/3)},(_,i)=>frame(s,i*3).a.slice(0,3))
 const checked=await ctx.run(points=>{
  const w=film.worldForView()
  return points.map(([x,y,z])=>{
   const floor=w.floorBelow(x,y,z-.24)
   return [floor&&+floor.z.toFixed(4),floor&&w.blocked(x,y,floor.z),+z.toFixed(4)]
  })
 },list)
 const blocked=checked.map(([z,k,h],i)=>k||z==null||h-z<.89||h-z>2.04?i:-1).filter(i=>i>=0)
 return {points:checked.length,bad:blocked.length,from:blocked[0]/20,to:blocked.at(-1)/20,lowest:Math.min(...checked.map(p=>p[2]-p[0])),highest:Math.max(...checked.map(p=>p[2]-p[0]))}
}
module.exports=async function camera(ctx,j){
 const {prep,run,wait}=ctx
 const ids=[j.roll||j.scout||j.resolve].flat()
 const dir=j.trial?'work/trial':'work/takes'
 fs.mkdirSync(file(dir),{recursive:true})
 const capture=async spec=>{
  for(let retry=0;retry<6;retry++){
   const result=await run(spec=>storyFrame(spec),{...spec,lock})
   if(result!=='pending')return result
   // The focal point has already moved in storyFrame. Wait on the actual
   // source and material queues, including DEM tiles, and expose the same
   // frame again. Do not advance the simulation or add frames while waiting.
   await ctx.page.waitForFunction("ref.current.getMap().areTilesLoaded() && !film.extrasRef.current.materialsPending && film.meshSeqRef.current===film.meshShownRef.current && film.insideSeqRef.current===film.insideShownRef.current",{polling:24,timeout:70000})
   if(retry>2){await prep(spec);await verify(ctx)}
  }
  throw Error('Unstable surfaces '+spec.id)
 }
 for(const ref of ids){
  const ch=require('../chapters/'+ref+'.cjs')
  const shots=ch.shots.filter(s=>!j.only||j.only.includes(s.key))
  if(!shots.length)throw Error('No takes for '+ref)
  for(const s of shots){
   const target=dir+'/'+s.id
   if(j.roll&&!j.force&&fs.existsSync(file(target+'.json'))&&fs.existsSync(file(target+'.mp4')))continue
   await run(id=>{
    window.filmSignal=[];window.tourSignals=['square_corner','arrival_run'].includes(id)
    window.filmBoards=[];window.tourBoards=['arrival_run','home_path'].includes(id)
   },s.id)
   const motion=await inspect(ctx,s)
   const spec=i=>frame(s,Math.max(0,Math.min(s.frames-1,i)))
   if(j.resolve){console.log('path',s.id,JSON.stringify(motion));continue}
   await prep(spec(0))
   const assets=await verify(ctx)
   if(j.scout){
    const picks=Array.isArray(j.scoutAt)?j.scoutAt:[0,.25,.5,.75,1]
    for(const [q,v] of picks.entries()){
     const res=await capture({...spec(Math.round(s.frames*v)),w:j.px||912,hold:q===0?220:85})
     fs.writeFileSync(file('preview/'+(j.prefix||'test')+'-'+s.id+'-'+String(q).padStart(2,'0')+'.jpg'),Buffer.from(res,'base64'))
    }
    if(['arrival_run','home_path'].includes(s.id)){
     const boards=await run(()=>window.filmBoards)
     console.log('service rows',s.id,boards.length,JSON.stringify(boards.slice(-3)))
    }
    console.log('scout',s.id,JSON.stringify(motion));continue
   }
   const rate=j.rate||fps,stride=fps/rate
   if(stride%1!==0)throw Error('Frame rate')
   const count=Math.ceil(s.frames/stride),start=Date.now()
   // Output editions always use the same H.264 delivery settings. Take
   // encoding can use a verified 4:4:4 hardware encoder to give the map
   // more CPU time while preserving finer detail than the CRF 10 preset.
   const hardware=!j.trial&&!j.legacy&&fs.existsSync(file('work/camera-codec.json'))&&JSON.parse(fs.readFileSync(file('work/camera-codec.json'),'utf8')).verified==='nvenc444q5'&&fs.statfsSync(root).bavail*fs.statfsSync(root).bsize>88*1024**3
   const encoder=hardware?
    ['-c:v','h264_nvenc','-preset','p4','-tune','hq','-profile:v','high444p','-rc','constqp','-qp','5','-bf','0','-surfaces','6']:
    ['-c:v','libx264','-preset','veryfast','-crf',j.trial?'14':'10','-threads','4']
   const options=['-nostdin','-y','-v','error','-xerror','-threads','2','-f','image2pipe','-framerate',String(rate),'-vcodec','mjpeg','-i','pipe:0',
    ...(hardware?['-filter_threads','2']:[]),'-vf','scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv444p',
    ...encoder,'-g',String(rate*2),'-color_range','tv','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-an','-movflags','+faststart',
    '-progress',file(target+'.txt'),file(target+'.part.mp4')]
   const out=spawn(ff,options,{stdio:['pipe','ignore','inherit'],windowsHide:true}),closed=once(out,'close')
   out.stdin.on('error',()=>{})
   let n=0
   const markers=[]
   let prev=null,prevMatrix=null
   // A held bitmap can have a different camera timestamp. Record that
   // separately from the encoder frame count for every roll.
   const audit={encoder:encoder[1],total:0,bytes:0,single:0,block:0,blocks:0,pending:0,tileWaits:0,retries:0,bitmapHolds:[],staticMatrix:[],method:'single'}
   const report=async(n,jpg,status)=>{
    if(j.trial)return
    try{await require('./progress.cjs')({id:s.id,n,jpg,status})}
    catch(err){console.warn('progress',err.message)}
   }
   console.log('begin',s.id,count,JSON.stringify(motion),new Date().toLocaleTimeString())
   let socket=null
   const optionsPath=file('work/batch-ok.json')
   const captureSpec=i=>({...spec(i),filename:'jw_take',w:j.px||0,quality:j.trial?.956:.983,hold:i===0?160:0,no:i,lock})
   const single=async i=>{
     audit.single++
     const result=await capture(captureSpec(i))
     if(!Array.isArray(result)||result.length!==16)throw Error('Projection missing at '+s.id+i)
     const jpg=await fs.promises.readFile(file('work/plates/jw_take.jpg'))
     return [{n:i,matrix:result,jpg}]
   }
   const consume=async batch=>{
    for(const {n:i,matrix:result,jpg} of batch){
     if(i!==n*stride)throw Error('Frame order '+s.id+' at '+n+': '+i)
     if(jpg.length<5000||jpg.at(-1)!==217||jpg.at(-2)!==255)throw Error('Frame read failed '+s.id+'/'+i)
     if(!result.every(Number.isFinite))throw Error('Invalid projection at '+i)
     if(prev&&jpg.equals(prev))audit.bitmapHolds.push(i)
     if(prevMatrix&&result.every((x,k)=>x===prevMatrix[k]))audit.staticMatrix.push(i)
     prev=jpg;prevMatrix=result
     audit.total++;audit.bytes+=jpg.length
     if(n===0||n+1===count||n%Math.ceil(count/4)===0){
       markers.push({n,camera:spec(i).a,matrix:result})
       fs.writeFileSync(file(target+'-'+n+'.jpg'),jpg)
     }
     await send(out,jpg)
     n++
     if(n===1||n%120===0||n===count){
      if(socket)fs.writeFileSync(file('work/plates/jw_take.jpg'),jpg)
      await report(n,jpg,'撮影中')
     }
     if(n%120===0)console.log(s.id,n,count,Math.round(n*10000/(Date.now()-start))/10,'fps')
    }
   }
   try{
    let config={}
    if(!j.trial&&!j.legacy&&stride===1&&fs.existsSync(optionsPath)){
     try{
      config=JSON.parse(fs.readFileSync(optionsPath,'utf8'))
      if(config.verified&&config.size>0&&config.size<=16){
       socket=await require('./transport.cjs').transport(ctx)
       audit.method=(config.worker?'worker':'main')+(config.sync?'-redraw':'-repaint')
       console.log('capture block',s.id,config.size,config.sync,audit.method,audit.encoder)
      }
     }catch(e){console.warn('using single exposures',e.message)}
    }
    audit.captureMs=audit.wallMs=0
    await require('./buffer.cjs')({
     count,stride,config,consume,single,metrics:audit,
     hold:()=>fs.existsSync(file('work/hold.txt')),
     check:k=>{if(n!==k)throw Error('Out of order camera data in '+s.id+' '+k+' '+n)},
     draw:socket?async(start,size)=>{
      const specs=Array.from({length:size},(_,k)=>captureSpec(start+k))
      return socket.block(specs,config.sync,false,!!config.worker)
     }:null,
     stop:e=>{
      socket.close();socket=null
      console.warn('retry via single exposure',s.id,n,e.message)
     }
    })
    out.stdin.end()
    const [code]=await closed
    const matches=[...fs.readFileSync(file(target+'.txt'),'utf8').matchAll(/^frame=(\d+)/gm)]
    if(code!==0||n!==count||+matches.at(-1)?.[1]!==count)throw Error('Bad count or stream '+code+' '+n+'/'+count)
    fs.renameSync(file(target+'.part.mp4'),file(target+'.mp4'))
    const end=await verify(ctx)
    if(audit.total!==count||audit.single+audit.block!==count)throw Error('Exposure log mismatch')
    if(audit.bitmapHolds.length||audit.staticMatrix.length)console.warn('review captures',s.id,JSON.stringify(audit).slice(0,340))
    const {signals,boards}=await run(()=>({signals:window.filmSignal||[],boards:window.filmBoards||[]}))
    if(s.id==='square_corner'&&(!assets.assets.junction||signals.length<count))throw Error('Missing junction phases, check signal and artwork')
    write(target+'.json',{id:s.id,n,rate,assets,validated:end.compiled,motion,markers,shot:s,audit,signals,boards})
    await report(n,null,'撮影済み')
    console.log('saved',s.id,n,(n*1000/(Date.now()-start)).toFixed(2),'fps',new Date().toLocaleTimeString())
   }finally{socket?.close();if(!out.stdin.writableEnded)out.stdin.end()}
  }
 }
}
