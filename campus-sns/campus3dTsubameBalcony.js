// West end of the low dining balcony, over the entrance piers.
// Heights from the brick apron. IMG_1078 44.567–48.567 from below,
// 214.300–226.567 from the stairs, IMG_1375 230.167–231.267 in daylight.
import { PAINT, STEEL, paint } from "./campus3dTsubameFinish.js";
import { UPPER } from "./campus3dTsubameDatum.js";
import { coord } from "./campus3dTsubameGrid.js";

export const balcony={
  x:33.815,wall:-9.548,front:-11.971,bottom:4.548,lip:5.661,top:6.832,
  edge:33.882,outer:-11.889,inner:-9.610,intervals:22,returnEnd:41.78,
};
const {x,wall,front,bottom,lip,top,edge,outer,inner,intervals,returnEnd}=balcony;
const form=paint(0xd4d2cc,PAINT),metal=paint(0xc9c8c5,STEEL);
const tie=paint(0xb6b1aa,PAINT),hole=paint(0x88857f,PAINT);
const seam=paint(0xaba8a3,PAINT),shadow=paint(0x75716e,STEEL);

// Four formwork sheets on the short face.
export const formTieRows=[lip-.051,lip-.461,bottom+.413,bottom+.053];
export const formTieCols=[.125,.375,.625,.875].map(u=>wall+(front-wall)*u);
export function balconyGuard(w){
  return {...w,diningGuard:true,coords:[coord(edge,inner),coord(edge,outer),coord(returnEnd,outer)],
    z0:-.45,h:top-(UPPER-.45)};
}

export function balconyFace(F) {
  F.box(x,x+.152,front,wall,bottom,lip,form);
  F.box(x+.152,returnEnd,front,front+.105,bottom,lip,form);
  // Exposed form joints and four by four countersunk ties, independently
  // visible in 46.400, 47.500 and 230.733. Vary depth to catch grazing light.
  for(let i=1;i<4;i++){
    const t=wall+(front-wall)*i/4;
    F.box(x-.0016,x,t-.0019,t+.0019,bottom,lip,seam);
  }
  for(const t of formTieCols)for(const z of formTieRows){
    F.tube([x,t,z],[x-.0019,t,z],.012,tie,tie,9);
    F.tube([x-.002,t,z],[x-.003,t,z],.006,tie,hole,9);
  }
  F.box(x,x+.054,front,wall,bottom-.021,bottom,metal);
  F.box(x+.054,returnEnd,front,front+.079,bottom-.021,bottom,metal);
}

// Twenty-one thin intermediate fins between two wider ends. The row
// along the road turns out of view. Continue at the observed spacing.
export function balconyFins(F) {
  const a=lip+.035;
  function frame(P,d,n,start) {
    const w=.022;
    for(const h of [a,top-w]){
      P.box(-.027,.027,0,d,h,h+w,metal);
      P.box(-.028,.028,d*.5-.017,d*.5+.017,h-.004,h+w+.004,shadow);
    }
    for(let i=start;i<=n;i++){
      const y=d*i/n,broad=i===0 || i===n,r=broad?.014:.004;
      const lo=broad?lip:a+w;
      P.box(-.026,.026,y-r,y+r,lo,top-w,metal);
      if(broad)P.box(-.041,.041,y-.04,y+.04,lip,lip+.012,shadow);
    }
  }
  frame(F.at(edge,outer,0),inner-outer,intervals,0);
  frame(F.at(edge,outer,0,-Math.PI/2),returnEnd-edge,
    Math.round((returnEnd-edge)*intervals/(inner-outer)),1);
}

// The two elbows under the stair parapet and the straight run
// rising past the glazing form a continuous downpipe.
export const stairPier={x:26.525,y:-8.891,half:.492,drain:26.659,
  cap:4.55,bend:4.268,rise:.170,high:-9.691,gap:.145,strap:3.809};
export const pierTies=Array.from({length:8},(_,i)=>
  [.215,.839].map(v=>[stairPier.y-stairPier.half+v,3.765-.45*i]));
export function roofDrains(F,stop){
  const {drain,high,bend,rise}=stairPier;
  for(const [s,y,z] of [[drain,high,bend+rise],[34.753,-9.532,4.536]]){
    if(stop<=z)continue;
    F.tube([s,y,z],[s,y,stop],.066,metal,null,12);
    for(const h of [4.918,6.517,8.112,8.973]){
      if(h<z || h>stop-.013)continue;
      F.tube([s,y,h],[s,y,h+.013],.071,shadow,null,12);
      F.box(s-.022,s+.022,y,wall+.029,h,h+.015,metal);
    }
  }
}

// Ceiling bay centres. Lamp positions are independently observed in
// IMG_1078 2.933–24.933, 44.567–50.100 and 223.767–240.667. The return
// around the service road has a separate grid.
// (s,t,half-width,drain offset,drain projection). Pillar 2 has no
// visible pipe. The third is at the far side of the rising pavement.
export const entrancePiers=[
  [34.807,-8.930,.465,-.054,.137],
  [42.867,-8.941,.462,0,0],
  [50.927,-8.990,.454,-.022,.095],
];
export const gridPitch=.999,apronCap=4.54;
export const apronLampRows=[
  {y:-10.796,bays:[3,7,10,15,18]},
  {y:-8.056,bays:[-14,-6,-1,3,7,10,15,18]},
];
export const apronX=n=>37.371+gridPitch*(n-3);
// W3 is west of the centre of the last narrow bay, before the
// balcony return. Its centre is constrained by 223.767–227.367.
const lampX=i=>apronX(i)-(i===-1?.113:0);
export const apronLights=apronLampRows.flatMap(({y,bays})=>
  bays.map(i=>[lampX(i),y,apronCap]));

// The very same centres drive the light transmitted through the
// perforated grille, the pools on the brickwork and the tiled wall.
export function apronLightShader(){
  const row=({bays})=>{
    const coords=bays.map(i=>lampX(i).toFixed(3));
    return coords.slice(1).reduce((a,b)=>"min("+a+",abs(x-"+b+"))","abs(x-"+coords[0]+")");
  };
  return "vec2 w5Cells(float x){return vec2("+apronLampRows.map(row).join(",")+");}\n"+
    "const vec2 w5LampLine=vec2("+apronLampRows.map(row=>row.y).join(",")+");";
}
