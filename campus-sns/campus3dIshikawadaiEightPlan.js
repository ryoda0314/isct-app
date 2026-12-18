// Ishikawadai 8 shares the survey grid with 5. +s is towards the
// retaining wall, +t is out into the street. See ishikawadai-8.md.
import { toXY, toLngLat } from "./campusCoordinates.js";
import { fiveXY as grid } from "./campus3dIshikawadaiFivePlan.js";

export const elsiXY=grid;
const coords=path=>path.map(q=>toLngLat(grid(...q)));
const rect=(l,r,b,t)=>coords([[l,b],[l,t],[r,t],[r,b]]);
function near(ll,x,y){
  if(!ll)return false;
  const p=toXY(ll),q=grid(x,y);
  return Math.hypot(p[0]-q[0],p[1]-q[1])<.019;
}
const edge=(f,x,y,X,Y)=>f.coords?.length===2 && near(f.coords[0],x,y) && near(f.coords[1],X,Y);

// The seam between the centre leaves is a mullion, not a wall pier.
// The only full-height glazed strip projects past the north face.
export const northBays=[[23.386,27.398],[37.539,41.565],[44.458,48.499],[51.236,55.423]];
export const eightPortal=[30.579,31.717,32.793,34.755,35.898];
export const eightHead=2.614;
export const eightPost=[29.214,.241,.444];
export const eightSign=[36.405,37.281,.983,1.244];
export const eightDownlights=[31.27,33.015,34.748];
// Three catches per tier and five pairs of tiers, IMG_1391 57.99,
// 58.42 and 61.57. Offsets, clearances and width are approximate.
export const eightLockers={left:28.807,right:29.574,front:-9.041,back:-8.673,
  base:.195,top:1.553,columns:3,tiers:10};
export const liftNotice={s:32.118,t:-8.275,r:.147,top:1.357};
export const eightLamp=[53.74,6.77,6.076];
export const eightHoodX=[37.976,41.114,44.841,48.149,51.644,55.063];
export const paneLevels=n=>[1.118+4.028*n,n?6.964+4*(n-1):2.825];

function northWindows(f){
  const windows=f.windows.filter(w=>!w.coords.every(ll=>{
    const [x,y]=toXY(ll),d=x-88.79,t=y+425.6;
    const local=d*.113203+t*.993572;
    return Math.abs(local-.45)<.026 || Math.abs(local+4)<.026;
  }));
  const opening=(s,u,t,bottom,top)=>windows.push({kind:"opening",coords:coords([[s,t],[u,t]]),bottom,top});
  for(let n=0;n<4;n++)for(const [a,b] of northBays)opening(a,b,.45,...paneLevels(n));
  opening(28.51,36,.45,4.235,16.326);
  opening(eightPortal[0],eightPortal[4],-4,.30,3.596);
  return windows;
}

// The same four cut-outs must continue through the inner lining. Slip
// the frames and glazing into the exterior draw, including when the
// rooms are streamed separately. Retain the other wall bays as authored.
function lining(f,k){
  return f.walls.map((w,i)=>{
    // End partitions inside the tiled return. Rounded survey coordinates
    // otherwise leave a white vertical seam on the outside of the wall.
    if(k>0 && w.kind==="wall" && !w.doors && !w.wins && !w.t && w.coords.length===2){
      for(const s of [9.5,15,22.7,28.6,36.6,43,50]){
        const j=w.coords.findIndex(p=>near(p,s,.45));
        if(j===-1)continue;
        return {...w,coords:w.coords.map((q,i)=>i===j?toLngLat(grid(s,.292)):q)};
      }
    }
    if(w.kind!=="ext")return w;
    const a=w.coords[0],b=w.coords[1];
    if(f.courtEntry && i===f.entryWall){
      const [x,,l,r,y]=eightPortal;
      return {...w,shellGlazing:true,doors:[[37-r,37-l]],doorHeight:eightHead-.3,
        wins:[[37-y,37-r,0,3.296],[37-l,37-x,0,3.296]],transomTop:3.296};
    }
    if(edge(w,36,.45,28.5,.45))return {...w,shellGlazing:true};
    const right=near(a,57.2,.45);
    const left=near(a,28.5,.45)||near(a,27.6,.45);
    if(!left && !right)return w;
    const x=right?57.2:near(a,28.5,.45)?28.5:27.6;
    const [lo,hi]=paneLevels(k).map(z=>z-f.z);
    const wins=(right?northBays.slice(1):northBays.slice(0,1)).map(([u,v])=>[x-v,x-u,lo,hi]);
    if(left && near(b,9.5,.45))wins.push(...w.wins.filter(win=>win[0]>5.71));
    return {...w,wins,shellGlazing:right||!near(b,9.5,.45)};
  });
}

