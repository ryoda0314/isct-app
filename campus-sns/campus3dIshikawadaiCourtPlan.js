// Only pair an original doorway with its own ground-floor wall. Changing
// either in the editor must leave control with the edited features.
import { toXY, toLngLat } from "./campusCoordinates.js";
import { twoPlan } from "./campus3dIshikawadaiTwoPlan.js";
import { sixRooms } from "./campus3dIshikawadaiSixRooms.js";
import { sixBalconies } from "./campus3dIshikawadaiSixBalconyPlan.js";
import { featureKey } from "./campus3dIshikawadaiSurvey.js";

const entries=[
  ["i2-main","i2-1f",33,"glass",1,2.2,[91.69,-351.38],[92.05,-348.39],
    "opening",1.05,3.65,[91.80,-351.39],[92.17,-348.41],"i2Entry"],
  ["i6-main","i6-1f",5,"glass",2.6,5.2,[54.73,-423.95],[66.46,-425.24],
    "autodoor",.42,4.15,[57.31,-424.23],[59.90,-424.52],"i6Entry"],
  ["i8-main","i8-int-1f",2,"ext",3.6,6,[125.10,-433.76],[115.76,-432.69],
    "autodoor",.30,2.70,[119.14,-433.08],[121.53,-433.36],"i8Entry"],
];
const same=(coords,a,b)=>coords.length===2 && [a,b].every(([u,v],i)=>{
  const [x,y]=toXY(coords[i]);
  return Math.hypot(x-u,y-v)<.024;
});

export function pairCourtEntrances(features){
  const changes=new Map();
  for(const [host,id,index,kind,lo,hi,a,b,type,bot,top,A,B,motif] of entries){
    const shell=features.find(f=>f.id===host), floor=features.find(f=>f.id===id);
    const line=floor?.walls?.[index];
    if(!line?.auto || line.motif || floor.host!==host || line.kind!==kind ||
       line.doors?.length!==1 || line.doors[0][0]!==lo || line.doors[0][1]!==hi ||
       !same(line.coords,a,b))continue;
    const win=shell?.windows?.find(w=>w.kind===type && w.bottom===bot &&
      w.top===top && !w.pull && !w.shutter && same(w.coords,A,B));
    if(!win)continue;
    const open=w=>w===win || (motif==="i6Entry" && w.kind==="glass" && w.bottom===bot &&
      w.top===top && w.coords.every(ll=>{
        const [x,y]=toXY(ll);
        return x>54.66 && x<66.55 && Math.abs(y+423.95+(x-54.73)*.11)<.024;
      }));
    changes.set(shell,{...shell,courtEntry:motif,
      windows:shell.windows.map(w=>open(w)?{...w,kind:"opening"}:w)});
    changes.set(floor,{...floor,courtEntry:motif,entryWall:index});
  }
  const paired=changes.size ? features.map(f=>changes.get(f)||f) : features;
  const court=paired.some(f=>f.courtEntry==="i2Entry" && f.id==="i2-main") ? eastCourt(paired) : paired;
  return paired.some(f=>f.courtEntry==="i6Entry" && f.id==="i6-main") ? northCourt(court) : court;
}

// The full-height glazed entrance belongs to the exterior bundle. The
// independently loaded interiors must not add the same leaves again.
export function courtVestibule(f,part){
  const walls=f.walls.flatMap((w,j)=>{
    if(j!==f.entryWall)return part==="shell"?[]:[w];
    if(part==="inside")return [];
    return [{...w,motif:f.courtEntry,frame:w.frame || (f.courtEntry==="i2Entry"?"aluminum":"dark")}];
  });
  return {...f,walls,wallsOnly:part==="shell"};
}

