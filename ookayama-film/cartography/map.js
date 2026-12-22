/* Original 4 s wayfinding shot. Requires atlas.js. No external assets or fonts. */
(() => {
"use strict";
const paper="#fafaf7", blue="#1446ea", orange="#ff5937", tau=2*Math.PI;
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const ring=(p,x,y,r)=>{p.moveTo(x+r,y);p.arc(x,y,r,0,tau)};
function append(p,a,closed=true) {
 p.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)p.lineTo(a[i],a[i+1]);
 if(closed)p.closePath();
 return p;
}
function group(arr,closed=true) {
 const p=new Path2D();for(let a of arr)append(p,a,closed);return p;
}
function hatch(slope,step) {
 const p=new Path2D();
 for(let d=-770;d<=770;d+=step) {p.moveTo(-390, d-390*slope);p.lineTo(390,d+390*slope)}
 return p;
}
function build(d) {
 const A={};
 for(const k of ["smooth","squares","greens","lawns","deck","grounds"])A[k]=group(d[k].map(a=>{
   let s=0;
   for(let i=0;i<a.length;i+=2)s+=a[i]*a[(i+3)%a.length]-a[i+1]*a[(i+2)%a.length];
   if(s>0)return a;
   const b=[];for(let i=a.length-2;i>=0;i-=2)b.push(a[i],a[i+1]);return b;
 }));
 for(const k of ["road","bridges","stairs","cross"])A[k]=d[k].map(([w,a])=>[w,append(new Path2D(),a,false)]);
 A.rails=group(d.rails,false);A.walls=group(d.walls,false);
 A.main=group(d.main.flat());A.bldg=group(d.buildings.flat());A.seams=group(d.lines.map(v=>v[1]));
 A.screens=hatch(-1,2.0);A.chip=hatch(.138,.95);A.bark=hatch(-.85,1.75);
 A.trees=new Path2D();A.rims=new Path2D();A.trunks=new Path2D();A.stripe=new Path2D();A.crosshair=new Path2D();
 for(const [x,y,r,k] of d.trees){
  ring(A.trees,x,y,r);
  ring(A.trunks,x,y,Math.min(.32,r*.14));
  let theta=Math.sin(x*44+y*79)*.5;
  A.rims.moveTo(x+r*.8*Math.cos(theta),y+r*.8*Math.sin(theta));
  A.rims.arc(x,y,r*.8,theta,theta+2.1);
  if(r>=3){
   const g=Math.PI*1.12;
   A.stripe.moveTo(x+r*.6*Math.cos(g),y+r*.6*Math.sin(g));
   A.stripe.arc(x,y,r*.6,g,g+.72);
  }
 }
 for(let x=-320;x<=220;x+=20)for(let y=-320;y<205;y+=20){
  A.crosshair.moveTo(x-1,y);A.crosshair.lineTo(x+1,y);
  A.crosshair.moveTo(x,y-1);A.crosshair.lineTo(x,y+1);
 }
 return A;
}
function plan(c,A,s) {
 const paint=(p,f)=>{c.fillStyle=f;c.fill(p)};
 const line=(p,f,w)=>{c.lineWidth=w/s;c.strokeStyle=f;c.stroke(p)};
 const mask=(p,fn)=>{c.save();c.clip(p);fn();c.restore()};
 c.lineJoin="round";c.lineCap="butt";
 line(A.crosshair,"#c5cee7",.72);
 paint(A.smooth,"#f4f7fc");line(A.smooth,"#b1c2e9",.77);
 paint(A.grounds,"#f0f4ff");line(A.grounds,"#94afe1",.76);
 paint(A.squares,"#eef3fb");line(A.squares,"#adc0e9",.87);
 paint(A.greens,"#e2edff");paint(A.lawns,"#ebf2ff");
 mask(A.greens,()=>line(A.screens,"#abc6fc",.8));
 mask(A.lawns,()=>line(A.screens,"#c7d9ff",.7));
 line(A.greens,"#709be4",.84);line(A.lawns,"#779fe8",1.03);
 line(A.rails,"#617daf",1.62*s);line(A.rails,paper,1.15*s);c.setLineDash([.25,1.2]);line(A.rails,"#6e8bd1",2.3*s);c.setLineDash([]);
 for(const [w,p] of A.road){
  line(p,"#8ca2ca",w*s+2);line(p,"#fcfdff",w*s);
  c.setLineDash([2,1.4]);line(p,"#a7b7df",1.3);c.setLineDash([]);
 }
 for(const [w,p] of A.bridges){line(p,"#91a9e3",w*s+1.8);line(p,"#fdfdff",w*s)}
 for(const [w,p] of A.stairs){line(p,"#7996dd",w*s+1.5);line(p,"#f8fbff",w*s);c.setLineDash([.15,.55]);line(p,"#819ed6",w*s);c.setLineDash([])}
 for(const [w,p] of A.cross){c.setLineDash([.48,.54]);line(p,"#547de2",w*s);c.setLineDash([])}
 paint(A.deck,"#f7fbff");mask(A.deck,()=>line(A.chip,"#b2c6ef",.7));line(A.deck,"#6f91d7",1);
 line(A.walls,"#6f8cd2",1.1);
 c.save();c.translate(1.2,1.7);paint(A.bldg,"#cedcf9");paint(A.main,"#96b1ff");c.restore();
 paint(A.bldg,"#e4edff");paint(A.main,"#bfd2ff");
 mask(A.bldg,()=>{line(A.bldg,"#fdfdff",7);line(A.seams,"#708fdc",.88)});
 mask(A.main,()=>{line(A.screens,"#9bb7ff",.67);line(A.main,"#f8fbff",8);line(A.seams,"#3f72f6",1.08)});
 line(A.bldg,"#1a49ca",1.7);line(A.main,blue,2.55);
 paint(A.trees,"rgba(232,242,255,.92)");line(A.trees,"#3e73e2",1.12);
 line(A.rims,"#92b4fe",1.35);line(A.stripe,"#6288dc",.7);paint(A.trunks,"#3561cf");
}
// Radiused turns follow the stone paving past Taki Plaza and the library crossing.
const way=[[102,-227],[97,-208],[76,-175],[39,-162],[21.4,-154.8],[18.1,-127.1],[16,-122.2],[0,0]];
const route=[way[0]];
for(let i=1;i<way.length-1;i++){
 const [x,y]=way[i],short=([u,v])=>{let k=Math.min(.35,6/Math.hypot(x-u,y-v));return [x+(u-x)*k,y+(v-y)*k]};
 let [a,b]=short(way[i-1]),[d,e]=short(way[i+1]);
 for(let j=0;j<=14;j++){const t=j/14,h=1-t;route.push([h*h*a+2*t*h*x+t*t*d,h*h*b+2*t*h*y+t*t*e]);}
}
route.push([0,0]);
const lengths=[0];
for(let i=1;i<route.length;i++) lengths.push(lengths[i-1]+Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]));
let A;
// Oversample the fine survey lines once to suppress shimmering under rotation.
function plate(){
 const map=document.createElement('canvas');map.width=3840;map.height=3840;
 const c=map.getContext('2d',{alpha:false});
 c.fillStyle=paper;c.fillRect(0,0,3840,3840);c.scale(8,8);c.translate(240,325);
 plan(c,build(window.ookayamaAtlas),4.06);
 return map;
}
window.drawAtlas=function(c,t) {
 t=Math.max(0,Math.min(4,t));
 A ||=plate();
 const z=t/4,pan=smooth(z**1.32),center=smooth((z/.9)**1.32);
 const move=clamp((t-.035)/3.49),finish=clamp((move-.78)/.22);
 const u=move-.51*Math.sin(tau*move)/tau+.49*.22*finish*finish*(1-finish);
 const cx=1240+90*center,cy=899-359*center,s=3.15+1.89*pan+.29*z,ang=-.014+.246*pan+.049*z;
 const sn=Math.sin(ang)*s,cs=Math.cos(ang)*s;
 const project=([x,y])=>[cx+cs*x-sn*y,cy+sn*x+cs*y];
 const distance=u*lengths[lengths.length-1];
 let i=1;while(i<lengths.length-1&&lengths[i]<distance)i++;
 const part=(distance-lengths[i-1])/(lengths[i]-lengths[i-1]);
 const end=project(route[i-1].map((x,j)=>x+part*(route[i][j]-x)));
 let [x,y]=end;
 const [gx,gy]=project(route[0]);
 c.save();c.fillStyle=paper;c.fillRect(0,0,1920,1080);
 c.save();c.beginPath();c.rect(668,0,1252,1080);c.clip();
 c.translate(cx,cy);c.rotate(ang);c.scale(s,s);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(A,-240,-325,480,480);c.restore();
 const fade=c.createLinearGradient(667,0,1180,0);
 for(const [stop,op] of [[0,1],[.12,.993],[.32,.952],[.49,.8],[.77,.27],[1,0]])fade.addColorStop(stop,"rgba(250,250,247,"+op+")");
 c.fillStyle=fade;c.fillRect(665,0,518,1080);
 const path=new Path2D();path.moveTo(gx,gy);
 for(let j=1;j<i;j++)path.lineTo(...project(route[j]));path.lineTo(x,y);
 const circle=(x,y,r,fill,stroke,w=1)=>{
  c.beginPath();c.arc(x,y,r,0,tau);
  if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
 };
 c.lineCap="round";c.lineJoin="round";
 const arrive=smooth((t-3.12)/.43);
 c.save();c.globalAlpha=1-arrive;
 circle(cx,cy,16,"white",blue,3.5);circle(cx,cy,6.4,blue);
 c.restore();
 c.strokeStyle="white";c.lineWidth=16;c.stroke(path);
 c.shadowColor="rgba(255,89,55,.43)";c.shadowBlur=12;
 c.strokeStyle=orange;c.lineWidth=8.8;c.stroke(path);c.shadowBlur=0;
 circle(gx,gy,10,"white",orange,4);
 for(let j=0;j<2;j++){
  const q=(.2+t*.89+j*.5)%1;
  c.save();c.globalAlpha=(1-q)**1.55;
  circle(x,y,20+q*(51+arrive*31),"rgba(255,89,55,.22)",orange,2.2);
  c.restore();
 }
 const radius=16.5+arrive*5.5;
 c.shadowColor="rgba(255,89,55,.39)";c.shadowBlur=23;
 circle(x,y,radius+3.7,"white");c.shadowBlur=0;circle(x,y,radius,orange);circle(x,y,5.7,"#fff");
 c.restore();
 return {x,y};
};
})();