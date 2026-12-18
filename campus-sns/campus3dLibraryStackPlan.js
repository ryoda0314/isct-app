// The stack grid is shared with the entrance from Taki Plaza. Loose
// furniture remains editable. Retain the author's geometry except where
// the opposite passes in IMG_1077 resolve a different arrangement.
import { aislePlan } from "./campus3dLibraryAislePlan.js";
import { galleryPlan } from "./campus3dLibraryGalleryPlan.js";
import { northPlan } from "./campus3dLibraryNorthPlan.js";
import { hoodPlan } from "./campus3dLibraryFlightPlan.js";
import { deepPlan } from "./campus3dLibraryDeepPlan.js";
import { southSlot } from "./campus3dLibraryLightSlotPlan.js";
import { portalPlan } from "./campus3dLibraryPortalPlan.js";
import { cleanBasement, thresholdPlan } from "./campus3dLibraryThresholdPlan.js";
import { mediaBay } from "./campus3dLibraryMediaPlan.js";
import { coverHall } from "./campus3dLibraryVaultPlan.js";
import { openReading } from "./campus3dLibraryAtriumPlan.js";
import { stacks as S } from "./campus3dLibraryGrid.js";

const pitch=1.578;
const grilles=(cells,x,y,n,dx,dy)=>{
  for(let j=0;j<n;j++)cells.push([x+j*dx,y+j*dy]);
};

function southFloor(items,original) {
  const vents=items.filter(it=>it.kind==="hatch");
  if(original(vents)!==1194078521)return items;
  const out=items.filter(it=>{
    if(it.kind!=="hatch" || it.style!=="floorDiffuser")return true;
    const [x,y]=S.center(it);
    return y>21.5 || (y> -10 && y<12.3 && x>5 && x<5.6);
  });
  // In the west aisle (167–188 s), a grille in each bay. The first
  // opening is offset where the row turns at the end of the stack.
  const cells=[[-4.02,-13.38],[-4.02,-10.267],[-4.02,-8.39],[-4.02,-7.094]];
  grilles(cells,-4.018,-5.502,16,0,pitch);
  // Pass the same discs south (205–225) and north (227–244).
  // Fitting both passes gives ~1.58 m pitch, not the column pitch.
  grilles(cells,15.207,-7.076,15,0,pitch);
  cells.push([15.09,-8.47],[15.074,-10.228],[15.078,-12.04],[15.1,-13.814]);
  // Between the gate and the end of the periodical display.
  for(const x of [-1.255,2.02,5.192,8.527,12.32,17.782])cells.push([x,-10.249]);
  cells.push([17.788,-8.421],[12.332,-8.42],[-1.256,-8.415]);
  // The double row follows the curved junction of the finishes. Here
  // the first two pairs straddle the tactile studded area (188–201 s).
  cells.push([-1.255,16.487],[-1.255,18.051],[1.945,16.524],[1.946,14.965],
    [4.014,14.425],[6.156,14.485],[10.011,16.119],[12.801,17.842],[15.223,19.909]);
  for(const [x,y] of cells) {
    const hatch=S.place("hatch","floorDiffuser",x,y,.204,.204,0,0,-.01);
    out.push({...hatch,color:"#d6d5d1",slotted:true});
  }
  return out;
}

function readingEquipment(out) {
  // Floor boxes beside the bookcases, the gate and the sloping plinth.
  // Each one has its own two lifting recesses. See 149.93, 152.47, 191.57.
  for(const [x,y,d] of [[16.556,-9.409,.575],[14.635,-9.462,.19],[1.362,15.185,.58],
    [14.628,-6.294,.18],[14.625,3.165,.18],[14.633,9.481,.18],[15.92,1.414,.58]]) {
    out.push(S.place("hatch","powerHatch",x,y,d,d,.008,0,-.01));
  }
  for(let j=-5;j<=7;j+=2) {
    // A thin vertical end sheet continues alongside the round pier;
    // the books stop short of the concrete.
    const plate=S.place("white","shelfReturn",14.196,.013+j*pitch,.509,.018,1.593,Math.PI/2);
    out.push({...plate,column:j});
  }
}

function ribbedSlab(items,original) {
  const pier=it=>it.kind==="white"&&it.z0===0&&it.color==="#c9c8c3";
  const rib=it=>it.kind==="white"&&it.z0===2.36;
  const strip=it=>it.kind==="glow"&&it.z0===3;
  const cast=original(items.filter(pier))===3933604609;
  const grid=original(items.filter(rib))===262469978;
  const cove=original(items.filter(strip))===2763400528;
  const next=items.map(it=>{
    if(cast&&pier(it)&&it.coords.length===16) {
      const [x,y]=S.center(it);
      if((Math.abs(x-4.302)<.04 || Math.abs(x-13.77)<.048 || Math.abs(x-23.24)<.05)
        && y<14.42) return {...it,style:"castPier",mount:undefined};
    }
    if(grid&&rib(it))return {...it,style:"castRib"};
    if(grid&&cove&&strip(it))return {...it,style:"indirectLight"};
    return it;
  });
  // Deep transverse cap meets the row of piers. The soffit passes
  // below the rounded ribs at the junction (IMG_1077 156.8 s).
  if(grid)next.push(S.place("white","crossCap",4.308,-1.546,.92,29.926,3.8,0,2.995));
  return next;
}

