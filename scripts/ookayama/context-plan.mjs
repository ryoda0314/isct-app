// Export the actual exclusion polygons to a local GIS working directory.
// node scripts/ookayama/context-plan.mjs out/ookayama-study/survey
import {readFileSync, writeFileSync} from "node:fs";
import {join} from "node:path";
import {BASEMAP} from "../../campus-sns/campusBasemapData.js";
import {toXY} from "../../campus-sns/campus3dFeatures.js";
import {CAMPUS_BOUNDARY, EDGES, SPOTS, WAYPOINTS, ENTRANCES} from "../../campus-sns/hooks/useLocationSharing.js";

const features=JSON.parse(readFileSync(new URL("../../public/map-3d/features.json",import.meta.url),"utf8")).features;
const coords=ring=>ring.map(([lat,lng])=>toXY([lng,lat]));
const xy=({lng,lat})=>toXY([lng,lat]);
const points=Object.fromEntries([...SPOTS,...WAYPOINTS].filter(p=>p.lng).map(p=>[p.id,xy(p)]));
ENTRANCES.forEach((e,i)=>{points["ent_"+i]=xy(e);});
const plan={
  boundary:coords(CAMPUS_BOUNDARY),
  bld:[...BASEMAP.buildings.map(b=>coords(b.p)), ...features.filter(f=>f.type==="building" && !f.id.startsWith("oky-b-")).map(f=>f.coords.map(toXY))],
  asphalt:features.filter(f=>f.type==="road"||f.type==="stairs"||f.type==="bridge"||f.type==="slope").map(f=>[f.coords.map(toXY),(f.width||2)*.5]),
  streets:Object.entries(BASEMAP.streets).flatMap(([k,lines])=>lines.map(p=>[coords(p),{major:4.6,mid:3.2,minor:1.95,ped:1.25}[k]])),
  rail:BASEMAP.rail.surface.map(coords),
  paths:EDGES.map(([a,b])=>[points[a],points[b]]).filter(r=>r[0]&&r[1]),
  existing:features.filter(f=>f.type==="tree" && !f.id.startsWith("oky-")).map(f=>[...toXY(f.coords[0]),f.height,f.crown]),
  water:BASEMAP.water.map(coords),
  pitch:BASEMAP.green.filter(p=>p.k==="pitch").map(p=>coords(p.p))
};
writeFileSync(join(process.argv[2],"exclude.json"),JSON.stringify(plan));
console.log("Campus outlines, "+plan.bld.length+" existing solids, "+plan.paths.length+" walk links.");
