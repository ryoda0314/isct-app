const pp=require('puppeteer'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
;(async()=>{
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio']})
 try{
  const p=await b.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(String(e)))
  const file=pathToFileURL(path.resolve(process.argv[2]||'寄り道日和.html')).href
  for(const mode of ['button','escape','quality','hash','jump','muted']){
   await p.goto('about:blank')
   await p.goto(file+'#scene=arrival')
   await p.waitForFunction('film.readyState>=3&&!film.seeking&&!by("prepare").hidden')
   await p.evaluate(mode=>{film.muted=mode==='muted';film.volume=.37},mode)
   await p.click('#prepare')
   await p.waitForFunction('!!preparation && film.muted && !film.paused')
   if(mode==='button'||mode==='muted')await p.click('#prepare')
   if(mode==='escape')await p.keyboard.press('Escape')
   if(mode==='quality')await p.select('#quality','lite')
   if(mode==='hash')await p.evaluate(()=>location.hash='scene=plaza&t=112.2')
   if(mode==='jump')await p.click('#nextButton')
   await p.waitForFunction('!preparation&&!film.seeking&&film.readyState>=2&&!restore')
   await new Promise(r=>setTimeout(r,1750))
   const current=await p.evaluate(()=>[film.paused,film.currentTime,film.muted,film.volume,areas[chosen].id,!!document.querySelector(".hold"),!by("prepare").hidden])
   console.log(mode,current)
   assert.equal(current[0],mode!=='jump')
   assert.equal(current[2],mode==='muted')
   assert.equal(current[3],.37)
   assert.equal(current[4],mode==='jump'?'square':mode==='hash'?'plaza':'arrival')
   assert.equal(current[5],false)
   assert.equal(current[6],mode!=='jump')
   if(!['hash','jump'].includes(mode))assert.ok(Math.abs(current[1]-13.4)<.01)
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
