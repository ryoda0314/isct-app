// Stone-filled boxes on the W5 south steps. Positions are at the
// centre of the timber, not the centre of a neighbouring plant tray.
// IMG_1375.MOV 294.033, 299.867, 310.067, 348.067, 350.033, 355.033.
import { angle, coord, east, plan } from "./campus3dTsubameGrid.js";
import { objectFrame } from "./campus3dJoinery.js";
import { BIRCH, GALVANIZED, LAMP, MATTE, PAINT, STEEL, paint } from "./campus3dTsubameFinish.js";

const skew=-Math.PI/4;
const axis=(x,y,yaw,a,b=0)=>coord(x+a*Math.cos(yaw)-b*Math.sin(yaw),y+a*Math.sin(yaw)+b*Math.cos(yaw));

// Keep the five earlier bench IDs at the closest corresponding seats.
// Number of slats changes where the treads turn to the diagonal.
const benches=[
  ["A",6,31.802,-14.401,1],["B",7,25.746,-15.302,4],["C",4,19.135,-14.67,2],
  ["D",8,11.514,-12.709,0],["E",2,7.414,-15.755,10],["F",5,14.302,-17.109,10],
  ["G",9,7.712,-20.501,16],["H",3,2.515,-16.105,13],["I",1,-1.53,-13.51,16],
  ["J",10,-2.213,-15.816,19],["K",11,1.972,-21.56,22],["L",12,-5.459,-14.082,22]
];
export function cageSeats(noses){
  return benches.flatMap(([label,index,x,y,i])=>{
    const yaw=label>="H"?skew:0,planted=label==="K" || label==="L";
    const length=planted?1.532:label==="A"?3.014:3.087;
    const slats=yaw?5:4,depth=yaw?.750:.609;
    const edge=(a,b)=>[axis(x,y,yaw,a),axis(x,y,yaw,b)];
    const crest=noses[i][0][2]+.022,stem="w5-bench"+index;
    const g={label,x,y,crest,yaw,length,slats,depth};
    const seat={id:stem+"-top",type:"wall",kind:"bench",name:"西5号館 南広場の蛇かごベンチ "+label,
      height:.445,thickness:depth,coords:edge(-length/2,length/2),crest,w5Gabion:g};
    if(!planted)return [seat];
    const h=length/2;
    const [a,b]=plan(axis(x,y,yaw,-length));
    return [seat,{id:stem+"-tray",type:"wall",kind:"hedge",name:"蛇かごベンチの植栽",
      height:.67,thickness:depth,coords:edge(-h-length,-h),crest:crest+.209,
      w5Gabion:{...g,x:a,y:b,tray:true}}];
  });
}

export function plazaGuard(wall){
  const x=-21.6,y=wall+.012;
  return [{id:"w5-plaza-guard",type:"wall",kind:"rail",name:"西5号館 南廊下の縦格子",
    height:1.176,thickness:.11,crest:29.743,w5Guard:true,
    coords:[coord(x,-9.489),coord(x,y),coord(7.022,y),coord(7.022,-11.735)]}];
}

// The four posts in 346.933, 348.067, 350.033, 355.033 and 357.933
// stand on the uphill, stair-facing corner. The first post, in 286.167,
// 288.300 and 290.033, is on the opposite end of its pit.
const pits=[
  ["street-tree",41.362,-15.527,6.32,3.494,40.68,-14.91,-21],
  ["tree-1",25.481,-18.023,6.064,2.946,26.042,-17.361,-19],
  ["plaza-tree-b",19.345,-20.798,6.158,3.517,19.947,-20.145,-24],
  ["plaza-tree-c",13.257,-23.682,5.84,3.251,13.881,-23.082,-26],
  ["plaza-tree-d",7.182,-25.098,6.174,3.089,7.892,-24.532,-27],
];
export function streetPlanting(){
  const tree=(id,x,y,h,c)=>({id:"w5-"+id,type:"tree",kind:"broad",
    name:"西5号館 南広場の街路樹",height:h,crown:c,trunkDiameter:.167,coords:[coord(x,y)]});
  const post=(id,x,y)=>({id:"w5-plaza-light-"+id,name:"南広場の足元灯",
    type:"wall",kind:"bollards",height:.602,thickness:.073,
    coords:[coord(x,y)],w5Post:Math.PI/2});
  return [
    ...pits.flatMap(([id,x,y,h,c,s,t,fallDelay])=>[
      {...tree(id,x,y,h,c),w5Pit:0,fallDelay,
        forkHeight:id==="street-tree"?1.306:1.73,trunkDiameter:id==="street-tree"?.238:.157},post(id,s,t)]),
    tree("tree-2",-8.17,-19.175,5.998,3.217),
    tree("plaza-bank-east",-4.58,-22.438,5.918,3.03),
  ];
}

