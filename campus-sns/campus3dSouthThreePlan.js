// South 3, facing South 4's west passage. 09LD4666-lp.las, in the
// -7.7 degree grid of South 4. The outer roof, edge of a projecting
// shelf, steelwork and the wall with windows are four different planes.
// The wall positions, bay widths and the depth of glass are estimates.
import { toXY } from "./campusCoordinates.js";

export const threeEdges={east:71.509,west:54.478,south:-204.809,north:-152.578};
export const threeDoor={x:71.318,mid:-178.688,pitch:1.03,head:2.167,top:2.921};
// The first approach is on the *north* of the steps: photo s3ent1-3
// looks back towards the south. LAS at s=73.6 climbs from t=-169.35.
// South of the steps s3ent1-1 and the same strip show a fenced recess.
export const threeLanding={start:-169.346,end:-175.418,axis:73.638,width:1.392,
  base:31.63,top:32.05,lip:74.217,foot:74.787,left:-182.594,right:-176.637};
export const eastMachine={x:72.207,y:-172.574,w:.772,d:.534,z:.016,h:.638};
// s3ent2-2 + the transition in 09LD4666 (median in 25 cm cells).
// One rail on the alley side. The wall face remains clear.
export const westRamp={outer:53.414,inner:54.454,rail:53.333,edge:53.215,
  foot:-180.115,high:-177.514,end:-175.496,base:31.625,top:32.05,railH:1.075};
// The unit further up the alley is visible only in s3ent2-2.
// Position recovered from the bottom corners, depth estimated.
export const westCondenser={x:54.447,y:-172.168,w:.791,d:.536,z:-.068,h:.587};
export const threeShelves=[4.161,7.66,10.9,14.156,17.418,20.655,23.923,27.161,30.406];
export const threeFrames=[-197.015,-189.916,-182.712,-174.697,-167.572];
const floorStamp=[2497777799,3437702918,3407388371,767571528,674773875,
  2215737116,1137028573,4203579214,3384069428,3004592140];
const stamp={main:3112774712,porch1:1340233543,"porch1-steps":3270604097,
  "porch1-ramp":510293083,"porch1-rail":1149748807,canopy:2530743012,
  porch2:161176884,"porch2-ramp":559074780,"porch2-rail-w":3674131909,"porch2-rail-e":988083439};

const {east,west,south,north}=threeEdges;
const {mid,pitch}=threeDoor;
const start=mid-3*pitch,end=mid+3*pitch;

