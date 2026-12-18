// Front and reverse views on the SSC page (s3ent1-2, s3aed1-1-1)
// agree on six transoms. The centre pair runs on the inside track.
// The western pair swings. The approaches and door triggers share
// the same coordinates as the two openings in SouthThreePlan.
import { southPipe } from "./campus3dSouthPipe.js";
import { readingClock } from "./campus3dLibraryFittings.js";
import { textCells } from "./campus3dSignText.js";
import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle } from "./campus3dSouthStorePlan.js";
import { storeColor } from "./campus3dSouthStoreMaterials.js";
import { threeDoor,threeEdges,westRamp,westCondenser } from "./campus3dSouthThreePlan.js";
import { condenserFan } from "./campus3dSouthWorkshopServices.js";

const paint=c=>storeColor(c,126),metal=c=>storeColor(c,125),tile=c=>storeColor(c,124);
const white=paint(0xe2e1db),paper=paint(0xf6f4e9),blue=paint(0x26518b),lamp=paint(0xfffffb);
const green=paint(0x218455),red=paint(0xb92821),rust=paint(0x914528),ink=paint(0x242830);
const rubber=paint(0x474741),sash=metal(0x9c978e),satin=metal(0xc3c0bc),sheet=metal(0x797266);
const liner=tile(0xdac497),board=paint(0xc9c0a3);
const floor=tile(0x9f9082),stone=storeColor(0xc9c6b8,123);
const {mid,pitch,head,top}=threeDoor;
const start=mid-3*pitch,end=mid+3*pitch;
const frame=(m,z)=>objectFrame(m,z,[0,0],storeAngle);
const glass=storeColor(0xb1b199,108);

function label(A,text,x,y,z,h,w,c){
  const g=textCells(text,h,{b:700});
  if(!g?.w)return;
  const m=w/g.w;
  for(const [u,v,a,b] of g.rects)A.plane(x-w*.5+u*m,x-w*.5+(u+a)*m,y,z+v,z+v+b,c);
}

function eastDoor(G,V,add){
  const x=threeDoor.x;
  const A=G.at(x,mid,0,Math.PI/2),B=V.at(x,mid,0,Math.PI/2);
  const w=3*pitch;
  for(let i=-3;i<=3;i++){
    const y=pitch*i;
    const narrow=i!==3 && i!==-3;
    const a=y-(narrow ? .023 : .037),b=y+(narrow ? .023 : .037);
    A.box(a,b,-.035,.033,i?0:head,top,sash);
    A.box(a,a+.008,-.039,-.025,i ? .038 : head,top,satin);
    if(i<3){
      B.plane(y+.02,y+pitch-.023,0,head+.154,top-.039,glass);
      if(i===0||i===-1)continue;
      B.plane(y+.019,y+pitch-.022,0,.084,head,glass);
      A.box(y+.022,y+pitch-.022,-.031,.031,.003,.087,sash);
    }
  }
  A.box(-w,w,-.042,.043,top-.047,top,sash);
  A.box(-w,w,-.042,.127,head,head+.171,sash);
  A.box(-w,w,-.046,-.041,head,head+.015,sheet);
  A.box(-w,w,-.043,-.042,head+.144,head+.149,satin);
  A.box(-.134,.134,-.086,-.042,head+.065,head+.134,satin);
  A.box(-.121,.121,-.087,-.085,head+.078,head+.105,ink);
  A.box(-pitch,pitch,-.17,.213,.002,.017,satin);
  // The door tracks sit behind the fixed lights. The running panels
  // slide just under the header.
  add({kind:"bi",motif:"s3Entrance",a:A.xy(-pitch,0),b:A.xy(pitch,0),
    n:A.world([0,-1,0]).slice(0,2),off:-.079,z0:G.z0+.022,z1:G.z0+head-.003});
  // Exit light on the inner face. Two notices on the right-hand pane.
  A.box(-.186,.186,.057,.171,top-.134,top+.008,rubber);
  A.box(-.167,.168,.17,.173,top-.121,top-.009,green);
  for(let k=0;k<3;k++)A.box(-.12+.09*k,-.077+.09*k,.172,.175,top-.09,top-.028,lamp);
  const p=pitch+.296;
  A.box(p-.186,p+.194,-.009,-.004,1.442,1.876,paper);
  A.box(p-.184,p+.192,-.013,-.009,1.444,1.511,blue);
  A.box(p-.16,p+.16,-.013,-.009,1.827,1.842,red);
  A.tube([p,-.009,1.676],[p,-.014,1.676],.103,red,red,18);
  A.tube([p,-.014,1.676],[p,-.016,1.676],.085,paper,paper,18);
  A.tube([p-.072,-.019,1.756],[p+.076,-.019,1.605],.009,red,red,6);
  A.box(p-.189,p+.531,-.011,-.003,.989,1.278,red);
  const center=p+.17;
  label(A,"建物内禁煙",center,-.016,1.153,.085,.632,white);
  label(A,"NO SMOKING",center,-.016,1.09,.056,.471,white);
  label(A,"IN THIS BUILDING",center,-.016,1.018,.055,.61,white);
  label(A,"構内は全面禁煙です",p,-.015,1.797,.027,.299,red);
  label(A,"禁煙エリア",p,-.015,1.455,.024,.195,paper);
  A.tube([p-.037,-.017,1.642],[p+.034,-.017,1.687],.009,ink,null,5);
  A.tube([p+.007,-.017,1.702],[p+.031,-.017,1.742],.006,ink,null,5);
  A.box(-w-.061,-w,-.196,.101,.002,top,stone);
  A.box(w,w+.053,-.196,.101,.002,top,stone);
  A.box(-w,w,-.19,.102,top-.006,top+.037,stone);
}

