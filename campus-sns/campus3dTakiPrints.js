// Local sheets, covers and wayfinding. All drawings are typeset from scratch
// in campus3dTakiPrintArt. A tile is always mounted in the object's own plane,
// so the documents stay attached to the racks, including in a cutaway.
export const PLAZA_ATLAS="plazaPaper";
// The small-format artwork on B2 is independent. The smaller second
// page stays out of GPU memory until the lower floor is actually loaded.
export const HALL_ATLAS="plazaHall";
// One lit screen covers the 3 by 3 video wall, independently of its mullions.
export const HALL_DISPLAY="plazaEventDisplay";
export const DISPLAY_WIDTH=5.176, DISPLAY_HEIGHT=2.754;
export const HALL_TILES={
  covered:[0,0,172,116],keepClear:[176,0,156,94],
  ovenSlip:[336,0,112,148],ovenTape:[176,98,156,50],
  burnable:[452,0,188,68],plastic:[644,0,192,68],glass:[840,0,184,68],
  sorted:[452,72,171,96],refill:[627,72,198,110],reel:[829,72,195,52],
  useSink:[0,152,149,205],pay:[153,152,211,130],ovenKeys:[368,152,75,144],
  kitchenGuide:[448,172,152,203],bottle:[605,186,196,65],noLitter:[805,186,209,86],
  sale:[153,286,188,90],returnCoin:[0,361,123,61],
  workshopNotice:[0,426,164,226],workshopSlip:[168,426,108,132],
  studentBoard:[281,426,217,46], postersJa:[281,477,136,192],
  postersEn:[422,477,136,192], call:[563,477,126,165],
  stairNotice:[694,426,147,201], stairHow:[846,426,178,124],
  stairRules:[846,555,178,126], eventBox:[0,674,129,165],
  terminal:[134,674,219,146], terminalCard:[358,674,188,120],
  terminalSlip:[551,686,178,117], terminalStand:[734,686,115,160],
  tpgVista:[0,852,118,169], tpgGreen:[122,852,118,169], tpgNews:[244,852,118,169],
  ice:[366,852,106,131], sapling:[476,852,61,172], foliage:[541,852,61,172],
  tpgFlyer:[606,852,123,172], pianoNote:[854,686,168,159],
  careerSign:[733,852,291,168], eventGuide:[650,254,95,169]
};
export const PAPER_TILES={
  menu:[0,0,944,324], kitchen:[948,0,1100,324],
  guide:[0,330,250,404], schedule:[254,330,250,404], directory:[508,330,214,404],
  orange:[726,330,280,404], cyan:[1010,330,280,404], yellow:[1294,330,280,404],
  green:[1578,330,280,404], flyer:[1862,330,186,262],
  screen:[0,740,372,220], keyboard:[0,966,372,126], wellPlan:[376,1034,200,82],
  forms:[376,740,200,290], caution:[580,740,316,220], wellCard:[2,1622,142,77],
  map:[900,740,612,372], campus:[1516,740,532,372],
  tabletop:[580,966,316,118], badge:[1862,598,186,136],
  exit:[0,1120,208,208], coffee:[214,1120,136,184], counter:[356,1120,256,168],
  loungeNotice:[616,1120,176,236], loungeCard:[796,1120,246,184],
  formsUG:[1048,1120,320,54], formsGrad:[1048,1180,320,54], helpdesk:[1048,1240,320,54],
  flake:[1374,1120,126,126], attic:[1506,1120,448,191], atticMap:[0,1335,244,282],
  extinguisher:[250,1335,284,188], poll:[540,1362,266,334],
  freeUse:[814,1335,218,171], comments:[1036,1335,232,142],
  frontend:[1272,1335,140,194], design:[1416,1335,138,190],
  botany:[1558,1335,138,190], science:[1700,1335,138,190], code:[1842,1335,138,190],
  voyage:[814,1530,116,162], listing:[935,1530,116,162], tokyo:[1056,1530,116,162],
  study:[1177,1530,116,162], abroad:[1298,1530,116,162], world:[1419,1530,116,162],
  chalk:[1540,1530,116,162], chess:[1661,1530,162,162],
  floors:[0,1703,178,341], bookDrive:[184,1703,231,302],
  access:[420,1703,240,164], peer:[420,1872,240,165],
  meeting:[666,1866,314,178],
  ...Object.fromEntries(Array.from({length:5},(_,j)=>["card"+j,[985+169*j,1866,165,101]])),
  clearance:[1834,1866,100,173],
  globalA:[248,1528,94,172], globalB:[346,1528,94,172],
  globalNotice:[1827,1530,221,170], globalEvent:[1938,1866,110,182],
  globalLanguages:[444,1528,92,172],
  // B1. Six sheets across each of two rows of equal width.
  ...Object.fromEntries(Array.from({length:12},(_,j)=>["career"+j,[666+115*j,1703,111,158]]))
};

// Four corners go bottom-left, bottom-right, top-right, top-left as seen
// from the front. Leave an unprinted gutter at mip transitions.
export function printFace(M,g,name,corners,n,from=0,to=1) {
  if(!M.finishes)return;
  const hall=Object.hasOwn(HALL_TILES,name),atlas=hall?HALL_ATLAS:PLAZA_ATLAS;
  const [x,y,w,h]=(hall?HALL_TILES:PAPER_TILES)[name],k=hall?1/1024:1/2048;
  if(!M.finishes.has(atlas))M.finishes.set(atlas,[]);
  M.finishes.get(atlas).push({
    face:corners.map(g.pt), normal:g.world(n),highlight:[0,0,0,0],
    uvRect:[(x+3)*k,(y+3+from*(h-6))*k,(x+w-3)*k,(y+3+to*(h-6))*k]
  });
}

export const printPanel=(M,g,name,x0,x1,y,z0,z1,lean=0)=>
  printFace(M,g,name,[[x0,y,z0],[x1,y,z0],[x1,y+lean,z1],[x0,y+lean,z1]],[0,-1,lean/(z1-z0)]);
export const printTop=(M,g,name,x0,x1,y0,y1,z)=>
  printFace(M,g,name,[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],[0,0,1]);
