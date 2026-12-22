// Sakura, seeded in the same east/north/metre frame as the tree-lined walk.
// Horizontal drift, terminal fall speed and angular roll differ for every petal.
const petals=(()=>{
 let n=5017
 const r=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 return Array.from({length:680},()=>[r()*23-11.5,r()*31-15.5,r()*15.6,r()*6.28,r()*6.28,
 .54+r()*.75,.44+r()*.47,.012+r()*.016,r()*1.53+.68,r()])
})()
function onePetal(x,y,r,tilt,a,color,alpha){
 if(y<-50||y>1110||x<-50||x>1980||r<.48||alpha<.018)return
 const sx=Math.sin(tilt)
 layer(alpha,()=>{
  c.translate(x,y);c.rotate(a)
  c.scale(r*(.15+.69*Math.abs(sx)),r*.94);c.fillStyle=color
  c.beginPath();c.moveTo(-.13,.61)
  c.bezierCurveTo(-.45,.3,-.6,-.29,-.24,-.57)
  c.lineTo(-.02,-.4);c.lineTo(.13,-.594)
  c.bezierCurveTo(.61,-.42,.49,.25,-.13,.61);c.fill()
  if(r>4){
    c.fillStyle='#fff8ec9a'
    c.beginPath();c.moveTo(-.13,.58);c.bezierCurveTo(.19,.05,.16,-.22,.13,-.594);c.bezierCurveTo(.64,-.38,.48,.22,-.13,.58);c.fill()
  }
 })
}
function spring(r){
 const {id,t,a,m}=r
 if(r.actor){
  if(id==='arrival'||id==='tomorrow')closeBlossoms(r)
  return
 }
 const morning=t>=42.69&&t<50.8,evening=id==='canopy',night=id==='homeward'
 if(!morning&&!evening&&!night)return
 const [X,Y,Z,b,p,f]=a,local=t-(morning?43.2:evening?152.9667:181.2)
 const tx=night?46.85:morning?51.8:47.81,ty=night?84:morning?99.6:92.4
 const sz=540/Math.tan(f*Math.PI/360),dx=Math.sin(b*Math.PI/180),dy=Math.cos(b*Math.PI/180)
 const slope=(p-90)*Math.PI/180
 let i=0
 const air=windowAt(t,morning?42.69:evening?152.966:181.2,morning?50.84:evening?157.44:186.5,.31)
 for(const [x0,y0,z0,s,k,v,speed,size,hue,kind] of petals){
  if(night&&++i%3!==0)continue
  const t1=local-2.12
  const x=tx+x0-v*t1+.392*Math.sin(t1*1.3+s)+.124*Math.cos(t1*3.18+k)
  const y=ty+y0+t1*.264+.332*Math.sin(t1*1.732+k)
  const z=34.44+(z0-t1*speed+.082*Math.sin(5.83*t1+s)+15.6)%15.6
  const dist=((x-X)*dx+(y-Y)*dy)*Math.cos(slope)+(z-Z)*Math.sin(slope)
  if(dist<.61||dist>21||z>46.3)continue
  const [xx,yy]=project(m,x,y,z)
  const radius=sz*size/dist
  const highlight=Math.abs(Math.sin(k+t1*1.548))
  const light=night?(highlight>.7?'#b8bbd6':'#917988'):evening?(highlight>.56?'#ffe4d2':'#edb9b1'):(kind<.28?'#efa9af':'#fff6f3')
  let l=air*(.48+.46*highlight)*lim((21-dist)/10)*ss(z,34.44,34.93)*ss(dist,.61,1.354)
  if(radius>15)l*=.56
  onePetal(xx,yy,radius,s+2.72*t1*hue,k+.95*t1*hue,light,l)
 }
 if(morning){
   const u=(t-43.2)
   layer(.34*windowAt(t,43.09,50.4,1.84),()=>{
     const cx=1480-248*Math.sin(u*.964),cy=106-66*Math.sin(u*.41)
     const glow=c.createRadialGradient(cx,cy,12,cx,cy,685)
     glow.addColorStop(0,'#ffe8be7b');glow.addColorStop(.263,'#ffe6bd4d');glow.addColorStop(1,'#fff5e600')
     c.globalCompositeOperation='screen';rect(0,0,W,H,glow)
   })
 }
}

// Petals crossing the portrait camera. They pass the lens at different depths.
function closeBlossoms({id,t,u,k}){
 const moon=id==='tomorrow'
 for(let i=0;i<(moon?19:45);i++){
  const [x,y,z,s,j,fall,wind,size,hue]=petals[i+24]
  const start=(x+11.5)*.231-1.48,fly=u-start
  if(fly<0||fly>3.1)continue
  const v=s+fly*wind*2.8
  const cy=12+fly*(406+fall*228)+24*Math.cos(2.4*fly+j)
  const cx=(y+15.5)*71-(moon?1:-1)*(-105+fly*198-63*Math.sin(v))
  let rad=845*size/(.79+.069*z)
  const opacity=(.62+.29*Math.sin(3.14*fly+s)**2)*(moon?.47:.89)
  if(rad>16)layer(.69,()=>{shadow(moon?'#acbbdf45':'#fff2e9b9',rad*.61);onePetal(cx,cy,rad*1.6,v,.9*fly*hue-s,moon?'#b7abc3':'#ffe4e2',opacity*.72)})
  else onePetal(cx,cy,rad,v,s+fly*hue*1.43,moon?'#b4a8bf':Math.sin(v*.61)>.3?'#ffdcdc':'#fff4ef',opacity)
 }
}
