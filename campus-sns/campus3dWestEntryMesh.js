// West 1, the sports centre and the common freestanding direction boards.
// In both survey frames, +x points north, -y is outward.
import { objectFrame } from "./campus3dJoinery.js";
import { toXY } from "./campusCoordinates.js";
import { one,gym } from "./campus3dWestEntryPlan.js";
import { crossingPiece } from "./campus3dWestBridgeMesh.js";
import { fieldPiece } from "./campus3dWestFieldMesh.js";
import { passagePiece } from "./campus3dWestPassageMesh.js";
import { clubPiece } from "./campus3dCircle2SouthMesh.js";
import { inscription } from "./campus3dWestEight.js";
import { WEST_GLASS } from "./campus3dWestGlazing.js";

const darkMetal=[.34,.32,.31,1],soot=[.15,.155,.161,1], iron=[.176,.174,.154,1], brass=[.53,.394,.215,1];
const chalk=[.906,.902,.836,1], sheet=[.538,.553,.559,1], bronze=[.313,.246,.155,1];
const brushed=[.706,.706,.687,220/255], warm=[.969,.845,.57,225/255], milk=[.97,.961,.888,225/255];
const arrow=[.942,.936,.915,.5];
const frame=(m,g,sys)=>objectFrame(m,g,sys.origin,sys.angle);

function nameboard(m,f,g0){
  const [a,b,c]=f.coords.map(toXY),w=Math.hypot(b[0]-a[0],b[1]-a[1])*.5;
  const F=objectFrame(m,g0,[(a[0]+c[0])*.5,(a[1]+c[1])*.5],Math.atan2(b[1]-a[1],b[0]-a[0]));
  const enamel=[.214,.234,.282,1], bright=[.763,.752,.706,1];
  F.box(-w-.041,w+.041,-.128,.138,-.053,.069,[.563,.552,.538,1]);
  F.box(-w,w,-.082,.082,.059,f.height-(f.base||0),enamel);
  F.box(-w+.014,w-.015,-.097,-.078,.479,1.516,bright);
  F.box(-w,w-.014,-.095,-.081,1.516,1.716,[.103,.113,.128,1]);
  const stripe=Math.min(.19,w*.552);
  F.plane(-w,-w+stripe,-.103,1.518,1.716,[.925,.765,.229,1]);
  const [line1,line2]=f.boardText||(/eight/.test(f.id)?
    ["West Bldg. 8E","大岡山西８号館（E）"]:["West Bldg. 1","大岡山西１号館"]);
  // Both lines sit in the dark part of the panel, clear of the
  // yellow square even on the narrower signs at the lecture halls.
  const left=-w+stripe+.018,right=w-.023,center=(left+right)*.5;
  inscription(F,line1,center,-.101,1.616,.071,arrow,right-left);
  inscription(F,line2,center,-.101,1.542,.056,arrow,right-left);
}

// W1. IMG_1382 162.500, 165.433 and reverse 206.467.
// Three arches with independently jointed stone surrounds.
function voussoirs(F,x,y,h,r,d,n){
  const p=(t,w,b)=>[x+w*Math.cos(t),b,h+w*Math.sin(t)];
  for(let i=0;i<n;i++){
    const a=i*Math.PI/n+.004,b=(i+1)*Math.PI/n-.004;
    const j=i===(n>>1),t=r+d+(j?.037:0),v=y-(j?.04:.012);
    const shade=.505+.059*Math.cos(i*54.13+x);
    const col=[shade*1.04,shade*.997,shade,217/255];
    F.face(p(a,r,v),p(a,t,v),p(b,t,v),p(b,r,v),[0,-1,0],col);
    F.face(p(a,r,y+.065),p(a,r,v),p(b,r,v),p(b,r,y+.065),
      [-Math.cos((a+b)*.5),0,-Math.sin((a+b)*.5)],soot);
    F.face(p(a,t,v),p(a,t,y+.064),p(b,t,y+.064),p(b,t,v),
      [Math.cos((a+b)*.5),0,Math.sin((a+b)*.5)],col);
  }
}