// In both directions the corridor is on the display-case side. The
// map originally put it between the stairs and the information board.
// Move the short partition and all of its fittings as a unit.
export const furnitureOffset={board:-1.751,station:-.114,stands:-2.629,easel:-.414,cart:.864};
function vestibule(f){
  const w=f.walls,it=f.items;
  if(it[0]?.kind!=="lift" || it[0].hall || it[0].panel || !near(it[0].coords[0],31.8,-6.6) || !near(it[0].coords[1],31.8,-8.6) ||
    !edge(w[5],36.5,-4,36.5,-17.6) || w[5].doors?.[0]?.[0]!==5.2 ||
    !edge(w[6],31.8,-8.6,31.8,-15) || w[6].doors?.[0]?.[1]!==1.8 ||
    !edge(w[11],33.6,-10.6,36.6,-10.6) || w[11].doors?.length ||
    !edge(w[12],33.6,-10.6,33.6,-13.4) || w[12].doors?.[0]?.[0]!==.9 ||
    !edge(w[13],33.6,-13.4,36.6,-13.4) || w[13].doors?.length ||
    !edge(w[14],28.6,-15,36.6,-15) || w[14].doors?.[0]?.[0]!==5.1 ||
    it[12]?.kind!=="toilet" || !near(it[12].coords[0],35.85,-13.2) ||
    it[13]?.kind!=="white" || !near(it[13].coords[0],33.8,-13.25) ||
    it[7]?.color!=="#7a2140" || !near(it[7].coords[0],34.05,-10.43) ||
    !near(it[8]?.coords[0],34.2,-10.41) || !near(it[9]?.coords[0],33.7,-10.15) ||
    f.ceiling?.z!==3.55)return {};
  const walls=lining(f,0);
  for(const i of [5,6,11,12,13])walls[i]={...walls[i],col:"#ac9884",col2:"#62564c"};
  walls[11].coords=coords([[31.8,-10.6],[34.67,-10.6]]);
  walls[12].coords=coords([[34.67,-10.6],[34.67,-13.4]]);
  walls[13].coords=coords([[31.8,-13.4],[34.67,-13.4]]);
  // In the reverse shot (59.82 s) a wall closes the sightline.
  // Keep an unobstructed side approach to 108 beyond the recess.
  walls[14]={...walls[14],doors:[[4.26,5.32]]};
  const items=lobbyItems(f.items);
  // 57.99 and 61.90 s. The stair jamb projects into the corridor.
  // Mount the live call button on the finished side of the return.
  items[0]={...it[0],archedDoors:true,hall:.032};
  // The small floor sign is tucked in the corner, in front of the
  // return. It is separate from the two older retractable belt posts.
  const {s,t,r,top}=liftNotice;
  items.push({kind:"white",coords:rect(s-r,s+r,t-r,t+r),z0:0,z1:top,eightFitting:"notice"});
  walls.push({kind:"wall",coords:coords([[31.8,-8.617],[32.385,-8.617]]),
    t:.269,col:"#a69482"});
  if(items[10]?.kind==="white" && near(items[10].coords[0],28.75,-8.7) &&
      edge(w[9],28.6,-8.6,29.8,-8.6)){
    const {left,right,front,back,base,top}=eightLockers;
    items[10]={...items[10],coords:rect(left,right,front,back),z0:base,z1:top,eightFitting:"lockers"};
  }
  items[12]={...it[12],coords:rect(31.976,32.615,-13.199,-12.55)};
  items[13]={...it[13],coords:rect(33.876,34.432,-13.246,-12.802)};
  return {eightVestibule:true,walls,items};
}

