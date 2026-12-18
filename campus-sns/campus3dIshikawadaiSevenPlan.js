// 1F and 2F datum from the hand survey. The X02–12 axes are 8 m
// apart. Positive x goes east, positive t goes towards the forecourt.
// Source cuts and the difference from the nominal 14 m section are in
// docs/ookayama-campus/ishikawadai-7.md.
import { toLngLat,toXY } from "./campusCoordinates.js";
import { featureKey } from "./campus3dIshikawadaiSurvey.js";
import { sevenLanePlan } from "./campus3dIshikawadaiSevenLanePlan.js";
import { sevenCut } from "./campus3dIshikawadaiSevenCutPlan.js";
import { gateApproach } from "./campus3dIshikawadaiSevenGatePlan.js";

const axis=6.7229942*Math.PI/180,c=Math.cos(axis),s=Math.sin(axis);
export const sevenXY=(x,t)=>[62.41497+x*c+t*s,-319.93542-x*s+t*c];
export const sevenST=([x,y])=>[(x-62.41497)*c-(y+319.93542)*s,(x-62.41497)*s+(y+319.93542)*c];
export const sevenFloor=.055;
// Common fit to the northern lamp row and the two free-standing piers.
export const sevenFront=12.734,sevenRear=1.247;
// The east return is six lights wide. The progressively foreshortened
// spacings in IMG_0729 119.22 and 120.25 share this same grid.
export const eastReturn=[1.68,3.554,5.428,7.302,9.176,11.05,sevenFront];
export const eastRear=eastReturn[0];
export const sevenGrid=[2.5,10.5,18.5,26.5,34.5,42.5,50.5,58.5,66.5,74.5,82.5];
export const sevenGlass={
  west:{l:2.86,r:35.02,door:6.65,half:.788,breaks:[2.86,...Array.from({length:20},(_,i)=>5.075+1.576*i)]},
  east:{l:49.99,r:65.335,door:55.105,half:.853,breaks:Array.from({length:10},(_,i)=>49.99+1.705*i)}
};

// Ground survey of IMG_1139 41.35 and IMG_0729 119.22. Retain the
// unobserved tables of the previous model away from the glass line.
export const displays=[20.46,21.794,24.1,25.33];
export const sevenDesks=[
  [15.41,8.745,2.40,1.25],[22.41,8.22,2.40,1.26],[31.832,11.556,2.106,.923],
  [52.682,10.054,1.172,2.36],[62.64,11.62,2.34,.938]
];
// x, t, facing in quarter turns clockwise from local north. These
// three groups are lower bounds. Don't fill out an assumed chair grid.
export const sevenChairs={
  west:[[31.327,10.707,0],[32.362,10.707,0]],
  east:[[51.764,9.48,1],[51.764,10.628,1],[52.682,8.535,0],[52.682,11.571,2],
    [53.616,9.48,3],[53.616,10.628,3],
    [62.137,10.845,0],[63.142,10.845,0]]
};
export function sevenChair([x,t,q]){
  const u=[1,0,-1,0][q],v=[0,-1,0,1][q];
  const pos=(a,b)=>sevenXY(x+u*a-v*b,t+v*a+u*b);
  const r=[pos(-.266,-.273),pos(.266,-.273),pos(.266,.251),pos(-.266,.251)];
  return {pos,r,c:pos(0,0),front:[-v*c+u*s,v*s+u*c]};
}

// Do not let the photographic correction shadow future edits in the
// map editor. Each assembly checks the original objects together.
// Paired values accommodate the loader's cm rounding and key defaults.
const upper={
  up:[1475507400,1752820368],"edge-n":-2060997248,"edge-s":1567448669,
  "edge-w":-384900360,"edge-e":788263195,"gird-n":929005765,"gird-s":646851391
};
const pierKeys=[-2126187099,-975913193,-1731163836,768764226,1180649012,-635802822,
  146657138,-2005924175,1313803145,511421367,1010713820,1232238836,1739659625,-1719571934,
  -906451665,-1579014822];
