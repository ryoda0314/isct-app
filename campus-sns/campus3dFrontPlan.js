// 蔵前会館。u と v は測量表のＡ館の長辺と短辺の距離（m）。
// 1階の床を基準にせず、建物ごとの既存の地表標高を使う。
import {toLngLat,toXY} from "./campusCoordinates.js";

const a=18.5*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
export const frontPoint=(u,v)=>[79.1+u*c-v*s,284.4+u*s+v*c];
const ll=(u,v)=>toLngLat(frontPoint(u,v));
const coords=p=>p.map(q=>ll(...q));
const centre=f=>{
  let x=0,y=0;
  for(const p of f.coords){const [i,j]=toXY(p);x+=(i-79.1)/f.coords.length;y+=(j-284.4)/f.coords.length;}
  return [x*c+y*s,y*c-x*s];
};
const roomKeys={
  "a-1f":[2026404065,1948162270], "a-2f":[1454659594,3602355666],
  "a-3f":[275422931,3452621795], "b-2f":[3322893188,3361365988],
  "b-3f":[3322893188,1000464966]
};
const measured={
  "walk":3978558562,"walk-rail-n":1280688793,"a-main":4037820034,
  "a-low":2159485679,"b-main":3085324162,"ab-2f":2521376678,"ab-3f":2521376678,
  "canopy-1":2942188515,"canopy-2":357617881,"louver-s":654653660,"louver-e":668992101
};
// The editor keeps its original objects. Do not re-layout a room if
// somebody has edited a single wall, piece of furniture or flight.
function unchanged(f,key){
  const text=JSON.stringify([f.walls,f.items,f.rooms,f.holes,f.stairs]);
  let h=2166136261;
  for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);
  return (h>>>0)===key;
}

export const walkU=v=>9.8+(v-15.35)*.528;
const dx=1.75*Math.hypot(1,.528);
const edge=(v,i)=>[walkU(v)+i*dx,v];
const strip=(a,b,w)=>coords([edge(a,-w),edge(b,-w),edge(b,w),edge(a,w)]);
const sides=[-1,1];
const glass=(p,doors)=>({coords:coords(p),kind:"glass",t:.1,h:3.3,...(doors?{auto:true,doors}:{})});
const wall=(p,h,doors)=>({coords:coords(p),kind:"wall",t:.13,h,...(doors?{doors}:{})});

// The first edge is the back. The very same polygons are used for
// furniture, sitting, picking and walking even on a single-floor cut.
function placed(kind,style,u,v,w,d,z1,du,dv,color){
  const p=(x,y)=>ll(u+du*y+dv*x,v+dv*y-du*x);
  return {kind,style,coords:[p(-w/2,-d/2),p(w/2,-d/2),p(w/2,d/2),p(-w/2,d/2)],
    z0:0,z1,color,frontRoom:true};
}
const block=(u,v,w,d,h,color)=>placed("white","frontBlock",u,v,w,d,h,0,1,color);
const blue="#184995",slate="#363b44";
const chair=(u,v,du,dv,col)=>placed("chair","frontShell",u,v,.468,.48,.821,du,dv,col);
const table=(u,v,w,d,du,dv)=>placed("table","frontDesk",u,v,w,d,.722,du,dv,"#ede9de");

function halls(f){
  const rooms=f.rooms.map((r,i)=>i===0?{...r,finish:"carpet"}:r);
  const items=[];
  for(const it of f.items){
    const [u,v]=centre(it);
    if(it.kind==="dlight" && (it.z0>6 || (u>24.7 && v<9.6)))continue;
    if(it.kind==="chair"||it.kind==="table"){
      if(u<13.6)items.push({...it,style:"frontShell",frontRoom:true,color:blue,z1:.821});
    }else if(it.kind!=="wood" && !(it.kind==="white"&&u<-10))items.push(it);
  }
  // Two independent lecture layouts. Keep spare furniture in storage.
  // The large hall already has its three seat blocks and two gangways.
  items.push(block(-10.67,10.76,1.27,1.99,1.103,"#bc8044"),
    block(-10.84,12.27,.72,.78,.852,"#ae743c"));
  for(let row=0;row<12;row++)for(const side of sides)for(let i=0;i<5;i++){
    items.push(chair(27.16+row*1.003,4.44+side*(.91+i*.555),1,0,blue));
  }
  items.push(block(40.82,7.67,.84,1.48,1.082,"#b48246"));
  const walls=f.walls.map((w,i)=>{
    if(i===13)return {...w,coords:coords([[-11.6,2.7],[-11.6,18.86]]),
      doors:w.doors.map(([a,b])=>[a+3,b+3])};
    if(i===14)return {...w,h:4.06};
    if(i===16)return {...w,coords:coords([[13.6,13.9],[13.6,18.87]])};
    return w;
  });
  return {...f,items,walls,rooms};
}

