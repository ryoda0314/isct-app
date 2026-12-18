import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle } from "./campus3dSouthStorePlan.js";
import { districtHall } from "./campus3dSouthHalls.js";
import { labFront } from "./campus3dSouthSmallLabs.js";
import { highCampus } from "./campus3dSouthHigh.js";
import { southOne } from "./campus3dSouthOne.js";
import { serviceWall,alleyWindows } from "./campus3dSouthService.js";
import { labOnePlant } from "./campus3dSouthLabOnePlant.js";

export function districtFront(m,f,h,pushAutoDoor,planeText){
  const F=objectFrame(m,h,[0,0],storeAngle),G={m,pushAutoDoor,planeText,inside:f.detailShell};
  districtHall(F,f);
  if(f.southDistrict==="se4")serviceWall(F,f.windows);
  if(f.labPlant)labOnePlant(F);
  if(f.southDistrict==="s8")alleyWindows(F,f.windows);
  if(f.southDistrict==="s1")return southOne(G,F,f);
  if(/^s[789]/.test(f.southDistrict))return highCampus(G,F,f);
  return labFront(G,F,f);
}
