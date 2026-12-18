// I5 shares three overlapping survey solids. Only author the entrances
// when the original walls, aperture schedules and four approach pieces
// are still together. A changed corner, sill or door in the editor must win.
import { toLngLat } from "./campusCoordinates.js";

const plan={
  "i5-drum":1166710805,"i5-n":1164444983,"i5-e":-810439824,
  "i5-ent1-canopy":807432710,"i5-ent1-step":1920371172,
  "i5-ent2-canopy":-762653430,"i5-door2-canopy":1849332432
};
function shapeKey(f){
  // The loader omits a zero joint offset. The editor keeps it.
  const fields=[f.type,f.coords,f.groundRef,f.height,f.base,f.material,
    f.joints && [f.joints[0],f.joints[1],f.joints[2]||0],
    f.windows?.map(w=>[w.coords,w.bottom,w.top,w.kind,w.panes||1,w.rows,w.pull,w.shutter,w.glass,w.color])];
  let key=0;
  for(const c of JSON.stringify(fields))key=(Math.imul(key,31)+c.charCodeAt(0))|0;
  return key;
}

const a=6.5*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
export const fiveXY=(x,y)=>[88.79+c*x+s*y,-425.6-s*x+c*y];

// Local metres. x east, y north. The centre of the small passage must
// remain open through both the drum and the overlapping north block.
// Depths and internal returns are inferred from the 1F access sketch.
export const fiveHall=[
  [29.95,-39.445],[27.94,-39.445],[27.94,-39.826],[15.52,-39.826],
  [15.52,-40.581],[8.29,-40.581],[8.29,-31.12],[10.728,-31.12],
  [10.728,-21.103],[13.835,-21.103],[13.835,-21.754],[14.65,-21.754],
  [14.65,-22.712],[13.203,-22.712],[13.203,-26.713],[15.52,-26.713],
  [15.52,-37.103],[22.106,-37.103],[22.106,-34.77],[26.7,-34.77],
  [26.7,-37.103],[27.94,-37.103],[27.94,-37.555],[29.95,-37.555],
];

export function fiveApproach(list){
  const original=list.filter(f=>Object.hasOwn(plan,f.id));
  if(original.length!==7 || original.some(f=>f.five || f.detailShell || f.carves?.length ||
    f.panels?.length || f.cuts?.length || f.bond || f.glass || f.roof || f.color ||
    shapeKey(f)!==plan[f.id]) || list.some(f=>f.type==="floor" && Object.hasOwn(plan,f.host)))return list;
  // Extend the openings through the face. The ordinary snap to each
  // adjacent shell would distort the narrow second door at its corner.
  const coords=fiveHall.map(([x,y],i)=>toLngLat(fiveXY(x+([0,11,12,23].includes(i)?.25:0),y)));
  const cv={coords,bottom:.11,top:2.785,rail:false,fiveHall:true};
  return list.flatMap(f=>{
    if(f.id==="i5-e" || f.id==="i5-n" || f.id==="i5-drum")
      return [{...f,five:"shell",carves:[cv]}];
    if(Object.hasOwn(plan,f.id))return [];
    if(f.type==="building" && f.id.startsWith("i5-") && f.base>0 && !f.bond && !f.color &&
      !f.panels?.length && !f.windows?.length && !f.roof && !f.carves?.length){
      if(f.material==="stone")return [{...f,five:"tile"}];
      if(f.material==="darkbrick" && f.id.startsWith("i5-band-"))return [{...f,five:"stripe"}];
      if(f.material==="steel" && f.id.startsWith("i5-ac-"))return [{...f,five:"plant"}];
    }
    return [f];
  });
}
