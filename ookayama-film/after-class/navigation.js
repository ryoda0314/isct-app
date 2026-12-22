// In-film graphics, carried by actual projections and the route returned by navGraph.
function targetPoint(m,point){return project(m,...point)}
function marker(x,y,name,t,t0,target=false,side=1){
 const k=out3(ramp(t,t0,t0+.56))
 layer(k,()=>{
  const X=x+side*69,Y=y-(target?74:49)*k, Y2=y-(target?99:64)*k
  const accent=target?'#f3a593':'#f3fff9'
  const alt=target?'#183854':'#1c2c41'
  const width=Array.from(name).reduce((x,a)=>x+(a.charCodeAt(0)>256?37:19.9),0)+46
  layer(1,()=>{shadow('#0d192d8f',15,5);line([[x,y],[x,Y],[X,Y2]],cream,3.3)})
  if(target){
   const ring=((t-t0)%1.55)/1.55
   layer((1-ring)*.9,()=>{c.beginPath();c.arc(x,y,14+ring*35,0,Math.PI*2);c.strokeStyle=cream;c.lineWidth=3.8;c.stroke()})
  }
  circle(x,y,13,cream);circle(x,y,8.6,target?'#e45235':'#215565')
  const left=side===1?X-1:X+1-width
  layer(1,()=>{shadow('#09203566',18,6);rect(left,Y2-37,width,74,alt,24)})
  txt(name,left+width/2,Y2+13,36,cream,{align:'center',weight:620,track:.37})
 })
}
function drawRoute(r,pts,k){
 if(k<=0)return
 let length=0
 const d=pts.slice(1).map(([x,y],i)=>{const v=Math.hypot(x-pts[i][0],y-pts[i][1]);length+=v;return v})
 let rest=k*length
 const path=[targetPoint(r.m,pts[0])]
 for(let i=1;i<pts.length;i++){
  const v=lim(rest/d[i-1])
  path.push(targetPoint(r.m,pts[i-1].map((a,j)=>a+(pts[i][j]-a)*v)))
  rest-=d[i-1];if(rest<=0)break
 }
 const sw=12+5*ss(r.t,38,41)
 layer(.55,()=>{shadow('#10294bc2',13,6);line(path,'#0d234c',sw+9)})
 line(path,'#fffef9',sw+7.1)
 line(path,'#1267df',sw)
 const end=path.at(-1)
 circle(...end,11,cream);circle(...end,7,'#1c63e3')
 for(let i=2;i<pts.length-1;i+=2){
  if(i>path.length-1)break
  circle(...path[i],3.4,'#dcedff')
 }
}
function searchPanel(t,first){
 const a=first?36.2:81.2,k=out3(ramp(t,a,a+.55))
 const x=110,y=758+45*(1-k)
 layer(k,()=>{
  layer(1,()=>{shadow('#0b1c3575',23,7);rect(x,y,508,168,'#fdfefbf5',34)})
  c.drawImage(appIcon,x+28,y+25,44,44)
  txt('キャンパスナビ',x+86,y+58,27,'#1c3558',{weight:620,track:.6})
  rect(x+410,y+26,68,41,'#224976',14)
  txt('3D',x+444,y+56,27,'#fff',{align:'center',weight:650,family:'face'})
  c.beginPath();c.strokeStyle='#526683';c.lineWidth=4.4;c.arc(x+48,y+110,14,0,Math.PI*2);c.stroke()
  line([[x+58,y+121],[x+71,y+134]],'#526683',4.4)
  const q=first?'本館':'Taki Plaza'
  const n=Math.floor(q.length*ss(t,a+.18,a+.81))
  txt(q.slice(0,n),x+88,y+134,44,ink,{weight:650,track:.4})
  if(n<q.length)rect(x+91+c.measureText(q.slice(0,n)).width,y+90,3,52,sea)
  if(first)layer(ss(t,a+.77,a+1.23),()=>{
   txt('正門から '+WAVES.routes.distance+' m',x+473,y+131,30,'#29537f',{align:'right',weight:530})
  })
  else layer(ss(t,a+.92,a+1.49),()=>txt('地下 2 階',x+473,y+131,29,'#29537f',{align:'right',weight:580}))
 })
}
function mapSequences(r){
 const {t,m}=r,first=t>=36.2&&t<43.23,second=t>=81.2&&t<88.61
 if(!first&&!second)return
 const a=first?36.2:81.2,b=first?43.2:88.6
 const f=first?1-ss(t,40.57,41.57):1-ss(t,87.6,88.58)
 layer(f,()=>{
  rect(0,70,W,940,'#0c213019')
  if(first){
    const pts=WAVES.routes.morning
    drawRoute(r,pts,ss(t,a+.87,a+3.72))
    const start=targetPoint(m,pts[0]),end=targetPoint(m,pts.at(-1))
    if(start[1]<1190)marker(...start,'正門',t,a+.29,false,1)
    if(end[1]>60){
     const q=end[1]<186?186-end[1]:0
     layer(1-ss(t,40.08,40.72),()=>marker(end[0],end[1]+q*.04,'本館',t,a+1.14,true,-1))
    }
    const tree=targetPoint(m,[51.78,99.66,35])
    layer(.96*(1-ss(t,40.24,40.75)),()=>marker(...tree,'桜並木',t,a+2.51,false,1))
  }else{
    const b=targetPoint(m,[47.4,178.6,45.3])
    layer(1-ss(t,84.33,85.45),()=>marker(...b,'図書館',t,a+.27,false,-1))
    const p=targetPoint(m,[98.6,155.6,42.3])
    marker(...p,'Taki Plaza',t,a+1.25,true)
    const e=targetPoint(m,[107.83,178.59,29.45])
    layer(ss(t,a+3.24,a+4.17),()=>{
      const x=e[0]-280,y=Math.max(153,e[1]-42)
      layer(1,()=>{shadow('#19333499',11,4);line([[e[0],e[1]],[e[0]-59,y],[x+170,y]],cream,3.1)})
      circle(...e,11,cream);circle(...e,6.7,'#d5674a')
      rect(x-52,y-32,234,64,'#fffdf4',21)
      txt('地下1階入口',x+67,y+11,31,'#213348',{align:'center',weight:660})
    })
  }
  layer(first?1-ss(t,39.92,40.57):1-ss(t,86.47,87.38),()=>searchPanel(t,first))
 })
}