function lobbyItems(items){
  const out=items.slice();
  // 1391: 0.21, 2.92, 64.11, 66.90–68.33 s. The second cabinet is
  // reflected in the door. Keep a single functional vending machine.
  if(items[2]?.kind==="drinks" && items[3]?.kind==="drinks" &&
    near(items[2].coords[0],35.72,-5.05) && near(items[3].coords[0],35.72,-5.90)){
    out[2]={...items[2],coords:rect(35.521,36.33,-5.369,-4.124),eightFitting:"machine"};
    // Wheeled instruction board visible just beyond the machine.
    out[3]={kind:"white",coords:rect(34.591+furnitureOffset.easel,35.209+furnitureOffset.easel,-6.507,-6.013),z0:0,z1:1.367,eightFitting:"easel"};
  }
  if(items[4]?.color==="#2b3a8a" && near(items[4].coords[0],35.85,-6))
    out[4]={...items[4],coords:rect(35.838,36.346,-5.931,-5.473),eightFitting:"bin"};
  if(items[5]?.z1===.75 && items[6]?.z1===.98 && near(items[5].coords[0],35.95,-6.59)){
    out[5]={...items[5],coords:rect(35.697,36.371,-8.964,-6.531),eightFitting:"case"};
    out[6]={...items[6],coords:out[5].coords,z1:1.126,eightFitting:"cover"};
  }
  const {board,station,stands}=furnitureOffset;
  out[7]={...items[7],coords:rect(33.849+board,35.851+board,-10.495,-10.363),z0:.83,z1:2.269,eightFitting:"board"};
  out[8]={...items[8],coords:rect(33.924+station,34.555+station,-10.341,-9.976),z0:0,z1:.869,eightFitting:"station"};
  out[9]={...items[9],coords:rect(34.705+stands,35.789+stands,-10.301,-9.97),z0:0,z1:1.104,eightFitting:"stands"};
  // Low cart on the west side, clear of the sliding pair.
  if(items[11]?.kind==="white" && near(items[11].coords[0],29.3,-4.2))
    out[11]={...items[11],coords:rect(30.692+furnitureOffset.cart,31.366+furnitureOffset.cart,-4.711,-4.244),z1:.689,eightFitting:"cart"};
  return out;
}

