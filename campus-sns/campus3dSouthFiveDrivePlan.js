// South 5 parking terrace and the lower public street. 09LD4666
// cross sections [d, outer s, upper grade, road grade, inner s, inner grade].
// Elevations are relative to TP 31.05. The cast wall is shared with
// the rendering and collision pass in campus3dSouthFiveDrive.js.
import { toLngLat } from "./campusCoordinates.js";
import { lectureXY } from "./campus3dSouthLecturePlan.js";
export const rim=[
  [-112.05,19.813,-.08,-6.927,34.61,-.06],
  [-109.59,16.945,-.03,-6.983,33.11,.068],
  [-106.85,13.622,.012,-6.976,32.7,.215],
  [-104.1,12.523,.011,-6.891,31.54,.249],
  [-100.9,11.019,.003,-6.716,30.65,.286],
  [-97.91,9.986,.042,-6.363,28.52,.305],
  [-94.921,8.816,.061,-6.009,27.62,.299],
  [-92,7.682,.06,-5.712,26.28,.27],
  [-88.97,6.517,.075,-5.368,24.68,.198],
  [-85.94,5.343,.071,-5.034,24.12,.172],
  [-83,4.228,.051,-4.717,22.6,.112],
  [-79.97,3.058,.031,-4.35,21.88,.065],
  [-76.88,1.924,.002,-3.987,21.67,.048],
  [-75.665,1.462,-.004,-3.865,15.889,-.043],
  [-74.01,.818,-.005,-3.677,14.377,-.009],
  [-70.96,-.407,.011,-3.392,14.274,.023],
  [-68,-1.519,.027,-3.102,14.271,.043],
  [-65.034,-2.597,.034,-2.886,14.279,.054],
  [-62,-3.414,.047,-2.656,14.271,.068],
  [-58.98,-4.197,.064,-2.398,14.27,.087],
  [-55.96,-5.014,.066,-2.16,14.27,.108],
  [-52.98,-5.813,.093,-1.966,14.27,.113],
  [-49.978,-6.638,.108,-1.763,14.27,.131],
  [-47,-7.418,.112,-1.58,14.27,.112],
  [-43.704,-8.054,.133,-1.433,14.27,.118],
  [-43.545,-8.076,.134,-1.429,8.56,.045],
  [-40.12,-8.586,.136,-1.312,8.56,.044],
  [-36.011,-9.25,.14,-1.2,8.56,.037],
  [-31.978,-9.781,.138,-1.076,8.56,.028],
  [-27.644,-10.247,.138,-1.001,8.56,.014],
  [-23.986,-10.771,.118,-.95,8.56,.012],
  [-19.336,-11.49,.084,-.892,8.585,.047]
];
const ll=(s,d)=>toLngLat(lectureXY(s,d));

function strip(id,name,rows,opts){
  const v=rows.map(a=>a.slice(0,3)).concat(rows.map(a=>a.slice(3)).reverse());
  return {type:"surface",id:"s5-drive-"+id,name,kind:"road",sections:true,
    coords:v.map(([s,d])=>ll(s,d)),grade:v.map(([,,z])=>+(31.05+z).toFixed(3)),
    riserFinish:"castConcrete",groundBlend:1.1,...opts};
}

export function southParking(has,next,changes,original){
  if(!has("rd-s-base",-1139012664)||!has("rd-s-g5",2053714089)||!has("sg-fence-w",39356077))return false;
  const verge=[],asphalt=[],street=[],cut=[];
  for(const [d,s,z,below,t,h] of rim){
    const inner=d< -105?.76:1.493;
    const start=s+.058,edge=s+inner;
    verge.push([start,d,z+.057,edge,d,z+.033]);
    asphalt.push([edge,d,z,t,d,h]);
    street.push([s-5.734,d,below-.013,s+.028,d,below]);
    // A DEM triangle may otherwise bridge both sides of the vertical
    // wall. Lower the ground under its footing, leaving the paving
    // planes and their true walking heights unchanged.
    cut.push([s-1.683,d,below-.632,s+1.649,d,below-.754]);
  }
  // The earlier green strip cut across the level drive to the bench.
  // Keep its editor ID. Refit it to the inside edge of the wall.
  const hedge=original.get("rd-s-g5");
  changes.set(hedge.id,{...hedge,...strip("verge",hedge.name,verge,{kind:"soil",paving:"groundcover",groundBlend:.13}),id:hedge.id});
  next.push(strip("rim-hedge","南5号館擁壁の上の生垣",verge,{kind:"shrubs",height:3.43,groundBlend:.13}));
  const road={paving:"campusAsphalt",pavingBearing:97.672};
  next.push(strip("upper","南5号館南西の駐車場と車寄せ",asphalt,{...road,groundBlend:3.46}));
  next.push(strip("lower","南5号館下の区道側の坂",street,{...road,groundBlend:3.26}));
  next.push(strip("foundation","南5号館南西の擁壁下地",cut,{terrainOnly:true,cutOnly:true,groundBlend:1.17}));
  // West planted island seen from the ramp. Preserve the point of the
  // triangle and the gap to the bench, just clear of the handrail.
  if(has("rd-s-g4",2128516564)){
    const old=original.get("rd-s-g4");
    changes.set(old.id,{...old,kind:"soil",paving:"grass",coords:[ll(29.329,-84.866),ll(31.988,-80.174),ll(18.763,-77.981),ll(19.818,-81.391)],
      grade:[31.387,31.361,31.202,31.21]});
  }
  // 5.6 m wide sunken strip. An exposed wall between it and the
  // turning area is visible in the SSC entrance 1 oblique view.
  next.push(strip("well","南5号館南面のドライエリア",[
    [8.521,-43.628,-3.121,14.444,-43.628,-3.18],
    [8.521,-31.682,-3.15,14.444,-31.682,-3.206],
    [8.521,-16.796,-3.152,14.444,-16.796,-3.192]
  ],{groundBlend:0,kind:"slab"}));
  next.push(strip("subgrade","南5号館ドライエリアの底と側壁の下地",[
    [7.295,-44.941,-3.981,15.72,-44.941,-3.945],
    [7.295,-15.681,-3.98,15.72,-15.681,-3.949]
  ],{terrainOnly:true,cutOnly:true,groundBlend:.451}));
  return true;
}
