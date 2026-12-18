// The first three stands share a double-sided, stepped centre. Their low
// rounded ends carry the products seen from the two long perimeter aisles.
import { islandModel, freshStock, fruitCaseModels } from "./campus3dTokyuFruitCase.js";
import { festiveModels, arrangeSeasonal } from "./campus3dTokyuSeasonal.js";
import { greenTableModels, arrangeGreenTable } from "./campus3dTokyuGreenTables.js";
import { produceCrateModels } from "./campus3dTokyuVegetables.js";
import { saladDeck, saladStock } from "./campus3dTokyuSaladCase.js";

function rounded(x,y,z,w,d,r,steps=4) {
  const p=[];
  for(let j=0;j<4;j++) {
    const cx=x+(j===0||j===3?1:-1)*(w*.5-r),cy=y+(j<2?1:-1)*(d*.5-r);
    for(let i=0;i<=steps;i++) {
      const a=(j+i/steps)*Math.PI*.5;
      p.push([cx+r*Math.cos(a),cy+r*Math.sin(a),z]);
    }
  }
  return p;
}

// Keep the contact border, plinth and collision geometry coincident. The
// long vegetable case has chamfered bumpers, the round case has a true arc.
export function produceFootprint([a,b,,d],stock) {
  const [w,h,r,n]=["oranges","apples"].includes(stock)?[2.77,1.87,.515,6]:
    stock==="roots"?[1.79,3.201,.111,1]:stock==="vegetables"?[3.668,1.82,.109,1]:
      stock==="dry"?[1.797,2.345,.061,1]:[2.78,1.624,.198,4];
  return rounded(w/2,h/2,0,w,h,r,n).map(([x,y])=>
    a.map((v,i)=>v+(b[i]-v)*x/w+(d[i]-v)*y/h));
}

function citrusBag(m) {
  const n=m.detail?13:7;
  for(let j=0;j<2;j++)for(const s of [-1,1])for(const t of [-1,1]){
    const z=.22+j*.344+.026*sinPhase(j,s,t);
    const x=.195*s+.022*t*j,y=.199*t+.021*s;
    m.oval(x,y,z,.205,.203,.179,(s===t)!==Boolean(j)?1:2,m.detail?9:6,m.detail?6:3);
    if(m.detail)m.oval(x+.031,y+.015,z+.173,.038,.034,.016,"#9a7b31",7,3);
  }
  const profile=[[.016,.269],[.135,.414],[.323,.49],[.496,.485],[.662,.444],[.746,.357],[.836,.136],[.991,.296]];
  m.loft(profile.map(([z,r],k)=>m.ring(.012,.035*z,z,r,r*.981,n,k*.118)
    .map(([x,y,h],i)=>[x+.026*sinPhase(i,k,3),y+.028*sinPhase(k,i,1),h+(k===7?.07:.025)*sinPhase(k,i,2)])),
  "clear");
  m.turned(.013,.033,[[.811,.145],[.841,.136]],"#dd9c34",8);
  if(m.detail){
    for(let i=0;i<7;i++){
      const a=i*2.39996;
      m.tube([[.461*Math.cos(a),.449*Math.sin(a),.52],[.334*Math.cos(a),.314*Math.sin(a),.717],
        [.123*Math.cos(a),.143*Math.sin(a),.828]],.011,"clear",3);
    }
    m.box(-.015,-.465,.321,.273,.014,.192,"#f9f6e9");
    m.box(-.013,-.476,.447,.265,.012,.055,"#d49952");
    for(let j=0;j<6;j++)m.box(-.109+.035*j,-.477,.339,.012,.013,.073,"#664330");
  }
}
function sinPhase(j,s,t) {
  return Math.sin(j*1.719+s*4.23+t*4.75);
}
function onion(m) {
  m.turned(0,0,[[.03,.18],[.12,.347],[.42,.485],[.63,.462],[.793,.315],[.95,.089]],1);
  m.turned(.011,0,[[.861,.083],[.994,.043]],"#9a6038",6);
  if(m.detail)for(let k=0;k<6;k++){
    const a=k*Math.PI/3;
    m.tube([[.238,.18],[.405,.225],[.488,.422],[.463,.626],[.311,.801],[.083,.915]].map(
      ([r,z])=>[r*Math.cos(a),r*Math.sin(a),z]),.009,2,4);
  }
}
export const produceModels={
  ...fruitCaseModels, ...festiveModels, ...greenTableModels, ...produceCrateModels,
  roundStand:{size:[2.77,1.87,1.4],draw:m=>islandModel(m,true,rounded)},
  fruitStand:{size:[2.78,1.624,1.4],draw:m=>islandModel(m,false,rounded)},
  saladStand:{size:[2.78,1.624,1.4],draw:m=>islandModel(m,false,rounded,saladDeck)},
  wrappedFruit:{size:[1,1,1],draw:citrusBag},
  onion:{size:[1,1,1],draw:onion}
};

export function arrangeProduce(args) {
  switch(args.it.stock) {
    case "dry":return arrangeSeasonal(args);
    case "cabbage":return saladStock(args);
    case "vegetables":case "roots":return arrangeGreenTable(args);
    default:return freshStock(args);
  }
}
