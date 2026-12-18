// Physical footprints on the plaza's structural grid. The first edge of a
// seat is its back, as it is in sitPose. A zero angle seat looks along +B.
// Signs and cabinetry show their face on that same first edge, towards -B.
import { toLngLat, toXY } from "./campusCoordinates.js";
import { plazaAB, plazaXY } from "./campus3dTakiSpace.js";
import { gardenEnds } from "./campus3dTakiGardenSteps.js";

export function footprint(x,y,w,d,angle=0) {
  const c=Math.cos(angle),s=Math.sin(angle);
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
    toLngLat(plazaXY(x+(c*w*a-s*d*b)/2,y+(s*w*a+c*d*b)/2)));
}

export function centerOf(it) {
  const xy=it.coords.map(p=>plazaAB(toXY(p))),n=xy.length;
  return xy.reduce(([a,b],[x,y])=>[a+x/n,b+y/n],[0,0]);
}

export function place(kind,style,x,y,w,d,z1,angle=0,z0=0) {
  return {kind,style,coords:footprint(x,y,w,d,angle),z0,z1};
}

// 815915878 14.80 & 15.18 s, cross checked from the west in IMG_0723
// 71.97–72.78 s. Five black square feet, five pairs of chairs. The two
// black circular tops with foot rails are at standing height. Coordinates
// are a perspective fit to the door and the two piers, not a survey.
const pi=Math.PI;
export const cafePendants=[1.62,2.916,4.212,5.508];
export const standTray=[4.23,14.06,1.137];
const backRow=[
  [-.026,.405,-.022],[-.034,.404,.051],[.011,.417,-.072],
  [.021,.423,.049],[-.034,.508,-.124],
];
const frontRow=[
  [.006,.418,.12],[.024,.413,-.065],[.007,.407,.045],
  [.047,.45,-.107],[.020,.556,.116],
];

function cafeLayout(sign) {
  const items=[];
  for(let j=0;j<5;j++){
    const x=1.99+.697*j,y=12.49;
    items.push(place("table","cafePedestal",x,y,.546,.471,.728,pi));
    const [a,b,c]=backRow[j], [e,f,h]=frontRow[j];
    items.push(place("woodchair","cafeBow",x+a,y-b,.516,.493,.804,c),
      place("woodchair","cafeBow",x+e,y+f,.516,.493,.804,pi+h));
  }
  const [tx,ty,tz]=standTray;
  items.push(
    place("table","cafeHigh",2.81,14.035,.514,.514,tz),
    place("table","cafeHigh",tx,ty,.514,.514,tz),
    place("chair","deckSlats",1.205,13.505,.558,.536,.787,-1.212),
    // Only the stack by the door exposes all five backs in 18.94–19.46.
    // Four visible layers in the other stack are a lower bound. Neither
    // stack is a sit target. Both have a single physical footprint.
    {...place("box","shellStack",.552,14.04,.452,.576,.904,-pi/2),stack:4,estimate:true},
    {...place("box","shellStack",.558,14.568,.452,.61,.939,-pi/2),stack:5},
    place("white","cafePier",.513,13.103,.626,1.274,3.49),
    {...place("woodsign","hangingLetters",3.502,13.328,3.19,.038,2.858,pi,2.385),
      text:sign.text,illuminated:true},
    ...cafePendants.map(x=>place("light","brassBell",x,12.78,.346,.346,3.46,0,2.175)),
    // Front stainless worktop steps down at the two showcases. The low
    // wheeled return is visible in profile at 15.40 and 18.36.
    place("layered","cafeBar",.713,9.334,.8,1.62,1.15,pi),
    place("layered","cafeBar",2.387,9.78,2.548,.736,1.153,pi),
    place("layered","cafeBar",5.021,9.78,2.72,.736,.958,pi),
    place("box","cafeCart",.712,10.812,.844,1.072,1.531,-pi/2),
    place("box","cafeBin",1.704,10.408,.37,.37,.807),
    place("hotcase","pastryGlass",5.17,9.797,1.39,.56,1.382,pi,.958),
    place("register","cafeTill",3.373,9.793,.435,.35,1.54,pi,1.153)
  );
  return items;
}

// The opening in the west façade and the interior must agree. Follow
// the rails in IMG_0723 01:03.46: the two leaves retract behind sidelights.
// The original host derives its window coordinates along a slightly skew
// edge. Interpolate on that edge to retain the survey's horizontal offset.
// West-facing reading windows. IMG_0406 at 190.81 s, projected back
// onto A=0 using both corners of the wing. The north jamb reads B=11.12
// from outside and about 11.2 from inside (IMG_0723 164.15 and 173.76).
export const readingWindows=[[7.116,11.155],[.709,4.757]];
const westStart=15.023,westEnd=16.85,head=2.438;
function westWall(w){
  if(w.kind==="wall" && w.z0===2.6)return {...w,z0:2.858};
  if(w.kind!=="ext" || w.doors?.[0]?.[1]!==4.2 || w.wins?.length!==6)return w;
  const y=plazaAB(toXY(w.coords[0]))[1];
  const a=y-westEnd,b=y-westStart;
  return {...w,doors:[[a,b],...w.doors.slice(1)],
    wins:[w.wins[0],[b,5.77,0,2.89],[a,b,0,head],[a,b,head,2.89],[1.03,a,0,2.6],w.wins[5]],
    transomTop:2.89};
}

