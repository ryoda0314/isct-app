import * as T from 'three'
import {satin} from './ribbon.js'
import {loft,skin,rib,ivory} from './hands.js'
import {skinSurface} from './skin.js'
const V=(...p)=>new T.Vector3(...p)
const stage=new T.Scene(),eye=new T.PerspectiveCamera(57,16/9,8,15000),holder=new T.Group()
const clamp=x=>Math.min(1,Math.max(0,x)),ss=(t,a,b)=>(t=clamp((t-a)/(b-a)),t*t*(3-2*t))
let gl,stageWidth,sleeves,pass,reflect,accepted
const c0=0.9446009,s0=0.3282205
// The centre of the blue oval on the cabinet on the north side. Its axis runs SW/NE.
// Local x to the passenger's right, y up and z away from the exit. Units are mm.
const sensor=[187.176002+1.701568*.322,293.207565+.59913*.322,34.004]
function camera(m,a){
 const merc=(x,y,z)=>{
  const lat=35.6048,deg=Math.PI/180
  const my=l=>Math.log((1+Math.sin(l*deg))/(1-Math.sin(l*deg)))/(4*Math.PI)
  return V(x/(111320*Math.cos(lat*deg))*1048576/360,(my(lat)-my(lat+y/110950))*1048576,z)
 }
 const P=merc(...sensor),q=(x,y,z)=>merc(sensor[0]+x,sensor[1]+y,sensor[2]+z).sub(P).multiplyScalar(.001)
 const world=new T.Matrix4().makeBasis(q(-s0,c0,0),q(0,0,1),q(c0,s0,0)).setPosition(P)
 const dx=a[0]-sensor[0],dy=a[1]-sensor[1]
 eye.position.set((-dx*s0+dy*c0)*1000,(a[2]-sensor[2])*1000,(dx*c0+dy*s0)*1000)
 eye.lookAt(0,0,0)
 eye.updateMatrixWorld()
 const proj=new T.Matrix4().fromArray(m).multiply(world)
 // Match the map's filmback and off-centre frustum. Give the insert its own depth range.
 for(const j of [0,4,8,12])proj.elements[j+2]=proj.elements[j+3]*1.0002
 proj.elements[14]-=4.15
 eye.projectionMatrix.copy(proj).multiply(eye.matrixWorld)
 eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
}
function mesh(g,mat,root=holder){
 const obj=new T.Mesh(g,mat);obj.receiveShadow=true;obj.castShadow=true;root.add(obj);return obj
}
function springCard(){
 const image=document.createElement('canvas')
 image.width=540;image.height=856
 const d=image.getContext('2d'),a=d.createLinearGradient(0,0,520,580)
 a.addColorStop(0,'#faf5e6');a.addColorStop(.33,'#eeeae0');a.addColorStop(.9,'#ffc7c6')
 d.fillStyle=a;d.fillRect(0,0,540,856)
 d.save();d.translate(228,293)
 for(let i=0;i<5;i++){
  d.rotate(2*Math.PI/5)
  d.fillStyle=i%2?'#ec847e':'#e27a7b'
  d.beginPath();d.moveTo(0,4);d.bezierCurveTo(-30,-7,-151,-135,-31,-195);d.lineTo(1,-163);d.lineTo(30,-195);d.bezierCurveTo(114,-146,106,-39,0,4);d.fill()
 }
 for(let i=0;i<13;i++){d.rotate(Math.PI*2/13);d.fillStyle='#fff5d0';d.beginPath();d.arc(0,67,9,0,6.29);d.fill()}
 d.restore()
 d.fillStyle='#286477';d.fillRect(0,675,540,181)
 d.fillStyle='#fff9ec';d.font='600 65px Arial';d.fillText('IC',56,780)
 for(let i=0;i<3;i++){d.beginPath();d.strokeStyle='#37817e';d.lineWidth=11;d.arc(410,91,i*27+23,-.89,.89);d.stroke()}
 const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const outline=new T.Shape(),r=3.18,h=42.8,w=27
 outline.moveTo(-w+r,-h);outline.lineTo(w-r,-h);outline.quadraticCurveTo(w,-h,w,-h+r)
 outline.lineTo(w,h-r);outline.quadraticCurveTo(w,h,w-r,h);outline.lineTo(-w+r,h)
 outline.quadraticCurveTo(-w,h,-w,h-r);outline.lineTo(-w,-h+r);outline.quadraticCurveTo(-w,-h,-w+r,-h)
 const geometry=new T.ExtrudeGeometry(outline,{depth:1.05,bevelThickness:.245,bevelSize:.215,bevelSegments:3})
 const pos=geometry.attributes.position
 for(let i=0;i<pos.count;i++)geometry.attributes.uv.setXY(i,(pos.getX(i)+27)/54,(pos.getY(i)+42.8)/85.6)
 const card=mesh(geometry,[new T.MeshStandardMaterial({map,roughness:.37}),new T.MeshStandardMaterial({color:'#ede8dd',roughness:.6})])
 card.rotation.x=-Math.PI/2
 return card
}
function grip(){
 const f=skinSurface(holder,skin,1.57)
 f.start(V(31,15,106))
 const bone=(a,b,r,R,k=3.3,h=1)=>f.capsule(V(...a),V(...b),r,R,k,h)
 bone([43,35,182],[43,32,119],26,24,6,.68)
 bone([42,32,120],[37,19,83],22,29,6,.65)
 bone([31,23,108],[20,13,70],18,19,8.55,.82)
 bone([47,25,95],[58,12,76],20,17,6.2,.76)
 bone([17,11,70],[63,7,74],13,12.52,5,.91)
 const finger=(pts,radii,blend=3)=>{
  for(let i=1;i<pts.length;i++)bone(pts[i-1],pts[i],radii[i-1],radii[i],i===1?blend:2.34)
 }
 // The thumb presses the face. Index and middle fingers support the back.
 finger([[32,26,112],[11,22,75],[0,17,48],[-4,9.42,21]],[14.4,12.4,9.72,8.4],5.1)
 finger([[19,13,70],[10,1,48],[7,-7.64,28],[2,-6.72,8]],[10.27,8.23,7.43,6.58],4)
 finger([[36,14,65],[30,2,36],[22,-9.28,18],[17,-7.79,4]],[11.45,9.42,8.4,7.25],4.1)
 finger([[52,10,69],[49,-7,45],[37,-17,44],[29,-13,60]],[10.48,8.88,7.83,6.74])
 finger([[65,8,75],[67,-5,57],[57,-18,56],[43,-16,69]],[9.66,8.02,7.14,6.21])
 f.update()
 // A ribbed cuff, followed by the wider knitted sleeve from the recital.
 const cuff=[[150,26,19,.75],[147,30,25,.91],[149,34,27,1],[153,34.6,28,1],[157,34.8,28,.9],[159,35.2,28.7,.97],[192,38,32,1],[199,40,33,.94],[206,41,35,.89]]
 const coat=[[196,39,31,.83],[200,43,38,.97],[207,48,44,1],[211,49,45,1],[219,48,44,.96],[238,50,46,.98],[254,51,49,1],[266,49,46,.9],[289,55,51,.96],[348,57,53,.91],[408,62,58,.94],[484,68,61,.9],[613,71,69,.87],[771,77,72,.82]]
 const parts=[[loft(holder,cuff.length,125,rib,true,true),cuff],[loft(holder,coat.length,80,ivory,true,true),coat]]
 const knot=satin(holder)
 return (roll,up)=>{
  knot(V(43+roll*48,35+48*up-.00063*48*48,193),V(1,0,-roll).normalize(),V(0,1,-up+.00126*48).normalize(),1,.05)
  for(const [body,shape] of parts){
   for(let i=0;i<shape.length;i++){
    const [z,w,h,k]=shape[i],u=z-145
    const axis=V(43+roll*u,35+u*up-.00063*u*u,z)
    const X=V(1,0,-roll).normalize(),Y=V(0,1,-up+.00126*u).normalize()
    body.ring(i,axis,X,Y,w,h,.93,[k,k,k],shape===cuff?.014:.004)
   }
   body.done()
  }
 }
}

