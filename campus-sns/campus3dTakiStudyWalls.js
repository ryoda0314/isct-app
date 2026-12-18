// Fixed details around Attic Lab. A/B coordinates shared with the walk
// plan, including the inset on the west side of the utility core.
import { plazaSpace,paint,ALLOY,SHADE,CEMENT } from "./campus3dTakiSpace.js";
import { lettering } from "./campus3dTakiLetters.js";
import { steel,rubber,runTube } from "./campus3dTakiJoinery.js";
import { printPanel } from "./campus3dTakiPrints.js";
import { sockets } from "./campus3dTakiGallery.js";

const silver=paint(0xcacbc9,ALLOY),cord=paint(0xbab4a8);
const plaster=paint(0xecebe6),milk=paint(0xe5e5e2),edge=paint(0x949390);
const warm=paint(0xe0ded5),iron=paint(0x605f62,ALLOY);
const lime=paint(0x5d7146),matte=paint(0x332f2b);
const pi=Math.PI;

function shadePanels(M,g,zf){
  // 0723 204.70–211.19 and 132.56, 1080 12.61, 27.50 and 41.82.
  // The first two have a narrow bright slit between the rollers. The
  // third bay has a clear view. The east set is raised after dark.
  const panes=[[.844,4.056],[6.1,10.73],[13.31,17.73],[20.34,23.66]];
  const fabric=M.glassy && plazaSpace(M.glassy,zf);
  for(const [j,[lo,hi]] of panes.entries()){
    const mid=(lo+hi)/2;
    g.box(lo,hi,.352,.443,2.518,2.559,silver);
    g.box(lo,hi,.37,.422,2.507,2.525,iron);
    g.box(lo,hi,.344,.416,.231,.246,milk);
    for(const x of [lo+.026,hi-.026]){
      g.box(x-.014,x+.014,.337,.396,.237,2.501,steel);
    }
    for(let i=0;i<2;i++){
      const x=i?mid+.017:lo+.027,X=i?hi-.027:mid-.017;
      g.tube([x,.404,2.491],[X,.404,2.491],.025,warm,iron,9);
      if(!fabric || j===2)continue;
      const low=j===0?.019:j===1?.109:.093;
      // Two separate faces: the narrow weighted bar moves out of view
      // together with the fabric. Coloured in the material, not the sky.
      const face=(a,b,col)=>fabric.face([X,.417,a],[x,.417,a],[x,.417,b],[X,.417,b],
        [0,1,0],paint(col,SHADE));
      face(low+.017,2.487,j===0?0xf1f1ef:0xeeefef);
      face(low,low+.017,0x8a8981);
    }
    const x=hi-.052;
    for(const d of [0,.027])g.tube([x,.42+d,2.507],[x,.42+d,.923],.003,cord,null,4);
    g.tube([x,.42,.923],[x,.447,.923],.0048,cord,null,5);
    g.box(x-.006,x+.007,.414,.453,.898,.922,milk);
    if(j===2 || j===3)g.box(mid-.008,mid+.008,.334,.373,.244,2.489,edge);
  }
  // Pull chain on the west jamb above the storage aisle.
  for(const y of [4.674,4.699])g.tube([.278,y,2.188],[.278,y,.682],.0035,cord,null,4);
  g.tube([.278,4.674,.682],[.278,4.699,.682],.004,cord,null,5);
}

