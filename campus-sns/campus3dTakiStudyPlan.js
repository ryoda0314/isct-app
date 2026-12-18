// South side of Attic Lab. A and B are local, positive east and north.
// The floor is shared by the renderer, seat targeting and pedestrian mesh.
// The snapshots below describe a particular arrangement of loose furniture.
import { toLngLat,toXY } from "./campusCoordinates.js";
import { plazaAB,plazaXY } from "./campus3dTakiSpace.js";
import { centerOf,place } from "./campus3dTakiLayout.js";
const pi=Math.PI;
const horizontal=pi/2;
const attrs=(base,props)=>Object.assign(base,props);

// 0723 03:25.39–03:29.00. Three frames under the head bolsters; the
// matching ottomans are separate objects, never counted as extra chairs.
function reading(){
  const p=[];
  for(const [x,yaw,cloth] of [[2.517,.038,0x665e59],[3.529,-.031,0xb6ba58],[4.544,.02,0x6f655e]]){
    p.push(attrs(place("lounge","recliner",x,2.266,.74,.892,1.027,pi+yaw),{cloth}),
      attrs(place("box","footrest",x+.031,1.521,.624,.475,.398,pi-yaw),{cloth}));
  }
  p.push(place("box","oakStore",1.531,6.273,1.824,.481,1.239,horizontal),
    place("box","rails",1.546,4.357,1.933,.493,2.147,horizontal),
    place("table","waterTable",1.869,8.013,.57,.57,.407,-.038));
  return p;
}

// Two pairs of saddle stools opposite the low sofas. The colours and
// white hairpin legs of the tables are clear at 0723 211.99 s. In 1080
// at 38.94 s the apparent third grey couch at the east end is a reflection.
function sofaGroups(){
  const items=[];
  // 209.49 / 211.186 / 212.10 / 212.95 s. Fit the foot positions
  // against the south sill and bookcase. Leave space to pass the corner
  // of the core and avoid double counting the far pair in the glass.
  for(const [j,x,cloth,tone] of [[0,8.526,0x979799,0x948477],[1,10.204,0xc5d58a,0xbbc262]]){
    items.push(attrs(place("lounge","lowSettee",x,.836,1.562,.774,.74,0),{cloth,places:2}),
      attrs(place("table","ovalWire",x+.026,1.554,1.024,.625,.459,.014),{dark:!j}));
    for(const s of [-1,1])items.push(attrs(place("stool","saddle",x+.244*s,2.112+j*.044+.01*s,.445,.421,.451,
      pi+(j?.052:-.026)*s),{cloth:tone}));
  }
  for(const s of [-1,1])items.push(attrs(place("lounge","lowSettee",22.152+1.088*s,1.263,1.594,.757,
    .727,s*horizontal-.021),{cloth:0x8c8786,places:2}));
  items.push(place("table","ovalWire",22.152,1.299,1.226,.751,.499,horizontal));
  return items;
}

// Seat order within each run is west to east. References at the near
// ends: 1067 10.76, 12.74, 15.89 and 20.71. Opposite views: 0723
// 132.56, 139.58 and 212.70, 1080 19.81, 26.72 and 50.62.
// Unseen ends retain the previous map's count, not an observed capacity.
const chairs={
  ivory:["chair","shellCut",0xbebbb5], coal:["chair","shellCut",0x434347],
  leaf:["chair","scoop",0xc3b756], pearl:["chair","scoop",0xaaa8a4],
  moss:["chair","scoop",0x667f57], soft:["woodchair","feltBack",0x817d78],
  pale:["chair","feltSwivel",0xb4ada3], arm:["woodchair","ashArm",0x726f6a],
  padded:["woodchair","padFrame",0xaea59a], gilt:["woodchair","squareBack",0xb4a840],
  square:["woodchair","squareBack",0x655849]
};
function seat(key,x,y,yaw,estimate){
  const [kind,style,cloth]=chairs[key];
  const wide=style==="ashArm" || style==="padFrame";
  const z=style==="ashArm"?.792:style==="shellCut"?.806:.812;
  return attrs(place(kind,style,x,y,wide?.554:.497,wide?.545:.522,z,yaw),{cloth,estimate});
}

export const studyGroups=[
  // X, B, yaw, chairs to north, chairs to south. The first set is
  // pulled back from the windows, behind the four saddle stools.
  [11.162,4.141,-.008,
    [["ivory",.008,-.021],["square",-.034,.037],["pale",-.043,.047],["soft",-.042,-.113]],
    [["coal",-.112,.022],["gilt",-.091,.095],["pearl",-.048,-.064],["arm",-.043,.047,true]]],
  [16.106,2.104,.006,
    [["ivory",.012,.097],["arm",.102,-.035],["square",.018,.059],["pearl",-.018,-.091]],
    [["pale",-.014,-.117],["gilt",.01,.045],["arm",.093,-.046,true],["soft",.056,.067]]],
  [21.742,4.131,-.104,
    [["leaf",-.105,-.04],["leaf",-.003,.121],["leaf",-.018,-.041],["pearl",.067,-.218]],
    [["padded",.148,.129],["ivory",.048,-.03,true],["pearl",-.016,-.027],["pearl",-.102,.012]]]
];

function studyGroupsPlan(){
  return studyGroups.flatMap(([a,b,yaw,north,south],j)=>{
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const xy=(x,y)=>[a+x*c-y*s,b+x*s+y*c];
    const p=[];
    for(let k=0;k<2;k++) {
      p.push(attrs(place("table","pairedStudy",...xy((k-.5)*1.798,0),1.796,1.18,.721,yaw),{variant:2*j+k}));
    }
    for(const dir of [-1,1]) {
      const keys=dir>0?north:south;
      keys.forEach(([key,dy,turn,estimate=false],i)=>{
        const dx=[-1.333,-.458,.39,1.329][i]+dir*(i%2?.026:-.025);
        p.push(seat(key,...xy(dx,dir*(.891+dy)),yaw+(dir>0?pi:0)+turn,estimate));
      });
    }
    return p;
  });
}

