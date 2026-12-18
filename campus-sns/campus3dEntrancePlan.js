import { toXY, toLngLat } from "./campusCoordinates.js";
import { wallFrame } from "./campus3dEnvelope.js";

// Only upgrade the original outline. Editing any measured corner or adding
// openings should return control of the exterior to the building editor.
export function originalShell(f,ring,expected,height){
  return !f.base && !f.windows?.length && !f.panels?.length && !f.carves?.length &&
    !f.cuts?.length && Math.abs(f.height-height)<.008 && ring.length===expected.length &&
    ring.every(([x,y],i)=>Math.hypot(x-expected[i][0],y-expected[i][1])<.045);
}
const four=[[128.342,-395.315],[125.626,-419.280],[143.819,-421.388],[146.624,-397.534],
  [142.552,-397.090],[143.004,-393.429],[136.578,-392.652],[136.125,-396.202]];
export function originalFour(f,ring){
  return f.material==="concrete" && !f.groundRef && !f.members?.length && originalShell(f,ring,four,17.31);
}

// Follow exactly the same control points as the east slope of I1. Retain
// a narrow light well along I4 under the continuous fence. Do not carry
// the sloping asphalt up to the basement windows.
export function serviceRoad(features){
  const slope=features.find(f=>f.id==="i1-g-slope-e");
  if(slope?.fixedHeights?.length!==11 || slope.width!==5.84 || features.some(f=>f.id==="i4-service"))return features;
  const host=features.find(f=>f.id==="oky-b-i4");
  if(!host || !originalFour(host,host.coords.map(toXY)))return features;
  const axis=slope.coords.map(toXY);
  const F=wallFrame(null,axis[0],axis.at(-1),1,0);
  const rows=axis.map(([x,y],i)=>[Math.hypot(x-axis[0][0],y-axis[0][1]),slope.fixedHeights[i]+.004]);
  const plate=(id,vertices,terrainOnly=false)=>({id,type:"surface",kind:"slab",paving:"campusAsphalt",
    groundBlend:terrainOnly?.12:.41,terrainOnly,sections:true,
    coords:vertices.map(([u,v])=>toLngLat(F.at(u,v))),grade:vertices.map(p=>p[2])});
  return [...features,plate("i4-service",[
    ...rows.map(([u,z],i)=>[u,i<3?-2.66:-2.892,z]),
    ...rows.map(([u,z],i)=>[u,i<3?2.98:2.03,z]).reverse()]),
    plate("i4-well",[[4.29,2.045,27.613],[28.044,2.045,27.613],[28.044,3.569,27.613],[4.29,3.569,27.613]],true)];
}
const original=[[61.46,-485.52],[58.29,-512.37],[84.90,-515.47],[88.07,-488.62]];
export function houseFrame(f,ring,mesh){
  if(!f || !originalShell(f,ring,original,8.12))return null;
  return wallFrame(mesh,ring[0],ring[3],-1,24.90);
}

// Sections of the drive down to the south entrance. There is an abrupt
// change at the retaining wall north of the building. Avoid extending
// that high shelf over the porch or into the lower courtyard.
export function internationalDrive(features){
  const f=features.find(v=>v.id==="oky-b-kokusai");
  if(!f || features.some(v=>v.id==="ih-drive"))return features;
  const F=houseFrame(f,f.coords.map(toXY));
  if(!F)return features;
  const plate=(id,sections,terrainOnly=false,paving="campusAsphalt")=>{
    const sides=[...sections.map(([u,,t,h])=>[u,t,h]),
      ...sections.map(([,v,t,h,r=h])=>[v,t,r]).reverse()];
    return {id,type:"surface",kind:"slab",paving,terrainOnly,groundBlend:1.25,sections:true,houseFrontage:true,
      coords:sides.map(([x,y])=>toLngLat(F.at(x,y))),grade:sides.map(p=>p[2])};
  };
  // The drive in front of the flight is set in small grey blocks. In
  // the point cloud the access road extends east and loses ~0.4 m on
  // the way to the next block. Share all seam vertices with the ramp.
  const north=[23.58,30.54,4.587,27.657,27.53];
  const knee=[23.58,30.54,1.35,27.46,27.404];
  const low=[23.58,30.54,-7.65,27.19,27.182];
  const rows=[
    // y, z at x 30.54, 34.43, 40.51, 45.16, 55.42
    [north[2],north[4],27.447,27.24,27.217,27.228],
    [knee[2],knee[4],27.36,27.206,27.19,27.22],
    [-3.41,27.281,27.236,27.185,27.197,27.293],
    [-5.12,27.246,27.212,27.183,27.209,27.31],
    [low[2],low[4],27.196,27.177,27.23],
    [-10.49,27.18,27.171,27.172]
  ];
  const lanes=[[30.54,34.43],[34.43,40.51],[40.51,45.16],[45.16,55.42]].map(([left,right],i)=>{
    const points=rows.filter(r=>r.length>i+2).map(([v,...h])=>[left,right,v,h[i],h[i+1]]);
    // Stop under the neighbouring wing, following its jogs.
    if(i===2)points.at(-1)[1]=42.231;
    if(i===3)points.at(-1)[1]=50.431;
    return plate("ih-lane-"+i,points);
  });
  // A parked city cycle by the wooden screen in iih1.jpg.
  const parked=(s,t)=>toLngLat(F.at(7.423+s*.933-t*.36,-26.687+.36*s+.933*t));
  const cycle=features.some(v=>v.id==="ih-bike")?[]:[{
    id:"ih-bike",type:"building",name:"国際交流会館の自転車",
    streetFixture:"parkedCycle",height:1.041,cycleColor:"#75787a",groundRef:parked(0,0),
    coords:[[-.882,-.259],[.882,-.259],[.882,.259],[-.882,.259]].map(q=>parked(...q))
  }];
  return [...features,...cycle,
    plate("ih-crossing",[[23.58,30.54,5.56,27.70],north,knee]),
    plate("ih-setts",[knee,[23.58,30.54,-3.41,27.328,27.281],[23.58,30.54,-5.12,27.27,27.246],low],false,"stationSetts"),
    plate("ih-drive",[low,[23.58,29,-10.65,26.79],[23.58,29,-15.15,26.2],
      [23.58,29,-19.65,25.61],[23.58,30.38,-25.42,24.93],[23.58,31.56,-32.1,24.90]]),
    plate("ih-forecourt",[[.69,23.58,-23.7,24.92],[.69,23.58,-25.42,24.93],[.69,23.58,-32.1,24.9]]),
    // Forecourt ends above the drop, as in the scan. Bring both
    // strips back to the same edge at the end of ih-forecourt.
    plate("ih-court-west",[[.69,23.58,-32.1,24.90],[.69,22.61,-38.76,24.839]]),
    plate("ih-court-east",[[23.58,31.56,-32.1,24.90],[22.61,23.371,-38.76,24.839]]),
    plate("ih-back",[[.9,23.58,5.56,27.70],[.9,23.58,2.85,27.52],[.9,23.58,1.35,27.46]],true),
    ...lanes,
    // Fill the wedge up to the retaining wall beside the descending road.
    plate("ih-bank",[[30.54,30.543,-7.65,27.163,27.167],[29.083,30.54,-10.51,26.802,27.18],
      [29,30.54,-11.4,26.69,27.16]],true),
  ];
}