function floorPlan(f,index,openings,local,ll,bounds){
  // The existing core, rooms, floor levels, lifts and stair rise are
  // retained. Refit the two parallel stair runs, their landings and
  // slab holes together between the western wall and the lift shaft.
  const stairWall=57.102;
  const ratio=(stairWall-west-.25)/(stairWall-53.35);
  const move=point=>{
    let [x,y]=local(point);
    if(x<53.4)x+=west-53.10;
    else if(x<stairWall)x=stairWall+(x-stairWall)*ratio;
    if(x>72.52)x+=east-72.9;
    if(y<-206.64)y+=.216;
    else if(y<-204.72)y+=south+205.1;
    else if(y> -150.6)y-=.388;
    else if(y> -152.47)y+=north+152.10;
    return ll(x,y);
  };
  const shape=part=>({...part,coords:part.coords.map(move)});
  const walls=f.walls.map(shape),rooms=f.rooms.map(shape),items=f.items.map(shape);
  for(const [i,side,ref,sign] of [[5,east,south+.125,1],[11,west,north-.125,-1]]){
    const wall=walls[i];
    const span=(a,b)=>[(sign>0?a:b)-ref,(sign>0?b:a)-ref].map(t=>sign*t);
    if(!index){wall.transomTop=sign>0?threeDoor.top:2.712;wall.shellGlazing=true;}
    wall.wins=openings.filter(o=>o.side===side&&o.level===index)
      .map(({a,b,bottom,top})=>[...span(a,b),bottom-f.z,top-f.z]).sort((a,b)=>a[0]-b[0]);
    if(index===0)wall.doors=[sign>0?span(start,end):span(-177.397,-175.998)];
  }
  if(index===0){
    // The 1F plan and amap_s3_s3aed1-1-1.jpg put the AED on the wall
    // beside the first fixed pane. The graphic indicator and cabinet
    // replace the free-standing marker without adding a second obstacle.
    walls[27]={...walls[27],coords:[ll(threeDoor.x,start),ll(threeDoor.x,end)],
      doors:[[2*pitch,4*pitch]],h:threeDoor.top,threeGlass:true};
    walls[28].coords=[ll(65.002,-181.902),ll(east-.25,-181.902)];
    // Return beside the noticeboard. Its end and the edge of the two
    // directory boards align with the inside of the second door leaf.
    walls[14].coords[1]=ll(65.002,-179.322);
    rooms[1].coords=[ll(west+.25,-180.902),ll(65,-180.902),ll(65,-181.902),
      ll(east-.25,-181.902),ll(east-.25,-175.504),ll(west+.25,-175.504)];
    items[32]={...items[32],coords:bounds(70.228,70.637,-181.838,-181.651),
      z0:1.014,z1:1.435,threeAed:true};
    items[33]={...items[33],coords:bounds(70.367,70.506,-181.654,-181.645),
      z0:1.099,z1:1.175,threeAed:true};
    items[36]={...items[36],threeFixture:true};
    // Short return at the stair end of the lift waiting area.
    walls.push({kind:"wall",t:.126,coords:[ll(57.142,-180.894),ll(57.142,-179.478)]});
  }
  // Doors stay on their original shafts. Both pairs in s3ev1-1 and
  // s3ev2 are centre-opening. The indicator between shafts and the
  // smaller call station use actual elevator controls.
  for(const i of [28,29])if(items[i]?.kind==="lift"){
    const station=!index?{southLanding:i===28?"west":"east",hall:.135,
      ...(i===28?{panel:"strip",hallOffset:-1.361}:{})}:{};
    items[i]={...items[i],centreOpening:true,...station};
  }
  return {...shape(f),walls,rooms,items,threeLobby:index===0,holes:f.holes?.map(shape),
    cutHides:[...f.cutHides,"s3-entry-return-w0","s3-entry-return-w1","s3-entry-return-e0","s3-entry-return-e1"],
    ceiling:{...f.ceiling,holes:f.ceiling.holes?.map(shape)},
    stairs:f.stairs?.map(s=>({...shape(s),width:s.width*ratio}))};
}

// The original floor heights have not been surveyed from inside.
// Place each opening above the measured shelf, keeping the lintels
// below the existing slab and preserving the editor's room layout.
function rows(list,local,ll){
  const data=[],windows=[];
  const old=list[0];
  for(const win of old.windows){
    const [x,y]=local(win.coords[0]),[,t]=local(win.coords[1]);
    if(win.kind==="opening"){
      windows.push({...win,coords:[ll(east,start),ll(east,end)],top:.3+threeDoor.top});
    }else if(win.kind==="glassdoor"){
      windows.push({...win,kind:"opening",top:3.012,coords:[ll(west,y),ll(west,t)]});
    }else{
      const level=Math.round((win.bottom-1.15)/3.354);
      const side=x>60?east:west;
      const closeBay=!level && side===west && Math.abs(Math.max(y,t)+179.30)<.04;
      const a=Math.max(south+.642,Math.min(y,t));
      const b=closeBay?-177.482:Math.min(north-.641,Math.max(y,t));
      const z=list[level+1].z;
      const bottom=closeBay?1.201:level===0?1.034:Math.max(z+.559,threeShelves[level-1]+.268);
      const top=z+2.704;
      const run={a,b,side,level,bottom,top,closeBay};
      data.push(run);
      const coords=[ll(side,a),ll(side,b)];
      windows.push({...win,coords:side===east?coords:coords.reverse(),
        bottom,top,recess:.133,sill:.039,threeSash:run});
      if(closeBay){
        const extra={a:-175.17,b:-172.696,side,level,bottom,top,entryNorth:true};
        data.push(extra);
        windows.push({...win,coords:[ll(side,extra.b),ll(side,extra.a)],bottom,top,
          recess:.133,sill:.039,threeSash:extra});
      }
    }
  }
  // SSC 1-2 and 1-3 each show a glazed return next to one steel post.
  // The bays end at the first existing windows, behind the braces.
  const sample=windows.find(k=>k.threeSash?.side===east&&!k.threeSash.level);
  if(sample)for(const [a,b] of [[-185.795,-183.076],[-174.38,-171.394]]){
    const threeSash={a,b,level:0,bottom:1.047,top:3.004,side:east,entrySide:true};
    data.push(threeSash);
    windows.push({...sample,coords:[ll(east,a),ll(east,b)],bottom:threeSash.bottom,threeSash});
  }
  return {data,windows};
}

