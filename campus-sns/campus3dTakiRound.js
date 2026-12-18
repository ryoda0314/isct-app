// B1 library corner. Swappable chairs at the five small round tables.
import { ALLOY, ASH, BOARD, FELT, paint, plazaSpace } from "./campus3dTakiSpace.js";
import { bentBack, rounded, runTube, steel, rubber, white } from "./campus3dTakiJoinery.js";
import { notebook, paperwork } from "./campus3dTakiOffice.js";
import { centerOf } from "./campus3dTakiLayout.js";
import { printPanel } from "./campus3dTakiPrints.js";

const wood=paint(0xc3a476,ASH),dust=paint(0xd7cbb0,BOARD),ivory=paint(0xf4efe0);
const wire=paint(0x9b9b97,ALLOY),coal=paint(0x323436),grey=paint(0xafaea4);
const black=paint(0x282729),glass=paint(0x74787b,ALLOY);

function spindles(g,h){
  for(const sx of [-1,1])for(const sy of [-1,1]){
    const a=[sx*.184,sy*.208,.004],b=[sx*.137,sy*.118,.416];
    g.tube(a,b,.016,wood,null,7);
    g.tube(a,[a[0],a[1],.014],.0165,rubber,null,7);
  }
  for(const s of [-1,1])g.tube([s*.16,-.167,.192],[s*.16,.167,.192],.012,wood,null,6);
  g.tube([-.16,0,.19],[.16,0,.19],.012,wood,null,6);
  rounded(g.at(0,.018),.426,.409,.111,.393,.032,dust,wood);
  rounded(g.at(0,.018),.416,.401,.123,.424,.011,dust,wood);
  // Six narrow rods follow the sweep of the broad curved cap.
  for(let j=0;j<6;j++){
    const x=(j-2.5)/2.5;
    g.tube([.155*x,-.153+.025*x*x,.418],[.204*x,-.235+.066*x*x,h-.016],
      j===0||j===5?.011:.0076,wood,null,5);
  }
  bentBack(g.at(0,.135),[[0,h-.042],[.004,h-.009],[.016,h],[.03,h-.002],
    [.032,h-.013],[.025,h-.048],[.004,h-.052]],.349,.626,paint(0xd5b881,BOARD),10);
}

function timberChair(g,h,it){
  const legs=it.leg?paint(it.leg):wood,back=paint(it.back,BOARD),seat=paint(it.seat,FELT);
  const round=it.style==="backs",post=it.style==="spade";
  const span=post?.213:.18;
  for(const s of [-1,1]){
    const x=span*s;
    g.tube([x,-.209,.003],[s*.18,-.157,.412],.014,legs,null,6);
    g.tube([x,.208,.003],[s*.179,.143,.415],.014,legs,null,6);
    g.tube([s*.177,-.153,.389],[s*.177,.137,.39],.015,legs,null,6);
    if(post){
      g.tube([s*.18,-.157,.391],[s*.193,-.166,h-.048],.014,legs,null,6);
      g.tube([s*.193,-.166,h-.065],[s*.193,-.166,h-.031],.014,legs,legs,6);
    }
  }
  if(round){
    // Broad middle stalk and bent upper rail, including the white chair
    // seen between the two spindled backs at the column (0723 423.01).
    g.box(-.035,.035,-.189,-.155,.411,h-.068,legs);
    g.box(-.036,.036,-.178,-.043,.382,.416,legs);
    bentBack(g.at(0,.253),[[0,h-.098],[.003,h-.017],[.009,h-.003],[.026,h],
      [.03,h-.021],[.024,h-.096]],.447,.491,back,9);
  }else {
    bentBack(g.at(0,.352),[[0,h-.182],[.019,h-.031],[.025,h-.004],[.032,h],
      [.04,h-.014],[.018,h-.186]],.545,.362,back,9);
  }
  rounded(g.at(0,.013),.425,.401,round?.08:.041,.397,.017,back,legs);
  rounded(g.at(0,.013),.421,.398,round?.085:.052,.414,.018,seat,seat);
}

