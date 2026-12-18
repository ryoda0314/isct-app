// South gallery. IMG_1078 65.600–86.567 and 198.900–214.300.
// The outer frame is behind the downpipes. The writing shelf at the
// lowered floor and the drip on the gallery side have different depths.
import { coord, plan, centre } from "./campus3dTsubameGrid.js";
import { PAINT, STEEL, paint } from "./campus3dTsubameFinish.js";
import { CLEAR } from "./campus3dTsubameDatum.js";

export const south=-9.463,sill=.703,header=3.033;
const pitch=8.06/8,begin=-9.70,wall=-9.374;
const mullion=i=>i===0?begin:10.64+(i-20)*pitch;
const end=mullion(44);
export const southPanes=Array.from({length:45},(_,i)=>mullion(i));

const front=-9.526,inside=-9.234;
const white=paint(0xdad9d2,PAINT),sash=paint(0xc4c1b9,STEEL);
const dark=paint(0x57524d,STEEL),rim=paint(0x88858a,STEEL);
const skin=paint(0xe7e6df,PAINT);
const line=(x0,x1,y)=>[coord(x0,y),coord(x1,y)];

// Supply the exact wall segments to the walk system. Their frames
// are modelled once below instead of a second set at the default pitch.
export function sashWalls(low,east){
  const strip=(a,b,z0)=>({kind:"conc",t:.27,z0,h:sill-z0,coords:line(a,b,wall)});
  const glass=(coords,z0,top)=>({kind:"glass",t:.063,z0,h:top-z0,
    coords,diningSash:true,diningJamb:true});
  return [
    strip(begin,2.817,0),strip(2.817,end,low),
    glass(southPanes.map(x=>coord(x,south)),sill,header),
    glass(Array.from({length:9},(_,j)=>coord(end+(east-end)*j/8,south)),low,header),
    {kind:"wall",coords:line(-22,east,wall),t:.18,z0:header,h:CLEAR-header-.01},
  ];
}

export function sashReturn(w){
  const [x,t]=plan(w.coords[0]),[b,u]=plan(w.coords.at(-1));
  // Both doors into the vestibule. Keep the inner slider positions,
  // extending the short side returns to meet the new glass line.
  if(t< -8.89 && Math.abs(u-t)<.16 && b>x && b<41){
    if(w.kind==="glass" && Math.abs(x+16.7)<.03)
      return [{...w,diningSash:true,coords:line(x,b,south),h:header}];
    if(w.kind==="glass" && x< -21.96)
      return [{...w,diningSash:true,z0:sill,h:header-sill,coords:w.coords.map(p=>coord(plan(p)[0],south))}];
    if(w.kind==="conc" && x< -21.96)return [{...w,t:.27,h:sill,coords:line(x,b,wall)}];
    if(w.kind==="ext" && x< -23)return [{...w,coords:[w.coords[0],coord(b,wall)]}];
    if(t> -9.09 && ["glass","wall","conc"].includes(w.kind))return [];
  }
  if(t< -8.89 && u> -8.85 && x< -9.65 && x> -21.5 &&
     (w.kind==="glass" || w.kind==="wall")){
    const offset=t-south;
    const doors=w.doors?.map(([a,b,...prop])=>[a+offset,b+offset,...prop]);
    return [{...w,...(doors?{doors}:{}),coords:[coord(x,south),...w.coords.slice(1)]}];
  }
  return null;
}

export function keepDrain(it){
  if(it.kind!=="cyl" || it.z0!==0 || it.z1!==3)return true;
  return Math.abs(centre(it)[1]+9.21)>.024;
}

// The handles are fittings on the room side. The repeating arrangement
// is inferred from 75.000, 76.200, 78.567, 207.733 and 212.567.
export function sashDetail(F,low,east) {
  const {box}=F;
  function sillBand(a,b,h){
    box(a,b,front,-9.481,h,sill,white);
    box(a,b,-9.254,-9.191,h,sill,white);
    box(a,b,front-.024,-9.151,sill-.035,sill+.006,sash);
    box(a,b,front-.022,-9.474,sill+.006,sill+.019,rim);
    box(a,b,front-.001,-9.348,sill+.019,sill+.046,sash);
    box(a,b,front-.01,front+.031,sill+.02,sill+.025,dark);
  }
  sillBand(-22,-16.70,-.006);
  sillBand(begin,2.817,-.006);
  sillBand(2.817,end,low-.011);
  box(2.817,end,inside,-8.903,.668,.716,skin);
  box(2.817,end,-9.195,-8.895,low,.683,skin);
  function post(x,z,i){
    const d=i%2?.016:.022;
    box(x-d,x+d,front,-9.424,z,header,sash);
    box(x-d-.004,x-d,front+.032,-9.472,z,header-.009,dark);
    box(x+d,x+d+.004,front+.032,-9.443,z,header-.009,rim);
    if(i%2===0)box(x-.015,x+.015,-9.424,-9.371,z,header,white);
    if(i%4===2){
      const a=x-.078;
      for(const h of [1.115,1.254])box(a,x-.012,-9.391,-9.376,h,h+.011,dark);
      box(a,a+.011,-9.393,-9.376,1.115,1.265,dark);
      box(a+.001,a+.012,-9.376,-9.372,1.115,1.265,rim);
    }
  }
  southPanes.forEach((x,i)=>post(x,i===44?low:sill+.022,i));
  for(let i=1;i<=8;i++)post(end+(east-end)*i/8,low,i);
  box(end,east,front,-9.364,low,low+.052,sash);
  // The inside of the head is pale ochre between the transverse
  // beams. The metal flashing finishes at the outer edge of the frame.
  box(-22,east,-9.293,-9.171,header-.013,3.707,paint(0xc8b793,PAINT));
  box(-22,east,-9.297,-9.116,header-.071,header+.044,skin);
  box(begin,east,front,inside,header-.038,header+.021,sash);
  box(begin,east,front-.003,front+.015,header-.008,header+.007,dark);
  for(let i=0;i<=5;i++){
    const x=mullion(4+8*(i-2))-.065,t=front-.136;
    F.tube([x,t,.006],[x,t,header+.013],.067,sash,null,12);
    for(const h of [.39,2.682]){
      F.tube([x,t,h],[x,t,h+.016],.072,rim,null,12);
      box(x-.019,x+.019,t,front+.03,h,h+.018,dark);
    }
  }
}
