// East wind lobby. IMG_1078 131.733–138.133 (out); IMG_1375
// 115.033, 118.367, 126.300–129.333 and IMG_1488 62.98–66.967 (in).
import { centre, coord, place, plan } from "./campus3dTsubameGrid.js";
import { GALVANIZED, LAMP, PAINT, PANEL, STEEL, paint } from "./campus3dTsubameFinish.js";

const left=.263,right=1.247,inside=41.345,outside=43.212,head=2.42;
const back=-1.467, returnWall=1.623;
const line=(x,t,u,v)=>[coord(x,t),coord(u,v)];
const near=(a,b)=>Math.abs(a-b)<.035;

export function airlockAperture(q,z) {
  return {...q,coords:line(43.3,left-.044,43.3,right+.047),bottom:z,top:z+head+.053};
}

export function keepAirlockItem(it){
  const [s,t]=centre(it);
  if(s<36.92 || s>43.54 || t< -1.36 || t>11.5)return true;
  if(it.kind==="white" && near(s,39.9) && (t<.19 || it.z0===3))return false;
  if(it.kind==="dlight" && near(t,1.47))return false;
  if(s>43.13 && (it.kind==="box" || it.kind==="glow") && t>-.13)return false;
  return true;
}

export function airlockWall(w) {
  const [s,t]=plan(w.coords[0]),[u,v]=plan(w.coords.at(-1));
  if(w.kind==="wall") {
    if(near(s,36.6) && near(t,-.6) && near(u,43.15))
      return [{...w,coords:line(36.598,back,43.151,back)}];
    if(near(s,41.3) && near(u,43.15)){
      if(near(t,.5))return [{...w,coords:line(inside,-.806,outside,-.806)}];
      if(near(t,2.6))return [{...w,coords:line(inside,returnWall,outside,returnWall)}];
    }
    if(near(s,43.2) && near(u,s)){
      if(near(t,-.6))return [{...w,coords:line(outside,back,outside,left)}];
      if(near(t,2.6))return [{...w,coords:line(outside,right,outside,v)}];
    }
  }
  if(w.kind!=="glass")return null;
  if(near(s,39.054) && near(t,-.46))return [];
  if(!(near(t,.5) && near(v,2.6)))return null;
  const common={...w,auto:true,doorHeight:head,motif:"w5Airlock",frame:"aluminum"};
  if(near(s,43.2))return [{...common,coords:line(outside,left,outside,right),h:head,
    doors:[[0,right-left]]}];
  if(near(s,41.3))return [
    {...common,coords:line(inside,-.74,inside,right),h:head,doors:[[left+.74,right+.74]]},
    {kind:"wall",t:.152,h:3.13,coords:line(inside,back,inside,-.74)},
    {kind:"wall",t:.061,h:3.13,coords:line(inside-.155,-.74,inside-.155,left)},
    {kind:"wall",t:.152,h:3.13,coords:line(inside,right,inside,returnWall+.06)},
    {kind:"wall",t:.152,z0:head,h:.71,coords:line(inside,-.74,inside,right)}
  ];
  return null;
}

// The fine line drawing sits on the wall above the acrylic cover.
export function modelPlan(f) {
  return {...f,coords:[coord(37.947,back+.108)],width:.769,height:.204,
    z:1.552,thickness:.003,lit:true,face:"#d8d5ce",
    texts:[{t:"2F",x:.018,y:.151,h:.096,c:"#393634"}],
    rules:[[.168,.047,.545,.047],[.168,.047,.168,.107],[.168,.107,.304,.107],
      [.168,.132,.168,.183],[.168,.183,.744,.183],[.744,.183,.744,.122],
      [.744,.122,.555,.025],[.555,.025,.343,.025],[.566,.082,.619,.082],
      [.566,.082,.566,.138],[.566,.138,.619,.10],[.619,.10,.619,.082],
      [.638,.18,.638,.142],[.638,.142,.682,.121],[.682,.121,.72,.121],
      [.302,.123,.302,.18],[.182,.156,.29,.156],[.213,.132,.213,.153]]};
}

export function addAirlock(items,walls){
  // The plinth has collision. The cover shares this footprint.
  items.push(place("box",38.108,-.994,1.454,.709,0,1.259,{dining:"modelCase"}));
  const l=37.494,r=38.722,b=-1.324,f=-.821;
  walls.push({kind:"glass",tsubameCase:true,pane:true,t:.006,z0:.756,h:.499,
    coords:[coord(l,b),coord(r,b),coord(r,f),coord(l,f),coord(l,b)]});
}

const pale=paint(0xf3f1ea,PAINT),steel=paint(0xb1b2ae,STEEL);
const grey=paint(0x72736e,STEEL),black=paint(0x343638),light=paint(0xfffaea,LAMP);
const panel=paint(0xd5d3d0,PANEL), foil=paint(0xb2aaa2,GALVANIZED);

