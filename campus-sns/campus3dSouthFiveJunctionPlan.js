// The first 3 s of the pan follow the parking row, then turn through
// nearly a right angle. IMG_1138 31.91, 33.79, 34.20, 34.80, 35.37 s.
// All edits are conditional on the original survey features still being
// present. The public waypoints and the south building itself are separate.
import { toLngLat } from "./campusCoordinates.js";
import { gradeLabApron, junctionIntact } from "./campus3dSouthFiveLabPlan.js";
import { lectureXY } from "./campus3dSouthLecturePlan.js";
const ll=(x,y)=>toLngLat(lectureXY(x,y));
const fixtures={
  "rd-s-g9":-443552648,"ave-south2-park-tree-1":391930027,
  "ave-south2-rack-1-tube":104741147,"film-s2-bike-setts":212945346,
  "film-s5-angular-walk":149733473,"ave-south5-edge-1":-1540009214,
  "ave-south5-edge-2":1753805667,"ave-south5-edge-3":-93789610,
  "ave-south5-turn":-233471982,"rd-s-stop1":86296926
};
const cycleKeys=[2096778680,364662197,353408041,2027792812,1084808698,-269662339,-17061893,-888897481,-251451163];
const cycle="ave-cycle-south2-trees-";

export function fiveApproachGrades(map,same,changes,next,drive){
  // End the walkway on the actual corner and keep the uphill end
  // tangent to the brick street. The old ungraded face cut through it.
  if(same("workshop-gate-walk",1927184659)&&same("sg-walk-s5",-1007962897)){
    const f=map.get("workshop-gate-walk"),entry=map.get("sg-walk-s5");
    const a=entry.coords[2],b=entry.coords[3];
    const coords=[a,ll(30.174,7.461),ll(31.088,7.539),ll(32.309,7.528),
      ll(32.311,4.168),ll(31.091,4.167),ll(30.177,4.165),b];
    changes.set(f.id,{...f,coords,sections:true,grade:[31.53,31.471,31.421,31.376,31.432,31.461,31.502,31.53],groundBlend:.42});
  }
  if(!drive||!same("sg-west-sidepath",1035728045))return;
  // 09LD4666. There was a .225 m drop to the underlying DEM at the
  // west end of this footway. The laser samples differ by less than
  // 2 cm across d=-13.3. Span the gap to the survey of the upper road.
  const f=map.get("sg-west-sidepath"),[,,,a,b]=f.coords;
  const grade=f.grade.slice();
  grade[3]=31.174; grade[4]=31.163;
  changes.set(f.id,{...f,grade});
  next.push({type:"surface",id:"s5-drive-join",name:"南講義棟西の小径と車道のすりつけ",
    kind:"road",paving:"campusAsphalt",sections:true,pavingBearing:97.672,groundBlend:1.86,
    coords:[b,ll(-3.033,-14.98),ll(-3.52,-17.181),ll(-5.37,-19.336),
      ll(2.911,-19.336),ll(.537,-17.181),ll(-.173,-14.98),a],
    grade:[31.163,31.158,31.171,31.121,31.113,31.175,31.17,31.174]});
}