// IMG_1375 291.467, 294.033, 296.333, 296.600. Only the downhill
// face carries a decal. Looking back at 350.033 and 355.033 shows
// the narrow end of the blue base behind the second trunk.
const standAngle=74.115*Math.PI/180;
const standX=26.475,standY=-18.24,lean=9.5*Math.PI/180;
export function cautionSign(terrain){
  return {type:"sign",style:"white",id:"w5-square-slow",name:"南広場 坂道の注意表示",
    bearing:180-(angle+standAngle)*180/Math.PI,tilt:9.5,legs:1,width:.405,height:.294,
    coords:[axis(standX,standY,standAngle,0,-.107)],z:.245,thickness:.004,
    elev:terrain(standX,standY),w5Caution:true,face:"#f6f6fb",
    texts:[{t:"スピードを落としてください",x:.2025,y:.031,h:.026,c:"#373638",a:"c"}]};
}

export function warningPlinth(m,elev){
  const A=objectFrame(m,elev,east(standX,standY),angle+standAngle);
  const blue=paint(0x41389b),edge=paint(0x6155c1),ink=paint(0x34272c);
  const yellow=paint(0xf8e551),rib=paint(0xf4d53b);
  // Four stiffening folds, a bevelled shoulder and an open grip.
  A.box(-.383,.383,-.171,.171,-.043,.047,blue);
  A.box(-.378,.378,-.167,.167,.047,.061,edge);
  const tiers=[[.061,.324,.143],[.169,.312,.114],[.582,.244,.045],[.609,.227,.041]];
  for(let k=1;k<tiers.length;k++){
    const [z,x,y]=tiers[k-1],[u,w,v]=tiers[k];
    for(const s of [-1,1]){
      A.face([-x,y*s,z],[x,y*s,z],[w,v*s,u],[-w,v*s,u],[0,.984*s,.175],yellow);
      A.face([x*s,-y,z],[x*s,y,z],[w*s,v,u],[w*s,-v,u],[.984*s,0,.175],rib);
    }
  }
  for(let i=0;i<4;i++){
    const x=.333-i*.006,y=.147-i*.007,z=.065+.028*i;
    A.box(-x,x,-y,y,z,z+.014,rib);
  }
  for(const s of [-1,1]){
    const x=.148*s;
    A.box(x-.077,x+.077,-.041,.041,.608,.631,yellow);
  }
  A.box(-.219,.219,-.035,.035,.631,.646,yellow);
  A.box(-.225,.225,-.04,.04,.582,.608,yellow);
  // A sloping roadway and a bicycle in the triangular warning mark.
  const point=(x,h)=>[x,-.115+Math.sin(lean)*h,.245+Math.cos(lean)*h];
  const stroke=(a,b,r)=>A.tube(point(...a),point(...b),r,ink,null,5);
  const corners=[[-.093,.08],[.093,.08],[0,.237]];
  corners.forEach((p,i)=>stroke(p,corners[(i+1)%3],.005));
  A.face(point(-.066,.093),point(.054,.093),point(-.054,.124),point(-.054,.124),[0,-1,.16],ink);
  for(const x of [-.027,.03]){
    const circle=i=>[x+.015*Math.cos(i*Math.PI/5),.146-.24*x+.015*Math.sin(i*Math.PI/5)];
    for(let i=0;i<10;i++)stroke(circle(i),circle(i+1),.0022);
  }
  const cycle=[[-.027,.152],[-.003,.152],[.019,.174],[.03,.139]];
  for(let i=1;i<cycle.length;i++)stroke(cycle[i-1],cycle[i],.0026);
  stroke([-.003,.152],[-.023,.173],.0026);
  stroke([-.023,.173],[.019,.174],.0026);
}

