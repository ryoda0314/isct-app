const {T,gl,w,h,world,eye,vrm,a,key,edge,fill,bone,loc,d,out,hood}=unit
window.portrait=async({t=0,view,up=false,expr={},pitch=0,turn=0,width=1104})=>{
 const [x,y,z,X,Y,Z,f]=view
 eye.fov=f;eye.position.set(x,y,z);eye.lookAt(X,Y,Z);eye.updateProjectionMatrix()
 hood(up)
 const rot=(b,...args)=>bone(b).rotation.set(...args)
 rot('head',pitch,turn,0)
 for(let side of ['left','right']){
  const l=side==='left'?1:-1
  rot(side+'UpperArm',0,-l*.083,-l*1.298)
  rot(side+'LowerArm',0,-l*.34,-l*.083)
 }
 const em=vrm.expressionManager
 em.resetValues()
 for(const [name,value] of Object.entries(expr))em.setValue(name,value)
 for(let i=0;i<7;i++)vrm.update(1/30)
 gl.render(world,eye)
 const g=d.createLinearGradient(0,0,w,h);g.addColorStop(0,'#315573');g.addColorStop(1,'#c59b8d');d.fillStyle=g;d.fillRect(0,0,w,h)
 d.drawImage(gl.domElement,0,0,w,h)
 const dest=document.createElement('canvas');dest.width=width;dest.height=width*9/16
 const ctx=dest.getContext('2d',{alpha:false});ctx.imageSmoothingQuality='high';ctx.drawImage(out,0,0,dest.width,dest.height)
 return dest.toDataURL('image/jpeg',.962).split(',')[1]
}