export function airlockDetails(F,cut){
  const {box,tube}=F;
  // No step at either jamb. Both thresholds are flush with the mat.
  box(inside-.02,outside+.005,-.748,returnWall-.056,.002,.009,paint(0x303134,PANEL));
  for(const x of [inside,outside]){
    for(const t of [left,right])box(x-.083,x+.101,t-.021,t+.021,0,head+.044,steel);
    box(x-.094,x+.105,left,right,.006,.015,steel);
    for(const y of [-.053,-.003,.032])box(x+y,x+y+.009,left,right,.015,.0168,grey);
    box(x-.126,x+.109,left-.022,right+.022,head,head+.056,grey);
  }
  box(43.314,43.334,-2.627,-1.704,.001,3.01,paint(0xbcc0c1,PANEL));
  box(43.308,43.338,-1.698,left-.021,0,3.01,panel);
  box(43.308,43.338,right+.021,11.59,0,3.01,panel);
  box(43.305,43.338,left-.021,right+.021,head+.051,3.01,panel);
  box(outside-.145,outside+.094,left-.02,right+.02,head+.041,2.763,pale);
  for(let i=0;i<3;i++)box(43.334,43.338,-2.498+.298*i,-2.445+.298*i,1.174,1.232,pale);
  box(43.337,43.364,1.428,1.593,1.286,1.51,steel);
  box(43.364,43.378,1.443,1.578,1.301,1.495,pale);
  // Raised W5 at the switch. Form each stroke in the facade plane.
  const stroke=points=>{
    const toPoint=([y,z])=>[43.344,1.363+.158*y,1.712+.158*z];
    for(let j=1;j<points.length;j++)tube(toPoint(points[j-1]),toPoint(points[j]),.008,black,black,6);
  };
  stroke([[0,1],[.275,0],[.548,.83],[.811,0],[1.081,1]]);
  stroke([[1.86,.985],[1.324,.985],[1.276,.546],[1.565,.622],[1.743,.577],
    [1.877,.411],[1.856,.187],[1.709,.045],[1.493,.015],[1.338,.06],[1.242,.186]]);
  if(cut)return;
  box(inside-.21,outside+.053,back,returnWall+.061,2.755,3.17,pale);
  box(inside-.092,inside+.054,back,returnWall+.061,2.424,3.682,pale);
  box(43.302,43.338,-9.877,11.59,3.005,4.297,panel);
  // The slit above W5 continues through both existing upper floors.
  box(43.302,43.338,-9.877,.292,4.297,14.722,panel);
  box(43.302,43.338,1.5,11.59,4.297,14.722,panel);
  box(43.302,43.338,.292,1.5,13.951,14.722,panel);
  for(const z of [4.29,7.25,10.75,13.95])box(43.295,43.358,.284,1.508,z-.026,z+.032,steel);
  for(const t of [.286,1.50])box(43.291,43.349,t-.019,t+.019,4.271,13.984,steel);
  tube([42.288,.568,2.79],[42.288,.568,2.747],.087,steel,light,12);
  // At 129.333 the last cable tray runs across the approach and the
  // short suspended cans are in front of it. The vestibule itself is flat.
  for(const [x,z,r] of [[37.14,3.447,.087],[37.48,3.471,.078],[37.84,3.584,.113],[39.692,3.517,.115]])
    tube([x,back,z],[x,3.55,z],r,foil,null,9);
  for(const x of [36.88,38.02,39.02,40.508]){
    box(x-.017,x+.017,back,3.574,3.137,3.182,steel);
    for(const t of [-.779,.566,2.14,3.04])tube([x,t,3.19],[x,t,3.719],.007,grey,null,5);
  }
  for(const y of [-.767,.131,.584,1.534,1.806,2.473,3.041])
    tube([36.49,y,3.428],[41.339,y,3.428],.048,steel,null,8);
  box(38.089,38.808,back,3.58,3.171,3.285,black);
  for(let i=0;i<20;i++){
    const t=back+i*.255;
    box(38.072,38.829,t,t+.02,3.127,3.177,steel);
  }
  for(const x of [37.36,39.703]){
    box(x-.021,x+.021,back,3.57,3.114,3.162,grey);
    for(const y of [-.415,.843,2.604])
      tube([x,y,3.145],[x,y,2.973],.061,pale,light,9);
  }
}

// The twin chevrons and narrow exclamation mark travel with the leaf.
// Seen through both sides at 1078 136.067 and 1488 62.98 / 64.94.
export function airlockLeaf(solid,glass,point,beam,normal,a,b,z,head){
  const alu=[.645,.633,.604,.5],sill=[.488,.471,.458,.5],mark=[.996,.998,1,.5];
  const p=point(a+.018,0),q=point(b-.018,0);
  glass.quad([[p,z+.116],[q,z+.116],[q,head-.025],[p,head-.025]],
    [...normal,0],[.491,.504,.512,1]);
  for(const x of [a,b-.026]){
    beam(x,x+.026,z,head,0,.044,alu);
    beam(x+.003,x+.006,z,head,-.023,.003,sill);
  }
  beam(a,b,z,z+.116,0,.044,alu);
  beam(a,b,z+.111,z+.12,0,.046,sill);
  beam(a,b,head-.038,head,0,.04,alu);
  for(const k of [-1,1]){
    for(const x of [b-.209,b-.142])for(const dy of [-.057,.057]){
      const P=(u,v)=>[point(x+u,k*.003),z+1.057+v];
      solid.quad([P(-.03,0),P(.025,dy),P(.044,dy),P(-.011,0)],
        [normal[0]*k,normal[1]*k,0],mark);
    }
  }
  for(const [l,r] of [[1.,1.016],[1.031,1.115]])
    beam(b-.303,b-.291,z+l,z+r,0,.008,mark);
}