export function fiveIsland(map,same,changes,next){
  if(!junctionIntact(same)||!Object.entries(fixtures).every(([id,key])=>same(id,key))||
    !cycleKeys.every((key,i)=>same(cycle+(i+1),key))||map.has("s5-island-shrubs"))return false;
  const update=(id,props)=>changes.set(id,{...map.get(id),...props});
  // The planted strip extends all the way to the back of the pole,
  // with the first bicycle hoop on its far side.
  gradeLabApron(map,changes);
  update("rd-s-g9",{paving:"grass",kind:"soil",groundBlend:.46,sections:true,
    coords:[ll(40.69,.541),ll(40.69,-1.28),ll(40.69,-3.18),ll(40.69,-5.11),ll(40.69,-9.04),ll(40.69,-12),ll(40.69,-16.25),ll(40.51,-17.934),
      ll(42.42,-18.021),ll(42.38,-16.25),ll(42.31,-12),ll(42.278,-9.04),ll(42.256,-5.11),ll(42.248,-3.18),ll(42.24,-1.28),ll(42.24,.541)],
    grade:[31.523,31.516,31.483,31.448,31.394,31.337,31.321,31.291,
      31.456,31.426,31.421,31.501,31.583,31.584,31.543,31.521]});
  // Preserve the two vertices shared with the workshop ramp. Their
  // sections are generated in SouthWalk. Stop at the actual seam.
  const trench="film-s2-bike-setts";
  update(trench,{coords:[ll(42.38,-16.25),ll(42.24,.541),...map.get(trench).coords.slice(2)]});
  const section=(rows,blend)=>{
    const upper=rows.toReversed();
    return {sections:true,groundBlend:blend,
      coords:[...rows.map(([a,b,c])=>ll(b,a)),...upper.map(([a,b,c])=>ll(c,a))],
      grade:[...rows.map(r=>r[3]),...upper.map(r=>r[4])]};
  };
  update("film-s5-angular-walk",{name:"南5号館角の植え込みから工房側の歩道",
    ...section([[.541,40.69,43.652,31.511,31.439],
      [2.198,40.69,43.651,31.501,31.439],[4.655,40.69,43.65,31.496,31.458],
      [6.17,40.69,43.231,31.462,31.469],[9.37,40.69,42.73,31.422,31.44]],.21)});
  const pavers={type:"surface",kind:"walk",paving:"walkBond",pavingBearing:97.7};
  next.push({...pavers,id:"s5-island-tie",name:"駐輪帯南端の折り返し",
    ...section([[-1.072,42.24,43.653,31.522,31.438],[.541,42.24,43.652,31.47,31.439]],.16)});
  // Split on the edge of avenue-cycle-setts. A single plane across
  // both rows left a 7.6 cm lip at the wheel stop.
  const bikes=[[-16.25,42.38,47.676,31.407,31.524],
    [-12,42.31,47.682,31.419,31.52],[-9.04,42.278,47.685,31.487,31.513],
    [-5.11,42.256,47.689,31.557,31.504],[-3.18,42.248,47.691,31.566,31.499]];
  const ramp=[31.446,31.443,31.499,31.53,31.518];
  next.push({...pavers,id:"s5-island-row",name:"南2号館の駐輪列の敷石",
    ...section([...bikes.map(([d,x,,z],i)=>[d,x,43.653,z,ramp[i]]),
      [-1.072,42.24,43.653,31.522,31.438]],.32)});
  next.push({...pavers,id:"s5-island-middle",name:"南2号館の駐輪列の間",
    ...section([...bikes.map(([d,,y,,z],i)=>[d,43.653,y,ramp[i],z]),
      [-1.072,43.653,47.693,31.438,31.493]],.32)});
  // 35.37 s: one transverse joint and two runs of granite. The old
  // diagonal was the result of tracing the edge in perspective.
  const stone=(id,s,d,x,y)=>{
    const len=Math.hypot(x-s,y-d),u=.063*(y-d)/len,v=.063*(s-x)/len;
    update("ave-south5-edge-"+id,{coords:[ll(s+u,d+v),ll(x+u,y+v),ll(x-u,y-v),ll(s-u,d-v)]});
  };
  stone(1,34.697,-1.28,40.69,-1.28);
  stone(2,40.69,-6.739,40.69,.541);
  stone(3,40.69,.541,40.69,4.655);
  update("rd-s-stop1",{coords:[ll(40.573,1.169),ll(37.619,1.276)]});
  next.push({type:"marking",kind:"text",text:"止まれ",size:1.163,width:.175,
    name:"南5号館角の白い敷石の停止表示",id:"s5-island-word",finish:"block",
    coords:[ll(39.118,-4.862),ll(39.061,.406)]});
  update("ave-south2-park-tree-1",{coords:[ll(41.36,-4.448)]});
  update("ave-south2-rack-1-tube",{coords:[ll(42.413,.238),ll(44.033,.238),ll(44.033,.166),ll(42.413,.166)]});
  for(let i=0;i<cycleKeys.length;i++){
    const id=cycle+(i+1);
    const angle=(i%3===0?.097:i%3===1?-.089:.146);
    const dx=Math.cos(angle),dy=Math.sin(angle),d=-.452-i*1.014;
    const pc=(u,v)=>ll(43.28+u*dx+v*dy,d+u*dy-v*dx);
    update(id,{coords:[pc(-.88,-.274),pc(.88,-.274),pc(.88,.274),pc(-.88,.274)],
      cycleColor:["#493f3b","#302e33","#a89e91","#6a7985","#684644"][i%5]});
  }
  next.push({type:"surface",kind:"shrubs",id:"s5-island-shrubs",name:"南5号館向かいのイチョウの下草",
    coords:[ll(40.867,-3.802),ll(41.986,-3.843),ll(41.938,-2.618),ll(40.832,-2.493)],height:.984});
  next.push({type:"surface",id:"s5-island-young",kind:"shrubs",height:1.84,
    name:"南2号館駐輪場の若木",coords:[ll(40.723,.238),ll(41.676,.238),ll(41.676,-1.33),ll(40.723,-1.33)]});
  return true;
}
