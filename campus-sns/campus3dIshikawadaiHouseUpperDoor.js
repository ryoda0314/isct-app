// iih-ent2-3, at the head of the external flight. The two handles,
// hinges, caution marks and intercom are visible. The hall behind this
// upper door is outside the surveyed route, so it remains closed.
import { wallFrame, tintBy } from "./campus3dEnvelope.js";
import { POLISHED_STEEL } from "./campus3dSunMaterials.js";
import { approach } from "./campus3dEntrance.js";

export function houseUpperDoor(mesh,F,B,S,api){
  const {band,pt,face}=B;
  const {line}=approach(mesh,B,S,api);
  const k=3.94;
  const alloy=S.color(0xb1997b,POLISHED_STEEL);
  const mat=S.color(0x34323d),light=S.night>.28;
  const wall=light?[.549,.419,.279,.5]:S.color(0x8b816a);
  const paper=light?[.648,.562,.393,.5]:S.color(0xedece5);
  const red=S.color(0xab4135),blue=S.color(0x284589);
  const tint=light?[.354,.242,.155,.5]:S.color(0x4d4c3b);
  const mid=7.352;
  face(6.663,8.126,k,6.621,.027,tint,wall);
  band(6.702,8.041,k,k+.049,.031,.187,alloy);
  band(6.700,8.041,6.493,6.556,.031,.19,alloy);
  for(const x of [6.713,8.008])band(x-.039,x+.04,k,6.561,.035,.188,alloy);
  band(6.768,7.988,5.977,6.061,.04,.182,alloy);
  for(const j of [0,1]){
    const l=j?mid:6.762,r=j?7.977:mid;
    const dim=tintBy(tint,j?.893:.61);
    face(l,r,k+.045,6.001,.052,dim,tintBy(tint,1.37));
    face(l+.033,r-.033,k+.141,k+.781,.083,tintBy(tint,.716),dim);
    face(l+.043,r-.053,k+.907,5.942,.076,tintBy(dim,.913),tintBy(wall,.857));
    band(l,r,k+.056,k+.147,.106,.172,alloy);
    band(l,r,k+.892,k+.986,.113,.174,alloy);
    for(const x of [l+.024,r-.024])band(x-.026,x+.026,k+.043,5.993,.104,.175,alloy);
    const s=j?mid+.102:mid-.102;
    line([s,.217,k+.601],[s,.217,k+1.196],.019,alloy,10);
    for(const z of [k+.743,k+1.142])line([s,.148,z],[s,.219,z],.018,alloy,8);
    const x=j?r-.047:l+.04;
    for(const z of [k+.138,5.898]){
      line([x,.178,z-.068],[x,.178,z+.061],.022,S.dark,8);
      line([x,.178,z-.056],[x,.178,z+.054],.025,alloy,8);
    }
    const pane=(x,h)=>pt(x,.117,h);
    api.glass.quad([pane(l+.053,k+.146),pane(r-.053,k+.146),pane(r-.053,5.973),pane(l+.053,5.973)],B.n,
      [.322,.397,.424,.175]);
  }
  // Small notices. Retain their positions and colour blocks, without
  // inventing fine print, contact details, names or opening hours.
  const ad=(x,y,z,w,c)=>face(x,x+z,k+y,k+y+w,.132,c);
  ad(6.842,1.911,.118,.056,blue);
  ad(6.842,1.837,.118,.066,S.color(0xe3bd39));
  ad(6.990,1.273,.252,.31,paper);
  ad(6.990,.978,.303,.249,paper);
  ad(7.719,1.352,.167,.065,paper);
  face(6.996,7.271,k+1.139,k+1.211,.141,red);
  face(7.000,7.283,k+1.051,k+1.11,.141,S.green);
  for(let j=0;j<5;j++){
    const h=k+1.304+.051*j;
    face(7.011,7.164+.03*(j%2),h,h+.009,.139,j===3?red:S.joint);
  }
  const p=t=>[7.089+.086*Math.cos(t),.146,k+1.711+.086*Math.sin(t)];
  for(let i=0;i<14;i++)line(p(2*Math.PI*i/14),p(2*Math.PI*(i+1)/14),.009,red,4);
  line(p(.721),p(3.863),.011,red,5);
  band(6.652,8.121,k+.006,k+.027,.129,1.224,mat);
  band(6.755,8.076,7.378,7.459,.207,.596,light?S.lamp:paper);
  // Return on the right when facing the glazing.
  const J=wallFrame(mesh,F.at(21.56,-14.486),F.at(22.56,-14.486),1,24.90);
  const j=approach(mesh,J,S,api);
  J.band(.903,1.171,k+.924,k+1.307,.013,.082,alloy);
  J.face(.924,1.151,k+1.028,k+1.279,.088,tintBy(tint,.753));
  J.band(.973,1.083,k+.96,k+1.02,.095,.107,S.joint);
  j.line([.404,.021,k+1.198],[.404,.021,7.431],.012,S.rim,6);
  for(const x of [.209,.456,.638])J.band(x,x+.125,5.096,5.183,.018,.058,S.trim);
  J.band(1.467,1.805,5.558,5.746,.02,.031,paper);
  j.label(1.636,.036,5.658,"本 館",.044,S.dark);
  j.label(1.636,.036,5.593,"MAIN BUILDING",.019,S.dark);
  J.band(1.173,1.886,5.212,5.479,.022,.037,paper);
  for(const x of [-1,1])J.brace(1.194,5.351,1.247,5.351+.043*x,.046,.011,.013,S.dark);
  J.face(1.196,1.313,5.346,5.358,.049,S.dark);
  for(let i=0;i<3;i++)J.face(1.355,1.834-.041*(i%2),5.261+.056*i,5.271+.056*i,.048,S.joint);
  J.band(1.434,1.773,4.731,5.177,.021,.034,paper);
  for(let i=0;i<6;i++)J.face(1.472,1.731-.031*(i%3),4.768+.031*i,4.782+.031*i,.04,S.dark);
  // The small timber lattice appears above the low return at the
  // left of the doors in both upper views. Its pitch is approximate.
  const L=wallFrame(mesh,F.at(21.895,-16.633),F.at(21.895,-16.251),1,24.9);
  L.band(0,.392,4.844,4.886,-.31,.306,S.trim);
  L.face(.003,.39,4.881,6.842,-.308,tintBy(tint,.419));
  for(const s of [.009,.375])L.band(s,s+.022,4.884,6.836,-.232,-.157,S.frame);
  L.band(.016,.373,4.902,4.955,-.195,-.144,S.bronze);
  L.band(.016,.373,5.466,5.499,-.195,-.144,S.bronze);
  for(let i=-4;i<=3;i++){
    const a=Math.max(.036,.036+i*.109),b=Math.min(.37,.036+i*.109+.513);
    for(const dir of [-1,1]){
      const y=s=>dir>0?4.949+s-.036-i*.109:5.466-s+.036+i*.109;
      L.brace(a,y(a),b,y(b),-.174+dir*.014,.021,.019,S.bronze);
    }
  }
  const frame=S.color(0xa99e8a,POLISHED_STEEL);
  J.band(.925,1.139,k+.95,k+1.279,.084,.106,frame);
  J.face(.952,1.106,k+1.101,k+1.259,.108,tintBy(tint,.447),tintBy(tint,1.427));
  J.face(.955,1.098,k+.98,k+1.044,.111,tintBy(S.bronze,.58));
  for(let i=0;i<4;i++)J.face(.972,1.084,k+1.061+.008*i,k+1.063+.008*i,.11,S.joint);
  J.band(1.468,1.772,4.954,5.134,.043,.049,S.color(0xe2b648));
  for(const x of [1.48,1.574,1.668]){
    J.face(x,x+.07,4.989,5.115,.052,paper);
    for(let i=0;i<4;i++)J.face(x+.007,x+.058,5.004+.022*i,5.013+.022*i,.054,i===2?blue:S.joint);
  }
}
