// Read our own file-only screening page with Chrome's media decoder.
const puppeteer=require('puppeteer'),{pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs')
const assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
async function run(){
 const [src,name='viewer',...times]=process.argv.slice(2),dest='work/qa/'
 fs.mkdirSync(dest,{recursive:true})
 const b=await puppeteer.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-gpu','--mute-audio','--force-color-profile=srgb','--autoplay-policy=no-user-gesture-required']})
 try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('request',req=>{if(!/^(file|data|blob):/.test(req.url()))errors.push(req.url())})
 await p.setViewport({width:1376,height:888,deviceScaleFactor:1})
 await p.goto(pathToFileURL(path.resolve(src)).href)
 await p.waitForFunction('document.querySelector("video").readyState>=1||document.querySelector("video").error',{timeout:25000})
 if(errors.length)throw Error(errors.join(','))
 const info=await p.evaluate(()=>[film.duration,film.videoWidth,film.videoHeight,areas.length,reel.frames/60,film.error?.message])
 console.log(src,info)
 assert.ok(Math.abs(info[0]-info[4])<.065)
 await p.evaluate(()=>document.fonts.ready)
 const capture=async label=>p.screenshot({path:dest+name+'-'+label+'.jpg',quality:91})
 await p.waitForFunction('film.readyState>=3&&!film.seeking')
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 await capture('start')
 for(const t of times.map(Number)){
  await p.evaluate(async t=>{
   film.pause()
   if(film.currentTime!==t)await new Promise(resolve=>{film.addEventListener('seeked',resolve,{once:true});film.currentTime=t})
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  },t)
  console.log(t,await p.evaluate(()=>[by('name').textContent,by('level').textContent,by('stops').querySelector('[aria-current=true]')?.innerText]))
  await capture(t)
 }
 await p.click('#mapToggle')
 assert.equal(await p.$eval('#side',v=>v.hidden),true)
 await p.click('#mapToggle')
 if(info[3]>1){
  await p.click('#cards .card:nth-child(2)')
  await p.waitForFunction('film.currentTime>=areas[1].first/60 && !film.paused')
  await p.evaluate(()=>film.pause())
  assert.equal(await p.evaluate(()=>chosen),1)
 }
 await p.click('#zoom')
 await capture('wide')
 for(const [width,height] of [[1024,768],[855,932],[390,844]]){
  await p.setViewport({width,height,deviceScaleFactor:1})
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const w=await p.evaluate(()=>document.body.scrollWidth)
  assert.ok(w<=width+1,'Viewport overflow '+w+' > '+width)
  await capture(width)
 }
 if(errors.length)throw Error(errors.join(','))
 console.log('OK')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
