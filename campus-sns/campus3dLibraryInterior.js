// Actual library floors. Keep these independent of the library-side entrance
// in Taki Plaza, which ends at the B1 passage, before the gate.
import { counter, fixtureAxes, plyChair, windowFitting } from "./campus3dLibraryDesks.js";
import { pentagonalTable, caster, benchPad, benchRail } from "./campus3dLibraryStudy.js";

import { terraceObject } from "./campus3dLibraryTerrace.js";
import { lobbyObject } from "./campus3dLibraryLobbyObjects.js";
import { coreDevice } from "./campus3dLibraryCoreDevices.js";
import { hallFitting } from "./campus3dLibraryVestibule.js";
import { castWall } from "./campus3dLibraryFinish.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";
import { studyFitting } from "./campus3dLibraryFittings.js";
import { studioFitting } from "./campus3dLibraryStudios.js";
import { landingDetail } from "./campus3dLibraryLanding.js";
import { readingReturn } from "./campus3dLibraryReturns.js";
import { libraryFixture } from "./campus3dLibraryCeiling.js";
import { entranceFitting } from "./campus3dLibraryThreshold.js";
import { stacksFurniture } from "./campus3dLibraryStacks.js";

export function readingFurniture(M,f,it,r,z0,z1,clocks) {
  if(f.bookTerrace && r.length===4 && it.style?.startsWith("terrace") && terraceObject(M,it,r,z0,z1))return true;
  if(f.libraryFoyer && r.length===4 && it.style?.startsWith("foyer") && lobbyObject(M,it,r,z0,z1))return true;
  if(r.length===4 && it.style?.startsWith("core") && coreDevice(M,it,r,z0,z1))return true;
  if(f.order===-1 && r.length===4 && it.style?.startsWith("hall"))return hallFitting(M,it,r,z0,z1);
  if(r.length===4 && (it.style==="liftLintel" || it.style==="liftJamb" || it.style==="liftNotice")){
    const {g,w,d}=fixtureAxes(M.m,r,z0),h=z1-z0;
    g.box(-w/2,w/2,-d/2,d/2,0,h,castWall);
    if(it.style==="liftNotice")cardFace(M,g,"liftAccess",-.144,.144,-d/2-.001,.003,h-.003);
    return true;
  }
  if(f.order<0 && r.length===4 && it.style && entranceFitting(M,it,r,z0,z1,clocks))return true;
  if(f.order<0 && stacksFurniture(M,f,it,r,z0,z1))return true;
  if(it.style==="studyPentagon" && r.length===5) {
    pentagonalTable(M.m,it,z0);
    return true;
  }
  if(r.length===4 && f.readingLanding && it.style?.startsWith("landing") && landingDetail(M,it,r,z0,z1))return true;
  if(f.order>0 && it.style?.startsWith("reading") && readingReturn(M.m,it,r,z0,z1))return true;
  if(r.length!==4)return false;
  if(it.z0>1.68 && libraryFixture(M.m,it,r,z0,z1))return true;
  if(it.style==="libraryCaster" || it.style==="readingPad" || it.style==="studyRail" || it.style==="studyWing") {
    const {g,w,d}=fixtureAxes(M.m,r,z0),h=z1-z0;
    if(it.style==="libraryCaster")caster(g);
    else if(it.style==="readingPad")benchPad(g,w,d,h);
    else benchRail(g,w,d,h,it.style==="studyWing");
    return true;
  }
  if(it.style && (it.style.startsWith("study") || (f.order===2 && !it.style.startsWith("reading")))) {
    const {g,w,d}=fixtureAxes(M.m,r,z0);
    if(studyFitting(it,g,w,d,z1-z0,clocks) || studioFitting(it,g,w,d,z1-z0,clocks))return true;
  }
  const upper=f.order>0;
  if(upper && it.style?.startsWith("window") && windowFitting(M,it,r,z0,z1))return true;
  const ply=it.kind==="chair" && it.style==="readingShell" && it.color==="#d9b963";
  const window=upper && it.kind==="table" && it.style==="readingLamp" && it.color==="#e6ca77";
  if(!ply && !window)return false;
  const {g,w,d}=fixtureAxes(M.m,r,z0),h=z1-z0;
  if(ply && w>.27 && w<.62 && d>.28 && h>.64)plyChair(g,w,d,h,upper || !!it.shell,it.shell);
  else if(window && (it.ledge || (w>1.4 && w<3)) && d<.9 && d>.4 && h>.5)counter(g,w,d,h,it.ledge);
  else return false;
  return true;
}
