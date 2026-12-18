// Second floor, west end. Local coordinates in metres. Keep source data
// available in the editor. This list also feeds collision and sit picking.
import { centerOf, place, readingWindows } from "./campus3dTakiLayout.js";

import { studyPlan } from "./campus3dTakiStudyPlan.js";
import { matPlan } from "./campus3dTakiMatPlan.js";

const pi=Math.PI;
export const atticHighSeats=[
  // IMG_1067 4.88 s and IMG_0723 187.53 s. The bag in the former
  // obscures a grey cushion revealed by the other view.
  [3.987,11.562,0xb7b3a9],[3.951,11.982,0x635e58],
  [3.967,12.407,0x615f62],[3.934,12.823,0x879865],
  [2.939,11.543,0x899765],[2.923,11.977,0x92949b],
  [2.906,12.401,0x9c9d9d],[2.957,12.815,0x646669]
];

function west(){
  return [
    place("table","atticHigh",3.454,12.19,.839,1.90,.993),
    ...atticHighSeats.map(([x,y,cloth])=>({...place("stool","whiteLoop",x,y,.373,.373,.691),cloth})),
    // Dark writing ledge at right angles to the wall. Both backs and the
    // two pairs of spread feet are visible at 5.82 and 182.54 respectively.
    place("table","darkHigh",6.986,12.18,.552,1.57,1.044),
    place("chair","highBack",6.466,11.774,.449,.473,.978,-1.209),
    place("chair","highBack",6.477,12.542,.449,.473,.978,-1.646),
    place("box","crateStand",7.432,12.731,.841,.281,.984,pi/2),
    place("mat","atticDoorMat",5.223,13.117,.92,.611,.014),
    // Both boards at the foot of the glass are narrow enough for the
    // landing to stay clear. S__47235151, IMG_0723 109.8–113.4.
    place("wboard","bulletin",7.371,14.388,.855,.391,1.701,1.48),
    place("wboard","atticGuide",7.311,15.183,.464,.408,1.347,1.361),
    place("box","pumpStand",7.543,13.708,.241,.21,1.069,1.18),
    place("mat","studs",8.188,16.164,.303,1.417,.009),
    // The Post-it boards are against the core south of the mat, not in
    // the middle of the circulation aisle. IMG_1080 59.19–63.02.
    place("wboard","tallBoard",7.601,6.109,.891,.499,1.775,1.524),
    place("wboard","postIt",7.584,7.087,.868,.489,1.455,1.632),
    place("table","headphones",7.295,7.981,.576,.576,.438),
    // IMG_0723 182.54–184.35 shows the castors along the north edge
    // of the second raised platform, and a dark side table at each end.
    place("wboard","memoBoard",10.697,10.723,.863,.483,1.434,pi-.022),
    place("wboard","memoBoard",11.61,10.722,.864,.495,1.414,pi+.017),
    place("table","discLow",12.992,10.756,.568,.568,.41),
    place("table","discLow",12.053,6.319,.569,.569,.416)
  ];
}


// Two passes over the same seats in IMG_0723 (161.27, 164.15, 173.76
// and 221.33). The cap at the middle of the run appears in both passes.
// Positions are fitted, not a fixed seat pitch or a published capacity.
// X, B at the back feet, small rotation of the chair in radians, seat.
const railSeats=[
  [10.18,14.286,-.026,0x90816a],[11.207,14.24,.019,0x77634e],
  [12.276,14.32,.016,0xa1957d],[13.377,14.292,-.042,0x57524b],
  [14.436,14.307,.048,0x7a7268],[15.471,14.186,.009,0x716435],
  [16.482,14.22,-.036,0x756d58],[17.489,14.267,.031,0xa3916f],
  [18.541,14.223,.011,0x776857],[19.596,14.176,.064,0x8b705a],
  [20.763,14.291,-.139,0x776c5d],[22.729,14.111,.057,0x949250],
  [23.837,14.172,.072,0x958271],[24.971,14.279,-.039,0x746552]
];

// IMG_1080 72.87, 78.43 and 81.49 shows the chairs otherwise obscured
// on the westward walk. Every small table has a different chair on each
// side. Measure from floor plates where possible, not from reflections.
const pairs=[
  [15.951,11.799,.54,.503,.015,-.143],
  [19.504,11.776,.557,.49,.115,.068],
  [23.239,11.833,.564,.521,-.065,.093]
];

