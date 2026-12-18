// Study bar on the B1 atrium. The continuous top resolves into three
// and four folding desks viewed from the stair. All dimensions in metres.
import { ALLOY, BOARD, paint, FELT } from "./campus3dTakiSpace.js";
import { bentBack, white, rubber, steel, rounded, runTube } from "./campus3dTakiJoinery.js";
import { printPanel } from "./campus3dTakiPrints.js";
import { notebook, paperwork } from "./campus3dTakiOffice.js";
import { airCirculator } from "./campus3dTakiGallery.js";

const slate=paint(0x343334),black=paint(0x252622,ALLOY),dark=paint(0x23221e,BOARD);
const felt=paint(0x353431,FELT),plug=paint(0x171816),lead=paint(0x878682,ALLOY);
const milk=paint(0xeaeae6),powder=paint(0xdadbd6,ALLOY),silk=paint(0xbdbeba);
const red=paint(0x843826),ochre=paint(0xaf9151),blue=paint(0x243b66);

export function readingSteel(g,h,it){
  // The back is a short, dark curved board with visible fasteners. Both
  // pairs of slim steel legs splay towards the floor (1462 226.22).
  const back=it.back?paint(it.back,BOARD):dark;
  for(const s of [-1,1]){
    const x=.202*s;
    g.tube([x,-.222,.005],[x,-.171,.404],.0108,black,null,6);
    g.tube([x,.212,.005],[x,.163,.406],.0108,black,null,6);
    runTube(g,[[x,.159,.404],[x,-.112,.404],[x,-.149,.413],[x,-.166,.438],
      [x,-.187,h-.144],[x,-.211,h-.036]],.0112,black,6);
    for(const y of [-.222,.212])g.tube([x,y,.002],[x,y,.018],.0125,rubber,null,6);
    for(const z of [h-.113,h-.03])g.tube([x,-.2,z],[x,-.22,z],.0049,black,lead,5);
  }
  for(const y of [-.113,.129])g.tube([-.202,y,.4],[.202,y,.4],.012,black,null,6);
  rounded(g.at(0,.016),.391,.408,.035,.403,.018,dark,black);
  rounded(g.at(0,.016),.385,.395,.041,.42,.019,felt,felt);
  bentBack(g.at(0,.46),[[0,h-.151],[.004,h-.13],[.018,h-.016],[.022,h-.003],
    [.034,h],[.037,h-.015],[.02,h-.138],[.015,h-.151]],.69,.3,back,9);
}

function readingDesk(g,h,it,M){
  const j=it.variant;
  rounded(g,1.795,.463,.008,h-.021,.021,milk,slate,1);
  g.box(-.864,.864,-.207,-.172,h-.051,h-.02,black);
  g.box(-.847,.847,.144,.174,h-.056,h-.02,slate);
  g.box(-.82,.82,.121,.134,h-.315,h-.048,powder);
  g.box(-.819,.819,.116,.132,h-.319,h-.312,silk);
  for(const s of [-1,1]){
    const x=.84*s;
    const p=g.at(x,.003);
    for(const y of [-.218,.154])p.box(-.023,.023,y-.018,y+.023,0,.012,lead);
    p.box(-.032,.032,-.239,.187,.011,.026,powder);
    p.box(-.027,.027,-.223,.184,.026,.033,milk);
    p.box(-.024,.024,.076,.144,.026,h-.027,powder);
    p.box(-.021,.021,-.206,.181,h-.089,h-.037,powder);
    p.box(-.022,.022,-.169,-.109,h-.126,h-.046,black);
    p.tube([-.026,-.137,h-.072],[.027,-.137,h-.072],.008,lead,steel,6);
    g.box(x*.548-.106,x*.548+.106,-.224,-.206,h-.052,h-.018,black);
    for(const a of [-.06,0,.06]){
      const cx=x*.548+a;
      g.plane(cx-.017,cx+.017,-.2243,h-.048,h-.022,slate);
      for(const l of [-.006,.006])g.plane(cx+l-.0019,cx+l+.0019,-.2247,h-.042,h-.029,plug);
    }
  }
  const p=g.at(0,0,h+.001);
  if(j!==5){
    const x=[.551,-.328,.329,-.433,.402,0,-.537][j];
    notebook(M,p.at(x,-.018,0,j%2?.023:-.018),j!==3);
    runTube(p,[[x-.15,.01,.01],[x-.237,.043,.003],[x-.314,.013,.004],
      [x-.318,-.209,.006],[x-.29,-.254,-.105],[x-.186,-.267,-.218],
      [x-.057,-.258,-.184],[x,-.24,-.046]],.0037,slate,4);
  }
  if(j===0 || j===2 || j===4 || j===6)paperwork(M,p.at(j===6?.441:-.581,.038,0,.102),1);
  if(j===3 || j===1 || j===5){
    const bottle=j===5?slate:j===1?blue:silk;
    p.turn(j===5?.122:.575,.108,[[0,.031],[.008,.034,steel],[.193,.034,bottle],
      [.195,.035,lead],[.22,.032,bottle]],9,bottle);
  }
}

