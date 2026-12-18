// The north reading gallery, opposite the glass studio partitions.
// IMG_0723 at 161–176 s, IMG_1080 at 68–82 s and IMG_1067 at 42–53 s.
// All details including lamp grilles, power rails and paper are geometry.
import { paint, ASH, ALLOY } from "./campus3dTakiSpace.js";
import { steel, black, white, rubber, rounded, runTube } from "./campus3dTakiJoinery.js";
import { galleryPly, ashArm, wovenRed, ashSwivel } from "./campus3dTakiChairs.js";
import { printPanel, printTop } from "./campus3dTakiPrints.js";
import { notebook } from "./campus3dTakiOffice.js";

const pale=paint(0xe4ca94,56),edge=paint(0xb18856,ASH),wood=paint(0xcfad71,ASH);
const grey=paint(0xbcbab6),milk=paint(0xe4e5de),ivory=paint(0xf4f4f0),cable=paint(0xc4c4bd);
const sand=paint(0xcbb697),cardboard=paint(0xbca681),lead=paint(0x777775,ALLOY);
const pen=paint(0x26375c),silver=paint(0xc8cbce,ALLOY),powder=paint(0xf1eeea,ALLOY);

export function sockets(g,n=3) {
  const s=.046,k=s*n*.5+.007;
  g.box(-k,k,0,.041,0,.044,white);
  for(let j=0;j<n;j++){
    const x=s*(j-(n-1)*.5);
    g.plane(x-.019,x+.019,-.0005,.004,.04,milk);
    for(const dx of [-.006,.006])g.plane(x+dx-.002,x+dx+.002,-.001,.015,.031,black);
  }
}

function galleryTop(g,z,it,M) {
  // The thin, continuous shelf is supported by white rectangular hoops,
  // alternating with straight pins. The clear east portion stays empty.
  const start=-8.764,step=17.528/17;
  for(let j=0;j<17;j++){
    const x=start+step*j;
    g.box(x+.001,x+step-.001,-.256,.256,z-.019,z-.003,edge);
    g.box(x+.001,x+step-.001,-.256,.256,z-.003,z,pale);
    if(j===0)continue;
    g.box(x-.012,x+.012,-.231,-.208,.013,z-.018,white);
    if(j%2){
      g.box(x-.012,x+.012,.216,.24,.012,z-.018,white);
      g.box(x-.012,x+.012,-.231,.24,.004,.023,white);
    }
    if(j%2===0 && j<16){
      sockets(g.at(x+.178,.186,z),3);
      runTube(g,[[x+.108,.211,z+.019],[x+.059,.225,z+.019],
        [x+.016,.271,z+.016],[x+.016,.27,z-.166]],.004,cable,4);
    }
  }
  g.box(8.694,8.721,-.225,-.19,.003,z-.018,white);
  g.box(8.694,8.721,-.222,.245,.002,.027,white);
  // A sparse scattering of study materials. Screen art contains no
  // photographed text or personal information.
  for(const [x,turn] of [[-8.32,-.071],[-1.927,.09],[1.104,-.088],[6.406,.014]]){
    notebook(M,g.at(x,.055,z,turn));
  }
  for(const x of [-5.028,-.727,2.528]){
    const a=g.at(x,.001,z,.14);
    a.box(-.102,.102,-.137,.143,0,.016,ivory);
    printTop(M,a,"forms",-.101,.101,-.137,.143,.0175);
    a.tube([.092,-.083,.02],[.106,.078,.02],.005,pen,null,6);
  }
  for(const x of [-2.336,1.601,2.948,4.991]){
    const r=g.at(x,.105,z);
    r.turn(0,0,[[0,.03],[.011,.037,steel],[.19,.036,x<0?black:lead],
      [.202,.031,steel],[.222,.033,black]],10,black);
  }
}

