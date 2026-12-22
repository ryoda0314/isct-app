// Exercise local pin links, the table, keyboard navigation and the map drawer.
const {pathToFileURL}=require('node:url'),path=require('node:path'),pp=require('puppeteer')
const fs=require('node:fs'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const read=f=>fs.readFileSync(f,'utf8')
function proof(){
 const content=read('preview/30-First-Half.html').split('const reel=')[1].split('\n')[0]
 const data=JSON.parse(content)
 data.lite='../../preview/30-First-Half.mp4'
 data.guide={...JSON.parse(read('work/qa/map-anchors.json')),src:'data:image/jpeg;base64,'+fs.readFileSync('work/qa/map-paper.jpg').toString('base64')}
 let s=read('tools/player.html')
 for(const [key,value] of Object.entries({style:read('tools/paper.css')+'\n'+read('tools/index-map.css'),map:read('tools/map.js'),app:read('tools/player.js')+'\n'+read('tools/index-map.js'),data:JSON.stringify(data)}))s=s.replace('{{'+key+'}}',()=>value)
 const file='work/qa/map-test.html'
 fs.writeFileSync(file,s)
 return file
}
async function check(){
 const [name='proof',dest='browser-map']=process.argv.slice(2)
 const file=pathToFileURL(path.resolve(name==='proof'?proof():name)).href
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-gpu','--mute-audio','--force-color-profile=srgb','--autoplay-policy=no-user-gesture-required']})
 try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',q=>{if(!/^(file|data|blob):/.test(q.url()))errors.push(q.url())})
 await p.setViewport({width:1376,height:965,deviceScaleFactor:1})
 await p.goto(file+'#map')
 await p.waitForFunction('by("tour")?.open && by("tourSheet")?.naturalWidth>500 && film.readyState>=1',{timeout:17000})
 const snap=title=>p.screenshot({path:'work/qa/'+dest+'-'+title+'.jpg',quality:92})
 await snap('overview')
 const info=await p.evaluate(()=>{
  const q=Array.from(document.querySelectorAll('a.hotspot'))
  const pts=reel.guide.anchors,scenes=areas.map(c=>c.id)
  const bad=pts.map((a,i)=>{
   const e=q[i]
   if(e.dataset.scene!==a.id||!e.href.endsWith('#scene='+a.id))return [i,'wrong link']
   if(!reel.short&&!reel.preview&&!scenes.includes(a.id))return [i,'unknown scene']
   if(a.w<20||a.h<20||a.x<0||a.x+a.w>reel.guide.W||a.y<0||a.y+a.h>reel.guide.H)return [i,'outside map']
   if(i<32){
    for(let j=0;j<i;j++)if(Math.abs(a.x-pts[j].x)<a.w&&Math.abs(a.y-pts[j].y)<a.h)return [i,'overlap',j]
   }
   return null
  }).filter(Boolean)
  return {count:q.length,bad,short:reel.short,preview:reel.preview}
 })
 assert.equal(info.count,64);assert.deepEqual(info.bad,[])
 await p.click('#tourZoom');assert.equal(await p.$eval('#tourImage',e=>e.classList.contains('enlarged')),true)
 await p.keyboard.press('Escape')
 await p.waitForFunction('!by("tour").open && location.hash!=="#map"')
 await p.click('#openTour')
 await p.waitForFunction('by("tour").open')
 if(info.short){
  await Promise.all([p.waitForNavigation(),p.click('.hotspot.dot[data-scene="plaza"]')])
  await p.waitForFunction('areas[chosen].id==="plaza"&&!film.seeking')
  assert.ok(await p.evaluate(()=>!reel.short))
 }else{
  for(const [which,id] of [['dot','arrival'],['row',info.preview?'library':'home']]){
   await p.click('.hotspot.'+which+'[data-scene="'+id+'"]')
   await p.waitForFunction(id=>areas[chosen].id===id&&!film.paused&&!film.seeking&&!by('tour').open,{},id)
   await p.evaluate(()=>film.pause())
   await p.click('#openTour')
  }
 }
 await p.setViewport({width:390,height:844,deviceScaleFactor:1})
 if(!await p.evaluate(()=>by('tour').open))await p.click('#openTour')
 await p.waitForFunction('by("tour").open && by("tourSheet").complete')
 await snap('small')
 await p.click('#tourZoom')
 await snap('detail')
 await p.click('#tourClose')
 assert.ok(await p.evaluate(()=>document.body.scrollWidth<=window.innerWidth))
 assert.deepEqual(errors,[])
 console.log('Map verified',name,info)
 }finally{await b.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