const sat=x=>Math.max(0,Math.min(1,x)),sweep=(t,a=0,b=1)=>(t=sat((t-a)/(b-a)),t*t*(3-2*t))
const blink=(t,down,up=down+.103)=>sweep(t,down-.073,down)*(1-sweep(t,up,up+.132))
const wave=(t,c,w)=>Math.exp(-Math.pow((t-c)/w,2))
const theta=new T.Euler()
function pose({id,u,step,k,t,keys=[0,0,0,0],acc=0}){
 const walk=id==='arrival'||id==='tomorrow',late=id==='tomorrow',hush=id==='hush'
 let pitch=0,turn=0,lean=.027,roll=.0,eyes=.0,gaze=0,op={},arm=0
 const make=(joint,x=0,y=0,z=0)=>{const n=bone(joint);if(n)n.quaternion.setFromEuler(theta.set(x,y,z,'YXZ'))}
 const emotion={}
 if(walk){
  const pace=Math.sin(step),gait=.013*Math.sin(2*step-.3)
  lean+=.009*Math.cos(step-.3)
  arm=.212*pace
  if(late){
   const lift=sweep(u,.31,2.61)
   pitch=.128-.37*lift+gait
   turn=.22-.487*sweep(u,.12,3.29)
   roll=-.029+.067*lift
   eyes=.112-.19*sweep(u,.28,1.84)
   gaze=.154-.31*sweep(u,-.14,2.11)
   op={blink:blink(u,.78,.956),happy:.155+.17*sweep(u,.94,2.65),relaxed:.125,shy:.109}
  }else{
   const lift=sweep(u,.39,1.76)
   pitch=-.038-.246*lift+.069*sweep(u,2.38,3.84)+gait
   turn=-.28+.318*sweep(u,-.42,1.84)-.099*sweep(u,2.44,3.65)
   roll=.037-.1*sweep(u,.93,2.84)
   eyes=.035-.199*sweep(u,.24,.69)+.093*sweep(u,2.59,3.17)
   gaze=-.186+.287*sweep(u,-.02,.813)-.11*sweep(u,2.09,2.73)
   op={blink:blink(u,.483,.502)+blink(u,2.93,2.961),happy:.037+.229*sweep(u,1.6,3.46),aa:.117*wave(u,1.52,.714),browInnerUp:.21*lift}
  }
  make('hips',.018,.047*pace,-.027*pace)
  make('spine',lean,-.039*pace,.022*pace)
  make('chest',0,-.063*pace,.007*pace)
  make('upperChest',0,-.018*pace,roll*.14)
 }else{
  const sight=(keys[1]*.64+keys[0]*.36)
  lean=.122-.039*Math.sin(u*1.52)+acc*.0039
  const breathe=.019*Math.sin(u*1.424)
  if(hush){
   pitch=.305+.048*sweep(u,.31,2.6)+acc*.0029
   turn=-.6*sight-.053-.063*Math.sin(1.54*u)
   roll=-.069+.104*sweep(u,.29,2.51)
   eyes=.22+.063*acc
   gaze=-.94*sight+.08
   op={blink:blink(u,.43,.451)+blink(u,2.51,3.02),relaxed:.25+.21*sweep(u,1.61,3.3),browInnerUp:.17,sad:.126}
  }else{
   const held=sweep(u,.46,2.54)
   pitch=.241-.299*held+.024*Math.cos(u*3.01)+acc*.0026
   turn=-.37*sight-.145+.226*sweep(u,.31,1.97)
   roll=.022-.081*held
   eyes=.18-.123*held
   gaze=-.38*sight
   op={blink:blink(u,.893,2.656),happy:.066+.126*held,relaxed:.177+.147*held,shy:.111}
  }
  make('hips',.03,0,0)
  make('spine',lean*.71,-.076*sight,-.018+roll*.11)
  make('chest',lean*.23+breathe*.22,-.082*sight,.014+roll*.15)
  make('upperChest',breathe*.26,-.064*sight,.008*Math.cos(u*1.72))
 }
 make('neck',pitch*.368,turn*.295,roll*.34)
 make('head',pitch*.632,turn*.705,roll*.66)
 for(const [j,l] of ['left','right'].entries()){
  const sign=j?-1:1,dx=keys[j],stress=keys[2+j]??0
  make(l+'Shoulder',0,-sign*(walk?.022:.112),sign*(walk?.007:.037+.01*stress))
  make(l+'UpperArm',walk?arm*sign-.042:-.587-.108*stress,walk?-.068*sign:-.083*sign,-sign*(walk?1.342:1.38+1.5*sign*dx))
  make(l+'LowerArm',0,-sign*(walk?.244:1.014),-sign*(walk?.009:.087))
  make(l+'Hand',-.08,-.053*sign,.085*sign)
  make(l+'UpperLeg',walk?-sign*Math.sin(step)*.402:-1.48,0,.031*sign)
  make(l+'LowerLeg',walk?.069+.598*Math.max(0,-sign*Math.cos(step+.21)):1.566)
  for(let finger of ['Index','Middle','Ring','Little']){
   for(let j of ['Proximal','Intermediate','Distal'])make(l+finger+j,0,0,-.245*sign)
  }
 }
 const em=vrm.expressionManager
 em.resetValues()
 const set=(n,v)=>em.setValue(n,sat(v))
 for(const [n,v] of Object.entries(op))set(n,v)
 set('lookDown',Math.max(0,eyes));set('lookUp',Math.max(0,-eyes))
 set('lookLeft',Math.max(0,gaze));set('lookRight',Math.max(0,-gaze))
}
window.perform=async spec=>{
 const {id,view,keyfile,filename,quality=.99,width=1088,prime,raw=false}=spec
 const night=id==='tomorrow',morning=id==='arrival'
 hood(night)
 const pic=new Image();pic.src='/'+keyfile
 const load=pic.decode()
 const [x,y,z,X,Y,Z,f]=view
 eye.fov=f;eye.position.set(x,y,z);eye.lookAt(X,Y,Z);eye.updateProjectionMatrix()
 key.color.set(night?'#ffdea8':morning?'#fff3da':'#fff4e6');key.position.set(night?-1:1,1.931,morning?.59:1.703);key.intensity=night?.92:morning?2.265:1.43
 fill.color.set(night?'#a4b4fe':morning?'#ebf6ff':'#eef6ff');fill.intensity=night?.42:morning?1.317:1.23
 edge.position.set(morning?-.77:1,1.28,-1);edge.color.set(night?'#d5e4ff':'#ffe1b3');edge.intensity=night?.77:morning?1.79:1.19
 if(prime){
  pose(spec);vrm.update(0);vrm.springBoneManager?.reset()
  for(let j=0;j<21;j++)vrm.update(1/30)
 }
 pose(spec);vrm.update(1/(spec.rate||30))
 gl.render(world,eye)
 await load
 d.drawImage(pic,0,0,w,h)
 if(raw)d.drawImage(gl.domElement,0,0,w,h)
 else compose(spec)
 if(filename){
  const blob=await new Promise(ok=>out.toBlob(ok,'image/jpeg',quality))
  const r=await fetch('/save/'+filename,{method:'POST',body:blob})
  if(!r.ok)throw Error('portrait capture')
  return
 }
 const dest=document.createElement('canvas');dest.width=width;dest.height=width*9/16
 const ctx=dest.getContext('2d',{alpha:false});ctx.imageSmoothingQuality='high';ctx.drawImage(out,0,0,dest.width,dest.height)
 return dest.toDataURL('image/jpeg',.966).split(',')[1]
}