function galleryDesk(g,h,it,M){
  const a=.3265,b=.289;
  g.box(-a,a,-b,b,h-.022,h-.003,edge);
  g.box(-a,a,-b,b,h-.003,h,pale);
  g.box(-.18,.18,-.180,.180,.002,.018,milk);
  g.box(-.084,.084,-.085,.085,h-.039,h-.022,milk);
  g.tube([0,0,.017],[0,0,h-.037],.024,powder,null,8);
  const r=g.at(0,0,h,.091);
  if(it.variant===0)notebook(M,r);
  if(it.variant===1){
    rounded(r,.331,.224,.009,0,.014,silver,lead,2);
    r.box(-.018,.018,-.009,.009,.014,.0149,grey);
  }
  if(it.variant===2){
    for(const s of [-1,1]){
      const x=.098*s;
      r.box(x-.097,x+.097,-.123,.13,0,.009,ivory);
      printTop(M,r,"forms",x-.096,x+.096,-.122,.129,.01);
    }
    r.tube([-.042,-.091,.014],[.035,.048,.014],.0047,pen,null,5);
  }
}

export function airCirculator(g,h) {
  g.turn(0,0,[[.002,.123],[.011,.138,grey],[.046,.14,milk],[.06,.13,white],
    [.067,.084,ivory],[.068,.028,milk]],18,milk);
  g.box(-.016,.016,-.124,-.114,.06,.064,black);
  for(let j=-2;j<=2;j++)g.box(.013*j-.004,.013*j+.004,-.102,-.094,.064,.065,grey);
  g.tube([0,.02,.059],[0,.02,h-.127],.024,white,null,9);
  const z=h-.134,t=.188,c=Math.cos(t),s=Math.sin(t);
  const p=(x,y,d)=>[x,c*y+s*d,z-s*y+c*d];
  g.tube(p(0,.095,0),p(0,.041,0),.058,white,null,14);
  g.tube(p(0,.079,0),p(0,-.02,0),.118,milk,grey,21);
  g.tube(p(0,.069,0),p(0,.092,0),.101,grey,milk,18);
  // Front guard bows around the impeller. Thin radial wires alternate
  // with a solid central hub and white perimeter ring.
  const ring=(i,r,y)=>p(Math.cos(i)*r,y,Math.sin(i)*r);
  for(let j=0;j<28;j++){
    const a=2*Math.PI*j/28,b=a+2*Math.PI/28;
    const p0=ring(a,.114,-.029),p1=ring(a,.031,-.077);
    g.tube(p0,p1,.0024,white,null,4);
    g.tube(p0,ring(b,.114,-.029),.005,ivory,null,4);
    g.tube(ring(a,.071,-.057),ring(b,.071,-.057),.0017,milk,null,4);
    if(j%4===0)g.face(ring(a,.02,-.031),ring(a+.56,.111,-.024),
      ring(a+1.09,.098,-.025),ring(a+.55,.024,-.027),[0,-c,s],cable);
  }
  g.tube(p(0,-.026,0),p(0,-.078,0),.033,milk,white,12);
  g.tube(p(0,-.078,0),p(0,-.081,0),.014,white,grey,8);
}

function coatRack(g){
  for(let i=0;i<3;i++){
    const x=(i-1)*.994;
    const p=g.at(x,0,0);
    for(const s of [-1,1]){
      const a=.459*s;
      runTube(p,[[a,-.284,.041],[a,-.061,1.892],[a,-.048,1.918],
        [a,.042,1.918],[a,.055,1.889],[a,.284,.041]],.014,grey,6);
      for(const y of [-.269,.269]){
        p.box(a-.021,a+.021,y-.026,y+.026,.011,.062,steel);
        p.tube([a-.02,y,.029],[a+.02,y,.029],.028,black,black,7);
      }
    }
    p.box(-.483,.483,-.268,.265,.116,.144,pale);
    p.box(-.434,.434,-.246,.246,.144,.452,wood);
    p.box(-.426,.426,-.247,-.245,.15,.449,pale);
    p.box(-.451,.451,-.067,.067,1.739,1.763,wood);
    p.tube([-.45,.021,1.68],[.45,.021,1.68],.015,lead,null,7);
    for(let j=0;j<10;j++){
      const a=(j-4.5)*.086;
      p.box(a-.006,a+.006,.015,.026,1.68,1.741,lead);
    }
    if(i!==1){
      for(const z of [.844,1.235]){
        const d=.256-z*.086;
        p.box(-.449,.449,-d,d,z-.016,z+.006,pale);
      }
    }else{
      for(const x of [-.274,-.201,-.112,.299]){
        runTube(p.at(x,.021,1.68,x*.71),[[.018,0,-.04],[.023,0,.011],
          [0,0,.023],[-.017,0,.009],[0,0,-.052],[0,-.161,-.154],
          [0,.161,-.154],[0,0,-.052]],.007,x<-.15?edge:black,5);
      }
    }
  }
}

