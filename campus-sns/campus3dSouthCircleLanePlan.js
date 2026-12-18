// Service lane between Circle 1 and South 4. Points in metres on the
// store grid. Reuse the same intervals in the shell, section, pedestrian
// geometry and the casing around each of the two pairs of doors.
export const lanePairs=[75.91,79.835];
export const laneWall=-130.822;
export const laneReturn=[83.861,1.802,.967,2.414];
export const laneGround=[[71.33,.47,1.034,2.332],
  ...lanePairs.map(x=>[x,1.86,0,1.975])];
export const laneBays=z=>[
  [z===12?71.388:72.508,.47,1.36,2.673],
  [75.946,1.644,1.127,2.639],
  // Only the sill of the easternmost bay is clear in the point cloud.
  [79.781,1.796,1.127,2.639]
];
function apertures(ll,bays,z=0){
  return bays.map(([x,w,b,t])=>({kind:"opening",
    coords:[ll(x-w/2,-130.8),ll(x+w/2,-130.8)],
    bottom:z+b+.09,top:z+t+.09,recess:.139}));
}
function reveal(w,bays){
  const wins=[],doors=[];
  for(const [s,width,b,t] of bays){
    const x=81.499-s,ends=[x-width/2,x+width/2];
    if(b)wins.push([...ends,b,t]);
    else doors.push(ends);
  }
  return {...w,wins,doors,coopScreen:true};
}

function upperLane(get,changes,ll,key){
  const top=get("up"),up=changes.get(top);
  if(!up?.circleUpper)return;
  const windows=up.windows.slice();
  // upperPlan has already removed the east coping (original panel 1).
  for(const [i,id] of ["2f","3f","4f"].entries()){
    const f=get(id),floor=changes.get(f);
    const z=(i+1)*4,bays=laneBays(z);
    windows.splice(i*15+8,3,...apertures(ll,bays,z));
    const walls=floor.walls.map((w,j)=>j===3?reveal(w,bays):w);
    changes.set(f,{...floor,walls});
  }
  const wing=get("up-w");
  changes.set(top,{...up,windows,laneUpper:true,
    laneWing:!!wing&&key(wing)===3461251486&&!changes.has(wing),
    panels:up.panels.filter((p,j)=>j!==2)});
}

function alleyPaving(get,changes,added,key,plate){
  const ground=get("ground-s");
  if(!ground||changes.has(ground)||key(ground)!==2011275618||
    get("ground-mid")||get("ground-lift")||get("ground-lane"))return;
  // 09LD4666. A shallow low point near the asphalt seam. Ease into
  // the existing 32.248 floor at the doors, preserving the west ramp,
  // South 4 arcade and the level approach to the lift on the east.
  const rows=[
    [-137.503,32.106,32.012,32.049,32.04],
    [-136.184,32.097,32.002,32.029,32.048],
    [-135.54,32.092,32.011,32.028,32.065],
    [-134.891,32.089,32.008,32.043,32.111],
    [-134.601,32.087,32.015,32.048,32.179],
    [-134.384,32.088,32.022,32.052,32.215],
    [-133.889,32.09,32.029,32.064,32.243],
    [-132.903,32.096,32.064,32.073,32.247],
    [-132.449,32.099,32.079,32.092,32.246],
    [-131.421,32.105,32.108,32.192,32.244],
    [-130.797,32.109,32.137,32.248,32.243]
  ];
  const edges=[67.698,71.689,75.004,81.496,84.982];
  const returnEdge=[.053,.031,.028,.037,.043,.052,.061,.082,.098,.208,.248];
  for(const [i,row] of rows.entries())row.splice(4,0,32+returnEdge[i]);
  for(let i=0;i<4;i++){
    const f=i?{...ground,id:["","c1-ground-mid","c1-ground-lane","c1-ground-lift"][i]}:ground;
    const a=plate(f,rows.map(p=>[p[0],p[i+1],p[i+2]]),edges[i],edges[i+1],
      {light:"#353237",dark:"#222128"});
    const road={...a,circleAsphalt:true};
    if(i)added.push(road);
    else changes.set(ground,road);
  }
}

export function lanePlan(get,changes,added,key,ll,bounds,plate){
  upperLane(get,changes,ll,key);
  const body=get("1f"),f=get("1f-floor"),wall=changes.get(body);
  if(!wall?.circlePiloti||changes.has(f)&&!changes.get(f).coopRoom)return;
  const store=changes.get(f)||f;
  const windows=wall.windows.slice();
  windows.splice(1,3,...apertures(ll,laneGround));
  const ev=get("ev"),a=get("ev-n");
  const rear=!!(changes.get(ev)?.circleShaft&&a&&key(a)===1393605070&&
    !get("lane-bin")&&!get("lane-pipe")&&!get("lane-post"));
  if(rear)windows.push(...apertures(ll,[laneReturn]));
  changes.set(body,{...wall,windows,laneGround:true,laneReturn:rear});
  const walls=store.walls.map((w,i)=>{
    if(i===3)return reveal(w,laneGround);
    if(i!==2||!rear)return w;
    const start=store.coopRoom?98.544:97.437;
    const wins=[laneReturn,[89.5,1.802,1,2.4],[93.5,1.802,1,2.4]]
      .map(([x,width,b,t])=>[start-x-width/2,start-x+width/2,b,t]);
    return {...w,wins,coopScreen:true};
  });
  // The old three racks ran through the door leaves. Keep their count,
  // fit one against the west return, one between openings and one
  // against the inner wall. These interior positions are estimates.
  const shelves=[[73.827,74.331,-130.457,-128.657],
    [76.976,78.776,-130.553,-130.05],[76.988,78.788,-128.531,-128.027]];
  const items=store.items.map((it,i)=>i>=4&&i<=6?{...it,coords:bounds(...shelves[i-4])}:it);
  changes.set(f,{...store,walls,items});
  alleyPaving(get,changes,added,key,plate);
  const eave=get("canopy-sw");
  if(eave&&!changes.has(eave)&&key(eave)===2542110035){
    changes.set(eave,{...eave,coords:bounds(73.954,81.507,-132.791,-130.8),
      base:3.636,height:3.853,laneEave:true});
  }
  if(rear){
    const extra={type:"building",groundRef:body.groundRef};
    added.push({...extra,id:"c1-lane-bin",name:"サークル棟1横の集積容器",
      coords:bounds(80.467,81.476,-133.965,-132.151),base:-.123,height:1.723,laneBin:true});
    added.push({...extra,id:"c1-lane-pipe",name:"通路の縦管",
      coords:bounds(82.024,82.131,-131.048,-130.941),height:2.94,lanePipe:true});
    added.push({...extra,id:"c1-lane-post",name:"軒下のポール",
      coords:bounds(81.255,81.331,-131.749,-131.673),height:3.311,lanePost:true});
  }
}
