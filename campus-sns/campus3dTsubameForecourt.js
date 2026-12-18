// W5, south approach under the terrace. Coordinates in the dining
// survey frame, but elevations here start at the entrance (28.55 m).
// See IMG_1078 13.500, 17.567, 24.567, 227.367, 229.800 and 233.200.
import { angle, coord, east, place, plan } from "./campus3dTsubameGrid.js";
import { objectFrame } from "./campus3dJoinery.js";
import { handrailBoundary, serviceEnd, serviceFace, serviceFixtures, streetEdge } from "./campus3dTsubameStreet.js";
import { loadingRails, loadingSupport } from "./campus3dTsubameLoading.js";
import { steppedSquare } from "./campus3dTsubamePlaza.js";
import { entrancePiers, apronCap, apronLampRows, apronLights, apronX, balcony, gridPitch, pierTies, stairPier } from "./campus3dTsubameBalcony.js";
import { classroomGallery, classroomShell, returnAt, shell, westAt } from "./campus3dTsubameClassrooms.js";
import { landingFace, liftCentre, liftLandings } from "./campus3dTsubameLift.js";
import { fascia, shopStart, shopEnd, storeEast, storeFixtures, storeFootprints, storeOpening, storeWalls } from "./campus3dTsubameShop.js";
import { GALVANIZED, LAMP, MATTE, PAINT, PANEL, PLANK, STEEL, paint } from "./campus3dTsubameFinish.js";
import { lettering } from "./campus3dTakiLetters.js";

const foot=28.55;
const street=([x,y])=>coord(x,y);
const path=p=>p.map(street);
const close=(a,b)=>Math.abs(a-b)<.025;
const standX={"w5-sign-ab-tsubame":43.931,"w5-sign-ab-shop":44.785,"w5-sign-ab-bike":47.91};
// The camera crosses the left leaf at 241.833. The turn on the
// approach and the grid line under X11 constrain the facade from
// opposite sides. The south wing stops short of the west lift bank.
const jamb=36.477,returnX=39.086,touch=38.278;
const corner=-10.817,turn=45.504;
const piers={
  "w5-col-747":entrancePiers[0],
  "w5-col-828":entrancePiers[1],
  "w5-col-897":entrancePiers[2],
};
// In addition to the three entrance piers, a fourth one is behind
// the landing. The two bends of its pipe are seen from both sides
// (1078 24.567, 54.533–56.167, 218.300–222.800).
export { stairPier };

function pierCore(){
  const {x,y,half:r}=stairPier;
  return place("box",x,y,2*r-.014,2*r-.014,0,stairPier.cap,{w5Pier:true});
}
const steel=paint(0xb9bbbc,STEEL),rim=paint(0xd4d2ce,STEEL),dark=paint(0x514e4b,STEEL);
const tile=paint(0xd1cbbf,PANEL),post=paint(0xbfbdb6,PAINT),kick=paint(0xb8b5ac,PAINT);
const ceiling=paint(0x928e87,GALVANIZED),board=paint(0xc9c6c1,MATTE);
const bulb=paint(0xfffce3,LAMP);
export const courtGuideColor=raised=>raised?paint(0xfffadd):paint(0xf2efba);