function arcade(F){
  const Y=-9.713;
  for(const x of [-2.4,.4,3.2]){
    voussoirs(F,x,Y,2.45,1,.179,15);
    for(const side of [-1,1])for(let j=0;j<4;j++){
      const z=.7+j*.4375,k=x+side*1.089;
      F.box(k-.09,k+.09,Y-.023,Y+.088,z+.005,z+.434,[.521,.507,.491,217/255]);
    }
    // Recess the light sources against the soffit, beyond the arch.
    F.tube([x,-8.13,3.709],[x,-8.13,3.654],.17,iron,warm,12);
  }
  F.box(-5.125,5.925,-9.795,-9.201,5.265,5.337,soot);
  F.box(-5.095,5.896,-9.758,-9.456,5.207,5.273,[.452,.426,.403,1]);
  // Cut stone courses between the arch heads and across the parapet.
  for(let k=0;k<12;k++){
    const h=.7+k*.384;
    for(let i=0;i<13;i++){
      const a=-5.05+.924*(i-(k%2)*.5),x0=Math.max(-5.05,a+.005),x1=Math.min(5.85,a+.918);
      if(x1<=x0)continue;
      const nearest=Math.min(...[-2.4,.4,3.2].map(x=>Math.max(0,x0-x,x-x1)));
      if(nearest**2+Math.max(0,h-2.45)**2<1.03)continue;
      const tone=.478+.105*Math.sin(i*226.37+k*18.3)**2;
      F.plane(x0,x1,Y,h+.006,h+.38,[tone*1.018,tone,tone*1.026,217/255]);
    }
  }
  for(const [a,b] of [[-5.05,-3.4],[-1.4,-.6],[1.4,2.2],[4.2,5.85]]){
    F.box(a,b,Y-.039,-9.002,.706,.889,[.427,.417,.396,1]);
  }
  for(const [z,h,w,label] of [[2.521,.12,.61,"西１号館"],[2.254,.192,.81,"大岡山西１号館"]]){
    F.box(5-w/2,5+w/2,Y-.066,Y-.006,z,z+h,bronze);
    F.plane(5-w/2+.014,5+w/2-.014,Y-.074,z+.012,z+h-.012,iron);
    inscription(F,label,5,Y-.082,z+h*.22,h*.57,[.844,.707,.514,1],w-.051);
  }
  // Boxed window on the return and three compressor units on the ledge.
  const side=F.at(-5.05,-8.125,0,-Math.PI/2);
  side.box(-.89,.89,-.007,.48,.712,3.51,[.425,.415,.426,217/255]);
  side.box(-.309,.309,-.024,-.006,1.85,2.99,soot);
  voussoirs(side,0,-.042,2.99,.3,.13,9);
  for(const dir of [-1,1])for(let i=0;i<5;i++)
    side.tube([-.244*dir,-.055,1.851+i*.208],[.244*dir,-.055,2.208+i*.208],.014,iron);
  side.box(-.396,.396,-.146,.01,1.758,1.871,soot);
  for(const [s,t] of [[-5.57,7.69],[-5.57,8.76],[-6.86,6.87]]){
    const J=F.at(s,-t,0,s===-6.86?0:-Math.PI/2);
    J.box(-.411,.411,-.151,.152,.72,1.264,sheet);
    J.tube([-.071,-.154,1.006],[-.071,-.193,1.006],.217,iron,soot,10);
    for(let j=-3;j<=3;j++)J.box(-.245,.11,-.204,-.193,.995+.051*j,1.004+.051*j,sheet);
  }
}

