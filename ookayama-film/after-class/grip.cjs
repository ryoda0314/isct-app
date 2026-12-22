const fs=require('fs'),pp=require('puppeteer'),{build}=require('../../ookayama-3d-gemini/node_modules/esbuild')
async function main(){
 const js=await build({absWorkingDir:__dirname,entryPoints:['grip.js'],write:false,platform:'browser',format:'iife',bundle:true,define:{'process.env.NODE_ENV':'"production"'},logLevel:'error'})
 const b=await pp.launch({headless:true,executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11','--force_high_performance_gpu','--force-color-profile=srgb','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 try{
  const p=await b.newPage()
  await p.setContent('<!doctype html><meta charset=utf-8>')
  await p.addScriptTag({content:js.outputFiles[0].text})
  await p.evaluate(()=>mount())
  const between=process.argv[2]==='between'
  const positions=(process.argv[2]==='take'||between)?Array.from({length:38},(_,j)=>621+j):[621,630,635,639,643,648,658]
  for(const [light,i] of [...(between?[]:[[0,0],[1,0],[2,0]]),...positions.map(i=>[0,i])]){
   const png=await p.evaluate(q=>hold(q),{time:(i+(between?.5:0))/30,light})
   fs.writeFileSync('work/rushes/'+(between?'n':'m')+light+String(i).padStart(3,'0')+'.png',Buffer.from(png,'base64'))
  }
  console.log('ok',positions.length)
 }finally{await b.close()}
}
main().catch(e=>{console.error(e.stack);process.exit(1)})