const steps=[
  ["i8-porch",.30,29,-4,37,1.25],["i8-porch-step",.15,29,1.25,37,1.6],
  ["i8-ramp-top",.30,27.6,-4,29,-2.4],["i8-ramp-wall",.65,28.85,-1.6,29,1.25],
  ["i8-sign",1.75,42.6,1,43.4,1.14]
];
export function eightApproach(list){
  const byId=new Map(list.map(f=>[f.id,f]));
  const shell=byId.get("i8-main"),base=byId.get("i8-int-1f"),east=byId.get("i8-int-1f-e");
  const ramp=byId.get("i8-ramp"),post=byId.get("i8-arch");
  if(!shell || shell.elsi || shell.courtEntry!=="i8Entry" || !base?.courtEntry ||
      !east || !ramp || !post || shell.height!==17.3 || shell.material!=="stone" ||
      shell.windows?.length!==103 || shell.members?.length!==28 || shell.coords.length!==4 ||
      !near(shell.coords[2],57.2,.45) || !near(shell.coords[3],22.7,.45) ||
      shell.carves?.length!==1 || shell.carves[0].top!==3.9 || shell.carves[0].bottom!==.3 ||
      !near(shell.carves[0].coords[0],27.6,-4) || !near(shell.carves[0].coords[2],37,.95) ||
      !edge(shell.windows[0],23.4,.45,25.3,.45) ||
      base.walls?.length!==17 || base.z!==.3 || base.items?.length!==26 ||
      !edge(east.walls[0],57.2,.45,37,.45) || east.walls[0].wins?.length!==6 ||
      post.height!==4.6 || post.coords.length!==16 || !near(post.coords[0],29.62,.2) ||
      post.panels?.length!==1 || post.panels[0].zs?.[6]!==3.6 ||
      !edge(ramp,28.3,1.6,28.3,-2.4) || ramp.width!==1.3 || ramp.z?.[1]!==.3 ||
      steps.some(([id,h,x,y,u,v])=>{
        const f=byId.get(id);
        return !f || f.height!==h || f.base || f.coords.length!==4 ||
          !near(f.coords[0],x,y) || !near(f.coords[2],u,v);
      }))return list;
  const floors=[2,3,4].map(k=>byId.get("i8-int-"+k+"f"));
  if(floors.some((f,i)=>f && (f.z!==4.3+4*i ||
      !f.walls.some(w=>w.kind==="ext" && edge(w,57.2,.45,36,.45) && w.wins?.length===6))))return list;
  const changes=new Map();
  const change=(f,p)=>changes.set(f,{...f,elsi:true,...p});
  change(shell,{joints:null,windows:northWindows(shell),members:shell.members.slice(20),
    carves:[{...shell.carves[0],bottom:0}]});
  // The window facing the north return of I9 has four lights with
  // opening ends (i9ent3). Keep the author-supplied lining and shell
  // together if either has been edited.
  const south=east.walls.find(w=>w.kind==="ext" && edge(w,36.6,-17.6,57.2,-17.6));
  const bay=shell.windows.find(w=>w.panes===3 && edge(w,38.2,-17.6,41,-17.6) &&
    w.bottom===1.3 && w.top===2.6 && w.kind==="glass");
  const four=bay && south?.wins?.[0]?.join()==="1.6,4.4,1,2.3";
  if(four){
    const f=changes.get(shell);
    f.southLight=true;
    f.windows=f.windows.map(w=>w!==bay?w:{...w,coords:coords([[37.456,-17.6],[41.091,-17.6]]),
      kind:"opening",panes:4,bottom:1.173,top:2.678});
  }
  const steel=byId.get("i8-estair");
  // The original enclosing box blocked all four doors, even though the
  // floor data already included the jambs on the inside.
  if(steel?.frame && steel.height===13.4 && steel.levels?.join()==="4.3,8.3,12.3" &&
     !steel.base && steel.coords.length===4 && near(steel.coords[0],57.2,-17) &&
     near(steel.coords[1],59,-17) && near(steel.coords[2],59,-1) && near(steel.coords[3],57.2,-1)){
    const doors=[east,...floors].map((room,j)=>{
      if(!room?.walls.some(w=>w.kind==="ext" && edge(w,57.2,-17.6,57.2,.45) &&
        w.doors?.length===1 && w.doors[0].join()===(j?"7.2,9":"6.4,8.2")))return null;
      return shell.windows.find(w=>w.kind===(j?"door":"glass") && !w.pull &&
        edge(w,57.2,j?-10.4:-11.2,57.2,j?-8.6:-9.4) && w.bottom===.3+4*j &&
        w.top===(j?2.4+4*j:2.6));
    });
    if(doors.every(Boolean)){
      const f=changes.get(shell);
      f.windows=f.windows.map(w=>doors.includes(w)?{...w,kind:"opening",top:w.bottom+2.2}:w);
      change(steel,{eastFlight:true,coords:rect(57.2,59.987,-16.96,.028)});
    }
  }
  change(base,{walls:lining(base,0),...vestibule(base)});
  change(east,{walls:lining(east,0).map(w=>four&&w===south?
    {...w,wins:[[.856,4.491,.873,2.378],...w.wins.slice(1)]}:w)});
  for(const [i,f] of floors.entries())if(f)change(f,{walls:lining(f,i+1)});
  const [x,y,r]=eightPost;
  change(post,{height:4.052,panels:null,coords:coords(Array.from({length:28},(_,i)=>
    [x+r*Math.cos(i*Math.PI/14),y+r*Math.sin(i*Math.PI/14)]))});
  change(ramp,{fixedHeights:[27.70,28.00],walls:false,courtRamp:true});
  for(const [id] of steps)change(byId.get(id),{});
  change(byId.get("i8-sign"),{coords:rect(...eightSign),height:1.592});
  change(byId.get("i8-ramp-wall"),{coords:rect(28.825,28.995,-1.825,1.296),height:.612,members:null});
  for(const id of ["i8-nw","i8-w","i8-m"]){
    const f=byId.get(id);
    if(f?.material==="stone" && f.joints?.[0]===4 && f.joints?.[1]===5 && f.coords.length===4)
      change(f,{joints:null});
  }
  const road=byId.get("rd-i-g2");
  const lane=[];
  for(const [i,s] of eightDownlights.entries()){
    lane.push({id:"i8-porch-light-"+(i+1),type:"building",elsi:true,name:"石川台8号館 軒下灯",
      groundRef:shell.groundRef,coords:rect(s-.09,s+.09,-1.001,-.821),height:3.724,base:3.706});
  }
  if(road?.kind==="green" && road.coords.length===6 &&
     near(road.coords[2],61.17,12.60) && near(road.coords[5],55.22,11.93)){
    // The grass on the embankment used to project through the east end
    // of the lane. Retain the original boundary away from the building.
    const [a,b,c,d,e,q]=road.coords;
    change(road,{coords:[a,b,c,d,e,...coords([[62.29,-18.6],[62.274,-5.78],[61.962,-.81],
      [61.33,10.09],[58.74,11.9]]),q]});
    const section=[[-21.5,57.08,62.465,27.686,27.737],[-16.4,57.08,62.361,27.669,27.668],
      [-9.1,57.08,62.272,27.697,27.635],[-4.8,57.08,62.245,27.643,27.595],
      [-1.1,57.08,62.102,27.656,27.616],[.39,56.9,62.066,27.7,27.658],
      [1.4,50.9,62.066,27.7,27.682],[10.857,50.9,61.595,27.7,27.854]];
    const grade=[...section.map(([t,s,,z])=>[s,t,z]),...section.map(([t,,s,,z])=>[s,t,z]).reverse()];
    lane.push({id:"i8-end-grade",type:"surface",name:"石川台8号館 東側通路",kind:"slab",paving:"campusAsphalt",
      groundBlend:1.23,sections:true,coords:coords(grade),grade:grade.map(v=>v[2])});
    // Continue the same asphalt finish across the end of i1-g-s.
    // Otherwise a transverse strip cuts through the light on the road.
    const approach=byId.get("i1-g-s");
    if(approach?.elev===27.7 && near(approach.coords?.[1],52.71,.30) &&
       near(approach.coords?.[2],52.73,11.1)){
      const road=[[19.7,1.4],[19.7,8.534],[29.881,8.534],[29.881,6.229],
        [36.17,6.229],[36.17,10.857],[50.9,10.857],[50.9,1.4]];
      lane.push({id:"i8-north-lane",type:"surface",name:"石川台8号館と4号館の間",
        kind:"slab",paving:"campusAsphalt",coords:coords(road),grade:road.map(()=>27.704)});
    }
    for(const [id,s,t,h,w] of [[1,65.023,6.767,11.288,7.726],[2,64.992,1.511,8.763,7.399]]){
      lane.push({id:"i8-east-tree-"+id,type:"tree",kind:"broad",name:"石川台8号館 東の擁壁上",
        coords:coords([[s,t]]),height:h,crown:w,trunkDiameter:id===1?.359:.306,forkHeight:3.826});
    }
    changes.get(shell).eastBank=true;
    const [s,t,h]=eightLamp;
    lane.push({id:"i8-street-lamp",type:"building",elsi:true,name:"石川台8号館 北東の街灯",
      groundRef:shell.groundRef,coords:coords(Array.from({length:12},(_,i)=>
        [s+.115*Math.cos(i*Math.PI/6),t+.115*Math.sin(i*Math.PI/6)])),height:h});
  }
  return list.map(f=>changes.get(f)||f).concat(lane.filter(f=>!byId.has(f.id)));
}
