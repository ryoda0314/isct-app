// S2 entrance 1, below the avenue. The grade and the central handrail
// belong to SouthWalk. The workshop has its own floor 1.22 m lower than
// the landing at the foot of the S2–S4 stair. Metres in the store grid.
export const hallFace=100.488,shopfront=99.737;
export const workshopDoor=[-174.411,-172.65];
export const workshopHead=2.394;
export const posts=Array.from({length:9},(_,i)=>-170.592-i*4.238);
export const columnHalf=.343;
export const gates=[1,2].map(i=>[posts[i+1]+columnHalf,posts[i]-columnHalf]);
export const clearRows=12;
export const southMachines=[
  // Centre, cabinet width / height, bracket level and front face.
  [-185.172,.824,.574,.623,100.878],[-186.392,.748,.577,.226,100.966],
  [-188.391,.863,.573,.62,100.932],[-189.714,.902,1.246,.715,101.019],
  [-197.797,.947,1.285,.639,100.975]
];
const hashes={
  main:2350507710,"1f-east":2528048318,
  "col-1":3812762646,"col-2":2216801760,"col-3":18972608,"col-4":3472600997,
  "col-5":2178678820,"col-6":3862674380,"col-7":2942207007,"col-8":1450178272,
  "sign-ent":2733126805,"board-1":1400207185,meterbox:64811450,
  "ac-1":4142187063,"ac-2":426635368,"ac-3":2509527594,floodgate:3880570100,
  "bal-2e":2480860379,"bal-3e":3064249955,"roof-e":2767673223,
};
const source=(at,key)=>Object.keys(hashes).every(k=>at(k)&&key(at(k))===hashes[k]);

function apron(groups,changes,key,ll){
  // The original hood and lights are still used when the rest of the
  // elevation is absent. With the workshop present, place the hoods at
  // the bends and the three sconce housings against their actual piers.
  const fixtures={"extractor":3539973464,"extractor-s":37557839,
    "door-light-0":3718728925,"door-light-1":388394258,"door-light-2":2491734477};
  for(const [id,hash] of Object.entries(fixtures)){
    const part=groups.get("walkfilm-shop-"+id);
    if(part&&key(part)===hash)changes.set(part,null);
  }
  // IMG_1392 10.21, 11.94, 12.37. The eight treads continue up to
  // the bulletin case. Keep the Avenue handrail, stair profile and
  // two walkable lanes on the same centre as the visible treads.
  const steps=groups.get("s2-steps-n"),top=groups.get("avenue-stair-head");
  if(steps&&top&&key(steps)===2364502886&&key(top)===3658765256){
    changes.set(steps,{...steps,coords:[ll(102.294,-172.064),ll(102.294,-169.611)],
      width:3.302,fixedHeights:[30.55,31.782]});
    changes.set(top,{...top,coords:[ll(100.623,-169.617),ll(100.623,-169.387),
      ll(100.623,-168.687),...top.coords.slice(3)]});
    const ground=groups.get("s2-north-entry-paving"),layer=changes.get(ground);
    if(layer?.storeContact===.5){
      // Turn the lip of the upper paving around the head of the wider
      // stair. Leaving the original corner here buried riser seven.
      const c=layer.coords;
      changes.set(ground,{...layer,groundBlend:.073,
        coords:[c[0],ll(100.62,-164.419),ll(100.55,-164.419),...c.slice(1,7),
          ll(100.55,-170.171),ll(100.62,-169.466),ll(101.974,-169.466)],
        grade:[31.78,31.78,31.78,31.78,31.77,31.77,31.77,31.78,31.79,31.79,31.79,31.79]});
    }
  }
}

// Centres of the two front stools and the front edge of the first bench
// from IMG_1392 3.22, 4.82, 5.63 and 7.53. Two rear stations and the
// undersides, out of sight behind the rails, repeat the observed pattern.
export const stations=[
  [94.313,-176.715,1.302,.625,.698,95.157,-176.70],
  [94.303,-175.356,1.306,.66,.728,95.181,-175.33],
  [93.094,-176.65,.965,.629,.698,93.042,-177.096],
  [93.081,-175.309,.96,.663,.728,93.108,-174.861]
];
function workshopContents(floor,key,ll,bounds){
  const items=floor.items.slice();
  if(key(items)!==563493272)return items;
  items[13]={...items[13],coords:bounds(98.285,100.284,-200.903,-199.2)};
  for(const i of [56,57])items[i]={...items[i],z0:4.177,z1:4.237};
  const add=(kind,part,s,t,w,d,z1,extra={})=>items.push({kind,workshopPart:part,
    coords:bounds(s-w/2,s+w/2,t-d/2,t+d/2),workshopPose:[s,t,w,d],z0:0,z1,...extra});
  stations.forEach(([s,t,w,d,h,x,y],i)=>{
    add("table","bench",s,t,w,d,h);
    const dir=i<2?Math.PI/2:i===2?0:Math.PI;
    const c=Math.cos(dir),n=Math.sin(dir);
    add("stool","seat",x,y,.324,.322,i===0 ? .424 : .443,{
      style:"workshopBox",pullOut:i<2 ? .133 : .159,
      coords:[[-.162,-.161],[.162,-.161],[.162,.161],[-.162,.161]].map(([u,v])=>ll(x+u*c-v*n,y+u*n+v*c))});
  });
  add("steel","stand",95.131,-174.253,.47,.621,1.11);
  // IMG_1392 7.53–11.94. Leave the 0.60 m player cylinder clear of
  // the easel when walking straight through the middle of the doorway.
  add("grey","guide",99.935,-172.929,.389,.399,.988);
  add("grey","press",96.394,-180.178,1.131,1.516,2.273);
  add("shelf","rack",92.244,-178.667,1.143,1.288,2.316);
  add("shelf","wallRack",92.698,-173.687,.235,2.986,2.346);
  add("steel","cart",95.057,-171.643,.773,.857,1.226);
  add("shelf","tool",96.886,-172.007,.768,.682,1.716);
  return items;
}

