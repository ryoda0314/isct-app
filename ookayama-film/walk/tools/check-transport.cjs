// End-to-end test of delivery order on a local synthetic canvas.
const assert=require('node:assert/strict'),puppeteer=require('puppeteer'),http=require('node:http')
const {once}=require('node:events')
async function check(){
 const s=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end('<!doctype html><canvas width=900 height=540></canvas>')})
 s.listen(0,'127.0.0.1')
 await once(s,'listening')
 const b=await puppeteer.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-gpu']})
 try{
  const page=await b.newPage()
  await page.goto('http://127.0.0.1:'+s.address().port+'/')
  const run=(fn,a)=>page.evaluate(fn,a)
  const t=await require('./transport.cjs').transport({page,run})
  try{
   await run(()=>{
    const cv=document.querySelector('canvas'),g=cv.getContext('2d')
    const map={on(){},off(){},once(_,f){this.f=f},jumpTo(q){
     film.extrasRef.current.matrix=Array(16).fill(q.x)
     g.fillStyle='rgb(221,227,235)';g.fillRect(0,0,900,540);g.fillStyle='navy'
     g.font='bold 108px serif';g.fillText('frame '+q.x,200,260)
    },redraw(){const draw=this.f;this.f=null;draw?.()},triggerRepaint(){requestAnimationFrame(()=>this.redraw())},transform:{fov:55,height:540},getCanvas(){return cv}}
    window.film={doorsRef:{current:{open:[]}},extrasRef:{current:{}}}
    window.started=true;window.eyeCamera=p=>p
    window.ref={current:{getMap:()=>map}}
   })
   await run(()=>{
    // Simulate a newly visible tile on a few specific exposures. No
    // payload is available until the exact same index is requested again.
    const capture=window.takeExposure
    const map=ref.current.getMap()
    map.areTilesLoaded=()=>true
    for(const k of ['meshSeqRef','meshShownRef','insideSeqRef','insideShownRef'])film[k]={current:1}
    window.takeExposure=spec=>{
     if(window.waitFor?.has(spec.no)){
      waitFor.delete(spec.no)
      return Promise.resolve('pending')
     }
     return capture(spec)
    }
   })
   for(const [turn,sync] of [true,false,true,false].entries()){
    const lag=turn<2?[]:[2,3,8,11]
    await run(ix=>window.waitFor=new Set(ix),lag)
    const specs=Array.from({length:12},(_,no)=>({a:[no,0,0,0,90,55,1,12],filename:'jw_clock',no}))
    const r=await t.block(specs,sync,true,true)
    assert.equal(r.pictures.length,specs.length)
    assert.equal(r.stats.waiting,lag.length)
    for(const [i,p] of r.pictures.entries()){
     assert.equal(i,p.n);assert.equal(i,p.matrix[0])
     if(i)assert.ok(!r.pictures[i-1].jpg.equals(p.jpg))
    }
    console.log('ordered',sync,r.stats.ms,r.pictures[0].jpg.length)
   }
  }finally{t.close()}
 }finally{s.close();await b.close()}
}
check().catch(e=>{console.error(e);process.exit(1)})
