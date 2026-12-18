// The large public stair shares the book stack grid. Scan returns
// follow a plane with a pitch of about 1:3, interrupted at 22.3–23.8 m.
// Reflection along the two runs repeats about every 0.405 m. This is
// consistent with the two existing flights of 23 and 17 risers.
// The landing and upper apron are level. Keep the separate datum on
// the reading terrace and the east wall at the edge of the roof garden.
import { spiralPlan } from "./campus3dLibrarySpiralPlan.js";
import { eastPlan } from "./campus3dLibraryEastPlan.js";
import { bankPlan } from "./campus3dLibraryBankPlan.js";
import { skyPlan } from "./campus3dLibraryLanternPlan.js";
import { northAisle as A, stacks as H } from "./campus3dLibraryGrid.js";

const low=33.923,high=39.428;
const left=.31,width=6.3,right=left+width,center=left+width/2;
const axis=[13.078,22.084,23.988,30.96];
const lower=23,upper=17,rise=(high-low)/(lower+upper);
const landing=low+rise*lower;
const rails=[left,2.468,right];
const heights=[low,landing,landing,high];
export const hillStair={axis,heights,rails,left,right,low,high,center,rise,width,lower,upper};

const fade=(v,lo,hi)=>Math.max(0,Math.min(1,(v-lo)/(hi-lo)));
// Offsets from the campus' 38.70 m terrace datum. The high point of
// the roof garden is just east of the stair. Go back to the existing
// datum before meeting either neighbouring building or north road.
export function gardenLevel(x,y) {
  const [t,b]=A.local([x,y]);
  const west=fade(t,6.5,12.71),east=fade(t,40.7,30.04);
  const ridge=fade(t,22.9,28.41)*fade(b,25.4,31.5);
  const north=fade(b,43.42,36.51);
  return 38.7+west*east*north*(high-38.7+.241*ridge);
}

// The reflectors describe one plane while the forecourt rises to
// the north. Heights are above the LOCAL paving. 21 LiDAR samples
// at the foot of the stair, five halfway along the east line and one
// at the street. The other two are estimated from the facing row.
const discs=[
  [2825663471,10.801,-18.19,2.942],
  [2915821629,10.831,-2.849,2.852],
  [281698621,.038,12.314,2.681],
  [3699126084,-.409,-18.679,2.942],
  [2378544481,-.589,-3.22,2.852],
];
function plazaDisc(f,original){
  const row=discs[Number(f.id.slice(-1))-1];
  if(!row || f.type!=="building" || f.height!==2.64 || f.material!=="charcoal" ||
      !f.groundRef || f.base || f.roof || f.members?.length!==3 || f.panels?.length!==3 ||
      f.members.some(m=>m.kind!=="dark" || m.size!==.03 || m.zs?.join()!=="2.61,2.92") ||
      f.panels.some((p,i)=>p.thickness!==.04 || p.kind!==(i===2?"dark":"white") ||
        !p.zs?.every(z=>z===[2.65,2.93,2.97][i])) ||
      original([f,...f.members,...f.panels,{coords:[f.groundRef]}])!==row[0])return f;
  const [,x,y,height]=row;
  // Keep the footprint, blocking volume, light origin and reflector on
  // the same axis. The revolved profile replaces the three old panels.
  const coords=Array.from({length:12},(_,i)=>H.coord([
    x+.072*Math.cos(i*Math.PI/6),y+.072*Math.sin(i*Math.PI/6)]));
  const {members,panels,...post}=f;
  return {...post,coords,height,groundRef:H.coord([x,y]),libraryDisc:true};
}

export function hillPlan(features,original) {
  const find=(id,hash)=>features.find(f=>f.id===id && original([f])===hash);
  const flight=find("lib-hill-stairs",1961631587),garden=find("lib-hill-top",742769661);
  if(!flight || !garden || garden.elev!==38.7 || garden.side!==3 || garden.faces ||
      flight.width!==width || flight.side!==0 || flight.walls===false || flight.riser!==.12 ||
      flight.corner || flight.flat?.join()!=="false,true,false" ||
      flight.steps?.join()!=="23,,17" || flight.rails?.join()!=="0,0.347,1" ||
      flight.z?.some(q=>q!=null) || flight.fences?.length || flight.fixedHeights ||
      !find("lib-plaza-ground",1739437748) || !features.some(f=>f.readingCourt))return features;
  const sky=find("lib-skylight",2379882877);
  const opening=sky?.roof==="glass" && sky.height===2.1 && !sky.base &&
    sky.glass===.6 && sky.cuts?.length===1 && sky.cuts[0].low===.6 &&
    sky.cuts[0].slope.every((p,i)=>p.every((v,j)=>v===sky.coords[i][j]));
  const changes=bankPlan(find,opening);
  eastPlan(find,changes,original);
  return features.map(f=>{
    if(changes.has(f))return changes.get(f);
    if(f.id==="lib-spiral" && features.some(q=>q.libraryFins) &&
        find("lib-north-walk",2462660653))return spiralPlan(f,original);
    if(/^oky-light-lib-disc-[1-5]$/.test(f.id))return plazaDisc(f,original);
    if(f.id==="lib-lobby-ground" && f.coords.length===16 && !f.faces &&
       f.elev===33.9 && changes.size && features.some(q=>q.libraryFins) &&
       Math.abs(H.plan(f.coords[8])[0]+6.23)<.026 && Math.abs(H.plan(f.coords[9])[0]+6.23)<.026)
      return {...f,libraryMargin:true};
    if(f===sky && opening)return skyPlan(f);
    if(f===garden)return {...f,libraryGarden:true};
    if(f===flight)return {...f,hillStair:true,walkTreads:true,riser:rise,
      coords:axis.map(y=>H.coord([center,y])),fixedHeights:heights,
      rails:rails.map(x=>(x-left)/width)};
    return f;
  });
}

// The centre double handrail is *not* a line through the centre of
// the flight. Split its collider vertically to leave the rooms below
// and the two open lanes untouched.
const start=axis[0]-.322,end=axis[3]+.319;
export const railBounds=[start,axis[1],axis[2],end];
export function railLevel(y) {
  const k=y<axis[1]?0:y<axis[2]?1:2;
  return heights[k]+(heights[k+1]-heights[k])*fade(y,axis[k],axis[k+1]);
}

export function hillRailEdges(add) {
  const p=[start,...axis,end];
  for(let k=1;k<p.length;k++) {
    const a=p[k-1],b=p[k],n=Math.ceil((b-a)/.64);
    for(let i=0;i<n;i++){
      const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n;
      for(const x of rails)add(H.xy(x,u),H.xy(x,v),railLevel(u)-.04,railLevel(v)+1.105,
        x===rails[1]?.071:.028);
    }
  }
}
