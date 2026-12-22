const pp=require('puppeteer'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-gpu','--mute-audio','--force-color-profile=srgb']})
 try{
  const p=await b.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('request',req=>{if(!/^(file|data|blob):/.test(req.url()))errors.push(req.url())})
  for(let [width,height] of [[1350,858],[390,844]]){
   await p.setViewport({width,height,deviceScaleFactor:1})
   await p.goto(pathToFileURL(path.resolve('撮影の進み具合.html')).href)
   await p.waitForFunction('document.querySelector("img").naturalWidth>600',{timeout:12000})
   let v=await p.evaluate(()=>[document.documentElement.scrollWidth,get('pc').textContent,get('title').textContent,get('landmark').textContent,document.querySelectorAll('.item').length,...Array.from(document.links).map(a=>a.getAttribute('href'))])
   console.log(v);assert.equal(v[0],width);assert.equal(v[4],32)
   for(const f of v.slice(5))assert.ok(fs.existsSync(f.split('#')[0]))
   if(await p.evaluate(()=>final)){
    const links=await p.$$eval('#list a',xs=>xs.map(a=>a.getAttribute('href')))
    assert.equal(links.length,32)
    assert.equal(new Set(links).size,32)
    assert.equal(links[31],'寄り道日和.html#scene=home')
   }
   await p.screenshot({path:'work/qa/state'+width+'.jpg',quality:89})
  }
  assert.equal(errors.length,0,errors.join(';'))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
