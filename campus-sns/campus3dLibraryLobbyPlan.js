// The two public approaches from the pilotis. IMG_1077 at 870.40,
// 872.97 and 875.20 shows two courses of dark risers across the hall,
// *inside* the curved window, with the lobby at the lower level.
// At 882.5–888.23 a second camera track goes around the lift on a
// continuous slope. Its upper and lower tiles share the axes of the
// lift core. The forecourt ties back into the campus DEM on the side
// of the open stair. Its grade is interpolated, not a surveyed slope.
import { northAisle as A } from "./campus3dLibraryGrid.js";

const rise=.298;
const start=16.296,finish=19.948,west=-9.572,edge=-11.383,end=-4.133;
const nosing=16.53,foot=16.842,lead=12.023;
const east=b=>-1.162+(b-lead)*5.739/12.058;
const corner=24.365,wallX=b=>3.565+(b-22.78)*.507;
const angle=Math.atan2(-1.29,3.683);
const doorAxis=(u,v=0)=>[-4.845+u*Math.cos(angle)-v*Math.sin(angle),
  13.313+u*Math.sin(angle)+v*Math.cos(angle)];
const fixed=.295,span=1.279;
const opening=fixed+span,hinge=opening+span;
const frame=doorAxis(opening),axis=doorAxis(opening+span/2);
const curve=[[-11.375,12.802],[-10.396,13.167],[-8.46,13.499],
  [-6.601,13.553],[-6.022,13.463],doorAxis(0),doorAxis(hinge+.159),[-1.162,lead]];
// The cover above the underground porch rises 50 mm above the
// plaza. Start the slope at the top of that cover, not inside it.
const apronY=7.537,toe=.056;
const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
const ramp=rect(edge,west,start,finish);
const steps=[[end,nosing],[east(nosing),nosing],[east(foot),foot],[end,foot]];
const platform=[...curve,[east(nosing),nosing],[end,nosing],[end,start],[edge,start]];
// The shallow approach is broken at the two returns of the glass line.
// Keep it off the open part of the basement well.
const apronSplit=-3.214;
const approach=[[-11.375,apronY],[apronSplit,apronY],[apronSplit,lead],[-11.375,lead]];
const sill=[[-11.375,lead],[-1.162,lead],...curve.slice(0,-1).reverse()];
const apronLeft=[[-11.375,apronY],[-11.375,lead],[-12.177,13.108]];
// The V sits outside the incline. Break the east side at the
// foot of the web so its plate and the first cone both sit on
// the low side. Use the same triangles for walking and rendering.
function wingApron(){
  const p=approach[1],q=approach[2],r=[-1.162,10.613];
  const a=[-1.162,apronY],b=[-1.162,lead],tip=[.112,12.06];
  const slope=(l,h,v,low,high)=>{
    const [x0,y0]=l,dx=h[0]-x0,dy=h[1]-y0;
    const cross=(x,y)=>dx*(y-y0)-dy*(x-x0);
    const k=(high-low)/cross(...v);
    return {kind:"outer",ring:[l,h,v],at:(x,y)=>low+k*cross(x,y)};
  };
  return [
    {kind:"outer",ring:[p,a,r],at:()=>toe},
    slope(p,r,q,toe,rise),slope(q,b,r,rise,toe),
    {kind:"outer",ring:[a,tip,r],at:()=>toe},
    slope(r,tip,b,toe,rise),
  ];
}
const stepSpan=foot-nosing;
const slope=(b,y,z,foot=0)=>foot+(rise-foot)*Math.max(0,Math.min(1,(b-y)/(z-y)));
const apronAt=b=>slope(b,apronY,lead,toe);

export const hallGrade={
  rise,start,finish,edge,west,end,nosing,foot,lead,east,doorAxis,angle,axis,frame,
  fixed,span,opening,hinge,curve,stepSpan,apronY,
  rampAt:b=>slope(b,finish,start),apronAt,toe,
};
const decks=[
  {ring:platform,kind:"hall",at:()=>rise},
  {ring:steps,kind:"step",at:()=>rise/2},
  {ring:ramp,kind:"slope",at:(_,b)=>slope(b,finish,start)},
  {ring:sill,kind:"sill",at:()=>rise},
  {ring:approach,kind:"approach",at:(_,b)=>apronAt(b)},
  {ring:apronLeft,kind:"outer",at:(x,b)=>apronAt(b+(x+11.375)*(13.108-apronY)/.802)},
  {ring:[apronLeft[1],curve[0],apronLeft[2]],kind:"outer",at:x=>slope(x,-12.177,-11.375,toe)},
  ...wingApron(),
];