function laminated(it){
  const coords=it.coords.map(p=>{
    const [x,y]=plazaAB(toXY(p));
    return toLngLat(plazaXY(16.663+(x-16.46)*.907,5.477+(y-5.651)*.905));
  });
  return {...it,coords};
}

function handmade(){
  // 1080 21.844, 51.273 and 54.02, 0723 133.22. Two curved backs
  // close together around the cut-out and three on the opposite arc.
  return [
    [15.646,5.692,-1.866],[15.854,4.945,-1.112],
    [16.973,4.59,.332],[17.791,5.732,1.864],[16.782,6.485,3.103]
  ].map(([x,y,r],j)=>attrs(place("woodchair","wovenRed",x,y,.458,.449,.774,r),{rust:j<2}));
}

function studio(){
  // The smaller tables are perpendicular to the low double-sided shelf.
  // 1080 22.50–23.16 and 0723 136.05. The grey seat by the yellow
  // stool is visible only when looking towards the entrance.
  const list=[];
  for(const [j,x] of [[0,15.282],[1,18.983]]){
    list.push(attrs(place("table","workPair",x,7.742,.751,1.442,.721),{variant:j}));
  }
  for(const [x,y,k,color] of [
    [14.616,7.361,"saddle",0x847566],[14.69,8.148,"saddle",0x736458],
    [15.877,7.373,"nest",0xb1a9a1],[18.32,7.385,"nest",0xded7ca],
    [18.357,8.082,"nest",0xaea89b],[19.622,7.328,"nest",0xabaa96],
    [19.633,8.085,"nest",0xc9c9b8]
  ])list.push(attrs(place("stool",k,x,y,k==="saddle"?.448:.374,k==="saddle"?.422:.374,.452,
    x<15 || x>18 && x<18.98?-1.496:1.507),{cloth:color}));
  // A grey caster base is visible at 135.12 in the daytime recording.
  // In 1080 21.77 its place is obscured. Keep this one marked uncertain.
  list.push(seat("pale",15.926,8.094,1.697,true));
  // A writing counter along the open face of the shelves.
  list.push(place("table","shelfLeaf",17.438,9.374,2.402,.391,.913),
    place("chair","perch",16.91,8.921,.472,.465,1.012,.053),
    place("chair","perch",17.847,8.907,.472,.465,1.012,-.038));
  // IMG_1080 00.00–03.12: the short return abuts the pier, the open
  // face looks south. A board closes the back on the side of the mats.
  list.push(place("box","studioCrate",12.863,6.378,.982,.448,2.124),
    place("white","studioPier",13.502,6.376,.286,.481,3.48));
  return list;
}

export function studyPlan(original) {
  const items=[];
  for(const i of original){
    const [x,y]=centerOf(i);
    if(i.kind==="core" && x<7){
      items.push(place("core","readingCore",4.584,5.193,5.351,4.906,3.481));
    }else if(i.kind==="wboard" && x>22.7 && x<25.35 && y<7.6) {
      // Two real boards on the south side of the glass. Compare the
      // wheels and their reflections in 0723 139.58 and 1067 24.59.
      items.push(place("wboard","officeBoard",x<24.3?23.522:24.543,
        x<24.3?5.816:5.806,.921,.454,1.813,x<24.3?.004:-.022));
    }else if(i.style==="slab")items.push(laminated(i));
    else if(["wrap","tripod","webbed"].includes(i.style))continue;
    else if(y<6 && ["woodchair","chair","table"].includes(i.kind))continue;
    else if(i.kind==="note" && x<14 && y<1)continue;
    else if(i.kind==="mathclock")items.push({...i,...place("mathclock",i.style,12.058,.538,.338,.059,1.93,pi,1.76)});
    else if(i.kind==="cubeshelf"){
      if(x<6)continue;
      // Shelves at the three piers. The fourth bay east of the lift
      // (1080 41.82) includes a separate small step ladder.
      const number=x<15?0:x<22?1:2;
      const cx=[12.086,19.056,25.063][number];
      const w=[2.109,2.204,2.231][number];
      items.push({...place("cubeshelf","atticBooks",cx,.656,w,.401,number?1.782:1.76,pi),
        cols:5,rows:4,shelf:number,width:w});
      if(number===2)items.push(place("box","stepStool",26.883,.743,.462,.608,1.091,pi-.047),
        place("box","stockBox",26.435,.603,.349,.349,.69,pi));
    }
    else if(x>17 && x<20 && y>6.9 && y<8.9 && (i.kind==="table" || i.kind==="stool"))continue;
    else if(i.kind==="openshelf" && i.double){
      items.push({...i,...place("openshelf","divider",17.458,9.976,3.42,.79,1.21,pi)});
    }else if(i.kind==="openshelf" && x>20 && !i.style){
      items.push({...i,style:"whiteStore",rows:5,drawers:2,z1:1.831});
    }else if(x>18.3 && x<19.1 && y>9 && y<10 && (i.kind==="screen" || i.kind==="dark")){
      items.push({...i,coords:i.coords.map(p=>{
        const [x,y]=plazaAB(toXY(p));
        return toLngLat(plazaXY(x,y+.698));
      }),z0:i.z0+.061,z1:i.z1+.061});
    }else items.push(i);
  }
  return items.concat(reading(),sofaGroups(),studyGroupsPlan(),handmade(),studio());
}
