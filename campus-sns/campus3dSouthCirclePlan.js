// Circle Building 1, across the plaza from the store. Only refine
// the matching survey. In particular respect hand edits to a staircase
// or changes to the size and position of its receiving opening.
import {coopPlan,upperPlan} from "./campus3dSouthCoopPlan.js";
import {lanePlan} from "./campus3dSouthCircleLanePlan.js";
import {steelPlan} from "./campus3dSouthCircleFirePlan.js";
import {westShelterPlan} from "./campus3dSouthCircleShelterPlan.js";
const survey={
  "fire":618834536,"up-w":3461251486,
  "ground-w":2216581781,"ramp":451916247,"ramp-curb":3992893736,
  "ev":1837200731,"pier-m":2288135426,"1f":3690923927,"1f-floor":3421624529,
  "corr-2f":753429505,"corr-3f":3470866505,"corr-4f":1321702959,
  "pave-pil":2466219133,"1f-ev":1620653446,"2f":286717244,"3f":237111552,"4f":213010505
};

export function southCircle(groups,changes,added,key,ll,bounds,st,plate,rect){
  const get=name=>groups.get("c1-"+name);
  const known=name=>{
    const f=get(name);
    return f && !changes.has(f) && key(f)===survey[name];
  };
  // 12 lower edges in sext1-ev1-2-2. The 11th rise above the landing
  // is inferred from the total and the upper slab. Elevations at
  // s=90.22..89.47 on the middle floors are almost constant (±3 cm).
  if(["1f-ev","2f","3f","4f"].every(known)){
    // The bare-earth model misses the shallow rise into the piloti.
    // LiDAR: 32.06 outside, 32.19..21 at the edge of the stair. Join
    // that strip to the floor and to the lift sill at 32.248.
    if(known("pave-pil")){
      const floor=get("pave-pil");
      const rows=[[-137.503,32.04,32.056],[-135.54,32.059,32.065],
        [-134.891,32.112,32.111],[-134.601,32.179,32.169],
        [-134.384,32.215,32.208],[-133.889,32.243,32.223],
        [-132.903,32.247,32.233],[-130.797,32.243,32.228]];
      changes.set(floor,plate({...floor,paving:"clayHerring"},rows,84.982,97.438,
        {light:"#975e49",dark:"#694237"},7));
    }
    const shaft=get("ev"),hasLift=known("ev");
    if(hasLift){
      changes.set(shaft,{...shaft,circleShaft:true});
      // The return to the left of the extinguisher is visible at
      // ground level in sext1-ev1. Only its first metre is constrained.
      if(!get("lift-return"))added.push({id:"c1-lift-return",name:"乗り場の袖壁",
        type:"building",coords:bounds(85.008,86.079,-134.721,-134.568),
        groundRef:shaft.groundRef,height:3.64,circleCheek:true});
    }
    const returnPier=get("pier-m");
    if(known("pier-m"))changes.set(returnPier,{...returnPier,
      coords:bounds(93.581,94.219,-134.738,-134.391),circlePier:true});
    const cloister=get("1f");
    const piloti=known("1f")&&known("1f-floor");
    if(piloti)changes.set(cloister,{...cloister,circlePiloti:true});
    if(piloti&&known("ramp")&&known("ramp-curb")&&known("ground-w")){
      westShelterPlan(get,key,changes,added,bounds);
      westRamp(get,changes,added,bounds,plate);
    }
    if(piloti)coopPlan(groups,changes,added,key,ll,bounds,st,plate,rect);
    for(const [i,name] of ["1f-ev","2f","3f","4f"].entries()){
      const f=get(name);
      const side="corr-"+name,outer=get(side);
      const rails=i>0 && known(side);
      if(rails)changes.set(outer,{...outer,panels:[],circleEdge:i});
      const walls=rails?f.walls.map(w=>w.kind==="rail"?{...w,kind:"bars",style:"picket"}:w):f.walls;
      const items=f.items.map((it,j)=>{
        // The slim support visible beyond the near railing projects to
        // s≈90.65. Its size is estimated. Do not shift the lift shaft.
        if(!i&&j===3)return {...it,coords:bounds(90.463,90.691,-132.914,-132.69),
          color:"#a6978e"};
        if(hasLift&&it.kind==="lift")return {...it,centreOpening:true,panel:"strip",
          circleLift:true,hall:.373,hallOffset:-.739};
        if(hasLift&&!i&&j===0)return {...it,z0:2.18,z1:2.24};
        if(hasLift&&!i&&j===2)return {...it,coords:bounds(85.751,85.931,-134.568,-134.39),
          circleExtinguisher:true};
        return it;
      });
      const stairs=i<3?f.stairs.map(s=>({...s,circleFlight:true,
        runs:[12,11],landings:[1.13],flush:true})):f.stairs;
      changes.set(f,{...f,items,walls,stairs});
    }
    upperPlan(get,changes,key,ll,st);
    if(piloti)lanePlan(get,changes,added,key,ll,bounds,plate);
    if(piloti&&known("fire")&&known("up-w"))steelPlan(get,changes,ll);
  }
}

