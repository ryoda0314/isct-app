// Test both editions in a fresh, offline Chrome window using the local URLs.
const pp=require('puppeteer'),path=require('node:path'),{pathToFileURL}=require('node:url')
const fs=require('node:fs'),assert=require('node:assert/strict')
process.chdir(path.join(__dirname,'..'))
async function run(){
 const pdir=process.argv[2]||'.',test=process.argv[3]||'release'
 const file=path.resolve(pdir,'寄り道日和.html')
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-gpu','--mute-audio','--force-color-profile=srgb','--autoplay-policy=no-user-gesture-required']})
 try{
  const p=await b.newPage(),errors=[]
  p.on('request',q=>{if(!/^(file|data|blob):/.test(q.url()))errors.push(q.url())})
  p.on('pageerror',e=>errors.push(e.message))
  const ready=async()=>{
   await p.waitForFunction('document.querySelector("video")?.readyState>=1||document.querySelector("video")?.error')
   const result=await p.evaluate(async()=>{
    await document.fonts.ready
    if(film.error)throw Error(film.error.message)
    if(Math.abs(film.duration-reel.frames/60)>.055)throw Error('Duration')
    const widths=new Set(cardEls.map(e=>e.querySelector('img').width))
    const src=areas.map(c=>c.thumb)
    await Promise.all(src.map(s=>{const x=new Image();x.src=s;return x.decode()}))
    return [areas.length,reel.frames,film.videoWidth,film.videoHeight,!!reel.full]
   })
   console.log('screen',test,result)
   return result
  }
  await p.setViewport({width:1360,height:910,deviceScaleFactor:1})
  await p.goto(pathToFileURL(file).href)
  for(const kind of ['long','short']){
   const [stops,frames,w,h,full]=await ready()
   const duration=frames/60
   assert.equal(stops,kind==='long'?32:17)
   assert.equal(frames,kind==='long'?107694:18000)
   assert.equal(w,full?2560:1280);assert.equal(h,full?1440:720)
   const survey=await p.evaluate(()=>{
    const bad=[],add=(id,n,m)=>bad.push([id,n,m])
    let count=0,places=0
    for(const [i,c] of areas.entries()){
     for(const [j,[t,label]] of c.markers.entries()){
      const x=c.first/60+t+.002
      refresh(x)
      count++
      if(chosen!==i||marker!==j||by('name').textContent!==c.title)add(c.id,j,'seek')
      if(!by('stops').querySelector('[aria-current=true]')?.innerText.includes(label))add(c.id,j,'marker')
     }
     for(const [t,level] of c.levels){
      refresh(c.first/60+t+.004)
      places++
      if(by('level').textContent!==level)add(c.id,t,'floor')
      const a=Math.max(0,Math.floor(t*4)),z=routeMap.project(c.track[a])
      if(z.some(v=>!Number.isFinite(v)))add(c.id,t,'marker off map')
     }
    }
    refresh(0)
    return {count,places,bad}
   })
   console.log('positions',survey.count,survey.places)
   assert.deepEqual(survey.bad,[])
   if(full){
    const mark=duration*.4451
    await p.evaluate(t=>new Promise(resolve=>{film.onseeked=resolve;film.currentTime=t}),mark)
    for(const state of ['lite','full']){
     await p.select('#quality',state)
     await p.waitForFunction((w,t)=>!film.seeking&&film.readyState>1&&film.videoWidth===w&&Math.abs(film.currentTime-t)<.055,{timeout:42000},state==='lite'?1280:2560,mark)
    }
   }
   for(const width of [1536,1250,1040,876,720,683,540,414,390,363,320]){
    await p.setViewport({width,height:906,deviceScaleFactor:1})
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const scroll=await p.evaluate(()=>[document.body.scrollWidth,document.documentElement.scrollWidth])
    assert.ok(Math.max(...scroll)<=width+1,'Overflow '+[kind,width,scroll])
    if([1250,720,390].includes(width))await p.screenshot({path:'work/qa/'+test+'-'+kind+'-'+width+'.jpg',quality:93})
   }
   await p.setViewport({width:1360,height:910,deviceScaleFactor:1})
   await p.waitForFunction('!film.seeking')
   await p.click('#cards .card:nth-child(2)')
   await p.waitForFunction('chosen===1 && !film.paused')
   await p.evaluate(()=>film.pause())
   const q=await p.evaluate(()=>{
    const c=areas[chosen],i=Math.floor(c.track.length*.62)
    const [x,y]=routeMap.project(c.track[i]),r=routeMap.fg.getBoundingClientRect()
    return [r.left+x,r.top+y,c.first/60+i*.25]
   })
   await p.mouse.click(q[0],q[1])
   await p.waitForFunction(t=>Math.abs(film.currentTime-t)<.45&&chosen===1&&!film.paused, {timeout:14000},q[2])
   await p.evaluate(()=>film.pause())
   if(kind==='short'){
    assert.ok(await p.evaluate(()=>by('longScene').getAttribute('href')==='寄り道日和.html#scene=arrival'))
    await Promise.all([p.waitForNavigation(),p.click('#longScene')])
    await p.waitForFunction('chosen===1 && !film.seeking && Math.abs(film.currentTime-areas[1].first/60)<.06')
    assert.equal(await p.evaluate(()=>film.paused),true)
    await p.evaluate(()=>location.hash='scene=plaza&t=112.3')
    await p.waitForFunction('areas[chosen].id==="plaza"&&!film.seeking&&Math.abs(film.currentTime-(areas[chosen].first/60+112.3))<.06')
    assert.equal(await p.evaluate(()=>by('level').textContent),'B2F')
    await p.goto(pathToFileURL(file).href)
   }else await Promise.all([p.waitForNavigation(),p.click('nav .other')])
  }
  assert.equal(p.url(),pathToFileURL(file).href)
  assert.deepEqual(errors,[])
  console.log('All checks passed')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
