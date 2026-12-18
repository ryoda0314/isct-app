// DNP booth, IMG_0728 (9.13, 12.83, 14.71 and 15.47 s).
// In the rectified approach the price board moves relative to the
// header. It is recessed by about 18 cm. Keep the curtain folded,
// with a footwell and the seat visible through the space underneath.
import {objectFrame} from "./campus3dJoinery.js";
import {storeAngle} from "./campus3dSouthStorePlan.js";
import {storeColor} from "./campus3dSouthStoreMaterials.js";
import {textCells} from "./campus3dSignText.js";

const coat=v=>storeColor(v,126);
const white=coat(0xf2f2f4),side=coat(0xd9d7d6),back=coat(0xb9b9bd);
const slate=coat(0x262331),ink=coat(0x202941),trim=coat(0x97969a),grey=coat(0x666775);
const light=coat(0xc3cfe1),silver=coat(0x8594ab),navy=coat(0x2b4167),blue=coat(0x364f98);
const red=coat(0xa72f61),gold=coat(0xe0d77a),black=coat(0x13121a);
const line=(F,x,y,z,w,h,t,col)=>{
  const run=textCells(t,h);
  if(!run?.w)return;
  const scale=w/run.w;
  for(const [l,v,d,b] of run.rects)F.plane(x+l*scale,x+(l+d)*scale,y,z+v,z+v+b,col);
};
function petals(G,x,y,z,n,r,color){
  for(let j=0;j<n;j++){
    const a=j*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a);
    const p=(i,d)=>[x+r*(i*c-d*s),y,z+r*(i*s+d*c)];
    G.face(p(.136,-.039),p(.796,-.128),p(1,0),p(.796,.128),[0,-1,0],color);
  }
}

function fascia(F){
  F.box(-.704,.704,-.418,.468,1.921,2.149,white);
  F.box(-.655,.667,-.476,-.417,1.944,2.124,side);
  F.plane(-.633,.65,-.479,1.958,2.112,white);
  line(F,-.584,-.482,2.024,.174,.061,"DNP",navy);
  line(F,-.171,-.482,1.994,.527,.096,"Ki-Re-i",navy);
  for(const x of [-.254,.442])petals(F,x,-.483,2.034,8,.053,blue);
  F.box(-.597,-.426,-.487,-.478,2.005,2.013,trim);
  // The two rounded forms printed at the top of the curtain are
  // approximated by flat lettering. No texture is taken from the film.
  F.box(-.079,.337,-.337,-.313,1.796,1.907,red);
  F.plane(-.042,.302,-.34,1.863,1.881,white);
  F.plane(-.042,.216,-.34,1.827,1.841,white);
}

function curtain(F){
  const tones=[0x4568b1,0x486ebd,0x6587c9,0x597fc4,0x4b64ae,0x405c9d].map(coat);
  F.tube([-.118,-.284,1.919],[.355,-.284,1.919],.016,trim,grey,8);
  const p=(i,z,k)=>{
    const u=i/24,t=2*Math.PI*u;
    return [-.115+.482*u,-.287+.017*Math.sin(5*t)+.009*Math.sin(3*t)+k,
      z+.007*Math.cos(t*2)+.005*Math.sin(t*3)];
  };
  for(let j=0;j<24;j++){
    const a=p(j,.595,0),b=p(j+1,.595,0);
    const c=tones[Math.floor(j*5/4)%6];
    F.face(a,b,p(j+1,1.921,.009),p(j,1.921,.009),[0,-1,0],c);
    F.face(a,p(j,.595,.012),p(j+1,.595,.012),b,[0,0,-1],navy);
  }
  F.box(-.037,.321,-.319,-.313,.974,1.736,light);
  F.plane(-.028,.313,-.322,1.162,1.731,white);
  F.plane(-.003,.29,-.323,1.439,1.506,gold);
  line(F,.047,-.325,1.628,.191,.058,"スマホで",ink);
  line(F,.013,-.325,1.536,.257,.074,"簡単決済",navy);
  line(F,.108,-.325,1.321,.151,.103,"QR",slate);
  line(F,.102,-.325,1.232,.171,.072,"決済",slate);
  for(const [x,w] of [[-.027,.111],[.094,.219]]){
    F.plane(x,x+w,-.322,.982,1.158,blue);
    F.tube([x+.5*w,-.322,1.088],[x+.5*w,-.326,1.088],.026,light,light,9);
    F.plane(x+.015,x+w-.015,-.326,1.016,1.025,light);
  }
}

