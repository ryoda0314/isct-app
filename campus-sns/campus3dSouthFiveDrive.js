// The asphalt is sampled by preparePaving. Span a ruled concrete wall
// between the measured upper and lower edges, with a rail on the lip.
import { wallFrame,tintBy } from "./campus3dEnvelope.js";
import { approach } from "./campus3dEntrance.js";
import { lectureXY } from "./campus3dSouthLecturePlan.js";
import { rim } from "./campus3dSouthFiveDrivePlan.js";
import { WHITE_METAL } from "./campus3dSunMaterials.js";

const base=31.05;
function hedge(G,F,d,h,k){
  const {mesh,S,api}=G;
  const {length:w,pt}=F;
  const half=d<-105?.396:.597;
  const {block}=approach(mesh,F,S,api);
  block(0,w,-half*2,-.209,Math.min(h,k)-.124,Math.max(h,k)+1.16);
  if(!mesh)return;
  const earth=S.color(0x554d3b),light=S.color(0x82775e);
  mesh.quad([pt(0,-.162,h+.096),pt(0,-2.21*half,h+.124),pt(w,-2.21*half,k+.124),pt(w,-.162,k+.096)],[0,0,1],earth);
  mesh.quad([pt(0,-2.21*half,h+.008),pt(w,-2.21*half,k+.008),pt(w,-2.21*half,k+.125),pt(0,-2.21*half,h+.125)],null,light);

}

export function driveEdges(G,D){
  const {mesh,S,api}=G;
  const steel=S.color(0x989b9a,WHITE_METAL),wall=S.color(0xadaea5),edge=S.color(0x747974);
  for(let i=0;i+1<rim.length;i++){
    const [d,s,h,l]=rim[i],[e,t,k,m]=rim[i+1];
    const F=wallFrame(mesh,lectureXY(s,d),lectureXY(t,e),1,base),{pt,band,length:w,n}=F;
    const {block,rail,line}=approach(mesh,F,S,api);
    hedge(G,F,(d+e)/2,h,k);
    block(-.014,w+.014,-.163,.081,Math.min(l,m)-.266,Math.max(h,k)+.233);
    rail([0,-.059,h+.225],[w,-.059,k+.225],
      {posts:1+Math.max(1,Math.ceil(w/2.13)),bars:[.265,.572,.841],radius:.019,paint:steel});
    if(!mesh)continue;
    const a=h+.229,b=k+.229;
    const face=(v,lo,hi,x,y,under,over,normal=n)=>mesh.quadColors(
      [pt(0,v,lo),pt(w,v,hi),pt(w,v,y),pt(0,v,x)],normal,[under,under,over,over]);
    face(.081,l-.55,m-.55,a,b,tintBy(edge,.74),wall);
    face(-.164,h-.169,k-.169,a,b,edge,wall,[-n[0],-n[1],0]);
    mesh.quad([pt(0,-.163,a),pt(0,.081,a),pt(w,.081,b),pt(w,-.163,b)],[0,0,1],S.concrete);
    face(.09,a-.123,b-.123,a+.008,b+.008,S.joint,S.concrete);
    face(.099,a-.156,b-.156,a-.125,b-.125,S.dark,S.joint);
    band(-.017,.017,l-.159,a-.003,.079,.093,edge,false);
    // Horizontal casting joints and drain holes on the street face.
    for(let u=.791;u<Math.min(a-l,b-m);u+=.891){
      face(.088,a-u-.023,b-u-.023,a-u,b-u,S.dark,edge);
      if(w>.723)line([w*.611,.078,a-u+.106],[w*.611,.11,a-u+.106],.038,edge,6);
    }
  }
  const {A,F}=D,l=-43.655,r=-16.951,d=-8.569;
  const cast=S.color(0xbab7b0),skin=S.color(0x8d8c82);
  // A concrete knee wall along the cut, returns on the short sides.
  // It is continuous even where a lowered triangle meets the ramp.
  A.box(l,r,d-.179,d+.109,-3.36,.879,cast);
  for(const x of [l,r-.245]){
    A.box(x,x+.239,-14.304,d,-3.38,.871,cast);
    A.rail([x+.119,-14.202,.871],[x+.119,d,.871],{posts:5,bars:[.236],paint:steel});
  }
  A.rail([l,d-.021,.873],[r,d-.021,.873],{posts:17,bars:[.231],paint:steel});
  if(!mesh)return;
  F.band(l-.012,r+.018,.848,.917,d-.193,d+.127,S.concrete);
  for(let i=0;i<16;i++){
    const x=l+(r-l)*i/16,y=x+(r-l)/16;
    F.face(x+.013,y-.014,.014,.851,d+.113,skin,cast);
    F.face(x,x+.013,.078,.841,d+.119,S.joint);
    for(const z of [.304,.708])for(const a of [x+.317,y-.315])
      A.line([a,d+.106,z],[a,d+.126,z],.017,skin,5);
  }
}
