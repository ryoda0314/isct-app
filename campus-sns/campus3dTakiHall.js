// Furniture and screens at the foot of the open stair. See IMG_0723
// 277.8 by day and IMG_1462 159.57 and 164.01 after dark. The displays
// are drawn in their own frames, including the nine-panel seam.
import { paint, ALLOY, FELT, LCD, BULB } from "./campus3dTakiSpace.js";
import { itemFrame, black, white, steel, rubber } from "./campus3dTakiJoinery.js";
import { printPanel } from "./campus3dTakiPrints.js";
import { lettering } from "./campus3dTakiLetters.js";
import { wheel } from "./campus3dTakiLanding.js";
import { islandFittings } from "./campus3dTakiIsland.js";
import { wasteFittings } from "./campus3dTakiWaste.js";
import { drinkFittings } from "./campus3dTakiDrinks.js";
import { refillFittings } from "./campus3dTakiRefill.js";
import { ovenFittings } from "./campus3dTakiOvens.js";
import { seminarFittings } from "./campus3dTakiSeminar.js";
import { teachingFittings } from "./campus3dTakiTeaching.js";
import { benchFitting, benchFittings } from "./campus3dTakiBench.js";
import { eventFittings } from "./campus3dTakiEvent.js";
import { storageFittings } from "./campus3dTakiStorage.js";
import { terminalFittings } from "./campus3dTakiTerminals.js";
import { gardenerFittings } from "./campus3dTakiGardener.js";
import { passageFitting, passageFittings } from "./campus3dTakiLoose.js";
import { pianoFittings } from "./campus3dTakiPiano.js";
import { pianoWallFittings } from "./campus3dTakiPianoWall.js";
import { displayFittings } from "./campus3dTakiMonitors.js";
import { guideFittings } from "./campus3dTakiEventGuide.js";

const shell=paint(0xf1f0ed),paper=paint(0xf6f5ed),alum=paint(0xb1afa9,ALLOY);
const gun=paint(0x575652,ALLOY),glow=paint(0xf9ffff,BULB);
const ink=paint(0x161622,LCD),day=paint(0xf4f5fc,LCD),navy=paint(0x161443,LCD);

// Small brass-backed information stands. The upper panel tilts down
// towards the visitor. Its clamp and two socket screws show at the back.
function tilt(g,h){
  g.turn(0,0,[[.002,.103],[.009,.107,rubber],[.015,.104,alum],[.022,.061,alum],[.026,.045,steel]],16,steel);
  g.tube([0,0,.024],[0,0,h-.074],.0085,steel,alum);
  g.tube([0,.009,h-.073],[0,-.024,h-.078],.021,gun,steel,10);
  const a=[-.143,-.102,h-.158],b=[.143,-.102,h-.158];
  const c=[.143,.037,h],d=[-.143,.037,h];
  g.face(a,b,c,d,[0,-.751,.661],paper);
  for(const [i,j] of [[a,b],[b,c],[c,d],[d,a]])g.tube(i,j,.004,alum);
  for(let k=0;k<4;k++){
    const y=-.04+.013*k,z=h-.084+.0148*k;
    g.face([-.102,y,z],[.066+.013*k,y,z],[.066+.013*k,y+.002,z+.0023],[-.102,y+.002,z+.0023],[0,-.751,.661],steel);
  }
}

function planSign(g,h,it,M){
  const y=z=>-.23+.154*z;
  for(const x of [-.27,.27]){
    for(const s of [-1,1]){
      g.tube([x,s*.222,.009],[x,0,h-.017],.011,white,shell,6);
      g.box(x-.013,x+.013,.222*s-.017,.222*s+.017,0,.013,rubber);
    }
    g.box(x-.006,x+.006,-.174,.174,.318,.331,steel);
  }
  const base=.168;
  g.face([-.27,y(base),base],[.27,y(base),base],[.27,y(h),h],[-.27,y(h),h],[0,-.988,.152],shell);
  for(const z of [.118,base,h-.018])g.tube([-.273,y(z),z],[.273,y(z),z],.01,alum,alum);
  printPanel(M,g,"wellPlan",-.25,.25,y(h-.263)-.004,h-.263,h-.059,.204*.154);
  for(let i=0;i<4;i++){
    const z=h-.306-.023*i;
    g.face([-.222,y(z)-.002,z],[.13-.07*i,y(z)-.002,z],
      [.13-.07*i,y(z)-.001,z+.004],[-.222,y(z)-.001,z+.004],[0,-.988,.152],alum);
  }
  printPanel(M,g,"wellCard",-.189,.189,y(h-.695)-.004,h-.695,h-.473,.222*.154);
  for(const z of [h-.442,h-.772])for(const x of [-.114,.114])
    g.tube([x,y(z),z],[x,y(z)-.01,z+.002],.007,steel,shell);
}