// Light transmitted through a swaying cherry canopy. A separate canvas
// constrains the half-tones to the actual silhouette of the moving model.
const layer=document.createElement('canvas')
layer.width=w;layer.height=h
const q=layer.getContext('2d')
const leaves=document.createElement('canvas')
leaves.width=938;leaves.height=212
const sh=leaves.getContext('2d')
let seed=39867
const rng=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
for(let k=0;k<39;k++){
 const cx=rng()*938,cy=rng()*212,slope=rng()*2-1
 for(let j=0;j<10;j++){
  const x=cx+(rng()-.5)*62
  sh.fillStyle='rgba(19,31,66,'+(rng()*.25+.25)+')'
  sh.beginPath();sh.ellipse(x,cy+(x-cx)*slope+rng()*21,rng()*24+3,rng()*8+2,slope,0,Math.PI*2);sh.fill()
 }
}
const soft=document.createElement('canvas')
soft.width=938;soft.height=212
const ctx=soft.getContext('2d');ctx.filter='blur(5px)';ctx.drawImage(leaves,0,0)
function compose({id,u}){
 const morning=id==='arrival',night=id==='tomorrow'
 q.globalCompositeOperation='source-over';q.globalAlpha=1
 q.clearRect(0,0,w,h)
 q.drawImage(gl.domElement,0,0,w,h)
 q.globalCompositeOperation='source-atop'
 if(morning){
  q.fillStyle='#1e315609';q.fillRect(0,0,w,h)
  q.globalAlpha=.166
  const x=-2.278+u*.329+.017*Math.sin(u*2.71)
  q.drawImage(soft,w*x,h*(-.202+.088*Math.cos(u*2.67)),3.89*w,h*1.59)
  q.globalAlpha=1
  const shade=q.createLinearGradient(w*.68,h*.321,w*.81,h*1.04)
  shade.addColorStop(0,'#44327500');shade.addColorStop(1,'#26335138')
  q.fillStyle=shade;q.fillRect(0,0,w,h)
 }else if(night){
  const underLamp=wave(u,1.829,.639)
  q.fillStyle='rgba(19,28,64,'+(.325-.116*underLamp)+')';q.fillRect(0,0,w,h)
  const left=q.createRadialGradient(w*.489,h*.34,1,w*.489,h*.34,w*.55)
  left.addColorStop(0,'#ffe3bb33');left.addColorStop(1,'#0a173e36')
  q.fillStyle=left;q.fillRect(0,0,w,h)
 }else{
  const shade=q.createLinearGradient(w*.1,0,w*.48,h)
  shade.addColorStop(0,'#30234205');shade.addColorStop(1,'#2f2d461e')
  q.fillStyle=shade;q.fillRect(0,0,w,h)
 }
 d.drawImage(layer,0,0,w,h)
 d.save()
 const cx=morning?w*(.47-.086*u):night?w*(.14+.068*u):w*.45
 const cy=morning?h*.079:night?h*.32:h*.08
 const haze=d.createRadialGradient(cx,cy,1,cx,cy,w*(morning?.56:.52))
 haze.addColorStop(0,morning?'#ffdfad49':night?'#ffddb32a':'#fff1de18')
 haze.addColorStop(.53,morning?'#fff3dd13':night?'#e9d2dc06':'#fff4df09')
 haze.addColorStop(1,'#fff4e000')
 d.globalCompositeOperation='screen';d.fillStyle=haze;d.fillRect(0,0,w,h)
 d.restore()
}
