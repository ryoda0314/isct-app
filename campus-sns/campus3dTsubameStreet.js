// East end of the forecourt and service drive, under the end of the
// outside tables. Refer to IMG_1078 2.933, 7.267, 11.000, 13.500 and
// the view in the other direction at 229.800, 237.967 and 240.233.
// The setts, drain and stripe ends use the daytime return walk in
// IMG_1375 at 272.133, 279.167, 280.100 and 281.600.
import { coord, plan } from "./campus3dTsubameGrid.js";
import { drainParts } from "./campus3dTsubameDrain.js";
import { storeEast } from "./campus3dTsubameShop.js";
import { MATTE, PANEL, STEEL, paint } from "./campus3dTsubameFinish.js";
import { bayOutline, drawLoading, loadingBay, loadingFloor } from "./campus3dTsubameLoading.js";

// The first two supports are free posts. The third connection is to the
// column. Coordinates are shared with the wall and projection checks.
export const serviceRail={
  x:51.537,y:-11.388,h:.931,pins:[.083,1.06],ground:[.211,.248],slope:.04,
};
export const serviceFace=51.418;
const start=-7.148,stop=loadingBay.toe;
const lean=.037;
const wallX=t=>serviceFace+(t-start)*lean;
export const serviceWindow={
  start:-5.52,end:-2.83,low:1.56,high:3.025,
  hood:[-5.644,-2.672,.149,3.031,3.163],
  sill:[-5.574,-2.799,.362,1.42,1.512],
};
const {x:rail,y:tip,h:top}=serviceRail;
export const serviceHand=[
  [rail,tip,top],[rail,-9.22,top+(-9.22-tip)*serviceRail.slope],
  [51.724,-5.65,1.237],[51.80,stop,1.514],
];
const path=points=>points.map(([x,y])=>coord(x,y));
const joint=-12.213;
const tile=paint(0xd0c9bd,PANEL),silver=paint(0xadaead,STEEL);
const metal=paint(0x626260,STEEL),light=paint(0xd8d5cb,STEEL);

export function serviceEnd(f) {
  if(f.id!=="w5-east" || f.coords.length!==6 || Math.abs(plan(f.coords[1])[0]-52.6)>.02)return f;
  // The column at the end of the three-bay arcade and the high
  // four-light window next to the vehicle bay are on the same return.
  const coords=path([[storeEast,-7.005],[wallX(-7.005)-.137,-7.005],[wallX(stop)-.137,stop],
    ...bayOutline(),[43.30,-.4],[storeEast,-.4]]);
  // The mini-shop is connected to the ground floor. Only the
  // service window and the east bay belong to this shell.
  const windows=f.windows.filter(w=>plan(w.coords[0])[0]>50).map(w=>{
    const [x,t]=plan(w.coords[0]);
    if(t< -6.94 && x>51.4){
      const {start:a,end:b,low,high}=serviceWindow;
      return {...w,coords:path([[wallX(a)-.137,a],[wallX(b)-.137,b]]),panes:4,bottom:low,top:high};
    }
    if(x>52.5 && t<0)return {...w,coords:path([[loadingBay.back-.104,stop+.065],[loadingBay.back-.104,1.91]])};
    return w;
  });
  // The weather edge at that window is built with the four lights below.
  const canopies=f.canopies?.filter(a=>plan(a.coords[0])[0]<51.33);
  return {...f,coords,windows,canopies};
}

export function handrailBoundary(){
  return {kind:"rail",coords:path(serviceHand),h:.75,h2:.744,z0:.19,z02:.785,t:.044,diningGuard:true};
}

