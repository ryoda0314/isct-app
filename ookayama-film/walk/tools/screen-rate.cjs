// Measure presentation and on-screen navigation separately from the 60 Hz file.
// Example node tools/screen-rate.cjs 寄り道日和.html arrival 0 44 full
const pp=require('puppeteer'),{pathToFileURL}=require('node:url')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
async function test(){
 const [name,chapter='arrival',start='0',length='44',quality='lite',mode='map',settle='0',gpu='gpu']=process.argv.slice(2)
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio',...(gpu==='soft'?['--disable-gpu']:gpu==='normal'?[]:['--enable-gpu','--use-angle=d3d11']),...(gpu==='cpu'?['--disable-accelerated-video-decode']:[]),'--force-color-profile=srgb','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']})
 try{
 const p=await b.newPage(),errors=[]
 await p.setViewport({width:1536,height:910,deviceScaleFactor:1})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errors.push(r.url())})
 await p.goto(pathToFileURL(path.resolve(name)).href)
 await p.waitForFunction('film.readyState>=1')
 if(await p.evaluate(()=>quality.value)!==quality){
  await p.select('#quality',quality)
  await p.waitForFunction('!film.seeking&&film.readyState>=1&&!restore')
 }
 if(mode==='wide')await p.click('#mapToggle')
 const result=await p.evaluate(async({chapter,start,length,settle})=>{
  const area=areas.find(c=>c.id===chapter)
  if(!area)throw Error(chapter)
  const time=area.first/60+start
  const spans=[],render=[],holds=[]
  const layout=routeMap.layout.bind(routeMap),draw=routeMap.draw.bind(routeMap)
  const fmt=n=>Math.round(n*1000)/1000
  routeMap.layout=(...args)=>{const at=performance.now();layout(...args);spans.push([fmt(film.currentTime),fmt(performance.now()-at)])}
  routeMap.draw=(...args)=>{const at=performance.now();draw(...args);render.push(performance.now()-at)}
  const next=type=>new Promise(resolve=>film.addEventListener(type,resolve,{once:true}))
  film.muted=true
  film.pause()
  if(film.currentTime!==time){const done=next('seeked');film.currentTime=time;await done}
  if(film.readyState<3)await next('canplay')
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  if(settle>0){
   await document.fonts.ready
   await new Promise(r=>setTimeout(r,settle))
  }
  const quality=()=>{const q=film.getVideoPlaybackQuality();return [q.totalVideoFrames,q.droppedVideoFrames,q.corruptedVideoFrames||0]}
  const before=quality(),dur=Math.min(film.duration-time,length)
  let presented=0,callbacks=0,started=0,last=null,n=0,first=null
  const waits=[]
  const track=e=>waits.push([e.type,fmt(film.currentTime)])
  for(const x of ['waiting','stalled','error'])film.addEventListener(x,track)
  const go=(ts,m)=>{
   const frame=Math.round(m.mediaTime*60)
   if(!callbacks){started=performance.now();presented=m.presentedFrames;first=frame}
   if(last!=null&&frame-last!==1)holds.push([frame,frame-last,m.presentedFrames-presented])
   last=frame
   callbacks++
   n=film.requestVideoFrameCallback(go)
  }
  const stop=new Promise((resolve,reject)=>{
   const handle=setTimeout(()=>reject(Error('Slow screen')),1000*(dur*2+18))
   const end=()=>{clearTimeout(handle);resolve()}
   const check=()=>{if(film.ended||film.currentTime>=time+dur-.003)end();else requestAnimationFrame(check)}
   requestAnimationFrame(check)
  })
  n=film.requestVideoFrameCallback(go)
  await film.play()
  await stop
  film.pause()
  film.cancelVideoFrameCallback(n)
  const [decoded,dropped,corrupt]=quality().map((s,i)=>s-before[i])
  const r=render.slice(2).sort((a,b)=>a-b)
  return {width:film.videoWidth,height:film.videoHeight,start:time,end:fmt(film.currentTime),elapsed:fmt((performance.now()-started)/1000),decoded,dropped,corrupt,callbacks,first,last,displayChanges:holds.length,changes:holds,waits,layout:spans,drawMs:[.50,.98,1].map(k=>fmt(r[Math.floor(k*(r.length-1))]||0))}
 },{chapter,start:+start,length:+length,settle:Number(settle)})
 assert.deepEqual(errors,[])
 assert.ok(result.decoded>0&&result.callbacks>0)
 assert.equal(result.corrupt,0)
 const id=[path.parse(name).name,chapter,start,quality,mode,...(+settle?['ready'+settle]:[]),...(gpu==='gpu'?[]:[gpu])].join('-')
 const out=path.join('work/qa','rate-'+id+'.json')
 fs.mkdirSync('work/qa',{recursive:true})
 fs.writeFileSync(out,JSON.stringify(result,null,1))
 console.log(out,JSON.stringify({...result,changes:result.changes.slice(0,6)}))
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