function serviceWall(M,g){
  const p=g.at(0,2.739);
  p.box(1.886,7.27,-.021,.013,.004,.062,steel);
  // At 208.07 the equipment panel and the latch are behind the third
  // chair, the flush door just to their right.
  const r=p.at(5.105,0);
  r.box(-.502,.502,-.011,.013,0,1.224,edge);
  for(const x of [-.241,.259])r.box(x-.244,x+.238,-.015,-.008,.013,1.215,plaster);
  r.tube([.284,-.018,1.047],[.284,-.035,1.047],.058,rubber,paint(0xb42d25),15);
  r.tube([.284,-.034,1.047],[.284,-.045,1.047],.027,paint(0x8a362e),paint(0x642b25),12);
  printPanel(M,r,"extinguisher",-.413,-.103,-.018,.895,1.101);
  const d=p.at(6.365,0);
  d.box(-.466,.466,-.012,.017,.002,2.149,edge);
  d.box(-.455,.455,-.02,-.009,.012,2.122,plaster);
  for(const x of [-.473,.474])d.box(x-.016,x+.016,-.046,.007,0,2.15,milk);
  d.box(-.477,.477,-.045,.006,2.124,2.151,warm);
  d.box(-.386,-.349,-.076,-.015,.881,.926,steel);
  d.box(-.386,-.255,-.085,-.072,.892,.91,silver);
  printPanel(M,d,"caution",-.139,.132,-.023,1.21,1.396);
  d.box(-.119,.119,-.044,.011,2.318,2.505,milk);
  d.box(-.008,.008,-.023,.012,2.467,3.476,silver);
  printPanel(M,d,"exit",-.083,.083,-.046,2.328,2.495);
  for(const x of [2.172,3.841]){
    p.box(x-.003,x+.004,-.003,.001,.052,2.21,edge);
  }
  p.box(2.172,3.841,-.004,0,2.202,2.211,edge);
  // Narrow gap to the cabinet. The cord coils on the floor, away from
  // the seat footprint, as seen when entering from the north at 199.36.
  const a=g.at(.287,5.874,0,pi/2);
  sockets(a.at(0,-.032,.157),2);
  a.box(.006,.042,-.091,-.026,.157,.192,rubber);
  runTube(a,[[.028,-.09,.168],[.02,-.109,.056],[.044,-.237,.009],[.017,-.4,.006],
    [.087,-.498,.007],[.142,-.451,.006],[.104,-.383,.006],[-.02,-.458,.008],
    [-.13,-.698,.007],[-.039,-1.01,.01],[-.009,-1.024,.621]],.004,matte,5);
  // A light folding stand leans by the tall whiteboard. IMG_1080 59.57.
  const pole=g.at(7.366,5.375,0,pi/2);
  pole.tube([0,-.052,.013],[0,.014,.789],.009,lime,milk,6);
  for(const s of [-1,1])pole.tube([0,-.044,.243],[.074*s,-.066,.015],.008,lime,null,6);
  pole.box(-.077,.077,-.084,-.008,.005,.039,lime);
  pole.box(-.052,.052,-.086,-.063,.014,.047,matte);
}

function ceiling(g) {
  // Concrete strips in the west return and the light duct behind the
  // window line, rather than a second suspended ceiling over the room.
  g.box(.231,1.915,.365,7.19,3.461,3.475,paint(0x85827b,CEMENT));
  for(const y of [2.713,4.889,6.846]){
    g.box(.234,1.912,y-.19,y+.19,2.762,3.483,plaster);
  }
  g.box(1.581,27.201,.686,1.074,3.154,3.466,milk);
  for(let x=2.093;x<26.9;x+=1.836){
    g.box(x-.012,x+.012,.672,1.084,3.135,3.458,silver);
  }
  g.box(1.937,25.442,1.709,1.792,3.278,3.37,silver);
  for(let x=2.824;x<26.3;x+=3.468){
    g.tube([x,1.752,3.374],[x,1.752,3.49],.011,iron,null,5);
    g.tube([x,2.68,3.297],[x,4.396,3.297],.081,silver,null,9);
  }
}

export function studyDetails(M,g,zf){
  shadePanels(M,g,zf);
  serviceWall(M,g);
  ceiling(g);
  // 1080 03.12 and 1067 24.59: grey lettering on the pier and white
  // lettering across the glass, reversed when seen from inside.
  lettering(g.at(13.769,6.126,1.591),"ATTIC STUDIO",.669,.079,paint(0x99978f),.0044);
  lettering(g.at(22.657,6.047,1.634),"ATTIC OFFICE",.868,.108,paint(0xf8f9f3),.0063);
  printPanel(M,g.at(12.892,6.565),"comments",-.115,.115,-.003,1.479,1.62);
}
