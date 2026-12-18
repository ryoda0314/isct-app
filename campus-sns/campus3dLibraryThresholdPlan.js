// Entrance from the plaza on the short bridge. Restore the door
// visual and the corresponding collision and interaction rectangles
// together. Heights above the library floor, as seen from 144–151 s.
import { stacks as S } from "./campus3dLibraryGrid.js";

function uniqueSeat(items,original,b1) {
  // Exactly the same four points appeared twice on each of the lower
  // floors. If either instance has since moved, respect the user's edit.
  const key=b1?3612038429:1810583668;
  const pair=items.filter(it=>it.kind==="chair"&&it.style==="readingShell"&&original([it])===key);
  if(pair.length!==2 || !pair[0].coords.every(([x,y],i)=>x===pair[1].coords[i][0] && y===pair[1].coords[i][1]))return items;
  return items.filter(it=>it!==pair[1]);
}

export function cleanBasement(f,original) {
  const items=uniqueSeat(f.items,original,false);
  return items===f.items?f:{...f,items};
}

function seats(f,original) {
  const fixed=uniqueSeat(f.items,original,true);
  return fixed.map(it=>{
    if(it.kind!=="chair")return it;
    const [x,y]=S.center(it);
    if(x<17.96 || x>18.24 || y< -15.01 || y>16.335)return it;
    if(![3424881693,2538057405,4111191194].includes(original([it])))return it;
    // First edge is the back, irrespective of winding.
    return {...it,coords:it.coords.slice(2).concat(it.coords.slice(0,2))};
  });
}
const crossing=w=>w.kind==="glass" && w.h===2.4 && S.center(w)[0]>20.58 && S.center(w)[1]< -8.2;
const cabinet=it=>it.kind==="flapgate" && S.center(it)[0]>19.5;
export function thresholdPlan(f,original){
  const items=seats(f,original);
  if(original(f.items.filter(cabinet))!==1663229806 || original(f.walls.filter(crossing))!==2617033462)return {...f,items};
  const put=(kind,style,x,y,w,d,z,a=0,base=0)=>items.push(S.place(kind,style,x,y,w,d,z,a,base));
  const walls=f.walls.map(w=>{
    if(crossing(w))return {...w,h:1.162,frame:"buttJoint",studyGlazing:"plain",pane:true};
    // The visible jamb at 144.8 and 146.5 is about 1.2 m wide. Its
    // centre and the reader are slightly offset from the strip of mat.
    if(w.kind==="conc" && original([w])===3335526285)
      return {...w,coords:[S.coord([23.308,-9.856]),w.coords[1]]};
    return w;
  });
  for(let j=0;j<items.length;j++){
    if(!cabinet(items[j]))continue;
    const y=S.center(items[j])[1]< -9.3?-9.848:-8.656;
    items[j]=S.place("flapgate","bridgeReader",22.228,y,1.219,.218,1.009);
  }
  put("hatch","bridgeMat",21.4,-9.341,4.152,1.73,.008,0,-.005);
  for(const y of [-9.823,-8.731]) {
    put("secgate","bridgePanel",20.78,y,.522,.109,1.542);
    put("white","bridgePost",19.443,y< -9?-10.004:-8.774,.131,.131,.823);
  }
  put("white","bridgeNotice",19.191,-8.731,.445,.306,1.341,Math.PI/2);
  put("white","wellFin",19.259,-15.974,.18,1.19,3.06);
  put("white","stackClock",19.141,-15.957,.448,.056,2.663,-Math.PI/2,2.215);
  put("white","wellChannel",19.252,-13.459,.132,6.068,3.06,0,2.996);
  return {...f,items,walls};
}