// West entrance. The long view, sext1-ent1-2, resolves all nine
// rail posts. The first five reappear in sext1-ent1-1. The measured
// spacing in the two independent images is about 0.64 m.
export const westBasin=[66.98,67.652,-121.704,-121.238];
export const circleRamp={
  rail:66.131,head:-122.468,pitch:.641,edge:67.498,stud:.0604,
  upper:-124.981,lower:-127.473,door:[-123.495,-122.3],wall:67.578
};
export const rampDrop=t=>-.079*Math.max(0,Math.min(1,(-125.323-t)/1.99));
function westRamp(get,changes,added,bounds,plate){
  const base=get("ground-w"),ramp=get("ramp"),fence=get("ramp-curb");
  const wall=changes.get(get("1f"));
  const rows=[[-128.942,32.106,32.112],[-127.91,32.169,32.169],
    [-127.313,32.169,32.169],[-125.323,32.248,32.248],
    [-121.243,32.248,32.248]];
  changes.set(ramp,{...plate(ramp,rows,66.066,67.767),circleRamp:true,groundBlend:.21});
  const road=(surface,sections,left,right)=>({
    ...plate({...surface,kind:"road"},sections,left,right,{light:"#282323",dark:"#25222a"}),
    circleAsphalt:true,groundBlend:.19});
  const levels=[[-137.502,32.103,32.106],[-134.505,32.116,32.082],
    [-130.116,32.119,32.105],[-128.942,32.103,32.106],
    [-126.511,32.084,32.071],[-124.213,32.052,32.047],
    [-121.243,32.045,32.089],[-118.55,32.018,32.109],
    [-117.694,32.0,32.002]];
  changes.set(base,road(base,levels,59.996,66.066));
  // Surveyed apron under the full width of the shelter. The old
  // asphalt stopped between the two outer support lines.
  if(!get("ground-apron")){
    const heights=[32.15,32.046,32.094,32.107,32.077,32.041,32.019,31.971,32];
    added.push(road({id:"c1-ground-apron",name:base.name,type:"surface"},
      levels.map(([y,z],i)=>[y,heights[i],z]),56.86,59.996));
    // Feather both exposed edges back into the surrounding DEM.
    // The original north edge was a 14 cm vertical dark ribbon.
    if(!get("ground-runout")){
      const end=[31.937,31.985,32,32,32,32,32,32,32];
      added.push(road({id:"c1-ground-runout",name:base.name,type:"surface"},
        levels.map(([t],i)=>[t,end[i],heights[i]]),55.998,56.86));
    }
  }
  for(const [suffix,section] of [["s",levels.slice(0,4)],["n",levels.slice(6)]]){
    const id="ground-w-"+suffix;
    if(!get(id))added.push(road({id:"c1-"+id,type:"surface",name:base.name},
      section.map(([t,,z])=>[t,z,t> -118?32.014:z+(suffix==="n"?.045:.005)]),66.066,67.704));
  }
  // Keep the full height of the rail solid at walking speed.
  changes.set(fence,{...fence,coords:bounds(66.038,66.213,-127.798,-122.304),
    members:[],height:.906,circleRail:true});
  changes.set(get("1f"),{...wall,circleWestEntry:true,windows:wall.windows.map((win,j)=>
    !j?{...win,kind:"opening",top:2.17}:win)});
  if(!get("washbasin"))added.push({id:"c1-washbasin",name:"西口の手洗い",
    type:"building",coords:bounds(...westBasin),
    groundRef:wall.groundRef,height:1.127,circleWashbasin:true});
}
