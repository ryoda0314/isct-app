// IMG_1078.MOV 23.2–24.933, 54.533–66.3 and 214.067–231.267.
// The level follows the two flights, the 8.06 m column grid and the
// warning panels. The earlier 34.00 m estimate sampled the unfinished
// gallery. All signs, walk solids, sun and reflection passes share this datum.
export const GROUND=28.55,UPPER=6.10,LEVEL=GROUND+UPPER;
const third=10.40,fourth=13.75,wallTop=third-.30;
export const CLEAR=wallTop-UPPER;
// Outer edge common to the deck rail and the beam above the drive.
// IMG_1375.MOV 274.333–278.367, IMG_1488.MOV 35.800–43.500.
export const driveLip={wall:59.614,face:-2.114,head:7.804,base:5.361,end:60.152};
const delta=UPPER-5.45,fascia=4.55;
const offset=(q,d)=>({...q,zs:q.zs.map(z=>z+d)});

// Keep the existing room, riser counts and 4F / roof survey. The level
// of the intermediate floor is estimated from the section and the space
// occupied by the exposed ductwork. Move the stair landings and lift stops
// together. The landing slab itself stays 200 mm thick.
function core(f,z,next,height,oldLanding){
  const h=next-z,mid=h/2;
  const stairs=f.stairs.map(q=>q.kind==="white" && (q.z0??0)>=0 && !q.ramp
    ? {...q,z0:q.z0>0?mid:0,rise:mid}:q);
  const items=f.items.map(q=>{
    if(q.kind==="lift")return {...q,z1:h};
    if(q.kind==="platform" && Math.abs(q.z1-oldLanding)<.006)
      return {...q,z0:mid-.2,z1:mid};
    return q;
  });
  return {...f,z,height,stairs,items};
}

function storey(f){
  if(f.id==="w5-1f-floor"){
    const entry=core(f,f.z,UPPER,UPPER-f.z,2.72);
    return {...entry,walls:entry.walls.map(w=>w.h===4.73?{...w,h:fascia-f.z}:w)};
  }
  if(f.id==="w5-2f-floor")return {...core(f,UPPER,third,CLEAR,2.30),slab:UPPER-fascia-.022};
  if(f.id==="w5-3f-floor"){
    const offices=core(f,third,fourth,fourth-third,1.85);
    return {...offices,ceiling:{...offices.ceiling,z:2.96}};
  }
  if(f.id==="w5-2f"){
    const shifted=z=>Math.min(wallTop-.04,z+delta);
    // Keep the shell above the 3.69 m room ceiling and exposed ducts.
    return {...f,base:fascia,height:wallTop,soffitDrop:.167,
      windows:f.windows.map(w=>({...w,bottom:shifted(w.bottom),top:shifted(w.top)})),
      members:f.members?.map(q=>({...q,zs:q.zs.map(shifted)})),
      letters:f.letters?.map(a=>({...a,z:a.z+delta}))};
  }
  if(f.id==="w5-canopy")return {...f,base:UPPER+3.086,height:wallTop};
  if(f.id==="w5-upper")return {...f,base:wallTop,
    members:f.members?.map(q=>({...q,zs:q.zs.map(z=>Math.max(wallTop,z))}))};
  if(f.id==="w5-base" || f.id==="w5-east" || f.id.startsWith("w5-col-"))
    return {...f,height:fascia};
  if(f.id.startsWith("w5-sign-")){
    if(f.elev===34)return {...f,elev:LEVEL};
    if(f.elev===38.6)return {...f,elev:GROUND+third};
  }
  return f;
}

function external(f){
  // IMG_1375 107.30–120.97, IMG_1488 35.17–46.50. The switchback
  // ends on the raised deck. The newly graded loading road underneath
  // is independent of both landings. Use the east plateau for all five
  // vertices, including the two sides of the nearly level turn.
  if(f.id==="w5r-ramp" && f.z?.length===5){
    if(!f.groundRef && Math.abs(f.z[4]-4.543)<.006 && f.z[0]===0){
      const start=33.4,turn=34.273-start;
      return {...f,groundRef:f.coords[0],z:[0,0,turn,turn,LEVEL+.35-start]};
    }
    const turn=.405;
    return {...f,z:f.z.map((z,i)=>z+(i<2?0:i===4?delta:turn))};
  }
  if(f.id.startsWith("w5r-col-"))return {...f,height:f.height+delta};
  if(!/^w5r-(?:deck|step-|para-)/.test(f.id))return f;
  const q={...f,base:f.base+delta,height:f.height+delta};
  if(f.panels)q.panels=f.panels.map(p=>offset(p,delta));
  return q;
}

export function terraceLevels(features){
  const floor=features.find(q=>q.id==="w5-2f-floor");
  if(!floor || floor.z!==5.45)return features;
  return features.map(f=>f.id.startsWith("w5-")?storey(f):f.id.startsWith("w5r-")?external(f):f);
}
