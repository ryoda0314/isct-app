// Light well as one section through the glazing. Angled plan boundaries
// change the width at each tread. A is the common direction of travel,
// B is measured along each nose. The distances below are local grid metres.
// IMG_0406 154.94–156.71: 27 risers to ground and two runs of twelve,
// separated by a full-width dotted landing. IMG_1462 166.52–181.22
// confirms the break on the inside. The aerial image 002-scaled-1 and
// the 09LD4656 point cloud constrain the starts and the two flat spans.
import { toLngLat } from "./campusCoordinates.js";
import { plazaXY } from "./campus3dTakiSpace.js";
import { centerOf, place } from "./campus3dTakiLayout.js";

const geo=(x,y)=>toLngLat(plazaXY(x,y));
const close=(p,x,y,d=.052)=>{
  if(!p)return false;
  const q=centerOf({coords:[p]});
  return Math.hypot(x-q[0],y-q[1])<d;
};
export const wellStairsId="smv8u1f9u5xbl",wellId="tmv8s2rdw3dvc";
export const wellFloorId="lw-deck";
export const lowerX=5.156,midStart=9.149,midEnd=10.876,upperX=14.857;
export const entryX=20.281,streetX=27.692,apronX=28.648;
export const glassLine=x=>35.19+x*.8405;
export const backWall=x=>48.23+x*.5014;
export const eventLine=x=>26.89+x*9.2/11.37;
export const wellWidth=x=>glassLine(x)-eventLine(x);
export const glassScale=Math.hypot(1,.8405);
export const frontDoors=Array.from({length:3},(_,k)=>[.16+k*2.063,2.098+k*2.063]);
const upperEdge=()=>geo(upperX,glassLine(upperX));
const railEnd=()=>geo(upperX,eventLine(upperX));
const screenX=-.44;
const head=2.398;
const end=upperX*glassScale;

function backdrop(f){
  const pane=f.faces?.[8];
  if(!pane?.swing || !pane.auto || f.coords.length!==12 ||
      !close(f.coords[8],screenX,34.82) || !close(f.coords[9],14.01,46.96))return f;
  const doors=frontDoors.map(pair=>pair.map(t=>(t/glassScale-screenX)/(upperX-screenX)));
  // Extend the seam of the dry well to the actual top of the stair.
  // The edge number, the excavation ring and the automatic doors stay
  // together. The two other glazed edges belong to the library.
  // The beam is recessed. On 09LD4656 its upper return is at about
  // 33.30 m with the boards at 25.98 m. The pavement is at 34.06 m.
  const beams=f.beams?.map(b=>b.depth===1.2 && b.width===.48 && b.top===7.95
    ?{...b,top:7.323,depth:.725,lining:true}:b);
  return {...f,beams,wellScreen:true,coords:f.coords.map((p,i)=>i===9?upperEdge():p),
    faces:f.faces.map((fc,i)=>fc===pane?{...fc,doors,head,motif:"wellScreen",rows:[]}:
      i===4 && fc?.glass?{...fc,motif:"libraryShades",pitch:1.171,rows:[.743,3.52]}:fc)};
}

function outdoor(f){
  if(f.coords.length!==4 || f.flat?.[1]!==true || f.widths?.[3]!==11.77 ||
    f.z?.[1]!==-4.5 || !close(f.coords[0],27.76,60.36) || f.rails?.length)return f;
  // Heights tied to the existing indoor floors and the entrance terrace.
  // Retain the edge of the surveyed walk above the buried room. This
  // shortens the upper outdoor flight relative to the laser survey.
  // The top tread abuts paving along an oblique DEM seam. Extend the
  // flat up to the first uninterrupted pavers, across the full opening.
  const xs=[apronX,streetX,entryX,upperX,midEnd,midStart,lowerX];
  const lo=xs.map((x,i)=>i===0?58.16:glassLine(x)+(i===1?.065:.008));
  const hi=xs.map((x,i)=>i===0?62.123:backWall(x)-.029);
  const baseline=60.356;
  return {...f,wellFlight:true,corner:false,walkTreads:true,
    coords:xs.map(x=>geo(x,baseline)), widths:hi.map((y,i)=>y-lo[i]),
    shifts:hi.map((y,i)=>baseline-(y+lo[i])/2),
    fixedHeights:[33.85,33.85,29.4,29.4,27.65,27.65,25.9],
    z:[f.z[0],f.z[0],-4.5,-4.5,-6.25,-6.25,-8],steps:[null,27,null,12,null,12],
    flat:[true,false,true,false,true,false]};
}

