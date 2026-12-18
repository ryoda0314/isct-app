import { learning as L } from "./campus3dLibraryGrid.js";
import { fronts } from "./campus3dLibraryWingGrid.js";

// Panel stations in the continuous counter. Locate them between seats,
// independently of the task lights. The box at 32.3 projects across both
// west counters (743.90 from the south, 772.77 looking back).
const runs={
  "2f":[
    [[4.126,6.035,8.32,10.525,13.116,15.988,18.446,19.638,22.076,24.76,
      27.018,29.06,30.438,32.805,35.004,37.132,39.384,40.61]],
    [[4.126,6.296,8.544,10.416,12.597,14.866,17.062,19.073,
      21.982,24.056,26.345,28.88,30.484,31.961],[32.655,34.44,36.619]],
  ],
  "3f":[
    [[4.126,6.934,9.11,11.059,13.095,15.397,17.655,19.85,22.998,
      25.686,27.864,30.221,32.288,34.292,36.91,39.31]],
    [[4.126,6.593,8.869,11.224,13.254,15.909,18.09,20.295,22.497,
      24.542,26.469,28.428,30.892,31.961],[32.655,34.682,36.68,37.641]],
  ],
};

// Gaps in the linear lamp run at the white stays and service cabinets.
// Lamp stations are approximate. A lit one stands behind the reader at
// 727.533 s, adjacent to the lowered blind. The cases are freestanding.
const fittings={
  "2f":[
    [[5.7,6.938,8.286,9.413,10.53,11.628,15.36,16.64,17.781,18.914,20.19,
      21.484,22.634,23.815,25.011,26.437,27.618,28.717,29.94,31.173,33.651,
      34.839,35.782,36.95,38.147,39.287],[20.89,32.244]],
    [[5.723,6.863,8.069,9.149,10.297,14.217,15.385,16.559,17.69,18.879,
      20.067,21.219,22.382,23.515,24.731,25.864,27.054,28.213,29.1,31.399,
      33.371,34.411,35.612],[]],
  ],
  "3f":[
    [[8.927,10.071,11.225,12.412,13.612,14.791,15.951,17.131,18.258,
      19.46,20.618,21.82,22.978,24.151,25.334,26.505,27.676,28.836,
      30.034,31.185,32.376,33.509,34.675,35.878,39.016],[14.342,34.445]],
    [[8.698,9.795,10.972,12.112,13.242,14.439,15.631,16.728,17.913,
      19.059,20.251,21.419,22.559,23.752,24.897,26.062,27.205,28.35,
      29.536,30.705,31.607,33.17],[22.21]],
  ],
};
function plane(west){
  const sign=west?-1:1,angle=fronts[west].angle-L.angle;
  const c=Math.cos(angle),s=Math.sin(angle);
  return (kind,style,t,d,w,depth,z1,turn=0,z0=0)=>
    L.place(kind,style,t*c-sign*d*s,t*s+sign*d*c,w,depth,z1,angle+turn+(west?Math.PI:0),z0);
}

// The three original overlapping panels have distinct paths. Respect
// a revised wall or moved counter instead of remapping the surroundings.
const faces=[294684093,667031567,3987659407];
export function counterPlan(items,walls,id,original,h) {
  const base=items.filter(it=>it.kind==="table" && it.style==="readingLamp" && it.color==="#e6ca77");
  const third=id==="3f";
  const keep=walls.filter(w=>!(w.kind==="conc" && w.h===h && faces.includes(original([w]))));
  if(original(base)!==(third?139432400:1127515263) || (!third && walls.length-keep.length!==3))
    return {items,walls};
  const next=items.filter(it=>!base.includes(it));
  for(const [west,sections] of runs[id].entries()){
    const place=plane(west),sign=west?-1:1;
    const [lamps,cases]=fittings[id][west];
    for(const edges of sections){
      for(let j=1;j<edges.length;j++){
        const l=edges[j-1],r=edges[j],t=(l+r)/2;
        const end=j===edges.length-1;
        const it=place("table","readingLamp",t,.535,r-l-.0015,.71,.72);
        const lights=lamps.filter(x=>x>=l && x<r).map(x=>[sign*(x-t),!third && west===1 && x===8.069]);
        next.push({...base[0],...it,ledge:{west,l,r,end,lights,tip:l===4.126}});
      }
    }
    for(const x of cases){
      next.push(place("white","windowCase",x,.703,.204,.204,.587,Math.PI));
    }
    if(west){
      next.push(place("white","windowCabinet",32.31,.539,.698,.746,h));
      if(third)next.push(place("white","studyFan",7.272,.642,.27,.24,1.077,Math.PI*.55,.72));
    }
  }
  return {items:next,walls:third?walls:keep};
}