export function lobbyGrades(add) {
  for(const q of decks)add(q.kind,q.ring.map(p=>A.xy(...p)),p=>q.at(...A.local(p)));
}

export function lobbyWalk(add,zf) {
  lobbyGrades((kind,ring,at)=>{
    // A body radius of .3 m around a .312 m tread would collapse the
    // two risers into a single step. Stay on each surface up to its lip.
    add.solid(ring,[],(x,y)=>[[zf-.029,zf+at([x,y])]],.107,.009);
  });
}

const hallSource=[1106876159,1022282489,4004411417,2948010217];
const frameSource=[2475890361,4249754229,1092530004,3464858661];
const returns=new Set([3200825834,940137815,2221891585,260425271]);
const snap=p=>p.map(A.coord);

function originalHall(f,original) {
  if(f.id!=="lib-int-1f" || f.libraryFoyer || f.z!==0 || f.ceiling?.z!==3 ||
     original([f])!==2806775762 || f.walls?.length!==20)return false;
  const walls=new Set(f.walls.map(w=>original([w])));
  const items=new Set(f.items.map(it=>original([it])));
  return hallSource.every(i=>walls.has(i)) && frameSource.every(i=>items.has(i));
}

// Move only the unedited objects on the original survey. In a cutaway
// below street level their host floor and fixtures disappear together.
export function libraryStreet(features,original) {
  const f=features.find(q=>q.id==="lib-int-1f");
  if(!f || !originalHall(f,original))return features;
  const ground=features.find(q=>q.id==="lib-lobby-ground" && q.type==="terrace" &&
    q.elev===33.9 && !q.faces && original([q])===3479422177);
  const box=features.find(q=>q.id==="lib-door-box" && q.height===1.15 && original([q])===2749787910);
  const path=features.find(q=>q.id==="lib-tactile-1" && q.kind==="tactile" && original([q])===1374860785);
  return features.filter(q=>q!==box).map(q=>{
    if(q===ground){
      // The east return of the site mesh previously lay in front of
      // the white door at the end of the mat. Close it inside the
      // concrete, clear of the window, even in ground-level mode.
      const coords=[...q.coords.slice(0,10),
        A.coord([4.58,corner]),A.coord([.407,corner]),A.coord([.407,24.073]),
        ...q.coords.slice(10)];
      return {...q,coords};
    }
    if(q===path)return {...q,coords:[...q.coords.slice(0,2),A.coord([-5.769,apronY])]};
    return q===f?{...q,libraryBox:!!box,libraryGuide:!!path}:q;
  });
}

function curtain() {
  // One panel retracts across the adjacent fixed panel. Splitting the
  // door at the old curve vertex incorrectly made two moving pairs.
  return [
    {coords:snap(curve.slice(0,6)),kind:"curtain",h:3.226,t:.026,librarySash:"south"},
    {coords:snap([curve[5],curve.at(-1)]),kind:"curtain",z0:rise,h:3.226-rise,t:.047,
     auto:true,doors:[[opening,hinge]],doorHeight:2.286,librarySash:"portal",motif:"librarySouth"},
  ];
}

function liftCore(walls){
  const wall=(p,q,t,h=3.126)=>({kind:"conc",t,h,coords:snap([p,q]),lobbyCore:true});
  const first=19.792;
  // The service cupboard and the solid return to the right of the
  // landing are deeper than the car. The landing-side aperture remains
  // centred on the lift on all four stops.
  walls.push(wall([west+.073,start+.047],[end-.071,start+.047],.154),
    wall([west+.074,start],[west+.074,first+.036],.149),
    wall([end-.076,start],[end-.076,first+.05],.152),
    wall([end,first],[-5.411,first],.19),
    wall([-7.800,first],[-7.995,first],.181));
}