// East wall frame of the unedited I2. s north, d into the parking court.
const angle=6.896*Math.PI/180,c=Math.cos(angle),sn=Math.sin(angle);
export const courtXY=(s,d)=>[88.7074+d*c+s*sn,-376.997+s*c-d*sn];
const at=(ll,s,d)=>{
  const [x,y]=toXY(ll),[X,Y]=courtXY(s,d);
  return Math.hypot(x-X,y-Y)<.018;
};
// IMG_0729 at 122.36 and 122.77. Four trunks are distinct, confirmed
// by four circular crowns at TP 35 m in 09LD4676. Lower isolated returns
// between the crowns aren't separate trees. Preserve user edits.
const palms=[
  ["elsi-tree-26",37.68,2.91,6.5,3.6],
  ["i2-palm-1",40.60,1.45,5.1,3, 39.37,1.43,5.28,2.29,.162,.245],
  ["i2-palm-2",43.39,1.65,5.5,3, 43.43,1.23,5.15,2.33,.189,.293],
  ["i2-palm-3",45.60,.95,4.6,3],
  ["i2-palm-4",47.39,1.45,5.2,3, 48.25,1.12,5.31,2.48,.205,.068],
  ["i2-palm-5",49.10,.95,5.6,3],
  ["i2-palm-6",51.59,1.25,5.1,3, 51.42,1.35,4.97,2.31,.178,.102],
];
const cherries=[
  // elsi-tree-20 is fitted independently to the planter at building 3.
  ["elsi-tree-21",36.63,6.59,10.5,12],
  ["elsi-tree-22",29.61,6.99,11.5,13,31.56,5.76,.639],
  ["elsi-tree-23",25.53,13.44,10,12,28.82,14.87,.53],
  ["elsi-tree-24",20.17,3.36,12,12,18.95,5.66,.626],
];
// Looking south along the drive, IMG_0729 121.99 and IMG_1139 76.81.
// Two paving islands at t ~= 48 and 43 (I1 coordinates). The upper
// returns over parked cars and the lane are branches of those trees.
// Keep the ambiguous corner beside I2 and guard each group of peaks
// independently. A moved, pruned or replaced tree wins over this fit.
const southEast=[
  ["i1-tree-9",3.90,14.56,12.2,5,10.61,14.87,.626,13.68],
  ["i1-tree-10",3.50,16.56,9.9,4.4]
];
const southWest=[
  ["i1-tree-8",-.54,8.18,8.8,5],
  ["i2-tree-e-2",6.50,2.05,9.8,5.5],
  ["i2-tree-e-3",8.09,6.85,11.4,7.5,5.43,5.55,.57,13.12],
  ["i2-tree-e-4",14.30,2.45,11.5,5.5],
  ["i2-tree-e-5",14.29,6.65,10.2,6.5],
  ["elsi-tree-25",18.57,10.34,10.3,11]
];
function eastCourt(features){
  const shell=features.find(f=>f.id==="i2-main");
  if(shell.coords.length!==12 || !at(shell.coords[1],0,0) || !at(shell.coords[2],29,0) ||
    shell.height!==12.9 || shell.windows.length!==94 || shell.material!=="stone")return features;
  const byId=new Map(features.map(f=>[f.id,f]));
  const edits=new Map();
  for(const [kind,trees] of [["palm",palms],["cherry",cherries],
      ["cherry",southEast],["cherry",southWest]]){
    if(!trees.every(([id,s,d,h,w])=>{
      const f=byId.get(id);
      return f?.type==="tree" && f.kind===kind && f.height===h && f.crown===w &&
        !f.trunkDiameter && !f.forkHeight && !f.staked && f.fallDelay==null &&
        f.coords.length===1 && at(f.coords[0],s,d);
    }))continue;
    for(const [id,,,,,s,d,h,w,tr,lean] of trees){
      const f=byId.get(id);
      if(s==null){edits.set(f,[]);continue;}
      const coords=[toLngLat(courtXY(s,d))];
      const detail=kind==="cherry" ? {forkHeight:2.18,trunkDiameter:h,fallDelay:13,
          ...(w?{crown:w,approachBranch:trees===southEast?"east":"west"}:
            id==="elsi-tree-23"?{approachBranch:"near"}:
            id==="elsi-tree-22"?{approachBranch:"porch"}:{})}
        : {height:h,crown:w,trunkDiameter:tr,courtLean:lean};
      edits.set(f,[{...f,coords,...detail}]);
    }
  }
  // The custom slab supplies the exposed sides. Suppress the parallel
  // generic white retaining walls, and keep a single handrail collider.
  const ramp=byId.get("i2-ramp"),rail=byId.get("i2-ramp-rail");
  const steps=byId.get("i2-porch-steps");
  // The generic terrace's 1.2 m retaining band covered the base of
  // the cherry. Use the actual faces for both platforms and retain
  // the original elevations and the inner stair opening.
  for(const [key,elev,s,d] of [["i2-porch",30.75,31.09,4.55],["i2-porch-top",31.05,28.90,1.75]]){
    const f=byId.get(key);
    if(f?.type==="terrace" && f.elev===elev && f.side===0 && !f.faces && !f.ceiling &&
        f.coords.length===4 && at(f.coords[2],s,d))
      edits.set(f,[{...f,side:.018,courtDeck:true,...(key==="i2-porch-top" ?
        {coords:[[23.906,-.29],[23.906,1.54],[28.899,1.54],[28.899,-.29]].map(q=>toLngLat(courtXY(...q)))}:{})}]);
  }
  // The inside pair of risers stops to the LEFT of the central rail in
  // i2ent1-1. Leave space to turn right on the landing before the doors.
  const inner=byId.get("i2-porch-steps2");
  if(inner?.width===3.6 && inner.type==="stairs" && inner.steps?.[0]===2 &&
      at(inner.coords[0],27.09,2.35) && at(inner.coords[1],27.09,1.70))
    edits.set(inner,[{...inner,width:2.48,walls:false,coords:[2.145,1.493].map(d=>toLngLat(courtXY(25.147,d)))}]);
  const pad=byId.get("i2-porch-tile");
  if(pad?.type==="surface" && pad.kind==="tile" && pad.coords.length===4 &&
      at(pad.coords[0],20.6,0) && at(pad.coords[2],31.09,4.55))edits.set(pad,[]);
  if(steps?.width===10.5 && steps.type==="stairs" && steps.walls==null &&
      steps.steps?.[0]===5 && at(steps.coords[0],25.85,5.8) && at(steps.coords[1],25.85,4.5))
    edits.set(steps,[{...steps,walls:false}]);
  if(ramp?.type==="slope" && ramp.width===1.3 && ramp.side===0 && ramp.coords.length===2 &&
      ramp.z?.every(z=>z===0) && !ramp.material && !ramp.fixedHeights && ramp.walls==null &&
      at(ramp.coords[0],38.20,1.1) && at(ramp.coords[1],28.8,1.1)){
    edits.set(ramp,[{...ramp,walls:false,courtRamp:true}]);
    if(rail?.kind==="rail" && rail.coords.length===2 && rail.height===.85 &&
        at(rail.coords[0],29,1.80) && at(rail.coords[1],37.99,1.81))edits.set(rail,[]);
  }
  labLink(byId,shell,edits);
  twoPlan(byId,edits,courtXY);
  return features.flatMap(f=>edits.get(f)||[f]);
}

