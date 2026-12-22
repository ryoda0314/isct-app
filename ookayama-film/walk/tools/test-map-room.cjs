const assert=require('node:assert/strict'),fs=require('node:fs'),pp=require('puppeteer'),path=require('node:path'),{pathToFileURL,fileURLToPath}=require('node:url')
process.chdir(path.resolve(__dirname,'..'))
;(async()=>{
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-gpu','--mute-audio']})
 try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',q=>{if(!/^(file|data|blob):/.test(q.url()))errors.push(q.url())})
 const file=pathToFileURL(path.resolve('preview/36-Walk-Map.html')).href
 for(const [w,h] of [[1360,844],[390,812]]){
  await p.setViewport({width:w,height:h,deviceScaleFactor:1})
  await p.goto(file)
  await p.waitForFunction('document.querySelector(".scene")&&document.querySelector("img").naturalWidth>900')
  const info=await p.evaluate(()=>[document.body.scrollWidth,[...document.querySelectorAll('.scene')].map(l=>l.href),document.querySelectorAll('.hotspot[href]').length])
  assert.ok(info[0]<=w);assert.equal(info[2],info[1].length*2)
  for(const u of info[1]){
   const url=new URL(u),id=url.hash.split('=')[1]
   const html=fs.readFileSync(fileURLToPath(url),'utf8')
   assert.ok(html.includes('bookmarkedPlace()')&&html.includes('"id":"'+id+'"'))
  }
  await p.screenshot({path:'work/qa/map-room-'+w+'.jpg',quality:91})
  const id=w===1360?'plaza':'window'
  await Promise.all([p.waitForNavigation(),p.click('.hotspot.dot[data-id="'+id+'"]')])
  await p.waitForFunction(id=>areas[chosen].id===id&&!film.seeking&&Math.abs(film.currentTime-areas[chosen].first/60)<.06,{},id)
  console.log('map room',w,info[1].length,id,await p.evaluate(()=>film.currentTime))
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
