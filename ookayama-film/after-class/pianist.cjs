const fs=require('fs'),pp=require('puppeteer'),{build}=require('../../ookayama-3d-gemini/node_modules/esbuild')
process.chdir(__dirname)
const act=process.argv[2]||'test'
const S=JSON.parse(fs.readFileSync('work/keys.json'))
S.gesture=JSON.parse(fs.readFileSync('work/pianist.json'))
async function main(){
 const bench=act==='bench'||act==='bench-test'
 const js=await build({absWorkingDir:__dirname,entryPoints:['concert.js'],write:false,platform:'browser',format:'iife',bundle:true,define:{'process.env.NODE_ENV':'"production"'},logLevel:'error'})
 const browser=await pp.launch({headless:true,executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",defaultViewport:{width:1536,height:864,deviceScaleFactor:1},args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11','--force_high_performance_gpu','--force-color-profile=srgb','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 const p=await browser.newPage()
 p.on("console",m=>{if(m.type()!=='warn')console.log(m.text().slice(0,660))})
 p.on('pageerror',err=>console.error(err))
 const start=Date.now(),render=act==='take'||act==='expose'
 try{
  await p.setContent('<!DOCTYPE html><meta charset=utf-8><style>body{margin:0}</style>')
  await p.addScriptTag({content:js.outputFiles[0].text})
  await p.evaluate(([q,w])=>initRecital(q,w),[S,bench?1920:act==='proof'?1280:render?2560:1712])
  const shot=async(t,camera,name,width=960,to='preview')=>{
    const img=await p.evaluate(m=>playFrame(m),{t,camera,width,quality:render||bench?.985:.959,exposure:bench||['expose','scout','proof'].includes(act)})
    fs.writeFileSync(to+'/'+name+'.jpg',Buffer.from(img,'base64'))
  }
  if(bench)await require('./piano-view.cjs')(act,shot)
  else if(act==='test'){
   const cams=[[0,1250,605,0,740,210,51,0],[13,1156,554,26,754,228,33,0],
    [-148,919,350,85,767,208,31,2],[367,887,360,55,756,210,28,-2.5],[64,1048,405,68,748,225,29,0]]
   for(const [i,t] of [.885,3.73,4.25,7.035,10.9,19.94,27.75,41.385].entries())
    await shot(t,cams[+process.argv[3]||[1,0,1,2,1,3,4,1][i]],'key'+i,1248)
  }else if(act==='proof'||act==='expose'){
   const {camera}=require('./recital.cjs'),{slate}=require('./staging.cjs')
   const proof=act==='proof',folder=proof?'work/'+process.argv[5]:'work/rushes'
   fs.mkdirSync(folder,{recursive:true})
   const left=Math.round(+process.argv[3]*60),right=Math.round(+process.argv[4]*60)
   let frames=0
   for(let n=left;n<right;n++){
     const t=n/60,film=125.4+t,cam=camera(film*30)
     if(!cam||!proof&&slate(Math.floor(n/2)/30+125.4))continue
     if(fs.existsSync('work/pauseHands')){fs.unlinkSync('work/pauseHands');return}
     const k=(proof?'t':'h')+String(proof?n-left:n+7524).padStart(5,'0')
     if(!proof&&fs.existsSync(folder+'/'+k+'.jpg')&&!process.argv.includes('--force'))continue
     await shot(t,cam,k,0,folder)
     if(++frames%60===0)console.log(k,frames,'frames',Math.round(1000*frames/(Date.now()-start)*10)/10,'fps')
   }
   if(proof){
    const exec=require('node:child_process').execFileSync
    const ff=exec('python',['-c','import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'],{encoding:'utf8'}).trim()
    const dur=frames/60
    exec(ff,['-y','-loglevel','error','-framerate','60','-i',folder+'/t%05d.jpg','-ss',String(133.8+left/60),'-t',String(dur),'-i','audio/Master.wav','-vf','scale=1280:720:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-threads','6','-crf','15','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','224k','-af','afade=t=in:d=0.22,afade=t=out:st='+(dur-.32)+':d=0.32','-movflags','+faststart','preview/'+process.argv[5]+'.mp4'],{stdio:'inherit'})
   }
  }else await require('./recital.cjs')({act,shot,start})
 }finally{await browser.close()}
 console.log('concert',Math.round((Date.now()-start)/100)/10,'sec')
}
main().catch(e=>{console.error(e.stack);process.exit(1)})