// Trim the return round the shop. The old overlap of w5-base and
// w5-east hid a solid wall directly behind the customer entrance.
function outline(ring) {
  return ring.flatMap(point=>{
    const [x,y]=plan(point);
    if(close(x,33.9) && y< -4.97)return [];
    if(close(x,38) && close(y,-7.804))return [coord(jamb,-7.005)];
    if(close(x,38) && close(y,-5.5))return [coord(jamb,-5.5)];
    if(close(x,40) && close(y,-5.5))return [coord(returnX,-5.5)];
    if(close(x,40) && close(y,-7.0))return [coord(returnX,-7.005)];
    if(close(x,43.3) && close(y,-7.0))return path([[43.30,-.4],[storeEast,-.4],[storeEast,-7.005]]);
    if(close(x,26) && close(y,-5))return [coord(26,-7.005)];
    if(close(x,26) && close(y,-6.5))return path([[26,-7.048],[returnAt-.09,-7.048],
      [returnAt-.09,shell],[westAt+.09,shell]]);
    if(close(x,-29.38) && close(y,-6.5))return [coord(-36.282,-1.50)];
    return [point];
  });
}
// IMG_1078 233.200. Enter to the right of the closed leaf. The left
// partition runs up to the lift lobby, without an intervening corner.
const shiftLeft=p=>{
  const [x,y]=plan(p);
  return coord(x+jamb-38,y);
};
function foyerWalls(w) {
  if(w.kind==="ext"){
    const p=outline(w.coords);
    const i=p.findIndex(q=>close(plan(q)[0],storeEast) && plan(q)[1]< -6.9);
    if(i<0)return [{...w,coords:p}];
    return [{...w,coords:[...p.slice(0,i+1),coord(shopEnd,-7.005)]},
      {...w,coords:[coord(shopStart,-7.005),...p.slice(i+1)]}];
  }
  const [x,t]=plan(w.coords[0]);
  if(w.kind==="glass" && w.auto && close(x,38)){
    if(close(t,-5.45))return [{...w,coords:path([[jamb,-5.45],[returnX,-5.45]]),
      doors:[[1.201,2.403]],motif:"w5Entry",doorHeight:2.487}];
    if(close(t,-3.6))return [{...w,coords:path([[jamb,-3.723],[returnX,-3.723]]),
      doors:[[1.254,2.496]],motif:"w5Entry",doorHeight:2.487}];
  }
  if(w.kind!=="wall")return [w];
  if(close(t,-5.499) && close(x,38) && w.doors){
    return [{...w,coords:path([[jamb,-5.5],[jamb,-.406]]),
      auto:true,motif:"w5Access",doorHeight:2.119,retractRight:.039}];
  }
  if(close(x,40) && close(t,-5.5))
    return [{...w,coords:path([[returnX,-5.5],[returnX,-.4],[40,-.4]])}];
  if(close(x,37.6) && close(t,-.4) && close(plan(w.coords[1])[0],38))return [];
  if(close(x,35.6) && close(t,-3.6))return [{...w,coords:w.coords.map(shiftLeft)}];
  return [w];
}
function approachSign(f,x){
  const tall=f.id==="w5-sign-ab-bike";
  const style=tall?{width:.462,height:1.013,z:.207,tilt:4,thickness:.066,legs:1,
    texts:[{...f.texts[0],x:.231,y:.253,h:.081,c:"#262523"}]}:
    {tilt:12,z:.206,thickness:.023,legs:2,texts:f.texts.map((t,i)=>({...t,
      y:f.id==="w5-sign-ab-tsubame"?[.657,.092][i]??t.y:[.662,.544,.106][i]??t.y}))};
  return {...f,...style,elev:foot+(tall?.056:0),lit:true,courtStand:tall?"bike":"fold",
    coords:[coord(x,tall?-9.424:-8.849)],bearing:tall?159:151};
}
function southFeature(f){
  if(Object.hasOwn(piers,f.id)){
    // Inset the coarse shell. The concrete finish is drawn by
    // lowerPiers. Coincident faces flicker blue at dusk.
    const [x,y,half]=piers[f.id],d=half-.009;
    return {...f,coords:path([[x-d,y-d],[x+d,y-d],[x+d,y+d],[x-d,y+d]])};
  }
  if(f.id==="w5-east")return serviceEnd(f);
  if(f.id==="w5-base"){
    const windows=f.windows.filter(w=>w.kind!=="door" || !close(plan(w.coords[0])[0],29.3))
      .map(w=>w.kind==="opening" && close(plan(w.coords[0])[0],38.05)?
        {...w,coords:path([[jamb+.05,-5.5],[returnX-.05,-5.5]])}:w);
    windows.push(storeOpening());
    return {...f,coords:outline(f.coords),windows:classroomShell(windows),
      letters:f.letters?.filter(w=>w.text!=="W5")};
  }
  if(f.id==="w5-1f-floor")return {...f,courtEntrance:true,coords:outline(f.coords),
    walls:[...f.walls.flatMap(foyerWalls),handrailBoundary(),...loadingRails(),...storeWalls()],
    rooms:f.rooms?.map(r=>{
      if(r.name==="多目的トイレ")return {...r,coords:r.coords.map(shiftLeft)};
      if(r.name==="玄関 1 の風除室・廊下")return {...r,
        coords:path([[jamb,-5.5],[returnX,-5.5],[returnX,-.4],[jamb,-.4]])};
      if(r.name==="EV ホール")return {...r,
        coords:path([[jamb,-.4],[42.93,-.4],[42.92,3.5],[39.42,3.5],[39.42,2.73],[jamb,2.73]])};
      return r;
    }),
    items:[...f.items.filter(it=>!(it.kind==="dlight" && plan(it.coords[0])[1]< -8))
      .map(it=>{
        const [x,t]=plan(it.coords[0]);
        if(t<-.59 && t> -3.59 && x>35.6 && x<38)return {...it,coords:it.coords.map(shiftLeft)};
        return it;
      }),pierCore(),...storeFootprints()]};
  if(f.id==="w5-g-1f")return {...f,coords:f.coords.map(p=>{
    const [x,y]=plan(p);
    return close(y,-7.60)?coord(x,-6.91):p;
  })};
  if(f.id==="w5-pave-1f"){
    const coords=outline(f.coords);
    return {...f,coords,pavingBearing:162.5,pavingHost:"w5-g-1f",pavingLift:.014};
  }
  // IMG_1375, 232.000 / 236.833 / 237.967 resolve the two bends.
  if(f.id==="w5-tactile-1")return {...f,courtGuide:true,coords:path([[turn,-14.717],[turn,corner]])};
  if(f.id==="w5-tactile-2")return {...f,courtGuide:true,coords:path([[touch,-5.743],[touch,corner],[turn,corner]])};
  if(f.id==="w5-sign-1f-x10")return {...f,lit:true,width:.412,height:.124,
    coords:[coord(34.963,-9.409)],z:1.461,face:"#bdb9ad",thickness:.003,
    texts:[{t:"Tsubame Terrace",x:.199,y:.019,h:.031,c:"#31302d",a:"c"},
      {t:"2F",x:.336,y:.061,h:.04,c:"#33312c",a:"c"}],
    icons:[["arrowUL",.012,.031,.065,"#302d25"]]};
  if(Object.hasOwn(standX,f.id) && f.texts?.length)return approachSign(f,standX[f.id]);
  return f;
}
export function forecourtPlan(features,preparePaving){
  const f=features.find(q=>q.id==="w5-1f-floor");
  // Only adapt the surveyed shape. A user-edited outline remains in
  // control, and a previously prepared plan passes through unchanged.
  if(!f || f.courtEntrance || !f.coords.some(p=>close(plan(p)[1],-7.804)))return features;
  const ground=features.find(q=>q.id==="w5-east")?.groundRef;
  const detail=features.map(q=>q.id.startsWith("w5r-col-")?loadingSupport(q,ground):southFeature(q));
  const square=steppedSquare(liftLandings(detail),preparePaving);
  return [...square,...streetEdge(square)];
}

