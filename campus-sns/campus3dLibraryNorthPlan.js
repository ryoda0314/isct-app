// B1 north aisle. IMG_1077 crosses the dark threshold at 260 s and
// returns from the opposite direction at 332 and 352 s. Work relative
// to the angled shelves, independently of the east/west stack runs.
import { sinks, washCounter } from "./campus3dLibraryWashPlan.js";
import { northAisle as A } from "./campus3dLibraryGrid.js";

import { endCardPair } from "./campus3dLibraryRackLabels.js";
const pitch=1.578,top=3.376,axis=A.angle*180/Math.PI;
const overhead=q=>q.kind==="light" && A.center(q)[1]>23.4;
const pier=q=>q.kind==="white" && q.z0===0 && q.z1===3.06;
const rectangle=(t0,t1,b0,b1)=>A.rect((t0+t1)*.5,(b0+b1)*.5,t1-t0,b1-b0);

function plate(f,original){
  if(original(f.items.filter(overhead))!==2554857714)return f;
  // 778 and 320 observations of bright soffit edges on the two passes.
  // The lamps follow the gaps, not the shelves. Both fits give 3.29 m
  // to the diffuser, with the last ends at 32.54 and 25.47 m.
  const items=[];
  for(const it of f.items){
    if(overhead(it)){
      const [,b]=A.center(it);
      if(b<33.27)continue;
    }
    if(pier(it)){
      const [t,b]=A.center(it);
      if(b>33.66 && b<34.05 && t>=-10 && t<44 && it.coords.length===4){
        items.push({...it,style:"northPier",z1:top});
        continue;
      }
    }
    items.push(it);
  }
  for(let i=-7;i<=27;i++){
    const x=1.267+pitch*i;
    const lo=x>39.66 || x<4.5 ? 25.448:25.48;
    const hi=32.54;
    items.push(A.place("light","northTube",x,(lo+hi)/2,hi-lo,.112,top,Math.PI/2,3.286));
  }
  const room=(t0,t1,b0,b1)=>({finish:"rubber",grid:[axis,.5],coords:rectangle(t0,t1,b0,b1)});
  const rooms=[...f.rooms,room(-11.907,45.708,24.753,34.191),
    room(-11.907,1.118,22.341,24.755),room(1.118,4.876,24.381,24.755),
    room(35.51,45.708,24.725,24.755)];
  // Keep the upper edge of the reading vault on the south side of
  // the catalogue wall. The return aisle is under the flat ceiling.
  const ceiling={...f.ceiling,sections:[...f.ceiling.sections,
    {coords:rectangle(-11.907,45.708,25.133,34.203),z:top},
    // At the stair wall the reading-room ceiling and dark studded
    // rubber run into the recess with the two terminals (598.9 s).
    {coords:rectangle(-11.907,1.125,22.417,25.134),z:top},
    {coords:rectangle(1.125,4.88,24.381,25.134),z:top},
    {coords:rectangle(35.58,45.708,24.086,25.134),z:top}]};
  return {...f,items,rooms,ceiling};
}

const northDesk=q=>{
  if(q.kind!=="table")return false;
  const [,b]=A.center(q);
  return b>33.76 && b<34;
};
const northSeat=q=>{
  if(q.kind!=="chair")return false;
  const [,b]=A.center(q);
  return b>33 && b<33.5;
};