const beamKeys=[1847156321,-1075047923,-1145484057,1971227944,-1624988811,-1359414597,
  134264562,-460380974,-1878840335,473163244,1201576006];
const west={
  "box-w":[2068167347,1511331953],"wall-w":-1849123533,"core-w":648466531,
  "table-1":-1044829825,"table-2":197222942,"table-3":204900056,
  "mat-w":-1119840932,"banner-w":787350449,
  "exhibit-1":[-2109703543,-1512149235],"exhibit-2":[-559690817,1615967681],
  "exhibit-3":[-540680700,1755497318],"exhibit-4":[1340132301,169669713]
};
const east={
  "box-e":[1481018277,894357918],"core-e":1703523972,hall:1505456826,
  "table-4":1887874263,"table-5":-295346949,"mat-e":-862615584,"banner-e":1358573419
};
const roof={solar:1108373324,"roofbox-w":1838306325,"roofbox-m":-959438467,
  "roofbox-e":1081946204,"roofyard-w":2048064696,"roofyard-e":-167681428,"agora-roof":-351018776};
const yard={"line-n":-588004108,"line-w":-1071950549,"line-e":1773386336,
  "lightwell-n":1546838183,"lightwell-n-wall":-238610086,
  hut:1626210562,bikeshed:-1641477515,vend:1728962420};
for(const [i,k] of beamKeys.entries())upper["beam-"+String(i+2).padStart(2,"0")]=k;
for(const [i,k] of pierKeys.entries())upper["col-0"+(2+(i>>1))+(i%2?"s":"n")]=k;
for(const [i,k] of [-1491452783,265518018,-550837218,10306343,339877697,733694175].entries())
  yard["lamp-"+(i+1)]=k;

const ll=(x,t)=>toLngLat(sevenXY(x,t));
const rect=(l,r,a,b)=>[ll(l,a),ll(r,a),ll(r,b),ll(l,b)];

// Spot heights of the two approaches bound the unscanned part below
// the building. The baked DEM made a 17 cm lip at the west side door.
export const sevenLevels=[[-3.21,30.211],[-1.14,30.344],[.11,30.408],[1.247,30.421],
  [6.24,30.447],[8.02,30.448],[12.75,30.451],[14.53,30.449],[16.62,30.414]];
