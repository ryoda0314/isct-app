// Conform and encode the film, plus stills directly from the same timeline.
// Film time is in seconds, with a negative handle for the train interior.
const fs=require("node:fs"),http=require("node:http"),path=require("node:path"),pp=require("puppeteer")
const {execFileSync,spawn}=require("node:child_process"),{once}=require("node:events")
process.chdir(__dirname)
const story=require('./timeline.cjs'),{slate}=require('./staging.cjs')
const {START,END}=story
const args=process.argv.slice(2), mode=args[0],proof=mode==='proof',clip=mode==='cut'||mode==='cut60'||proof,cover=mode==='cover',prep=mode==='ink',check=mode==='check',full=mode==='movie'||prep||check
const doubled=proof||mode==='cut60'||full||mode==='still60',FPS=doubled?60:30
const a=clip?+args[1]:START,b=clip?+args[2]:END,w=clip?+args[3]:cover?2560:1920
const planes=(clip||full)&&!process.env.ORIGINAL_STREAM
const stem=clip?args[4]:'Ookayama-After-Class',fn=clip?(args[5]||'work/audition.wav'):'audio/Master.wav'
const ff=execFileSync('python',['-c','import imageio_ffmpeg as f;print(f.get_ffmpeg_exe())'],{encoding:'utf8'}).trim()
const key=(i,prefix='x')=>prefix+(i<0?'P':'')+String(Math.abs(i)).padStart(5,'0')
const files={sans:"C:/Windows/Fonts/NotoSansJP-VF.ttf",serif:"C:/Windows/Fonts/NotoSerifJP-VF.ttf",face:'C:/Windows/Fonts/bahnschrift.ttf',icon:'../../public/app-icons/default.png'}
const shell='<!doctype html><meta charset=utf-8><style>'+['sans','serif','face'].map(k=>'@font-face{font-family:F'+k+';src:url(/'+k+');font-weight:100 900;}').join('')+'</style><canvas id="out"></canvas>'
let encoder
const serve=http.createServer(async(req,res)=>{
 const k=req.url.slice(1)
 if(k==='favicon.ico'){res.writeHead(204);res.end();return}
 if(!k){res.setHeader('Content-Type','text/html;charset=utf-8');res.end(shell);return}
 if(k==='take'&&encoder){
  for await (const data of req) if(!encoder.stdin.write(data))await once(encoder.stdin,'drain')
  res.end('ok');return
 }
 const alpha=/^([pq]\d{5}|[mn][012]\d{3})$/.test(k)
 const file=files[k]||(alpha&&"work/rushes/"+k+".png")||(/^[a-z]P?\d{5}$/.test(k)&&'work/rushes/'+k+'.jpg')
 if(!file||!fs.existsSync(file)){res.statusCode=404;res.end();return}
 res.setHeader("Content-Type",(alpha||k==='icon')?'image/png':files[k]?'font/ttf':'image/jpeg')
 fs.createReadStream(file).pipe(res)
})
function plan(i){
 const t=i/FPS,s=story.frame(t),ix=doubled?Math.floor(i/2):i,half=doubled&&i%2!==0
 const source=(no,p='x')=>{
  const tag=key(no,p),name='work/rushes/'+tag+'.json'
  if(check)return {key:tag,source:tag}
  if(prep){
    // Only the route and the world-space petals consume a projection matrix.
    if(hero||!(t>=36.2&&t<50.8||t>=81.2&&t<88.61||s.id==='canopy'||s.id==='homeward'))return {key:tag}
    if(!fs.existsSync(name))return {key:tag,waiting:true}
  }
  if(!fs.existsSync(name))throw Error('Missing frame '+tag+' at '+t)
  return {key:tag,m:JSON.parse(fs.readFileSync(name))}
 }
 const r={t,i,id:s?.id||'black',a:s?.a}
 const hero=slate(t)
 if(hero){
   const plate=source(ix,half&&!proof?'c':'b')
   Object.assign(r,{key:proof?key(ix,'v'):key(i,doubled?'z':'v'),source:plate.source,m:plate.m,id:hero.id,a:hero.a,u:hero.u,k:hero.k,actor:true})
 }else if(s?.recital){
   r.key=key(doubled?i:2*i,'h')
 }else if(s)Object.assign(r,source(ix,s.id==='gate'?(half?'l':'d'):(half&&!proof?'y':'x')))
 if(ix>=300&&ix<=352)r.gesture=key(ix,half?'q':'p')
 if((t>=19.51&&t<31.75)||(t>=68.07&&t<74.8)||(t>=170.72&&t<181.19)){
  const live=ix>=621&&ix<=658
  const tag=(live&&half?'n':'m')+(t<35?'0':t<77?'1':'2')+String(live?ix:0).padStart(3,'0')
  if(!check&&!fs.existsSync('work/rushes/'+tag+'.png'))throw Error('missing '+tag)
  r.held=tag
 }
 if(clip)r.fade=Math.min(1,(b-t)/.64,(a===START?1:(t-a)/.56))
 if(cover){
   r.cover=args[1]
   if(r.cover.startsWith('poster'))r.key=key(i,'k')
 }
 return r
}
async function run(){
 if(check){
   const files=new Set(fs.readdirSync('work/rushes'))
   const missing={},count={},used=new Set(),rows=[]
   const expect=(k,ext)=>{
     if(!k)return
     if(!files.has(k+ext))(missing[k[0]+ext]??=[]).push(k)
   }
   for(let i=Math.round(START*FPS);i<Math.round(END*FPS);i++){
     const r=plan(i)
     if(!r.key||used.has(r.key))throw Error('Missing or repeated source at '+r.i)
     used.add(r.key)
     expect(r.key,'.jpg');expect(r.source,'.json');expect(r.gesture,'.png');expect(r.held,'.png')
     const prefix=r.key[0]
     count[prefix]=(count[prefix]||0)+1
     rows.push([r.i,r.id,r.key,r.source,r.gesture,r.held])
   }
   console.log('Film',rows.length,'frames',count)
   if(rows.length!==12120)throw Error('Incorrect running time')
   fs.writeFileSync('work/conform-list.json',JSON.stringify(rows))
   for(const [type,list] of Object.entries(missing))console.log('missing',type,list.length,list[0],list.at(-1))
   if(Object.keys(missing).length)process.exitCode=1
   else console.log('Complete sources')
   return
 }
 await new Promise(ok=>serve.listen(0,"127.0.0.1",ok))
 const browser=await pp.launch({headless:true,executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist','--force_high_performance_gpu','--force-color-profile=srgb','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']})
 try{
 const p=await browser.newPage()
 p.on('console',m=>{if(m.type()!=='warn')console.log(m.type(),m.text().slice(0,146))})
 p.on('pageerror',e=>console.log(e.stack))
 await p.goto('http://127.0.0.1:'+serve.address().port+'/')
 for(const path of ['../projection.js','screen.js','messages.js','navigation.js','petals.js','story.js','poster.js'])if(fs.existsSync(path))await p.addScriptTag({path})
 const data=fs.existsSync('work/waves.json')?JSON.parse(fs.readFileSync('work/waves.json')):{}
 if(fs.existsSync("work/routes.json"))data.routes=JSON.parse(fs.readFileSync("work/routes.json"))
 await p.evaluate(async opts=>{await initFilm(opts)},{w:planes?1920:w,START,END,FPS,data,alpha:planes})
 if(!clip&&!full){
  for(const s of args.slice(2)){
   const r=plan(Math.round(+s*FPS))
   const bin=Buffer.from(await p.evaluate(o=>drawFilm(o),r),'base64')
   fs.writeFileSync('preview/'+args[1]+'-'+s+'.jpg',bin)
  }
  return
 }
 const duration=(b-a).toFixed(4)
 const flags='scale='+w+':'+(w*9/16)+':in_range=pc:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p'
 const stream=['-y','-hide_banner','-loglevel','error','-f','rawvideo','-pixel_format','rgba','-video_size',w+'x'+(w*9/16),'-framerate',String(FPS),'-i','pipe:0','-ss',String(a-START),'-t',duration,'-i',fn,'-vf',flags,
 '-c:v','libx264','-preset',clip?'veryfast':'medium','-threads',clip?'5':'8','-crf',clip?'16':'15','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-profile:v','high','-g',String(3*FPS),'-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1',
 '-c:a','aac','-b:a',clip?'224k':'320k','-ar','48000','-movflags','+faststart','-metadata','title=つづきは、大岡山で。','-metadata','comment=ScienceTokyo App | 大岡山 3Dマップ']
 if(clip)stream.push('-af','afade=t=out:st='+Math.max(0,b-a-.66)+':d=0.66')
 if(planes)return await require('./develop.cjs')({p,plan,ff,a,b,w,stem,fn,FPS,START,clip,stream,opts:{skipInk:!!process.env.CACHED_INK,prep}})
 encoder=spawn(ff,[...stream,stem+'.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(encoder,'close')
 const now=Date.now(),n=Math.round(a*FPS),end=Math.round(b*FPS)
 for(let i=n;i<end;i+=12){
  const block=Array.from({length:Math.min(12,end-i)},(_,j)=>plan(i+j))
  await p.evaluate(block=>drawBlock(block),block)
  if((i-n)%120===0)console.log('conform',String(i)+'/'+end,((i+block.length-n)*1000/(Date.now()-now)).toFixed(1)+' fps')
 }
 encoder.stdin.end();const [code]=await done;if(code!==0)throw Error('ffmpeg '+code)
 console.log('wrote',stem+'.mp4',(b-a).toFixed(2))
 }finally{encoder?.stdin?.end();await browser.close();serve.close()}
}
run().catch(e=>{console.error(e.stack);process.exit(1)})
