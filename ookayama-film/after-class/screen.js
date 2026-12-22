// 1,920 by 1,080 finishing grid. The matte and titles are drawn after lens effects.
let c,canvas,filmW,filmH,WAVES,appIcon
const W=1920,H=1080,cream='#fffdf4',ink='#142032',sea='#176985',blue='#224dab',matte='#080c11'
const lim=(t,l=0,h=1)=>Math.min(h,Math.max(l,t)),ramp=(t,a=0,b=1)=>lim((t-a)/(b-a)),ss=(t,a=0,b=1)=>(t=ramp(t,a,b),t*t*(3-2*t))
const out3=x=>1-(1-lim(x))**3,windowAt=(t,a,b,w=.42)=>ss(t,a,a+w)*(1-ss(t,b-w,b))
function rect(x,y,w,h,col,r=0){
 c.fillStyle=col
 if(!r)c.fillRect(x,y,w,h)
 else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
}
function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function line(points,col,weight=2,dash=[]){
 c.strokeStyle=col;c.lineWidth=weight;c.lineCap='round';c.lineJoin='round';c.setLineDash(dash)
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.setLineDash([])
}
function layer(k,fn){
 if(k<.0001)return
 c.save();c.globalAlpha*=lim(k);fn();c.restore()
}
function gradient(x,y,X,Y,...stops){const q=c.createLinearGradient(x,y,X,Y);for(const [p,col] of stops)q.addColorStop(p,col);return q}
function shadow(color,blur,dy=0,dx=0){c.shadowColor=color;c.shadowBlur=blur*filmW/W;c.shadowOffsetY=dy*filmW/W;c.shadowOffsetX=dx*filmW/W}
function txt(str,x,y,size,color=cream,opts={}){
 const {family='sans',align='left',weight=500,track=0}=opts
 c.font=weight+' '+size+'px F'+family+', Fsans';c.letterSpacing=track+'px';c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=color
 c.fillText(str,x,y);c.letterSpacing='0px'
}
function clipBox(x,y,w,h,r,draw){
 c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip();draw();c.restore()
}
function printLine(str,t,a,b,y=889,sz=52){
 const v=windowAt(t,a,b,.71)
 layer(v,()=>{
  rect(0,530,1920,540,gradient(0,530,0,1070,[0,'#080c1100'],[.77,'#080c1191'],[1,'#080c11af']))
  shadow('#080e19da',12,3)
  txt(str,960,y+(1-ss(t,a,a+.87))*7,sz,cream,{align:'center',family:'serif',weight:550,track:4.1})
 })
}
async function initFilm({w,data,alpha}){
 filmW=w;filmH=Math.round(w*9/16);WAVES=data
 canvas=document.getElementById('out')
 canvas.width=filmW;canvas.height=filmH
 c=canvas.getContext('2d',{alpha:!!alpha,willReadFrequently:true})
 c.scale(filmW/W,filmH/H);c.imageSmoothingQuality='high'
 appIcon=new Image();appIcon.src='/icon'
 await Promise.all([appIcon.decode(),document.fonts.load('580 58px Fserif','つづきは、大岡山で。'),document.fonts.load('520 44px Fsans','大岡山'),document.fonts.load('600 27px Fface','08:13')])
}
const stills=new Map()
let heldImage=null
async function fetchStill(k){
 if(!k)return
 if(stills.has(k)){const p=stills.get(k);stills.delete(k);stills.set(k,p);return p}
 const r=await fetch('/'+k)
 if(!r.ok)throw Error(k)
 const pic=await createImageBitmap(await r.blob())
 if(stills.size>=12){const [id,img]=stills.entries().next().value;img.close();stills.delete(id)}
 stills.set(k,pic);return pic
}
async function prepareFilm(r){
 const pics=await Promise.all([r.key,r.gesture,r.held].map(k=>k?fetchStill(k):null))
 return {r,pics}
}
async function drawBlock(block){
 let next=prepareFilm(block[0]),posted
 for(let j=0;j<block.length;j++){
  const current=await next
  if(j+1<block.length)next=prepareFilm(block[j+1])
  await posted
  posted=drawFilm(current.r,true,current.pics)
 }
 await posted
}
async function drawFilm(r,stream=false,pics=null){
 const [pic,gesture,holder]=pics||(await prepareFilm(r)).pics
 heldImage=holder
 const t=r.t
 rect(0,0,W,H,matte)
 if(pic)c.drawImage(pic,0,0,W,H)
 if(gesture)c.drawImage(gesture,0,0,W,H)
 if(r.cover)drawPoster(r)
 else{
  c.save();c.beginPath();c.rect(0,70,W,940);c.clip()
  filmText(r)
  c.restore()
  rect(0,0,W,70,matte);rect(0,1010,W,70,matte)
  layer(1-(r.fade??1)*ss(t,-8.4,-7.47),()=>rect(0,0,W,H,matte))
 }
 if(!stream)return canvas.toDataURL('image/jpeg',.967).split(',')[1]
 const bytes=c.getImageData(0,0,filmW,filmH).data
 const post=await fetch('/take',{method:'POST',body:bytes})
 if(!post.ok)throw Error('ffmpeg input unavailable')
}

async function drawInk(r){
 const [gesture,palm]=await Promise.all([r.gesture,r.held].map(k=>k?fetchStill(k):null))
 heldImage=palm
 c.clearRect(0,0,W,H)
 if(gesture)c.drawImage(gesture,0,0,W,H)
 c.save();c.beginPath();c.rect(0,70,W,940);c.clip()
 filmText(r)
 c.restore()
 rect(0,0,W,70,matte);rect(0,1010,W,70,matte)
 layer(1-(r.fade??1)*ss(r.t,-8.4,-7.47),()=>rect(0,0,W,H,matte))
 return canvas.toDataURL('image/png').split(',')[1]
}
