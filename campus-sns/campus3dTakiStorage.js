// Event hall. The chairs stored against the sloping side of the stairs
// have their writing tablets down. No stood-up chair is a sit target.
// IMG_1462 94.80–108.03. Printing is generated in TakiHallArt.
import { paint, ALLOY, BOARD } from "./campus3dTakiSpace.js";
import { white, steel, black, rubber, rounded, runTube } from "./campus3dTakiJoinery.js";
import { printPanel, printFace, printTop } from "./campus3dTakiPrints.js";
import { wheel } from "./campus3dTakiLanding.js";
import { rollingChair } from "./campus3dTakiEvent.js";
import { foldPitch } from "./campus3dTakiStoragePlan.js";

const shell=paint(0xf2f0eb),light=paint(0xf7f7f4),shadow=paint(0x999894);
const frame=paint(0xdadad7,ALLOY),bright=paint(0xb6b5b3,ALLOY),dark=paint(0x545452,ALLOY);
const trim=paint(0xb9b9b6),blue=paint(0x283979),slip=paint(0xf3f1e7);
const tape=paint(0xc1cf85),green=paint(0x518445),ply=paint(0xe4d1ac,BOARD);

function hallNest(g,h,it){
  const n=it.stack-1;
  for(let i=n;i>=0;i--){
    const shade=it.tone==="blue"?0x374785:0x7d929e;
    rollingChair(g.at(0,(i-n*.5)*foldPitch),shade,true,false);
  }
}

function partitionPocket(g,h,it,M){
  const near=it.near,w=near?1.48:3.576,x=w/2,d=near?.261:.266;
  g.box(-x,x,-d,d,0,h,shell);
  const sign=near?1:-1;
  const start=near?-x:-x+.026;
  g.box(start,x,-d-.006,-d,.003,.026,white);
  g.box(-x,x,-d-.002,-d,.811,.814,trim);
  g.box(-x,x,-d-.002,-d,2.118,2.121,trim);
  const p=g.at(sign*x,-d);
  p.box(-.013,.013,-.013,.01,0,h,white);
  p.box(-.004,.004,-.014,-.011,.01,h,shadow);
  if(near){
    g.box(-.002,.002,-d-.002,-d,.003,h,trim);
    // Beam spanning the folded chairs. The lower rebate carries
    // the track. Its thin white lip projects past both jambs.
    p.box(-.014,7.68,.033,.547,2.505,3.198,white);
    p.box(-.018,7.679,.012,.034,2.522,3.2,shell);
    p.box(-.018,7.679,.039,.118,2.477,2.52,bright);
    p.box(-.018,7.679,.068,.085,2.473,2.481,black);
    // Pale-green tape outlines two separate parking strips.
    for(const [l,r] of [[.163,3.476],[6.188,7.557]]){
      for(const y of [.329,1.238])p.box(l,r,y,y+.043,.0015,.003,tape);
      for(const x of [l,r-.043])p.box(x,x+.043,.372,1.238,.0015,.003,tape);
    }
    return;
  }
  // Two staggered rows of student notices. Each is pinned at the top.
  // Some curl away from the wall, casting a shadow down the board.
  printPanel(M,p,"studentBoard",.234,.714,-.005,1.902,2.003);
  const posters=[
    [.19,1.428,.211,.316,"postersJa"],[.426,1.428,.211,.316,"postersEn"],
    [.331,1.08,.128,.138,"terminalSlip"],[.467,1.08,.122,.138,"terminalStand"],
    [1.067,1.444,.162,.229,"career2",.109],[1.249,1.444,.162,.229,"career5",.106],
    [1.006,1.147,.178,.246,"stairNotice",.065],[1.215,1.144,.179,.238,"career9",.043],
    [1.43,1.241,.174,.128,"terminalCard",.075],[1.661,1.451,.142,.219,"forms"],
    [1.875,1.199,.23,.252,"call",.014],[1.957,1.502,.213,.316,"flyer",.046],
    [2.214,1.476,.202,.292,"frontend",.022],[2.444,1.478,.192,.286,"abroad"],
    [2.257,1.154,.247,.211,"terminalSlip",.107],[2.52,1.146,.252,.214,"terminalCard",.019],
    [2.913,1.055,.205,.25,"workshopSlip"],[3.134,1.055,.18,.25,"listing"],
    [3.267,1.354,.236,.419,"workshopNotice",.017]
  ];
  for(const [x,z,w,d,name,off=.002] of posters){
    const t=Math.sqrt(Math.max(0,d*d-off*off));
    printPanel(M,p,name,x,x+w,-.007-off,z,z+t,off);
    p.box(x+w*.5-.008,x+w*.5+.008,-.012,-.004,z+t-.019,z+t-.008,bright);
  }
}
function pocketReturn(g,h){
  g.box(-1.4145,1.4145,-.366,.365,0,h,white);
  g.box(-1.708,-1.414,.208,.358,0,2.638,white);
  g.box(-1.704,-1.409,-.346,.208,2.073,2.643,white);
}