// Keep each break in the surveyed street edge. Joining a level pad to
// an interpolated DEM on the east end used to produce a 0.60 m drop.
export function streetEdge(features) {
  const road=features.find(f=>f.id==="w5-g-street");
  if(!road?.grade || !features.some(f=>f.id==="w5-g-1f"))return [];
  const points=road.coords.map((p,i)=>[...plan(p),road.grade[i]]);
  const existing=new Set(features.map(f=>f.id));
  const add=[];
  const push=f=>{if(!existing.has(f.id))add.push(f);};
  const strip=(id,rows,bricks=true)=>{
    const edges=[...rows.map(r=>r[0]),...rows.map(r=>r[1]).reverse()];
    push({id:"w5-street-"+id,type:"surface",name:bricks?"西5号館 東側のれんがの坂":"西5号館 搬入口の車路",
      kind:bricks?"brick":"road",paving:bricks?"arcadeBrick":"campusAsphalt",
      pavingBearing:162.5,coords:path(edges),grade:edges.map(p=>p[2]),sections:true,groundBlend:.62});
  };
  const north=points.slice(0,9).reverse();
  if(north.length!==9 || Math.abs(north[0][0]-43.562)>.025 || Math.abs(north[8][0]-62.89)>.025)return [];
  // Run the first seam directly across to the next section. A skewed
  // diagonal here created a steep thin triangle beside the last riser.
  const rim=north.map(([x],i)=>[i===0?44.2:x,i<2?-13.781:joint,
    [28.554,28.557,28.596,28.726,28.71,28.782,28.859,29.174,29.781][i]]);
  // The uphill edge returns to the existing road surface exactly,
  // including at the two turns of the centreline.
  const links=north.map((p,i)=>[p,rim[i]]);
  strip("toe",links.slice(0,4));
  strip("crossover",links.slice(3,7),false);
  strip("club-toe",links.slice(6),false);
  const apron=[
    [rim[0],[43.562,-6.962,28.565]],
    [rim[1],[44.758,-6.962,28.566]],
    [rim[2],[48.373,-6.962,28.58]],
    [[49.486,joint,28.631],[49.486,-6.962,28.762]],
    [[50.122,joint,28.676],[50.122,-6.962,28.808]],
    [rim[3],[50.773,-6.962,28.818]],
    [rim[4],[53.182,-6.962,28.941]]
  ];
  strip("apron",apron.slice(0,-1));
  strip("return",apron.slice(-2),false);
  strip("shop-side",apron.slice(-3).map((q,i)=>[q[1],[q[1][0],-.841,[29.198,29.219,29.257][i]]]));
  const loading=rim.slice(4).map((p,i)=>[p,[p[0],-6.962,[28.941,28.968,28.986,29.135,29.81][i]]]);
  strip("drive",loading.slice(0,3),false);
  strip("east",loading.slice(2),false);
  const inner=loading.map((q,i)=>[q[1],[q[1][0],-.841,[29.257,29.272,29.303,29.422,29.643][i]]]);
  strip("underpass",inner.slice(0,3),false);
  strip("east-passage",inner.slice(2),false);
  loadingFloor(push);

  // Lay the rounded margins on the existing graded triangles. No
  // second walk surface or level change along the colour break.
  const inlay=(id,p,roadInset="arcadeReturn")=>push({id:"w5-street-"+id,
    name:roadInset==="arcadeReturn"?"西5号館 車路のれんが縁":"西5号館 車路の側溝・点検口",
    type:"surface",kind:"brick",paving:"arcadeBrick",pavingBearing:162.5,
    coords:path(p),roadInset});
  inlay("corner",[[43.562,-15.898],[43.987,-16.155],[44.739,-16.549],[45.514,-16.862],
    [46.47,-17.052],[47.289,-17.037],[48.001,-16.944],[48.746,-16.764],[49.528,-16.49],
    [50.244,-16.147],[50.836,-15.749],[51.37,-15.273],[51.842,-14.711],[52.205,-14.178],
    [52.494,-13.591],[52.711,-12.962],[52.831,-12.327],[52.882,-11.781],
    [53.077,-11.63],[53.186,-6.962],[50.773,-6.962],[50.773,-14.67],
    [48.373,-15.088],[44.758,-15.717]]);
  inlay("walk-edge",[[53.156,-6.962],[53.193,-6.962],[53.288,-.911],
    [53.561,14.72],[53.16,14.72]]);
  inlay("east-return",[[59.985,-5.445],[58.789,-9.612],[58.691,-11.654],
    [58.703,-14.653],[58.747,-15.653],[58.831,-16.517],[58.986,-17.391],
    [59.274,-18.176],[59.713,-18.932],[60.345,-19.645],[61.016,-20.149],
    [61.62,-20.438],[62.399,-20.667],[63.44,-20.858],[66.471,-9.726],
    [60.189,-8.142],[60.495,-5.736]]);
  drainParts(inlay);

  // Two independently shortened bars. Both ends are constrained
  // by the daylight turn and the two night views (w5-service.json).
  const stripe=(id,a,b,width)=>push({id:"w5-street-"+id,type:"marking",kind:"solid",
    name:"西5号館 東側の横断歩道",finish:"faded",width,coords:path([a,b])});
  const angle=.324555,u=Math.cos(angle),v=Math.sin(angle);
  for(let i=0;i<9;i++){
    const x=58.779-i*.89126*u,t=-16.979+i*.89126*v;
    const end=d=>[x-d*v,t-d*u];
    stripe("zebra-"+i,end(i===0?1.020:i===8?.979:0),end(2.986),.447);
  }
  stripe("yield",[56.099,-14.555],[58.694,-14.668],.393);
  return add;
}

const hatchTurn=Math.PI/2-Math.atan(lean);
export function serviceCorners(){
  const point=(t,d,z)=>[wallX(0)+t*Math.cos(hatchTurn)+d*Math.sin(hatchTurn),
    t*Math.sin(hatchTurn)-d*Math.cos(hatchTurn),z];
  const {start:a,end:b,low,hood:[l,r,top,z],sill:[p,q,s,,h]}=serviceWindow;
  const bar=i=>point(a+(b-a)*i/4,.098,low+.051);
  return {l:point(l,top,z),r:point(r,top,z),sl:point(p,s,h),sr:point(q,s,h),
    li:bar(1),mi:bar(2),ri:bar(3)};
}