// One walking surface per visual surface. The old stair ran into the
// long approach lane and could be entered sideways half way up.
function entries(at,changes,add,ll,bounds){
  const set=(id,change)=>changes.set(at(id),{...at(id),...change});
  const {lip,foot,start:low,end:high,axis,width,base,top,left,right}=threeLanding;
  const line=(x,a,b)=>[ll(x,a),ll(x,b)];
  const outer=axis+width/2,inner=axis-width/2,stepY=(left+right)*.5;
  // These ramps and landings have solid meshes. Keep their walk surfaces
  // in the DEM, without raising the visible ground beneath them as well.
  set("porch1",{courtDeck:true,side:.053,coords:bounds(threeDoor.x-.264,lip,left,high)});
  set("porch1-steps",{coords:[ll(foot,stepY),ll(lip,stepY)],width:right-left,walls:false,
    fixedHeights:[top-.3,top],threeTreads:true});
  set("porch1-ramp",{name:"南3号館の玄関 1 のスロープ（東面、北から）",
    courtRamp:true,coords:line(axis,low,high),width,walls:false,fixedHeights:[base,top]});
  set("porch1-rail",{coords:[ll(outer,low),ll(outer,high),ll(outer,right+.023)],threeGuard:true});
  const guard=(id,coords)=>add(id,{type:"wall",kind:"rail",coords,
    name:"南3号館の玄関1の手すり",height:.876,thickness:.046,rim:true,threeGuard:true});
  guard("ramp-inner",line(inner,low,high));
  guard("guard-n",[ll(outer,right+.022),ll(lip,right+.022)]);
  guard("fence-e",[ll(72.38,left-.023),ll(74.287,left-.023),ll(74.287,-185.981),
    ll(73.613,-186.032),ll(73.613,-189.381),ll(72.353,-189.381)]);
  add("service-e",{type:"building",name:"南3号館東側の室外機",threeFoot:true,
    coords:bounds(eastMachine.x,eastMachine.x+eastMachine.d,eastMachine.y-eastMachine.w/2,eastMachine.y+eastMachine.w/2),
    height:.761,groundRef:at("main").groundRef});
  add("sign",{type:"building",name:"南3号館の案内柱",threeFoot:true,
    coords:bounds(72.456,72.773,-175.891,-175.543),height:1.51,groundRef:at("main").groundRef});
  set("canopy",{coords:bounds(71.393,73.653,-182.736,-174.592),base:3.818,height:4.092,threeCanopy:true});
  // The second entrance is a manual door on the west side. Its ramp
  // shares the entrance floor but starts lower than the east lane.
  const R=westRamp;
  set("porch2",{courtDeck:true,side:.049,coords:bounds(R.edge,west+.345,R.high-.003,R.end)});
  set("porch2-ramp",{courtRamp:true,coords:line((R.inner+R.outer)*.5,R.foot,R.high),width:R.inner-R.outer,
    walls:false,fixedHeights:[R.base,R.top]});
  set("porch2-rail-w",{coords:[ll(R.rail,R.foot),ll(R.rail,R.high),ll(R.rail,R.end),
    ll(53.514,R.end+.09)],threeGuard:true,height:R.railH});
  changes.set(at("porch2-rail-e"),null);
}


