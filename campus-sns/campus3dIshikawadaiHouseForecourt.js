// The left margin of iih1.jpg looks past a bicycle and a small board
// to a timber lattice and a globe. Their placement is less certain
// than the gate. The dark parking surface reaches past the main tree.
import { approach } from "./campus3dEntrance.js";
import { tintBy, up } from "./campus3dEnvelope.js";

function lantern(m,F,S,x,y,h) {
  const glass=S.night>.2 ? S.lamp : S.color(0xeaf0ec);
  const vertex=(i,k)=>{
    const t=i*Math.PI/7,a=k*.426;
    return F.pt(x+.168*Math.cos(a)*Math.cos(t),y+.168*Math.cos(a)*Math.sin(t),h+.158*Math.sin(a));
  };
  for(let k=-3;k<3;k++)for(let i=0;i<14;i++){
    const c=S.night>.2?glass:tintBy(glass,.874+k*.051+.047*Math.cos(i*.42));
    m.quad([vertex(i,k),vertex(i+1,k),vertex(i+1,k+1),vertex(i,k+1)],null,c);
  }
}

function treeWell(mesh,F,S) {
  // The LAS and orthophoto show one continuous crown. Trunk, diameter
  // and the shape of the small opening under it are inferred.
  const x=14.257,y=-34.437;
  const soil=S.color(0x4c4235),rim=S.color(0x827a6d);
  const n=24;
  const p=(i,r,h)=>F.pt(x+r*Math.cos(i*Math.PI*2/n),y+r*Math.sin(i*Math.PI*2/n),h);
  for(let i=0;i<n;i++){
    mesh.quad([p(i,.969,.032),p(i+1,.969,.032),p(i+1,.01,.011),p(i,.01,.011)],up,soil);
    mesh.quad([p(i,1.081,.04),p(i+1,1.081,.04),p(i+1,.961,.04),p(i,.961,.04)],up,
      tintBy(rim,.965+.061*Math.sin(i*12.813)));
    mesh.quad([p(i,1.081,-.157),p(i+1,1.081,-.157),p(i+1,1.081,.04),p(i,1.081,.04)],null,rim);
  }
}

export function houseForecourt(mesh,F,S,api){
  const {block,box,line}=approach(mesh,F,S,api);
  const x=3.618,y=-26.692;
  const a=1.012,b=5.997,d=-26.307;
  const wood=S.color(0x795034),frame=tintBy(wood,.714);
  block(a,b,d-.086,d+.087,-.113,1.178);
  block(x-.091,x+.091,y-.091,y+.091,-.14,2.888);
  box(6.313,6.426,-26.149,-25.285,-.082,1.186,S.frame);
  if(!mesh)return;
  const {band,brace}=F;
  treeWell(mesh,F,S);
  line([x,y,-.088],[x,y,.446],.081,S.frame,8);
  line([x,y,.351],[x,y,2.653],.041,S.bronze,7);
  line([x,y,2.616],[x,y,2.679],.085,S.rim,9);
  line([x,y,2.947],[x,y,2.974],.053,S.trim,9);
  lantern(mesh,F,S,x,y,2.806);
  // A free-standing light board. The panel is too small to read.
  band(6.422,6.444,.184,1.113,-26.112,-25.329,S.concrete);
  for(let j=0;j<4;j++){
    const h=.872-j*.045;
    band(6.445,6.451,h,h+.012,-26.018,-25.496,S.joint,false);
  }
  for(const v of [a,(a+b)*.5,b])band(v-.064,v+.064,-.138,1.187,d-.078,d+.078,frame);
  for(const h of [.121,1.121])band(a,b,h,h+.066,d-.059,d+.059,frame);
  for(let j=0;j<4;j++)band(a,b,.139+.067*j,.201+.067*j,d-.036,d+.035,wood);
  for(let j=-4;j<23;j++){
    const origin=a+j*.243;
    const l=Math.max(a,origin),h=Math.min(b,origin+.724);
    if(h-l<.055)continue;
    const y0=l-origin,y1=h-origin;
    brace(l,.401+y0,h,.401+y1,d-.031,.041,.035,wood);
    brace(l,1.125-y0,h,1.125-y1,d+.017,.045,.037,tintBy(wood,.811));
  }
}