function gallery(){
  const items=[
    place("table","galleryTop",18.37,14.966,17.528,.512,.711),
    ...railSeats.map(([x,y,r,cloth])=>({
      ...place("woodchair","galleryPly",x,y+.211,.448,.472,.808,r),cloth
    })),
    ...pairs.flatMap(([x,y,a,b,angL,angR],i)=>[
      {...place("table","galleryDesk",x,y,.653,.578,.711,pi/2),variant:i},
      place("woodchair","wovenRed",x-a,y+.027,.458,.449,.774,-pi/2+angL),
      {...place("woodchair","ashArm",x+b,y+.013,.552,.52,.792,pi/2+angR),cloth:0x526881}
    ]),
    ...[[14.704,11.456,-2.45],[18.316,11.471,2.44],[21.072,11.466,-2.135],
      [24.399,11.519,2.371]].map(([x,y,ang])=>
      place("box","airCirculator",x,y,.287,.282,.681,ang)),
    // Open rack, hanging rail and low trolley visible at 168.03.
    place("box","coatRack",22.518,10.761,3.011,.589,1.94),
    place("box","stickerPoll",21.403,11.126,.656,.133,.888),
    place("box","spareBox",19.902,10.779,.448,.759,.549),
    place("box","flatCart",21.386,9.935,.744,.945,.323,-.028)
  ];
  return items;
}

function glazedWall(w) {
  // Recessed joints, without the aluminium posts of a curtain wall.
  if(w.kind==="glass")return {...w,pane:true,frame:"buttJoint"};
  if(w.kind==="mesh" && w.style==="expanded" && w.handrail==null)
    return {...w,handrail:false,h:1.1};
  if(w.kind==="ext" && w.wins?.length===2 && w.wins[0][0]===3.18){
    const y=centerOf({coords:[w.coords[0]]})[1];
    return {...w,wins:readingWindows.map(([lo,hi])=>[y-hi,y-lo,.03,2.12])};
  }
  return w;
}

function oldGallery(it){
  if(it.style==="railCounter")return true;
  if(it.kind==="grey" && it.z0===2.93 && it.z1===3.38)return true;
  if(it.kind==="wboard" && !it.style && centerOf(it)[0]<10)return true;
  return it.style==="bentShell" && centerOf(it)[1]>13;
}

function faceDesk(it){
  if(it.kind==="louver" || it.kind==="hydrant"){
    const [x,y]=centerOf(it);
    // The full-height wall rising from the ground floor has its exposed
    // face at A=27.22, in front of the short wall on the second floor.
    if(x>27 && y>14)return {...it,...place(it.kind,it.style,27.183,14.837,
      1.153,.076,it.z1,-pi/2,it.z0)};
  }
  if(it.style!=="swivel")return it;
  const [x,y]=centerOf(it);
  if(x<20.76 || x>25.4 || y<6.1 || y>11.23)return it;
  // 167.32: the six seats face the shared table. The raw polygons here
  // run clockwise. Preserve the back edge and reverse the winding so
  // itemFrame (first tangent) and sitPose (edge to edge) agree.
  const [p,q,r,s]=it.coords;
  const [a,b,c]=it.coords.slice(0,3).map(coord=>centerOf({coords:[coord]}));
  const cw=(b[0]-a[0])*(c[1]-a[1])<(c[0]-a[0])*(b[1]-a[1]);
  return {...it,coords:cw?[q,p,s,r]:it.coords,style:"ashSwivel"};
}

function originalWest(it) {
  if(it.style)return false;
  const [x,y]=centerOf(it);
  if((it.kind==="table" || it.kind==="stool") && x<5 && y>11)return true;
  if(it.kind==="wboard" && x<10)return true;
  return (it.kind==="white" || it.kind==="grey") && Math.abs(y-11.015)<.025 && x>7 && x<9;
}

export function atticPlan(f) {
  if(f.takiAttic || !f.items ||
    f.items.filter(i=>i.kind==="stool" && originalWest(i)).length!==6)return f;
  const items=studyPlan(f.items.filter(it=>!originalWest(it) && !oldGallery(it))
    .map(faceDesk)).concat(west(),gallery());
  return {...f,takiAttic:true,items:matPlan(items),walls:f.walls?.map(glazedWall)};
}