// The two openings remain 90 cm wide at the moving doors. Their
// stainless reveals widen towards the lobby face. Avoid covering
// either pick target on the new wall lining.
function liftAlcove(G,clocks){
  const lo=57.155,hi=62.685,t=-180.775,d=-180.901;
  const face=(a,b,h=0)=>G.box(a,b,t-.061,t,h,2.844,liner);
  let last=lo;
  for(const x of [58.402,61.046]){
    const l=x-.568,r=x+.568;
    face(last,l);
    face(l,r,2.138);
    last=r;
    G.box(l-.019,r+.017,t-.049,t+.016,2.107,2.147,satin);
    G.box(l,r,d,t-.027,2.099,2.12,sheet);
    for(const k of [-1,1]){
      const a=x+.568*k,b=x+.454*k;
      G.box(a-.017,a+.017,t-.018,t+.016,.01,2.14,satin);
      G.face([a,t,.005],[b,d,.005],[b,d,2.107],[a,t,2.107],[-k,.84,0],satin);
    }
    G.box(l,r,d+.016,t+.029,.002,.013,sheet);
    G.box(l+.029,r-.029,t+.029,t+1.207,.008,.016,metal(0x3a3835));
    // Diamond weave on both mats, under the moving door sweep.
    for(let j=0;j<11;j++)for(let i=0;i<9;i++){
      const a=x+(i-4)*.116,y=t+j*.104+.092;
      G.face([a-.058,y,.017],[a,y-.051,.017],[a+.058,y,.017],[a,y+.051,.017],
        [0,0,1],(j+i)%2?metal(0x867961):metal(0x1f201f));
    }
  }
  face(last,hi);
  G.box(62.66,62.697,-183.007,t+.005,.004,2.843,liner);
  G.box(57.151,57.187,-182.158,t+.017,.004,2.843,liner);
  G.box(57.074,57.218,-180.84,-179.405,.004,2.843,liner);
  G.box(57.071,57.223,-180.843,-179.399,.009,.102,sheet);
  G.box(54.727,57.078,-182.151,-180.734,.004,.008,floor);
  G.box(54.693,57.105,-182.181,-180.769,2.824,2.847,paint(0xbeb8ac));
  for(const [a,b,z,h] of [[-177.482,-177.397,.004,2.842],[-175.998,-175.572,.004,2.842],
    [-182.168,-177.482,.004,.897],[-182.168,-177.482,2.69,2.842],
    [-177.397,-175.998,2.706,2.842]]){
    G.box(54.689,54.738,a,b,z,h,liner);
  }
  G.box(54.503,54.779,-182.153,-177.474,.882,.917,satin);
  G.box(54.562,54.739,-177.487,-177.442,.888,2.725,satin);
  for(const y of [-177.408,-176.003])G.box(54.532,54.738,y-.025,y+.025,.005,2.718,sash);
  G.box(54.554,54.738,-177.438,-175.985,2.674,2.718,satin);
  const center=59.763;
  readingClock(G.at(center,t+.013,2.23,Math.PI),clocks,.181);
  G.box(59.164,59.611,t,t+.021,.372,.81,metal(0x796347));
  G.box(60.338,60.448,t-.012,t+.019,.995,1.303,sheet);
  G.box(60.343,60.44,t+.019,t+.02,1.206,1.289,blue);
  for(const [s,h,c] of [[59.413,1.694,red],[59.391,1.391,blue],[60.187,1.823,ink]]){
    G.box(s-.164,s+.164,t,t+.006,h-.118,h+.122,paper);
    G.box(s-.139,s+.144,t+.005,t+.008,h+.036,h+.057,c);
    for(let j=0;j<4;j++){
      G.box(s-.108,s+.123,t+.005,t+.008,h-j*.024,h-j*.024+.006,sheet);
    }
  }
}

