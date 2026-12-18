// Walkable exterior of South 5. In each frame x increases to the
// viewer's right and d points out of the building. The long north
// galleries, street hardware and bicycles are the existing avenue set.
import { wallFrame, tintBy } from "./campus3dEnvelope.js";
import { approach, exteriorPalette } from "./campus3dEntrance.js";
import { lectureXY } from "./campus3dSouthLecturePlan.js";
import { fiveEnds as end, fiveSlabs } from "./campus3dSouthFivePlan.js";
import { LECTURE_RENDER } from "./campus3dSouthLectureMaterials.js";
import { BLUE_GLASS, WHITE_METAL } from "./campus3dSunMaterials.js";
import { labFront } from "./campus3dSouthFiveLaboratory.js";
import { driveEdges } from "./campus3dSouthFiveDrive.js";
import { yardEdges } from "./campus3dSouthFiveYard.js";
import { eastDoor } from "./campus3dSouthFiveDoors.js";
import { fiveRamps, stairEntry, cycleBoard, fiveTreePit } from "./campus3dSouthFiveSite.js";

const q=lectureXY,base=31.05,top=18.291;
const floors=[.842,...fiveSlabs];

// The sill, folded sill nose, dark seal, mullions and narrow top
// lights stand off the plaster. Leave the north ground floor to
// laboratoryWindow (three blind drops per bay, with individual slats).
function lights({F,S},a,b,d,z,h,n,i,transom=false){
  const {band,face}=F,bright=S.color(0xdcded8,WHITE_METAL);
  const frame=S.color(0x878d8a,WHITE_METAL);
  const lit=(i*13%19)<4;
  const gallery=d>30.118&&d<30.126&&z>3.954;
  face(a-.03,b+.03,z-.026,z+h+.026,d+.012,S.shadow);
  const w=(b-a)/n;
  for(let j=0;j<n;j++){
    const l=a+j*w,r=l+w;
    const idx=(i*13+j*7)%11;
    const c=lit&&S.night>.2
      ?[.757,.664,.479,.5]:S.color([0x829399,0x697978,0x91a09d,0x829397][idx%4],BLUE_GLASS);
    if(gallery&&S.night<.2){
      const pane=S.color([0xaab8b6,0x879591,0xc0cbcc,0xaab7b0][idx%4],.5);
      face(l+.019,r-.019,z+.039,z+h-.033,d+.017,tintBy(pane,.797+.008*idx),pane);
      if(idx===4||idx===7||idx===9)
        face(l+.019,r-.019,z+.499,z+h-.034,d+.021,S.trim,tintBy(S.trim,.911));
    }else face(l+.019,r-.019,z+.039,z+h-.033,d+.017,tintBy(c,.717+.017*idx),c);
    if(j)band(l-.019,l+.019,z,z+h,d+.012,d+.068,bright,false);
  }
  for(const x of [a,b])band(x-.023,x+.023,z-.018,z+h+.026,d+.001,d+.087,frame);
  for(const y of [z,z+h])band(a,b,y-.022,y+.027,d+.001,d+.079,bright);
  if(transom)band(a,b,z+h-.462,z+h-.41,d+.016,d+.082,bright);
  band(a-.057,b+.057,z-.078,z-.016,d,d+.161,S.trim);
}

