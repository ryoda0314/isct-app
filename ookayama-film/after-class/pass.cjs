// A transparent pass, filmed with the same matrices as the station.
const fs=require('fs'),pp=require('puppeteer'),{build}=require('../../ookayama-3d-gemini/node_modules/esbuild')
const {frame,FPS,spline}=require('./timeline.cjs')
const between=process.argv[2]==='between'
const name=n=>'work/rushes/'+(between?'l':'d')+String(n).padStart(5,'0')
const shot=process.argv[2]==='take'||between,frames=shot?Array.from({length:53},(_,i)=>300+i):[305,309,313,316,318,321,324,327,329,332,335,338,340,342,348]
async function main(){
 const js=await build({absWorkingDir:__dirname,entryPoints:['pass.js'],write:false,platform:'browser',format:'iife',bundle:true,define:{'process.env.NODE_ENV':'"production"'},logLevel:'error'})
 const b=await pp.launch({headless:true,executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",defaultViewport:{width:1536,height:864,deviceScaleFactor:1},args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11','--force_high_performance_gpu','--force-color-profile=srgb','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 try{
  const p=await b.newPage()
  await p.setContent('<!doctype html><meta charset=utf-8><style>body{margin:0}</style>')
  await p.addScriptTag({content:js.outputFiles[0].text})
  p.on('console',m=>{if(m.type()!=='warn')console.log(m.text().slice(0,450))})
  await p.evaluate(w=>setup(w),shot?2560:1664)
  for(let i of frames){
   const t=(i+(between?.5:0))/FPS,{a}=frame(t)
   const bytes=await p.evaluate(q=>cardFrame(q),{t,i,m:JSON.parse(fs.readFileSync(name(i)+'.json')),a,back:shot?null:'data:image/jpeg;base64,'+fs.readFileSync(name(i)+'.jpg','base64')})
   fs.writeFileSync(shot?'work/rushes/'+(between?'q':'p')+String(i).padStart(5,'0')+'.png':'preview/pass-'+i+'.jpg',Buffer.from(bytes,'base64'))
  }
  console.log('Station insert ready',frames.length)
 }finally{await b.close()}
}
main().catch(e=>{console.error(e.stack);process.exit(1)})