// IMG_1077, two passes separated by the sinks. Positions are in
// metres on the north grid, from pairs of floor contacts on adjacent
// frames. For pushed-in shells keep the bent back clear of the lip.
// [station, back projection at the floor, yaw in degrees, time, partial]
// The two short tops beyond the last piers each have a SECOND chair.
// The single next to the extinguisher (292.9 s) is the exception.
const northPlaces={
  "-996":[[-10.215,33.586,-1,313.867],[-9.704,33.357,-1,313.333]],
  "-742":[[-8.272,33.342,3,312.4],[-7.613,33.553,-7,312.4],[-6.612,33.244,-1,311.933]],
  "-426":[[-5.208,33.304,1,310.4],[-4.002,33.334,4,309.1],[-3.344,33.365,0,308.333]],
  "-110":[[-2.005,33.299,-3,307.9],[-1.118,33.624,-2,307.633],[-.264,33.38,1,306.667,true]],
  1868:[[18.681,33.357,-6,291.467]],
  2100:[[20.058,33.626,2,291.467],[20.847,33.62,-4,290.833],[21.669,33.359,1,290.833]],
  2415:[[23.336,33.221,1,289.567,true],[24.052,33.324,2,288.833],[24.955,33.117,-2,287.933]],
  2731:[[26.507,33.26,-2,286.967],[27.447,33.318,2,286.167],[28.143,33.276,1,285.5]],
  3046:[[29.8,33.573,0,283.733],[30.459,33.615,-1,283.733],[31.291,33.421,1,282.833]],
  3362:[[32.767,33.342,3,281.367],[33.485,33.588,0,281.367],[34.282,33.237,-10,280.967]],
  3617:[[35.873,33.338,1,279.9],[36.452,33.332,-7,278.933]],
};
function desks(f,original){
  if(original(f.items.filter(northDesk))!==2096004318 ||
    original(f.items.filter(northSeat))!==3400267027)return f;
  const items=f.items.filter(q=>!northDesk(q)&&!northSeat(q));
  const all=f.items.filter(northSeat);
  for(const q of f.items.filter(northDesk)){
    const [t,b]=A.center(q);
    if(t>13 && t<15){
      // The poster, recessed bowl, tap and mirror at 295.6–297.2 s.
      items.push(washCounter(sinks[0]));
      continue;
    }
    const key=Math.round(t*100),places=northPlaces[key];
    const old=all.filter(it=>Math.abs(A.center(it)[0]-t)<1.254);
    if(!places || !old.length)return f;
    const w=places.length===3?2.498:places.length===2?1.267:.835;
    const entry=A.place("table","northDesk",t,b,w,.568,.729);
    items.push({...entry,northDesk:key,places:places.length});
    items.push(A.place("white","northLightwell",t,b+.312,w+.005,.062,top));
    for(const [j,[x,back,angle,sighting,partial]] of places.entries()){
      const front=b-.284;
      const y=Math.min(front+.128,back+.207);
      const it=A.place("chair","readingShell",x,y,.393,.468,.82,angle*Math.PI/180);
      items.push({...old[Math.min(j,old.length-1)],...it,shell:"amber",northDesk:key,slot:j,
        sighting,estimated:!!partial,pullOut:Math.max(.021,y-front+.27)});
    }
  }
  return {...f,items};
}


// The long return at 333.9–352.3 s. From the hall at 246–256 s
// the gaps above and below the shelves are visible all the way through.
const equipment=q=>q.kind==="table" && q.style==="readingLamp" && Math.abs(A.center(q)[1]-24.45)<.035;
const inUnit=q=>q.kind==="chair" && Math.abs(A.center(q)[0]-7.54)<.05 && Math.abs(A.center(q)[1]-24.4)<.05;
const jamb=q=>pier(q) && Math.abs(A.center(q)[1]-24.45)<.2 && A.center(q)[0]>=6;
const endShelf=q=>q.kind==="stack" && Math.abs(A.center(q)[1]-24.73)<.12;
const spot=q=>q.kind==="dlight" && Math.abs(A.center(q)[1]-25)<.25;
const moduleT=j=>6.795+2*pitch*j;

function returnWall(f,original){
  if(original(f.items.filter(equipment))!==3823257769 ||
    original(f.items.filter(inUnit))!==1077160328 ||
    original(f.items.filter(jamb))!==3682438199)return f;
  const bank=original(f.items.filter(endShelf))===3643697772;
  const replace=original(f.items.filter(spot))===1795464169;
  const items=[];
  for(const it of f.items){
    if(equipment(it)||inUnit(it)||jamb(it)||replace&&spot(it))continue;
    if(bank&&endShelf(it)){
      const [t]=A.center(it);
      const width=t< -9?2.298:2.487;
      // Single-sided cases against the wall, spines facing the return.
      const q=A.place("stack","books",t,24.561,width,.278,2.818);
      items.push({...it,...q,bookSide:1,rows:6,books:t< -9?.642:.902,northEnd:true});
    }else items.push(it);
  }
  // The eight gaps between concrete piers have no freestanding seats.
  // The object over the first counter has a blue shell, a paper guide,
  // a horizontal slot and two cables running under the worktop.
  for(let j=0;j<=10;j++){
    const t=moduleT(j);
    const b=j===0?24.303:j>=9?24.46:24.12;
    const q=A.place("white","northPier",t,b,.638,j===0?.948:.64,top);
    items.push({...q,rackPost:j});
    if(j>=8)continue;
    items.push({...A.place("white",j?"northFiles":"northDevice",t+pitch,24.078,
      2*pitch-.638,.626,j?2.876:1.415,0,j?.461:.603),run:j});
  }
  return {...f,items};
}