function lantern(F,x){
  const y=-10.015;
  F.box(x-.08,x+.08,-9.772,-9.674,2.333,3.21,iron);
  for(const z of [2.464,3.108])F.box(x-.031,x+.031,y,-9.72,z,z+.042,soot);
  F.turn(x,y,[[2.263,.031],[2.377,.055,brass],[2.472,.159,iron],[2.532,.173,bronze],
    [2.563,.142,iron],[3.022,.163,warm],[3.044,.198,bronze],[3.083,.198,iron],
    [3.224,.04,iron],[3.274,.019,brass]],8,iron);
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4,c=Math.cos(a),s=Math.sin(a);
    F.tube([x+c*.144,y+s*.144,2.548],[x+c*.172,y+s*.172,3.048],.016,iron);
  }
}

function archWall(F){
  for(const x of [-.53,1.33]){
    F.box(x-.035,x+.034,-6.575,-6.228,.694,3.352,bronze);
    F.box(x-.023,x+.022,-6.604,-6.565,.711,3.357,brass);
  }
  F.box(-.55,1.35,-6.588,-6.285,2.926,3.354,bronze);
  F.plane(-.48,1.282,-6.593,3.013,3.292,soot);
  F.box(-.536,1.321,-6.958,-6.33,.702,.716,[.229,.206,.183,1]);
  for(const x of [-2,.53,3.05])voussoirs(F,x,-6.567,7.15,.601,.104,11);
  for(const [a,b] of [[-22.65,-5.05],[5.85,23.75]]){
    F.box(a,b,-6.59,-6.514,-.02,.738,[.411,.388,.361,1]);
    for(let k=a+.92;k<b;k+=2.025){
      F.plane(k-.065,k+.065,-6.57,1.4,1.57,iron);
    }
  }
  for(const x of [-20.86,-10.4,12.16,21.81]){
    F.tube([x,-6.684,.42],[x,-6.684,8.931],.062,sheet);
    for(let j=1;j<=5;j++)F.box(x-.077,x+.077,-6.752,-6.542,1.45*j,1.45*j+.034,darkMetal);
  }
}

