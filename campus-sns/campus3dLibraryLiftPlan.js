// IMG_1077: the plans on the column at 538.4 / 541.3 s put the public
// B1–B2 lift beside the enclosed stair north of the periodicals. The
// entrance panel at 656.33 s specifically excludes access to B2, even
// though the button and the service landing physically exist there.
// Also documented by the library, /info/news/20261210 (two lifts).
import { northAisle as A } from "./campus3dLibraryGrid.js";

const heads={
  b2:1931650895,b1:400580719,"1f":1452010799,"2f":3229881807,"3f":2311038447,
};
const piers={
  b1:[744263800,175329467,587317129,922478741],
  b2:[1984820282,2920901081,1728960666,1158993058,1790945809],
};
const shaftBlanks=new Set([2832969119,807087539]);
const t=5.208,b=39.371,w=2.368,d=2.478;

// Share the 120 mm wall offset with the walkable inside of liftSides.
// Store only the floor cut on B1 and only the ceiling cut on B2.
function northernLift(f,original,id){
  const front=id==="b1";
  const walls=new Set(f.walls.filter(w=>w.kind==="conc").map(q=>original([q])));
  if(!piers[id].every(k=>walls.has(k)))return f;
  const items=f.items.flatMap(it=>{
    if(!front)return [it];
    if(it.kind==="white" && !it.style && shaftBlanks.has(original([it])))return [];
    if(it.style==="suspended" && original([it])===1723221599)
      return [{...it,coords:A.rect(3.383,41.25,.809,.102)}];
    return [it];
  });
  const entry=A.place("lift",undefined,t,b+d/2,w,d,front?3.9:3.5);
  items.push({...entry,panel:"strip",hall:front?.227:.217,stackLift:true});
  const cut={coords:A.rect(t,b+d/2,w-.24,d-.24)};
  const cap=front?3.06:3.198;
  items.push(A.place("white","liftLintel",t,b-.114,1.103,.239,cap,0,2.1));
  const end=(w-.9)/4+.45;
  for(const s of [-1,1])items.push(A.place("white","liftJamb",t+s*end,b-.065,(w-.9)/2,.116,2.1));
  for(const y of [35.15,37.15,38.48]){
    items.push({...A.place("dlight","readingSpot",t,y,.141,.141,cap,0,cap-.021),mount:"ceiling"});
  }
  if(front) {
    return {...f,items,holes:[...(f.holes||[]),{...cut,ceil:false}]};
  }
  const ceiling={...f.ceiling,holes:[...(f.ceiling.holes||[]),cut]};
  return {...f,items,ceiling};
}

export function landingPlan(f,id,original){
  const main=f.items.find(it=>it.kind==="lift" && it.panel==="strip" && !it.stackLift);
  if(!main || f.items.some(it=>it.style==="liftLintel" || it.stackLift))return f;
  const [x,y]=A.center(main);
  if(Math.abs(x+7.282)>.08 || Math.abs(y-18.587)>.08)return f;
  const items=f.items.map(it=>{
    if(it.kind==="white" && !it.style && it.z0===2.1 && original([it])===heads[id])
      return {...it,style:"liftLintel",coords:A.rect(-7.283,19.71,.995,2*(main.hall-.177))};
    return it;
  });
  const hall={...f,items};
  if(!piers[id])return hall;
  const result=northernLift(hall,original,id);
  if(result===hall)return hall;
  if(id==="b1"){
    result.items.push(A.place("white","liftNotice",-8.201,19.928,.294,.028,1.469,Math.PI,1.259));
  }else{
    // Retain the shaft, landing and locked doors in the lecture corridor.
    result.items=result.items.map(it=>it===main?{...it,closedToPublic:true}:it);
  }
  return result;
}
