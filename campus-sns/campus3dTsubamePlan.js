// IMG_1078.MOV 149–181 s. Working in the building grid avoids drift between
// the walk surface, its finish, the lowered chairs and the lights above them.
import { centre, circle, coord, pier, place, plan } from "./campus3dTsubameGrid.js";
import { CLEAR } from "./campus3dTsubameDatum.js";
import { LOW, eastEnd, stepLip as edge, recess, benches, canopyCut, diningCeiling, lowBalcony, patioSeats, annexWalls } from "./campus3dTsubameDeck.js";
import { addAirlock, airlockRooms, keepAirlockItem } from "./campus3dTsubameAirlock.js";
import { south, sashWalls, sashReturn, keepDrain } from "./campus3dTsubameSash.js";
import { hallItem } from "./campus3dTsubameHall.js";
import { lowTables, northTables } from "./campus3dTsubameTables.js";
import { lobbyFittings, lobbyItem, lobbyWall } from "./campus3dTsubameLobby.js";
import { galleryOutline, keepFlight, keepGalleryItem, keepGalleryWall, southApproach } from "./campus3dTsubameStair.js";
import { boardwalkPost, midDeck } from "./campus3dTsubameBoardwalk.js";

export { LOW };
const west=2.817;
const finish={finish:"speckle",color:"#e9e5df",color2:"#d2ccc6"};
const between=(a,x,b)=>a<=x && x<=b;

export function diningShell(f) {
  // The bay between X8 and X9 has clear glazing above the writing shelf
  // (1078 at 163–169, also seen at 67–71 from outside).
  return {...f,members:f.members?.filter(m=>m.kind!=="indoor")};
}

function retain(it) {
  if(it.kind==="globe" && !it.stand)return false;
  if(it.z0>1.01 || it.z1<-.61)return true;
  const [s,t]=centre(it);
  if(it.kind==="steel" && between(-5.3,t,-3) && Math.abs(s-41.43)<.055)return false;
  if(it.kind==="steel" && between(-5.62,s,26.62) && t>11.36 && it.z1===3.35)return false;
  if(it.slatted && ((s>33 && t< -9.1) || s>43.4))return false;
  if(between(0,s,27.1) && between(.1,t,11.33) &&
     (it.kind==="table" || it.kind==="woodchair"))return false;
  // Keep the 1F soffit fixtures, facade posts and roof supports.
  if(between(2.71,s,40.85) && between(-9.04,t,-2.4) &&
     ["platform","table","stool","woodchair","dark"].includes(it.kind))return false;
  if(between(11,s,34.15) && between(-2.39,t,-2.1) && it.kind==="box")return false;
  return true;
}

function changeLevel(items,stairs) {
  const slab=(l,r,b,u,h,props)=>items.push(place("platform",(l+r)/2,(b+u)/2,r-l,u-b,-.70,h,props));
  slab(west,eastEnd,south,edge,LOW,finish);
  for(const [a,b] of benches)slab(a,b,edge,recess,LOW,finish);
  lowBalcony(items);
  // Two flights, three dark leading edges each, also visible from the low side
  // at 161.23 and 177.10. No steps projecting through the bench or ramp.
  for(const [l,r] of [[4.39,pier(7)-.45],[pier(9)+.45,pier(10)-.45]]) {
    for(let i=0;i<3;i++) {
      const y=edge-i*.30,z=LOW*i/3;
      if(i)slab(l,r,y,y+.301,z,finish);
      items.push(place("dark",(l+r)/2,y+.017,r-l,.031,z-.003,z+.006,
        {color:"#514f4e",dining:"nosing"}));
    }
  }
  // The handrails run across the room towards the window (179.90, 180.97).
  const l=2.939,r=4.359,end=-7.247;
  stairs.push({coords:[coord((l+r)/2,end),coord((l+r)/2,edge)],width:r-l,
    rise:-LOW,z0:LOW,kind:"white",flush:true,ramp:true});
  for(const x of [l,r])items.push(place("box",x,(end+edge)/2,.083,edge-end,
    LOW,.91,{dining:"rampRail"}));
}