function hallCubbies(g,h,it,M){
  // Narrow steel rods lift the three tiers off the low foot shelf.
  for(let i=0;i<=3;i++){
    const x=(i-1.5)*.398;
    g.box(x-.008,x+.008,-.149,.142,.274,h,dark);
    for(const y of [-.133,.123]){
      g.tube([x,y,.013],[x,y,.277],.008,bright,null,6);
      g.box(x-.022,x+.022,y-.013,y+.013,0,.013,black);
    }
    g.box(x-.039,x+.039,-.153,-.149,1.157,1.201,trim);
    g.box(x-.021,x+.018,-.154,-.152,1.173,1.182,black);
  }
  for(const z of [.045,.275,.581,.887,1.196]){
    g.box(-.605,.605,-.149,.148,z,z+.017,dark);
    g.box(-.6,.6,-.15,-.146,z+.012,z+.018,steel);
  }
  for(let i=0;i<4;i++){
    const x=.08+i*.022;
    g.box(x,x+.02,-.096,.122,.904,1.16,i%2?blue:white);
  }
  const r=g.at(.056,-.126,0,-.13);
  printFace(M,r,"career6",[[-.156,0,.906],[.012,0,.906],[.068,0,1.142],[-.1,0,1.142]],[0,-1,0]);
  // Notices mounted flat against the plaster below the stair mesh.
  for(const [k,x,z,w,d] of [
    ["stairRules",-1.573,1.133,.389,.272],["stairHow",-1.158,1.133,.389,.271],
    ["stairRules",-.673,1.273,.364,.247],["stairRules",-.266,1.273,.346,.247],
    ["stairNotice",.143,1.245,.199,.286]
  ])printPanel(M,g,k,x,x+w,.158,z,z+d);
}
function hallNotice(g,h,it,M){
  for(const s of [-1,1]){
    const x=s*.314;
    g.box(x-.012,x+.012,-.014,.014,.056,h,light);
    g.box(x-.014,x+.014,-.244,.243,.05,.082,white);
    for(const t of [-1,1])wheel(g,x,.225*t,t+s*.7);
  }
  g.box(-.305,.305,-.01,.01,.625,h,light);
  g.box(-.304,.304,-.018,.017,.56,.61,white);
  g.box(-.302,.302,-.011,.011,.209,.231,white);
  g.box(-.3,.3,-.079,.012,.531,.546,frame);
  g.tube([-.201,-.042,.556],[-.051,-.042,.556],.011,black,blue,6);
  printPanel(M,g,"stairNotice",-.153,.128,-.014,1.051,1.452);
  printPanel(M,g,"eventBox",-.272,-.118,-.017,1.301,1.566);
  printPanel(M,g,"terminalSlip",-.133,.127,-.014,.769,.926);
  for(let j=0;j<5;j++)g.box(-.19+.09*j,-.178+.09*j,-.018,-.011,.97,.981,j%2?blue:bright);
}
function hallPoster(g,h,it,M){
  g.box(-.178,.178,-.153,.155,.017,.052,black);
  g.box(-.198,.198,-.021,.021,.274,h,rubber);
  g.box(-.179,.179,-.025,.024,.296,h-.017,light);
  for(const x of [-.19,.19]){
    g.box(x-.008,x+.008,-.021,.021,.053,.38,black);
    for(const t of [-1,1])g.box(x-.02,x+.02,.121*t-.024,.121*t+.024,0,.024,black);
  }
  printPanel(M,g,"eventBox",-.155,.159,-.029,.654,1.099);
}
function hallBox(g,h,it,M){
  g.box(-.154,.154,-.217,.217,0,.033,steel);
  g.box(-.14,.14,-.207,.196,.027,.618,white);
  g.box(-.144,.144,-.189,.177,.61,.678,trim);
  g.box(-.067,.067,-.204,-.19,.585,.641,black);
  g.box(-.054,.054,-.206,-.202,.596,.621,bright);
  rounded(g,.285,.326,.028,.678,.068,shell,trim,3);
  rounded(g,.23,.262,.06,.745,.051,green,green,3);
  g.box(-.096,.096,-.076,.059,.795,.798,rubber);
  g.box(-.074,.074,-.138,-.11,.792,.799,tape);
  g.face([-.158,-.021,.758],[.158,-.021,.758],[.158,.194,h],[-.158,.194,h],[0,-.814,.581],blue);
  printPanel(M,g,"eventBox",-.149,.149,-.021,.768,h-.014,.2);
  g.plane(-.135,.135,-.209,.074,.11,blue);
  const side=g.at(-.141,0,0,-Math.PI/2);
  side.face([-.179,0,.19],[.186,0,.19],[.006,0,.522],[-.003,0,.522],[0,-1,0],blue);
  side.plane(-.186,.184,0,.069,.106,blue);
  side.plane(-.081,.086,-.002,.257,.278,white);
}

