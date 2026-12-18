// Main B1 entrance, IMG_1077 at 598.6–606.8 s. The two anti-theft
// aerials stand in front of the left-hand lane. They are not readers.
// The left end of this lane has an unlit steel pedestal next to the desk.
import { vestibule } from "./campus3dLibraryHallPlan.js";
import { northAisle as A } from "./campus3dLibraryGrid.js";

const legacy=it=>{
  if(it.kind!=="flapgate" && it.kind!=="secgate" && it.kind!=="grey")return false;
  const [t,b]=A.center(it);
  return t>.867 && t<3.02 && b>17.68 && b<21.03;
};

export function portalPlan(f,original) {
  if(original(f.items.filter(legacy))!==1359612214)return f;
  const items=f.items.filter(it=>!legacy(it)).map(it=>{
    if(it.style==="gateDesk" && original([it])===3709169341)
      return {...it,coords:A.rect(.959,17.394,4.698,.591,Math.PI)};
    if(it.kind==="table" && it.style==="readingLamp" && original([it])===3013942956)
      return {...it,style:"portalTerminals",coords:A.rect(1.571,23.342,1.874,.686,Math.PI/2)};
    return it;
  });
  // Leave 62 cm clear at the narrowest point of the right-hand lane.
  for(const [bay,b] of [17.894,19.054,20.086,20.873].entries()){
    items.push({...A.place("flapgate","portalReader",1.416,b,1.016,.16,.922),bay});
  }
  for(const b of [17.956,18.854]){
    items.push(A.place("secgate","portalPanel",2.668,b,.716,.076,1.594));
  }
  items.push(A.place("grey","portalPost",2.122,18.911,.145,.145,.797));
  const end=f.walls.find(w=>w.kind==="conc"&&Math.abs(A.center(w)[0]-1.59)<.03&&Math.abs(A.center(w)[1]-22.30)<.01);
  if(end && items.some(it=>it.style==="portalTerminals")){
    // The grille is a rolling screen, the two chairs belong to the
    // terminals beyond it. The stair returns through a rectangular
    // opening below its own exit sign.
    items.push(A.place("grey","portalGrille",1.719,21.464,1.018,.328,.941,Math.PI/2));
    items.push(A.place("white","stackClock",1.614,22.161,.394,.064,2.692,0,2.298));
    items.push(A.place("white","portalHead",.584,22.301,1.29,.202,3.063,0,2.209));
    items.push(A.place("white","portalReturn",1.123,23.253,1.965,.201,3.063,Math.PI/2));
  }
  for(const [t,b] of [[4.871,19.539],[3.028,20.332]])items.push({
    ...A.place("hatch","floorDiffuser",t,b,.19,.19,0,0,-.01),color:"#aba9a1",slotted:true
  });
  const walls=f.walls.map(w=>{
    if(w.kind!=="glass")return w;
    const key=original([w]);
    if(key===1972610930)return {...w,studyGlazing:"outer"};
    if(key!==2081985002 || !w.auto || w.doors?.length!==1)return w;
    items.push(A.place("hatch","portalMat",-1.132,19.385,1.028,2.157,.006,0,-.006));
    return {...w,studyGlazing:"outer",motif:"libraryGate"};
  });
  return vestibule({...f,items,walls},original);
}