export const wellSiteIds=new Set([wellStairsId,wellId,wellFloorId,"taki-move-fill-1","taki-move-fill-2",
  "gate-lw-fence","lw-fence-west","lw-north-plant","ent-hedge2"]);

// This 27 cm strip predates the service recess. Keep its contribution
// to the walkway behind the shaft, but cut the covered bay afterwards.
// Otherwise a single DEM sample can rise through the floor to street level.
export function layWellFill(features){
  const i=features.findIndex(f=>f.id==="lw-b2-sw" && f.ceiling===6.9 && close(f.coords[0],-4.22,31.64));
  if(i<0)return;
  const j=features.findIndex(f=>f.id==="taki-move-fill-3" && f.elev===33.85 &&
    f.coords.length===3 && close(f.coords[1],-1.81,30.95));
  if(j>i)features.splice(i,0,...features.splice(j,1));
}

// The B1 skirt normally extends 1.7 m under the adjoining paving. On
// the diagonal side facing the upper outdoor run, stop at the cheeks
// instead. At the eastern turn the apron itself covers the seam.
export function wellStairRecess(f){
  if(!close(f.coords[4],27.60,58.40) || !close(f.coords[5],20.29,52.25))return null;
  const end=apronX+.28;
  return [20.14,end].flatMap((x,i)=>{
    const a=plazaXY(x,glassLine(x)+.16),b=plazaXY(x,glassLine(x)+3.44);
    return i?[a,b]:[b,a];
  });
}

export function wellExterior(f){
  // IMG_0382 32.8 and 36.4, IMG_0406 154.9. A narrow mixed border in
  // front of the mesh, a clipped hedge on the plaza side at the east end.
  if(f.kind==="mesh" && f.rim && f.height===1.1 && !f.style &&
     (f.id==="gate-lw-fence" && close(f.coords[0],-4.94,46.87) ||
      f.id==="lw-fence-west" && close(f.coords[0],-4.07,29.48)))
    return {...f,wellMesh:true,bay:f.bay || 1.48};
  if(f.id==="lw-north-plant" && f.kind==="hedge" && f.height===.55 && f.thickness===.9 &&
    f.coords.length===2 && close(f.coords[0],-4.43,46.56) && close(f.coords[1],26.58,62.12))
    return {...f,wellBorder:true};
  if(f.id==="ent-hedge2" && f.kind==="hedge" && f.height===1 && f.thickness===1 &&
    f.coords.length===2 && close(f.coords[0],29.5,63.35) && close(f.coords[1],17.83,57.98))
    return {...f,height:.743,thickness:1.09,rim:true,
      coords:[26.668,16.469].map(x=>geo(x,backWall(x)+1.806))};
  // The old fill at the street corner is flush with the approach. There
  // is no exposed batter, except for the stone lining at the end.
  if(f.id==="taki-move-fill-1" && !f.faces && f.coords.length===18 && close(f.coords[12],28.43,58.3))
    return {...f,faces:f.coords.map((_,i)=>i>=11 && i<=13?{returnDepth:.058}:null)};
  // The other fill is entirely behind the wall. Its acute corner used
  // to push a 2.7 m mitre into the bottom deck, right across the boards.
  if(f.id==="taki-move-fill-2" && !f.faces && f.coords.length===4 && close(f.coords[1],-3.7,47.32))
    return {...f,faces:f.coords.map(()=>({returnDepth:.058}))};
  if(f.id===wellStairsId)return outdoor(f);
  if(f.id===wellId)return backdrop(f);
  if(f.id===wellFloorId && f.kind==="tile" && f.coords.length===6 && close(f.coords[3],2.53,37.32))
    return {...f,kind:"deck",name:"明かり取りの地下 2 階の木デッキ",
      coords:[f.coords[0],f.coords[1],geo(-.44,31.758),geo(-.44,34.82),geo(lowerX,glassLine(lowerX)),geo(lowerX,backWall(lowerX)),f.coords[5]]};
  return f;
}