function flyerTable(g,h,it,M){
  rounded(g,1.461,.444,.017,h-.02,.02,ply,paint(0xbea47a,BOARD),2);
  for(const s of [-1,1]){
    const x=s*.644;
    g.box(x-.012,x+.012,-.187,.197,.643,.689,frame);
    g.box(x-.014,x+.014,.014,.122,.564,.682,white);
    runTube(g,[[x,.181,.042],[x,.082,.364],[x,.021,.578],[x,-.008,.648]],.02,white);
    runTube(g,[[x,-.174,.051],[x,-.17,.119],[x,-.112,.236],[x,.144,.433]],.014,white);
    g.tube([x-.023,.106,.406],[x+.023,.106,.406],.013,steel,black,6);
    for(const j of [-.167,.173])wheel(g,x,j,s*16*j);
  }
  for(const y of [-.189,-.114])g.tube([-.634,y,.626],[.633,y,.626],.008,bright,null,6);
  g.box(-.643,.64,-.022,.012,.621,.661,steel);
  const paper=(x,y,w,d,name,depth,r)=>{
    const p=g.at(x,y,0,r);
    p.box(-w/2,w/2,-d/2,d/2,h,h+depth,slip);
    printTop(M,p,name,-w/2,w/2,-d/2,d/2,h+depth+.0014);
  };
  if(!it.position){
    for(let i=0;i<5;i++)paper(-.523+i*.24,-.005+.017*(i%3),.202,.282,
      ["postersJa","postersEn","listing","study","access"][i],[.006,.008,.012,.004,.007][i],.028-.022*i);
    return;
  }
  paper(-.542,.044,.214,.268,"call",.011,-.025);
  paper(-.305,.025,.211,.284,"flyer",.031,.056);
  paper(-.018,.01,.207,.278,"career3",.012,-.041);
  // Low open cardboard dispenser with several folded leaflets.
  const p=g.at(.361,-.003,h,-.046);
  p.box(-.197,.197,-.142,.143,.001,.018,ply);
  p.box(-.193,.193,.132,.147,.018,.197,ply);
  p.box(-.193,.193,-.144,-.134,.018,.099,ply);
  for(const x of [-.19,.185])p.box(x-.006,x+.006,-.144,.143,.018,.101,ply);
  printPanel(M,p,"terminalSlip",-.168,.13,.13,.046,.187);
  printPanel(M,p,"terminalCard",-.122,.094,-.147,.022,.089);
  for(let i=0;i<3;i++){
    const x=-.179+i*.119;
    p.box(x,x+.106,-.101,.104,.019,.037+i*.006,slip);
    printTop(M,p,"career"+(8+i),x,x+.106,-.101,.104,.038+i*.006);
  }
}
export const storageFittings={hallNest,partitionPocket,pocketReturn,hallCubbies,hallNotice,hallPoster,hallBox,flyerTable};
