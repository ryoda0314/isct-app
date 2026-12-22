// Composite losslessly rendered graphics with the original 2560 pixel rushes.
// Draw a transparent plane only where the text or action changes.
const fs=require('node:fs'),path=require('node:path')
const {spawn}=require('node:child_process'),{once}=require('node:events')
const reuse=r=>{
 const t=r.t
 if(r.fade<1||r.held||r.gesture)return null
 if(t>=-5.13&&t< -1.34)return 'sis'
 if(t>=1.03&&t<5.18)return 'april'
 if(t>=8.4&&t<14.6)return 'clear'
 if(t>=-7.46&&t<-6.1||t>=5.95&&t<19.49||t>=52.51&&t<55.05||t>=60.72&&t<67.29||
    t>=74.87&&t<81.1||t>=88.66&&t<114.01||t>=117.94&&t<127.49||t>=140.31&&t<152.92||t>=157.51&&t<166.28||t>=169.82&&t<170.7)return 'clear'
 if(t>32.9&&t<35.1)return 'where'
 if(t>56.05&&t<59.94)return 'guidance'
 if(t>114.97&&t<117.14)return 'found'
 if(t>131.35&&t<135.1)return 'always'
 if(t>137.05&&t<139.54)return 'start'
 if(t>188.04&&t<192.61)return 'end'
 return null
}
module.exports=async({p,plan,ff,a,b,w,stem,fn,FPS,START,clip,stream,opts})=>{
 const n=Math.round(a*FPS),end=Math.round(b*FPS)
 const dir=path.join('work','ink-'+(clip?path.basename(stem):'theatre'+FPS))
 fs.mkdirSync(dir,{recursive:true})
 const name=i=>path.join(dir,'s'+String(i-n).padStart(5,'0')+'.png')
 const layers=new Map(),jobs=[],sources=[],same=[]
 for(let i=n;i<end;i++){
  const r=plan(i),id=reuse(r)
  const file='work/rushes/'+r.key+'.jpg'
  if(!opts?.prep&&!fs.existsSync(file))throw Error(file)
  sources.push(file)
  if(id&&layers.has(id))same.push([i,layers.get(id)])
  else{
   if(id)layers.set(id,i)
   jobs.push(r)
  }
 }
 if(!opts?.skipInk){
  // A preview can be typeset while the map plates are still being shot.
  // Every input used by the graphics is signed to prevent stale composites.
  const start=Date.now()
  const cache=path.join(dir,'cache.json')
  const hash=()=>require('node:crypto').createHash('sha256')
  const key=hash()
  const inputs=['../projection.js','screen.js','messages.js','navigation.js','petals.js','story.js','poster.js','print.cjs','develop.cjs','work/waves.json','work/routes.json','../../public/app-icons/default.png']
  for(const f of inputs)key.update(fs.readFileSync(f))
  const base=key.digest('hex')
  const old=fs.existsSync(cache)?JSON.parse(fs.readFileSync(cache,'utf8')):{},next={}
  const selected=jobs.filter(r=>{
   if(r.waiting)return false
   const t=r.t
   const needsProjection=!r.actor&&(t>=36.2&&t<50.8||t>=81.2&&t<88.61||r.id==='canopy'||r.id==='homeward')
   const inputs=[r.held,r.gesture].map(k=>k?fs.statSync('work/rushes/'+k+'.png').mtimeMs:0)
   next[r.i]=hash().update(base).update(JSON.stringify([{...r,key:null,m:needsProjection?r.m:null},...inputs])).digest('hex')
   return old[r.i]!==next[r.i]||!fs.existsSync(name(r.i))
  })
  console.log('new overlays',selected.length,'of',jobs.length)
  jobs.splice(0,jobs.length,...selected)
  for(let k=0;k<jobs.length;k+=8){
   const group=jobs.slice(k,k+8)
   const bytes=await p.evaluate(async group=>{
    const png=[]
    for(const r of group)png.push(await drawInk(r))
    return png
   },group)
   for(let j=0;j<group.length;j++)fs.writeFileSync(name(group[j].i),Buffer.from(bytes[j],'base64'))
   if(k%160===0)console.log('ink',k+group.length,'/',jobs.length,((k+group.length)*1000/(Date.now()-start)).toFixed(1)+' fps')
  }
  fs.writeFileSync(cache,JSON.stringify(next))
  if(opts?.prep){console.log('ready',Object.keys(next).length,'unique overlays');return}
  for(let [to,src] of same)fs.copyFileSync(name(src),name(to))
 }
 console.log('picture',sources.length,'frames')
 const iw=opts?.inkWidth||1920,ih=iw*9/16
 const filter='[0:v]scale='+iw+':'+ih+':in_color_matrix=bt601:in_range=pc:flags=lanczos+accurate_rnd,format=rgb24[plate];[1:v]format=rgba[labels];[plate][labels]overlay=0:0:format=rgb:shortest=1,scale='+w+':'+w*9/16+':in_range=pc:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd,format=yuv420p[pic]'
 const args=['-y','-hide_banner','-loglevel','error','-filter_complex_threads','3','-threads','3','-f','image2pipe','-vcodec','mjpeg','-framerate',String(FPS),'-i','pipe:0','-threads','2','-framerate',String(FPS),'-i',path.join(dir,'s%05d.png'),'-ss',String(a-START),'-t',String(b-a),'-i',fn,
 '-filter_complex',filter,'-map','[pic]','-map','2:a',...stream.slice(stream.indexOf('-c:v')),stem+'.mp4']
 if(!clip)args.splice(args.indexOf('-filter_complex'),0,'-f','ffmetadata','-i','chapters.ffmeta','-map_chapters','3')
 if(!clip)args[args.length-1]='work/print-final.mp4'
 const out=spawn(ff,args,{stdio:['pipe','ignore','inherit']})
 const done=once(out,'close')
 let frame=0,zero=Date.now()
 out.stdin.on('error',e=>{console.error('input',e.message)})
 for(let src of sources){
  const bytes=await fs.promises.readFile(src)
  if(out.stdin.destroyed)throw Error('ffmpeg closed early')
  if(!out.stdin.write(bytes))await once(out.stdin,'drain')
  if(++frame%180===0)console.log('encode',frame,'/',sources.length,(frame*1000/(Date.now()-zero)).toFixed(1)+' fps')
 }
 out.stdin.end()
 const [exit]=await done
 if(exit)throw Error('ffmpeg '+exit)
 if(!clip)fs.renameSync('work/print-final.mp4',stem+'.mp4')
 console.log('wrote',stem+'.mp4',(b-a).toFixed(2))
}