// B1: the stair opening continues to the underside of the portal beam.
// Keep the standing desks and the mesh in exactly the same line.
export function wellOpening(f){
  if(!f.takiLibrary || f.wellOpening || !close(f.coords[9],10.79,44.25) ||
    !close(f.coords[10],11.37,36.09) || !close(f.walls[4]?.coords[0],14.01,46.96))return f;
  const ring=f.coords.slice(),walls=f.walls.slice();
  ring[9]=upperEdge();
  ring[10]=railEnd();
  walls[3]={...walls[3],coords:[walls[3].coords[0],ring[9]]};
  walls[5]={...walls[5],coords:[ring[10],walls[5].coords[1]]};
  walls.splice(4,1);
  return {...f,wellOpening:true,coords:ring,walls};
}

// B2: three pairs of tall handled doors, the white stair dividing rail
// and the wall below the mesh. Keep the original storage rooms below B1.
export function wellFloor(f){
  const s=f.stairs?.[0];
  if(f.wellStair || !s || s.steps!==22 || !s.flush || Math.abs(s.skew-.7272)>.001 ||
    s.width!==8 || s.rise!==3.5 || !close(s.coords[0],2.74,33.07) ||
    !f.walls?.some(w=>w.kind==="curtain" && w.swing && w.doors?.length===3))return f;
  // stairGeom adds the entire transverse shift. Its reference line
  // is straight, parallel to the A axis, including at the upper end.
  const bottom=x=>geo(x,eventLine(lowerX)+wellWidth(lowerX)*.5);
  const widths=[wellWidth(lowerX),wellWidth(upperX)];
  const flight={...s,steps:24,width:widths[0],endWidth:widths[1],skew:(.8405+9.2/11.37)/2,
    coords:[bottom(lowerX),bottom(upperX)],wellRun:[midStart-lowerX,midEnd-lowerX]};
  const walls=f.walls.flatMap(w=>{
    if(w.kind==="curtain" && w.swing && w.doors?.length===3){
      const doors=frontDoors.map(([a,b])=>[end-b,end-a]).reverse();
      return [{...w,coords:[upperEdge(),w.coords[1]],doors,doorHeight:head}];
    }
    if(w.kind==="curtain" && close(w.coords[0],14.01,46.95))return [];
    if(w.kind==="wall" && close(w.coords[1],14.01,46.95))return [{...w,coords:[w.coords[0],upperEdge()]}];
    if(w.kind==="wall" && close(w.coords[0],13.89,38.79))
      return [{...w,coords:[geo(upperX+.103,eventLine(upperX)),geo(upperX+.103,glassLine(upperX))]}];
    // The wall on the event side follows each flight and the level
    // landing. It is drawn by the stair and shares its walking surface.
    if(w.kind==="wall" && w.h===.16 && w.h2===3.05 && close(w.coords[0],3.4,29.46))return [];
    return [w];
  });
  const heading=Math.atan(.8405);
  const items=f.items.map(i=>{
    // Keep the walk footprints of the service assets. The individual
    // fittings and curved pipe elbows are drawn with the court, since
    // they belong to the exterior even with the building shut.
    const [x,y]=centerOf(i);
    if(x<-.45 && y>29.6 && y<32.12 && /^(box|cyl|tube)$/.test(i.kind)){
      if(i.kind==="box" && Math.hypot(x+1.57,y-31.68)<.044)
        return place("box","wellPipe",-.595,32.654,.268,.723,.984);
      if(i.kind==="box" && Math.hypot(x+1.76,y-31.76)<.044)
        return place("box","wellPipe",-.734,32.89,.032,.027,.638,0,.431);
      if(i.kind==="cyl" && Math.hypot(x+.93,y-31.86)<.044)
        return place("cyl","wellPipe",-.805,31.702,.226,.226,6.085);
      return {...i,style:"wellPipe"};
    }
    if(i.kind==="screen" && i.z1===4.7 && Math.abs(centerOf(i)[1]-30.99)<.037)
      return place("screen","videoWall",.26,30.99,5.2,.194,4.7,Math.PI/2,1.9);
    if(i.style==="kiosk" && Math.abs(centerOf(i)[1]-26.89)<.046)
      return {...i,style:"videoGuide"};
    if(i.kind==="mat" && Math.abs(centerOf(i)[1]-35.26)<.02)
      return place("mat","wellMat",1.126,35.509,1.811,.818,.016,heading);
    if(i.style==="exit" && Math.abs(centerOf(i)[1]-35.23)<.035)
      return place("poster","wellExit",.284,35.22,.227,.068,2.872,heading,2.657);
    if(i.kind==="platform" && Math.abs(centerOf(i)[1]-37.15)<.02)
      return place("platform","wellThreshold",1.914,38.155,6.461,2.021,.019,heading);
    return i;
  });
  const pier=(s,w,d)=>{
    const x=(s+d*.8405*.5)/glassScale,y=glassLine(x)-d*.5*glassScale;
    return place("white","wellJamb",x,y,w,d,6.892,heading);
  };
  items.push(pier(9.046,.521,.325),pier(end-.236,.448,.373),
    place("aframe","wellPlan",5.237,30.469,.564,.477,1.496,-.592),
    place("white","wellTilt",4.702,30.443,.315,.243,1.143,.14),
    place("white","wellTilt",.883,34.676,.315,.243,1.143,1.354));
  return westLining({...f,wellStair:true,items,walls,stairs:[flight,...f.stairs.slice(1)]});
}