function randomSource(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
const wire=paint(0x999b98,STEEL),dark=paint(0x333136,MATTE);
const stone=[0x626059,0x7e7468,0x858382,0x999185,0x665e57,0x574e48,0x635d58,0x514e53,0x95877a]
  .map(c=>paint(c,MATTE));
const wood=[0xe0d3bd,0xe4d9c5,0xded1bd,0xe1d2ba,0xd9ccb5].map(c=>paint(c,BIRCH));
const leaves=[0x455634,0x647345,0x43582e,0x829258,0x6a8247,0x4f683e].map(c=>paint(c,MATTE));

function foliage(F,x,y,z,w,d,h,n,rnd){
  for(let i=0;i<n;i++){
    const a=x+(rnd()-.5)*w,b=y+(rnd()-.5)*d;
    const u=.042+.082*rnd(),v=.09+.12*rnd();
    const l=h*(.33+rnd()*.67),colour=leaves[Math.floor(rnd()*leaves.length)];
    const t=rnd()*2*Math.PI,c=Math.cos(t),s=Math.sin(t);
    const p=[a,b,z],q=[a+c*v,b+s*v,z+l];
    const r=[a+c*v*.4-u*s,b+s*v*.4+u*c,z+l*.58];
    const k=[a+c*v*.48+u*s,b+s*v*.48-u*c,z+l*.43];
    F.face(p,r,q,k,[-.63*c,-.63*s,.776],colour);
  }
}

// A dark inner core, protruding angular blocks and continuous zinc mesh.
// Only the faces visible through the grid are needed. Do not tessellate
// a solid heap of individual stones underneath the timber.
function gabionFace(F,l,rnd){
  const bars=Math.max(2,Math.round(l/.1));
  const per=Math.round(l/.124);
  for(let row=0;row<3;row++){
    const pitch=l/per;
    for(let j=0;j<per;j++){
      const a=-l/2+j*pitch,b=a+pitch,x=a+pitch*(.28+.43*rnd());
      const lo=-.443+.136*row+.018*rnd(),hi=lo+.095+.027*rnd();
      const y=.009+.02*rnd(),z=(lo+hi)/2-.014+.035*rnd();
      const colour=stone[Math.floor(rnd()*stone.length)];
      const p=[a+.023*rnd(),.022,lo],q=[b-.012*rnd(),.027,lo+.021*rnd()];
      const s=[a+.027*rnd(),.028,hi],t=[b-.024*rnd(),.029,hi-.02*rnd()];
      const u=[x-.033,y*.08,z-.042],v=[x+.028,.002,z-.031],w=[x+.022,y*.14,z+.031];
      F.face(p,q,v,u,[0,-.822,-.57],colour);
      F.face(q,t,w,v,[.627,-.779,0],colour);
      F.face(t,s,u,w,[-.184,-.881,.435],colour);
      F.face(s,p,u,u,[-.611,-.772,.17],colour);
      F.face(u,v,w,w,[0,-.993,.118],colour);
    }
  }
  // Narrow metal straps stay legible through the gaps at an oblique angle.
  for(let i=0;i<=bars;i++){
    const a=-l/2+l*i/bars;
    F.plane(a-.0028,a+.0028,-.002,-.455,-.032,wire);
  }
  for(let i=0;i<=4;i++){
    const z=-.451+i*.103;
    F.plane(-l/2,l/2,-.004,z-.0031,z+.0031,wire);
  }
}

function boxSeat(m,{x,y,crest,yaw,length,slats,depth,label,tray}){
  const F=objectFrame(m,crest,east(x,y),angle+yaw);
  const rand=randomSource(7149*label.charCodeAt(0));
  const l=length/2,w=depth/2,a=l-.024,b=w-.031;
  F.box(-a+.024,a-.024,-b+.024,b-.024,-.461,-.035,dark);
  for(const [s,t,r,u] of [[0,-b,0,a],[0,b,Math.PI,a],[a,0,Math.PI/2,b],[-a,0,-Math.PI/2,b]])
    gabionFace(F.at(s,t,0,r),2*u,rand);
  if(tray){
    F.box(-a,a,-b,b,-.084,-.041,paint(0x4d4437));
    foliage(F,0,0,-.048,length-.09,depth-.068,.286,304,rand);
    return;
  }
  const boards=length>2?2:1;
  F.box(-l+.008,l-.008,-w+.008,w-.008,-.034,-.012,dark);
  for(let j=0;j<slats;j++){
    const y0=-w+depth*j/slats+.004,y1=-w+depth*(j+1)/slats-.004;
    for(let i=0;i<boards;i++){
      const x0=-l+length*i/boards+.002,x1=-l+length*(i+1)/boards-.002;
      const c=wood[(j+label.charCodeAt(0)+i*2)%wood.length];
      F.box(x0,x1,y0,y1,-.037,-.002,c);
      F.box(x0+.002,x1-.002,y0+.002,y1-.002,-.002,0,c);
    }
  }
}

function guard(m,f){
  const p=f.coords.map(plan);
  const panel=paint(0xc5c5c1,GALVANIZED),cap=paint(0xbdbfbc,STEEL);
  for(let i=1;i<p.length;i++){
    const [x,y]=p[i-1],dx=p[i][0]-x,dy=p[i][1]-y;
    const span=Math.hypot(dx,dy);
    const F=objectFrame(m,28.55,east(x,y),angle+Math.atan2(dy,dx));
    const straight=i===2;
    if(straight)F.box(0,span,-.064,.106,-5.39,.046,panel);
    F.box(0,span,-.041,.041,1.159,1.193,cap);
    F.box(0,span,-.021,.021,.087,.114,cap);
    const count=Math.round(span/.104);
    for(let k=0;k<=count;k++){
      const x=k*span/count,w=k%11===0?.017:.006;
      F.box(x-w,x+w,-.028,.028,k%11===0?.009:.111,1.167,panel);
    }
    if(!straight)continue;
    // Grating laid flush with the gallery on the inside of the rail.
    F.box(0,span,.107,.223,.014,.02,dark);
    for(let j=0;j<6;j++)F.box(0,span,.114+j*.019,.122+j*.019,.02,.024,wire);
    for(let j=.032;j<span;j+=.081)F.box(j,j+.004,.109,.223,.02,.025,wire);
  }
  const B=objectFrame(m,28.55,east(7.022,-11.735),angle);
  B.box(-.084,.134,-.116,.083,.014,.057,panel);
  B.box(-.021,.021,-.024,.024,.052,1.172,panel);
  B.face([0,-.022,1.164],[-.823,-.022,.021],[0,-.022,.021],[0,-.022,.021],[0,-1,0],cap);
  B.line(0,-.051,-.82,-.051,.018,.049,.038,cap);
  B.tube([0,-.019,1.17],[-.804,-.019,.036],.019,cap,null,6);
}

function galleryLamp(m,f){
  const A=objectFrame(m,f.w5Root,east(...plan(f.coords[0])),angle);
  const post=paint(0x474749,GALVANIZED),plinth=paint(0xbcb8ad);
  A.turn(0,0,[[-.16,.203],[.054,.191,plinth],[.076,.173,plinth]],12,plinth);
  A.turn(0,0,[[.075,.069],[2.702,.063,post],[2.733,.072,post],
    [2.802,.072,paint(0xfffbe8,LAMP)],[2.808,.095,post],[2.839,.092,post]],12,post);
  for(const x of [-.101,.101])for(const y of [-.072,.072])
    A.turn(x,y,[[.075,.014],[.098,.014,wire]],5,wire);
  for(let i=0;i<4;i++){
    const B=A.at(0,0,0,i*Math.PI/2);
    B.box(-.007,.007,-.079,-.069,2.72,2.817,post);
  }
}

function accessCover(m,{x,y,r,t,z,iron}){
  const A=objectFrame(m,0,east(x,y),angle+r);
  const metal=paint(iron?0x4b4b49:0xd9d8cf,STEEL);
  const h=iron?.012:.018;
  const at=(s,u,lift)=>[s,u,z[0]+lift+(z[1]-z[0])*(s+t)/(2*t)+(z[3]-z[0])*(u+t)/(2*t)];
  const rim=(a,b,c,d,col=metal,lift=.009)=>A.face(
    at(a,b,lift),at(c,b,lift),at(c,d,lift),at(a,d,lift),A.up,col);
  rim(-t,-t,t,-t+h);
  rim(-t,t-h,t,t);
  rim(-t,-t+h,-t+h,t-h);
  rim(t-h,-t+h,t,t-h);
  for(const s of [-1,1]){
    const v=s*(t-.029);
    rim(v-.018,-.041,v+.018,.041);
    rim(v-.006,-.026,v+.006,.026,dark,.012);
  }
  if(!iron)return;
  rim(-t+h,-t+h,t-h,t-h,paint(0x74726e),.006);
  for(let i=-3;i<=3;i++)rim(i*.049-.005,-t+h,i*.049+.005,t-h,paint(0x8b8883),.008);
}

// Reuse the normal instanced deciduous litter, including the
// seasonal cutoff and wet reflections. No permanent piles in summer.
export function plazaLitter(inst,f,kind,rnd){
  const [x,y]=plan(f.coords[0]);
  const [a,b,c,d]=f.w5Corners;
  const drop=(s,t,z,pitch)=>{
    const size=.062+.054*rnd(),az=rnd()*Math.PI*2;
    inst.add(kind,[...east(s,t),z],az,pitch+.17*(rnd()-.5),.09*(rnd()-.5),size,size,size,
      .705+.271*rnd(),rnd(),"litter");
  };
  for(let i=0;i<96;i++){
    const u=rnd(),v=rnd();
    const z=(a+(b-a)*u)*(1-v)+(d+(c-d)*u)*v;
    drop(x+1.454*(u-.5),y+1.329*(v-.5),f.w5Root+z+.017,.036);
  }
  for(const [s,t,z,dx,dy,dz,width] of f.w5LeafRows){
    const n=Math.ceil(56*Math.hypot(dx,dy));
    for(let i=0;i<n;i++){
      const u=rnd()**1.61,d=rnd()**1.56;
      drop(s+u*dx,t+u*dy-width*d,z+u*dz+.016*rnd()-.01*d,.096);
    }
  }
}

export function plazaFixture(m,f){
  if(f.w5Beacon)return galleryLamp(m,f);
  if(f.w5Cover)return accessCover(m,f.w5Cover);
  if(f.w5Gabion)return boxSeat(m,f.w5Gabion);
  if(f.w5Guard)return guard(m,f);
  const [x,y]=plan(f.coords[0]);
  const F=objectFrame(m,f.w5Root,east(x,y),angle+f.w5Post);
  const steel=paint(0x595b5e,STEEL);
  F.box(-.037,.037,-.048,.048,-.092,.588,steel);
  F.box(-.043,.156,-.05,.05,.577,.609,steel);
  F.box(.044,.143,-.036,.036,.569,.577,paint(0xfdf6df,LAMP));
}

export function plazaTreePit(m,f){
  const [x,y]=plan(f.coords[0]);
  const F=objectFrame(m,f.w5Root,east(x,y),angle+f.w5Pit);
  const rnd=randomSource(2391+Math.round(5*x));
  const earth=paint(0x534739,MATTE),ash=paint(0x7c7968,PAINT);
  const [a,b,c,d]=f.w5Corners;
  const points=[[-.74,-.69,a],[.74,-.69,b],[.74,.69,c],[-.74,.69,d]];
  F.face(...points,F.up,earth);
  for(let i=0;i<4;i++){
    const from=points[i],to=points[(i+1)%4];
    F.face([...from.slice(0,2),-.23],[...to.slice(0,2),-.23],to,from,
      [[0,-1,0],[1,0,0],[0,1,0],[-1,0,0]][i],ash);
  }
  foliage(F,0,0,.006,1.444,1.34,.137,105,rnd);
}