function flatCart(g){
  g.box(-.34,.34,-.46,.46,.095,.132,lead);
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=.26*s,y=.36*t;
    g.tube([x-.022,y,.053],[x+.022,y,.053],.049,black,steel,8);
    g.box(x-.024,x+.024,y-.022,y+.022,.056,.105,steel);
  }
  for(let j=0;j<4;j++){
    const z=.14+.047*j;
    g.box(-.351,.351,-.413,.413,z,z+.017,grey);
    for(const x of [-.266,.266])g.tube([x,-.398,z+.03],[x,.398,z+.03],.011,steel,null,6);
  }
}

function spareBox(g){
  g.box(-.208,.208,-.36,.36,.001,.019,sand);
  for(const s of [-1,1]){
    g.box(.206*s-.004,.206*s+.004,-.36,.36,0,.419,cardboard);
    g.box(-.208,.208,.356*s-.004,.356*s+.004,0,.419,sand);
    g.box(.199*s-.004,.199*s+.004,-.36,.36,.418,.541,sand);
  }
}

function stickerPoll(g,h,it,M){
  const a=g.at(0,0,0,Math.PI);
  a.box(-.317,.317,-.051,.015,.012,.882,cardboard);
  printPanel(M,a,"poll",-.312,.312,-.053,.027,.878);
}

export const galleryFittings={
  galleryPly,ashArm,wovenRed,ashSwivel,galleryTop,galleryDesk,airCirculator,
  coatRack,flatCart,spareBox,stickerPoll
};

export function galleryDetails(M,g){
  // Slim frame of the sliding partitions and the upper solid spandrel.
  for(const [x0,x1] of [[13.52,20.75],[20.75,25.41]]){
    g.box(x0,x1,11.179,11.325,2.57,3.498,milk);
    g.box(x0,x1,11.207,11.287,2.536,2.572,grey);
    g.box(x0,x1,11.196,11.303,.004,.017,steel);
    for(const x of [x0,x1])g.box(x-.015,x+.015,11.185,11.3,.015,2.54,lead);
    const n=Math.round((x1-x0)/1.22);
    for(let i=1;i<n;i++){
      const x=x0+(x1-x0)*i/n;
      g.box(x-.003,x+.003,11.245,11.256,.014,2.54,steel);
    }
  }
  // White extension boards along the base of the glass. Keep the
  // wires close to the fan, outside the clear centre of the aisle.
  for(const [x,dir] of [[14.704,1],[18.316,-1],[21.072,1],[24.399,-1]]){
    runTube(g,[[x,11.441,.019],[x+.095*dir,11.386,.009],
      [x+.139*dir,11.338,.009],[x+.325*dir,11.326,.009],
      [x+.481*dir,11.364,.009],[x+.656*dir,11.346,.009]],.005,grey,4);
    const a=g.at(x+.78*dir,11.34);
    a.box(-.133,.133,-.025,.025,.002,.029,white);
    for(let j=0;j<4;j++)a.box(-.09+j*.058,-.065+j*.058,-.008,.008,.029,.031,steel);
  }
  printPanel(M,g.at(13.853,12.946),"flyer",-.074,.074,-.003,1.348,1.568);
  g.box(26.574,26.872,15.248,15.266,.87,1.076,white);
  printPanel(M,g,"extinguisher",26.574,26.872,15.246,.87,1.076);
  for(const [x,y] of [[13.86,13.49],[20.74,13.49]]){
    g.box(x+.246,x+.293,y-.041,y+.04,.005,3.433,grey);
    g.box(x+.261,x+.271,y+.017,y+.041,.002,3.424,lead);
  }
}
