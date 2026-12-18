// Elevator core and the public vestibule. Local axes follow the long
// joints in the paving. IMG_1077 606–615 and 640–656, approached from
// opposite directions. All props go through the same walk and lighting
// meshes as the rooms. Only the source survey is stored in features.json.
import { northAisle as A } from "./campus3dLibraryGrid.js";

const across=Math.PI/2;
const ceilingZ=2.69;
const sourceWalls=[238355913,898959798,2197538635,1317314564,246918152];

function equipment(items) {
  function put(style,t,b,w,d,h,yaw=0,z=0,kind="white"){
    items.push(A.place(kind,"hall"+style,t,b,w,d,h,yaw,z));
  }
  // The panel beside the lift is recessed. Only the thin frame and
  // alarm bell project in front of the piers.
  put("Posters",-5.322,18.119,2.88,.616,2.7,across);
  put("Name",-7.339,16.404,4.724,.132,2.7);
  put("West",-9.62,18.106,3.414,.161,2.7,-across);
  put("LiftEnd",-9.198,19.863,1.006,.105,2.7,Math.PI);
  put("LiftEnd",-5.578,19.865,1.142,.101,2.7,Math.PI);

  // 649.87 + 650.27: the monitor is fixed to the concrete, to the
  // LEFT of the glazed screen. Under it is a separate leaflet shelf.
  put("Display",-3.257,22.106,1.442,.18,2.276,0,1.465);
  put("Trays",-2.891,22.022,2.371,.34,.808,0,.345);
  put("Bags",-4.369,22.018,.392,.341,1.259);
  put("Umbrella",-4.915,22.18,.298,.031,1.734,0,1.407);
  put("Panels",-6.595,22.146,3.727,.107,.956);
  // The back of the bays is closed off below the upper landing.
  put("LiftEnd",-10.726,22.301,4.135,.201,2.705);
  // The run of leaflets visible beyond the lift. The right end panel,
  // open plinth and four tiers can also be seen over the stair at 642.13.
  put("Glazing",-11.898,17.059,10.372,.217,2.712,across);
  put("Case",-11.445,19.163,5.562,.681,.945,across);
  put("Bin",-11.484,14.318,.208,.175,.493,across);
  // Two narrow legs and an open foot. Keep the exit width clear.
  put("Stand",-5.773,13.369,.409,.338,1.48,-.273);
  put("Mat",-7.429,12.537,2.641,1.109,.008,0,-.005,"hatch");
}

function ceiling(items,z) {
  const rows=[
    [12.562,-11.06,-9.283,-7.275,-5.537],
    [13.725,-10.978,-8.724,-6.605,-4.716],
    [15.812,-11.021,-9.104,-7.533,-5.962,-3.698],
    [17.976,-10.865,-4.438,-2.394],
    [19.832,-10.862,-4.409,-2.22],
    [20.651,-8.237,-6.445],
    [21.579,-10.819,-8.871,-5.771,-3.752,-2.208],
  ];
  for(const [b,...ts] of rows)for(const t of ts)items.push({
    ...A.place("dlight","readingSpot",t,b,.149,.149,z,0,z-.02),mount:"ceiling"
  });
  // The outer soffit is independent of the lobby ceiling. Two rows
  // of spots triangulate near t=-10.62 and -9.05 in the outward pass.
  // Repeated points in the dark glass are reflections, not extra lights.
  for(const [b,...ts] of [[8.459,-10.621,-9.053,-7.463],
                           [9.891,-10.621,-9.053,-7.463,-5.968],
                           [11.356,-10.621,-9.053,-7.463,-5.968,-4.989]]){
    for(const t of ts)items.push(A.place("dlight","readingSpot",t,b,.141,.141,2.698,0,2.675));
  }
  for(const [x,y] of [[-10.424,20.407],[-4.785,14.611]]){
    items.push({...A.place("white","studioVent",x,y,.743,.743,z,0,z-.041),mount:"ceiling"});
  }
  for(const [x,y,w] of [[-8.142,12.367,6.931],[-9.463,21.987,1.972]]){
    items.push({...A.place("white","readingReveal",x,y,w,.061,z,0,z-.024),mount:"ceiling"});
  }
  items.push(A.place("white","hallExit",-7.284,12.119,.432,.081,ceilingZ,Math.PI,2.384));
}

export function vestibule(f,original) {
  if(f.items.some(q=>q.style==="hallName") || !f.ceiling?.sections)return f;
  const keys=new Set(f.walls.map(w=>original([w])));
  if(!sourceWalls.every(k=>keys.has(k)))return f;
  const room=f.rooms?.find(q=>q.finish==="herring" && original([q])===618591469);
  if(!room)return f;
  const items=f.items.slice();
  equipment(items);
  if(f.walls.some(w=>original([w])===1322253638)) {
    items.push(A.place("white","hallDirectory",-6.371,19.946,.646,.092,1.977,Math.PI,.792));
  }
  ceiling(items,f.ceiling.z);
  const grid=[A.angle*180/Math.PI+45,.099];
  const rooms=f.rooms.map(r=>{
    if(r.finish==="herring" && original([r])===3412543273)return {...r,grid};
    if(r!==room || r.grid?.[0]!==37.04 || r.grid[1]!==.1)return r;
    const coords=r.coords.slice();
    // Stop at the door jamb. Do not leave a triangular strip of
    // paving behind the indoor reader mat and rubber floor.
    coords.splice(3,3,A.coord([-1.665,22.29]));
    coords[1]=A.coord([-4.185,11.976]);
    return {...r,grid,coords};
  });
  const boundary=[[-12.797,11.833],[-4.334,11.816],[-1.648,17.45],[-1.655,22.31],[-12.783,22.36]];
  const section={coords:boundary.map(A.coord),z:ceilingZ};
  return {...f,items,rooms,ceiling:{...f.ceiling,sections:[...f.ceiling.sections,section]}};
}
