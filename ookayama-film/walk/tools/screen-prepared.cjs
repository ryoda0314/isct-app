// Measure only the actual showing. Log preparation separately, including
// any dropped frames in the muted interval behind the paused picture.
const fs=require('node:fs'),path=require('node:path'),pp=require('puppeteer')
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
process.chdir(path.resolve(__dirname,'..'))
const [version='draft',...cases]=process.argv.slice(2)
async function run(kind){
 const [name,anchor,quality='full',length='5',size='1390']=kind.split('-')
 const offline=version==='portable'
 const main=offline?'work/share/':''
 const file=version==='draft'?'work/qa/readiness-'+name+'.html':
  name==='train'?'preview/05-From-The-Train.html':main+(name==='main'?'寄り道日和.html':'5分版.html')
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio']})
 const errors=[]
 try{
  const p=await b.newPage()
  await p.setViewport({width:+size,height:903,deviceScaleFactor:1})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errors.push(r.url())})
  const destination=pathToFileURL(path.resolve(file)).href+(anchor==='title'?'':'#scene='+anchor)
  await p.goto(destination)
  await p.waitForFunction('!film.seeking&&film.readyState>=3&&document.getElementById("prepare")')
  if(await p.$eval('#quality',s=>s.value)!==quality)await p.select('#quality',quality)
  await p.waitForFunction('!film.seeking&&film.readyState>=3&&!restore&&!by("prepare").hidden')
  await p.evaluate(()=>document.fonts.ready)
  await new Promise(r=>setTimeout(r,1100))
  const key='work/qa/prime-'+version+'-'+kind
  const photo=k=>p.screenshot({path:key+'-'+k+'.jpg',quality:91})
  const initial=await p.evaluate(()=>[film.paused,film.muted,film.currentTime,areas[chosen].id,film.videoWidth])
  assert.ok(initial[0]&&!initial[1])
  assert.equal(initial[3],anchor==='title'?'daybreak':anchor)
  if(process.env.STILLS)await photo('start')
  const mode=process.env.LEAD||''
  if(mode==='outside')await p.evaluate(()=>{const v=by('prepare');v.style.position='fixed';v.style.left='15px';v.style.top='7px';v.style.bottom='auto'})
  if(mode==='mutecontrols')await p.evaluate(()=>{film.controls=false})
  if(mode==='testcover')await p.addStyleTag({content:'.hold{pointer-events:none!important}'})
  await p.evaluate(seconds=>{
   const get=()=>{const q=film.getVideoPlaybackQuality();return [q.totalVideoFrames,q.droppedVideoFrames,q.corruptedVideoFrames||0]}
   const first=get(),t=film.currentTime,asked=performance.now(),fail=[]
   const end=Math.min(film.duration,t+seconds)
   let started=null,before=null,prev=null,firstFrame,lastFrame,t0,stops=[],deltas=[],drops=[]
   const fmt=t=>+t.toFixed(4)
   window.primeTest=new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(Error('No film '+[film.paused,!!preparation,film.currentTime])),(seconds+16)*1000)
    let complete=false
    const finish=()=>{
     if(complete)return
     complete=true
     clearTimeout(timeout)
     const now=get()
     resolve({t,end,actual:fmt(film.currentTime),warmMs:Math.round(started-asked),warmDrops:before[1]-first[1],elapsed:fmt((performance.now()-started)/1000),firstFrame,lastFrame,frames:now[0]-before[0],dropped:now[1]-before[1],corrupt:now[2]-before[2],stops,fail,deltas,drops})
     film.pause()
    }
    const tick=(_,r)=>{
     const frame=Math.round(r.mediaTime*60)
     if(prev===null)firstFrame=frame
     else if(prev+1!==frame)deltas.push([frame,frame-prev])
     prev=lastFrame=frame
     const count=get()[1]-before[1]
     if(count!==(drops.at(-1)?.[0]||0))drops.push([count,fmt(r.mediaTime-t)])
     if(r.mediaTime>=end-.017)finish()
     else film.requestVideoFrameCallback(tick)
    }
    for(const n of ['stalled','waiting','error'])film.addEventListener(n,()=>{if(started)stops.push([n,film.currentTime])})
    film.addEventListener('playing',()=>{
     if(preparation){
      if(!film.muted||!document.querySelector('.picture .hold'))fail.push('uncovered')
      return
     }
     if(started)return
     started=performance.now();before=get()
     if(film.muted||Math.abs(t-film.currentTime)>.08||document.querySelector('.hold'))fail.push(['restore',film.muted,film.currentTime])
     film.addEventListener('ended',finish,{once:true})
     film.requestVideoFrameCallback(tick)
    })
   })
  },Number(length))
  if(mode==='enter'){await p.focus('#prepare');await p.keyboard.press('Enter')}
  else await p.click('#prepare')
  if(mode==='away')await p.mouse.move(2,2)
  await p.waitForFunction('!!preparation && film.muted && !film.paused')
  const cover=await p.evaluate(()=>[by('elapsed').textContent,areas[chosen].id,film.muted])
  assert.equal(cover[1],initial[3])
  if(process.env.STILLS)await photo('pending')
  const info=await p.evaluate(()=>window.primeTest)
  fs.writeFileSync(key+'.json',JSON.stringify(info,null,1))
  console.log(kind,JSON.stringify({...info,deltas:info.deltas.slice(0,4),drops:info.drops.slice(0,4)}))
  assert.deepEqual(errors,[])
  assert.deepEqual(info.fail,[])
  assert.equal(info.corrupt,0)
  assert.ok(info.firstFrame>=Math.round(info.t*60)-1&&info.firstFrame<=Math.round(info.t*60)+3)
 }finally{await b.close()}
}
;(async()=>{for(const kind of cases)await run(kind)})().catch(e=>{console.error(e);process.exitCode=1})
