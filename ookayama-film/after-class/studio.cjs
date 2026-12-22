// Build an isolated copy in memory and expose a virtual camera. Source app files stay untouched.
const path=require("path"),fs=require("fs"),http=require("http"),pp=require("puppeteer")
const {build}=require("../../ookayama-3d-gemini/node_modules/esbuild")
process.chdir(__dirname)
for(const d of ['work','preview','work/rushes'])fs.mkdirSync(d,{recursive:true})
const wait=t=>new Promise(r=>setTimeout(r,t))
const escaped=(txt)=>txt.replace(/\n/g," ").slice(0,350)
const base='../../public'
const roam=process.argv.includes('--roam')

const hosts=roam?require('../walk/tools/rooms.cjs'):['bmvj4e1wfjq0s','lib-under','lib-learn','hon-block-24','stn-under','k70-body','hon-lect-core','w5-2f','w5-base']
const html='<!doctype html><meta charset=utf-8><style>*{box-sizing:border-box}html,body,#root{margin:0;width:100%;height:100%;overflow:hidden}</style><link rel="stylesheet" href="/js/maps/maplibre-gl/5.24.0/maplibre-gl.min.css"><div id="root"></div><script src="/js/maps/maplibre-gl/5.24.0/maplibre-gl.min.js"></script><script type="module" src="/scene.js"></script>'
async function start(){
const bundle=await build({absWorkingDir:__dirname,entryPoints:['scene.jsx',...['Mesh','Canopy','Shade','Paving'].map(x=>'../../campus-sns/campus3d'+x+'Worker.js')],outdir:'work/build',entryNames:'[name]',write:false,bundle:true,format:'esm',jsx:'automatic',loader:{'.js':'jsx'},define:{'process.env.NODE_ENV':'"production"'},logLevel:'error',plugins:[{name:'shoot',setup(b){if(roam)require('../walk/tools/preload.cjs')(b);b.onLoad({filter:/CampusMap3D\.jsx$/},({path})=>{
 let s=fs.readFileSync(path,'utf8').replaceAll('serviceClock()', '(window.storySec!=null ? {day:"weekday",sec:window.storySec} : serviceClock())')
 const belt='escalatorMesh(E.geoms, performance.now() / 1000)'
 if(!s.includes(belt))throw Error('Station step clock changed: review the capture transform')
 s=s.replace(belt,'escalatorMesh(E.geoms, (window.escTime = window.storyT ?? 0))')
 s=s.replace("transformConstrain: constrain,", "transformConstrain: (center,zoom)=>({center,zoom}),")
 .replace("const settle = () => {","const settle = () => { return;")
 .replace("if (!walkRef.current && map.getMaxZoom()", "if (false && map.getMaxZoom()")
 .replace("maxTileCacheSize: liteNow ? 9 : 20","maxTileCacheSize: 80")
 .replace("const nearHosts = () => {",`const nearHosts = () => {
   if(nearRef.current)return false;
   nearRef.current=new Set(${JSON.stringify(hosts)});return true;`)
 .replace('insideHosts.current=near;',`insideHosts.current=near;
   window.builtInteriors={hosts:Array.from(near||[]),loaded:!!res,counts:Object.fromEntries(Object.entries(res||{}).filter(([k,o])=>o?.count>0).map(([k,o])=>[k,o.count]))};`)
 .replace('const nearRings = useMemo',`window.film={trainsRef,doorsRef,stepDoors,trainsAt,psdRef,meshSeqRef,meshShownRef,insideSeqRef,insideShownRef,nearRef,extrasRef,skyRef,lookRef,envRef,vegRef,worldForView,bridgesRef,viewRef,weatherRef,previewWeather,insideHosts,sky:()=>{mapRef.current.setSky(skyOf(lookRef.current,skyRef.current?.colors))}};
  const nearRings = useMemo`)
 return {contents:s,loader:"jsx"}
})}}]})
const js=Object.fromEntries(bundle.outputFiles.map(f=>['/'+path.basename(f.path),f.contents]))
const server=http.createServer((req,res)=>{
 const url=decodeURIComponent(req.url.split('?')[0])
 if(req.method==='POST'&&/^\/take\/[a-zA-Z0-9_-]{1,46}$/.test(url)){
   const out=fs.createWriteStream((url.startsWith('/take/jw_')?'../walk/work/plates/':'work/rushes/')+url.slice(6)+'.jpg')
   req.pipe(out);out.on('finish',()=>{res.end("ok")});return
 }
 if(url==='/favicon.ico'){res.writeHead(204);res.end();return}
 if(url==='/'){res.setHeader('Content-Type','text/html;charset=utf-8');res.end(html);return}
 if(js[url]){res.setHeader('Content-Type','text/javascript');res.end(js[url]);return}
 const f=path.resolve(base,'.'+url)
 if(!f.startsWith(path.resolve(base)+path.sep)||!/^\/(map-3d|map-dem|js\/maps)\//.test(url)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();if(url!='/favicon.ico')console.log('missing',url);return}
 const ext=path.extname(f).slice(1)
 res.setHeader('Content-Type',({js:"text/javascript",css:"text/css",webp:"image/webp",png:"image/png",json:"application/json"})[ext]||'application/octet-stream')
 fs.createReadStream(f).pipe(res)
})
await new Promise(r=>server.listen(0,"127.0.0.1",r))
const b=await pp.launch({headless:true,executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",protocolTimeout:240000,defaultViewport:{width:1440,height:810,deviceScaleFactor:1},args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist','--force_high_performance_gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--disable-features=CalculateNativeWinOcclusion','--force-color-profile=srgb']})
try{
 const page=await b.newPage()
 let warnings=0
 page.on('console',m=>{if(m.type()!=='warn'||warnings++<15) console.log(m.type(),escaped(m.text()))})
 page.on('pageerror',e=>console.log('ERR',e.stack?.slice(0,800)))
 page.on('error',e=>console.log('CRASH',e))
 await page.goto('http://127.0.0.1:'+server.address().port+'/')
 console.log(await page.evaluate(()=>{let gl=document.createElement('canvas').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}))
 await page.waitForFunction('window.film && film.meshShownRef.current>0 && film.insideSeqRef.current>0 && film.insideSeqRef.current===film.insideShownRef.current',{timeout:300000,polling:500})
 const run=async (fn,arg)=>page.evaluate(fn,arg)
 const shoot=async(name,a,t=480,w=960,q=.96)=>{
  const img=await run(([a,t,q,w])=>pose(a,t,q,w),[a,t,q,w])
  fs.writeFileSync(name+'.jpg',Buffer.from(img,'base64'))
 }
 console.log('READY',await run(()=>[ref.current.getMap().getCanvas().width,film.nearRef.current.size,film.envRef.current?.sun]))
 fs.writeFileSync('work/positions.json',JSON.stringify(await run(()=>positions()),null,1))
 const studio=require('./studio-lib.cjs')
 await studio({page,run,shoot,wait})
}finally{await b.close();server.close()}
}
start().catch(e=>{console.error(e);process.exit(1)})