function restaurant(items){
  // Window tables, the inner upholstered bank and the curtained room.
  // A two-top against the backrest has one loose chair and one bench place.
  const oak="#bd915b",tan="#8b5132",char="#373334";
  const put=(u,v,x,y,w,d)=>items.push(placed("table","frontDining",u,v,w,d,.738,x,y,oak));
  const seat=(u,v,x,y,color,bench=false)=>items.push(placed("chair",bench?"frontBooth":"frontOak",u,v,
    bench?.785:.512,bench?.571:.529,bench?1.026:.806,x,y,color));
  for(let i=0;i<7;i++){
    const u=27.87+i*.789;
    put(u,5.047,0,1,.728,.681);
    seat(u,5.64,0,-1,char,true);
    seat(u,4.40,0,1,char);
  }
  for(let i=0;i<5;i++){
    const u=26.88+2.515*i;
    put(u,1.035,1,0,1.394,.794);
    for(const sign of sides)for(const h of sides)seat(u+sign*.688,1.035+h*.344,-sign,0,tan);
  }
  // The last bay turns the corner. Leave the route past the service
  // counter and the screen to the private room free of furniture.
  put(40.91,.96,1,0,.787,.766);
  for(const sign of sides)seat(40.91+sign*.68,.96,-sign,0,tan);
  for(let i=0;i<5;i++){
    const v=3.24+2.184*i;
    put(40.79,v,0,1,1.44,.764);
    for(const sign of sides)for(const h of sides)seat(40.79+h*.36,v+sign*.666,0,-sign,h===sign?tan:char);
  }
  for(let i=0;i<5;i++){
    const u=32.152+i*.916;
    put(u,10.82,0,1,.912,.979);
    for(const sign of sides)seat(u,10.82+sign*.828,0,-sign,char);
  }
  items.push(block(35.75,5.64,2.85,1.016,1.005,"#e6dfd4"),
    block(25.09,1.665,.558,2.38,.482,"#965936"));
}

function upstairs(f){
  const rooms=f.rooms.map((r,i)=>{
    if(i===0)return {...r,coords:coords([[-19.5,-6.2],edge(-6.2,-1),edge(3,-1),[-19.5,3]]),
      name:"アートメディアルーム",finish:"carpet",at:ll(-9.7,-1.2)};
    if(i===3)return {...r,name:"レストラン（ブルーターミナル）",finish:"stone2",at:ll(32.1,3.15)};
    return r;
  });
  const items=f.items.filter(it=>!["chair","table"].includes(it.kind) &&
    !(it.kind==="dlight" && centre(it)[0]>24.1));
  restaurant(items);
  const walls=f.walls.slice();
  walls[0]=glass([[-19.5,-6.2],edge(-6.2,-1)]);
  walls[1]=glass([edge(-6.2,1),[13.4,-6.2]]);
  walls[7]={...walls[7],coords:coords([[-12.2,19.1],[-12.2,3],edge(3,-1)])};
  walls[8]={...walls[8],coords:coords([edge(3,1),[13.6,3],[13.6,13.6]])};
  walls[9]=glass([edge(-6.2,-1),edge(5.7,-1)],[[3.4,5.26]]);
  walls[10]=glass([edge(-6.2,1),edge(5.7,1)],[[1.02,2.89]]);
  walls[11]=glass([edge(5.7,-1),edge(17.1,-1),[13.6,17.1]]);
  walls[12]=glass([edge(5.7,1),edge(13.6,1),[13.6,13.6]]);
  walls[14]=glass([[24.1,-.5],[24.1,13.6]],[[3.11,4.91]]);
  // Service rooms at the back of the counter. No dining seats in the kitchen.
  walls.push(wall([[26.14,6.1],[37.25,6.1]],2.815,[[7.31,8.57]]),
    wall([[26.14,6.1],[26.14,13.45]],2.815,[[1.9,2.96]]),
    wall([[37.25,6.1],[37.25,13.45]],2.815,[[3.2,5.45]]),
    wall([[31.03,13.43],[31.03,8.69],[37.25,8.69]],2.815));
  const holes=[{coords:strip(-7.5,6.12,1),ceil:false},...f.holes.slice(1)];
  return {...f,walls,items,rooms,holes};
}