function directory(G){
  // Two recessed floor guides on the concrete return behind the
  // noticeboard (s3ent1-2). The dark strips are separate inserts.
  const corner=-179.322;
  G.box(65.063,65.092,-181.841,corner,.004,2.843,liner);
  G.box(64.912,65.096,-181.833,corner,.012,2.84,liner);
  G.box(64.916,65.092,corner,corner+.013,.004,2.841,liner);
  G.box(65.091,65.104,-180.978,-179.722,1.001,1.882,ink);
  for(const y of [-180.649,-180.042]){
    G.box(65.103,65.112,y-.282,y+.285,1.023,1.843,paint(0x383838));
    G.box(65.112,65.119,y-.276,y+.279,1.841,1.904,blue);
    for(let j=0;j<7;j++){
      const h=1.042+j*.112;
      G.box(65.111,65.123,y-.266,y+.054,h,h+.103,board);
      G.box(65.123,65.125,y-.233,y+.011,h+.063,h+.071,ink);
      G.box(65.112,65.123,y+.093,y+.221,h+.039,h+.058,satin);
    }
  }
  G.box(65.091,65.131,-181.807,-181.059,.003,2.131,metal(0x817467));
  G.box(65.134,65.15,-181.256,-181.202,.889,1.069,sash);
  G.box(65.129,65.769,-181.821,-180.923,.008,.012,metal(0x3e543e));
  G.box(54.698,62.639,-175.591,-175.566,.007,2.85,liner);
  G.box(54.696,62.651,-175.615,-175.581,.008,.095,sheet);
  G.box(54.689,65.064,-180.797,-175.576,2.837,2.843,paint(0xb9b6ad));
  for(const x of [55.661,58.748,61.71,64.01]){
    const y=x===64.01?-179.56:-178.201;
    G.box(x-.448,x+.448,y-.111,y+.111,2.783,2.832,satin);
    G.box(x-.428,x+.428,y-.086,y+.086,2.769,2.798,lamp);
  }
}