// Window stack and cantilevered escape balconies at each end.
// A slot is inset into the soffit behind the open rail.
function balconies(G,east){
  const {A,F,S,mesh}=G,{face,band}=F;
  const d=east?end.east:end.west;
  const m=east?22.295:-22.219,l=m-1.436,r=m+1.436;
  const p=east?6.263:78.049,paint=S.color(0xf8f8f5,LECTURE_RENDER);
  const heights=[5.215,8.391,11.655,14.877];
  for(const [i,z] of fiveSlabs.entries()){
    const h=heights[i],f=east&&i===0?z-.178:z-.164;
    const a=p-.915,b=p-.417;
    const shadow=S.color(0x989896,LECTURE_RENDER);
    A.block(l,r,d,p,f,z);
    if(!mesh)continue;
    if(east&&i===0)band(l,r,f,z,d,p,paint);
    else {
      band(l,r,f,z,d,a,paint);
      band(l,r,f,z,b,p,paint);
      band(l,l+.521,f,z,a,b,paint);
      band(r-.504,r,f,z,a,b,paint);
      band(l+.521,r-.509,z-.063,z,a,b,shadow);
    }
    // Opaque cheek walls at both ends. Only the oblique view shows
    // the vertical rail and central uprights of the front opening.
    for(const x of [l,r-.122]){
      band(x,x+.122,z-.005,h,d,p,paint);
      band(x-.008,x+.13,h,h+.018,d-.003,p+.012,S.concrete);
    }
    const steel=S.color(0xa3a49d,WHITE_METAL);
    for(const frac of [0,.5,1]){
      const x=l+.124+frac*(r-l-.244);
      band(x-.022,x+.022,z,h-.016,p-.085,p-.022,steel);
    }
    for(let j=1;j<22;j++){
      if(j===11)continue;
      const x=l+.124+j*(r-l-.248)/22;
      band(x-.009,x+.009,z+.107,h-.045,p-.064,p-.035,steel);
    }
    for(const u of [z+.084,h-.053])band(l+.119,r-.119,u,u+.043,p-.083,p-.015,steel);
    face(l+.124,r-.123,z+.012,z+.063,p-.011,S.dark);
    lights(G,m-1.166,m+1.166,d,z+.044,2.683,4,7*i+13,true);
  }
  A.box(l-.194,r+.194,d-.011,p+.362,16.755,16.908,paint);
  if(mesh)band(l-.219,r+.22,16.886,16.93,p+.275,p+.387,S.rim);
}

function labWall(G){
  const {F,S,A,mesh}=G,{band,face}=F;
  // d = -s in the south frame. The four-metre rhythm and eleven
  // service chases can also be read at the parapet in 09LD4666.
  const d=-end.south,paint=S.color(0xf8f8f5,LECTURE_RENDER);
  const left=-51.58,right=-48.249;
  A.box(-end.west,left,d-1.71,d,-1.82,top,paint);
  A.box(right,end.east,d-1.71,d,-3.33,top,paint);
  A.box(left,right,d-1.71,d,3.688,top,paint);
  if(!mesh)return;
  const steel=S.color(0x62666b,WHITE_METAL);
  for(let i=0;i<20;i++){
    const mid=2.124-4*i;
    for(let j=0;j<5;j++){
      if(!j&&i===13)continue;
      const a=mid-1.627,b=mid+1.627,h=floors[j]+.947;
      lights(G,a,b,d,h,1.347,3,5*i+j);
      // Shade hood over the sash with two round exhaust outlets.
      const v=h+1.374;
      band(a-.04,b+.04,v,v+.36,d,d+.112,S.rim);
      band(a-.051,b+.051,v-.04,v+.012,d+.095,d+.223,S.trim);
      for(const x of [a+.233,b-.233]){
        A.line([x,d+.111,v+.167],[x,d+.233,v+.167],.083,steel,7);
        A.line([x,d+.221,v+.167],[x,d+.244,v+.167],.067,S.dark,7);
      }
    }
  }
  for(const x of [.088,-7.89,-15.91,-23.9,-31.893,-39.91,-47.884,-55.86,-59.90,-63.817,-71.874]){
    const z=x===-47.884?3.726:-.581;
    band(x-.172,x+.172,z,18.655,d,d+.312,steel);
    face(x-.144,x-.11,z,18.584,d+.319,S.trim);
    band(x-.195,x+.194,18.655,18.717,d-.25,d+.33,S.trim);
  }
}

function northWall(G,east,details){
  const {F,mesh,A,S}=G,{band,face}=F,d=end.north;
  const coat=S.color(0xf0f1ee,LECTURE_RENDER);
  // Recess under the north galleries, opposite the navigable south
  // lobby. The door itself faces across the landing to the east.
  const l=45.88,r=49.225;
  A.box(-end.east,l,d-1.139,d,-1.27,top,coat);
  A.box(r,end.west,d-1.139,d,-1.27,top,coat);
  A.box(l,r,d-1.139,d,3.918,top,coat);
  stairEntry(G,east,l,r,d);
  if(details.labs)return labFront(G,lights,details);
  if(!mesh)return;
  for(let i=0;i<12;i++){
    const x=-.058+i*6.5;
    for(let j=1;j<5;j++)lights(G,x-2.601,x+2.601,d,floors[j]+.739,1.627,4,13*j+i);
  }
  // The separate blind assemblies end just before the third entrance.
  for(const x of [-3.37,2.89,9.43,15.93,22.43,28.922,35.425,41.94,55.03,61.516,68.011,74.44]){
    A.line([x,d+.112,3.659],[x,d+.112,18.15],.064,S.color(0xb6baba,WHITE_METAL),7);
    for(let j=1;j<5;j++)band(x-.093,x+.093,floors[j]+.64,floors[j]+.691,d,d+.182,S.trim);
  }
  // Narrow blank piers at both ends return into the stucco.
  face(-end.east,-3.159,-.464,.886,d+.018,S.dark,coat);
  face(74.126,end.west,-.46,.737,d+.018,S.dark,coat);
}