function pedestalRow(items,l,r,count,open=true) {
  // A continuous seat with a pickable section in front of each pedestal.
  // The upper shelf is open below. The cap and stiles are part of the
  // blocking back, not additional walls closing off the view.
  const pitch=(r-l)/count;
  items.push(place("box",(l+r)/2,-1.721,r-l,.128,LOW,open?.997:.724,
    {dining:"back",open}));
  for(let j=0;j<count;j++) {
    const x=l+(j+.5)*pitch;
    items.push(place("seat",x,-1.996,pitch,.432,LOW,LOW+.438,{dining:"banquette"},Math.PI));
    items.push({kind:"table",coords:circle(x,-2.573,.289),z0:LOW,z1:LOW+.721,dining:"round"});
  }
}


function windowSeats(items) {
  for(const i of [6,7,8]){
    const l=i===6?5.18:pier(i)+.49, r=pier(i+1)-.49,n=i===6?6:10;
    items.push(place("table",(l+r)/2,-8.71,r-l,.409,LOW,LOW+.72,{dining:"sill"}));
    for(let j=0;j<n;j++)items.push(place("woodchair",l+(j+.5)*(r-l)/n,-8.345,.454,.456,
      LOW,LOW+.777,{dining:"sillChair",color:"#d4bfa1",color2:"#d1b391",pullOut:.146},Math.PI));
  }
  // 158.50 and 159.37. Empty cradles interrupt the three stacks.
  for(const [x,n] of [[28.74,6],[30.44,0],[31.46,6],[32.48,4],[33.50,0]]){
    items.push(place("box",x,-8.563,.992,.781,LOW,LOW+(n?.67+.065*n:.512),
      {dining:"dolly",count:n,pale:x<29}));
  }
}

function southGlazing(walls) {
  const out=[];
  for(const w of walls) {
    const [a]=plan(w.coords[0]);
    if(w.kind==="ext" && w.wins?.length===10 && a< -23) {
      out.push({...w,diningReveal:.397,wins:w.wins.map((win,i)=>i>=4 && i<=7
        ? [win[0]+.46,win[1]+.46,1.085,2.966]:win)});
      continue;
    }
    const link=lobbyWall(w);
    if(link){out.push(link);continue;}
    const balcony=annexWalls(w);
    if(balcony){out.push(...balcony);continue;}
    if(w.kind==="rail" && w.z02===-.35 && between(2.77,a,2.85))continue;
    const side=sashReturn(w);
    if(side){out.push(...side);continue;}
    out.push(w);
  }
  return out.concat(sashWalls(LOW,eastEnd));
}

export function tsubamePlan(f) {
  if(f.tsubame || !f.holes?.some(h=>Math.abs(centre(h)[0]-21.816)<.03))return f;
  const items=f.items.filter(it=>retain(it) && keepDrain(it) && keepGalleryItem(it) && keepAirlockItem(it)).map(it=>boardwalkPost(hallItem(lobbyItem(it))));
  const stairs=f.stairs.filter(s=>keepFlight(s) && (!s.ramp || s.z0!==-.35));
  const walls=southGlazing(f.walls.filter(keepGalleryWall));
  addAirlock(items,walls);
  southApproach(items,stairs,walls);
  changeLevel(items,stairs);
  patioSeats(items);
  // X11, visible through the eastern return in IMG_1078 at 146.43
  // and behind the brace in the reverse view (1488 46.50).
  items.push(place("wood",pier(11),-8.525,.918,.847,LOW,.72,{dining:"pier",south:true}),
    place("white",pier(11),-8.525,.902,.824,.72,CLEAR-.02,{dining:"post",south:true,id:11}));
  lowTables(items);
  for(const [l,r,n] of benches)pedestalRow(items,l,r,n,l<pier(10));
  northTables(items,f.supperSurvey);
  lobbyFittings(items);
  windowSeats(items);
  // The exposed ducts stay at their measured height. Limit any
  // remaining stock glazing and supports to the new soffit.
  for(let i=0;i<items.length;i++){
    const q=items[i];
    if(q.kind==="lift" || !(q.z1>CLEAR))continue;
    items[i]={...q,z1:CLEAR-.008,z0:q.z0>=CLEAR-.008?CLEAR-.008-(q.z1-q.z0):q.z0};
  }
  return {...f,tsubame:true,coords:galleryOutline(midDeck(f.coords)),items,walls,stairs,rooms:airlockRooms(f.rooms),
    holes:canopyCut(f),ceiling:diningCeiling(f.ceiling),cutHides:[...f.cutHides,"w5-east-eaves"]};
}