function eastLane(added,add,local,plate,main,ll,groups,changes){
  const {left,right,start,base,foot,axis,width}=threeLanding;
  // A ceiling for the rendered terrain under the tiled face. With
  // no groundBlend this plate never replaces the slope in groundAt.
  const substrate=plate({type:"surface",kind:"slab",name:"南3号館スロープ下の下地",
    terrainOnly:true},[[threeLanding.end-.105,31.532,31.612],[start+.107,31.512,31.531]],72.004,74.492);
  add("ramp-bed",{...substrate,groundBlend:undefined});
  // A narrow shaft with railings at the south end of the landing.
  // Do not turn its floor or the inferred lower steps into a route.
  const recess=[[72.262,left-.148],[74.147,left-.148],[74.147,-185.894],
    [73.512,-185.894],[73.512,-189.227],[72.262,-189.227]];
  add("well",{type:"dig",coords:recess.map(a=>ll(...a)),depth:-2.393,
    groundRef:main.groundRef,band:false,burnMargin:.082});
  // The long, continuous grade from South 4 is generated only when
  // its source survey matches. Split this generated strip at the toe.
  // A grade overlapping the ramp takes precedence over the walk plane.
  const i=added.findIndex(v=>v.id==="s4-7e-west-lane");
  if(i<0)return;
  const lane=added[i],l=lane.coords.length;
  const far=local(lane.coords[l-1])[0];
  const rows=[[start,base,base+.011]];
  for(let k=0;k<l/2;k++){
    const [,y]=local(lane.coords[k]);
    if(y>start+.001)rows.push([y,lane.grade[k],lane.grade[l-k-1]]);
  }
  added[i]={...plate(lane,rows,73.044,far,lane.storePaving,lane.storeContact),groundBlend:.055};
  const road=(key,x0,x1,p)=>{
    const f={name:"南3号館玄関の前の通路",type:"surface",kind:"road",paving:"campusAsphalt"};
    add(key,{...plate(f,p,x0,x1,undefined,8),groundBlend:.043});
  };
  const curb=axis+width/2+.065;
  road("ramp-side",curb,far,[[right,31.786,31.662],[-175.17,31.768,31.677],
    [-173.812,31.755,31.663],[-171.314,31.682,31.65],[start,base+.005,base+.011]]);
  // The host and all ten floors share a datum on this strip at
  // (75.4974, -179.295). Keep 31.75 there and across both step toes.
  road("step-side",foot+.004,far,[[left,31.749,31.72],[-180.112,31.75,31.75],
    [-178.257,31.75,31.75],[right,31.747,31.662]]);
  road("well-side",74.356,far,[[-192.884,31.694,31.691],[-190.381,31.66,31.65],[-187.937,31.692,31.643],
    [-184.917,31.73,31.687],[left,31.759,31.72]]);
  // The scanner also picks up the shallow transverse dip where the
  // road crosses the passage under the South 2 stair. Stop at the
  // first existing survey section, leaving all upstream sections intact.
  const service=groups.get("s2-north-service-paving");
  const seen=changes.get(service);
  if(!seen||seen.storeContact!==1.5||seen.coords.length!==12)return;
  const C=seen.coords,Z=seen.grade,from=local(C[7]),to=local(C[4]);
  const keep=a=>[...a.slice(0,5),...a.slice(7)];
  changes.set(service,{...seen,coords:keep(C),grade:keep(Z)});
  const so=from[1],no=to[1];
  const southZ=base+.011+(31.65-base-.011)*(so-start)/(-171.314-start);
  const section=[[so,southZ,31.651],[start,base+.011,31.624],[-168.235,31.6104,31.584],
    [-167.46,31.589,31.589],[-166,31.79,31.797],[no,31.987,31.964]];
  const mid=76.792;
  road("service-saddle",far,mid,section);
  const along=(u,v,t)=>u+(v-u)*(t-so)/(no-so);
  const points=section.map(([t,,h])=>[t,h,along(Z[7],Z[4],t)]);
  const joint=plate({name:"南2号館北西の舗装のすり付け",type:"surface",
    kind:"road",paving:"campusAsphalt"},points,mid,from[0],undefined,8);
  for(let k=0;k<points.length;k++){
    const t=points[k][0];
    joint.coords[points.length*2-1-k]=ll(along(from[0],to[0],t),t);
  }
  add("service-joint",{...joint,groundBlend:.046});
  road("back-lane",far,77.17,[[-192.884,31.691,31.7],[-190.381,31.65,31.664],
    [-187.937,31.643,31.682],[-184.917,31.687,31.703],[left,31.72,31.73],
    [-180.112,31.75,31.714],[-178.257,31.75,31.682],[right,31.662,31.664],
    [-175.17,31.677,31.662],[-173.812,31.663,31.656],[-171.314,31.65,31.662],
    [so,southZ,31.672]]);
  road("drain-end",72.307,73.044,[[start,31.626,base],[-167.46,31.596,31.579],
    [-166,31.764,31.787],[no,31.927,31.925]]);
  // At the corner, the workshop floor behind the wall is 1.1 m
  // below the street. Its generic 1.2 m-wide retaining cap protruded
  // through both approaches. Mark both sides of the sill as surveyed,
  // without adding a walk plate in the workshop or moving its floor.
  const lower=groups.get("s2-walk");
  if(changes.get(groups.get("s2-main"))?.rearService&&lower?.elev===30.55){
    const liner=(key,x0,x1,a,b)=>{
      const p=plate({type:"surface",kind:"road",name:"南2号館西隅の床下",terrainOnly:true},
        [[a,30.55,30.55],[b,30.55,30.55]],x0,x1);
      add(key,{...p,groundBlend:0});
    };
    liner("inside-w",77.146,77.763,-192.884,-170.174);
    liner("inside-n",77.476,94.494,-170.872,-170.168);
  }
}

