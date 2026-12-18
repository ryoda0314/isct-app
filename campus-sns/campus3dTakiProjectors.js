// Two west-facing projectors at the side of the event hall. Each has
// an offset lens, a ceiling arm and separate fans in its underside.
// IMG_0723 476.62 (day) and IMG_1462 63.73, 81.47–85.43 (evening).
import { paint, ALLOY } from "./campus3dTakiSpace.js";
import { rounded, runTube } from "./campus3dTakiJoinery.js";

const milk=paint(0xeeeae4),warm=paint(0xd8d6cd),pale=paint(0xbabbb7);
const caseEdge=paint(0xb1afa7,ALLOY),cut=paint(0x696964);
const grip=paint(0x262426),dark=paint(0x151518),inner=paint(0x1c293e,ALLOY);
const post=paint(0x696969,ALLOY),iron=paint(0x383735,ALLOY);
const lead=paint(0x262626),blue=paint(0x385675);

export const projectionUnits=[
  {x:4.497,y:17.825,h:2.597},
  {x:4.497,y:23.014,h:2.588}
];

function mount(g){
  // Articulated bracket, four cross arms, locking pins and suspension.
  g.box(-.095,.095,-.079,.079,.549,.586,post);
  g.tube([0,0,.551],[0,0,.177],.033,post,iron,12);
  g.tube([0,0,.317],[0,0,.164],.042,caseEdge,grip,12);
  g.box(-.046,.046,-.047,.047,.138,.188,iron);
  g.tube([0,.057,.159],[0,-.057,.159],.019,post,caseEdge,8);
  g.box(-.187,.184,-.069,.069,.115,.14,iron);
  for(const s of [-1,1]){
    const x=.128*s;
    g.box(x-.032,x+.032,-.22,.22,.093,.117,grip);
    for(const y of [-.202,.202]){
      g.tube([x,y,.075],[x,y,.121],.013,iron,post,7);
    }
  }
  for(const s of [-1,1])runTube(g,[[.156,s*.153,.074],[.184,s*.16,.148],
    [.118,s*.158,.185],[.022,s*.121,.174],[.016,s*.061,.227],[.02,s*.044,.466]],.0062,lead);
}
function lens(g){
  const v=g.at(-.195,-.135);
  for(const [x,r,h,col,t] of [
    [0,.084,.037,warm,pale],[-.038,.073,.055,grip,grip],[-.092,.072,.045,dark,grip],
    [-.135,.074,.028,grip,dark],[-.163,.059,.004,dark,inner],[-.167,.041,.003,inner,inner]
  ])v.tube([x,0,-.012],[x-h,0,-.012],r,col,t,18);
  v.tube([-.171,.018,.002],[-.174,.018,.002],.008,blue,caseEdge,8);
}
function panel(g){
  // Front label and cooling louvres. The labels are bars drawn in place.
  for(const j of [-1,1]){
    const f=g.at(0,j*.259,0,j<0?0:Math.PI);
    f.plane(-.176,.191,-.002,-.064,.073,warm);
    if(j>0){
      f.plane(-.11,.112,-.004,-.065,.059,cut);
      for(let k=0;k<12;k++){
        const z=-.059+.01*k;
        f.box(-.108,.11,-.012,-.005,z,z+.0035,pale);
      }
    } else {
      f.plane(.069,.189,-.004,-.027,.066,grip);
      for(let k=0;k<4;k++){
        const x=.08+k*.023;
        f.tube([x,-.004,.036],[x,-.008,.036],.007,iron,caseEdge,7);
      }
      for(let k=0;k<6;k++){
        const z=.059-k*.007;
        f.plane(-.07,.039-(k%3)*.01,-.004,z,z+.002,caseEdge);
      }
      f.plane(-.172,-.143,-.004,.01,.049,caseEdge);
      for(let x of [-.131,-.119,-.107,-.095])f.plane(x,x+.005,-.004,.005,.058,pale);
    }
  }
}
function projector(g){
  rounded(g,.443,.519,.035,-.095,.165,milk,milk,4);
  rounded(g,.439,.514,.034,.062,.019,caseEdge,warm);
  rounded(g,.437,.516,.034,-.001,.004,warm,pale,4);
  g.box(.216,.224,-.213,.216,-.068,.064,caseEdge);
  for(let j=0;j<3;j++){
    const y=-.21+.139*j;
    g.box(.225,.226,y,y+.115,-.049,.048,cut);
    for(let i=0;i<10;i++){
      const v=y+i*.0119;
      g.box(.226,.23,v,v+.003,-.054,.055,pale);
    }
  }
  g.box(-.174,-.047,-.192,.003,-.098,-.093,warm);
  g.box(.063,.179,-.195,-.054,-.098,-.094,pale);
  for(let i=0;i<13;i++){
    const y=.048+.012*i;
    g.box(-.158,.124,y,y+.005,-.101,-.094,caseEdge);
  }
  g.box(-.008,.045,-.137,-.099,-.1,-.095,pale);
  for(let j=0;j<3;j++)g.box(.003,.039,-.129+.01*j,-.125+.01*j,-.101,-.10,cut);
  for(let x of [-.182,.18])for(let y of [-.226,.227])
    g.tube([x,y,-.091],[x,y,-.104],.011,pale,caseEdge,7);
  lens(g);
  panel(g);
  mount(g);
}

export function hallProjectors(g){
  for(const {x,y,h} of projectionUnits)projector(g.at(x,y,h));
}
