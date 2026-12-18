// White plaster wall at the turn into the career corridor. Five sheets over
// the shelving and two aligned rows of six over the narrow ledge. 0723
// 313.88–315.08. These are representative designs, drawn as vector paths.
import { ALLOY, paint } from "./campus3dTakiSpace.js";
import { white } from "./campus3dTakiJoinery.js";
import { printPanel } from "./campus3dTakiPrints.js";
import { supportWall } from "./campus3dTakiWorkPlan.js";

const base=paint(0xaaa9a3),paper=paint(0xf8f6ef),magnet=paint(0xbabcb9);

export function pinned(M,g,name,x,z,w=.418,h=.591){
  const l=x-w/2,r=x+w/2;
  g.plane(l,r,-.002,z,z+h,paper);
  printPanel(M,g,name,l,r,-.0035,z,z+h);
  for(const a of [l+.014,r-.014])g.plane(a-.005,a+.005,-.0045,z+h-.021,z+h-.01,magnet);
}
export function studyNotices(M,basePlan){
  const g=basePlan.at(supportWall,25.633,0,-Math.PI/2);
  g.box(0,5.638,-.011,.003,.002,.054,base);
  for(const [j,name] of ["career2","career5","forms","career4","career11"].entries()){
    const x=.585+(j%3)*.459,z=j<3?1.821:1.223;
    pinned(M,g,name,x,z,.435,j===1?.705:.588);
  }
  for(let j=0;j<12;j++){
    const x=3.063+(j%6)*.456,z=j<6?1.51:.897;
    pinned(M,g,"career"+j,x,z,.442,j===2?.69:.604);
  }
  pinned(M,g,"career9",4.431,.689,.294,.201);
}

const plaster=paint(0xf0eeeb),edge=paint(0xd2d4cc),grille=paint(0x56534f);
const ink=paint(0x302f31),red=paint(0x9e3c2e),bronze=paint(0xa19589,ALLOY);
const pi=Math.PI;
function returnDoor(M,g){
  const p=g.at(7.116,18.18,0,pi/2);
  p.box(-.829,.829,-.013,.024,2.255,2.987,ink);
  for(const x of [-.815,0,.813])p.box(x-.012,x+.012,-.031,-.014,2.259,2.995,grille);
  for(let i=0;i<23;i++){
    const z=2.262+i*.0315;
    p.face([-.82,-.038,z],[.82,-.038,z],[.82,-.014,z+.021],[-.82,-.014,z+.021],
      [0,-.66,.75],grille);
  }
  const door=g.at(8.055,16.187,0,pi);
  door.box(-.931,.917,-.075,.01,2.234,2.438,white);
  door.plane(-.911,.913,-.079,2.231,2.248,base);
  door.box(-.176,.175,-.089,-.003,2.791,2.985,plaster);
  printPanel(M,door,"exit",-.106,.106,-.092,2.793,2.983);
  door.box(-.856,-.806,-.055,.004,.744,.877,edge);
}
function control(g){
  g.box(-.092,.096,-.007,.002,1.337,1.447,plaster);
  g.plane(-.081,-.006,-.011,1.373,1.429,grille);
  g.plane(.032,.073,-.011,1.367,1.437,ink);
  for(let i=0;i<5;i++)g.plane(-.079+i*.014,-.068+i*.014,-.011,1.352,1.36,base);
  for(const x of [-.05,.05]){
    g.box(x-.031,x+.031,-.015,.003,1.173,1.281,plaster);
    g.plane(x-.019,x+.019,-.017,1.187,1.265,edge);
  }
}
function hallway(g){
  // Thermostats, the short floor guides and the side of the pier visible
  // through the two opening leaves. IMG_0723 at 372.295 and 374.91.
  for(const [x,d] of [[25.568,-1],[27.494,1]]){
    const p=g.at(x,23.741,0,d*pi/2);
    p.box(-.115,.115,-.032,.032,.002,2.604,plaster);
    control(g.at(x+.286*d,23.653));
    control(g.at(x+.286*d,23.817,0,pi));
    p.box(-.882,.88,-.134,.155,.005,.02,bronze);
    p.box(-.358,.358,-.155,.21,.014,.052,bronze);
    for(const y of [.13,.174]){
      p.box(.188,.391,y-.011,y+.011,.022,.058,bronze);
    }
  }
}
function corridorPosters(M,g){
  // Notice sheets form an irregular block with a white return at either end.
  const p=g.at(25.769,17.163,0,pi);
  p.box(.017,5.014,-.011,.018,.001,.061,base);
  p.box(.259,3.655,-.025,.026,.48,2.244,plaster);
  const q=p.at(0,-.025);
  const stack=[
    ["career1","career4","career6","flyer","career10","career2","listing","career0"],
    ["yellow","career9","listing","career8","career7","career6","study","peer"],
    ["world","orange","tokyo","career2","listing","voyage","career4","career6"]
  ];
  for(const [i,names] of stack.entries()){
    for(const [j,name] of names.entries()){
      const tall=i===2 && j===5;
      const h=tall?.703:name==="peer"?.284:.559;
      const x=.494+.416*j,top=2.229-i*.585;
      pinned(M,q,name,x,top-h,.403,h);
    }
  }
  p.plane(4.449,4.541,-.018,1.062,1.172,edge);
  for(const z of [1.084,1.145])p.plane(4.456,4.533,-.021,z,z+.018,red);
}
export function passageTrim(M,g){
  returnDoor(M,g);
  hallway(g);
  corridorPosters(M,g);
}