function westDoor(G,V,add){
  const x=threeEdges.west+.05,y=-176.6975;
  const A=G.at(x,y,0,-Math.PI/2),B=V.at(x,y,0,-Math.PI/2);
  for(const p of [-.72,.72])A.box(p-.035,p+.035,-.071,.079,.006,2.713,satin);
  A.box(-.75,.75,-.061,.036,2.044,2.115,satin);
  A.box(-.723,.723,-.061,.036,2.659,2.713,satin);
  A.box(-.69,.692,-.08,.12,.003,.02,satin);
  B.plane(-.696,.696,-.016,2.093,2.673,glass);
  add({kind:"room",motif:"s3West",width:1.377,split:.5,
    a:G.xy(x,y-.6885),b:G.xy(x,y+.6885),n:G.world([-1,0,0]).slice(0,2),
    off:0,z0:G.z0+.019,z1:G.z0+2.043});
  // Painted junction box to the north of the door, handrail on the
  // outer edge and a thin checker plate over the sloping foundation.
  westUtilities(A);
  landingPlate(G);
  const {x:wall,y:t,z,w,d,h}=westCondenser;
  const C=G.at(wall,t,z-.3,-Math.PI/2);
  C.box(-w*.5,w*.5,-d+.021,-.119,.003,h,sash);
  C.box(-w*.5+.003,w*.5-.003,-d+.016,-.113,.013,h+.011,white);
  C.box(.123,.39,-d+.006,-d+.031,.022,h-.008,satin);
  C.plane(.189,.34,-d+.003,h-.088,h-.037,paper);
  C.plane(.216,.293,-d+.002,h-.066,h-.059,blue);
  condenserFan(C.at(-.119,0),h*.514,.222);
  for(const k of [-.301,.272])
    C.box(k-.048,k+.049,-d+.017,-.103,-.085,.012,stone);
  southPipe(C,[[.378,-.219,.17],[.518,-.219,.151],[.53,-.094,.041],[1.026,-.068,.041]],.029,satin,.087,7);
  for(let j=0;j<9;j++)C.box(-.397,-.394,-.435,-.208,.107+j*.035,.12+j*.035,sash);
}

function westUtilities(A){
  const putty=paint(0xc8c6bd),dark=paint(0x44464a);
  const frame=metal(0x848078),old=paint(0xd8d1c2);
  A.box(-1.259,-.869,-.308,-.068,.879,1.592,putty);
  A.box(-1.262,-.866,-.317,-.308,.88,1.595,old);
  A.box(-1.289,-.841,-.341,-.061,1.595,1.618,frame);
  A.box(-1.288,-1.265,-.347,-.189,1.204,1.612,frame);
  A.box(-1.138,-.994,-.328,-.317,1.474,1.585,satin);
  A.tube([-1.059,-.316,1.257],[-1.059,-.341,1.257],.066,sash,putty,13);
  for(const x of [-1.218,-.897])for(const h of [.926,1.207])
    A.tube([x,-.317,h],[x,-.33,h],.012,sheet,dark,6);
  A.box(-1.19,-.804,-.204,-.121,1.706,1.956,paper);
  label(A,"大 岡 山",-.998,-.208,1.863,.062,.312,ink);
  label(A,"南３号館",-.998,-.208,1.738,.073,.317,ink);
  A.box(-1.334,-1.307,-.169,-.05,.07,2.324,sash);
  A.tube([-1.376,-.174,-.491],[-1.376,-.174,2.941],.059,white,null,11);
  A.box(-.955,-.801,-.279,-.11,.621,.806,sheet);
  A.box(-.957,-.788,-.28,-.269,.619,.81,sash);
  A.box(-.95,-.797,-.227,-.137,1.37,1.52,sheet);
  A.box(-.918,-.825,-.23,-.225,1.398,1.493,green);
  A.box(-.882,-.861,-.232,-.23,1.416,1.477,lamp);
  const wire=(q,r=.012,c=ink)=>southPipe(A,q,r,c,.073,7);
  wire([[-1.217,-.211,.902],[-1.217,-.211,.688],[-.936,-.211,.693]],.026,rubber);
  wire([[-1.016,-.128,.88],[-1.017,-.128,.556],[-.873,-.126,.146]],.024,rust);
  wire([[-.806,-.091,-.142],[-.806,-.091,2.728]]);
  wire([[-.744,-.104,2.691],[-.744,-.104,1.292],[-.872,-.104,1.292],[-.872,-.187,1.413]],.014,dark);
  for(const h of [.529,1.001,1.728,2.18])A.box(-.827,-.776,-.128,-.083,h,h+.019,frame);
}

