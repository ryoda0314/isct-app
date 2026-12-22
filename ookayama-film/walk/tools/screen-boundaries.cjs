// Verify the decoder selects the requested picture on each side of a cut,
// using mediaTime from Chrome rather than reconstructing time from the UI.
const fs=require('node:fs'),path=require('node:path'),pp=require('puppeteer')
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
process.chdir(path.resolve(__dirname,'..'))
async function check(){
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio','--disable-gpu','--autoplay-policy=no-user-gesture-required']})
 try{
  const p=await b.newPage(),errors=[],logs=[]
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('request',q=>{if(!/^(file|data|blob):/.test(q.url()))errors.push(q.url())})
  await p.setViewport({width:1270,height:900,deviceScaleFactor:1})
  for(const file of ['寄り道日和.html','5分版.html']){
   await p.goto(pathToFileURL(path.resolve(file)).href)
   await p.waitForFunction('film.readyState>=1 && film.duration>250')
   for(const format of ['full','lite']){
    if(await p.$eval('#quality',s=>s.value)!==format)await p.select('#quality',format)
    await p.waitForFunction(w=>!restore&&!film.seeking&&film.readyState>=1&&film.videoWidth===w,{},format==='full'?2560:1280)
    await p.evaluate(()=>film.pause())
    const rows=await p.evaluate(async()=>{
     const list=[]
     const flip=(t,scene)=>new Promise((resolve,reject)=>{
      const at=(t+.5)/60
      const end=setTimeout(()=>reject(Error('Seek timeout '+t+' '+JSON.stringify(list.at(-1)))),12000)
      let id=0,back=0,done=false
      const complete=()=>{
       if(done||!back||film.seeking||Math.abs(at-film.currentTime)>.002)return
       const row={target:t,decoded:Math.round(back.mediaTime*60),scene,selected:areas[chosen].id,level:by('level').textContent}
       list.push(row)
       done=true
       film.removeEventListener('seeked',complete)
       clearTimeout(end)
       if(id)film.cancelVideoFrameCallback(id)
       resolve()
      }
      function sample(_,data){
       id=0
       back=data
       complete()
       if(!done)id=film.requestVideoFrameCallback(sample)
      }
      film.addEventListener('seeked',complete)
      id=film.requestVideoFrameCallback(sample)
      film.currentTime=at
     })
     // Seek to the preceding keyframe's last displayed picture, then to
     // the first picture of the new location. Skip the initial poster.
     for(let i=1;i<areas.length;i++){
      const n=areas[i].first
      await flip(n-1,areas[i-1].id)
      await flip(n,areas[i].id)
     }
     return list
    })
    const bad=rows.filter(r=>r.target!==r.decoded||r.scene!==r.selected||!r.level)
    console.log(file,format,rows.length,'frames at cuts, issues',bad.length,JSON.stringify(bad.slice(0,3)))
    logs.push({file,format,rows,bad})
    fs.writeFileSync('work/qa/browser-cuts.json',JSON.stringify(logs,null,1))
   }
  }
  assert.equal(logs.reduce((n,r)=>n+r.rows.length,0),188)
  assert.equal(logs.reduce((n,r)=>n+r.bad.length,0),0)
  assert.deepEqual(errors,[])
 }finally{await b.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
