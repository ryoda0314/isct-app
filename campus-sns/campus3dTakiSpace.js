// Taki Plaza. Metres on the plan_ab structural grid. The western stair,
// the roof fan and both basement courts share these axes.
import { toXY } from "./campusCoordinates.js";
import { joinery } from "./campus3dJoinery.js";

export const TAKI_SHELL="bmvj4e1wfjq0s";
export const TAKI_ORIGIN=toXY([139.6844304,35.6060015]);
const rad=6.629*Math.PI/180;
export const C=Math.cos(rad), S=Math.sin(rad);
export const plazaXY=(a,b)=>[TAKI_ORIGIN[0]+a*C+b*S,TAKI_ORIGIN[1]+b*C-a*S];
export const plazaAB=([x,y])=>{
  const u=x-TAKI_ORIGIN[0],v=y-TAKI_ORIGIN[1];
  return [u*C-v*S,u*S+v*C];
};

// These are opaque material numbers, in the same byte as the campus finishes.
// The base colour remains usable by the cuttable and software views.
export const PERFORATED=42,BOARD=43,REED_A=44,REED_B=45,SHADE=46,LCD=47;
export const ROOM=48, ASH=49, ALLOY=50, FELT=51, CEMENT=52, BULB=53, STRIP=54, FILAMENT=55;
export function paint(hex,material=ROOM) {
  return [(hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255,material/255];
}

// Reuse the existing fixture meshes, including their original vertex shading.
// Only opt in opaque indoor surfaces. Glass, the perforated screens and the
// hand-painted highlights retain their own shader and opacity.
export function shadeRoom(mesh,first) {
  const {col,n}=mesh.s;
  const packed=col instanceof Uint8ClampedArray;
  const flat=packed ? 128 : .5,tag=packed ? ROOM : ROOM/255;
  for(let i=first*4+3;i<n*4;i+=4) if(col[i]===flat) col[i]=tag;
}

export function plazaSpace(m,z0,origin=[0,0],angle=0) {
  const u=Math.cos(angle),v=Math.sin(angle);
  const local=(x,y)=>[origin[0]+u*x-v*y,origin[1]+v*x+u*y];
  const xy=(x,y)=>plazaXY(...local(x,y));
  const at=(x,y,z=0,yaw=0)=>plazaSpace(m,z0+z,local(x,y),angle+yaw);
  return joinery(m,z0,xy,at,C*u+S*v,C*v-S*u);
}
