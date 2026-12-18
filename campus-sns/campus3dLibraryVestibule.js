import { paint, SATIN, LINO, LENS, PAPER, castWall, readingGlass } from "./campus3dLibraryFinish.js";
import { fixtureAxes, nickel, glint, shade, dark, white } from "./campus3dLibraryDesks.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";
import { libraryName } from "./campus3dLibraryHallLetters.js";
import { monitor, leafletShelf, notices } from "./campus3dLibraryHallDisplay.js";
import { liftDirectory } from "./campus3dLibraryDirectory.js";
import { cabinet } from "./campus3dLibraryHallCase.js";

const black=paint(0x252729),steel=paint(0x7c8182,SATIN),silk=paint(0x999d9c);
const paper=paint(0xfefcf7),amber=paint(0xd9bc71),light=paint(0xeafde7,LENS);
const panel=paint(0x868d8b,LINO),background=paint(0xa19f8f);
const grey=paint(0xb1aba1,LINO),mat=paint(0x8c887e,LINO);
const narrow=paint(0x666868),signal=paint(0x318652,PAPER);

function glazing(M,g,x,y,h){
  // Back wall, shadow gap, joint and clear inner skin. A framed access
  // door is visible between the column and the first shelf, at 612.40.
  g.box(-x,x,y-.024,y,0,h,background);
  g.box(-x,x,-y+.017,y,.006,.036,steel);
  g.box(-x,x,-y+.017,y,h-.036,h,shade);
  for(const s of [-2.591,-1.609,-.661]){
    g.box(s-.019,s+.019,-y+.012,.02,.02,h-.017,nickel);
    g.plane(s-.017,s-.009,-y+.011,.034,h-.034,glint);
  }
  const frame=[-x,-3.89,-2.591,-1.609,-.661,.781,2.194,3.619,x];
  for(let i=1;i<frame.length;i++){
    const l=frame[i-1],r=frame[i];
    if(i>1)g.plane(l-.004,l+.004,-y+.014,.028,h-.024,dark);
    const out=[[l,.025],[r,.025],[r,h-.025],[l,h-.025]];
    M.glassy?.quad(out.map(([a,z])=>g.pt([a,-y+.009,z])),g.world([0,-1,0]),readingGlass.plain);
  }
  g.box(-1.568,-.681,-y+.003,-y+.046,2.335,2.471,steel);
  g.box(-1.568,-.681,-y-.009,-y+.046,0,.051,glint);
  g.box(-.812,-.728,-y-.024,-y+.008,.997,1.163,nickel);
  g.tube([-.856,-y-.04,1.085],[-.756,-y-.04,1.085],.012,steel,glint,9);
  g.plane(-1.327,-1.103,-y+.002,1.111,1.251,paper);
  for(let i=0;i<4;i++)g.plane(-1.306,-1.121-.013*(i%3),-y,1.137+i*.024,1.14+i*.024,narrow);
}

function panelBank(g,x,y,h){
  g.box(-x,x,-y+.014,y-.002,.018,h,black);
  const cells=4;
  for(let i=0;i<cells;i++){
    const u=-x+2*x*i/cells+.019,v=-x+2*x*(i+1)/cells-.011;
    g.box(u,v,-y,-y+.021,.056,h-.019,panel);
    for(const z of [.081,.116]){
      g.plane(v-.065,v-.015,-y-.002,z,z+.024,paper);
      g.plane(v-.061,v-.023,-y-.0027,z+.011,z+.014,narrow);
    }
    g.box(v-.114,v+.008,-y+.024,y,0,.025,black);
  }
}

function umbrellaStand(g,x,y,h){
  for(const u of [-x+.017,x-.017]){
    g.box(u-.014,u+.014,-y,y,.007,.037,glint);
    g.box(u-.011,u+.011,-.007,.015,.026,h-.026,nickel);
  }
  g.box(-x,x,-.013,.028,.283,h,white);
  g.box(-x,x,-.047,.026,.263,.296,nickel);
  g.box(-x+.008,x-.008,-.032,-.014,.301,.967,paper);
  g.plane(-x+.008,x-.008,-.017,.972,.979,shade);
}

