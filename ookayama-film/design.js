// All title work lives in 1920 × 1080 design space. Seconds at 30 fps.
const c=document.getElementById("out").getContext("2d",{alpha:false}),white='#fafaf7',ink='#0e2149',blue='#1446ea',ember='#ff5937'
const sat=x=>Math.min(1,Math.max(0,x)),curve=x=>sat(x)**2*(3-2*sat(x)),smooth=(a,b,t)=>curve((t-a)/(b-a)),out3=x=>1-(1-sat(x))**3,pi=Math.PI
const icon=new Image()
async function initDesign(){
 icon.src="/icon"
 await Promise.all([icon.decode(),document.fonts.load('850 144px jp','大岡山を歩こう。'),document.fonts.load('550 34px jp','本館'),document.fonts.load('600 40px en')])
}
function layer(o,fn){if(o<=0)return;c.save();c.globalAlpha*=sat(o);fn();c.restore()}
function circle(x,y,r,fill,stroke,w=1){
 if(r<=0)return
 c.beginPath();c.arc(x,y,r,0,2*pi)
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function line(x,y,x1,y1,color,lw=2){
 c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.lineWidth=lw;c.strokeStyle=color;c.stroke()
}
function txt(a,x,y,size,color,wt=700,space=0,font="jp",align="left"){
 c.font=wt+" "+size+"px "+font+", jp";c.letterSpacing=space+"px";c.textAlign=align;c.fillStyle=color;c.fillText(a,x,y)
 return c.measureText(a).width
}
function lift(s,x,y,size,color,wt,t,delay,track=0,dur=.52){
 let at=x
 for(const [i,k] of [...s].entries()){
  const u=out3((t-delay-i*.049)/dur)
  layer(Math.min(1,u*1.8),()=>{txt(k,at,y+(1-u)*size*.64,size,color,wt)})
  at+=size+track
 }
}
function stamp(x,y,s,color,t=1){
 c.save();c.translate(x,y);c.scale(s/60,s/60)
 for(const [i,z] of [16,8,0].entries()){
  c.beginPath();c.moveTo(-30,z-6);c.lineTo(0,z-21);c.lineTo(30,z-6);c.lineTo(0,z+9);c.closePath()
  c.fillStyle=i===2?color:white;c.fill();c.strokeStyle=color;c.lineWidth=3.6;c.lineJoin='round';c.stroke()
 }
 circle(0,-6,5,white);c.restore()
}
function baseMap(t){
 const pt=drawAtlas(c,Math.min(4,t))
 layer(smooth(.0,.42,t),()=>{
  stamp(157,146,59,blue)
  txt("ScienceTokyo App",207,161,42,ink,650,-.8,'en')
 })
 layer(smooth(.12,.57,t),()=>{
  txt('3D CAMPUS MAP',130,310,29,blue,600,4,'en')
  line(442,300,442+86*out3((t-.24)/.66),300,blue,3.5)
 })
 lift("地図の中を、",118,503,126,ink,865,t,.16,-8)
 lift("歩こう",116,712,174,blue,890,t,.52,-10)
 const r=out3((t-.93)/.36)
 circle(650,685,21*r,null,ember,14*r)
 layer(smooth(.79,1.3,t),()=>{
  txt("東京科学大学",129,912,35,ink,590,2)
  line(378,884,378,915,"#99a8c1",2)
  txt("大岡山キャンパス",416,912,35,ink,590,2)
 })
 return pt
}
function backgroundShot(canvas,t){
 const entry=smooth(3.52,4.23,t)
 if(t<4.23){
  const {x,y}=baseMap(t)
  if(entry<=0)return
  const r=21+1547*entry
  circle(x,y,r+6+42*Math.sin(pi*entry),ember)
  circle(x,y,r+3+21*Math.sin(pi*entry),white)
  c.save();c.beginPath();c.arc(x,y,r,0,2*pi);c.clip()
  c.drawImage(canvas,0,0);c.restore()
 }else c.drawImage(canvas,0,0)
}
window.compose=async(n,keys,mat)=>{
 const t=n/30
 const inputs=await Promise.all(keys.map(async k=>{
   const response=await fetch('/'+k)
   if(!response.ok)throw Error(k+" unavailable")
   return createImageBitmap(await response.blob())
 }))
 const m=inputs.length===1?0:keys[0]?.startsWith('d')?smooth(850,891,n):keys[0]?.startsWith("e")?smooth(893,926,n):smooth(934,967,n)
 const bg=inputs.length?gradeShot(inputs,t,m,0):null
 c.save()
 if(!bg&&t<4)baseMap(t)
 else if(bg)backgroundShot(bg,t)
 if(t>4.2&&t<36.4&&typeof middle==='function')middle(t,mat)
 if(t>=35.5&&typeof endCard==='function')endCard(t)
 c.restore()
 for(const im of inputs)im.close()
 return c.canvas.toDataURL('image/jpeg',.985).split(',')[1]
}

function pointer(t,m,at,a,b,name,dx,dy,highlight=false){
 if(t<=a||t>=b)return
 const [x,y]=project(m,...at)
 const l=out3((t-a)/.44)
 layer(smooth(a,a+.22,t)*(1-smooth(b-.34,b,t)),()=>{
  c.shadowColor='rgba(9,19,43,.34)';c.shadowBlur=17;c.shadowOffsetY=5
  line(x,y,x+dx*l,y+dy*l,'#fff',4)
  const r=(t-a)%1.5/1.5,col=highlight?ember:blue
  layer(1-r,()=>circle(x,y,23+42*r,null,'#fff',2.5))
  circle(x,y,17*l,'#fff');circle(x,y,11*l,col)
  c.translate(x+dx,y+dy);c.scale(l,l)
  c.font='720 36px jp';c.letterSpacing='1px'
  const w=c.measureText(name).width+60,h=72
  c.beginPath();c.roundRect(dx<0?-w:0,-h/2,w,h,9);c.fillStyle=highlight?blue:white;c.fill()
  c.shadowColor='transparent'
  txt(name,dx<0?-w/2:w/2,13,36,highlight?'#fff':ink,720,1,'jp','center')
 })
}
function trails(t,m){
 if(t<4.3||t>=9.2)return
 const path=[[130,217,34],[110,198,34],[95,186,34],[73,162,34],[61.7,147,34],[57,137,34],[55.55,129,34],[40.6,17.7,34.6]]
 const progress=smooth(4.48,7.62,t)
 const bp=[0,.13,.21,.36,.44,.49,.53,1]
 const pts=[project(m,...path[0])]
 for(let i=1;i<path.length;i++){
  const v=sat((progress-bp[i-1])/(bp[i]-bp[i-1]))
  const pos=path[i].map((x,j)=>path[i-1][j]*(1-v)+x*v)
  pts.push(project(m,...pos))
  if(v<1)break
 }
 layer(smooth(4.34,4.6,t)*(1-smooth(8.12,9.14,t)),()=>{
  c.lineJoin="round";c.lineCap="round"
  c.beginPath();for(let p of pts)c.lineTo(...p)
  c.shadowColor='#3824106b';c.shadowBlur=7;c.lineWidth=14;c.strokeStyle='#fff';c.stroke()
  c.lineWidth=8;c.strokeStyle=ember;c.stroke()
  const [x,y]=pts.at(-1)
  circle(x,y,19,ember,'#fff',5)
  circle(x,y,6,'#fff')
 })
}
function shade(alpha=.8){
 const g=c.createLinearGradient(0,1080,0,610)
 g.addColorStop(0,'rgba(4,16,39,'+alpha+')');g.addColorStop(.48,'rgba(5,17,39,'+(.52*alpha)+')');g.addColorStop(1,'rgba(6,20,46,0)')
 c.fillStyle=g;c.fillRect(0,610,1920,470)
}
function chapter(t,a,b,key,copy){
 if(t<a||t>=b)return
 layer(smooth(a,a+.26,t)*(1-smooth(b-.35,b,t)),()=>{
  shade(.83)
  const u=out3((t-a)/.6)
  c.translate(102,953+(1-u)*32)
  const col='#ff6743'
  line(2,-113,2+70*u,-113,col,6)
  txt(key,96,-103,30,'#fff',600,3.2,'en')
  c.shadowColor='#10214145';c.shadowOffsetY=4;c.shadowBlur=16
  txt(copy,0,0,76,'#fff',770,1)
 })
}
function middle(t,m){
 if(t>=14){secondHalf(t);return}
 trails(t,m)
 pointer(t,m,[102,155,42],4.35,6.65,'Taki Plaza',-137,-87)
 pointer(t,m,[48,175,48],4.63,6.65,'大岡山図書館',118,-96)
 pointer(t,m,[40,10,52],5.17,8.94,'本館',-125,-68,true)
 chapter(t,9.95,13.92,'CHERRY BLOSSOMS','桜並木を、目の高さで。')
}

function locationTag(t,a,b,name){
 const u=out3((t-a)/.47)
 if(!u||t>b)return
 layer(smooth(a,a+.22,t)*(1-smooth(b-.22,b,t)),()=>{
  c.translate(91,86+15*(u-1));c.font='660 35px jp';c.letterSpacing='1px'
  const w=c.measureText(name).width+101
  c.shadowColor='rgba(2,15,49,.2)';c.shadowBlur=19;c.shadowOffsetY=5
  c.fillStyle='#fcfcf9';c.beginPath();c.roundRect(0,0,w,77,9);c.fill();c.shadowColor='transparent'
  circle(40,38.5,13*u,null,ember,5);circle(40,38.5,5*u,ember)
  txt(name,72,51,35,ink,660,1)
 })
}
function timeplate(t){
 const ticks=smooth(28.03,28.39,t)*(1-smooth(32.12,32.6,t))
 if(!ticks)return
 const minute=Math.round(840+229*smooth(28.333,29.7,t)+30*smooth(29.767,30.867,t)+15*smooth(31.133,32.233,t))
 const stamp=String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0')
 layer(ticks,()=>{
  c.translate(1665,124)
  c.shadowColor='rgba(10,19,56,.36)';c.shadowBlur=23;c.shadowOffsetY=4
  c.fillStyle='#0b1b42de';c.beginPath();c.roundRect(-28,-46,198,81,13);c.fill()
  c.shadowColor='transparent'
  circle(16,-6,20,null,'#fff',3)
  const hand=(m,r,col)=>line(16,-6,16+Math.sin(m*pi*2)*r,-6-Math.cos(m*pi*2)*r,col,3)
  hand(minute/60,16,ember);hand(minute/720,10,'#fff');circle(16,-6,2,'#fff')
  txt(stamp,101,8,40,'#fff',600,1,'en','center')
 })
}
function secondHalf(t){
 locationTag(t,14.04,15.98,'本館 時計塔')
 locationTag(t,16.07,18.98,'Taki Plaza')
 chapter(t,19.01,21.97,'TAKI PLAZA    /    1F','建物の中まで、歩ける。')
 locationTag(t,22.03,25.94,'大岡山図書館　B1F')
 locationTag(t,26.02,27.98,'創立70周年記念講堂')
 timeplate(t)
 chapter(t,28.32,31.97,'TIME OF DAY','時刻を変えて、夕暮れへ。')
 layer(smooth(32.44,33.03,t)*(1-smooth(35.15,35.79,t)),()=>{
  c.fillStyle='#05163958';c.fillRect(0,0,1920,1080)
  c.shadowColor='#061534aa';c.shadowBlur=22;c.shadowOffsetY=4
  lift('次は、どこを歩く？',506,575,102,white,800,t,32.46,1,.39)
 })
}

let imprint=null
function cityLines(t){
 if(!imprint){
  const p=new Path2D(),a=window.ookayamaAtlas
  const add=pts=>{
   p.moveTo(pts[0],pts[1]);for(let j=2;j<pts.length;j+=2)p.lineTo(pts[j],pts[j+1])
   p.closePath()
  }
  for(const ring of [...a.buildings.flat(),...a.main.flat(),...a.greens,...a.lawns,...a.deck,...a.squares])add(ring)
  for(const [x,y,r] of a.trees){p.moveTo(x+r,y);p.arc(x,y,r,0,2*pi)}
  imprint=p
 }
 c.save()
 const g=c.createLinearGradient(-250,0,195,0)
 g.addColorStop(0,'#ccdfff6c');g.addColorStop(.31,'#ccdfff0f');g.addColorStop(.5,'#ccdfff09');g.addColorStop(.69,'#ccdfff0f');g.addColorStop(1,'#ccdfff72')
 c.strokeStyle=g;c.translate(1080,702);c.rotate(-.26+.013*(t-36));const s=5.28+.065*(t-36)
 c.scale(s,s);c.lineWidth=1.5/s;c.stroke(imprint)
 c.restore()
}
function endCard(t){
 const u=smooth(35.51,36.32,t)
 if(!u)return
 const r=u*1190
 c.save()
 if(u<1){
  circle(960,540,r+56*Math.sin(pi*u),ember)
  circle(960,540,r+32*Math.sin(pi*u),white)
  c.beginPath();c.arc(960,540,r,0,pi*2);c.clip()
 }
 const g=c.createRadialGradient(960,480,80,960,420,1150)
 g.addColorStop(0,'#1d52f5');g.addColorStop(1,'#1037c3')
 c.fillStyle=g;c.fillRect(0,0,1920,1080)
 cityLines(t)
 layer(smooth(35.78,36.28,t),()=>{
   const rise=out3((t-35.78)/.69)
   c.translate(0,(1-rise)*70)
   const sz=116
   c.save();c.beginPath();c.roundRect(960-sz/2,179,sz,sz,24);c.clip()
   c.drawImage(icon,960-sz/2,179,sz,sz);c.restore()
   txt("ScienceTokyo App",960,379,57,white,620,-.5,'en','center')
 })
 const time=out3((t-35.95)/.59)
 layer(smooth(35.94,36.34,t),()=>{
   c.translate(0,(1-time)*88)
   txt("大岡山 3Dマップ",960,596,149,"#fff",860,0,'jp','center')
 })
 const a=out3((t-36.26)/.53)
 layer(smooth(36.18,36.65,t),()=>{
   c.translate(0,24*(1-a))
   const chevron=x=>{
    c.lineJoin='round';c.lineCap='round';c.lineWidth=5;c.strokeStyle='#ffae90'
    c.beginPath();c.moveTo(x-7,740-16);c.lineTo(x+7,740);c.lineTo(x-7,740+16);c.stroke()
   }
   txt("キャンパスナビ",734,756,44,white,600,1,'jp','center')
   chevron(937);txt('3D',1023,756,46,white,690,1,'en','center');chevron(1108)
   txt("歩いて見る",1271,756,44,white,600,1,'jp','center')
 })
 layer(smooth(36.29,36.79,t),()=>{
   txt('地図データ © OpenStreetMap contributors　 /　 標高データ 国土地理院',960,1006,25,'#e1e8ff',520,.4,'jp','center')
 })
 c.restore()
}
