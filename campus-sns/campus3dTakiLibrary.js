// Finishes in the publicly accessible study rooms on B1.
import { ALLOY, BULB, CEMENT, paint, plazaSpace } from "./campus3dTakiSpace.js";
import { itemFrame, white, steel, rubber, runTube } from "./campus3dTakiJoinery.js";
import { galleryAngle, galleryBase } from "./campus3dTakiLibraryPlan.js";
import { readingFittings } from "./campus3dTakiReading.js";
import { bookFittings } from "./campus3dTakiBooks.js";
import { walnutFittings } from "./campus3dTakiWalnut.js";
import { alcove } from "./campus3dTakiAlcove.js";
import { workFittings } from "./campus3dTakiWork.js";
import { studyNotices, passageTrim } from "./campus3dTakiNotices.js";
import { meetingFittings } from "./campus3dTakiMeeting.js";
import { passageFittings, staffPassage } from "./campus3dTakiPassage.js";
import { mobileBoard } from "./campus3dTakiBoard.js";
import { courtLeg } from "./campus3dTakiStairs.js";
import { cloudFittings, cloudSeat } from "./campus3dTakiCloud.js";
import { worldFittings, globalWall } from "./campus3dTakiWorld.js";
import { helpFittings, globalNotices } from "./campus3dTakiHelp.js";
import { rearFittings, rearWall } from "./campus3dTakiLoungeRear.js";
import { loungeApproach } from "./campus3dTakiLoungeEnd.js";
import { northEntrance } from "./campus3dTakiVestibule.js";
import { stairLabels, landingFittings } from "./campus3dTakiLanding.js";
import { supportFittings, studyFloor } from "./campus3dTakiSupport.js";
import { windowFittings } from "./campus3dTakiCounter.js";
import { interviewFittings } from "./campus3dTakiInterview.js";
import { exchangeFittings, exchangeWall } from "./campus3dTakiExchange.js";
import { highLining, libraryPortal, bluePier } from "./campus3dTakiPortal.js";
import { roundFittings, roundFurniture } from "./campus3dTakiRound.js";

const wall=paint(0xeeeae3),frame=paint(0xf2f1ed),grey=paint(0xbcbab6),shadow=paint(0x625f5a);
const light=paint(0xfffef3,BULB),wire=paint(0x6b6b67,ALLOY),concrete=paint(0xa39e95,CEMENT);
const red=paint(0x982e23),dark=paint(0x3c3b36);

function pier(g,h,it,M){
  const middle=it.style==="servicePier";
  const x=middle?.899:1.043,y=middle?.595:.5585;
  g.box(-x,x,-y,y,0,h,wall);
  g.box(-x-.004,x+.004,-y-.004,y+.004,.003,.052,grey);
  const p=g.at((middle?1:-1)*(x-.024),-y,0);
  p.box(-.05,.05,-.034,-.001,0,h,white);
  p.box(-.012,.012,-.037,-.034,0,h,shadow);
  if(!middle)exchangeWall(g,M);
  if(middle){
    for(let i=0;i<3;i++){
      const x=.265+i*.091;
      g.plane(x,x+.082,-y-.003,.916,1.058,frame);
      g.plane(x+.013,x+.068,-y-.004,1.014,1.044,dark);
      g.tube([x+.041,-y-.005,.963],[x+.041,-y-.009,.963],.018,grey,red,10);
    }
    runTube(g,[[.368,-y-.015,.094],[.381,-y-.059,.04],[.34,-y-.133,.007],
      [.293,-y-.219,.006],[.363,-y-.247,.005],[.483,-y-.211,.006]],.003,grey,5);
  }
}

const drawers={servicePier:pier,eventPier:pier,bluePier,courtLeg,...cloudFittings,...worldFittings,...helpFittings,
  ...rearFittings,...readingFittings,...roundFittings,
  ...bookFittings,...walnutFittings,...exchangeFittings,...workFittings,...interviewFittings,
  ...supportFittings,...windowFittings,...meetingFittings,...passageFittings,...landingFittings};
export function libraryFitting(M,it,r,z0,z1){
  if((it.style==="cloudArc" || it.style==="cloudDisc") && cloudSeat(M,it,z0))return true;
  if(it.kind==="wboard" && mobileBoard(M,it,r,z0,z1))return true;
  if(it.style==="readingStack" || it.style==="readingPad"){
    alcove(M,it,z0);
    return true;
  }
  if(it.style==="crossTable" || it.style==="standingCross"){
    roundFurniture(M,it,z0);
    return true;
  }
  if(!it.style || r.length!==4 || !Object.hasOwn(drawers,it.style))return false;
  drawers[it.style](itemFrame(M,r,z0),z1-z0,it,M);
  return true;
}