// IMG_1077 243.4–246.7 s shows the empty cases above the file runs,
// three horizontal guard bars, and brackets below the edge of the deck.
function gallery(f,original){
  const old=f.walls.find(w=>w.kind==="rail"&&w.z0===3.59);
  if(!old||original([old])!==3802278547)return f;
  const walls=f.walls.map(w=>w===old?{...w,z0:4.091,h:1.158,
    coords:[[6.794,23.87],[6.794,23.242],[32.045,23.242],[32.045,23.87]].map(A.coord)}:w);
  const items=[...f.items];
  items.push(A.place("white","northBeam",22.543,24.117,32.172,.649,4.076,0,3.221));
  items.push(A.place("white","northDeck",19.419,23.524,25.28,.647,4.091,0,3.793));
  items.push(A.place("white","northHead",22.543,24.394,32.172,.421,7.61,0,4.076));
  for(let j=0;j<=10;j++){
    const t=moduleT(j);
    items.push(A.place("white","northPier",t,24.124,.643,.634,7.463,0,4.076));
    if(j>=8)continue;
    items.push({...A.place("white","northEmpty",t+pitch,23.98,2*pitch-.644,.432,6.161,0,4.076),run:j});
  }
  const rooms=[...f.rooms,{finish:"rubber",grid:[axis,.5],coords:rectangle(6.763,32.059,24.066,24.756)}];
  const ceiling={...f.ceiling,sections:[...f.ceiling.sections,
    {coords:rectangle(4.875,35.586,24.399,25.139),z:top}]};
  return {...f,walls,items,rooms,ceiling};
}


// Positions of the mobile steps are a snapshot. A dark top does not
// identify a chair. The skirt has two bands (288.38 and 341.13 s).
// Two near T=21.4 are distinct in a single frame at 345.375 s.
function steps(f){
  const items=[...f.items];
  const add=(t,b,tone,angle)=>{
    const q=A.place("white","northStep",t,b,.322,.321,.412,angle);
    items.push({...q,tone});
  };
  // Two looks at each skirt, 279.63–307.63 s. The outside radius
  // is .189 m. The step at 290 s stands farther into the walkway.
  for(const [t,b,tone,yaw] of [
    [-1.011,32.317,1,1.93],[2.151,32.344,0,2.75],[8.433,32.288,2,1.22],
    [21.151,32.337,1,2.325],[24.22,32.274,0,1.981],[28.995,32.282,1,3.37],
    [35.266,32.283,0,2.13]]){
    add(t,b,tone,yaw);
  }
  // On the return the steps sit under the first tray, rather than in
  // the centre of the passage. The lower edges are partially hidden.
  for(const [t,b,tone,yaw] of [
    [-7.432,26.221,1,2.572],[2.006,26.236,0,4.283],[10.551,24.187,1,4.31],
    [13.69,24.226,1,3.14],[15.67,24.198,0,3.706],[18.722,24.207,0,4.03],
    [21.18,24.01,1,2.934],[21.763,24.207,0,3.722],[26.582,24.217,1,2.04],
    [31.502,24.077,1,3.75],[38.416,26.254,0,4.695],[43.082,26.279,0,2.737]]){
    add(t,b,tone,yaw);
  }
  items.push(A.place("white","northLadder",34.497,24.518,.714,.486,1.474));
  items.push(A.place("white","northOutlet",35.163,24.124,.096,.037,1.109));
  items.push(A.place("hatch","powerHatch",37.425,23.082,.564,.564,.008,0,-.01));
  items.push(A.place("hatch","powerHatch",20.642,24.917,.171,.171,.008,0,-.01));
  items.push(A.place("hatch","powerHatch",27.434,25.05,.162,.162,.008,0,-.01));
  return {...f,items};
}