function meetings(f,id){
  const items=f.items.filter(it=>it.kind!=="chair"&&it.kind!=="table"&&it.kind!=="white");
  // Tables in pairs of facing runs, one chair per half-table.
  function frame(x,y,nx,ny,col){
    const L=1.742,D=.668;
    const put=(u,v,i,j)=>{
      items.push(table(u,v,L,D,i,j));
      for(const h of sides)items.push(chair(u+j*h*L/4-i*.642,v-i*h*L/4-j*.642,i,j,col));
    };
    for(const k of sides){
      for(let i=0;i<nx;i++)put(x+(i+.5-nx/2)*L,y+k*(L*ny+D)/2,0,-k);
      for(let j=0;j<ny;j++)put(x+k*(L*nx-D)/2,y+(j+.5-ny/2)*L,-k,0);
    }
  }
  const small=(x,col)=>frame(x,-16.393-(x-10)*.01745,2,1,col);
  const walls=f.walls.slice();
  if(id==="a-3f"){
    frame(-1.6,-1.35,4,2,blue);
  }else{
    // The landing and corridor must reach the first small meeting room.
    walls[5]={...walls[5],doors:[[7.411,8.79]]};
    // Centre the 1.20 m opening on the landing, clear of the return
    // around the stair well. The two storeys have different core depths.
    const start=id==="b-2f"?.53:.45;
    walls[9]={...walls[9],doors:[[start,start+1.2]]};
    small(10.04,id==="b-2f"?slate:blue);
    if(id==="b-2f")frame(26.128,-16.53,3,2,blue);
    else small(28.036,blue);
  }
  return {...f,walls,items};
}

export function frontPlan(features,outlineKey){
  const active=new Map();
  for(const f of features){
    if(!f.id?.startsWith("kura-") || f.frontSite)continue;
    const id=f.id.slice(5),room=roomKeys[id],key=room?.[0]||measured[id];
    if(key && f.coords?.length && outlineKey(f.coords)===key && (!room||unchanged(f,room[1])))active.set(id,f);
  }
  if(!active.size)return features;
  const walk=active.get("walk"),shell=active.get("a-main"),low=active.get("a-low");
  const change=walk?.width===3.5 && walk.thickness===.5 && walk.railing &&
    shell?.carves?.length===1 && low?.carves?.length===1 && shell.groundRef &&
    (!features.some(f=>f.id==="kura-a-2f") || active.has("a-2f"));
  const out=[];
  for(const f of features){
    const id=f.id?.slice(5);
    if(!id||active.get(id)!==f){out.push(f);continue;}
    let o=f;
    if(change){
      if(id==="walk-rail-n")continue;
      if(id==="walk"){
        // The landing follows the campus datum, the span is horizontal.
        // Keep the mitre at the upper step and the diagonal in one strip.
        o={...f,coords:coords([edge(-17.55,0),[9.8,15.35],[26.5,15.35]]),
          groundRef:shell.groundRef,z:[4.24,4.24,4.24],frontDeck:true};
      }
      if(id==="a-main")o={...f,frontPassage:true,carves:[{...f.carves[0],coords:strip(-7.09,6.56,1.04)}]};
      if(id==="a-low"){
        const cut=coords([edge(5.29,-1.019),edge(17.15,-1.019),[44,17.15],
          [44,13.56],edge(13.56,1.019),edge(5.29,1.019)]);
        o={...f,frontPassage:true,carves:[{...f.carves[0],coords:cut}]};
      }
      if(id==="a-2f")o=upstairs(f);
    }
    // The gallery sliders are part of the floor, while the curtain wall
    // belongs to the shell. Share the surveyed jambs so no second sheet
    // of glass remains in the path after the sliders retract.
    if(id==="a-main" && active.has("a-1f") && !f.windows?.length){
      const entry=active.get("a-1f").walls[12];
      const [a,b]=entry.coords.map(toXY),L=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const line=t=>toLngLat(a.map((x,i)=>x+(b[i]-x)*t/L));
      // This datum is 9 cm below the first floor. Keep the glass above
      // the door head and on both sides of the existing pair of leaves.
      o={...o,windows:[{kind:"glassdoor",leafFloor:"kura-a-1f",frontPortal:true,
        bottom:.09,top:2.29,coords:entry.doors[0].map(line)}]};
    }
    if(id==="a-1f")o=halls(f);
    if(id==="a-3f" || id==="b-2f" || id==="b-3f")o=meetings(f,id);
    if(["canopy-1","canopy-2","louver-s","louver-e"].includes(id)){
      // Pale steel is visible from the station; retain the surveyed
      // supports and every gap between the separate blades.
      o={...f,members:f.members?.map(m=>m.kind==="dark"?{...m,kind:"white"}:m)};
    }
    out.push({...o,frontSite:id});
  }
  return out;
}

// Exposed edges only. In the middle the deck is bounded by the two
// glazed walls. Neither the restaurant door nor the lift gets a rail.
export function frontRails(){
  const points=(v,i)=>frontPoint(walkU(v)+i*1.688*Math.hypot(1,.528),v);
  return [
    [points(-16.604,-1),points(-6.2,-1)],
    [points(-16.604,1),points(-6.2,1)],
    [frontPoint(13.6,17.034),frontPoint(26.5,17.034)]
  ];
}
