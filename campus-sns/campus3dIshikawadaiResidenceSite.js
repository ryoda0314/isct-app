// Terrain on both sides of the main house. The crease at x=55.42
// shares elevations with ih-lane-3. Each row is [x, ...[y, TP]].
import { toXY, toLngLat } from "./campusCoordinates.js";
import { originalResidence, familyId, singleId, residenceFrame } from "./campus3dIshikawadaiResidencePlan.js";

const road=[
  [55.42,[-3.41,27.293],[1.35,27.22],[4.587,27.228]],
  [58.25,[-3.48,27.284],[1.35,27.219],[4.587,27.18]],
  [62.70,[-1.53,27.286],[1.35,27.222],[4.587,27.168]],
  [65.563,[-.862,27.283],[2.254,27.239],[4.687,27.182]],
  [69.851,[.086,27.32],[3.912,27.229],[7.56,27.16]],
  [73.545,[.82,27.304],[5.836,27.237],[9.064,27.184]],
  [76.993,[1.693,27.251],[6.91,27.246],[10.464,27.239]],
  [78.831,[2.055,27.292],[7.25,27.26],[11.411,27.345]],
  [81.146,[2.322,27.329],[7.781,27.33],[12.447,27.502]],
  [83.492,[2.363,27.441],[7.91,27.436],[12.14,27.626]],
  [85.239,[2.416,27.528],[7.89,27.504],[11.55,27.552]],
  [88.9,[2.52,27.658],[8.21,27.65],[11.117,27.689]]
];

// 09LD4676-lp, ground returns in flight lines 55–57. The bright
// grass/kerb band bends south at the gap in the fence. Keep the
// terrace datum through the I5 part to meet the adjacent paths, then
// blend the crossfall into the drive at the east gate. Three columns
// per station are x, [south y, TP] and [north y, TP].
const northWalk=[
  [24.277,[8.642,27.70],[10.956,27.70]],
  [26.294,[8.616,27.70],[10.998,27.70]],
  [29.494,[8.146,27.70],[11.172,27.70]],
  [31.713,[7.911,27.70],[11.417,27.70]],
  [34.853,[8.117,27.70],[11.747,27.70]],
  [39.762,[8.677,27.70],[12.117,27.70]],
  [44.29,[8.729,27.70],[12.572,27.70]],
  [48.671,[8.838,27.70],[12.846,27.70]],
  [51.663,[9.027,27.688],[13.054,27.691]],
  [53.448,[9.141,27.643],[13.143,27.652]],
  [55.352,[9.364,27.629],[13.26,27.647]],
  [57.711,[10.073,27.602],[13.154,27.633]],
  [60.647,[10.217,27.607],[13.154,27.619]],
  [64.073,[9.883,27.603],[13.154,27.597]],
  [67.742,[9.876,27.594],[13.149,27.609]],
  [71.435,[9.966,27.572],[13.097,27.602]],
  [73.883,[10.838,27.608],[13.35,27.604]],
  [76.139,[11.736,27.613],[13.598,27.621]],
  [77.571,[12.128,27.563],[13.598,27.616]],
  [78.831,[11.411,27.345],[13.598,27.611]]
];

