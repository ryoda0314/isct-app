const assert=require('node:assert/strict'),fs=require('node:fs')
const pp=require('puppeteer'),{pathToFileURL}=require('node:url'),path=require('node:path')
const draft=process.argv.includes('--preview')
async function check(){
 process.chdir(__dirname)
 const standalone=process.argv.includes('--screening')
 const entry=path.resolve(standalone?'work/check-portable/Ookayama/index.html':'index.html')
 const html=pathToFileURL(entry).href
 const main=fs.readFileSync(entry,'utf8')
 let target=html
 if(draft){
  let src=main.replace('<head>','<head><base href="'+html+'">')
    .replace(/const file=base\+.*\n/,"const file=piano?'preview/12-Recital.mp4':'preview/11-Station60.mp4'\n")
    .replace("v.poster=base+'.jpg'","v.poster=piano?'preview/bench1012.jpg':'Ookayama-After-Class.jpg'")
  fs.writeFileSync('work/local-player.html',src)
  target=pathToFileURL(path.resolve('work/local-player.html')).href
 }
 const browser=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio','--force-color-profile=srgb','--no-default-browser-check']})
 try{
 const p=await browser.newPage()
 const errors=[]
 await p.setOfflineMode(true)
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('network dependency '+r.url())})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const expect=expr=>p.waitForFunction(expr,{timeout:10000})
 const evaluate=expr=>p.evaluate(expr)
 const snap=(k,fullPage=false)=>p.screenshot({path:'preview/player-'+k+'.jpg',type:'jpeg',quality:90,fullPage})
 await p.setViewport({width:1440,height:900})
 await p.goto(target)
 await expect("picture.readyState>=1 && !picture.error && document.querySelectorAll('#list li').length===10")
 await evaluate('document.fonts.ready')
 await snap('wide')
 for(let [width,height] of [[1920,1080],[1366,768],[1024,768],[820,1080],[390,844],[320,640]]){
  await p.setViewport({width,height})
  const info=await evaluate('[document.documentElement.scrollWidth,document.getElementById("picture").clientWidth,document.querySelector("aside").getBoundingClientRect().bottom]')
  console.log('width',width,info)
  assert.ok(info[0]<=width)
  if(width===390)await snap('mobile',true)
 }
 await p.setViewport({width:1366,height:800})
 await p.select('#language','en')
 await p.click('#play')
 await expect('!picture.paused && picture.currentTime>.17')
 await evaluate('picture.currentTime=3.4')
 await expect('!picture.seeking && picture.textTracks[1].activeCues.length>0')
 console.log('cue',await evaluate('picture.textTracks[1].activeCues[0].text'))
 await p.mouse.move(5,5)
 await snap('captions')
 await evaluate('picture.pause()')
 const t=await evaluate('picture.currentTime')
 await p.select('#quality','light')
 await expect('picture.readyState>=2 && picture.currentTime>3 && !picture.seeking')
 assert.ok(await evaluate('picture.paused'))
 assert.ok(Math.abs(t-await evaluate('picture.currentTime'))<.11)
 if(!draft)assert.equal(await evaluate('picture.videoWidth'),1280)
 await p.select('#language','ja')
 await expect("picture.textTracks[0].mode==='showing'")
 if(!draft){
  for(let i of [2,3,4,5,6,7,8,9,10,1]){
   await p.click('#list li:nth-child('+i+') button')
   const seek=await evaluate('window.FILM_DATA.chapters['+(i-1)+'][0]')
   await expect('!picture.seeking && !picture.paused && Math.abs(picture.currentTime-'+seek+')<.6')
   console.log('chapter',i,await evaluate('picture.currentTime'))
   if(i===7){
     await evaluate('picture.currentTime=140.7')
     await expect('picture.readyState>=3&&!picture.seeking')
     await snap('recital')
   }
  }
  await p.select('#quality','hd')
  await expect('picture.readyState>=2 && picture.videoWidth===1920 && !picture.paused')
 }
 await p.click('#solo')
 await expect("picture.readyState>=1 && !picture.error && document.querySelectorAll('#list li').length===6")
 assert.ok(await evaluate('document.getElementById("subtitle").hidden'))
 assert.equal(await evaluate('picture.textTracks[0].mode="showing";picture.textTracks[0].cues.length'),0)
 if(!draft)assert.equal(await evaluate('picture.duration'),45.5)
 await p.click('#list li:nth-child(4) button')
 await expect('!picture.seeking && !picture.paused && Math.abs(picture.currentTime-19.72)<.91')
 await snap('piano')
 await p.click('#film')
 await expect("picture.readyState>=1 && !picture.error && document.querySelectorAll('#list li').length===10")
 if(!draft)assert.equal(await evaluate('picture.duration'),202)
 await expect("picture.textTracks[0].mode==='showing'&&picture.textTracks[0].cues.length===window.FILM_DATA.cues.length")
 assert.ok(await evaluate('picture.paused'))
 await p.select('#language','')
 assert.deepEqual(errors,[])
 console.log('Local player OK',draft?'sample':standalone?'extracted archive':'final')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e.stack);process.exit(1)})
