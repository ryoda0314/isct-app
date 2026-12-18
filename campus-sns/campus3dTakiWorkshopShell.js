// The workshop can be partitioned into two rooms. In the two walks
// used for the seating plan both partitions are parked. IMG_0723 at
// 601.8 s provides the closed position and confirms the line of the rail.
import { plazaSpace, paint, ALLOY, LCD } from "./campus3dTakiSpace.js";
import { steel, black, rubber, rounded, runTube } from "./campus3dTakiJoinery.js";
import { printPanel } from "./campus3dTakiPrints.js";

const half=Math.PI/2;
const paper=paint(0xf8f8f8),milk=paint(0xf0f0f0),white=paint(0xebeae9);
const dove=paint(0xd6d6d4),trim=paint(0x9e9f9c),iron=paint(0x686968,ALLOY);
const alloy=paint(0xadadab,ALLOY),ceramic=paint(0x4d5054),lens=paint(0x1d283b,ALLOY);
const sky=paint(0x8996a7,LCD),reflector=paint(0xd3dce7,ALLOY);

// IMG_1462 137.85–142.69 s. Count only the real framing in front
// of the reflected luminaires. Four narrow bays west of the pier,
// three to its east. The hall is one level below the outside garden.
function windowBay(g,stations){
  const lo=stations[0],hi=stations[stations.length-1];
  g.box(lo-.04,hi+.04,.025,.147,0,.039,iron);
  g.box(lo-.042,hi+.042,.026,.162,2.478,2.546,iron);
  g.box(lo-.054,hi+.054,.018,.193,2.535,2.84,white);
  g.box(lo,hi,.073,.124,2.457,2.483,trim);
  stations.forEach((x,i)=>{
    const end=i===0 || i===stations.length-1;
    const d=end ? .042 : .026;
    g.box(x-d,x+d,.027,.147,.035,2.483,iron);
    g.box(x-d+.004,x+d-.004,.148,.153,.04,2.476,end?steel:alloy);
    if(!i)return;
    const a=stations[i-1]+.021,b=x-.021;
    for(const u of [a,b])g.box(u-.011,u+.011,.045,.069,.037,2.475,rubber);
    g.face([b,.05,.029],[a,.05,.029],[a,.05,2.48],[b,.05,2.48],[0,1,0],sky);
    const n=Math.max(2,Math.round((b-a)/.45));
    for(let j=0;j<n;j++){
      const k=a+(j+.5)*(b-a)/n;
      // Slim markings on the glass, slightly inclined to the transom.
      g.face([k+.067,.054,.982],[k-.067,.054,1.011],[k-.067,.054,1.015],
        [k+.067,.054,.986],[0,1,0],dove);
    }
  });
}

function eastDoor(M,g){
  // Recess the door between the returned edges of the dry lining.
  g.box(-.51,.51,-.012,-.001,.004,2.131,trim);
  g.box(-.503,.503,-.02,-.011,.015,2.123,white);
  g.box(-.516,-.503,-.084,-.012,.006,2.13,dove);
  g.box(.503,.516,-.084,-.012,.006,2.13,dove);
  g.box(-.516,.516,-.084,-.012,2.122,2.137,trim);
  g.box(-.466,-.421,-.032,-.019,.909,1.044,alloy);
  g.tube([-.444,-.03,.969],[-.444,-.074,.969],.018,steel,alloy,9);
  g.tube([-.459,-.076,.969],[-.333,-.076,.969],.011,alloy,steel,7);
  g.box(-.091,.091,-.124,-.081,2.441,2.615,steel);
  printPanel(M,g,"exit",-.079,.079,-.126,2.453,2.603);
}

function westPanels(g,M){
  g.box(-.004,13.7,-.021,-.003,.06,2.731,milk);
  g.box(0,13.703,-.028,.003,.002,.053,white);
  g.box(0,13.702,-.025,.001,.053,.061,trim);
  for(const x of [6.679,11.732,12.921,12.973]){
    g.box(x-.004,x+.004,-.032,-.019,0,2.727,trim);
  }
  // Tall flush panel beside the opening. The two small placards
  // and handle are left of the joint as seen from the piano.
  g.box(11.778,12.889,-.031,-.016,.003,2.721,iron);
  g.box(11.785,12.883,-.039,-.03,.011,2.708,milk);
  g.box(11.812,11.872,-.045,-.039,1.002,1.213,dove);
  runTube(g,[[11.842,-.044,1.127],[11.842,-.106,1.127],
    [11.842,-.106,1.242],[11.842,-.043,1.242]],.013,rubber,8);
  g.tube([11.79,-.084,1.229],[11.84,-.084,1.229],.009,black,rubber);
  g.box(11.525,11.688,-.046,-.02,1.048,1.174,dove);
  for(const x of [11.576,11.639])g.box(x-.03,x+.03,-.051,-.043,1.067,1.156,milk);
  g.box(11.513,11.682,-.027,-.021,1.328,1.516,paper);
  printPanel(M,g,"workshopSlip",11.516,11.678,-.029,1.33,1.514);
  g.box(11.668,11.76,-.028,-.021,2.194,2.251,steel);
  g.plane(11.673,11.755,-.03,2.198,2.247,paper);
  g.box(.292,.437,-.035,-.021,1.063,1.237,dove);
  g.plane(.317,.409,-.036,1.094,1.213,paper);
}

