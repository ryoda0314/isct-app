// WL1-301. The plan has three directions of fixed seating. Each entry
// is a distance back along the bank, then (transverse centre, count)
// for each continuous block in that row. Dimensions in metres. The
// 29 loose chair symbols in the drawing do not denote fixed seats.
// See west-district.md for the calibration and conflicting capacities.
import { toXY } from "./campusCoordinates.js";
const bankData=[
  [-11,[
    [7.327,3.036,6],[8.11,2.901,6],
    [8.893,2.503,5],[9.675,2.353,5],
    [10.458,2.445,6],[11.24,2.537,7],
    [12.757,1.326,4,3.618,2],[13.54,1.192,4,3.482,2],
    [14.323,1.04,4,3.577,3],[15.105,0.887,4,3.424,3],
    [15.888,0.734,4],[15.815,3.817,2],
  ]],
  [32,[
    [4.747,3,7],[5.53,3.017,9],
    [6.313,3.017,11],[7.095,4.795,6,1.202,6],
    [7.878,5.04,7,0.957,7],[8.663,5.285,8,0.713,8],
    [10.279,6.782,2,3.487,9,-0.295,4],[11.062,8.023,2,6.799,2,3.504,9,-0.278,4],
    [11.844,7.533,5,3.504,9,-0.034,3],[12.627,0.211,2,7.533,5,3.504,9],
    [13.412,7.289,4,3.504,9,0.456,1],[15.132,2.212,6],
  ]],
  [75,[
    [3.234,1.893,5],[4.017,2.063,5],
    [4.799,1.971,6],[5.582,2.121,6],
    [6.364,3.252,2],
  ]],
];
const rad=Math.PI/180;
const banks=bankData.map(([angle,rows])=>{
  const c=Math.cos(angle*rad),s=Math.sin(angle*rad);
  return {angle,c,s,rows,run:([x,y])=>c*y-s*x-rows[0][0]};
});
// The cross aisle separates the two groups of rows. In the narrow
// sectors some rows terminate in an aisle or share the top landing.
// Keep the same eleven rises, landing height and ceiling as surveyed.
const limits=[-.392,.392,1.174,1.957,2.740,3.523,5.043,5.967,6.748,7.531,8.316];
const tier=p=>limits.reduce((i,t)=>i+(Math.max(...banks.map(b=>b.run(p)))>=t?1:0),0);
const grade=i=>i*.2;

// Half-plane clipping in the local room frame. Each polygon sits in
// one of the four rectangular widths of the existing stepped shell.
function clip(poly,test){
  const out=[];
  for(let j=0;j<poly.length;j++){
    const p=poly[j],q=poly[(j+1)%poly.length],a=test(p),b=test(q);
    if(a>=0)out.push(p);
    if(a*b<0){
      const t=a/(a-b);
      out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);
    }
  }
  return out;
}
function rakedFloor(point){
  const parts=[];
  const widths=[
    [-6.61,6.48,1.24,4.35],[-7.17,7.18,4.35,8.35],
    [-7.876,7.799,8.35,12.845],[-8.534,8.53,12.845,16.653]
  ];
  for(const [x,u,y,v] of widths){
    const block=[[x,y],[x,v],[u,v],[u,y]];
    for(const family of banks){
      let poly=block;
      for(const other of banks)if(other!==family)poly=clip(poly,p=>family.run(p)-other.run(p));
      for(let i=0;i<=limits.length && poly.length>=3;i++){
        const q=i===limits.length?poly:clip(poly,p=>limits[i]-family.run(p));
        const area=Math.abs(q.reduce((a,[s,t],j)=>{const [r,b]=q[(j+1)%q.length];return a+s*b-r*t},0));
        if(q.length>=3 && area>.00004){
          const z1=grade(i);
          const nose=i===0?-1:q.findIndex((p,k)=>[p,q[(k+1)%q.length]].every(v=>
            Math.abs(family.run(v)-limits[i-1])<1e-6));
          parts.push({kind:"platform",coords:q.map(p=>point(...p)),z0:z1-.3,z1,
            color:"#58585a",westTier:i,westNose:nose});
        }
        if(i<limits.length)poly=clip(poly,p=>family.run(p)-limits[i]);
      }
    }
  }
  const side=(left)=>widths.flatMap(q=>[point(q[left?0:1],q[2]),point(q[left?0:1],q[3])]);
  return {parts,hole:{coords:[...side(false),...side(true).reverse()],ceil:false}};
}
function seating(point){
  const seats=[];
  let block=0;
  for(const {c,s,rows} of banks){
    const room=(x,y)=>[x*c-y*s,x*s+y*c];
    for(const [depth,...groups] of rows)for(let j=0;j<groups.length;j+=2){
      const mid=groups[j],n=groups[j+1];
      for(let i=0;i<n;i++){
        const x=mid+(i-(n-1)*.5)*.4894,p=room(x,depth),z0=grade(tier(p));
        const at=(dx,dy)=>point(...room(x+dx,depth+dy));
        seats.push({kind:"lounge",z0,z1:z0+.94,color:"#992f32",color2:"#d9b578",
          coords:[at(-.242,.268),at(.242,.268),at(.242,-.268),at(-.242,-.268)],
          theatreBlock:block,aisleEnd:i===n-1});
      }
      block++;
    }
  }
  return seats;
}

export function lectureTheatre(f,point){
  if(f.items?.filter(it=>it.kind==="lounge").length!==234 ||
    f.items.filter(it=>it.kind==="platform").length!==56 || f.holes?.length!==1)return f;
  const [x,y]=toXY(f.coords[0]),[u,v]=toXY(point(6.52,-.05));
  if(Math.hypot(x-u,y-v)>.06)return f;
  const {parts,hole}=rakedFloor(point);
  const rest=f.items.filter(i=>i.kind!=="lounge" && i.kind!=="platform");
  // The slatted inner lining was continuous across the door from
  // the stair tower. Both walls have the same datum along this bay.
  const walls=f.walls.map((wall,i)=>i===22 && wall.kind==="slat" && !wall.doors
    ?{...wall,doors:f.walls[1].doors}:wall);
  return {...f,walls,westTheatre:true,holes:[hole],items:[...parts,...seating(point),...rest]};
}
