// The shared camera path for the map and the VRM. Artist coordinates are metres,
// +x to her left, +y up, +z forward. Use integer in/out frames throughout.
const {FPS,spline,smooth,up}=require('./timeline.cjs')
const rad=Math.PI/180,sz=1.163
const shots=[
 {id:'arrival',a:1462,b:1575,light:8.27},
 {id:'hush',a:3898,b:4005,light:17.08},
 {id:'lift',a:4485,b:4589,light:17.52},
 {id:'tomorrow',a:5485,b:5594,light:18.54}
]
function slate(t){
 const i=Math.round(t*FPS*2)/2
 const shot=shots.find(s=>i>=s.a&&i<s.b)
 if(!shot)return null
 const {id,a,b}=shot,u=(i-a)/FPS,k=(i-a)/(b-a)
 let anchor,yaw,view,glass,step=0
 const evening=id==='tomorrow'
 if(id==='arrival'||evening){
  yaw=evening?5.8:187.6
  const f=yaw*rad
  const stride=evening?1.18:1.27,d=u*stride
  step=(u/(evening?.573:.531)+(evening?2.74:10.18))*Math.PI
  const x=evening?46.39:51.67,y=evening?81.18:98.04
  anchor=[x+Math.sin(f)*d-.021*Math.cos(f)*Math.sin(step-.2),y+Math.cos(f)*d+.021*Math.sin(f)*Math.sin(step-.2),34.31-.014*Math.cos(2*step-.32)]
  view=evening?
  spline([[-.85,.807,1.31,1.014,-.118,1.365,.179,26],[1.82,1.203,1.374,.346,-.017,1.39,.186,23.4],[4.26,1.29,1.384,-.72,.122,1.379,.205,28.01]],u):
  spline([[-.84,1.217,1.247,.694,-.016,1.352,.219,25.4],[1.41,1.033,1.199,.831,-.032,1.363,.196,25.48],[4.5,.573,1.166,1.147,-.119,1.369,.162,26.31]],u)
  glass=evening?{gain:1.074,night:.708,warm:.045,gold:.12,glow:.068,f:1.51,ap:8.54}:{gain:.995,gold:.52,warm:.32,f:1.58,ap:10.4}
 }else{
  const pa=6.629*rad,x=11.187,y=14.724
  anchor=[.0009304*111320*Math.cos(35.6048*rad)+Math.cos(pa)*x+Math.sin(pa)*y,.0012015*110950+Math.cos(pa)*y-Math.sin(pa)*x,25.90483-.39]
  yaw=186.629
  view=id==='hush'?
  spline([[-1,1.066,1.492,.276,-.071,1.257,.182,20.41],[1.93,.962,1.464,.367,-.055,1.266,.177,19.89],[4.5,.913,1.415,.441,-.05,1.268,.156,19.61]],u):
  spline([[-.72,-1.124,1.238,.416,.015,1.298,.187,18.06],[1.527,-1.156,1.27,.34,.015,1.304,.197,18.368],[4.23,-1.254,1.315,.164,.016,1.327,.232,20.49]],u)
  glass={indoor:1,gain:.976,warm:.26,f:1.18,ap:10.42}
 }
 const s=Math.sin(yaw*rad),c=Math.cos(yaw*rad)
 const toWorld=([x,y,z])=>[anchor[0]+sz*(-c*x+s*z),anchor[1]+sz*(s*x+c*z),anchor[2]+sz*y]
 const cam=toWorld(view),target=toWorld(view.slice(3)),[dx,dy,dz]=cam.map((n,j)=>target[j]-n)
 const lens=view[6],heading=Math.atan2(dx,dy)/rad,pitch=90+Math.atan2(dz,Math.hypot(dx,dy))/rad
 return {id,i,t,u,k,step,view,anchor,yaw,glass,a:[...cam,heading,pitch,lens,0,11],time:t}
}
exports.shots=shots
exports.slate=slate