// Two shells abut at Entrance 2. Authoring only a passage in the two
// floor plans used to leave a solid-looking wall across the walkable path.
const localPoints=q=>q.map(p=>toLngLat(courtXY(...p)));
function labLink(byId,shell,edits){
  const lab=byId.get("i2-lab1"),hall=byId.get("i2-1f"),floor=byId.get("i2-lab1-1f");
  const run=floor?.stairs?.[0];
  if(!lab || lab.height!==4.7 || lab.windows?.length!==20 || lab.material!=="stone" ||
    !at(lab.coords[1],17.99,-11.65) || !at(lab.coords[2],33.19,-11.64) ||
    !at(shell.coords[9],27.1,-11.85) || !at(shell.coords[10],23.89,-11.85) ||
    !run || run.rise!==.25 || run.kind!=="rubber" || run.steps!==2 || run.width!==1.9 ||
    !at(run.coords[0],25.49,-13.2) || !at(run.coords[1],25.49,-11.9) ||
    floor.z!==.8 || hall?.z!==1.05 || hall.walls.length!==48 || hall.items.length!==60 ||
    hall.walls[47]?.doors?.[0]?.[1]!==1.2 || hall.walls[47].kind!=="glass" ||
    !at(hall.walls[47].coords[0],24.79,-10.12))return;
  // Keep the previous connector intact when either side has been
  // authored individually. The paired doorway fields are runtime-only.
  const originalHall={...hall};
  delete originalHall.entryWall;
  delete originalHall.courtEntry;
  const labCourt=featureKey(lab)===98559380 &&
    [902323391,-22845062].includes(featureKey(floor)) &&
    [-1581381516,935959572].includes(featureKey(originalHall));
  for(const [f,d] of [[lab,-11.644],[shell,-11.847]]){
    const coords=localPoints([[24.508,d],[26.489,d]]);
    const windows=labCourt && f===lab ? f.windows.map((w,i)=>({
      ...w,bottom:i<16?1.251:1.75,top:i<16?3.623:3.312,rows:[i<16?3.046:2.852]})) : f.windows;
    edits.set(f,[{...f,labLink:true,labCourt,windows:[...windows,
      {kind:"opening",panes:1,coords,bottom:.803,top:3.219}]}]);
  }
  const inside={...floor,stairs:floor.stairs.slice(1)};
  if(labCourt){
    inside.labCourt=true;
    inside.walls=floor.walls.map((w,i)=>i<3 ? {...w,
      wins:w.wins.map(([a,b])=>[a,b,i<2?.451:.95,i<2?2.823:2.512])}:w);
  }
  edits.set(floor,[inside]);
  const items=hall.items.slice();
  // i2aed1 and b95a2938. The blue seat overlapping the AED is visible
  // in the near right foreground, not against the glazed wall.
  const sofa=items[44],bench=items[42];
  if(sofa.kind==="lounge" && at(sofa.coords[0],27.5,-9.95) && at(sofa.coords[2],28.74,-9.15))
    items[44]={...sofa,color:"#293756",coords:localPoints([[29.72,-5.831],[29.72,-4.567],[28.92,-4.567],[28.92,-5.831]])};
  if(bench.kind==="wood" && bench.z1===.44 && at(bench.coords[0],20.69,-9.93))
    items[42]={...bench,color:"#70412c",kind:"seat",z0:.366,coords:localPoints(
      [[22.434,-9.925],[24.635,-9.925],[24.635,-9.521],[22.434,-9.521]])};
  const walls=hall.walls.map((w,i)=>w.kind==="rbrick" && !w.col && !w.col2 ?
    {...w,col:"#936438",col2:"#594432"}:w);
  let coords=hall.coords;
  if(labCourt){
    // A quarter-metre fall starts inside the track at entrance 2. The
    // original top slab covered the ramp and forced it into the lab.
    // From i2aed1 and b95a2938 the left, parked leaf occupies
    // approximately half the opening. Its edge lines up with the end
    // of the bench. Keep the same centre line on the open right half.
    walls[46]={...walls[46],doors:[[.041,2.03]]};
    walls[47]={...walls[47],coords:localPoints([[24.196,-10.12],[26.155,-10.12]]),
      doors:[[.953,1.84]]};
    items[39]={...items[39],coords:localPoints([[23.592,-9.974],[23.592,-9.934],
      [24.14,-9.934],[24.14,-9.974]])};
    // The first edge runs south so the seat faces the walking aisle.
    items[42]={...items[42],style:"courtBench",coords:localPoints([[24.149,-9.925],[21.948,-9.925],
      [21.948,-9.521],[24.149,-9.521]])};
    // The two semicircular polygons were already present. Re-use the
    // pickable polar seat primitive, with the back on the inner arc.
    const pivot=toLngLat(courtXY(22.697,-4.951));
    for(const i of [45,46])items[i]={...items[i],ringSettee:true,
      sitting:{pivot,half:Math.PI/2,radius:1.061,height:.429,outward:true}};
    items[47]={...items[47],ringSettee:true,coords:localPoints(
      Array.from({length:28},(_,i)=>[22.697+.553*Math.sin(i*Math.PI/14),-4.951+.553*Math.cos(i*Math.PI/14)]))};
    coords=hall.coords.slice();
    coords.splice(16,0,...localPoints([[26.294,-11.898],[26.294,-10.238],
      [24.689,-10.238],[24.689,-11.898]]));
  }
  edits.set(hall,[{...hall,coords,walls,items,labLink:true,labCourt}]);
}

