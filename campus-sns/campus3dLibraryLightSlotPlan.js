// South wall. IMG_1077 at 153–159 s and 218–224 s, with the reverse
// view in the library supporters' 2024 self-guided tour. Rows are in
// front of glass and metal blades, with white facing blocks behind.
import { stacks as S } from "./campus3dLibraryGrid.js";

// Fix the two brick faces to the same arris. At 455.1 and 456.63 s
// the discs in the return aisle sit about 0.4 m off this wall. The
// guard is on the room side of a narrow lip, not on top of the void.
export const southBrick=-16.539;
const outer=southBrick-.02,inner=-15.5115;
const gallery=(through)=>({coords:S.rect(6.795,(inner+outer)/2,23.49,inner-outer),...(through?{}:{ceil:false})});
export function ceilingSlot(ceiling) {
  return {...ceiling,holes:ceiling.holes.concat(gallery(true))};
}

const end=w=>w.kind==="conc"&&w.t===.1&&S.center(w)[1]< -16.5&&S.center(w)[0]<19.06;
export function southSlot(f,original) {
  const lastRib=f.items.find(it=>it.style==="castRib"&&original([it])===971187805);
  if(!lastRib || original(f.walls.filter(end))!==1488977953)return f;
  const walls=f.walls.filter(w=>!end(w));
  const line=(x0,x1,y)=>[[x0,y],[x1,y]].map(S.coord);
  walls.push({kind:"conc",stacksBrick:true,t:.092,h:3.8,coords:line(-5.51,19.139,southBrick-.046)});
  walls.push({kind:"glass",pane:true,frame:"buttJoint",studyGlazing:"plain",h:1.094,
    coords:line(-5.429,19.13,-15.417)});
  const items=f.items.filter(it=>it!==lastRib);
  for(const x of [-5.029,-.146,4.304,9.316,13.781,18.535]){
    const z=x<13.42?2.416:2.928;
    items.push(S.place("white","wellFin",x,-15.854,.14,.848,z));
  }
  for(const [x0,x1,z] of [[-5.505,13.453,2.416],[13.453,19.143,2.928]]){
    const x=(x0+x1)/2,w=x1-x0;
    items.push(S.place("white","southSlot",x,-15.9535,w,1.25,z+.7,0,z-.004));
    items.push(S.place("glow","wallStrip",x,-15.48,w,.107,.065,0,.013));
  }
  const holes=original(f.holes)===2969069606 ? f.holes.concat(gallery(false)) : f.holes;
  return {...f,walls,items,holes};
}