// Five views of the same information cart and board, 1462 at 87.47,
// 159.4, 160.43, 161.23 and 161.63. Take the planes through all four
// corners of the screen. The bottom is .38 m further out than the top.
// The panel on wheels is independent, its paper moves with the frame.
function westLining(f){
  const old=f.items;
  const at=(i,x,y)=>Math.hypot(...centerOf(i).map((v,j)=>v-(j?y:x)))<.037;
  const kiosk=old.find(i=>i.style==="videoGuide" && i.z1===1.4 && at(i,.638,26.89));
  const board=old.find(i=>i.kind==="wboard" && !i.style && i.z1===1.57 && at(i,.55,27.94));
  const notice=old.find(i=>i.kind==="poster" && !i.style && i.z1===1.43 && at(i,.58,28.03));
  const mural=old.find(i=>i.style==="flowers" && at(i,.145,29.795));
  const screen=old.find(i=>i.style==="videoWall" && at(i,.26,30.99));
  if(!kiosk || !board || !notice || !mural || !screen)return f;
  const east=Math.PI/2;
  const items=old.flatMap(i=>{
    if(i===kiosk)return [place("screen","tiltGuide",1.258,27.295,.628,.504,1.26,1.525)];
    if(i===board)return [place("wboard","eventBoard",.992,28.22,.765,.408,1.474,1.514)];
    if(i===notice || i===mural)return [];
    if(i===screen)return [place("screen","videoWall",.819,30.99,5.2,.194,4.7,east,1.9)];
    return [i];
  });
  // Keep the return short of the three pairs of glazed leaves.
  items.push(place("white","projectionLiner",.405,20.314,13.074,.536,3.181,east),
    place("white","displayLiner",.417,30.8275,7.953,.55,6.85,east));
  return {...f,items,westLining:true};
}

// Used by the renderer and the walk solver. The middle landing is the
// twelfth tread. Both ends are full risers, so there are 23 spans.
export function wellProfile([start,stop],length){
  const edge=i=>i<=11?i*start/11:stop+(i-12)*(length-stop)/11;
  const index=d=>d<start?Math.floor(d*11/start):
    d<stop?11:12+Math.min(10,Math.floor((d-stop)*11/(length-stop)));
  return {edge,index};
}
