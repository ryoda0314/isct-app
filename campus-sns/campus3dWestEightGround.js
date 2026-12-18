// West 8 at the level of the two covered ways. East and west wings
// have different long axes. Coordinates are in the survey frame used
// by westCourts, with +u along the east wing looking towards West 1.
// See west-district.md, 1F plan, Tokyo 09LD4655/4665 and w8ent2-1.
import { toLngLat,toXY } from "./campusCoordinates.js";

export const threshold8=.124;
export const westSlot=[-14.956,-8.961];
// v, centre, outer edge. Under the roof there are no reliable class
// 2 returns. The edge profile meets the floor at *both* doorways.
// Preserve the road elevations at either end and the grade out to
// the running track. Keep the tower's foundation control point fixed.
export const slotProfile=[
  [68.17,21.485,21.485],
  [71.97,21.463,21.516],
  [75.5,21.504,21.625],
  [79.224,21.578,21.834],
  [80.16,21.585,21.835],
  [82.87,21.541,21.835],
  [85,21.316,21.563],
  [87,21.094,21.217],
  [89.66,20.78,20.78],
  [92,20.586,20.586]
];
export const slotEdges=[westSlot[0]-.08,-14.35,-12.74,-11.18,-9.567,westSlot[1]+.08];

function westernRoad(p,add){
  const edge=(i)=>slotProfile.map(([v,z,hi])=>[slotEdges[i],v,i===2||i===3?z:hi]);
  for(let i=0;i<5;i++){
    const a=edge(i).concat(edge(i+1).reverse());
    add({id:"w8w-ramp-"+i,type:"surface",name:"西8号館 W棟 ピロティ",
      paving:i===0||i===4?"apronConcrete":"campusAsphalt",pavingBearing:277.78,
      coords:a.map(([u,v])=>p(u,v)),grade:a.map(r=>r[2]),sections:true,
      kind:i===0||i===4?"slab":"road",groundBlend:.126});
  }
}

function vestibule(f,p){
  // The initial placement opened onto the first side room. Follow
  // the *existing* through corridor to the two lift and stair doors.
  const walls=f.walls.slice(),items=f.items.slice();
  const c=threshold8,lo=c-1.26,hi=c+1.26;
  // Transparent fixed returns around one moving panel at the back
  // of a stone reveal. The shell cuts the opening but has no second
  // sliding leaf at its outer edge.
  walls[13]={...walls[13],doors:[[8.52+lo,8.52+hi]],doorHeight:2.558,motif:"w8Recess"};
  walls[14]={kind:"wall",coords:[p(lo,42.28),p(lo,41.31)],h:2.56,t:.046};
  walls[15]={kind:"wall",coords:[p(hi,42.28),p(hi,41.31)],h:2.56,t:.046};
  walls[16]={...walls[16],coords:[p(lo,41.31),p(hi,41.31)],h:2.556,doorHeight:2.211,
    doors:[[.493,1.558]],retractRight:.072,motif:"w8East",t:.063};
  // The left room needs its own clear opening after the reveal.
  walls[4]={...walls[4],doors:[[1.69,2.69],...walls[4].doors.slice(1)]};
  // The old pair of doors at the end of the hall straddled a
  // partition. Leave the lecture room dimensions and seats in place.
  walls[12]={...walls[12],doors:[[7.38,9.03,"left"]],doorFinish:"glass"};
  const rect=(a,b,x,y)=>[p(a,x),p(b,x),p(b,y),p(a,y)];
  const mat=items.findIndex(it=>it.kind==="mat");
  if(mat>=0)items[mat]={...items[mat],coords:rect(-.75,.928,40.35,41.253)};
  items.push({kind:"box",westHallPiece:true,z0:0,z1:.776,coords:rect(1.047,1.364,38.074,39.149)});
  return {...f,items,walls,westEightHall:true};
}

export function eightGround(features,xy){
  const west=features.find(q=>q.id==="w8w-base"),east=features.find(q=>q.id==="w8e-base");
  const check=(a,u,v)=>a && Math.hypot(...toXY(a).map((q,i)=>q-xy(u,v)[i]))<.065;
  const p=(u,v)=>toLngLat(xy(u,v));
  const room=features.find(f=>f.id==="w8e-1f"),leaf=features.some(f=>f.id==="w8w-1f");
  const retrofit=east?.westPiece==="passage" && !room?.westEightHall &&
    room?.walls?.[13]?.auto && room.walls[16]?.auto &&
    check(room.walls[13].coords?.[0],-8.52,42.46) && check(room.walls[16].coords?.[0],2.13,40.26);
  const fix=west?.windows?.length===88 && !west.westPiece && check(west.coords?.[0],-44.155,89.673);
  if(!fix&&!retrofit)return features;
  const add=[];
  if(fix)westernRoad(p,f=>add.push(f));
  return features.map(f=>{
    if(retrofit && f===east){
      return {...f,westRecess:true,windows:f.windows.map(w=>w.kind==="autodoor"&&check(w.coords?.[0],2.425,42.663)?
        {...w,coords:[p(threshold8-1.26,42.663),p(threshold8+1.26,42.663)],kind:"glassdoor",
          bottom:.33,top:2.888,leafFloor:room.id}:w)};
    }
    if(retrofit && f.id==="w8-piloti-clad" && f.panels?.length===12){
      // The piloti skins have their own walk edges. Keep all four
      // copies of the jamb in register (skin, shell, plan, trim).
      const panels=f.panels.slice();
      const s=[-8.52,threshold8-1.26,threshold8+1.26,9.226];
      for(let j=0;j<3;j++){
        const a=p(s[j],42.688),b=p(s[j+1],42.688),z=j===1?2.888:0;
        panels[3+j]={...panels[3+j],coords:[a,b,b,a],zs:[z,z,3.78,3.78]};
      }
      return {...f,panels};
    }
    if(retrofit && f===room)return vestibule(f,p);
    if(!fix)return f;
    if(f===west){
      const windows=f.windows.map(w=>w.kind==="glassdoor" && check(w.coords?.[0],-8.96,82.66)?
        {...w,top:2.63,leafFloor:leaf?"w8w-1f":undefined}:w);
      return {...f,windows,westPiece:"westSlot",material:"beige",westFinish:[.674,.561,.538,242/255],
        joints:[1.337,.614]};
    }
    if(f.id==="w8w-tower-1f")return {...f,westPiece:"westDrum"};
    if(f.id==="w8w-tower-step1"||f.id==="w8w-tower-step2")return {...f,westPiece:"westRim"};
    if(f.id==="w8w-1f" && f.walls?.[2]?.doors?.[0]?.[0]===7){
      const walls=f.walls.slice();
      walls[2]={...walls[2],doors:[[7,9.2,"left"]],doorFinish:"glass",doorHeight:2.30};
      return {...f,walls,westRotunda:true};
    }
    return f;
  }).concat(add);
}