// The sign face still uses the map’s type and text renderer. Build
// the folding frames and the weighted cycle sign in their own axes.
export function courtStand(m,f,g){
  const [x,y]=plan(f.coords[0]);
  const A=objectFrame(m,g,east(x,y),(180-f.bearing)*Math.PI/180);
  const h=f.height,a=f.tilt*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  const w=f.width*.5;
  const front=(x,y,depth=.005)=>[x,y*s-depth*c,f.z+y*c+depth*s];
  const draw=(u,v,b,d,r,col)=>A.tube(front(u,v),front(b,d),r,col,null,7);
  for(const k of [-1,1])draw(k*w,-.007,k*w,h+.007,.011,steel);
  for(const k of [0,h])draw(-w,k,w,k,.011,steel);
  if(f.courtStand==="bike"){
    const black=paint(0x343336),white=paint(0xe6e3d7),red=paint(0xa03132);
    A.box(-.266,.266,-.127,.324,0,.21,black);
    A.box(-.234,.234,-.081,.278,.21,.254,dark);
    for(const x of [-.214,.214])A.box(x-.025,x+.025,-.115,.302,.02,.052,dark);
    function hoop(x,y,r,t,col,z) {
      for(let j=0;j<28;j++){
        const p=i=>front(x+r*Math.cos(i*Math.PI/14),y+r*Math.sin(i*Math.PI/14),z);
        A.tube(p(j),p(j+1),t,col,null,5);
      }
    }
    const panel=(a,b,c,d)=>A.face(front(a,b),front(c,b),front(c,d),front(a,d),[0,-1,0],dark);
    panel(-.212,.371,.212,.956);
    for(const k of [-1,1])hoop(k*.081,.636,.048,.006,white,.011);
    const shape=[[-.081,.636],[-.028,.715],[.022,.64],[.052,.717],[.081,.636]];
    for(let j=1;j<shape.length;j++)A.tube(front(...shape[j-1],.012),front(...shape[j],.012),.006,white,null,5);
    hoop(0,.672,.153,.013,red,.023);
    A.tube(front(-.1,.772,.024),front(.1,.572,.024),.012,red,null,6);
    return;
  }
  for(const k of [-1,1]){
    const u=k*(w-.011);
    A.tube(front(u,h),[u,.456,.013],.012,steel,steel,8);
    A.tube(front(u,0),[u,-.041,.013],.012,rim,steel,8);
    A.tube([u,-.061,.02],[u,.486,.02],.014,steel,null,6);
    A.tube([u,.023,.345],[u,.371,.345],.007,steel,null,6);
  }
  A.box(-w,w,.21,.322,.01,.031,steel);
  if(f.id==="w5-sign-ab-tsubame"){
    draw(-.169,.407,-.059,.358,.009,dark);
    draw(-.059,.358,.024,.47,.009,dark);
    draw(.024,.47,.097,.346,.009,dark);
    draw(.024,.46,.101,.434,.009,dark);
    A.tube(front(.026,.517,.012),front(.026,.517,.015),.033,dark,dark,12);
    for(let i=0;i<4;i++){
      const x=-.246+i*.069,y=.389-i*.057;
      draw(x,y,x+.069,y,.005,dark);
      draw(x+.069,y,x+.069,y-.057,.005,dark);
    }
  }
}

