// East, north and elevation are metres. Headings are clockwise from north.
// The optical axis is horizontal at pitch 90. The sixth component is vertical FOV.
const {spline,up,win}=require('../../after-class/timeline.cjs')
const rad=Math.PI/180, fps=60, pace=.538
const stations=require('../work/stops.json')
const where=Object.fromEntries(stations.map(s=>[s.key,s]))
const fixed=(x,p=6)=>Number(x.toFixed(p))
function get(id){
 const loc=where[id]
 if(!loc||!loc.exact)throw Error('Unknown floor '+id)
 return loc.a.slice()
}
function axis(az,x0=0,y0=0,z0=0){
 const c=Math.cos(az*rad),s=Math.sin(az*rad)
 return (x,y,z=0,heading=0,pitch=90,fov=58,tilt=0,D=9)=>[x0+c*x+s*y,y0+c*y-s*x,z0+z,heading+az,pitch,fov,tilt,D]
}
const walkplane=(id,az)=>{const a=get(id);return axis(az??a[3],a[0],a[1],a[2])}
const fixedEyes={outside:{warm:.26,ap:.226,gold:.32,gain:1.007,f:26},under:{warm:-.08,indoor:1,gain:.961,ap:.6,f:7},inside:{warm:.096,indoor:1,ap:.45,gain:.976,f:5},macro:{warm:.22,ap:1.84,gain:.99,f:1.51,indoor:1},high:{warm:.31,gold:.38,f:86,ap:.057,gain:1.014}}
function define(meta,fn){
 let shots=[],n=0
 function add(key,duration,name,keys,o={}){
  const id=meta.id+'_'+key
  if(shots.some(s=>s.id===id)||!/^[a-zA-Z0-9_]+$/.test(id))throw Error('bad shot '+id)
  const frames=Math.round(duration*fps)
  let path=keys.map(([at,...a])=>{
   if(Array.isArray(a[0]))a=a[0]
   if(a.length<6||a.some(p=>!Number.isFinite(p)))throw Error('bad camera '+id+' '+a.join())
   if(a.length===6)a.push(0)
   if(a.length===7)a.push(o.dist||9)
   return [at,...a]
  })
  if(path.length<2||path.some((p,j)=>j&&(p[0]<=path[j-1][0]||Math.abs(p[4]-path[j-1][4])>170)))throw Error('check heading & time '+id)
  const shot={id,key,name,frames,duration:frames/fps,start:n,keys:path,amb:meta.amb||'lawn',...o}
  const paceConfig=Array.isArray(o.walk)?o.walk:o.walk?[0,frames/fps,pace]:null
  if(paceConfig){
   const [a=0,b=duration,dt=pace,strength=.79]=paceConfig
   let contacts=[]
   const seed=key.split('').reduce((n,k)=>n+k.charCodeAt(0),0)
   for(let h=0,u=a;u<=b+.24;h++){
    contacts.push(fixed(u))
    u+=dt*(1+.029*Math.sin(h*1.328+seed)+.018*Math.cos(h*.83+seed*.249))
   }
   shot.stride=[a,b,dt,strength];shot.contacts=contacts
  }
  shot.style={...fixedEyes[meta.look||'outside'],...fixedEyes[o.look||meta.look||'outside'],...meta.optic,...o.optic}
  shots.push(shot);n+=frames
  return shot
 }
 fn({add,where,get,axis,walkplane,rad,up,win})
 return {...meta,shots,n,duration:n/fps}
}
function frame(s,i){
 const u=i/fps,t=(s.start+i)/fps,a=spline(s.keys,u)
 if(s.smooth){
  const extent=Math.round(s.smooth*2.85*30)
  a.fill(0)
  let k=0
  for(let j=-extent;j<=extent;j++){
   const v=spline(s.keys,u+j/30),w=Math.exp(-.5*(j/(s.smooth*30))**2)
   for(let q=0;q<a.length;q++)a[q]+=v[q]*w
   k+=w
  }
  for(let q=0;q<a.length;q++)a[q]/=k
 }
 if(s.heights){
  const u=i/3,k=Math.floor(u),d=u-k
  const h=j=>s.heights[Math.max(0,Math.min(s.heights.length-1,j))]
  const m=(h(k+1)-h(k-1))*.5,n=(h(k+2)-h(k))*.5
  a[2]=h(k)+(h(k+1)-h(k))*d*d*(3-2*d)+d*(d-1)*((d-1)*m+d*n)
 }
 const phi=t*2.075+s.key.charCodeAt(0),k=s.still??(s.flight?0:.74)
 a[0]+=k*(.009*Math.sin(phi*.54)+.0018*Math.sin(phi*1.59))
 a[1]+=k*(.007*Math.sin(phi*.63)+.0022*Math.sin(phi*1.63))
 a[2]+=k*(.0057*Math.cos(phi*.74)+.00139*Math.cos(phi*1.29))
 a[3]+=k*(.093*Math.sin(phi*.47)+.032*Math.sin(phi*1.4))
 a[4]+=k*(.115*Math.cos(phi*.81)+.022*Math.cos(phi*1.71))
 a[6]+=k*(.13*Math.cos(phi*.54)+.03*Math.sin(phi*.97))
 if(s.contacts){
  const [x,y,dt,w]=s.stride,feet=s.contacts,j=Math.max(0,feet.findLastIndex(i=>i<u))
  const l=(u-feet[j])/((feet[j+1]??feet[j]+dt)-feet[j])
  const stride=(feet[j+1]??(feet[j]+dt))-feet[j],gate=s.power?(s.power[j]||1)*Math.min(1,.67/Math.max(.01,stride))*win(u,feet[0]-.42,feet.at(-1)+.45,.325):1
  const amp=win(u,x-.342,y+.386,.521)*w*gate,r=a[3]*rad,p=(j+l)*Math.PI
  const side=amp*.0253*Math.sin(p-.32),lead=amp*.006*Math.cos(2*p+.37)
  a[0]+=side*Math.cos(r)+lead*Math.sin(r)
  a[1]+=-side*Math.sin(r)+lead*Math.cos(r)
  a[2]+=amp*(-.0143*Math.cos(2*p-.45)-.0025*Math.sin(p*4-.79)+.0027*Math.cos(p))
  a[3]+=amp*.125*Math.sin(p-.53);a[4]+=amp*(-.115*Math.sin(2*p-.92)+.054*Math.cos(p))
  a[6]-=amp*.219*Math.sin(p-.235)
 }
 if(s.rail){
  // Apply only the pose of this exact coach, relative to the platform datum.
  // The head bob and turn already happened in the passenger’s local space.
  const {dep,anchor:[ox,oy],moves}=s.rail
  const k=i-Math.round((dep-s.sec)*fps)
  if(k>=0){
   if(!moves[k])throw Error('Missing train position at '+k)
   const [dx,dy,yaw]=moves[k],c=Math.cos(yaw*rad),h=Math.sin(yaw*rad)
   const x=a[0]-ox,y=a[1]-oy
   a[0]=ox+dx+c*x+h*y;a[1]=oy+dy-h*x+c*y;a[3]+=yaw
  }
 }
 const glass={...s.style,...(s.lens?.(u)||{})}
 const pass=s.readers?.find(q=>u>=q.at&&u<q.at+(q.hold??4.2)+1.2)
 return {id:s.id,a:a.map(x=>fixed(x)),time:t,sec:(s.sec??36813)+u,glass,below:s.belowUntil!=null?u<s.belowUntil:s.belowFrom!=null?u>=s.belowFrom:!!s.below,approach:!!s.door,...(s.tapAt==null?{}:{tap:u-s.tapAt,origin:s.reader}),...(pass?{pass:{...pass,elapsed:u-pass.at}}:{})}
}
module.exports={define,frame,where,get,axis,walkplane,rad,fps,fixed}