function stand(g,x,y,h){
  for(const s of [-1,1]){
    const t=s*(x-.012);
    g.box(t-.01,t+.01,-y,y,.008,.027,steel);
    g.box(t-.009,t+.009,-.009,.009,.019,h,steel);
    g.plane(t-.007,t-.002,-.011,.023,h,glint);
  }
  for(const a of [-y+.011,y-.011]){
    g.box(-x+.017,x-.017,a-.011,a+.011,.008,.027,nickel);
  }
  g.box(-x,x,-.008,.009,h-.579,h,steel);
  for(const d of [-1,1]){
    const p=g.at(0,0,0,d>0?0:Math.PI);
    p.plane(-x+.018,x-.018,-.011,h-.561,h-.018,paper);
    p.plane(-.16,.165,-.0119,h-.118,h-.073,amber);
    for(let j=0;j<7;j++){
      const z=h-.168-j*.043;
      p.plane(-x+.049,x-.041-.024*(j%4),-.012,z,z+.007,j%4===2?steel:shade);
    }
  }
}

function matting(g,x,y,h){
  g.box(-x,x,-y,y,0,h,mat);
  for(const a of [-x+.009,0,x-.009])g.box(a-.009,a+.009,-y,y,h,h+.002,nickel);
  for(const k of [-y+.011,y-.011])g.box(-x,x,k-.011,k+.011,h,h+.002,glint);
  const count=Math.floor(y*2/.016);
  for(let i=1;i<count;i++){
    const b=-y+2*y*i/count;
    g.face([-x,b,h+.001],[x,b,h+.001],[x,b+.007,h+.001],[-x,b+.007,h+.001],g.up,grey);
  }
}

function exitBlade(g,x,y,h){
  for(const t of [-.143,.143])g.box(t-.012,t+.012,-.023,.023,.122,h,nickel);
  g.box(-x,x,-y,y,0,.177,white);
  g.plane(-x+.01,x-.01,-y-.002,.012,.165,signal);
  g.plane(-.049,.049,-y-.0028,.012,.165,light);
  g.plane(-.042,.038,-y-.0033,.013,.158,signal);
  g.plane(-.025,.024,-y-.004,.059,.104,light);
  g.tube([.024,-y-.004,.119],[.024,-y-.005,.119],.013,light,light,10);
  for(const s of [-1,1]){
    const t=s*.027;
    g.plane(t-.008,t+.008,-y-.004,.017,.084,light);
  }
}

export function hallFitting(M,it,r,z0,z1){
  const {g,w,d}=fixtureAxes(M.m,r,z0),x=w/2,y=d/2,h=z1-z0;
  switch(it.style){
    case "hallName":
      g.box(-x,x,-y,y,0,h,castWall);
      libraryName(g,-y);
      break;
    case "hallPosters":notices(M,g,w,d,h);break;
    case "hallWest":case "hallLiftEnd":g.box(-x,x,-y,y,0,h,castWall);break;
    case "hallDirectory":liftDirectory(M,g.at(0,y,-.792),-1);break;
    case "hallDisplay":monitor(g,w,d,h);break;
    case "hallTrays":leafletShelf(g,w,d,h);break;
    case "hallBags":umbrellaStand(g,x,y,h);break;
    case "hallUmbrella":
      g.box(-x,x,-y,y,0,h,white);
      cardFace(M,g,"umbrella",-x,x,-y-.001,.001,h-.001);
      break;
    case "hallPanels":panelBank(g,x,y,h);break;
    case "hallGlazing":glazing(M,g,x,y,h);break;
    case "hallCase":cabinet(g,w,d,h);break;
    case "hallBin":
      g.box(-x,x,-y,y,0,h,black);
      g.box(-x+.016,x-.016,-y+.016,y-.016,h,h+.003,dark);
      g.plane(-x+.057,x-.058,-y-.001,.081,.092,silk);
      break;
    case "hallStand":stand(g,x,y,h);break;
    case "hallMat":matting(g,x,y,h);break;
    case "hallExit":exitBlade(g,x,y,h);break;
    default:return false;
  }
  return true;
}