function eastCeiling(f,original) {
  const section=f.ceiling?.sections?.[1];
  if(!section || section.z!==2.84 || original([section])!==2903116117)return f.ceiling;
  // A plane fit through both banks of downlights is just above 3 m.
  const sections=f.ceiling.sections.map(s=>s===section?{...s,z:3.06}:s);
  return {...f.ceiling,sections};
}

function ceilingPlan(items,original) {
  const old=it=>it.kind==="dlight" && it.z0===3.04;
  if(original(items.filter(old))!==2456791905)return items;
  const next=items.filter(it=>!old(it));
  const add=(x,y)=>{
    const it=S.place("dlight","readingSpot",x,y,.133,.133,3.06,0,3.039);
    next.push({...it,mount:"ceiling"});
  };
  // Reprojection of the two traversals. 15.39/15.69, 17.76/18.06.
  // Two paired rows at half the spacing of the concrete mullions.
  for(let row=-10;row<=11;row++) {
    const y=.802+row*pitch;
    for(const x of [15.54,17.907]) {
      if(row===11 && x<17)continue;
      add(x-.148,y);add(x+.148,y);
    }
  }
  // The far side of the rail over the well has groups of three.
  for(let i=-3;i<=4;i++)for(const x of [20.754,21.035,21.316])add(x,2.917+i*2*pitch);
  for(let j=-5;j<6;j++) {
    const y=.013+j*2*pitch;
    next.push(S.place("white","panelJoin",16.41,y,5.89,.009,3.06,0,3.052));
    for(const x of [15.394,18.046]) {
      next.push(S.place("white","soffitPlug",x,y-.006,.035,.035,3.06,0,3.04));
    }
    if(j%2===0)next.push(S.place("white","soffitGrille",14.647,y+.696,.356,.214,3.06,0,3.038));
  }
  return next;
}

function gallerySides(f,items,original) {
  if(original(f.walls.filter(w=>w.kind==="glass" && w.coords.length===3 &&
      Math.abs(S.plan(w.coords[0])[0]-19.494)<.017))!==1755853587)return f.walls;
  // Dark bronze fins project in front of the well. The short walls at
  // the end of the run keep their own openings into the passage.
  for(let i=-5;i<=4;i++) {
    const y=1.594+2*i*pitch;
    items.push(S.place("white","wellFin",19.264,y,.182,.714,3.06));
  }
  items.push(S.place("white","wellChannel",19.26,4.09,.14,24.628,3.06,0,3.003));
  return f.walls.map(w=>w.kind==="glass" && w.h===1.1 && S.plan(w.coords[0])[0]>19.
    ?{...w,frame:"buttJoint",studyGlazing:"plain",pane:true}:w);
}

function westRecesses(f,items,original) {
  const wall=f.walls.filter(w=>{
    const [x,y]=S.plan(w.coords[0]);
    return w.kind==="conc"&&x< -4.58&&x> -6&&y<8.1;
  });
  if(original(wall)!==802264913)return;
  // A switched-on strip in the head of the alcove, not a desk lamp.
  for(const y of [-12.615,-9.46,-6.304,.007,3.164,6.32]){
    items.push(S.place("white","alcoveHead",-5.064,y,2.663,.698,3.799,Math.PI/2,2.02));
    items.push(S.place("glow","alcoveLight",-5.282,y,2.357,.076,2.022,Math.PI/2,1.981));
  }
  items.push(S.place("white","copyPanel",-5.451,-3.167,2.712,.089,3.787,Math.PI/2));
  items.push(S.place("white","preparationShelf",-5.069,-12.61,2.624,.693,.72,Math.PI/2,.666));
  if(original(f.items.filter(it=>it.kind==="table"))!==1022874840 ||
     original(f.items.filter(it=>it.kind==="chair"))!==379917392)return;
  // IMG_1077 179.6–182.2 s. Two chairs with a clear area between
  // them for the stationery. The edge follows the short return wall.
  items.push(S.place("table","copyDesk",-5.069,6.314,2.631,.694,.72,Math.PI/2));
  for(const y of [5.574,7.174])items.push({
    ...S.place("chair","readingShell",-4.476,y,.404,.471,.82,Math.PI/2),color:"#d9b963",
  });
}