function consolePanel(F){
  F.box(-.636,-.117,-.274,.433,.114,1.934,white);
  F.plane(-.576,-.269,-.278,1.088,1.829,light);
  F.plane(-.568,-.277,-.281,1.727,1.819,navy);
  for(const x of [-.535,-.441,-.346]){
    F.plane(x,x+.043,-.284,1.749,1.762,light);
  }
  for(let i=0;i<5;i++){
    const z=1.681-.126*i;
    F.plane(-.571,-.273,-.282,z-.079,z+.039,white);
    F.plane(-.558,-.314,-.284,z+.013,z+.021,navy);
    for(let j=0;j<5;j++){
      const x=-.557+.052*j;
      F.plane(x,x+.041,-.284,z-.069,z,j===3&&i<2?gold:silver);
      F.plane(x+.011,x+.032,-.286,z-.058,z-.023,j%2===0?navy:grey);
    }
  }
  F.box(-.26,-.169,-.281,-.274,1.426,1.815,side);
  F.plane(-.254,-.176,-.286,1.575,1.786,red);
  for(let i=0;i<5;i++)F.plane(-.239,-.193,-.289,1.61+i*.032,1.624+i*.032,white);
  F.box(-.281,-.17,-.321,-.276,1.116,1.254,grey);
  F.plane(-.263,-.179,-.323,1.159,1.23,slate);
  F.plane(-.253,-.212,-.325,1.197,1.206,light);
  F.box(-.516,-.317,-.283,-.277,.621,.731,trim);
  F.plane(-.509,-.323,-.285,.649,.718,slate);
  F.box(-.518,-.314,-.298,-.279,.629,.642,back);
  line(F,-.517,-.278,.531,.196,.071,"DNP",ink);
  for(let k=0;k<7;k++){
    const z=.224+.017*k;
    for(const x of [-.537,-.407])F.plane(x,x+.114,-.277,z,z+.006,back);
  }
}
function endPanel(F){
  F.box(.348,.69,-.281,.46,.115,1.934,white);
  F.box(.356,.662,-.291,-.278,.286,1.023,light);
  F.plane(.376,.64,-.293,.311,.829,blue);
  F.plane(.507,.624,-.297,.322,.815,white);
  for(let i=0;i<8;i++){
    const z=.357+.052*i;
    F.plane(.402,.463,-.296,z,z+.028,white);
    F.plane(.536,.591,-.298,z,z+.023,navy);
  }
  F.tube([.506,-.29,.917],[.506,-.298,.917],.084,navy,navy,11);
  F.tube([.506,-.295,.913],[.506,-.301,.913],.06,side,white,10);
  F.box(.453,.565,-.29,-.278,1.145,1.822,trim);
  F.plane(.465,.555,-.293,1.15,1.814,coat(0x423f37));
  F.box(.564,.692,-.339,-.32,1.342,1.955,red);
  for(let j=0;j<2;j++)for(let i=0;i<9;i++){
    const x=.58+j*.054,z=1.372+.061*i;
    F.plane(x,x+.039,-.342,z,z+.031,white);
  }
  const S=F.at(.693,0,0,Math.PI/2);
  S.box(-.282,.451,-.008,.006,.149,2.147,side);
  S.box(-.181,.374,-.017,-.008,1.963,2.082,grey);
  S.plane(-.142,.329,-.019,1.976,2.069,silver);
  S.tube([-.041,-.006,1.662],[-.041,-.022,1.662],.098,blue,blue,16);
  for(const z of [1.633,1.665])S.plane(-.105,.021,-.024,z,z+.017,white);
  for(const [x,z,r,c] of [[.326,1.513,.209,trim],[.247,1.288,.166,silver],
    [.312,1.023,.18,trim],[.233,.946,.127,silver],[.327,.827,.16,back]]){
    petals(S,x,-.015-z*.006,z,8,r,c);
  }
  line(S,-.064,-.021,.319,.268,.101,"DNP",ink);
  S.plane(-.047,.188,-.021,.288,.298,grey);
  S.box(.023,.177,.076,.16,2.149,2.286,side);
  S.box(.037,.171,.07,.077,2.194,2.268,slate);
}

export function coopBooth(m,z){
  const F=objectFrame(m,z,[0,0],storeAngle).at(99.065,-130.171,0,Math.PI/2);
  const foot=coat(0xbcb8b2);
  for(const x of [-.566,.556]){
    F.box(x-.151,x+.151,-.472,.491,.001,.074,foot);
    F.box(x-.113,x+.113,-.376,.334,.074,.111,grey);
    for(const u of [x-.092,x+.052])F.box(u,u+.041,-.476,-.468,.018,.046,slate);
  }
  F.box(-.614,.66,-.272,.463,.106,.137,slate);
  F.box(-.613,.671,.39,.465,.124,1.941,side);
  // The stool was not resolved in the film. Keep it behind the right
  // jamb, away from the visible sliver of light below the curtain.
  F.tube([.184,.229,.134],[.184,.229,.439],.042,grey,back,8);
  F.tube([.184,.229,.437],[.184,.229,.499],.139,back,trim,12);
  fascia(F);
  consolePanel(F);
  curtain(F);
  endPanel(F);
}