function landingPlate(G){
  const {foot,high,end,edge,outer,inner,rail,base,top,railH}=westRamp;
  const ground=base-top;
  const z=t=>ground*(1-Math.min(1,(t-foot)/(high-foot)));
  const old=storeColor(0x878478,123);
  G.box(53.169,54.516,foot-.021,high+.003,-.695,ground+.005,old);
  G.box(53.162,53.185,foot-.021,high+.016,-.689,ground+.006,stone);
  G.box(edge,54.535,high-.002,end,-.647,.002,old);
  G.box(edge-.003,54.532,high-.005,end+.008,-.027,.007,storeColor(0xc5c2b6,123));
  for(let i=0;i<18;i++){
    const t=foot+(high-foot)*i/18;
    const u=t+(high-foot)/18;
    const c=i%2?metal(0x815e51):metal(0x566678);
    G.face([outer,t,z(t)+.009],[inner,t,z(t)+.009],[inner,u,z(u)+.009],
      [outer,u,z(u)+.009],[0,-.162,.987],c);
    G.face([outer,u,z(u)+.009],[outer,t,z(t)+.009],[outer,t,z(t)-.004],[outer,u,z(u)-.004],[-1,0,0],rubber);
  }
  for(const t of [foot+.925,foot+1.804,high-.089]){
    const h=z(t)-.009;
    G.box(outer+.034,inner-.047,t-.026,t+.022,h-.031,h,sheet);
    for(const x of [outer+.038,inner-.097])
      G.box(x,x+.048,t-.029,t+.027,-.487,h-.024,metal(0x674339));
  }
  G.box(53.131,53.29,high-.321,high-.092,-.559,-.324,stone);
  // The outer rail has a horizontal return at the door. There is
  // no second inclined rail against the window.
  const pipe=[[rail,foot,ground-.027],[rail,foot,ground+railH],[rail,high,railH],
    [rail,end,railH],[rail,end+.105,.838],[rail,end+.105,0]];
  southPipe(G,pipe,.024,satin,.052,10);
  for(const t of [foot+.94,foot+1.799,high,high+.91,end-.344]){
    const lo=t<high?-.486:.008;
    G.tube([rail,t,lo],[rail,t,z(t)+railH],.019,satin,satin,9);
    G.box(rail-.025,rail+.025,t-.024,t+.029,lo-.034,lo+.033,sheet);
  }
}


export function threeDoors(m,glassy,z,addDoor){
  const G=frame(m,z+.3),V=frame(glassy,z+.3);
  eastDoor(G,V,addDoor);
  westDoor(G,V,addDoor);
}

