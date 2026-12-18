// The original entrance uses interpolated risers and the landing from a
// small floor plan. The outward camera pass shows both flights. The step
// edges in IMG_1077 at 616.00 and 624.10 give 14 + 17 risers respectively.
// Reprojection at 613.8–621.93 s gives 0.312–0.315 m between lower noses
// and a landing edge 8.3 m from the grid origin. The original survey
// controls the upper edge, transom, width and two absolute elevations.
import { northAisle as A } from "./campus3dLibraryGrid.js";

import { wellCut } from "./campus3dLibraryCorePlan.js";

const center=-9.468, high=34.12,low=29.4, top=-2.264;
const upper=17,lower=14,landing=low+(high-low)*lower/(upper+lower);
const axis=[-3.366,top,2.753,4.234,8.309];
const heights=[high,high,landing,landing,low];
export const entranceFlight={
  center,top,axis,high,low,landing,upper,lower,heights,
  rail:-10.102,start:axis.at(-1),first:axis[2],last:axis[3],
};
export const entranceDoor={left:-8.535,right:-6.331,sill:29.4,head:2.603,ceiling:2.705};

function stair(f){
  if(f.libraryStair || f.coords.length!==5 || f.width!==3.8 ||
    f.steps?.[1]!==7 || f.steps[3]!==20 || f.z?.[2]!==3.5)return f;
  const match=[-3.365,-2.262,-.551,1.276,5.546];
  if(!f.coords.every((q,i)=>{
    const [t,b]=A.plan(q);
    return Math.abs(t-center)<.009 && Math.abs(b-match[i])<.009;
  }))return f;
  return {...f,libraryStair:true,walkTreads:true,
    coords:axis.map(b=>A.coord([center,b])),
    fixedHeights:heights,steps:[null,upper,null,lower],rails:[(entranceFlight.rail-center+1.9)/3.8],
    riser:(high-low)/(upper+lower),
  };
}

function porch(f){
  const entry=f.faces?.[4];
  if(f.libraryPorch || f.coords.length!==6 || f.elev!==low || !entry?.auto ||
      entry.doors?.length!==1 || entry.doors[0][0]!==.246 || f.ceiling!==3.9)return f;
  const [a,b]=f.coords.slice(4).map(A.plan).map(q=>q[0]);
  if(Math.abs(a+4.185)>.02 || Math.abs(b+12.185)>.02)return f;
  const mark=q=>(q-a)/(b-a);
  const door=[mark(entranceDoor.right),mark(entranceDoor.left)];
  const head=entranceDoor.head;
  const faces=f.faces.map(fc=>fc===entry?
    {...fc,doors:[door],motif:"libraryPorch",glass:entranceDoor.ceiling,head}:fc);
  return {...f,libraryPorch:true,ceiling:entranceDoor.ceiling,faces};
}

function glassGuard(f){
  if(f.libraryGuard || f.kind!=="glass" || f.coords.length!==4 ||
      f.curb!==.3 || f.height!==1.4)return f;
  const [t,b]=A.plan(f.coords[0]);
  if(Math.abs(t+11.524)>.01 || Math.abs(b+2.264)>.012)return f;
  // The railing is on top of the kerb and spans the whole well.
  // At a cut corner neither of the adjacent ground samples is reliable.
  return {...f,libraryGuard:true,curb:.184,height:1.266,crest:35.166};
}

export function libraryApproach(features) {
  if(!features.some(f=>f.id==="lib-entr-stairs" || f.id==="lib-entr-porch" ||
    f.id==="lib-entr-rail" || f.id==="lib-int-1f"))return features;
  const cut=features.find(q=>q.id==="lib-int-1f")?.holes?.find(h=>{
    if(h.coords?.length!==4)return false;
    const [t,b]=A.plan(h.coords[0]);
    return Math.abs(t+9.251)<.008 && Math.abs(b-22.486)<.009;
  });
  return features.map(f=>{
    // Only the narrow flight pierces the campus terrain. The rest
    // of the public square stays at its measured level (digMode cut).
    if(cut && f.id==="lib-int-b1" && f.digMode==="cut" && !f.digs?.length &&
        f.stairs?.some(s=>s.coreFlight || (s.steps===22 && s.z0===.69)))
      return {...f,digs:[{coords:wellCut("1f",cut.coords)}]};
    // The terrace touches the north glazing on two edges. The
    // normal 1.2 m soil return used to project through it, occluding
    // the stairs two storeys below and creating a second floor.
    if(f.id==="lib-2f-terrace" && f.elev===38.7 && !f.faces && f.coords.length===6 &&
        Math.abs(A.plan(f.coords[3])[1]-24.466)<.016)
      return {...f,faces:[null,null,{returnDepth:.092},{returnDepth:.092},{returnDepth:.092},null]};
    if(f.id==="lib-entr-stairs" && f.type==="stairs")return stair(f);
    if(f.id==="lib-entr-porch" && f.type==="terrace")return porch(f);
    if(f.id==="lib-entr-pit" && f.coords.length===4 && f.faces?.[0]?.brick && f.faces[2]?.brick &&
        Math.abs(A.plan(f.coords[1])[1]-7.529)<.014 && features.some(q=>q.libraryStair || (q.id==="lib-entr-stairs" && stair(q)!==q)))
      return {...f,faces:f.faces.map(side=>side?.brick?{...side,brick:false}:side)};
    if(f.id==="lib-entr-rail" && f.type==="wall")return glassGuard(f);
    if(f.id==="lib-entr-platform" && f.type==="building" && f.height===.22 && !f.libraryPlatform &&
        f.coords.length===4 && Math.abs(A.plan(f.coords[1])[1]-top)<.014)
      return {...f,libraryPlatform:true};
    return f;
  });
}

export function entranceRailEdges(add){
  const {rail,first,last,start}=entranceFlight;
  for(const [j,b] of [top,first,last,start].entries()){
    const lo=axis[j],a=j===0?top-.342:lo;
    const length=b-a,steps=Math.ceil(length/.42);
    for(let k=0;k<steps;k++){
      const p=a+length*k/steps,q=p+length/steps;
      const z=t=>heights[j]+(heights[j+1]-heights[j])*t/steps;
      add(A.xy(rail,p),A.xy(rail,q),z(k+1)-.19,z(k)+.946);
    }
  }
  add(A.xy(rail,start),A.xy(rail,start+.446),low-.02,low+.926);
  add(A.xy(-7.642,7.404),A.xy(-7.642,8.681),low-.02,low+1.414);
}
