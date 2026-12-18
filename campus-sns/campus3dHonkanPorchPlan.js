// Main building, east–west carriage porch. See rooms/estimate-pendants.py.
// All dimensions here are measured up from the 34.30 m entrance paving.
// The building's reference elevation is 42 cm below that paving.
import { foyerLocal, foyerPoint } from "./campus3dHonkanFoyerPlan.js";

export const porch={
  level:.42, ceiling:5.94, crossing:9.194, radius:1.96, crown:4.75,
  inner:8.379, outer:9.515,
  shade:4.435, brim:.384, frame:.227, drop:.444, socket:5.89, links:60
};
export const pendantCentre=porch.level+porch.shade-porch.drop+porch.frame;

// The two wheel-stop rails sit against the return wall. The other bodies
// are portable signs, recorded here in their photographed positions.
// Dimensions are the footprint of the base, not the width of the placard.
export const porchFittings=[
  ...[-1,1].flatMap(s=>[
    {kind:"guard",x:8.325*s,y:6.493,w:.108,d:1.20,h:.837},
    // From the east (44.400 / 47.600 / 48.500 s), the second sign
    // stands under a window, facing out from the north wall.
    s<0?{kind:"blue",x:-9.844,y:6.79,w:.371,d:.416,h:1.063}
       :{kind:"blue",x:12.73,y:5.958,w:.416,d:.371,h:1.063,wall:true},
    {kind:"blue",x:9.844*s,y:11.486,w:.371,d:.416,h:1.063}
  ]),
  {kind:"cycle",x:-9.902,y:12.027,w:.494,d:.306,h:1.07},
  {kind:"portal",x:-8.693,y:12.939,w:.571,d:.373,h:1.082}
];
export function porchFootprint({x,y,w,d}){
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>foyerPoint(x+a*w/2,y+b*d/2));
}

function endArch(toLngLat,sign,half){
  const {level,crossing,radius,crown,inner,outer,ceiling}=porch;
  const span=(inner+outer)*.5*sign;
  const coords=[],zs=[];
  const point=(y,z)=>{
    coords.push(toLngLat(foyerPoint(span,y)));
    zs.push(z);
  };
  const edge=half<0?5.63:12.642;
  const start=crossing+radius*half;
  point(edge,-3);
  point(start,-3);
  for(let i=0;i<=16;i++){
    const u=i*Math.PI/32;
    point(crossing+half*radius*Math.cos(u),level+crown-radius*(1-Math.sin(u)));
  }
  point(crossing,level+ceiling+.009);
  point(edge,level+ceiling+.009);
  return {kind:"ashlar",coords,zs,thickness:outer-inner};
}