// Keep all editor changes. On the original 34 cases, square the two
// ends: a skew of even a few millimetres sinks a thin card into steel.
// At 279.63, 284.23, 287.93, 290.00, 299.53 and 304.23 s the corners
// are 32.06 m across the grid, 32 cm short of the air diffuser row.
function stock(f,original){
  const row=q=>q.kind==="stack"&&q.style==="books"&&A.center(q)[1]>26.1&&
    A.center(q)[1]<33.37&&A.center(q)[0]<44&&A.center(q)[0]>-11;
  const far=q=>q.kind==="stack"&&A.center(q)[0]>45.2&&Math.abs(A.center(q)[1]-29.2)<.03;
  const near=q=>q.kind==="stack"&&A.center(q)[0]< -11.65&&Math.abs(A.center(q)[1]-29.17)<.04;
  const free=original(f.items.filter(row))===142200045;
  const east=original(f.items.filter(far))===2108308962;
  const west=original(f.items.filter(near))===134417513;
  const items=f.items.map(q=>{
    if(free&&row(q)){
      const [t]=A.center(q);
      const b=Math.min(...q.coords.map(p=>A.plan(p)[1]));
      const coords=rectangle(t-.241,t+.241,b,32.061);
      const northPair=endCardPair(t);
      return {...q,coords,northPair,northCards:northPair?.[1]||"index",
        books:Math.abs(t-3.635)<.04?.93:.819,rows:6};
    }
    if(east&&far(q))return {...q,style:"journals",swatch:"northSerials",rows:6,z1:2.251,books:.924};
    if(west&&near(q))return {...q,style:"journals",swatch:"northCases",rows:6,z1:2.191,books:.906};
    return q;
  });
  return {...f,items};
}

function air(f,original){
  const old=q=>q.kind==="hatch"&&q.style==="floorDiffuser"&&A.center(q)[1]>25.3;
  if(original(f.items.filter(old))!==3484026941)return f;
  const items=f.items.filter(q=>!old(q));
  function add(t,b){
    const q=A.place("hatch","floorDiffuser",t,b,.198,.198,0,0,-.01);
    items.push({...q,northVent:true,color:"#c1c0bc",slotted:true});
  }
  // Discs on opposite aisles are offset by half a bay. The repeat
  // measured on the two floor strips agrees with the pier pitch.
  for(let j=-3;j<=13;j++){
    add(1.267+2*j*pitch,32.387);
    add(-.311+2*j*pitch,25.593);
  }
  return {...f,items};
}


// Keep the route beyond the service pair. The louvred leaf and lever
// visible at 275.43 s move together; the player-facing side is south.
function utility(f,original){
  const measured=(t0,t1,b0,b1)=>f.walls.filter(w=>{
    if(w.kind!=="conc")return false;
    const [t,b]=A.plan(w.coords[0]);
    return t>t0 && t<t1 && b>b0 && b<b1;
  });
  const items=[...f.items],walls=[...f.walls],rooms=[...f.rooms];
  if(original(measured(38,45.55,33.52,34.41))===1903277868){
    walls.push({kind:"conc",coords:[[38.66,33.996],[41.214,33.996]].map(A.coord),t:.123,
      h:top,doors:[[.111,2.367,"left"]],hardware:"libraryLouver"});
    items.push(A.place("white","northFire",45.341,33.054,.213,.213,.579,-Math.PI/2));
    items.push(A.place("white","northSignal",45.429,33.057,.12,.067,1.448,-Math.PI/2,1.169));
    rooms.push({finish:"rubber",grid:[axis,.5],coords:rectangle(41.36,45.514,34.186,35.778)});
  }
  if(original(measured(2,16,33,34.5))===409874329){
    items.push(A.place("white","northLocker",8.833,33.875,1.501,.286,2.224));
    items.push(A.place("white","northBinders",2.853,33.838,.898,.379,2.136));
    items.push(A.place("white","northLocker",15.165,33.925,.918,.196,2.239));
  }
  return {...f,walls,items,rooms};
}

export function northPlan(f,original) {
  const room=gallery(returnWall(desks(plate(f,original),original),original),original);
  if(room===f || !room.items.some(it=>it.style==="northDevice") ||
    !room.items.some(it=>it.style==="northDesk") || f.items.some(it=>it.style==="northLadder"))return room;
  const corner=q=>q.kind==="stack"&&Math.abs(A.center(q)[0]-43.06)<.05&&
    A.center(q)[1]>33.6&&A.center(q)[1]<34.05;
  if(original(room.items.filter(corner))===41671980){
    room.items=room.items.filter(q=>!corner(q));
    room.items.push(washCounter(sinks[1]));
  }
  return utility(stock(air(steps(room),original),original),original);
}
