// Test opening an actual local chapter link and pressing Play, in a fresh
// browser. The optional variations affect only the isolated test page.
const fs=require('node:fs'),path=require('node:path'),pp=require('puppeteer')
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function one(kind){
 const [mode,quality='full',device='normal']=kind.split('-')
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio',...(device==='soft'?['--disable-gpu']:device==='decoder'?['--disable-accelerated-video-decode']:[])]})
 try{
  const p=await b.newPage()
  await p.setViewport({width:1536,height:910,deviceScaleFactor:1})
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.on('request',req=>{if(!/^(file|data|blob):/.test(req.url()))errors.push(req.url())})
  const url=pathToFileURL(path.resolve('寄り道日和.html')).href
  await p.goto(url+(mode==='title'?'':'#scene=arrival'))
  await p.waitForFunction('film.readyState>=3&&!film.seeking')
  if(quality==='lite'){
   await p.select('#quality',quality)
   await p.waitForFunction('!restore&&film.videoWidth===1280&&!film.seeking&&film.readyState>=3')
  }
  const pos=await p.evaluate(async mode=>{
   await document.fonts.ready
   const e=film
   if(mode==='buffer'||mode==='surface'){
    const v=document.createElement('video')
    v.muted=true;v.playsInline=true;v.preload='auto';v.src=e.currentSrc
    if(mode==='surface'){
     v.style.cssText='width:140px;position:absolute;top:110px;right:12px;pointer-events:none'
     document.body.appendChild(v)
    }
    await v.play()
    await new Promise(r=>setTimeout(r,1420))
    v.pause();v.removeAttribute('src');v.load();v.remove()
   }
   if(mode==='card'||mode==='still'||mode==='float'){
    const seek=e.currentTime
    const c=document.createElement('canvas')
    c.width=e.videoWidth;c.height=e.videoHeight
    c.getContext('2d').drawImage(e,0,0)
    c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
    if(mode==='float')c.style.opacity='.98'
    e.parentNode.appendChild(c)
    e.muted=true
    await e.play()
    await new Promise(r=>setTimeout(r,mode==='still'?725:1435))
    e.pause();e.muted=false
    await new Promise(r=>{e.addEventListener('seeked',r,{once:true});e.currentTime=seek})
    c.remove()
   }
   if(mode==='single'){
    const start=e.currentTime
    e.muted=true
    await e.play()
    await new Promise(r=>setTimeout(r,1420))
    e.pause();e.muted=false
    await new Promise(r=>{e.addEventListener('seeked',r,{once:true});e.currentTime=start})
   }
   if(mode==='plain'){
    cancelClock()
    routeMap.draw=()=>{}
    routeMap.layout=()=>{}
   }
   if(mode==='gpu'){
    e.style.willChange='transform'
    e.style.transform='translate3d(0,0,0)'
   }
   if(mode==='mute')e.muted=true
   if(mode==='wide')by('mapToggle').click()
   if(mode==='blend')e.style.opacity='.999'
   if(mode==='read'){
    const c=document.createElement('canvas')
    c.width=320;c.height=180
    c.getContext('2d').drawImage(e,0,0,320,180)
   }
   return e.currentTime
  },mode)
  await p.bringToFront()
  await wait(['card','float','still'].includes(mode)?35:1790)
  const logfile=[]
  for(let trial=0;trial<2;trial++){
   if(trial){
    await p.evaluate(t=>{film.currentTime=t},pos)
    await p.waitForFunction('!film.seeking&&film.readyState>=3')
    await wait(mode==='rest'?16000:500)
   }
   await p.evaluate(()=>{
    const before=film.getVideoPlaybackQuality(),at=film.currentTime
    const changes=[],drops=[]
    let prev=Math.round(at*60)-1,old=0
    window.measureStart=()=>new Promise((resolve,reject)=>{
     const deadline=setTimeout(()=>reject(Error('Playback did not start')),12000)
     const tick=(_,r)=>{
      const n=Math.round(r.mediaTime*60),q=film.getVideoPlaybackQuality()
      if(n-prev!==1)changes.push([n-prev,+(r.mediaTime-at).toFixed(3)])
      const count=q.droppedVideoFrames-before.droppedVideoFrames
      if(count!==old)drops.push([count,+(r.mediaTime-at).toFixed(3)])
      prev=n;old=count
      if(r.mediaTime-at<3.5)film.requestVideoFrameCallback(tick)
      else{
       film.pause()
       clearTimeout(deadline)
       resolve({at,decoded:q.totalVideoFrames-before.totalVideoFrames,count,changes,drops})
      }
     }
     film.requestVideoFrameCallback(tick)
    })
    window.monitor=window.measureStart()
   })
   await p.keyboard.press('Space')
   const r=await p.evaluate(()=>window.monitor)
   logfile.push(r)
  }
  assert.deepEqual(errors,[])
  fs.writeFileSync('work/qa/start-'+kind+'.json',JSON.stringify(logfile,null,1))
  console.log(kind,logfile.map(r=>r.count+':'+r.drops.map(d=>d[1]).join('/')).join(' -> '))
 }finally{await b.close()}
}
;(async()=>{for(const kind of process.argv.slice(2))await one(kind)})().catch(e=>{console.error(e);process.exitCode=1})