// The sill sticks out substantially farther than the rain hood. The
// frames and the four stepped leaves sit in front of the recessed shell.
function hatch(F){
  const A=F.at(wallX(0),0,0,hatchTurn);
  const {start:a,end:b,low,high,hood,sill}=serviceWindow;
  const wall=(a,b,bottom=0,top=4.554)=>A.box(a,b,0,.183,bottom,top,tile);
  wall(start,a);
  wall(a,b,0,low);
  wall(a,b,high);
  wall(b,stop);
  const cover=paint(0xcbcac7,STEEL),glass=paint(0xa7a8a3,MATTE);
  const rail=(y,v,depth,z,h)=>A.box(y,v,-depth,.04,z,h,silver);
  const pane=(b-a)/4;
  for(let i=0;i<4;i++){
    const y=a+pane*i,w=i===0||i===3?.038:.076;
    A.box(y,y+pane,-w,.067,low,high,glass);
    for(const v of [y+.016,y+pane-.016]){
      A.box(v-.016,v+.016,-w-.022,.002,low,high,silver);
      A.box(v-.015,v-.008,-w-.026,-w-.021,low+.015,high,light);
    }
    for(const z of [low,high-.051])A.box(y,y+pane,-w-.019,.002,z,z+.051,cover);
  }
  for(const v of [a,(b+a)/2,b])rail(v-.023,v+.023,.102,low-.024,high+.003);
  rail(a-.012,b+.012,.089,low-.069,low);
  rail(a-.012,b+.012,.089,high-.022,high+.013);
  for(const [u,v,d,lo,hi] of [hood,sill]){
    A.box(u,v,-d,.022,lo,hi,cover);
    A.box(u,v,-d-.004,-d,lo,lo+.012,metal);
    const upper=lo>3;
    for(const y of [u,v])A.box(y-.01,y+.01,-d,.02,lo-.029,hi+.005,light);
    if(upper)for(let j=0;j<5;j++){
      const t=u+.231+(v-u-.462)*j/4;
      A.tube([t,-d,lo+.046],[t,-d-.004,lo+.046],.009,silver,metal,6);
    }
  }
  // Narrow underside, folded ends and a shadow line beneath the shelf.
  A.box(a,b,-.233,.006,1.396,1.426,metal);
}

function handrail(F){
  const {pins,ground,slope}=serviceRail;
  for(let i=0;i<2;i++){
    const t=tip+pins[i],h=ground[i];
    F.tube([rail,t,h-.039],[rail,t,top+slope*pins[i]],.019,silver,null,9);
    F.tube([rail,t,h-.034],[rail,t,h+.018],.033,metal,light,10);
  }
  const round=(a,b)=>F.tube(a,b,.019,light,silver,10);
  const short=[rail,tip,top-.056];
  round([rail,tip,top-.113],short);
  let from=short;
  for(let k=1;k<=5;k++){
    const a=k*Math.PI/10,to=[rail,tip+.056*(1-Math.cos(a)),top-.056*(1-Math.sin(a))];
    round(from,to);from=to;
  }
  for(const p of serviceHand.slice(1)){
    round(from,p);
    from=p;
  }
  const [x,t,h]=from;
  round(from,[wallX(t)-.011,t,h]);
  // IMG_1078 7.267, 13.500 and IMG_1375 276.833 show brackets
  // continuing below the sill. Spacing across the occluded ends is inferred.
  for(const v of [-9.198,-8.675,-6.963,-5.846,-5.231,-4.246,-3.26,-2.384,-1.372,-.36]){
    const k=serviceHand.findIndex(p=>p[1]>=v);
    const a=serviceHand[k-1],b=serviceHand[k];
    const u=(v-a[1])/(b[1]-a[1]);
    const x=a[0]+(b[0]-a[0])*u,z=a[2]+(b[2]-a[2])*u;
    const wall=v<start?51.38:wallX(v);
    F.tube([wall-.012,v,z-.079],[x,v,z-.079],.011,silver,null,7);
    F.tube([x,v,z-.079],[x,v,z],.011,silver,null,7);
    F.tube([wall-.014,v,z-.079],[wall+.021,v,z-.079],.037,metal,silver,9);
  }
}

export function serviceFixtures(F,cut){
  hatch(F);
  handrail(F);
  drawLoading(F,cut);
  if(cut)return;
  const concrete=paint(0xc9c6c1,MATTE);
  F.box(52.782,52.882,-11.895,-7.118,4.548,4.681,concrete);
  F.box(52.78,52.885,-11.971,-7.116,4.511,4.548,light);
}