// The north four wheels are distinct in IMG_0728 at 100.397,
// 100.613, 100.730, 100.813 and 100.980. In particular the white
// rim belongs behind the derailleur, in front of the black basket.
// Depth, centres of hidden wheels and frame colours are estimates.
// The two groups farther south are inferred from 09LD4666-lp and
// s3ent1-1. Their occupancy is not a count from the walkthrough.
export const alleyBikes=[
  [72.549,-153.172,Math.PI+.224,"southTouring","#d8e8e6",1.672,.966],
  [72.603,-153.971,Math.PI+.139,"southCream","#262730",1.786,1.084],
  [72.554,-154.487,.161,"southCity","#373740",1.694,1.014],
  [72.635,-154.986,.065,"southCross","#343643",1.768,1.016],
  [72.535,-158.685,.034,"southCross","#354651",1.728,1.035],
  [72.574,-159.372,Math.PI-.048,"southDarkHood","#292d36",1.715,1.375],
  [72.603,-160.097,.103,"southCity","#ebeee8",1.732,1.04],
  [72.621,-161.614,.074,"southCity","#403a38",1.754,1.045],
  [72.622,-162.211,Math.PI+.053,"southCity","#72777e",1.693,1.024],
  [72.616,-162.958,.111,"southCross","#252631",1.762,1.037],
  [72.589,-163.662,-.057,"southMini","#edefdf",1.54,.947],
  [72.58,-164.405,Math.PI+.093,"southCross","#2e4a50",1.754,1.042]
];

function eastParking(groups,added,add,ll,plate,rect){
  if(!added.some(f=>f.id==="s4-7e-west-lane")||groups.has("s3-entry-parking"))return;
  // The raised strip ends before the dip south of the last hoop.
  // This is a kerb, so do not interpolate it across the walking lane.
  const rows=[
    [-165.142,32.033,32.023],[-163.851,32.073,32.061],[-159.18,32.096,32.085],
    [-156.819,32.112,32.102],[-154.884,32.129,32.121],[-153.884,32.13,32.125],
    [-153.326,32.101,32.094],[-152.947,32.1,32.094]
  ];
  const surface=plate({type:"surface",name:"南3号館北東の駐輪部分",kind:"slab",
    paving:"apronConcrete",pavingBearing:97.7},rows,71.507,73.528,
    {light:"#a6a19e",dark:"#47474d"},9);
  add("parking",{...surface,groundBlend:.025});
  for(const [i,[x,y,a,streetFixture,cycleColor,length,height]] of alleyBikes.entries()){
    add("cycle-"+i,{type:"building",name:"南3号館北東の自転車",streetFixture,cycleColor,
      height,groundRef:ll(x,y),coords:rect(x,y,length,.448,a)});
  }
}