// Keep the exterior with the W5 floor so it streams and cuts with it.
export function forecourtFixtures(m,g0,cut,glazing) {
  const F=objectFrame(m,g0,east(0,0),angle);
  lowerPiers(F);
  lowerWalls(F);
  classroomGallery(F,objectFrame(glazing,g0,east(0,0),angle),cut);
  storeFixtures(F,cut);
  serviceFixtures(F,cut);
  lobby(F,cut);
  tactile(F);
  if(!cut)lowerCeiling(F);
}

// Follow the map markings with raised guides. Their top surface is 8 mm
// above the brick finish and clears the fine relief in the 2D path.
function tactile(F) {
  const sand=paint(0xf2efb6),top=paint(0xfffccc),groove=paint(0xe9e2a1);
  const z=.026;
  function warning(x,y){
    F.box(x-.149,x+.149,y-.149,y+.149,z-.01,z,sand);
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
      const p=x+i*.057,q=y+j*.057;
      F.tube([p,q,z],[p,q,z+.005],.012,groove,top,6);
    }
  }
  function line(A,L) {
    const n=Math.round(L/.3),d=L/n;
    for(let i=0;i<n;i++){
      const u=i*d+.001,v=(i+1)*d-.001;
      A.box(u,v,-.15,.15,z-.01,z,sand);
      for(const b of [-.1125,-.0375,.0375,.1125])
        A.box(u+.013,v-.013,b-.011,b+.011,z,z+.005,top);
    }
  }
  // The 60 cm warning square is offset a half tile inside the elbow.
  const x=turn,y=-5.933,w=touch+.151;
  line(F.at(touch,corner+.45,0,Math.PI/2),y-corner-.60);
  line(F.at(w+.30,corner),x-w-.45);
  // The ramp changes grade under the last metres of this line.
  // The marking and relief follow the graded surface there.
  line(F.at(x,-11.96,0,Math.PI/2),corner+11.96-.15);
  warning(x,corner);
  for(const s of [touch-.149,touch+.151])for(const t of [corner,corner+.30])warning(s,t);
  for(let i=-2;i<=1;i++)warning(touch+i*.30,y);
}