export function libraryDetails(M,z,clocks,cut){
  const base=plazaSpace(M.m,z);
  globalWall(M,base,clocks);
  globalNotices(M,base);
  rearWall(M,base);
  loungeApproach(M,base);
  northEntrance(M,base,cut);
  libraryPortal(M,base);
  studyNotices(M,base);
  studyFloor(base);
  stairLabels(M,base);
  passageTrim(M,base);
  staffPassage(base);
  const g=plazaSpace(M.m,z,[0,galleryBase],galleryAngle);
  for(const [a,b] of [[.15,6.64],[8.443,15.872]]){
    // Two offset rails, visible through the row below the white desk.
    g.box(a,b,-.041,.022,0,.059,grey);
    g.box(a,b,-.027,-.014,.766,.779,white);
  }
}

// 0723 at 4:15 and 7:02. The drop to the light court is covered over
// the desks. A pair of retractable partition tracks follows its edge.
function motor(g,x,y,z){
  const p=g.at(x,y,z);
  p.box(-.146,.12,-.094,.096,-.068,.068,steel);
  p.tube([-.268,0,0],[-.115,0,0],.069,wire,grey,8);
  p.box(-.113,.063,-.109,-.093,-.051,.058,shadow);
  p.box(-.07,.039,-.119,-.109,-.033,.032,dark);
  runTube(p,[[-.014,-.077,0],[.042,-.14,-.037],[.108,-.152,-.073],[.18,-.147,-.038],
    [.276,-.132,-.031],[.359,-.087,.005],[.365,-.018,.089]],.011,rubber,5);
}

export function libraryCeiling(base){
  highLining(base);
  const g=base.at(0,galleryBase,0,galleryAngle);
  for(const [a,b] of [[.06,6.66],[8.413,16.061]]){
    const e=a===.06?0:1;
    g.box(a,b,-1.092,-.799,3.008,3.456,frame);
    const lo=a+.04,hi=b-.09;
    for(const y of [-1.104,-1.174]){
      g.box(a,b,y-.032,y+.032,3.049,3.116,grey);
      g.box(a,b,y-.013,y+.013,3.046,3.052,dark);
      g.box(a,b,y-.026,y+.026,3.114,3.191,frame);
    }
    g.box(a,b,-1.11,-1.09,3.231,3.414,white);
    for(let x=lo+.056;x<hi-.02;x+=1.49){
      g.box(x,x+.047,-1.188,-1.105,3.178,3.399,grey);
    }
    motor(g,e?a-.03:a+.12,-1.187,3.298);
    g.box(a,b,-1.081,1.38,3.399,3.561,concrete);
    g.box(a,b,-1.087,-.721,3.442,4.127,frame);
    for(const y of [-.536,.086,.655]){
      g.box(a,b,y-.007,y+.007,3.393,3.406,wire);
    }
    for(let x=lo+.815;x<b;x+=1.824){
      g.box(x-.009,x+.009,-1.055,.691,3.386,3.401,grey);
      g.tube([x,-.36,3.412],[x,-.36,3.364],.109,white,light,12);
      g.tube([x-.35,-.211,3.419],[x-.35,-.211,3.222],.009,steel,null,5);
    }
    g.tube([a,-.209,3.227],[b,-.209,3.227],.033,steel,grey,8);
    g.box(a,b,-.671,-.632,3.284,3.319,shadow);
    for(let j=0;j<3;j++){
      const x=lo+(j+.48)*(hi-lo)/3;
      g.tube([x,-.644,3.322],[x,-.644,3.153],.024,steel,null,6);
      g.tube([x,-.641,3.198],[x,-.594,3.08],.057,milkSpot,light,9);
    }
  }
  g.box(6.647,8.443,-1.116,.72,3.414,3.643,concrete);
  // The stair-side soffit ends clear of the skirting above the first step.
  base.box(6.806,7.194,27.18,31.336,3.149,3.719,frame);
  base.box(6.91,6.975,27.299,31.158,3.122,3.162,grey);
  base.box(6.929,6.951,27.299,31.158,3.118,3.132,shadow);
}
const milkSpot=paint(0xe1e0dc);