// The lower west elevation, across from the South 3 AED. Its
// windows start well above the floor of the sunken workshop. The
// middle bays and the four outdoor units are visible in s3aed1-1-1.
// Away from the two complete openings retain the previous bay count.
export const rearOpenings=[-173.407,-177.31,-181.218,-185.119,-188.864,
  -192.477,-196.095,-199.717,-203.335].map((t,i)=>{
  const w=i===1?2.902:i===0||i>=5?2.635:2.843;
  return {i,t,a:t-w/2,b:t+w/2,bottom:2.692,top:4.442};
});
export const rearUnits=[
  [-177.017,.734,.784],[-180.247,.696,.534],
  [-181.901,.691,.52],[-184.231,.708,.526]
];
function serviceSide(groups,changes,added,key,ll,bounds,host,floor){
  const paving=groups.get("s2-walk");
  if(!paving||key(paving)!==3737103798)return;
  const shell=changes.get(host),ground=changes.get(floor);
  // Preserve an edited set of openings as a group. The source
  // fingerprint on the shell was checked before changing its carves.
  const marks=shell.windows.filter(w=>w.kind==="glass"&&w.bottom===1.65);
  if(marks.length!==9)return;
  const x=t=>77.154+.008*(t+170.204)/34.999;
  const windows=shell.windows.map(w=>{
    const i=marks.indexOf(w);
    if(i<0)return w;
    const rearSash=rearOpenings[8-i],{a,b,bottom,top}=rearSash;
    return {...w,coords:[ll(x(a),a),ll(x(b),b)],panes:5,bottom,top,rearSash,recess:.071};
  });
  changes.set(host,{...shell,windows,rearService:true});
  const walls=ground.walls.slice();
  walls[7]={...walls[7],wins:rearOpenings.map(({a,b,bottom,top})=>
    [-170.204-b,-170.204-a,bottom-ground.z,top-ground.z])};
  changes.set(floor,{...ground,walls});
  for(const [i,[t,w,h]] of rearUnits.entries()){
    const id="s2-west-ac-"+(i+1);
    if(!groups.has(id))added.push({id,type:"building",name:"南2号館西面の室外機",
      height:1.904+h,base:1.822,groundRef:host.groundRef,rearPlinth:true,
      coords:bounds(76.689,77.116,t-w/2,t+w/2)});
  }
  const id="s2-service-plinth";
  if(!groups.has(id))added.push({id,type:"building",name:"南2号館西側の室外機台",
    height:1.822,groundRef:host.groundRef,rearPlinth:true,
    coords:bounds(76.559,77.167,-187.059,-174.854)});
}