function lobby(F,cut) {
  // DSCN3679: the brickwork continues through the reveal. DSCN3828:
  // slim stainless surround and low AED case to the right of the lift.
  const floor=paint(0xb4aaa1,PLANK),soffit=paint(0xbab7af),white=paint(0xf4f2ed);
  const {box,tube}=F;
  const edge=returnX-.081;
  const H=cut?1.27:2.93;
  box(jamb+.023,edge,-5.501,-.382,.021,.032,floor);
  box(jamb+.023,39.413,-.385,landingFace+.016,.021,.032,floor);
  box(jamb+.023,jamb+.089,-5.482,-2.603,0,H,tile);
  box(jamb+.023,jamb+.089,-1.596,landingFace,0,H,tile);
  box(edge-.016,edge+.046,-5.44,-.407,0,H,tile);
  // The accessible toilet keeps the original 1 m clear opening.
  for(const t of [-2.621,-1.59])box(jamb+.031,jamb+.113,t-.024,t+.024,.026,2.169,rim);
  box(jamb+.029,jamb+.09,-2.608,-1.595,2.148,Math.max(2.16,H),tile);
  box(jamb+.013,jamb+.111,-2.628,-1.581,2.128,2.169,rim);
  box(jamb+.031,jamb+.105,-2.899,-2.683,1.331,1.544,white);
  tube([jamb+.105,-2.812,1.494],[jamb+.111,-2.812,1.494],.017,dark,dark,8);
  for(const t of [-5.452,-3.724]){
    box(jamb+.013,edge,t-.062,t+.064,.005,.038,steel);
    box(jamb+.013,edge,t-.081,t+.079,2.51,2.672,rim);
  }
  const l=liftCentre-.45,r=liftCentre+.45;
  const y=landingFace;
  box(jamb+.041,l-.03,y-.024,y+.099,.027,H,paint(0xd7d6ce));
  box(r+.298,39.415,y-.024,y+.099,.027,H,paint(0xd7d6ce));
  box(l-.026,l+.012,y-.029,2.892,.026,H,rim);
  box(r-.012,r+.042,y-.029,2.892,.026,H,steel);
  if(!cut){
    box(l,r,2.839,2.884,2.121,2.916,paint(0xe3e2de));
    box(l-.026,r+.042,y-.029,2.877,2.896,2.943,rim);
    box(jamb+.05,l-.03,y-.027,y-.02,.03,.091,steel);
    box(r+.041,39.418,y-.027,y-.02,.03,.091,steel);
    for(const x of [36.93,37.26])
      box(x,x+.003,y-.027,y-.021,.097,2.946,rim);
    box(39.394,39.538,y,3.50,0,2.951,tile);
  }
  // The black recess, the bag and the small red header are separate
  // pieces, just in front of the same rectangle used for the collision.
  box(38.971,39.343,2.266,2.639,.028,.582,white);
  box(39.039,39.286,2.26,2.279,.217,.507,dark);
  box(39.074,39.224,2.25,2.266,.236,.445,paint(0x262936));
  box(39.084,39.112,2.247,2.266,.236,.411,paint(0xb6542a));
  box(38.974,39.341,2.263,2.639,.576,.611,dark);
  box(38.984,39.341,2.467,2.639,.61,.873,white);
  box(38.997,39.329,2.461,2.47,.677,.856,paint(0xdc452d));
  lettering(F.at(39.183,2.456,.732),"AED",.205,.085,white,.014);
  if(cut)return;
  box(jamb,returnX,-5.471,-.404,2.789,2.829,soffit);
  box(jamb,39.417,-.411,landingFace+.007,2.914,2.961,white);
  for(let i=0;i<=8;i++){
    const t=-5.429+i*.604;
    box(jamb+.044,edge,t-.012,t+.012,2.776,2.80,rim);
  }
  for(let i=0;i<=4;i++){
    const s=jamb+.064+i*.596;
    box(s-.012,s+.012,-5.445,-.422,2.776,2.80,rim);
  }
  for(const t of [-4.917,-3.709,-2.501,-1.293,.285,1.495]){
    const z=t>0?2.914:2.788;
    tube([38.277,t,z+.017],[38.277,t,z-.028],.097,steel,bulb,10);
  }
}