export function southThree(groups,changes,added,key,ll,bounds,st,plate,rect){
  const at=id=>groups.get("s3-"+id),main=at("main");
  if(!main||Object.entries(stamp).some(([id,k])=>!at(id)||key(at(id))!==k))return;
  const floors=floorStamp.map((k,i)=>at((i+1)+"f"));
  if(floors.some((f,i)=>!f||key(f)!==floorStamp[i]))return;
  const local=v=>st(toXY(v));
  const coords=main.coords.map(point=>{
    const [x,y]=local(point);
    const u=x<54?west:x>72?east:x;
    const v=y< -206?-207.188:y< -204?south:y> -151?-150.188:north;
    return ll(u,v);
  });
  const {data,windows}=rows([main,...floors],local,ll);
  changes.set(main,{...(changes.get(main)||main),coords,windows,members:[],threeFacade:true});
  floors.forEach((f,i)=>changes.set(f,floorPlan(f,i,data,local,ll,bounds)));
  const add=(suffix,part)=>{
    const id="s3-entry-"+suffix;
    if(!groups.has(id))added.push({...part,id});
  };
  entries(at,changes,add,ll,bounds);
  eastLane(added,add,local,plate,main,ll,groups,changes);
  eastParking(groups,added,add,ll,plate,rect);
  // Rows of stretcher bond end at the narrow concrete margin. The
  // crossing at the foot of the plate is kept level on both sides.
  const coursing=[
    [-190.535,31.533,31.478,31.613],[-186.059,31.552,31.501,31.619],
    [-183.8,31.54,31.512,31.623],[-181.7,31.562,31.538,31.628],
    [-180.117,31.552,31.547,31.635],[-177.514,31.58,31.56,31.636],
    [-175.066,31.581,31.566,31.648],[-172.484,31.59,31.568,31.643],
    [-168.674,31.621,31.587,31.611],[-165.193,31.659,31.598,31.634],
    [-160.48,31.684,31.606,31.636],[-155.186,31.694,31.625,31.639]
  ];
  const strip=(key,x0,x1,rows,paving="apronConcrete")=>{
    const part=plate({type:"surface",kind:paving==="walkBond"?"redbrick":"slab",
      name:paving==="walkBond"?"南3号館西のれんが敷き":"南3号館西のコンクリート縁",
      paving,pavingBearing:97.7},rows,x0,x1,
      key==="brick"?{light:"#b19f9a",dark:"#44444c"}:{light:"#a39f93",dark:"#36383a"},8);
    add("pave-"+key,{...part,groundBlend:key==="brick" ? .29 : .048});
  };
  // A grade is also a walking surface. Stop at the foot of the
  // steel plate and never mask its incline or its top landing.
  const brick=coursing.map(([t,h,l])=>[t,h,l]);
  // Blend into the higher courtyard only at the north end. A wide
  // shoulder along the entire road would flatten the west landing.
  const blend=plate({type:"surface",kind:"road",terrainOnly:true,
    name:"中庭との舗装のすり付け"},brick.slice(-2),50.006,53.155);
  add("pave-blend",{...blend,groundBlend:1.483});
  strip("brick",50.006,53.155,brick,"walkBond");
  const ledge=coursing.map(([y,,z,v])=>[y,z,v]);
  const toe=ledge.slice(0,5);
  const base=toe.map(([y,,z])=>[y,z-.014,z]);
  const curb=toe.map(([y,z,v])=>[y,z,v-.014]);
  base[4]=[-180.137,31.621,31.632];
  curb[4]=[-180.137,31.547,31.621];
  strip("toe",53.411,54.51,base);
  strip("edge",53.155,53.411,[...curb,[-177.554,31.561,31.619]]);
  strip("north",53.155,54.51,[[-175.41,31.566,31.645],...ledge.slice(6)]);
  // Low plinths and shuttered corners carry the collision volumes of
  // the projecting steel. No diagonal bars across the entrance itself.
  const block=(id,x0,x1,a,b,height)=>add(id,{type:"building",coords:bounds(x0,x1,a,b),
    name:"南3号館の補強部",height,material:"stone",threeFoot:true,groundRef:main.groundRef});
  const {x,y,w,d,z,h}=westCondenser;
  add("service-w",{type:"building",coords:bounds(x-d,x,y-w/2,y+w/2),
    name:"南3号館西側の室外機",height:z+h,threeFoot:true,groundRef:main.groundRef});
  block("left",east-.054,72.387,threeFrames[0]-.179,threeFrames[2]+.19,.56);
  block("right",east-.054,72.387,threeFrames[3]-.19,threeFrames[4]+.179,.56);
  for(const [i,y] of [[0,south+.18],[1,north-.18]]){
    block("return-e"+i,east-.053,72.612,y-.18,y+.18,33.85);
    block("return-w"+i,53.514,west+.053,y-.18,y+.18,33.85);
  }
}
