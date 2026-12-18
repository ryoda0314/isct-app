// Fixtures in the north stacks. Local +X runs along each luminaire.
import { services } from "./campus3dLibraryServices.js";
import { washBasin } from "./campus3dLibraryWash.js";
import { kickStep, ladder, wallOutlet } from "./campus3dLibrarySteps.js";
import { fileWall, upperGallery } from "./campus3dLibraryFiles.js";
import { fixtureAxes,nickel,glint,dark,white } from "./campus3dLibraryDesks.js";
import { paint, LINEAR, castWall, PLY, CLEARCOAT, SATIN, readingGlass } from "./campus3dLibraryFinish.js";
const milk=paint(0xfffef7,LINEAR), enamel=paint(0xe1e0d9);

function lamp(g,w,d,h){
  const length=w/5;
  const y=d/2;
  g.box(-w/2,w/2,-y,y,.051,h,enamel);
  for(let i=0;i<5;i++){
    const x=length*(i-2.5),b=x+length;
    g.box(x+.014,b-.014,-y+.011,y-.011,.003,.053,milk);
    g.box(x+.014,b-.014,-y,-y+.011,.018,.062,glint);
    g.box(x+.014,b-.014,y-.011,y,.018,.062,glint);
    for(const u of [x+.007,b-.007])g.box(u-.007,u+.007,-y,y,.008,.056,nickel);
  }
}

const lacquer=paint(0xe3aa58,CLEARCOAT), end=paint(0xcc9148,PLY);
const frame=paint(0x656965,SATIN), recess=paint(0x343533),green=paint(0xb6c6bb);
function socket(g,x,y,h){
  g.box(x-.047,x+.047,y-.036,y+.036,h,h+.009,frame);
  g.box(x-.04,x+.04,y-.029,y+.029,h+.009,h+.012,nickel);
  for(const u of [-.008,.008])g.box(x+u-.002,x+u+.002,y-.008,y+.008,h+.012,h+.013,recess);
}
function table(g,w,d,h,n){
  const x=w*.5,y=d*.5;
  g.box(-x,x,-y,y,h-.032,h-.005,end);
  g.box(-x,x,-y,y,h-.005,h,lacquer);
  g.box(-x+.013,x-.013,y-.022,y+.003,.149,h-.03,frame);
  g.box(-x+.033,x-.033,-y+.078,-y+.111,h-.072,h-.03,nickel);
  for(const s of [-1,1]){
    // The short end tops have an exposed four leg frame at the return.
    for(const b of [-1,1]){
      const a=s*(x-.034),z=b*(y-.041);
      g.box(a-.014,a+.014,z-.014,z+.014,.009,h-.029,nickel);
      g.box(a-.015,a+.015,z-.015,z+.015,0,.011,dark);
    }
    const a=s*(x-.034);
    g.box(a-.014,a+.014,-y+.031,y-.033,h-.058,h-.03,nickel);
  }
  // 280.967 and 290.3 s. On a 2.50 m worktop the bars end
  // roughly 27 cm apart. There is no third post for the middle chair.
  const heads=n===3?2:1;
  for(let i=0;i<heads;i++){
    const a=heads===1?0:i?.536:-.536;
    const t=g.at(a,y-.078,h);
    const r=Math.min(.404,w*.421);
    socket(g,a-.143,y-.084,h);
    t.box(-.044,.044,-.031,.024,0,.01,glint);
    t.box(-.017,.017,-.015,.012,.01,.425,enamel);
    t.box(-.012,.012,-.017,-.014,.023,.4,white);
    t.box(-.021,.021,-.033,.014,.388,.43,nickel);
    t.box(-r,r,-.058,-.008,.398,.431,white);
    t.box(-r+.009,r-.009,-.053,-.012,.395,.399,milk);
    t.box(-r,r,-.059,-.057,.398,.402,glint);
    for(const u of [-r,r])t.box(u-.003,u+.003,-.058,-.008,.397,.431,enamel);
  }
}
function glazed(M,r,z0,g,w,h){
  const x=w/2;
  const frameG=fixtureAxes(M.glassy||M.m,r,z0).g;
  // The compact cases behind the worktops are visible between the
  // aluminium posts (280.97, 306.67 and 313.33 s).
  if(!M.glassy)g.box(-x,x,.012,.026,.018,h,green);
  g.box(-x,x,-.031,.018,.01,.11,frame);
  g.box(-x,x,-.027,.02,h-.038,h,frame);
  const panes=w>1.9?2:1;
  for(let k=0;k<=panes;k++){
    const t=-x+w*k/panes;
    g.box(t-.012,t+.012,-.032,.017,.035,h,frame);
    g.box(t-.01,t-.007,-.035,-.03,.058,h-.009,glint);
    if(k===panes || !M.glassy)continue;
    frameG.plane(t+.011,t+w/panes-.011,-.014,.105,h-.032,readingGlass.plain);
  }
}
export function northFurniture(M,it,r,z0,z1){
  if(!it.style?.startsWith("north")||r.length!==4)return false;
  const {g,w,d}=fixtureAxes(M.m,r,z0),h=z1-z0;
  switch(it.style){
    case "northPier":
      g.box(-w/2,w/2,-d/2,d/2,0,h,castWall);
      break;
    case "northLocker":
    case "northBinders":
    case "northFire":
    case "northSignal": services(g,it,w,d,h); break;
    case "northStep": kickStep(g,it.tone); break;
    case "northLadder": ladder(g); break;
    case "northOutlet": wallOutlet(g); break;
    case "northDeck":
    case "northBeam":
    case "northHead":
    case "northEmpty": upperGallery(g,it,w,d,h); break;
    case "northDevice":
    case "northFiles": fileWall(g,it,w,d,h); break;
    case "northTube": lamp(g,w,d,h); break;
    case "northDesk": table(g,w,d,h,it.places); break;
    case "northLightwell": glazed(M,r,z0,g,w,h); break;
    case "northBasin": washBasin(M,g,it,w,d,h); break;
    default:return false;
  }
  return true;
}