function lowerPiers(F){
  const {x,y,half:d,drain:u,bend,rise,high,strap,cap,gap}=stairPier;
  F.box(x-d,x+d,y-d,y+d,0,cap,post);
  const side=y-d,low=side-gap;
  const pipe=[[u,low,.006],[u,low,bend],[u,high,bend+rise]];
  for(let j=1;j<pipe.length;j++)F.tube(pipe[j-1],pipe[j],.066,rim,steel,12);
  for(const h of [.089,1.91,strap,bend-.009,bend+rise]){
    const t=h>bend?high:low;
    F.tube([u,t,h-.014],[u,t,h+.014],.072,steel,null,12);
    if(h<=strap)F.box(u-.019,u+.019,t,side+.007,h-.011,h+.012,dark);
  }
  // Form ties on both broad faces of the column.
  for(const k of [-1,1])for(const row of pierTies){
    const a=x+k*d;
    for(const [t,h] of row)F.tube([a,t,h],[a+k*.002,t,h],.013,steel,dark,7);
  }
  for(const [x,y,d,offset,gap] of entrancePiers){
    F.box(x-d,x+d,y-d,y+d,x>48?.317:.128,apronCap+.026,post);
    F.box(x-d-.003,x+d+.003,y-d-.003,y+d+.003,-.024,x>48?.32:.131,kick);
    // Small pipe with paired straps on the first and last columns.
    if(gap){
      const u=x+offset,v=y-d-gap;
      F.tube([u,v,0],[u,v,apronCap+.005],.06,rim,null,12);
      for(const z of [.38,2.77,4.014]){
        F.tube([u,v,z],[u,v,z+.022],.068,steel,null,12);
        F.box(u-.022,u+.022,v,y-d,z,z+.022,dark);
      }
    }
  }
}
function lowerWalls(F) {
  // The tile return is 1.5 m deep. Keep the opening over the actual
  // pair of auto doors in the floor, including the clear jamb width.
  const y=-7.148,cut=-5.48,h=apronCap+.017;
  const wall=(a,b,z=0,H=h)=>F.box(a,b,y,-6.962,z,H,tile);
  wall(25.99,jamb);
  wall(jamb,returnX,2.85);
  wall(returnX,shopStart);
  wall(shopStart,shopEnd,fascia.head);
  wall(shopEnd,serviceFace+.012);
  F.box(jamb-.153,jamb+.071,y,cut,.007,2.851,tile);
  F.box(returnX-.07,returnX+.11,y,cut,.007,2.851,tile);
  F.box(jamb+.006,returnX-.005,y,cut,2.845,3.046,board);
  F.box(jamb+.004,returnX-.002,cut-.045,cut+.08,2.615,2.85,tile);
  for(let i=0;i<3;i++) {
    const u=y+.29+i*.504;
    F.tube([37.759,u,2.853],[37.759,u,2.838],.061,rim,bulb,10);
  }
  F.box(37.167,38.999,-5.897,-5.58,.015,.026,paint(0x938d80));
  for(let i=0;i<5;i++)F.box(37.168,38.999,-5.871+i*.056,-5.865+i*.056,.026,.028,dark);
  {
    const A=F.at(returnX-.078,-6.079,0,-Math.PI/2);
    A.box(-.049,.049,-.022,.019,1.279,1.459,dark);
    A.box(-.038,.038,-.025,-.021,1.295,1.44,rim);
    A.box(-.026,.026,-.027,-.025,1.32,1.403,paint(0x81ef9c));
  }
  // Raised W5 letters, with the four strokes of the W cast separately.
  function paths(poly,x,z){
    const p=([a,b])=>[x+a*.15,y-.017,z+b*.186];
    for(let i=1;i<poly.length;i++)F.tube(p(poly[i-1]),p(poly[i]),.008,dark,dark,6);
  }
  paths([[0,1],[.24,0],[.50,.91],[.73,0],[1,1]],39.377,1.558);
  paths([[.75,1],[.115,1],[.077,.532],[.446,.617],[.655,.557],[.79,.414],
    [.762,.168],[.59,.013],[.26,0],[.064,.084]],39.569,1.558);
}

function lowerCeiling(F){
  const {x,front,returnEnd,bottom,wall}=balcony;
  const cap=apronCap,z=cap-.035,shade=paint(0x5c5850,STEEL);
  // The day view from the foot of the stair (1375 230.167–231.967)
  // shows the continuous expanded metal across the fittings. Model
  // the transverse rails as bent channels; the fine weave is shaded.
  const panels=(x0,x1,y0,y1)=>{
    F.box(x0,x1,y0,y1,cap,cap+.011,ceiling);
    const pitch=(apronLampRows[1].y-apronLampRows[0].y)/3;
    for(let y=apronLampRows[0].y-pitch/2;y<y1;y+=pitch){
      if(y<=y0+.012)continue;
      F.box(x0,x1,y-.014,y+.014,z,cap,steel);
      F.box(x0,x1,y-.006,y+.006,z-.001,z,shade);
    }
    for(let i=-16;i<=21;i++){
      const h=apronX(i)-gridPitch/2;
      if(h<=x0+.018 || h>=x1-.018)continue;
      F.box(h-.014,h+.014,y0,y1,z+.002,cap,steel);
      F.box(h-.006,h+.006,y0,y1,z+.001,z+.002,shade);
    }
  };
  panels(x+.081,52.87,front+.086,-7.113);
  panels(25.91,x+.082,wall+.049,-7.113);
  F.box(returnEnd,52.882,front,front+.078,bottom,balcony.lip,board);
  F.box(25.94,x,wall+.043,wall+.081,z,cap+.06,steel);
  panels(returnAt,25.91,wall+.049,-6.221);
  for(const [s,t,h] of apronLights){
    F.tube([s,t,h+.094],[s,t,h+.018],.159,steel,bulb,12);
  }
}