export function residenceSite(features){
  const F=residenceFrame(null),added=[];
  const add=(id,rows,paving="campusAsphalt",terrainOnly=false)=>{
    const points=rows.map(([x,[y,z]])=>[x,y,z])
      .concat(rows.map(([x,,[y,z]])=>[x,y,z]).reverse());
    added.push({id,type:"surface",kind:"slab",coords:points.map(([u,v])=>toLngLat(F.at(u,v))),
      grade:points.map(p=>p[2]),sections:true,groundBlend:.68,terrainOnly,paving,houseFrontage:id.startsWith("ih-family-")||id.startsWith("ih-gate")});
  };
  const fits=id=>{
    const f=features.find(g=>g.id===id);
    return !!f && originalResidence(f,f.coords.map(toXY));
  };
  const has=id=>features.some(f=>f.id===id);
  const trees=rows=>rows.forEach(([x,y,h,d,kind,courtForm],i)=>{
    const id=(x>0?"ih-family-tree-":"ih-single-tree-")+i;
    if(!has(id))added.push({id,type:"tree",coords:[toLngLat(F.at(x,y))],kind,height:h,crown:d,courtForm});
  });
  if(fits(familyId) && !has("ih-family-road")){
    trees([[54.551,8.987,12.628,9.872,"broad"],[59.768,9.634,12.741,11.978,"broad"],
      [67.206,7.953,4.653,6.046,"round","verge"],[45.232,5.971,7.147,3.012,"round"]]);
    // B16 in the original outdoor map. The seat size, orientation
    // and style are estimates. Keep the pin as its centre.
    if(!has("ih-lane-bench"))added.push({
      id:"ih-lane-bench",type:"wall",kind:"bench",style:"cantilever",
      height:.429,thickness:.451,coords:[42.909,44.709].map(x=>toLngLat(F.at(x,.2)))
    });
    const grass=features.find(f=>f.id==="rd-i-g4");
    const drawn=[[-7.165,5.721],[57.738,10.282],[58.203,6.304],[-6.59,.76]];
    if(grass?.type==="surface" && grass.kind==="green" && !grass.grade &&
      grass.coords.length===4 && grass.coords.every((q,i)=>{
        const [x,y]=toXY(q),[u,v]=F.at(...drawn[i]);
        return Math.hypot(x-u,y-v)<.034;
      })){
      const edge=northWalk.slice(0,12).map(([x,[y]])=>toLngLat(F.at(x,y)));
      const a=(x,y)=>toLngLat(F.at(x,y));
      // Do not alter the authored polygon. Keep both sides of the
      // drive free from the grass strip and leave the old west seam.
      features=features.map(f=>f===grass?{...f,coords:[
        grass.coords[0],a(13.249,6.822),a(23.236,7.336),a(23.58,5.557),
        a(23.574,3.09),grass.coords[3]
      ]}:f);
      added.push({...grass,id:"ih-family-verge",coords:[a(29.49,5.559),...edge.slice(2),
        grass.coords[2],a(30.552,4.678),a(30.535,5.55)]});
      add("ih-family-upper",northWalk);
      add("ih-family-turn",[[23.58,[5.56,27.70],[8.641,27.70]],
        [26.295,[5.56,27.70],[8.616,27.70]],[29.494,[5.56,27.70],[8.146,27.70]]]);
      add("ih-family-cycle",[[57.711,[13.154,27.633],[15.993,27.648]],
        [60.647,[13.154,27.619],[15.993,27.63]],
        [64.073,[13.154,27.597],[15.993,27.631]]]);
    }
    add("ih-family-road",road);
    add("ih-family-north",road.map(([x,,a,b])=>[x,a,b]));
    add("ih-gate",road.slice(7,11).map(([x,,,b])=>[x,b,[13.598,x>83.7?27.699:27.611]]));
    add("ih-gate-neck",[[78.831,[13.598,27.611],[17.977,27.674]],
      [81.146,[13.598,27.611],[17.977,27.66]],[83.492,[13.598,27.611],[17.977,27.66]]]);
    // I9's yard is paved up to both walls. Carry the grade beyond
    // the opening and taper it into the surveyed courtyard.
    add("ih-gate-west",[[76.139,[13.598,27.621],[17.977,27.677]],
      [78.831,[13.598,27.611],[17.977,27.674]]]);
    add("ih-gate-junction",[[76.139,[17.977,27.677],[24.771,27.717]],
      [78.831,[17.977,27.674],[24.771,27.723]],
      [81.146,[17.977,27.66],[24.771,27.724]],
      [83.492,[17.977,27.66],[24.771,27.717]]]);
    add("ih-outer",[[88.9,[-6.346,27.539],[2.52,27.658]],
      [90.326,[-6.346,27.555],[2.52,27.692]]]);
  }
  if(fits(singleId)&&!has("ih-single-court")){
    const box=(id,a,b,c,d,l,h,paving,terrainOnly)=>add("ih-single-"+id,
      [[a,[c,l],[d,h]],[b,[c,l],[d,h]]],paving,terrainOnly);
    trees([[-18.163,-20.547,6.742,4.923,"round"],[-16.393,-30.781,5.897,4.652,"broad"],
      [-4.488,-19.556,4.449,3.451,"round"],[-4.416,-31.591,5.267,4.208,"broad"]]);
    box("court",-22.18,-2.613,-36.395,-14.82,24.884,24.913,"stationSetts",true);
    box("entry",-2.613,.714,-36.395,-14.82,24.875,24.878);
    box("links",-14.519,-2.614,-18.787,-17.338,24.938,24.959,"walkBond");
    box("alley",-14.631,-2.613,-34.942,-33.397,24.895,24.9,"walkBond");
    box("path",-9.182,-7.973,-33.397,-18.787,24.9,24.938,"walkBond");
  }
  return added.length ? features.concat(added) : features;
}
