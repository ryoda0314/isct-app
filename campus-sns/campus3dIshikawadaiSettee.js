// i2aed1: yellow radial cushions around a leafy centre, a clear inset
// seam and rounded back. Only the arc in the foreground was photographed.
// Footprint and cushion count are inferred from i2-1f shapes 45 to 47.
import { approach } from "./campus3dEntrance.js";
import { tintBy, up } from "./campus3dEnvelope.js";

export function courtSettee(m,F,S,api){
  const {pt}=F,{line}=approach(m,F,S,api);
  const x=22.697,y=-4.951, PI=Math.PI;
  const polar=(a,r,h)=>[x+r*Math.sin(a),y+r*Math.cos(a),h];
  const P=(a,r,h)=>pt(...polar(a,r,h));
  const rnd=api.seeded(4276);
  const sun=S.color(0xc1a12d,.5),gold=S.color(0xb59a31,.5);
  const dark=S.color(0x443c28,.5),soil=S.color(0x302921,.5);
  const profile=[
    [.609,.031,.38],[1.253,.031,.41],[1.253,.111,.56],[1.312,.125,.62],
    [1.343,.181,.74],[1.349,.366,.902],[1.335,.408,1.016],
    [1.287,.423,1.048],[1.093,.431,1.016],[.824,.424,.916],[.775,.413,.792],
    [.766,.418,.817],[.718,.654,1.001],[.684,.73,1.119],[.642,.757,1.171],
    [.586,.751,1.076],[.549,.71,.892],[.545,.393,.536],[.545,.171,.398]
  ];
  // A single closed ring. Pull both ends of each piece in by 2–4 mm
  // and continue the seams down the curved sides to the shadow gap.
  const steps=56;
  for(let i=0;i<steps;i++){
    const a=i*2*PI/steps,b=(i+1)*2*PI/steps;
    const seam=i%7===0,end=i%7===6;
    const forward=F.at(x+Math.sin((a+b)/2),y+Math.cos((a+b)/2)),o=F.at(x,y);
    const base=i%14<7?sun:gold;
    const ring=(t,cut)=>profile.map(([r,h],j)=>P(t,r+(cut&&j>2?(j>10?-.006:-.003):0),h-(cut&&j>4?.006:0)));
    const A=ring(a,seam),B=ring(b,end);
    for(let j=0;j<profile.length-1;j++){
      const [r,h,g]=profile[j],[R,H,G]=profile[j+1];
      const len=Math.hypot(H-h,R-r),k=(H-h)/len;
      const n=[(forward[0]-o[0])*k,(forward[1]-o[1])*k,(r-R)/len];
      const paint=j<2?dark:base;
      m.quadColors([A[j],B[j],B[j+1],A[j+1]],n,[
        tintBy(paint,g*(seam?.769:1)),tintBy(paint,g*(end?.767:1)),
        tintBy(paint,G*(end?.779:1)),tintBy(paint,G*(seam?.784:1))]);
    }
    if(seam)for(let j=4;j<16;j++)
      line(polar(a,profile[j][0]-.003,profile[j][1]-.004),
        polar(a,profile[j+1][0]-.003,profile[j+1][1]-.004),.0038,tintBy(gold,.54),4);
    m.quad([pt(x,y,.176),P(a,.548,.176),P(b,.548,.176),pt(x,y,.176)],up,soil);
  }
  const wood=S.color(0x594531,.5),olive=S.color(0x59633c,.5),ivory=S.color(0xaba993,.5);
  // Indoor plant. Branching and pale leaf margins are visible at the
  // left edge of the lobby view. No species or leaf count is implied.
  for(let i=0;i<6;i++){
    const a=i*2.39996,h=1.196+.665*rnd();
    const p=polar(a,.134,.74),q=polar(a+.128,.273,h-.175);
    line(polar(a+.67,.11,.167),p,.023,wood,6);
    line(p,q,.013,wood,5);
    for(let j=0;j<4;j++){
      const t=a+.49*(j-1.5),b=polar(t,.314+.162*rnd(),h-.51+.176*j+.17*rnd());
      const start=j<2?p:q;
      line(start,b,.0065,wood,4);
      for(let k=0;k<7;k++){
        const v=t+k*2.4,dx=Math.cos(v),dy=Math.sin(v),len=.091+.067*rnd();
        const leaf=(s,u,z)=>pt(b[0]+len*(s*dx+u*dy),b[1]+len*(s*dy-u*dx),b[2]+len*z);
        const stem=leaf(0,0,0),mid=leaf(.403,0,.174),tip=leaf(1,0,.043-.465*rnd());
        const shade=.703+.283*rnd(),edge=tintBy(ivory,shade);
        for(const sign of [-1,1]){
          const corner=leaf(.42,sign*.264,.058);
          m.quadColors([stem,mid,tip,corner],up,[olive,tintBy(olive,shade),edge,edge]);
        }
      }
    }
  }
}