// IMG_1078 132.800 and IMG_1488 66.967: opposite ends of the same
// exhibition model. The tiny apertures and road markings are geometry.
export function displayModel(F) {
  const {box,face,tube}=F;
  const shadow=paint(0x404243),slate=paint(0x595852),ivory=paint(0xe9e6df,PAINT);
  const road=paint(0x696968),window=paint(0x585e61),edge=paint(0xcccfcf);
  box(-.727,.727,-.354,.354,.716,.753,pale);
  for(const x of [-.679,.679])for(const y of [-.311,.311]){
    tube([x,y,0],[x,y,.024],.018,grey,null,8);
    tube([x,y,.019],[x,y,.721],.019,pale,null,8);
  }
  for(const x of [-.693,.693])box(x-.018,x+.018,-.26,.26,.676,.72,steel);
  // A paper scale and two rolled rods lie outside the cover.
  for(const y of [.214,.247])tube([-.592,y,.773],[.603,y,.773],.015,ivory,pale,8);
  box(-.588,.582,-.302,.159,.754,.837,ivory);
  box(-.579,.575,-.289,.146,.836,.84,road);
  box(-.554,.568,-.254,-.017,.84,.883,ivory);
  box(-.505,.403,-.252,-.021,.88,1.054,ivory);
  for(let i=0;i<3;i++){
    const z=.937+.042*i;
    box(-.451,.407,-.032,-.017,z,z+.021,window);
    box(-.459,.417,-.036,-.006,z-.011,z-.006,pale);
    for(let j=0;j<4;j++)
      box(.402,.405,-.198+.038*j,-.187+.038*j,z,z+.017,shadow);
  }
  box(-.48,.49,-.233,.004,.881,.914,window);
  box(-.513,.53,-.253,.022,.916,.924,ivory);
  for(let i=0;i<10;i++){
    const x=-.46+.082*i;
    box(x,x+.005,-.015,.02,.851,1.039,steel);
  }
  // Shallow crown of the roof and the projecting eave.
  let point;
  for(let i=0;i<=6;i++){
    const t=i/6,y=-.295+t*.314,z=1.059-.036*(2*t-1)**2;
    const a=[-.537,y,z],b=[.416,y,z];
    if(i){
      face(point[0],point[1],b,a,[0,.4*(2*t-1),.946],slate);
      tube(point[1],b,.003,slate,null,4);
    }
    point=[a,b];
  }
  box(-.545,.416,-.164,-.151,1.059,1.066,grey);
  for(let i=0;i<12;i++){
    const x=-.268-.012*i;
    box(x-.016,x,.016,.038,.841,.92-.0065*i,pale);
  }
  for(let i=0;i<7;i++)box(.444,.485,.029+i*.011,.035+i*.011,.84,.8415,pale);
  for(let i=0;i<6;i++)box(-.33+.119*i,-.278+.119*i,.107,.113,.84,.8415,ivory);
  box(-.494,-.098,.044,.056,.843,.853,grey);
  const plaque=F.at(.286,.136,.842,Math.PI);
  plaque.box(-.084,.084,0,.021,0,.053,black);
  plaque.plane(-.081,.081,-.001,.003,.05,ivory);
  for(let i=0;i<4;i++)plaque.plane(-.069+.036*i,-.046+.036*i,-.002,.016,.037,grey);
  for(const x of [-.614,.614]){
    for(const y of [-.33,.173])tube([x,y,.754],[x,y,1.255],.0016,edge,null,4);
    tube([x,-.33,1.255],[x,.173,1.255],.0016,edge,null,4);
  }
  for(const y of [-.33,.173])tube([-.614,y,1.255],[.614,y,1.255],.0016,edge,null,4);
}

// Match the entrance mat and the adjoining finish to the revised
// walls. The names, grid, plan labels and other rooms survive floor mode.
export function airlockRooms(rooms) {
  return rooms.map(room=>{
    const [x,t]=centre(room);
    if(room.finish==="navy" && near(x,42.226) && near(t,1.55))
      return {...room,coords:[[inside,-.748],[outside,-.748],[outside,returnWall],[inside,returnWall]].map(v=>coord(...v))};
    if(room.finish!=="speckle" && room.finish!=="terraceBoards")return room;
    const coords=room.coords.map(p=>{
      const [u,v]=plan(p);
      if(u>36.55 && near(v,-.60))return coord(u,back);
      return p;
    });
    return {...room,coords};
  });
}

const lights=[];
for(const x of [37.36,39.703]){
  for(const t of [-.415,.843,2.604])lights.push([x,t,2.944,2.11]);
}
lights.push([42.288,.568,2.72,1.87]);
export const airlockLights=lights;