function videoWall(g,h){
  g.box(-2.602,2.602,-.092,.094,.002,h,shell);
  g.box(-2.597,2.597,-.103,-.091,.009,h-.009,black);
  g.plane(-2.588,2.588,-.105,.021,h-.021,ink);
  g.plane(-1.915,1.915,-.108,.023,h-.023,day);
  const title=g.at(-.886,-.111,1.261);
  lettering(title.at(1.106,0),"SCIENCE TOKYO",2.202,.193,ink,.025);
  lettering(title.at(.353,0,.241),"INSTITUTE OF",.694,.059,ink,.006);
  // The curled mark beside the name is a band of ruled segments.
  for(const path of [
    [[-.494,.176],[-.503,.276],[-.467,.326],[-.342,.367],[-.192,.407]],
    [[-.474,.266],[-.376,.212],[-.243,.164],[-.192,.117],[-.207,.061]],
    [[-.211,.12],[-.273,.082],[-.373,.044],[-.487,.003]]
  ]){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[a,b]=path[i];
      title.face([x,0,z-.039],[a,0,b-.039],[a,0,b+.039],[x,0,z+.039],[0,-1,0],navy);
    }
  }
  for(let i=1;i<3;i++){
    const x=(i-1.5)*1.726,z=h*i/3;
    g.plane(x-.003,x+.003,-.113,.018,h-.018,paint(0x76777a,LCD));
    g.plane(-2.58,2.58,-.113,z-.003,z+.003,paint(0x76777a,LCD));
  }
}

function videoGuide(g,h,it,M){
  for(const x of [-.194,.194])for(const y of [-.159,.159])wheel(g,x,y);
  g.box(-.243,.243,-.19,.19,.077,.111,black);
  g.box(-.171,.171,-.081,.091,.109,h-.026,black);
  g.box(-.258,.258,-.146,-.08,.136,h,black);
  g.plane(-.245,.245,-.148,.157,h-.017,glow);
  printPanel(M,g,"directory",-.224,.224,-.149,.299,h-.067);
  g.tube([0,-.144,.204],[0,-.152,.204],.008,steel,glow);
}
function exitPanel(g,h,it,M){
  g.box(-.114,.114,-.036,.033,0,h,gun);
  g.plane(-.109,.109,-.039,.003,h-.003,glow);
  printPanel(M,g,"exit",-.1,.1,-.04,.007,h-.007);
}
function mat(g,h){
  g.box(-.903,.903,-.405,.405,0,h-.002,rubber);
  g.box(-.893,.893,-.397,.397,h-.003,h,paint(0x343337,FELT));
}

const fittings={...pianoFittings,...pianoWallFittings,...displayFittings,...guideFittings,
  ...passageFittings,...gardenerFittings,...terminalFittings,...storageFittings,...eventFittings,
  ...benchFittings,...teachingFittings,...seminarFittings,
  ...drinkFittings,...wasteFittings,...islandFittings,...ovenFittings,...refillFittings,
  wellTilt:tilt,wellExit:exitPanel,wellPlan:planSign,wellMat:mat,videoWall,videoGuide};
export function eventFitting(M,it,r,z0,z1){
  if(it.style==="wellPipe" || benchFitting(M,it,r,z0,z1) || passageFitting(M,it,r,z0,z1))return true;
  if(!it.style || r.length!==4 || !Object.hasOwn(fittings,it.style))return false;
  fittings[it.style](itemFrame(M,r,z0),z1-z0,it,M);
  return true;
}