// I6. The roof points along the north fascia reach d=4.2, not 3.2.
// The upper deck and the underside of the return have different levels.
const a6=6.298*Math.PI/180,c6=Math.cos(a6),u6=Math.sin(a6);
export const northXY=(s,d)=>[41.1092+c6*s+u6*d,-422.4421-u6*s+c6*d];
const northLL=q=>q.map(p=>toLngLat(northXY(...p)));
// i6ent11, 22 and 33, joint fit of the opening relative to the LAS roof.
// Heights of the two rises and the camber of the apron are estimates.
export const sixEntry={
  center:17.817,pitch:1.155,post:25.418,head:2.62,beam:2.867,
  soffit:3.795,top:4.747,front:2.824,upper:1.852,lip:.112,
  rail:[23.08,25.446],railD:2.615
};
export const sixTower={left:14.69,right:21.619,center:18.151,d:1.46,
  base:4.731,eave:17.082,ridge:18.04};
// i6.jpg: seven verticals across each of the two clear middle strips.
// On a rectified elevation the two at the east end are wider. Carry
// those intervals through the tree and the shadow on the other rows.
const stripCuts=[0,.088,.173,.266,.364,.458,.593,.789,1];
export const sixWest=[
  [5.10,1.30,3.60,1.762,2.67],[5.5,7.3,8.6,7.693,8.604],
  [5.5,11.3,12.6,11.714,12.648],[5.5,15.3,16.6,15.723,16.645]
].map(([start,was,head,bottom,top])=>({start,was,head,bottom,top,
  edges:stripCuts.map(u=>start+u*(13.5-start))}));