export function workshopWalls(M,z,f){
  const g=plazaSpace(M.m,z);
  if(f.workshopGlazing){
    windowBay(g,[14.166,15.037,16.743,18.442,20.216]);
    windowBay(g,[20.987,22.341,23.904,25.165]);
    g.box(20.264,20.938,.024,.178,.004,2.836,milk);
    g.box(14.07,25.528,.026,.195,2.826,3.193,white);
  }
  westPanels(g.at(14.077,0,0,half),M);
  for(const y of [.874,7.444])eastDoor(M,g.at(25.519,y,0,-half));
  for(const [a,b] of [[.018,.358],[1.39,6.928],[7.96,13.694]]){
    g.box(25.435,25.522,a,b,.027,2.767,milk);
    g.box(25.433,25.522,a,b,0,.049,dove);
  }
  for(const y of [.874,7.444])g.box(25.435,25.522,y-.517,y+.517,2.137,2.765,milk);
  g.box(25.441,25.519,.017,13.69,2.764,3.193,milk);
}

// Three mounts. The two shorter bodies are aimed toward the lecterns.
// The third is turned through a right angle. The housings hang upside
// down, with the filters and power leads on the upper face.
function projector(g,big=false){
  const w=big ? .531 : .47,d=big ? .446 : .384,h=big ? .198 : .143;
  const a=w/2,b=d/2,mount=big ? .687 : .558;
  rounded(g,w-.01,d-.01,.021,0,.012,white,white);
  rounded(g,w,d,.024,.012,h-.024,milk,milk);
  rounded(g,w-.005,d-.005,.024,h-.012,.012,dove,trim);
  g.plane(-a+.034,.026,-b-.002,.021,h-.025,ceramic);
  for(let j=0;j<12;j++){
    const x=-a+.041+j*(a-.025)/12;
    g.plane(x,x+.006,-b-.004,.021,h-.024,trim);
  }
  const x=a-.102;
  for(const [r,y,u,c,k] of [[.057,-b,-b-.026,ceramic,rubber],[.048,-b-.026,-b-.031,black,lens],
      [.031,-b-.031,-b-.033,lens,lens]]){
    g.tube([x,y,h*.5],[x,u,h*.5],r,c,k,14);
  }
  g.tube([x+.014,-b-.033,h*.5+.016],[x+.014,-b-.035,h*.5+.016],.005,lens,reflector);
  // The dark grille is quite legible from outside the room.
  for(const s of [-1,1]){
    const p=g.at(a*s,0,0,s*half);
    p.plane(-b+.038,b-.039,-.002,.017,h-.028,ceramic);
    for(let j=0;j<14;j++){
      const y=-b+.042+(d-.08)*j/14;
      p.plane(y,y+.005,-.003,.017,h-.028,steel);
    }
    p.plane(-b+.032,b-.029,-.004,h*.5,h*.5+.004,trim);
  }
  g.box(-a+.084,a-.082,-.084,.096,h,h+.026,ceramic);
  g.tube([0,0,h+.02],[0,0,mount],.031,alloy,null,10);
  g.box(-.105,.105,-.072,.072,mount-.023,mount,steel);
  for(const s of [-1,1])runTube(g,[[s*.142,.043,h+.007],[s*.102,.07,h+.053],
    [s*.044,.063,h+.064],[s*.021,.042,h+.084],[s*.022,.035,mount-.013]],.009,rubber,5);
}

function speaker(g,x,y){
  g.tube([x,y,3.2],[x,y,3.092],.031,alloy,null,7);
  g.turn(x,y,[[2.906,.012],[2.906,.084,trim],[2.9,.104,white],
    [2.921,.112,white],[3.061,.088,milk],[3.097,.052,white],[3.097,.029,steel]],12);
  g.tube([x,y,2.914],[x,y,2.905],.083,dove,dove,12);
  g.tube([x+.067,y,2.91],[x+.067,y,2.9],.009,white,milk);
}

function rail(g,x0,x1,y){
  g.box(x0,x1,y-.061,y+.061,2.735,2.802,white);
  g.box(x0,x1,y-.013,y+.013,2.731,2.736,ceramic);
  for(let x=x0+.037;x<x1;x+=1.714){
    g.box(x-.024,x+.024,y-.048,y+.048,2.794,3.19,dove);
  }
}

export function workshopCeiling(g,lightLine){
  // IMG_1462, 57.10, 61.09 and 138.76 s. The previous 2.035 m pitch
  // placed the end ribs over the head of the window and the entrance.
  for(const y of [1.39,3.12,4.86,6.70,8.55,10.32,12.045]){
    g.box(14.068,25.507,y-.091,y+.091,2.837,3.202,milk);
    lightLine(g,14.168,25.394,y+.244,3.056,3.193);
    for(const x of [15.039,24.512]){
      g.tube([x,y-.095,3.035],[x,y-.245,3.035],.022,steel,iron);
    }
  }
  rail(g,14.089,25.47,6.712);
  rail(g,14.067,25.478,13.445);
  g.box(14.124,14.22,.119,13.43,2.735,2.803,milk);
  g.box(14.168,14.186,.121,13.44,2.732,2.736,iron);
  for(const y of [2.521,5.2,9.313,12.246]){
    for(const x of [16.31,19.461,22.742])speaker(g,x,y);
  }
  for(const y of [2.676,9.56])projector(g.at(18.639,y,2.637,-half));
  projector(g.at(19.446,5.918,2.508),true);
  g.box(20.487,20.654,6.08,6.157,3.155,3.194,iron);
  g.tube([20.57,6.11,3.181],[20.57,6.11,3.043],.022,steel);
  g.tube([20.57,6.067,3.052],[20.57,6.163,3.063],.041,ceramic,rubber,9);
  for(const y of [1.49,4.96,8.65,12.145]){
    for(const x of [14.666,17.371,20.911,23.666]){
      g.tube([x,y-.016,3.019],[x,y+.027,3.019],.023,dove,ceramic,8);
    }
  }
}
