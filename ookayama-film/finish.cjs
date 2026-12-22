// Final conform and title compositor. No remote assets.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),pp=require('puppeteer'),{spawn}=require('node:child_process')
process.chdir(__dirname)
const args=process.argv.slice(2)
const movie=args[0]==='movie'
const start=movie?Number(args[1]||0):0,end=movie?Number(args[2]||1200):0
const title=movie?(args[3]||'OOKAYAMA'):''
const suffix=n=>String(n).padStart(4,'0')
function input(n){
 if(n<100||n>=1094)return []
 const keys=[]
 for(const [tag,a,b] of [['d',99,891],['e',850,926],['b',893,967],['n',934,1094]])if(n>=a&&n<b)keys.push(tag+suffix(n))
 return keys
}
const server=http.createServer((req,res)=>{
 const key=req.url.slice(1)
 if(key==='favicon.ico'){res.statusCode=204;res.end();return}
 if(key===""){res.setHeader('Content-Type','text/html;charset=utf-8');res.end('<!doctype html><meta charset=utf-8><style>@font-face{font-family:jp;src:url(/jp);font-weight:100 900}@font-face{font-family:en;src:url(/en);font-weight:100 900}</style><canvas id="out" width="1920" height="1080"></canvas>');return}
 const map={jp:"C:/Windows/Fonts/NotoSansJP-VF.ttf",en:'C:/Windows/Fonts/bahnschrift.ttf',icon:'../public/app-icons/default.png'}
 const f=map[key]||(/^([debn])\d{4}$/.test(key)&&'work/rushes/'+key+'.jpg')
 if(!f||!fs.existsSync(f)){res.statusCode=404;res.end();return}
 res.setHeader('Content-Type',key==='icon'?'image/png':map[key]?'font/ttf':'image/jpeg')
 res.setHeader('Cache-Control','no-store')
 fs.createReadStream(f).pipe(res)
})
const run=async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist','--force_high_performance_gpu','--force-color-profile=srgb','--disable-background-timer-throttling']})
 let ff
 try{
  const p=await b.newPage()
  p.on('console',m=>{if(m.type()!=='warn')console.log(m.text())})
  p.on('pageerror',e=>console.log(e.stack))
  await p.goto('http://127.0.0.1:'+server.address().port)
  for(const path of ['cartography/atlas.js','cartography/map.js','projection.js','grade.js','design.js'])await p.addScriptTag({path})
  await p.evaluate(async()=>await initDesign())
  if(args[0]==='cover'){
   await p.addScriptTag({path:'cover.js'})
   for(const k of args.slice(1)){
    const buf=Buffer.from(await p.evaluate(async k=>drawCover(k),k),'base64')
    fs.writeFileSync('preview/cover-'+k+'.jpg',buf)
    if(k===args[1])fs.writeFileSync('Ookayama-cover.jpg',buf)
   }
   return
  }
  let done
  if(movie){
   const exe=require('child_process').execFileSync('python',['-c','import imageio_ffmpeg as ff;print(ff.get_ffmpeg_exe())']).toString().trim()
   const tiny=title.includes('preview')
   const path=title+'.mp4'
   const v=['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-ss',(start/30).toFixed(6),'-t',((end-start)/30).toFixed(6),'-i','audio/score.wav','-map','0:v','-map','1:a','-vf',(tiny?'scale=1280:720':'scale=1920:1080')+':in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=lanczos,format=yuv420p','-c:v','libx264','-preset','fast','-x264-params','colorprim=bt709:transfer=bt709:colormatrix=bt709','-crf',tiny?'18':'15','-threads','6','-g','60','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart','-c:a','aac','-b:a','256k','-ar','48000','-metadata','title=大岡山を歩こう | ScienceTokyo App 3Dマップ',path]
   ff=spawn(exe,v,{stdio:['pipe','inherit','inherit']})
   done=new Promise((r,j)=>ff.on('exit',x=>x===0?r():j(new Error('ffmpeg exit '+x))))
  }
  const numbers=movie?Array.from({length:end-start},(_,i)=>start+i):args.map(x=>Math.round(+x*30))
  for(let n of numbers){
   const keys=input(n)
   const mat=keys.length>0?JSON.parse(fs.readFileSync('work/rushes/'+keys[0]+'.json')):null
   const jpg=await p.evaluate(async(n,keys,mat)=>await compose(n,keys,mat),n,keys,mat)
   const buf=Buffer.from(jpg,'base64')
   if(movie){if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}
   if(!movie||n%30===0){
    fs.writeFileSync('preview/f'+suffix(n)+'.jpg',buf)
    console.log('frame',n,n/30,new Date().toLocaleTimeString())
   }
  }
  if(movie){ff.stdin.end();await done}
 }finally{await b.close();server.close()}
}
run().catch(e=>{console.error(e);process.exit(1)})
