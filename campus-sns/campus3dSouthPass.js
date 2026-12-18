// Split the South 4 shop shader only on hardware that can draw a base
// pass while linking. IDs 108 and 123–126 are also used on the adjacent
// streets. Pick a shorter program only if the entire triangle is in its
// domain. Leave crossed boundaries, tag gradients and old data on the
// general variant. The index stream and transparent draw order never move.
import { storeAngle } from "./campus3dSouthStorePlan.js";

export const SOUTH_SALES=17, SOUTH_ENTRIES=18, SOUTH_CLUB=19, SOUTH_THREE=20, SOUTH_LAB=21;
export const southPrograms=["SALES","ENTRIES","CLUB","THREE","LAB"];
export const southPass=id=>id>=SOUTH_SALES&&id<=SOUTH_LAB;

export function firstSouthPass(stop){
  if(!stop)return null;
  if(/^(seven|south|s4)$/.test(stop))return SOUTH_SALES;
  if(stop==="circle1")return SOUTH_CLUB;
  if(stop==="s2")return SOUTH_LAB;
  if(stop==="s3")return SOUTH_THREE;
  if(/^(s1[nw]?|s7w?|s78|s8w?|s9|se1w?|se[345])$/.test(stop))return SOUTH_ENTRIES;
  return null;
}

const cos=Math.cos(storeAngle),sin=Math.sin(storeAngle);

// The metre transform is the one in STORE_GRID. Distances on either
// side of each cut allow for the float precision of the vertex shader.
function panel(pos,idx,j,id,scale,fallback){
  if(id>108&&id<123)return SOUTH_SALES;
  let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity,lo=Infinity,hi=-Infinity;
  for(let k=j;k<j+3;k++){
    const i=3*(idx?idx[k]:k);
    const a=pos[i]*scale,u=pos[i+1]*scale*-.9966762;
    const x=cos*a+sin*u,y=-sin*a+cos*u,z=pos[i+2]-31.9375;
    l=Math.min(l,x);r=Math.max(r,x);
    b=Math.min(b,y);t=Math.max(t,y);
    lo=Math.min(lo,z);hi=Math.max(hi,z);
  }
  if(id>=123 && l> -41.99&&r<50.32&&b> -224.69&&t< -83.01)return SOUTH_ENTRIES;
  if(id===108){
    if(l>59.98&&r<100.99&&b> -137.51&&t< -117.69)return SOUTH_CLUB;
    if(r<74.98&&t< -150.001)return SOUTH_THREE;
    if((l>77.01&&t< -170.23&&hi<3.24)||
       (l>76.46&&r<77.33&&t< -170.21&&hi<3.62)||
       (l>83.31&&r<93.81&&t< -168.96&&b> -178.05&&lo>3.25))return SOUTH_LAB;
    const noLanding=hi<3.245||t< -178.062||b> -168.949||r<83.299||l>93.821;
    const noService=lo>3.627||b> -170.201||r<76.449||l>77.341;
    if(noService&&noLanding&&l>74.99&&b> -170.222&&t< -137.52)return SOUTH_SALES;
    return fallback;
  }
  if(l>50.34&&b> -224.69){
    if(b> -149.991)return SOUTH_CLUB;
    if(t< -137.53&&r<74.98)return SOUTH_THREE;
    if(t< -137.53&&l>75.)return SOUTH_LAB;
  }
  return fallback;
}

export function southRuns({col,index,pos},runs,kxy,family){
  if(!pos||!col||!(kxy>0)||!runs?.families.includes(family))return runs;
  const scale=col.BYTES_PER_ELEMENT===1?1:255,metres=1/kxy;
  const tag=j=>(col[4*(index?index[j]:j)+3]*scale+.5)|0;
  const ends=[],families=[];
  const add=(f,end)=>{
    if(families.at(-1)===f)ends[ends.length-1]=end;
    else {families.push(f);ends.push(end);}
  };
  let start=0;
  for(let i=0;i<runs.ends.length;i++){
    const f=runs.families[i],end=runs.ends[i];
    if(f!==family)add(f,end);
    else for(let j=start;j<end;j+=3){
      const id=tag(j);
      const next=id===tag(j+1)&&id===tag(j+2)?panel(pos,index,j,id,metres,family):family;
      add(next,j+3);
    }
    start=end;
  }
  return {ends,families,lists:Array(Math.max(SOUTH_LAB+1,runs.lists.length)).fill(null)};
}
