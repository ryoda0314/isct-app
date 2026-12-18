// ELSI-1. All additions are in the same local frame as the original
// hand-drawn shell. The plan guard shares the cut and door stations
// between the detailed view, the lightweight view and Walk.
import { wallFrame, tintBy } from "./campus3dEnvelope.js";
import { approach, exteriorPalette } from "./campus3dEntrance.js";
import { sevenXY, sevenGrid } from "./campus3dIshikawadaiSevenPlan.js";
import { SEVEN_CAST } from "./campus3dIshikawadaiSevenMaterials.js";
import { sevenUpper } from "./campus3dIshikawadaiSevenUpper.js";
import { sevenShell } from "./campus3dIshikawadaiSevenShell.js";
import { sevenLobby } from "./campus3dIshikawadaiSevenGlass.js";
import { sevenFurniture } from "./campus3dIshikawadaiSevenFurniture.js";
import { sevenCore } from "./campus3dIshikawadaiSevenCores.js";
import { sevenYard } from "./campus3dIshikawadaiSevenYard.js";
import { sevenLane } from "./campus3dIshikawadaiSevenLane.js";
import { southStair } from "./campus3dIshikawadaiSevenSouthStair.js";
import { sevenService } from "./campus3dIshikawadaiSevenService.js";
import { sevenGate } from "./campus3dIshikawadaiSevenGate.js";

function pier(mesh,F,S,k,api){
  const {face,band}=F;
  const x=sevenGrid[Number(k.slice(-3,-1))-2],north=k.endsWith("n"),t=north?11.96:2.6;
  // Ground shadow and four runs of formwork on the pair inside the
  // public passage. No speculative posts in the 16 m opening.
  const tone=x===42.5||x===34.5||x===50.5?0xd3cdbf:0xb7b2a8;
  const paint=S.color(tone,SEVEN_CAST);
  band(x-.35,x+.35,-.62,4.016,t-.52,t+.52,paint);
  if(x!==42.5)return;
  const base=S.color(0x817e78,.5),dark=S.color(0x8d8980,.5);
  band(x-.359,x+.359,-.176,.049,t-.527,t+.527,base);
  const {line}=approach(mesh,F,S,api);
  for(const d of [t-.525,t+.525]){
    for(const h of [.601,1.464,2.337,3.209]){
      face(x-.35,x+.35,h,h+.009,d,dark);
      for(const a of [x-.239,x+.239])
        line([a,d,h+.109],[a,d+Math.sign(d-t)*.009,h+.109],.016,tintBy(dark,.69),6);
    }
    face(x-.35,x+.35,3.553,3.945,d,paint,tintBy(paint,.703));
  }
  if(north){
    face(x-.207,x+.207,1.222,1.505,t+.533,S.color(0xf6f4eb,.5));
    face(x-.083,x+.083,1.419,1.438,t+.537,S.color(0xa26654,.5));
    for(let j=0;j<3;j++)face(x-.153,x+.153-j*.029,1.28+.035*j,1.29+.035*j,t+.537,dark);
  }
}

// Return true only if the custom drawing or solids fully represent
// the feature. The original footprint supplies contacts for the posts.
export function sevenBuilding(mesh,f,ring,g,night,api){
  const k=f.id.slice(5);
  if(!mesh && (f.seven==="upper"||f.seven==="roof"))return false;
  const F=wallFrame(mesh,sevenXY(0,0),sevenXY(1,0),-1,g);
  const S=exteriorPalette(night);
  if(f.seven==="gate")return sevenGate(mesh,S,api,f,sevenXY);
  if(k==="bikeshed"){
    sevenLane(mesh,F,S,g,api,f);
    return true;
  }
  if(k==="s-stair"){
    southStair(mesh,F,S,g,api);
    return true;
  }
  if(sevenService(mesh,F,S,g,api,k))return true;
  if(f.seven==="yard")return sevenYard(mesh,F,S,api,f,k,ring,g);
  if(f.seven==="upper" || f.seven==="roof"){
    if(k.startsWith("col-"))pier(mesh,F,S,k,api);
    else sevenUpper(mesh,F,S,g,k);
    return true;
  }
  if(k==="hall"){
    sevenShell(mesh,F,S,g,api);
    return true;
  }
  if(k==="core-w" || k==="core-e"){
    sevenCore(mesh,F,night?exteriorPalette(night*.641):S,g,f.seven,api);
    return true;
  }
  if(k==="box-w" || k==="box-e"){
    sevenLobby(mesh,F,S,g,f.seven,api);
    sevenFurniture(mesh,F,night?exteriorPalette(night*.522):S,g,k,f.seven,api);
    return true;
  }
  if(k.startsWith("exhibit-") || k.startsWith("table-")){
    sevenFurniture(mesh,F,night?exteriorPalette(night*.522):S,g,k,f.seven,api);
    return true;
  }
  return false;
}