function lobbyLighting(items) {
  const add=(kind,style,x,y,w,d,yaw=0,h=.021)=>items.push({
    ...A.place(kind,style,x,y,w,d,3.119,yaw,3.119-h),mount:"ceiling",
  });
  // The spots continue down the long side of the shaft. The line
  // turns at the corner, leaving the stair opening on its left.
  const point=(x,y)=>add("dlight","readingSpot",x,y,.115,.115);
  for(const y of [14.36,15.982,17.609,19.242,20.878,22.53])point(-10.481,y);
  for(let j=0;j<7;j++)point(-8.907+j*1.709,21.017);
  for(const x of [-8.73,-6.722,-4.759,-2.675,-.831])point(x,14.823);
  for(const y of [17.948,19.654])for(const x of [-3.232,-1.472,.279])point(x,y);
  point(2.82,22.647);
  add("white","studyExit",-1.485,17.219,.262,.024,Math.PI/2,.185);
  add("white","studyExit",-8.592,21.725,.262,.024,Math.PI,.185);
  for(const x of [-5.505,-7.211])add("white","ceilingDisc",x,14.281,.134,.134,0,.028);
}

function furniture(f,items) {
  const item=(style,x,y,w,d,h,yaw=0,z=rise)=>items.push(A.place("white",style,x,y,w,d,z+h,yaw,z));
  const door=(style,u,v,w,d,h,da=0)=>item("foyer"+style,...doorAxis(u,v),w,d,h,angle+da);
  // IMG_1077, 873.97–875.20. The two signs have different supports.
  door("Time",opening-.282,1.424,.409,.351,1.566,.033);
  door("Disc",opening+1.155,1.404,.354,.354,1.204,-.035);
  door("Kiosk",hinge+.433,.138,.35,.232,1.936);
  if(f.libraryBox)door("Return",fixed+.071,-.35,.638,.543,1.136);
  item("foyerBin",-8.014,15.931,.695,.481,.987);
  // Opposite the last run, two spots reveal a low rack and a black
  // container. Keep the face next to the egress mat clear.
  item("foyerRack",2.132,20.755,.834,.275,.454,Math.PI/2-Math.atan(.507),0);
  item("foyerStand",1.838,20.085,.198,.194,.536,0,0);
  // 864.63, 865.67, 866.2 s. The base is visible to the left of
  // the nearer short edge of the charcoal mat on the oblique wall.
  item("foyerDisc",2.626,23.973,.346,.346,1.152,-1.198,0);
}

export function libraryFoyer(f,original) {
  if(!originalHall(f,original) || !f.coreFlight)return f;
  const items=f.items.filter(q=>!frameSource.includes(original([q])));
  furniture(f,items);
  lobbyLighting(items);
  const walls=f.walls.flatMap(w=>{
    const k=original([w]);
    if(k===hallSource[0])return curtain();
    if(returns.has(k))return [];
    if(k===hallSource[1]){
      const p=[east(16.12),16.12],q=[1.548,18.804],r=[wallX(18.828),18.828];
      return [
        {coords:snap([curve.at(-1),p]),kind:"curtain",t:.029,h:3.225,librarySash:"east"},
        {coords:snap([p,q,r]),kind:"curtain",t:.035,h:3.2,librarySash:"turn"},
        {...w,coords:snap([r,[wallX(corner),corner]]),t:.23},
      ];
    }
    if(k===hallSource[2])return [{...w,coords:snap([[wallX(corner),corner],[.4,corner],[.4,24.067],[-11.39,24.068]]),t:.215}];
    if(k===hallSource[3])return [{...w,librarySash:"west",t:.025}];
    return [w];
  });
  liftCore(walls);
  const coords=snap([...curve,[east(16.12),16.12],[1.548,18.804],[wallX(18.828),18.828],
    [wallX(corner),corner],[.4,corner],[.4,24.067],[-11.39,24.068]]);
  const ceiling={...f.ceiling,z:3.119,kind:"plain"};
  return {...f,coords,ceiling,items,walls,grid:[A.angle*180/Math.PI+45,.099],
    libraryFoyer:true};
}