export function roundFurniture(M,it,z){
  const g=plazaSpace(M.m,z,centerOf(it)),r=it.r,h=it.z1;
  const high=it.style==="standingCross",extend=high?.378:.39;
  const body=high?white:ivory;
  g.turn(0,0,[[.019,.043],[.087,.047,wire],[h-.078,.035,wire],
    [h-.044,.112,steel],[h-.025,.123,wire]],11);
  for(let j=0;j<4;j++){
    const k=g.at(0,0,0,Math.PI*j*.5+.23+it.variant*.325);
    k.tube([.024,0,.052],[extend,0,.024],.014,wire,steel,6);
    k.box(extend-.023,extend+.004,-.012,.012,.003,.021,coal);
  }
  g.turn(0,0,[[h-.026,.004],[h-.026,r-.008,grey],[h-.022,r,body],[h-.003,r,body],
    [h,r-.004,body]],24,body);
  const p=g.at(0,0,h+.001);
  if(it.variant===0 || it.variant===1)notebook(M,p.at(.032,.002,0,it.variant?-.97:.25));
  if(it.variant===2 || it.variant===4)paperwork(M,p.at(.094,.027,0,-.22),it.variant===4?3:1);
  if(high)return;
  const j=it.variant,a=1.054+j*4;
  const q=p.at(.307*Math.cos(a),.307*Math.sin(a));
  q.turn(0,0,[[.001,.032],[.006,.033,grey],[.171,.033,j===2?grey:glass],
    [.18,.031,white],[.197,.031,coal]],8,grey);
  if(it.variant===3) {
    const a=p.at(-.082,.177,0,.311);
    rounded(a,.163,.099,.013,0,.007,rubber);
    a.box(-.071,.068,-.041,.041,.006,.0075,glass);
    const b=p.at(.102,-.134,0,.063);
    b.box(-.11,.121,-.086,.083,.005,.167,paint(0x888175,FELT));
    b.box(-.101,.112,-.077,.074,.15,.169,coal);
    for(const y of [-.062,.063])runTube(b,[[-.062,y,.164],[-.049,y,.242],
      [-.035,y,.264],[.022,y,.265],[.058,y,.249],[.068,y,.166]],.007,wood);
  }
}

function booth(g,h,it,M){
  // Ring of black metal around a smoked pane with a frosted centre strip.
  // For a closed pod only the outside finish, work ledge and lining are seen.
  const w=.57,a=.523;
  g.box(-w,w,-.598,.636,.043,.12,grey);
  g.box(-w,w,-.598,.636,h-.097,h,white);
  for(const s of [-1,1]){
    const x=s*.543;
    g.box(x-.027,x+.027,-.624,.636,.098,h-.038,white);
    g.box(x-.025,x+.025,-.635,-.578,.096,h-.036,black);
    g.box(x-.028,x+.026,-.571,.618,0,.065,steel);
    g.box(x-.019,x+.018,.17,.542,.779,.87,wire);
  }
  g.box(-w,w,.554,.636,.104,h-.04,white);
  g.box(-a,a,-.633,-.557,.057,.107,coal);
  g.box(-a,a,-.633,-.557,h-.066,h,coal);
  g.box(-a,-.14,-.628,-.555,h-.205,h-.045,coal);
  g.box(-a,a,.193,.568,.839,.874,wood);
  g.box(-a,a,-.573,.584,.098,.113,glass);
  for(const y of [-.13,.306])g.tube([0,y,h-.094],[0,y,h-.122],.057,wire,ivory,10);
  for(const [lo,hi,col] of [[.107,.475,[.24,.28,.29,.5]],[1.642,h-.066,[.52,.571,.58,.5]]]){
    M.glassy.quad([[-a,-.617,lo],[a,-.617,lo],[a,-.617,hi],[-a,-.617,hi]].map(g.pt),g.world([0,-1,0]),col);
  }
  const n=g.world([0,-1,0]);
  const frost=(x,z,c)=>g.m.vert(...g.pt([x,-.617,z]),n,[c,c+.023,c+.029,50/255]);
  for(const [x,z,c] of [[-a,.475,.298],[a,.475,.301],[a,1.642,.642],
    [a,1.642,.642],[-a,1.642,.625],[-a,.475,.298]])frost(x,z,c);
  g.box(.377,.502,-.639,-.59,.844,1.273,black);
  g.plane(.402,.466,-.641,1.139,1.202,grey);
  g.tube([.439,-.621,1.027],[.439,-.708,1.027],.019,steel,wire,7);
  g.tube([.445,-.708,1.027],[.302,-.708,1.027],.015,wire,steel,7);
  if(it.variant){
    const q=g.at(-.571,0,0,-Math.PI/2);
    printPanel(M,q,"guide",-.198,.197,-.002,1.155,1.755);
  }
}

export const roundFittings={spindles,backs:timberChair,spade:timberChair,booth};