function cap(G){
  const {A,F,S,mesh}=G;
  const wall=S.color(0xf0efec,LECTURE_RENDER),trim=S.color(0xc7c5bd,WHITE_METAL);
  const {east:e,west:w,south:l,north:r}=end;
  A.box(l,r,-w,e,17.165,17.437,S.color(0xb1aeaa));
  A.box(23.118,30.447,-58.338,-51.345,17.388,22.016,wall);
  if(!mesh)return;
  const {band}=F;
  // Parapet laps the two short walls. The roof is depressed by .85 m.
  for(const x of [l,r-.184])band(x-.047,x+.233,top,top+.062,-w-.023,e+.022,trim);
  for(const y of [-w,e-.212])band(l,r,top-.008,top+.061,y-.025,y+.249,trim);
  // Raised core and its coping from the roof returns. The short
  // lengths of duct between the risers are approximated.
  for(const x of [23.118,30.287])band(x-.039,x+.191,21.974,22.232,-58.369,-51.337,trim);
  for(const y of [-58.338,-51.501])band(23.091,30.501,21.974,22.232,y-.023,y+.187,trim);
  for(const y of [-.12,-7.94,-15.93,-23.991,-31.91,-39.865,-47.912,-55.921,-59.904,-63.889,-71.876]){
    band(14.448,16.704,18.318,18.604,y-.159,y+.157,trim);
    band(16.57,16.891,17.379,18.604,y-.159,y+.157,trim);
    band(16.484,16.95,17.396,17.706,y-.266,y+.228,S.joint);
  }
  for(const [x,y,len] of [[25.991,-72.29,1.01],[25.73,-68.41,.728],[19.52,-39.883,1.43],[19.571,-36.331,1.54],[27.735,.12,1.399]]){
    band(x-.433,x+.446,17.419,18.69,y,y+len,wall);
    band(x-.473,x+.486,18.69,18.784,y-.047,y+len+.027,trim);
    for(let i=0;i<7;i++)band(x-.337,x+.352,17.924+.082*i,17.956+.082*i,y+len,y+len+.028,S.dark,false);
  }
}

function ends(E,W){
  const {A,S}=E,paint=S.color(0xfbfbf7,LECTURE_RENDER);
  const {east:d,south:l,north:r,west:w}=end;
  A.box(l,21.236,3.42,d,-1.57,3.355,paint);
  A.box(23.309,r,4.092,d,-1.57,3.355,paint);
  A.box(24.142,r,2.617,4.092,-1.57,3.355,paint);
  A.box(l,r,3.42,d,3.355,top,paint);
  W.A.box(-r,-l,w-.891,w,-1.57,top,paint);
  eastDoor(E);
  balconies(E,true);
  balconies(W,false);
}

export function southFive(mesh,f,night,api){
  const S=exteriorPalette(night);
  const frame=(s,d)=>{
    const F=wallFrame(mesh,q(0,0),q(s,d),1,base);
    return {mesh,F,S,api,A:approach(mesh,F,S,api)};
  };
  const E=frame(1,0),W=frame(-1,0),N=frame(0,-1),D=frame(0,1);
  // Closed mass behind the three entry recesses.
  E.A.block(16.424,23.701,-73.94,.978,-1.221,17.343);
  ends(E,W);
  cap(E);
  northWall(N,E,f.southFive);
  labWall(D);
  fiveRamps(D,W);
  if(f.southFive.tree)fiveTreePit(E);
  if(f.southFive.drive)driveEdges(E,D);
  if(f.southFive.yard)yardEdges(E);
  if(f.southFive.flag)cycleBoard(N);
}
