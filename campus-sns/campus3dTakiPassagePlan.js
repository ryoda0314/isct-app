// 0723 300–303 and 318.28 (white double doors, grille and return).
// 320.58–325.82 and 367.42, the T-junction at the end of the counter.
// Keep the staff-side passage and the walk to the lift continuous.
import { toLngLat } from "./campusCoordinates.js";
import { plazaXY } from "./campus3dTakiSpace.js";
import { centerOf, place } from "./campus3dTakiLayout.js";

const xy=(x,y)=>toLngLat(plazaXY(x,y));
const service=(w,doors=w.doors)=>({...w,doors,hardware:"plazaService"});
export function passageWalls(w){
  if(w.kind==="curtain" && w.auto && w.h===3.35 && Math.abs(centerOf(w)[1]-43.456)<.035){
    return [{...w,plazaPane:true,pane:true,doorHeight:2.903,motif:"plazaEntry"}];
  }
  if(w.kind!=="wall" || !w.doors?.length)return [w];
  const [x,y]=centerOf(w);
  if(w.coords.length===3 && Math.abs(x-10.55)<.05 && Math.abs(y-16.49)<.05){
    return [
      {...w,doors:[]},
      service({kind:"wall",t:.148,coords:[xy(7.03,16.106),xy(8.92,16.106)]},[[.334,1.677,"right"]])
    ];
  }
  if(w.coords.length===2 && Math.abs(x-7.034)<.016 && w.doors.length===5)
    return [service(w,w.doors.slice(0,3).concat([[17.447,19.018,"left"]]))];
  // The posters beside the glass corner continue across the two former
  // openings in the provisional layout. The staff entrance faces the lift.
  if(w.coords.length===2 && Math.abs(y-17.08)<.036 && Math.abs(x-23.22)<.042)
    return [{...w,doors:[]}];
  if(w.coords.length===5 && Math.abs(x-30.057)<.075 && Math.abs(y-15.598)<.06){
    // The narrow door opposite the posters.
    return [service(w,[[.30,1.38,"left"]])];
  }
  if(w.coords.length===2 && Math.abs(x-26.596)<.05 && Math.abs(y-27.9)<.05)
    return [{...w,doors:[[.042,1.36]],doorHeight:2.841}];
  if(w.coords.length===2 && Math.abs(x-25.77)<.03 && y<10 ||
     w.coords.length===2 && Math.abs(x-27.51)<.04 && y<10 ||
     w.coords.length===2 && Math.abs(x-30.68)<.04 && Math.abs(y-22.19)<.1 ||
     w.coords.length===2 && Math.abs(x-31.1)<.05 && Math.abs(y-20.61)<.03)
    return [service(w,w.doors.map(([a,b])=>[a,b,x>27.42?"left":"right"]))];
  return [w];
}
export function corridorWalls(){
  const panel=(x,y,a,b,t=.124)=>({kind:"wall",t,coords:[xy(x,y),xy(a,b)]});
  // 0723 374.91,376.92 and 380.13. The student staff room runs up to
  // the light court, then a long white corridor leads to the lounge.
  return [
    panel(25.532,27.182,25.962,27.317),
    panel(25.952,27.299,25.944,39.177),
    panel(27.517,25.254,27.518,27.923),
    panel(27.47,25.271,34.691,25.271),
    panel(27.283,27.901,27.566,27.899)
  ];
}

export function serviceFurniture(){
  return [
    place("box","meetBin",7.286,16.421,.29,.286,.43),
    place("rack","columnRack",27.734,21.902,.482,.321,1.397,-Math.PI/2),
    place("openshelf","careers",29.192,21.213,2.173,.381,2.133,Math.PI),
    place("rack","coatRail",25.068,25.864,1.805,.498,1.568,Math.PI/2),
    place("box","coatCart",24.219,25.499,.705,.483,1.031,Math.PI/2),
    place("box","coatCases",22.869,25.156,1.675,.526,.557,-.051)
  ];
}