function serviceArea(f,items,original) {
  const i=items.findIndex(it=>it.kind==="chair" && original([it])===3728687654);
  const j=items.findIndex(it=>it.kind==="chair" && original([it])===2634796968);
  const k=items.findIndex(it=>it.kind==="white" && original([it])===3709169341);
  if(i<0||j<0||k<0 || original(f.items.filter(it=>it.kind==="chair"))!==379917392)return;
  // 184.33 s, front feet of the two high chairs at 10.12 and 11.63,
  // respectively. Preserve the seat behind the desk for the inner row.
  const high=y=>S.place("chair","counterHigh",-4.411,y,.437,.504,.982,Math.PI/2);
  items[i]=high(10.323);
  items.push(high(11.822));
  items[j]={...items[j],coords:S.rect(-6.005,12.273,.413,.457,-Math.PI/2)};
  items[k]={...items[k],style:"gateDesk"};
  items.push(S.place("white", "whiteService",-5.191,12.861,7.49,1.018,.954,Math.PI/2));
}

function searchTables(f,items,original) {
  const table=h=>items.findIndex(it=>it.kind==="table"&&original([it])===h);
  const a=table(3323193756),b=table(782743562);
  if(a<0||b<0)return;
  const caster=(it,x,s,depth,yaw,sighting,estimated=false)=>{
    const [cx,cy]=S.center(it);
    const [p,q]=it.coords.map(S.plan);
    const angle=Math.atan2(q[1]-p[1],q[0]-p[0]);
    const c=Math.cos(angle),t=Math.sin(angle);
    const shell=S.place("chair","searchShell",cx+c*x-s*t*depth,cy+t*x+s*c*depth,
      .447,.416,.645,angle+(s>0?Math.PI:0)+yaw);
    items.push({...shell,sighting,estimated,terminal:it.style.slice(-1),pullOut:.658-depth});
  };
  // The two pairs of caster stars lie underneath the device trays.
  // There are four monitors on A, but no row of seats facing the lobby.
  items[a]={...items[a],style:"searchTableA",z1:.872};
  items[b]={...items[b],style:"searchTableB",z1:.872};
  if(original(f.items.filter(it=>it.kind==="chair"))===379917392){
    caster(items[a],-.569,-1,.268,.017,383.86);
    caster(items[a],.502,-1,.291,-.052,383.52);
    caster(items[b],.681,-1,.253,.043,382.52,true);
    caster(items[b],-.734,1,.283,-.068,191.03);
  }
  items.push(S.place("white","returnDisplay",3.067,14.154,.79,.529,1.697,Math.PI-.026));
  // The board leans from -89 to +130 mm. Only the 80 mm high
  // caster base reaches the ends of the 566 mm runners.
  items.push(S.place("white","libraryMap",7.159,14.501,.923,.273,1.463,Math.PI+.304));
  items.push(S.place("white","studyBoard",2.321,18.968,1.921,.548,1.913,-Math.PI/2));
  items.push(S.place("table","sideDesk",-2.888,10.996,.717,.638,.704,Math.PI/2));
}

function b1(items,original){
  const updated=southFloor(items,original).slice();
  if(original(items.filter(it=>it.kind==="stack"))===190771684 &&
      !updated.some(it=>it.style==="shelfReturn"))readingEquipment(updated);
  return updated;
}

export function stacksPlan(f,id,original) {
  if(id!=="b1" && id!=="b2")return f;
  let items=f.items;
  if(id!=="b1")return deepPlan(cleanBasement(f,original),original);
  items=ribbedSlab(ceilingPlan(b1(items,original),original),original);
  westRecesses(f,items,original);
  serviceArea(f,items,original);
  searchTables(f,items,original);
  // The wide display stand between two round piers has a second shelf.
  // Its top is 0.84 m above the floor in both passes, not desk height.
  items=mediaBay(items,original).map(it=>it.kind==="table" && it.style==="readingLamp" &&
    original([it])===3907041167 ? {...it,style:"campusModels",z1:1.219}:it);
  const ceiling=eastCeiling(f,original);
  const walls=gallerySides(f,items,original);
  const lit=coverHall({...f,walls,ceiling,...openReading(items,f.rooms,original)},original);
  // Leave room for the exposed soffit and suspension points one level
  // below (3.20 above B2). The top surface of B1 stays at -4.5.
  const floor=lit.slab===.45 && lit.z===-4.5 ? {...lit,slab:.256} : lit;
  const entry=hoodPlan(southSlot(thresholdPlan(floor,original),original),original);
  const rest=galleryPlan(portalPlan(northPlan(entry,original),original),original);
  return aislePlan(rest,original);
}