function notice(G){
  const back=-181.821;
  G.box(65.653,69.865,back,back+.103,.801,2.147,board);
  G.box(65.637,69.886,back+.101,back+.121,2.073,2.216,paper);
  for(const h of [.767,2.207])G.box(65.64,69.888,back+.093,back+.127,h,h+.03,sheet);
  const colors=[white,paper,paint(0xe4d6be),paper,paint(0xe0b8b0),paint(0xe2efd8)];
  let v=0;
  for(const [x,z,w,h] of [[69.512,1.495,.454,.638],[69.08,1.563,.288,.409],
    [68.79,1.758,.216,.294],[68.651,1.232,.378,.544],[68.137,1.716,.253,.283],
    [67.737,1.485,.462,.599],[67.256,1.641,.309,.348],[66.788,1.72,.284,.287],
    [66.078,1.554,.32,.476],[66.122,1.016,.3,.213]]){
    G.box(x-w*.5,x+w*.5,back+.103,back+.116,z-h*.5,z+h*.5,colors[v%colors.length]);
    G.box(x-w*.446,x+w*.412,back+.116,back+.12,z+h*.284,z+h*.403,[blue,red,green,sheet][v%4]);
    for(let i=0;i<5;i++){
      const t=x+w*(.237+.15*Math.sin(i+v));
      G.box(x-w*.423,t,back+.117,back+.12,z+h*(.141-i*.11),z+h*(.17-i*.11),sheet);
    }
    if(v%2===0)G.box(x-w*.409,x-w*.16,back+.117,back+.122,z-h*.341,z+h*.111,colors[(v+3)%6]);
    v++;
  }
  // Wall box, label to its right and a small push switch.
  G.box(70.228,70.637,-181.838,-181.651,1.014,1.435,white);
  G.box(70.266,70.604,-181.656,-181.646,1.052,1.403,satin);
  G.box(70.279,70.567,-181.649,-181.644,1.068,1.39,paper);
  G.box(70.355,70.517,-181.645,-181.639,1.154,1.312,ink);
  G.box(70.365,70.504,-181.639,-181.637,1.169,1.26,red);
  G.box(70.435,70.476,-181.637,-181.636,1.184,1.245,paper);
  G.box(70.174,70.207,-181.831,-181.809,.113,2.814,satin);
  G.box(70.135,70.218,-181.822,-181.762,1.091,1.236,sheet);
  G.box(70.045,70.183,-181.816,-181.811,1.394,1.624,white);
  G.box(70.786,70.804,-181.824,-181.574,1.189,1.38,paper);
  G.box(70.782,70.787,-181.799,-181.601,1.274,1.326,red);
}

function ceiling(G){
  G.box(65.051,71.292,-181.824,-175.58,2.841,2.848,paint(0xbfbcb4));
  for(const x of [66.785,69.62]){
    for(const y of [mid-2.112,mid+2.112]){
      G.box(x-.626,x+.63,y-.115,y+.115,2.702,2.809,white);
      G.box(x-.597,x+.601,y-.106,y+.106,2.691,2.707,sheet);
      for(const d of [-.052,.052])G.tube([x-.561,y+d,2.682],[x+.563,y+d,2.682],.019,lamp,null,7);
    }
    G.box(x-.198,x+.199,mid-.232,mid+.233,2.742,2.836,white);
    G.box(x-.182,x+.178,mid-.206,mid+.206,2.738,2.757,sheet);
    G.box(x-.153,x+.163,mid-.16,mid+.167,2.727,2.741,lamp);
    for(const y of [mid+1.893,mid-2.537]){
      G.box(x+.079,x+.484,y-.209,y+.209,2.812,2.844,sheet);
      for(let i=0;i<10;i++){
        const t=y-.184+i*.038;
        G.box(x+.092,x+.474,t,t+.017,2.8,2.812,satin);
      }
    }
  }
}

export function threeLobby(m,z,clocks){
  const G=frame(m,z);
  // Entrance walls are lined up with the 1F interior partitions.
  // The gridded inserts cover only the entrance, clear of the stairs.
  G.box(65.05,71.269,-181.83,-181.82,.007,2.841,liner);
  G.box(65.051,71.269,-175.583,-175.574,.007,2.841,liner);
  G.box(70.807,71.259,-181.838,start+.023,.012,2.844,liner);
  G.box(70.807,71.259,end-.024,-175.584,.012,2.844,liner);
  G.box(65.025,71.297,-181.842,-175.562,.004,.008,floor);
  G.box(54.715,65.025,-180.734,-175.6,.004,.008,floor);
  G.box(69.571,71.258,mid-3.016,mid+3.017,.008,.013,metal(0x706d60));
  G.box(69.597,71.25,mid-2.972,mid+2.972,.013,.014,tile(0x8b816b));
  liftAlcove(G,clocks);
  directory(G);
  notice(G);
  ceiling(G);
  for(const [a,b] of [[65.082,65.109],[70.769,70.828]]){
    G.box(a,b,-181.824,-181.687,.006,2.83,liner);
    G.box(a,b,-175.69,-175.581,.006,2.83,liner);
  }
}
