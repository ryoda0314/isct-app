import { toLngLat } from "./campusCoordinates.js";
import { plazaXY } from "./campus3dTakiSpace.js";
import { place, centerOf } from "./campus3dTakiLayout.js";

const pi=Math.PI;
const chairTypes={
  spindle:["spindles",0xd7ba8c,0xd3bd9e],
  pearl:["backs",0x9b9ea1,0x9a9d9e],
  charcoal:["backs",0x323131,0x323439,0x353631],
  red:["backs",0x9b5146,0x493f37,0x964e40],
  maple:["spade",0xc2a074,0x8d7663],
  sand:["spade",0xb4966b,0x645144],
  pale:["spade",0xd9bf87,0xd6bb83,0xeeeae3],
  steel:["spade",0xa8865b,0x5b5551,0x292723],
  chestnut:["spade",0x9f5240,0x755d52],
  rust:["spade",0x653e32,0x342f2f,0x683c2e],
  slate:["spade",0x3a3934,0x323231,0x33312f],
  ivory:["backs",0xd8d6cf,0xdcdcd3,0xe8e5dd]
};

// From the balcony (1081 1.862, 2.185), then from either side of the
// column in 0723 254.92, 408.56–412.41 and 421–423. Top numbers count
// individual seat frames, including ones used to hold a bag in the film.
// Table centre, then each chair's finish, direction, setback and rotation.
export const readingGroups=[
  [5.328,22.568,[["spindle",16,.699,4],["charcoal",83,.635,-5],
    ["pearl",146,.683,3],["spindle",-79,.619,-3]]],
  [6.194,25.055,[["rust",9,.641,3],["pale",103,.632,1],
    ["slate",-168,.673,7],["maple",-77,.638,-3]]],
  [3.108,25.034,[["slate",48,.731,-6],["chestnut",122,.692,4],
    ["charcoal",-148,.69,-1],["sand",-55,.666,3]]],
  [5.126,27.244,[["steel",51,.732,-1],["spindle",143,.66,-6],
    ["ivory",-131,.632,6],["spindle",-35,.652,5]]],
  [2.572,22.638,[["red",103,.708,1],["charcoal",-159,.685,-3],
    ["spindle",-57,.627,6],["spindle",14,.63,-4]]]
];
export const standingTop=[7.745,27.369];

export function discDesk(style,x,y,r,z1,variant){
  const coords=Array.from({length:20},(_,j)=>{
    const t=pi*j/10;
    return toLngLat(plazaXY(x+r*Math.cos(t),y+r*Math.sin(t)));
  });
  return {kind:"table",style,coords,z0:0,z1,variant,r};
}
export function oldGroup(it){
  const [x,y]=centerOf(it);
  if(it.kind==="table" && it.coords.length===20 && (x<7 || x<9 && it.z1>1))return true;
  if(it.kind==="woodchair" && !it.style && x<7.1 && y>21 && y<28.3)return true;
  return it.kind==="white" && Math.abs(it.z1-1.6)<.02 && x<6 && Math.abs(y-21.46)<.21;
}

export function groupPlan(){
  const list=[];
  readingGroups.forEach(([x,y,chairs],j)=>{
    list.push(discDesk("crossTable",x,y,.441,.722,j));
    for(const [key,angle,d,delta] of chairs){
      const t=angle*pi/180,[style,back,seat,leg]=chairTypes[key];
      const h=style==="spindles"?.843:style==="backs"?.782:.764;
      list.push({...place("woodchair",style,x+d*Math.sin(t),y-d*Math.cos(t),
        .451,.478,h,t+delta*pi/180),back,seat,leg,group:j});
    }
  });
  list.push(discDesk("standingCross",...standingTop,.403,1.011,5));
  // At the inner wall there are two individual glass-front booths,
  // left of the library doors (0723 414.758 and 419.96).
  const angle=Math.atan2(2.38,7.07);
  for(let i=0;i<2;i++)list.push({...place("box","booth",1.038+i*1.107,
    19.51+i*.373,1.141,1.274,2.251,pi+angle),variant:i});
  list.push(place("box","readingFan",.366,23.36,.286,.304,.712,1.821));
  return list;
}

const xy=(a,b)=>toLngLat(plazaXY(a,b));
export function passage(){
  const line=(x,y,a,b)=>({kind:"wall",coords:[xy(x,y),xy(a,b)],t:.101});
  return [
    {...line(.033,20.88,.033,23.628),doors:[[.578,2.161]]},
    line(-.628,21.407,.033,21.407),line(-.628,23.092,.033,23.092),
    {...line(-.627,20.889,-.627,23.597),hardware:"library",doors:[[.597,2.129,"left"]]}
  ];
}
