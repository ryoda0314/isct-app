// Local east/north metres. The actual lens track is sampled at 4 Hz. Bearings
// stay unwrapped through north. Only the live point is redrawn during playback.
class RouteMap {
 constructor(){
  this.bg=document.getElementById('base')
  this.fg=document.getElementById('now')
  this.labels=document.getElementById('level')
  this.zoom=document.getElementById('zoom')
  this.wide=false
  this.c=null
  this.key=''
  this.t=0
  this.zoom.onclick=()=>{
   this.wide=!this.wide
   this.zoom.textContent=this.wide?'経路を表示':'周辺を表示'
   if(this.c)this.draw(this.c,this.t)
  }
  this.fg.onclick=e=>{
   if(!this.view||!this.c)return
   const q=this.fg.getBoundingClientRect(),a=e.clientX-q.left,b=e.clientY-q.top
   let near=16,k=-1
   const [i,j]=this.range
   for(let u=i;u<=j;u++){
    const [x,y]=this.project(this.c.track[u]),d=Math.hypot(x-a,y-b)
    if(d<near){near=d;k=u}
   }
   if(k>=0)jumpTo(this.c.first/60+Math.min(k/4,this.c.frames/60-.04),false)
  }
  new ResizeObserver(()=>{this.key='';if(this.c)this.draw(this.c,this.t)}).observe(this.fg)
 }
 project(p){
  const {w,h,s,X,Y}=this.view
  return [w*.5+(p[0]/100-X)*s,h*.5-(p[1]/100-Y)*s+7]
 }
 surface(el,w,h){
  const ratio=Math.max(1,Math.min(devicePixelRatio||1,2))
  el.width=Math.round(w*ratio);el.height=Math.round(h*ratio)
  const g=el.getContext('2d')
  g.setTransform(ratio,0,0,ratio,0,0)
  return g
 }
 layout(c,level,w,h){
  const current=c.levels[level],T=c.track
  const continuous=this.wide||!c.levels.some(v=>v.length>2)||c.id==='skyway'||c.id==='arrival'||c.id==='home'||c.id==='honkan'||c.id==='dining'||c.id==='auditorium'
  const a=continuous?0:Math.floor(current[0]*4),b=continuous?T.length-1:Math.min(T.length-1,Math.ceil((c.levels[level+1]?.[0]??c.frames/60)*4))
  this.range=[a,b]
  const pts=T.slice(a,b+1),xs=pts.map(p=>p[0]/100),ys=pts.map(p=>p[1]/100)
  const xmax=Math.max(...xs),xmin=Math.min(...xs),ymax=Math.max(...ys),ymin=Math.min(...ys)
  const min=this.wide||c.id==='daybreak'?256:current.length>2?28:54
  const s=Math.min((w-73)/Math.max(xmax-xmin,min),(h-78)/Math.max(ymax-ymin,min*.54))
  this.view={w,h,s,X:(xmax+xmin)/2,Y:c.id==='daybreak'?74:(ymax+ymin)/2}
  const g=this.surface(this.bg,w,h)
  this.top=this.surface(this.fg,w,h)
  const {X,Y}=this.view
  g.fillStyle='#eeeede';g.fillRect(0,0,w,h)
  g.save();g.translate(w/2-X*s,h/2+Y*s+7);g.scale(s,-s)
  g.lineJoin='round';g.lineCap='round'
  const batch=(list,fill,line,width=1,close=true)=>{
   for(const p of list){
    if(!p||p.length<4)continue
    g.beginPath();g.moveTo(p[0],p[1]);for(let n=2;n<p.length;n+=2)g.lineTo(p[n],p[n+1])
    if(close)g.closePath()
    if(fill){g.fillStyle=fill;g.fill('evenodd')}
    if(line){g.lineWidth=width/s;g.strokeStyle=line;g.stroke()}
   }
  }
  const A=reel.atlas
  batch(A.park,'#d2e1c9');batch(A.green,'#d0e0c4');batch(A.court,'#ede1c0');batch(A.paving,'#e4e0d6')
  batch(A.water,'#a9d4d4','#97c2c6')
  const road=(key,size)=>batch(A[key],null,'#fdfaf0',Math.max(1.3,s*size),false)
  road('major',10.6);road('mid',5.5);road('minor',3.1);road('ped',1.67)
  batch(A.bridge,null,'#fcfaf1',Math.max(2.6,3.6*s),false)
  batch(A.blocks,'#e3dfd4','#d0cec3',.6)
  batch(A.built,'#d1d7d4','#a6b5b6',.92)
  batch(A.rail,null,'#9facad',Math.max(1.6,s*1.55),false)
  g.setLineDash([4.3/s,3/s])
  batch(A.tunnel,null,'#92a4ab',1.4,false)
  batch(A.rail,null,'#fcf9eb',Math.max(.7,s*.54),false);g.setLineDash([])
  for(const [x,y,r,pink] of A.trees){
   if(Math.abs(x-X)>w/s||Math.abs(y-Y)>h/s)continue
   g.beginPath();g.arc(x,y,Math.max(.76/s,r*.813),0,2*Math.PI)
   g.fillStyle=pink?'#e4bdb9c7':'#88ac87ab';g.fill()
  }
  const keys=this.wide?[]:current.slice(2)
  if(keys.includes('stnb1-p34')){
   batch(A.tracks,null,'#738996',Math.max(2.6,s*1.41),false)
   batch(A.tracks,null,'#cbcfc9',Math.max(1.2,s*.86),false)
   g.setLineDash([.18,.53]);batch(A.tracks,null,'#7c8e96',Math.max(2.7,s*1.95),false);g.setLineDash([])
  }
  for(const key of keys){
   const F=reel.floors[key]
   if(!F)continue
   if(!key.startsWith('hon-int-'))batch([F.outline],'#f8f5e9','#a6b1b0',.74)
   batch(F.furniture,'#bdcdca','#a2b5b4',.39)
   batch(F.steps,'#e0d2b0','#bcafa0',.53)
   batch(F.walls,null,'#82969a',Math.max(.83,.136*s),false)
  }
  g.restore()
  if(!keys.length){
   const places=[[39,4,'本館'],[56,181,'図書館'],[104,148,'Taki Plaza'],[4,119,'講堂'],[164,302,'大岡山駅'],[82,295,'蔵前会館'],[124,223,'百年記念館'],[-70,167,'西5号館'],[63,-166,'南4号館'],
   [68,-113,'東1号館'],[48,-110,'東2号館'],[-9,-125,'南1号館'],[0,-183,'南8号館'],[68,-195,'南2号館'],[38,-185,'南3号館'],
   [32,-239,'南5号館'],[92,-240,'南6号館'],[83,-402,'石川台1号館'],[87,-349,'石川台2号館'],[125,-357,'石川台3号館'],
   [107,-467,'石川台5号館'],[57,-441,'石川台6号館'],[128,-439,'石川台8号館'],[132,-471,'石川台9号館'],[73,-500,'国際交流会館'],
   [-55,62,'西1号館'],[-107,114,'西9号館'],[-35,131,'多目的ホール'],[-61,9,'西8号館E棟'],[-124,-1,'西8号館W棟'],[-103,76,'体育館'],
   [-64,-18,'西3号館'],[-84,-19,'西2号館'],[-75,-52,'西4号館'],[-69,-73,'西7号館'],[-177,121,'西6号館'],[-202,60,'グラウンド'],
   [-247,170,'北3号館'],[-227,213,'北1号館'],[-271,201,'北2号館'],[-281,236,'北実験棟1'],[-233,244,'北実験棟6'],
   [-15,252,'80年記念館'],[-185,259,'ひょうたん池'],[-121,254,'テニスコート'],[-423,423,'附属高校'],[-371,407,'アリーナ'],[-309,340,'連絡橋']]
   g.font='600 11px "Yu Gothic", sans-serif';g.textAlign='center';g.textBaseline='middle'
   const boxes=[]
   for(const [x,y,name] of places){
    const [u,v]=this.project([x*100,y*100]),delta=g.measureText(name).width/2
    if(u<delta+12||u>w-delta-12||v<51||v>h-29)continue
    if(boxes.some(([X,Y,W])=>Math.abs(X-u)<W+delta+12&&Math.abs(Y-v)<20))continue
    if(pts.some(p=>{const [x,y]=this.project(p);return Math.abs(x-u)<delta+15&&Math.abs(y-v)<15}))continue
    g.strokeStyle='#fbfaf3ee';g.lineWidth=3.1;g.strokeText(name,u,v)
    g.fillStyle='#506670';g.fillText(name,u,v);boxes.push([u,v,delta])
   }
  }
  const draw=(x,y,i)=>{if(i)g.lineTo(x,y);else g.moveTo(x,y)}
  g.lineJoin='round';g.lineCap='round'
  g.beginPath()
  for(let i=a;i<=b;i++){const [x,y]=this.project(T[i]);draw(x,y,i-a)}
  g.strokeStyle='#fffef7';g.lineWidth=4.6;g.stroke()
  g.strokeStyle='#687d87';g.lineWidth=1.86;g.setLineDash([3.1,3.1]);g.stroke();g.setLineDash([])
  const [x,y]=this.project(T[a])
  g.beginPath();g.arc(x,y,3.8,0,Math.PI*2);g.fillStyle='#b45149';g.fill()
  g.strokeStyle='#fff';g.lineWidth=1.45;g.stroke()
  const m=[1,2,5,10,20,25,50,100,200,500].filter(n=>n*s<62).at(-1)||1
  g.save();g.translate(14,h-14)
  g.font='600 10px "Segoe UI", sans-serif';g.textBaseline='bottom';g.textAlign='left'
  g.strokeStyle='#fffff9';g.lineWidth=2.7;g.strokeText(m+' m',0,-4);g.fillStyle='#344f60';g.fillText(m+' m',0,-4)
  g.beginPath();g.moveTo(0,-3);g.lineTo(0,0);g.lineTo(m*s,0);g.lineTo(m*s,-3)
  g.stroke();g.strokeStyle='#344f60';g.lineWidth=1.3;g.stroke();g.restore()
  if(h>154){
   g.save();g.translate(w-22,h-42)
   g.textAlign='center';g.font='600 10px Georgia, serif';g.fillStyle='#334d60';g.fillText('N',0,-13)
   g.beginPath();g.moveTo(0,-9);g.lineTo(5,6);g.lineTo(0,3);g.lineTo(-5,6);g.closePath();g.fill()
   g.restore()
  }
  this.labels.textContent=current[1]
  this.fg.setAttribute('aria-label',c.title+'　'+current[1]+'の撮影経路。線を押すとその位置から再生します。')
 }
 draw(c,t){
  this.c=c;this.t=t
  const w=this.fg.clientWidth,h=this.fg.clientHeight
  if(w<80||h<94)return
  const current=Math.max(c.levels.findLastIndex(l=>l[0]<=t),0)
  const code=[c.id,current,w,h,this.wide].join('/')
  if(this.key!==code){this.layout(c,current,w,h);this.key=code}
  const g=this.top,T=c.track
  const k=Math.max(0,Math.min(T.length-1.001,4*t)),j=Math.floor(k),u=k-j
  const p=T[j].map((v,n)=>v*(1-u)+T[j+1][n]*u)
  const turn=T[j+1][3]-T[j][3]
  const heading=T[j][3]+u*(turn-3600*Math.round(turn/3600))
  const [x,y]=this.project(p),angle=heading*Math.PI/1800
  g.clearRect(0,0,w,h);g.beginPath()
  for(let i=this.range[0];i<=j;i++){const [X,Y]=this.project(T[i]);if(i===this.range[0])g.moveTo(X,Y);else g.lineTo(X,Y)}
  g.lineTo(x,y);g.lineWidth=2.83;g.lineJoin='round';g.lineCap='round';g.strokeStyle='#b9504a';g.stroke()
  g.save();g.translate(x,y);g.rotate(angle)
  const light=g.createRadialGradient(0,0,5,0,0,39)
  light.addColorStop(0,'#19776dbb');light.addColorStop(1,'#19776d00')
  g.fillStyle=light;g.beginPath();g.moveTo(0,0);g.arc(0,0,39,-2.24,-.9);g.closePath();g.fill()
  g.shadowColor='#14335155';g.shadowBlur=4
  g.beginPath();g.arc(0,0,6.08,0,Math.PI*2);g.fillStyle='#164b58';g.fill()
  g.lineWidth=2.3;g.strokeStyle='#fffefc';g.stroke()
  g.beginPath();g.moveTo(0,-14.5);g.lineTo(3.21,-9.155);g.lineTo(-3.21,-9.155);g.closePath()
  g.fillStyle='#164b58';g.fill();g.restore()
 }
}