window.setup=(w)=>{
 stageWidth=w
 gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true,powerPreference:'high-performance'})
 gl.setSize(w,w*9/16)
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap
 gl.setClearColor(0x000000,0)
 gl.outputColorSpace=T.SRGBColorSpace
 gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=.905
 stage.add(holder,new T.HemisphereLight('#f4f7ff','#94887d',1.28))
 const lamp=new T.DirectionalLight('#fff6e9',1.55)
 lamp.position.set(-190,1330,1030);lamp.target.position.set(0,0,50)
 lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024)
 Object.assign(lamp.shadow.camera,{left:-260,right:230,top:280,bottom:-345,near:220,far:2500})
 lamp.shadow.bias=-.00012;lamp.shadow.normalBias=.188;lamp.shadow.camera.updateProjectionMatrix()
 stage.add(lamp,lamp.target)
 const rim=new T.DirectionalLight('#eef6fe',.51)
 rim.position.set(102,127,-404);stage.add(rim)
 reflect=new T.PointLight('#67c6ff',0,375)
 reflect.position.set(0,4,0)
 stage.add(reflect)
 const pad=mesh(new T.PlaneGeometry(168,298),new T.ShadowMaterial({opacity:.42}),stage)
 pad.rotation.x=-Math.PI/2;pad.position.y=.5;pad.castShadow=false
 // A short reflection from the reader under the card.
 const icon=new T.Shape()
 for(const [i,[x,z]] of [[-27,1],[0,-24],[27,1],[18,9],[7,-2],[7,21],[-7,21],[-7,-2],[-18,9],[-27,1]].entries()){
  if(!i)icon.moveTo(x,-z);else icon.lineTo(x,-z)
 }
 accepted=mesh(new T.ShapeGeometry(icon),new T.MeshBasicMaterial({color:'#1b7667',transparent:true,opacity:0,toneMapped:false}),stage)
 accepted.castShadow=false;accepted.rotation.x=-Math.PI/2;accepted.position.set(0,20,-224)
 sleeves=grip()
 pass=springCard()
}
window.cardFrame=async({t,i,a,m,back})=>{
 const u=t-10.902
 camera(m,a)
 const inHand=ss(u,-.855,-.074)*(1-ss(u,.068,.671))
 const reach=ss(u,-.72,.007)*(1-ss(u,.04,.58))
 const near=ss(u,-.438,.005)*(1-ss(u,.043,.371))
 const base=eye.position.clone().add(V(281+125*reach,-986+557*reach,-74-363*reach))
 const end=V(-14+14*near,137-113*near,14-67*u)
 holder.position.copy(base.lerp(end,inHand))
 holder.rotation.set(.039+(1-near)*.261,-.346-.286*reach,-.093-.229*(1-near),'YXZ')
 sleeves(-.085*reach,.161*reach-.036)
 accepted.material.opacity=.96*ss(u,.016,.084)*(1-ss(u,.46,.72))
 reflect.intensity=near*(2701+3424*ss(u,-.016,.018))
 gl.render(stage,eye)
 const src=gl.domElement
 if(!back)return src.toDataURL('image/png').split(',')[1]
 const pic=new Image();pic.src=back;await pic.decode()
 const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720
 const c=canvas.getContext('2d');c.imageSmoothingQuality='high'
 c.drawImage(pic,0,0,1280,720);c.drawImage(src,0,0,1280,720)
 return canvas.toDataURL('image/jpeg',.957).split(',')[1]
}
