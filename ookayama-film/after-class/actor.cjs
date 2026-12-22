// Keep the artist's VRM and its setup helpers in their original project.
// Local server accepts a single VRM URL and in-project film frames only.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const pp=require('puppeteer'),{build}=require('../../ookayama-3d-gemini/node_modules/esbuild')
process.chdir(__dirname)
const V=process.env.OOKAYAMA_ACTOR||path.join(process.env.USERPROFILE,'Desktop','v')
const model=path.join(__dirname,'ScienceTokyo-Roomwear90-NoNails.vrm')
if(!fs.existsSync(model))throw Error('Run python round-avatar.py to prepare the local VRM first.')
const cli=process.argv[2]||'test'
const width=+(process.env.ACTOR_W||(['take','keyart','film'].includes(cli)?2560:1744))
fs.mkdirSync('work/actor',{recursive:true})
const actionFile=()=>fs.readFileSync('actor-movement.js','utf8')
const M=path.join(V,'node_modules')
async function main(){
 const src=await build({absWorkingDir:__dirname,entryPoints:['actor.js'],write:false,platform:'browser',format:'iife',bundle:true,nodePaths:[M],alias:{'@model':path.join(V,'src/avatar'),'three':path.join(M,'three'),'@pixiv/three-vrm':path.join(M,'@pixiv/three-vrm')},define:{'process.env.NODE_ENV':'"production"'},logLevel:'error'})
 const serve=http.createServer((req,res)=>{
  const key=req.url.slice(1)
  if(key===''){res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!DOCTYPE html><meta charset=utf-8><style>body{margin:0}</style>');return}
  if(key==='favicon.ico'){res.statusCode=204;res.end();return}
  const file=key==='model.vrm'?model:/^[a-z]\d{5}$/.test(key)?'work/rushes/'+key+'.jpg':''
  if(file&&fs.existsSync(file)){
   res.setHeader('Content-Length',fs.statSync(file).size);res.setHeader('Content-Type',file===model?'model/gltf-binary':'image/jpeg');fs.createReadStream(file).pipe(res);return
  }
  if(req.method==='POST'&&/^save\/[a-zA-Z0-9_-]{1,48}$/.test(key)){
   const out=fs.createWriteStream('work/rushes/'+key.slice(5)+'.jpg');req.pipe(out);out.on('finish',()=>res.end('ok'));return
  }
  res.statusCode=404;res.end()
 })
 await new Promise(resolve=>serve.listen(0,'127.0.0.1',resolve))
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',protocolTimeout:240000,args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11','--force_high_performance_gpu','--force-color-profile=srgb','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']})
 try{
  const p=await b.newPage()
  p.on('console',m=>{if(m.type()!=='warn')console.log(m.type(),m.text().slice(0,1700))})
  p.on('pageerror',e=>console.log(e.stack))
  await p.goto('http://127.0.0.1:'+serve.address().port+'/')
  await p.addScriptTag({content:src.outputFiles[0].text})
  console.log('Model 90',await p.evaluate(w=>initActor(w),width))
  async function job(a){
   await p.addScriptTag({content:'{'+actionFile()+'}'})
   delete require.cache[require.resolve('./portraits.cjs')]
   await require('./portraits.cjs')({p,a,fs})
  }
  if(cli!=='studio')await job({id:cli})
  else{
   for(;;){
    const entry=fs.readdirSync('work/actor').filter(f=>f.endsWith('.json')).sort()[0]
    if(!entry){await new Promise(r=>setTimeout(r,470));continue}
    const filename='work/actor/'+entry
    try{
     const a=JSON.parse(fs.readFileSync(filename,'utf8'))
     if(a.quit){fs.renameSync(filename,filename+'.done');break}
     console.log('begin',entry,new Date().toLocaleTimeString())
     await job(a)
     console.log('ready',entry,new Date().toLocaleTimeString())
     fs.renameSync(filename,filename+'.done')
    }catch(e){console.error(e);fs.renameSync(filename,filename+'.error')}
   }
  }
 }finally{await b.close();serve.close()}
}
main().catch(e=>{console.error(e.stack);process.exit(1)})