export function sevenZ(t){
  const i=sevenLevels.findIndex(v=>t<=v[0]);
  if(i<1)return sevenLevels[i<0?sevenLevels.length-1:0][1];
  const [u,h]=sevenLevels[i-1],[v,k]=sevenLevels[i];
  return h+(k-h)*(t-u)/(v-u);
}
// Western lane between the service room and the trees. 09LD4676,
// medians at x = -3 every metre. Its north end meets the corner
// of the surveyed gate apron. The road beyond the west kerb lies
// almost a metre lower, so keep that road outside this surface.
function westLane(list,cut,road,added) {
  const old=list.find(f=>f.id==="elsi-asphalt");
  if(!cut || !old || featureKey(old)!==-1110224908 ||
     list.some(f=>f.host===old.id || f.id==="elsi-west-lane" || f.id==="elsi-west-turn"))return;
  const end=cut[0], point=i=>[...sevenST(toXY(end.coords.at(i))),end.grade.at(i)];
  const [x,t,h]=point(-1),[x0,t0,h0]=point(0),[x1,t1,h1]=point(-2);
  const sheet=(id,rows,opts={})=>{
    const edge=rows.map(([a,b,c])=>[a,b,c]).concat(rows.map(row=>row.slice(3)).reverse());
    added.push({...road,id,name:"石川台7号館西端から2号館北側に下る通路",...opts,
      coords:edge.map(([a,b])=>ll(a,b)),grade:edge.map(row=>row[2]),riserFinish:"castConcrete"});
  };
  // Exactly share the apron edge. A gap along this diagonal exposes
  // the interpolated terrain (43 cm lower at the old bend).
  const side=a=>{
    const k=(a-x)/(x1-x);
    return [a,t+(t1-t)*k,h+(h1-h)*k];
  };
  const join=(a,b,c)=>{
    const k=(t0-b)/(t0-t);
    return [a,b,c,x0+(x-x0)*k,b,h0+(h-h0)*k];
  };
  sheet("elsi-west-turn",[
    [-3.006,t0,h0-.009,x0,t0,h0],
    join(-3.124,23.6,30.313),join(-3.606,17.064,30.362),
    [...side(-4.031),x,t,h]
  ]);
  // The narrow part bends slightly west where it passes the steel
  // doors. Only extend the fan when both wings and the low workshop
  // are still in their surveyed positions. Do not pave over edits.
  const corner=(id,i,a,b)=>{
    const f=list.find(o=>o.id===id);
    if(!f?.coords?.at(i))return false;
    const [x,t]=sevenST(toXY(f.coords.at(i)));
    return Math.hypot(x-a,t-b)<.025;
  };
  const wrap=corner("i2-nw",0,-5.332,-12.672) && corner("i2-nw",-1,-5.3,-2.278)
    && corner("i2-lab1",0,-3.801,-35.483) && corner("i2-sw",-1,-5.424,-43.282)
    && !list.some(f=>f.id==="elsi-west-side");
  const r=2.175;
  sheet("elsi-west-lane",[
    [...side(-4.031),...side(r)],
    [-3.964,11.17,30.352,r,11.17,30.415],
    [-3.971,9.72,30.311,r,9.72,30.368],
    [-4.223,7.89,30.266,r,7.89,30.309],
    [-4.687,6.031,30.16,r,6.031,30.196],
    [-5.88,3.941,30.088,r,3.941,30.119],
    [-6.05,2.311,30.053,r,2.311,30.091],
    [wrap?-6.52:-6.166,1.104,30.032,r,1.104,30.052],
    [wrap?-7.9:-6.26,.01,30.018,r,.01,29.973],
    [wrap?-8.645:-6.35,-1.14,29.986,r,-1.14,29.964],
    [wrap?-9.171:-6.474,-2.35,wrap?29.952:29.926,r,-2.35,29.937]
  ]);
  if(!wrap)return;
  // 09LD4676 strips 54–57. The bare-earth grid averages this narrow
  // lane with the lower street to the west. Follow the ground returns
  // between the retaining edge and the wings, excluding tree crowns
  // and the raised apron by the short building. TP metres.
  sheet("elsi-west-side",[
    [-9.171,-2.35,29.952,-5.215,-2.35,29.947],
    [-9.563,-5.6,29.922,-5.218,-5.6,29.955],
    [-9.97,-8.3,29.876,-5.228,-8.3,29.931],
    [-10.54,-12.69,29.833,-5.23,-12.69,29.931],
    [-10.57,-15.34,29.832,-4.67,-15.34,29.918],
    [-10.38,-17.82,29.856,-4.06,-17.82,29.933],
    [-8.8,-20.31,29.877,-3.694,-20.31,29.975],
    [-8.47,-23.32,29.896,-3.697,-23.32,30.07],
    [-8.355,-25.64,29.893,-3.704,-25.64,30.094],
    [-8.29,-28.62,29.863,-3.711,-28.62,30.025],
    [-8.239,-32.7,29.846,-3.725,-32.7,29.982],
    [-8.265,-35.57,29.843,-3.731,-35.57,29.962],
    [-8.318,-40.36,29.814,-4.667,-40.36,29.898],
    [-8.233,-43.26,29.821,-5.342,-43.26,29.909],
    [-8.201,-46.13,29.813,-5.357,-46.13,29.892],
    [-8.218,-49.47,29.827,-5.365,-49.47,29.883],
    [-8.231,-53.54,29.853,-5.372,-53.54,29.862],
    [-8.22,-55.83,29.797,-5.194,-55.83,29.854],
    [-8.19,-56.78,29.834,-5.166,-56.78,29.876]
  ],{name:"石川台2号館・実験棟1 西側通路",groundBlend:.95});
}