// Change the view and collision copy only. Keep the four editable source
// parts of each fixture together. Leave a modified group as the user drew it.
export function carriagePorch(features,toXY,toLngLat){
  const roof=features.find(f=>f.id==="hon-porch");
  if(!roof || roof.archPorch || roof.base!==5.67 || roof.height!==7.12 ||
    roof.members?.length!==18 || roof.panels?.length!==38)return features;
  const local=c=>foyerLocal(toXY(c));
  if(roof.coords.length!==4 || roof.coords.some((q,j)=>{
    const [x,y]=local(q);
    return Math.abs(x-(j===0||j===3?-9.525:9.52))>.019 || Math.abs(y-(j<2?5.63:12.64))>.019;
  }))return features;
  const fixed=roof.panels;
  if(!fixed.slice(0,10).every(p=>p.kind==="ashlar" && p.thickness===1 && p.zs.includes(5.82)) ||
     !fixed.slice(6,10).every((p,j)=>p.zs.includes(5.38) && p.zs.includes(4.22) &&
       Math.abs(local(p.coords[0])[0]-(j<2?-8.876:8.871))<.018 &&
       Math.abs(local(p.coords[j%2?0:1])[1]-(j%2?9.89:7.576))<.021) ||
     fixed[10].zs[0]!==5.63 || ![5.655,5.66].includes(fixed[12].zs[0]) ||
     !roof.members.slice(0,4).every(m=>m.size===.34 && m.zs[0]===5.45) ||
     !roof.members.slice(4,9).every(m=>m.size===.04 && m.zs[0]===5.62) ||
     !roof.members.slice(13).every(m=>m.size===.18 && m.zs[0]===5.49))return features;
  const lamps=new Map();
  for(const part of features)if(/^hon-(?:v-plamp-|e-plamp-(?:cap|fin|chain)-)[1-5]$/.test(part.id))
    lamps.set(part.id,part);
  if(lamps.size!==20)return features;
  for(let i=1;i<=5;i++){
    const bulb=lamps.get("hon-v-plamp-"+i);
    if(bulb.panels?.length!==36 || bulb.members?.length!==6)return features;
    const parts=[bulb,...["cap","fin","chain"].map(s=>lamps.get("hon-e-plamp-"+s+"-"+i))];
    for(const [j,f] of parts.entries()){
      // normalizeFeature rounds panel heights and enforces a 10 cm minimum.
      if(f.type!=="building" || (j===2?![4.27,4.32].includes(f.base):f.base!==[4.78,4.92,0,5.05][j]) ||
         f.height!==[4.92,5.05,4.37,5.67][j] || f.coords.length!==(j===3?4:16))return features;
      const radius=[.21,.28,.07,.032][j];
      for(const c of f.coords){
        const [x,y]=local(c);
        if(Math.abs(Math.hypot(x-(i-3)*3.518,y-8.534)-radius)>.018)return features;
      }
    }
  }
  // Raise the soffit, retain the front arches, cornice and paving guides.
  const base=porch.level+porch.ceiling+.009;
  const front=fixed.slice(0,6).map(p=>({...p,zs:p.zs.map(v=>v===5.82?base:v)}));
  const ends=[-1,1].flatMap(s=>[-1,1].map(h=>endArch(toLngLat,s,h)));
  const shell={...roof,archPorch:true,base,members:roof.members.slice(9,13),
    panels:[...front,...ends,fixed[11],...fixed.slice(13)].map(p=>({...p,porchStone:true}))};
  // The older flat arch strip and rectangular teeth occupy the same
  // space. Replace the pair only if these are the original strips.
  const row=fixed.slice(13).filter(p=>p.kind==="wall");
  if(roof.eave===.13 && row.length===19 && row.every((p,j)=>{
    const count=j===10?32:39;
    const [x,y]=local(p.coords[0]);
    const plane=j<11?y-12.76:x-(j<15?-9.65:9.64);
    return p.coords.length===count && p.thickness===.06 && Math.abs(plane)<.012 &&
      p.zs[0]===6.84 && p.zs.at(-1)===7.08 && p.zs[4]===7.02;
  })){
    shell.porchCornice=true;
    shell.eave=0;
    shell.panels=shell.panels.filter(p=>p.kind!=="wall");
  }
  const floor=features.find(f=>f.id==="hon-porch-floor-paint");
  const guide=features.find(f=>f.id==="deck-tactile-1");
  // Preserve the full northern route. Only the original straight lead-in
  // across the portal is replaced with the stainless branch in 56.800.
  const strips=floor?.paving==="granite" && floor.grade?.length===6 &&
    floor.grade.every(z=>z===34.30) && guide?.kind==="tactile" && guide.finish==="ochre" &&
    guide.coords.length===6 && guide.coords.slice(0,3).every((q,i)=>{
      const [x,y]=local(q);
      return Math.abs(x-[0,0,-.956][i])<.01 && Math.abs(y-[6.124,13.178,13.183][i])<.01;
    });
  if(strips)shell.members=[];
  const result=[];
  for(const f of features){
    if(f===roof)result.push(shell);
    else if(strips && f===floor)result.push({...f,porchFloor:true});
    else if(strips && f===guide)result.push({...f,coords:[toLngLat(foyerPoint(-3.19,13.18)),...f.coords.slice(2)]});
    else if(lamps.has(f.id)){
      if(f.id.startsWith("hon-v-"))result.push({...f,honkanPendant:true,
        base:porch.level+porch.shade-porch.drop,height:base,members:[],panels:[]});
    }else if(f.id==="hon-int-1f-ent" && f.porchFinish)result.push({...f,archPorch:true});
    else result.push(f);
  }
  return result;
}