// The library-end rack is a light two-sided frame. The taller one on
// casters against the centre pier has a full black panel and a name strip.
function shelf(g,h,it,M){
  const cart=it.style==="travelRack",r=cart?.396:.366,n=cart?6:5;
  const accent=cart?slate:lead,z0=cart?.168:.098;
  const y=z=>-.179+.222*z,top=h-.074;
  for(const s of [-1,1]){
    const x=s*r;
    g.box(x-.017,x+.017,-.191,.209,.038,.061,lead);
    g.tube([x,-.171,.047],[x,y(h),h],.014,steel,powder,6);
    g.tube([x,.195,.046],[x,y(.855),.864],.011,steel,null,6);
    if(cart)for(const b of [-.164,.179])g.tube([x-.016,b,.026],[x+.016,b,.026],.024,black,slate,7);
    else for(const b of [-.162,.169])g.box(x-.012,x+.012,b-.016,b+.014,0,.041,silk);
  }
  if(cart) {
    g.face([-r,y(.051),.051],[r,y(.051),.051],[r,y(h),h],[-r,y(h),h],[0,-.976,.216],slate);
    g.plane(-.299,.289,y(top)-.051,top-.014,h-.009,white);
    g.plane(-.246,.066,y(top)-.052,top+.012,h-.02,slate);
    g.plane(.143,.275,y(top)-.052,top+.011,h-.018,ochre);
  }
  const dz=(top-z0)/n;
  const covers=["orange","flyer","green","guide","yellow","cyan"];
  for(let j=0;j<n;j++){
    const z=z0+j*dz,b=y(z)-.06;
    g.box(-r,r,b-.013,b+.057,z-.014,z,accent);
    for(let i=0;i<3;i++){
      const x=(i-1)*(cart?.249:.228);
      const tile=covers[(i*7+j*5+(cart?0:4))%6];
      const y0=b+.006,th=dz+.025;
      if(j===0 && cart && i===2)continue;
      g.face([x-.108,y0,z],[x+.108,y0,z],[x+.108,y0+.222*th,z+th],
        [x-.108,y0+.222*th,z+th],[0,-.976,.216],white);
      printPanel(M,g,tile,x-.105,x+.105,y0-.001,z+.005,z+th-.003,.222*(th-.008));
      if(cart && j%2===0)g.box(x-.109,x+.106,b-.014,b-.001,z+.015,z+.036,i===1?red:ochre);
    }
    g.tube([-r,b-.009,z+.068],[r,b-.009,z+.068],.006,steel,null,6);
  }
}

export const readingFittings={readingSteel,readingDesk,readingFan:airCirculator,libraryRack:shelf,travelRack:shelf};