// Four crown patches at TP 28.95 to 29.2. The small tree between the
// western two continues up to 32.7. i6.jpg shows their street faces.
export const sixBeds=[
  [1.959,2.048,.926,.925,1.201],[5.061,1.864,1.182,1.029,1.346],
  [8.447,1.969,1.184,1.116,1.381],[11.244,2.077,1.106,1.059,1.318],
];
const bedPath=(s,d,u,v)=>Array.from({length:14},(_,i)=>{
  const a=i*Math.PI/7;
  return [s+u*Math.cos(a),d+v*Math.sin(a)];
});
function northCourt(list){
  const byId=new Map(list.map(f=>[f.id,f]));
  const shell=byId.get("i6-main"),floor=byId.get("i6-1f");
  const edge=(f,s,d,t,y)=>f?.coords.length>=2 && same([f.coords[0],f.coords.at(-1)],northXY(s,d),northXY(t,y));
  if(shell.material!=="tile" || shell.height!==18.05 || shell.windows?.length!==168 ||
      shell.coords.length!==6 || !same([shell.coords[1],shell.coords[4]],northXY(0,0),northXY(36.1,0)))return list;
  const edits=new Map(),change=(f,props={})=>edits.set(f,[{...f,sixCourt:true,...props}]);
  sixBalconies(byId,change,northLL);
  // Six panes above the east end of the entrance (i6ent11, x=71–228).
  // Retain the recorded strip endpoints and the sets of eight to the west.
  change(shell,{windows:shell.windows.map(w=>{
    if(w.kind!=="glass")return w;
    if(w.panes===4 && [7.2,11.2,15.2].includes(w.bottom) &&
       same(w.coords,northXY(22.3,0),northXY(26.31,0)))return {...w,panes:6};
    const band=w.panes===8 && sixWest.find(row=>row.was===w.bottom && row.head===w.top &&
      same(w.coords,northXY(row.start,0),northXY(13.5,0)));
    return band ? {...w,bottom:band.bottom,top:band.top,sixStrip:true}:w;
  })});
  const landscaping=sixBeds.map(([s,d,u,v,height],i)=>({
    id:"i6-north-bed-"+i,name:"石川台6号館 北側の植込み",type:"surface",kind:"shrubs",
    coords:northLL(bedPath(s,d,u,v)),height,courtShrubs:true
  }));
  landscaping.push({id:"i6-north-tree",name:"石川台6号館 北西の落葉樹",type:"tree",kind:"broad",
    coords:northLL([[3.806,1.794]]),height:5.013,crown:3.307,trunkDiameter:.121,forkHeight:1.695});
  edits.get(shell).push(...landscaping.filter(f=>!byId.has(f.id)));
  const canopy=byId.get("i6-canopy-n"),bay=byId.get("i6-bay-n");
  if(bay?.glass===17.1 && bay.base===4.72 && bay.glassPitch===1.05 &&
     bay.boards?.length===3 && edge(bay,14.51,-.01,21.70,0) &&
     same(bay.coords.slice(1,3),northXY(16.01,1.5),northXY(20.2,1.49))){
    // Both ridgelines continue out to the face. 09LD4676-lp.las gives
    // returns up to the two front corners. The ends do not bevel away.
    const {left:a,right:b,center:x,d,base,eave:e,ridge:h}=sixTower;
    const patch=s=>({coords:northLL([[s,0],[s,d],[x,d],[x,0]]),
      top:h,tops:[e,e,h,h]});
    change(bay,{base,height:e,glass:e,glassPitch:(b-a)/6,
      coords:northLL([[a,0],[a,d],[b,d],[b,0]]),
      glassRows:[5.94,7.212,9.19,11.213,13.224,15.205],
      boards:[patch(a),patch(b)]});
  }
  if(canopy?.material==="granite" && canopy.base===4.25 && canopy.height===4.7 &&
      canopy.coords.length===14 && edge(canopy,13.5,-.01,25.71,0)){
    const arc=(s,a)=>Array.from({length:13},(_,i)=>{
      const t=a-Math.PI/24*i;
      return [s+1.574*Math.cos(t),2.592+1.574*Math.sin(t)];
    });
    const path=[[13.655,0],...arc(15.229,Math.PI),...arc(24.164,Math.PI/2),[25.738,0]];
    change(canopy,{base:sixEntry.soffit,height:sixEntry.top,coords:northLL(path)});
  }
  const pad=byId.get("i6-g-porch"),stairs=byId.get("i6-g-steps"),ramp=byId.get("i6-g-ramp");
  if(pad?.elev===28.1 && pad.side===0 && edge(pad,13.7,-.05,20.7,-.05) &&
      stairs?.steps?.[1]===3 && stairs.width===7 && edge(stairs,17.20,2.45,17.20,4.10) &&
      ramp?.width===1.8 && ramp.side===0 && edge(ramp,20.76,.95,25.56,.95)){
    const {front,upper,lip}=sixEntry;
    // Overlap the hidden back of the step and the ramp head. The two
    // risers are separated by the deep tile course in i6ent22. The road
    // rises gently to the foot, preserving the surveyed lobby datum.
    change(pad,{side:.015,courtDeck:true,coords:northLL([
      [13.7,-.096],[13.7,upper-.162],[20.795,upper-.162],[20.795,-.096]])});
    change(stairs,{walls:false,courtTreads:true,steps:[null,2],riser:(.4-lip)/2,
      coords:northLL([[17.2,upper-.212],[17.2,upper],[17.2,front]]),
      fixedHeights:[28.1,28.1,27.70+lip]});
    if(!byId.has("i6-north-camber"))edits.get(stairs).push({
      id:"i6-north-camber",name:"石川台6号館 北玄関前の路面",type:"slope",width:11.898,
      coords:northLL([[19.64,front-.038],[19.64,4.71]]),side:0,walls:false,
      fixedHeights:[27.70+lip,27.70]});
    change(ramp,{walls:false,courtRamp:true,fixedHeights:[28.1,27.7]});
    for(const [id,s,d] of [["ramp",25.55,1.89],["porch",20.7,2.37]]){
      const f=byId.get("i6-g-rail-"+id);
      if(f?.kind==="rail" && f.height===.85 && edge(f,20.71,1.89,s,d))edits.set(f,[]);
    }
  }
  if(floor?.items.length===288 && floor.walls.length===45 && floor.z===.4 && floor.items[5]?.kind==="steel"){
    const items=floor.items.slice();
    // i6ent11/22 show four connected green cushions in front, more
    // seating behind, the receptacle immediately east of the doors.
    for(let j=1;j<=3;j++){
      const it=items[j],s=[0,21.354,23.089,22.19][j],d=j===3?-3.054:-1.651;
      if(it.kind!=="bench" || it.color!=="#8fb339")continue;
      items[j]={...it,kind:"seat",style:"courtBench",z0:.322,z1:.451,color:"#929535",
        coords:northLL([[s,d],[s+1.694,d],[s+1.694,d+.559],[s,d+.559]])};
    }
    const pot=items[4],counter=items[5];
    if(pot.kind==="green" && pot.z1===1.5)items[4]={...pot,z1:.426,color:"#514b3c"};
    if(edge(counter,14.1,-1.2,15.5,-1.2))items[5]={...counter,
      coords:northLL([[19.051,-1.331],[19.051,-.667],[20.477,-.667],[20.477,-1.331]])};
    const walls=floor.walls.slice();
    const {center,pitch,head}=sixEntry;
    const entry=walls[floor.entryWall];
    walls[floor.entryWall]={...entry,doorHeight:head-floor.z,
      doors:[[center-pitch-13.7,center+pitch-13.7]]};
    change(floor,{items,walls});
  }
  sixRooms(byId,edits,change,northXY,northLL,sixWest,sixTower);
  return list.flatMap(f=>edits.get(f)||[f]);
}