function passage(ref,list,changes,added){
  const left=sevenLevels.map(([t,z])=>[35.02,t,z]);
  const right=sevenLevels.map(([t,z])=>[49.99,t,z]);
  const road={id:"elsi-through",type:"surface",kind:"road",name:"石川台7号館 通り抜け",
    paving:"campusAsphalt",pavingBearing:97.7,seven:"road",sections:true};
  const cut=sevenCut(list,featureKey,ll,changes,added,road);
  gateApproach(list,featureKey,ll,rect,changes,added,ref,cut);
  westLane(list,cut,road,added);
  const westTie=cut?30.414:30.345;
  left.at(-1)[2]=westTie;
  right.at(-1)[2]=30.441;
  const edge=left.concat(right.reverse());
  road.coords=edge.map(([x,t])=>ll(x,t));
  road.grade=edge.map(q=>q[2]);
  // Tie each corner to the adjacent survey ground, including the
  // crossfall. The old flat edges left 7 and 9 cm high dark risers.
  const strip=(end,t,heights)=>{
    const xs=[35.02,37.72,40.33,42.4,46.51,48.34,49.99];
    const [row,z]=sevenLevels.at(end==="n"?-1:0);
    const near=xs.map(x=>ll(x,row)),far=xs.map(x=>ll(x,t));
    return {...road,id:"elsi-through-"+end,coords:near.concat(far.reverse()),
      grade:xs.map(x=>end==="n"?westTie+(30.441-westTie)*(x-35.02)/14.97:z).concat(heights.slice().reverse())};
  };
  const shoulder=(id,x,outer,rows)=>{
    const out=rows.map(([t,h])=>[outer,t,h]);
    const path=out.concat(rows.map(([t,,z])=>[x,t,z]).reverse());
    return {...road,id:"elsi-through-"+id,coords:path.map(([x,t])=>ll(x,t)),grade:path.map(q=>q[2])};
  };
  const lights=[[50.402,20.635],[50.369,27.194],[66.83,27.229],[72.412,27.034]];
  return [road,strip("n",18.237,[cut?30.41:30.336,cut?30.404:30.384,30.395,30.414,30.441,30.441,30.441]),
    strip("s",-4.797,[30.095,30.129,30.166,30.195,30.204,30.216,30.236]),
    shoulder("w",35.02,31.921,[[-4.797,30.064,30.095],[-3.21,30.075,30.211],
      [-1.14,30.113,30.344],[.11,30.135,30.408],[1.247,30.156,30.421]]),
    shoulder("e",49.99,52.041,[[-.63,30.328,sevenZ(-.63)],[.11,30.342,30.408],
      [1.247,30.347,30.421],[1.68,30.363,sevenZ(1.68)]]),
    ...lights.map(([x,t],i)=>({id:"elsi-lamp-"+(7+i),type:"building",name:"石川台7号館 駐輪場の灯柱",
    groundRef:ref,coords:rect(x-.225,x+.225,t-.225,t+.225),height:3,material:"concrete",seven:"yard",
    sevenCut:i===0?cut:null}))];
}
export function sevenApproach(list){
  const original=new Map(),protect=new Set();
  for(const f of list){
    if(f.id?.startsWith("elsi-") && !f.seven)original.set(f.id.slice(5),f);
    if(f.host?.startsWith("elsi-"))protect.add(f.host.slice(5));
  }
  const changes=new Map(),added=[];
  const match=group=>Object.entries(group).every(([k,key])=>{
    const f=original.get(k);
    if(!f || protect.has(k))return false;
    const h=featureKey(f);
    return typeof key==="number" ? key===h : key.includes(h);
  });
  function mark(group,name){
    for(const k of Object.keys(group)){
      const f=original.get(k);
      changes.set(f,{...f,seven:name});
    }
  }
  if(!match(upper))return list;
  mark(upper,"upper");
  for(const k of Object.keys(upper)){
    const f=changes.get(original.get(k));
    if(k.startsWith("col-"))f.height=4.016;
    if(k.startsWith("gird-"))f.base=4.016;
    if(k.startsWith("beam-"))delete f.members;
  }
  if(match(roof))mark(roof,"roof");
  if(match(yard) && !list.some(f=>/^elsi-through($|-[nsew]$)|^elsi-lamp-(7|8|9|10)$/.test(f.id))){
    mark(yard,"yard");
    added.push(...passage(original.get("up").groundRef,list,changes,added));
    sevenLanePlan(list,featureKey,ll,rect,original,changes,added);
    const vend=changes.get(original.get("vend"));
    vend.coords=rect(51.127,52.358,.782,1.552);
    vend.windows=[{...vend.windows[0],coords:[ll(51.198,.782),ll(52.288,.782)]}];
    // The scan separates the 1 m parapet around the well from the
    // 80 cm walls of the motorcycle court immediately to its west.
    changes.get(original.get("lightwell-n")).coords=rect(67.255,71.636,21.51,27.755);
    const rim=changes.get(original.get("lightwell-n-wall"));
    rim.coords=rect(66.923,71.969,21.151,28.133);
    rim.coords.push(rim.coords[0]);
    rim.height=1.128;
    // The north road stripe continues around the corner, not across
    // the middle of the passage. The small curves are drawn on grade.
    for(const [k,coords] of [
      ["line-n",[ll(50.04,13.479),ll(81.43,13.479)]],
      ["line-w",[ll(36.61,-2.18),ll(36.61,12.76)]],
      ["line-e",[ll(48.41,.187),ll(48.41,12.679)]]
    ])changes.get(original.get(k)).coords=coords;
  }
  for(const [group,name,side] of [[west,"west","w"],[east,"east","e"]]){
    if(!match(group))continue;
    mark(group,name);
    const {door,half,l,r}=sevenGlass[name];
    const mat=changes.get(original.get("mat-"+side));
    mat.coords=rect(door-half-.08,door+half+.08,sevenFront+.016,sevenFront+1.026);
    mat.grade=Array(4).fill(30.454);
    const banner=changes.get(original.get("banner-"+side));
    banner.coords=[ll(side==="w"?8.84:51.69,12.29)];
    const box=changes.get(original.get("box-"+side));
    box.coords=rect(l,r,side==="east"?eastRear:sevenRear,sevenFront);
    box.windows=[{...box.windows[0],coords:[ll(door-half,sevenFront),ll(door+half,sevenFront)],bottom:sevenFloor,top:2.574}];
    // The custom glass, solid floor, mullions and signs replace all
    // their old primitives, including the old cut through the east box.
    delete box.panels;
    delete box.members;
    delete box.carves;
    delete box.letters;
    if(side==="e")changes.get(original.get("hall")).coords=[
      ll(67.7,2.6),ll(81.3,2.6),ll(83.7,11.96),ll(74.5,13.52),ll(65.3,11.96)];
    for(const k of Object.keys(group)){
      const f=changes.get(original.get(k)),i=Number(k.at(-1))-1;
      if(k.startsWith("table-")){
        const [x,t,w,d]=sevenDesks[i];
        f.coords=rect(x-w/2,x+w/2,t-d/2,t+d/2);
        delete f.indoor;
        delete f.glow;
      }else if(k.startsWith("exhibit-"))f.coords=rect(displays[i]-.471,displays[i]+.471,11.26,12);
    }
  }
  return list.map(f=>changes.get(f)||f).concat(added);
}
