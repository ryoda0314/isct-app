// 812.67, 813.13, 813.77 and 814.27 s. Top corners ~1.96 m, base
// ~.82 m. The outer return is darker than the thin edge of the print.
import { nickel, glint } from "./campus3dLibraryDesks.js";
import { paint, SATIN, PAPER } from "./campus3dLibraryFinish.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";

const silver=paint(0xabadaf,SATIN),bronze=paint(0x6a655d,SATIN);
const paper=paint(0xfbfaf6,PAPER);

// At 652.57 the top of the board has the B1 map. The much larger B2
// poster already includes its linework on the first half of the sheet.
function bookFloor(M,g,y){
  if(!M.finishes)return;
  const print="libraryGuide";
  if(!M.finishes.has(print))M.finishes.set(print,[]);
  M.finishes.get(print).push({
    face:[[-.243,y,1.402],[.243,y,1.402],[.243,y,1.943],[-.243,y,1.943]].map(g.pt),
    normal:g.world([0,-1,0]),highlight:[0,0,0,0],uvRect:[.031,.128,.97,.523],
  });
}

export function liftDirectory(M,g,level) {
  g.box(-.273,.273,-.029,0,.862,1.927,silver);
  g.box(-.323,.323,-.044,-.028,.792,1.977,nickel);
  g.box(-.311,.311,-.087,-.042,.807,1.964,bronze);
  g.plane(-.305,.305,-.088,.813,1.958,paper);
  for(const u of [-.309,.309]){
    g.box(u-.005,u+.005,-.09,-.075,.803,1.968,silver);
    g.box(u-.002,u+.002,-.091,-.09,.804,1.967,glint);
  }
  for(const z of [.808,1.964])
    g.box(-.309,.309,-.09,-.054,z-.005,z+.005,silver);
  if(level===-1)bookFloor(M,g,-.089);
  else {
    const w=level===3?.173:.235;
    cardFace(M,g,"directory"+level,-w,w,-.089,1.395,1.943);
  }
  cardFace(M,g,"directoryKey",-.244,.244,-.089,.858,1.394);
  if(M.glassy)M.glassy.quad([[-.305,-.09,.813],[.305,-.09,.813],
    [.305,-.09,1.958],[-.305,-.09,1.958]].map(g.pt),g.world([0,-1,0]),[.804,.788,.771,.043]);
}