// IMG_0723 at 385.84. The upper part of the shell continues over the
// service corridor. The glazing stops at the corner of the light well.
// Keep the overhang intact and return the head of the wall to the facade.
function courtReturn(f){
  const c=f.coords;
  if(!f.glassSides?.[8] || !c[9])return f;
  const [a,b]=[c[8],c[9]].map(p=>plazaAB(toXY(p)));
  if(Math.hypot(a[0]-20.95,a[1]-36.29)>.05 || Math.hypot(b[0]-27.67,b[1]-40.59)>.05)return f;
  return {...f,shellReturns:{8:{end:(25.52-a[0])/(b[0]-a[0]),base:-.35}}};
}

export function plazaShell(src){
  const f=gardenEnds(courtReturn(src));
  const door=f.windows?.find(w=>w.kind==="autodoor" && w.top===2.3 &&
    Math.abs(centerOf(w)[1]-16.19)<.035 && Math.abs(centerOf(w)[0])<.16);
  if(!door)return f;
  const [p,q]=door.coords.map(c=>plazaAB(toXY(c)));
  const edge=y=>toLngLat(plazaXY(p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]),y));
  const ends=[edge(westStart),edge(westEnd)];
  return {...f,windows:f.windows.map(w=>{
    if(w===door)return {...w,coords:ends,top:head};
    if(w.kind!=="glass")return w;
    const [x,y]=centerOf(w);
    if(Math.abs(x)>.16)return w;
    const other=w.bottom===3.37 && w.top===6;
    if(other || w.bottom===3.89 && w.top===5.98){
      const [lo,hi]=readingWindows[other?1:0];
      return {...w,coords:[edge(lo),edge(hi)],bottom:3.89,top:5.98};
    }
    if(w.bottom===2.3 && Math.abs(y-16.19)<.036)return {...w,coords:ends,bottom:head};
    if(w.rows?.[0]!==2.3)return w;
    if(Math.abs(y-14.1)<.045)return {...w,coords:[w.coords[0],ends[0]],rows:[head]};
    if(Math.abs(y-17.78)<.045)return {...w,coords:[ends[1],w.coords[1]],rows:[head]};
    return w;
  })};
}

// Outer half of the B1 vestibule. Still a terrace face for the terrain
// cut and collision, with a single clear opening in its fixed glazing.
export function plazaRecess(f){
  const panel=f.faces?.[2];
  if(!panel?.auto || panel.glass!==3.4 || panel.doors?.length!==1)return f;
  // The west jamb stands beside the upper indoor flight. Its outside
  // face is exposed, so no soil skirt is needed beyond the wall.
  return {...f,faces:f.faces.map((fc,i)=>fc===panel?
    {...fc,motif:"plazaEntry",rows:[],doors:[[.26,.74]]}:
    i===3 && fc?.wall?{...fc,returnDepth:.3}:fc)};
}

// Two task chairs use the exact same pivot for drawing, picking and walking.
export const welcomeChairs=[20.56,21.59];
export function receptionPosition(it){
  if(it.kind!=="seat")return it;
  const [x,y]=centerOf(it);
  if(Math.abs(x-24.027)>.03 || y<20.4 || y>21.75)return it;
  return place("chair","welcomeTask",24.03,welcomeChairs[y<21?0:1],.488,.492,.882,-pi/2);
}

function coffeePosition(it){
  if(it.style==="entryRib")return {...it,coords:footprint(1.374,15.956,1.612,2.254,-pi/2)};
  if(it.kind==="coffee"){
    const machine=it.style==="espressoBar";
    return {...it,coords:footprint(machine?3.011:3.682,8.292,machine?.804:.304,.418,pi)};
  }
  return it;
}

export function cafePlan(f) {
  const {items}=f;
  const sign=items.find(i=>i.style==="hangingLetters");
  // Match the original eight-table arrangement only. Edited furniture,
  // including changes to the number of chairs, belongs to the editor.
  if(!sign || items.filter(i=>i.style==="cafeBow").length!==16 ||
    items.filter(i=>i.style==="cafePedestal").length!==8)return f;
  const replace=new Set(["cafePedestal","cafeHigh","cafeBow","brassBell","pastryGlass"]);
  const keep=i=>i!==sign && !replace.has(i.style) &&
    !(i.style==="cafeBar" && i.z1>.9) && i.kind!=="register";
  return {...f,takiCoffee:true,items:items.filter(keep).map(coffeePosition).concat(cafeLayout(sign)),
    walls:f.walls?.map(westWall)};
}