// Gym front. The fascia and landing have different centres and radii.
// Respect all 24 surveyed chords of the outer edge of the hood.
function sportsHood(m,f,g0){
  const F=frame(m,g0,gym),curve=f.coords.slice(1,26).map(gym.local);
  for(let i=1;i<curve.length;i++){
    const [x,t]=curve[i-1],[u,v]=curve[i];
    F.line(x,-t,u,-v,3.328,3.393,.044,soot);
    for(const h of [3.834,4.328])F.line(x,-t,u,-v,h,h+.012,.022,[.624,.601,.551,1]);
    F.line(x,-t,u,-v,4.847,4.881,.126,sheet);
    // Cream underside, with narrow dark slot above the drip edge.
    F.face([x,-t,3.338],[u,-v,3.338],[u,-16.401,3.338],[x,-16.401,3.338],F.down,[.606,.602,.575,.5]);
  }
  for(let j=-4;j<=4;j++){
    const a=j*.174,x=-11+Math.sin(a)*7.76,y=-12.87-Math.cos(a)*7.76;
    F.tube([x,y,3.346],[x,y,3.32],.088,brushed,iron,10);
    F.tube([x,y,3.323],[x,y,3.313],.057,iron,milk,10);
  }
}
function sportsGlass(m,glass,g0,f){
  const F=frame(m,g0,gym),G=frame(glass||m,g0,gym);
  const p=f.coords.map(gym.local);
  for(let i=0;i<p.length-1;i++){
    if(i===5||i===9)continue;
    const entrance=i===4||i===8;
    const [x,t]=p[i],[u,v]=p[i+(entrance?2:1)];
    const d=Math.hypot(u-x,v-t),a=Math.atan2(t-v,u-x);
    const L=F.at(x,-t,0,a+Math.PI),H=G.at(x,-t,0,a+Math.PI);
    L.box(-.036,.036,-.058,.047,.62,3.328,soot);
    L.box(-d,0,-.062,.035,3.278,3.339,soot);
    const off=entrance?2.831:.673;
    const lo=[.157,.193,.372,WEST_GLASS],hi=[.371,.416,.75,WEST_GLASS];
    const at=(x,z)=>H.pt([x,-.016,z]);
    H.m.quadColors([at(-d,off),at(0,off),at(0,3.282),at(-d,3.282)],H.world([0,-1,0]),[lo,lo,hi,hi]);
    if(entrance){
      L.box(-d-.024,.024,-.092,.068,2.813,3.041,brushed);
      L.box(-d/2-.136,-d/2+.136,-.127,-.083,2.856,2.918,iron);
    }else{
      L.box(-d,0,-.05,.05,.637,.718,brushed);
      if(i===6||i===7||i===11||i===12){
        L.box(-d,.002,-.091,-.041,1.54,1.604,chalk);
        for(let j=0;j<5;j++){
          const x=-(j+.5)*d/5;
          L.tube([x,-.093,.77],[x,-.093,1.393],.015,iron);
          L.tube([x,-.093,1.373],[x,-.093,1.461],.031,brushed);
        }
      }
      if(i===6||i===7){
        L.box(-d*.722,-d*.28,-.051,-.019,1.949,2.405,i===6?chalk:[.27,.47,.545,1]);
        for(let j=0;j<5;j++)L.plane(-d*.666,-d*.313,-.057,2.071+j*.049,2.087+j*.049,i===6?iron:chalk);
      }
    }
  }
  for(let i=0;i<4;i++){
    const y=-14.04-1.041*i;
    F.box(-12.86,-7.249,y-.036,y+.061,3.11,3.166,milk);
  }
}
function sportsStep(m,g0,f){
  const F=frame(m,g0,gym),p=f.coords.map(gym.local);
  for(let j=1;j<p.length;j++){
    const [x,t]=p[j-1],[u,v]=p[j],l=Math.hypot(x-u,t-v);
    if(l>.74||t<15.85||v<15.85)continue;
    F.line(x,-t,u,-v,f.height-.022,f.height+.004,.036,chalk);
    for(const s of [0,.5]){
      const a=x+(u-x)*s,b=t+(v-t)*s;
      F.box(a-.005,a+.005,-b-.007,-b+.007,f.height-.124,f.height-.022,[.443,.419,.39,1]);
    }
  }
}
function stoneSteps(F,f){
  const top=f.height,t=f.id==="w1-plat"?10:10+.32*Number(f.id.at(-1));
  if(f.id.includes("-cheek"))return;
  F.box(-5.4,6.398,-t-.012,-t+.032,top-.042,top+.005,[.748,.736,.696,217/255]);
  for(let j=0;j<14;j++){
    const x=-5.4+j*.8426;
    F.box(x-.006,x+.006,-t-.014,-t+.303,top-.141,top+.011,[.312,.306,.293,1]);
  }
}

// Return true only when replacing the complete object. Its original
// footprint still supplies the walk surface / obstruction.
export function entryPiece(m,f,g0,look){
  if(f.westDirectory){nameboard(m,f,g0+(f.base||0));return true;}
  switch(f.westPiece){
    case "arcade":arcade(frame(m,g0,one));break;
    case "archWall":archWall(frame(m,g0,one));break;
    case "lantern":lantern(frame(m,g0,one),f.id.endsWith("-s")?-1:1.8);return true;
    case "dressedStone":stoneSteps(frame(m,g0,one),f);break;
    case "sportsGlass":sportsGlass(m,look.pane,g0,f);return true;
    case "sportsHood":sportsHood(m,f,g0);break;
    case "sportsStep":sportsStep(m,g0,f);break;
    case "threeGate":case "fourGate":case "sevenGate":case "labLink":
    case "lectureRail":case "lectureOne":case "lectureTwo":
      return crossingPiece(m,f,g0,look);
    case "clubSouth":case "clubGable":case "clubPost":case "clubLight":case "clubTap":case "clubRed":
      return clubPiece(m,f,g0);
    case "westSlot":case "westDrum":case "westRim":
    case "verge":case "hydrant":case "passage":case "forkLight":case "gymDrinks":case "portalNotice":
      return passagePiece(m,f,g0);
    default:return fieldPiece(m,f,g0,look);
  }
  return false;
}