export function workshopView(groups,changes,added,key,ll,bounds){
  const at=k=>groups.get("s2-"+k),host=at("main"),floor=at("int-1f");
  // Do not relocate a hand-edited entrance, machine or workshop wall.
  if(!changes.get(host)?.southNorthFace||!source(at,key))return;
  if(floor&&(key(floor.walls)!==1286323232||key(floor.coords)!==3459276508))return;
  apron(groups,changes,key,ll);
  const shell=changes.get(host),carves=shell.carves.slice();
  // The end pier is set back under the fascia, including its north
  // return. Stopping at the room line hid the first steps from the path.
  // Terminate the centimetre-deep outer return inside the middle pier.
  // Leaving it at the kink of the upper plan cuts the glazing edge-on.
  carves[0]={...carves[0],southNiche:true,coords:bounds(100.489,102.201,posts[2],-170.107),
    bottom:.018,top:4.634,lit:false};
  carves[1]={...carves[1],coords:bounds(94.499,100.477,-170.95,-169.694)};
  const gap=(x,a,b)=>({kind:"opening",bottom:.023,top:4.615,recess:.001,
    coords:[ll(x,a),ll(x,b)]});
  changes.set(host,{...shell,carves,workshopHost:true,
    members:host.members.filter((_,i)=>i===4),windows:host.windows.concat([
      // Openings overlap across the kink in the shell. A 13 mm strip
      // left here reads as an extra mullion through the shutter.
      gap(100.5,-205.188,posts[2]+.05),gap(100.489,posts[2]-.05,-170.953)])});
  const face=at("1f-east");
  changes.set(face,{...face,coords:bounds(100.316,hallFace,-205.178,-170.95),
    windows:[],members:[],panels:[],s2Workshop:"front"});
  for(let i=0;i<posts.length;i++){
    const f=at("col-"+(i+1)),y=posts[i],start=i===2||i===3?99.685:100.318;
    const column={...(f||at("col-8")),coords:bounds(start,100.775,y-columnHalf,y+columnHalf),
      s2Workshop:"post",workshopIndex:i,height:4.613};
    if(f)changes.set(f,column);
    else added.push({...column,id:"s2-col-9",name:"南2号館東面・南端の柱"});
  }
  const gate=at("floodgate");
  changes.set(gate,{...gate,panels:[],s2Workshop:"dam",height:.532,
    coords:bounds(shopfront+.071,shopfront+.751,gates[1][0]+.045,gates[1][1]-.046)});
  // Preserve the three authored machines and add the two independent
  // cabinets below the exhaust. Height is to the top, measured from 1F.
  southMachines.forEach(([t,w,h,z,front],i)=>{
    const id="ac-"+(i+1),f=i<3?at(id):null;
    const unit={...(f||at("ac-1")),coords:bounds(100.511,front,t-w/2,t+w/2),
      base:z,height:h+z,s2Workshop:"ac",workshopIndex:i};
    if(f)changes.set(f,unit);
    else if(!at("shop-"+id))added.push({...unit,id:"s2-shop-"+id,name:"工房の外壁の室外機"});
  });
  const board=at("board-1"),box=at("meterbox"),label=at("sign-ent");
  changes.set(box,{...box,coords:bounds(100.48,100.706,-172.231,-171.79),
    s2Workshop:"box",base:.619,height:1.11});
  // Six notices in the shallow case. Label and papers are separate
  // pieces, so neither becomes a false wall at eye height.
  changes.set(board,null);
  changes.set(label,{...label,coords:[ll(100.512,-171.836)],width:1.192,height:.413,
    thickness:.04,z:2.519,elev:30.55,bearing:97.7,style:"white",face:"#242e5b",lines:[],rules:[],panels:[],
    texts:[{t:"ものつくりセンター",x:.055,y:.209,h:.106,c:"#eeeefa"},
      {t:"Monotsukuri Center",x:.313,y:.088,h:.05,c:"#ececf2"}]});
  const upper=[["bal-2e",4.546,6.036],["bal-3e",8.393,9.882],["roof-e",11.831,12.216]];
  upper.forEach(([tag,base,height],index)=>{
    const old=at(tag);
    changes.set(old,{...old,base,height,s2Workshop:"upper",workshopIndex:index,
      coords:bounds(100.485,101.446,index===0?-206.524:-205.185,-170.219)});
  });
  if(!floor)return;
  // The exterior wall is continuous for collisions, except for the
  // double leaf. The folded return reflects the setback of both glazed
  // doors. Keep the rest of the floor, internal stairs and equipment.
  const walls=floor.walls.slice(),W=floor.walls;
  const e=-205.203,mid=posts[3],corner=posts[1],n=-170.95;
  const coords=[[77.146,e],[hallFace,e],[hallFace,mid],[shopfront,mid],[shopfront,corner],
    [hallFace,corner],[hallFace,n],[94.499,n],[94.498,-170.199],[77.154,-170.204]].map(v=>ll(...v));
  const edge=(i,more)=>({kind:"ext",t:.143,coords:[coords[i],coords[i+1]],workshopWall:true,...more});
  walls[0]={...W[0],coords:[coords[0],coords[1]]};
  walls[1]=edge(1);
  walls[2]=edge(2);
  walls[3]=edge(3);
  walls[4]={...W[4],coords:[coords[6],coords[7]]};
  walls[11]={...W[11],coords:[W[11].coords[0],ll(91.697,-177.997)],doors:undefined};
  walls[16]={...W[16],coords:[W[16].coords[0],ll(hallFace,-201.497)]};
  walls.push(edge(4),edge(5,{doors:[workshopDoor.map(t=>t-corner)]}));
  const rooms=floor.rooms?.map((v,i)=>i>1||key(floor.rooms)!==1666380350?v:{...v,
    coords:i===0?bounds(83.998,shopfront,-201.5,-177.997):bounds(92.498,hallFace,-177.997,n)});
  const items=workshopContents(floor,key,ll,bounds);
  changes.set(floor,{...floor,coords,walls,rooms,items,workshopFloor:true});
  serviceSide(groups,changes,added,key,ll,bounds,host,floor);
}
