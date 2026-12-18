// Ground floor of South 2, facing the entrance lobby of South 3.
// See s3aed1-1-1 and s3aed1-2-1. The bottom rail is measured from
// the higher alley, the floor object from the lower east door.
import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle } from "./campus3dSouthStorePlan.js";
import { storeColor } from "./campus3dSouthStoreMaterials.js";
import { rearUnits,rearOpenings } from "./campus3dSouthWorkshopPlan.js";
import { condenserFan } from "./campus3dSouthWorkshopServices.js";
import { southPipe } from "./campus3dSouthPipe.js";

const frame=(m,z)=>objectFrame(m,z,[0,0],storeAngle);
const wall=x=>storeColor(x,123),iron=x=>storeColor(x,125),paint=x=>storeColor(x,126);
const slab=wall(0xd0cfc9),edge=wall(0xaaa9a3),stucco=wall(0xe5e3dc);
const sash=iron(0xd2d2cc),silver=iron(0xaaa9a7),pale=paint(0xe6e5dc),ink=paint(0x424549);

export function serviceSash(m,w,z){
  const {i,a,b,bottom,top}=w.rearSash;
  const G=frame(m,z).at(77.146,b,bottom,-Math.PI/2);
  const l=b-a,h=top-bottom,p=l/5;
  G.box(-.037,l+.037,-.051,.186,-.085,.007,sash);
  G.box(-.009,l+.009,.012,.155,h-.059,h,silver);
  for(let k=0;k<5;k++){
    const start=p*k,end=start+p,d=k%2 ? .064 : .098;
    const hue=(i*3+k*7)%9;
    G.box(start+.019,end-.019,d,d+.014,.036,h-.047,
      storeColor(hue>6?0x62727c:hue>3?0x4b535c:0x384752,108));
    G.box(start+.013,end-.013,d-.011,d+.041,.004,.069,sash);
    G.box(start+.014,end-.015,d-.012,d+.011,h-.074,h-.043,sash);
    G.box(start-.016,start+.021,.013,.156,.003,h-.011,pale);
    G.box(start+.018,start+.034,d-.009,d+.036,.04,h-.045,silver);
    if(i>=1&&i<=3 && (k===1||k===4)){
      G.box(end-.083,end-.051,d-.022,d,.272,.398,sash);
      G.box(end-.083,end-.04,d-.029,d-.018,.283,.329,ink);
    }
  }
  G.box(l-.026,l+.014,.01,.156,.006,h-.012,pale);
}

export function serviceFace(m,z){
  const G=frame(m,z);
  for(const {a,b,bottom} of rearOpenings){
    G.box(77.107,77.157,a-.01,b+.01,.205,bottom-.064,slab);
    G.box(77.071,77.12,a+.036,b-.036,bottom-.282,bottom-.217,silver);
    G.box(77.071,77.12,a+.08,a+.151,1.162,bottom-.201,ink);
    G.box(77.057,77.126,b-.036,b+.006,1.749,bottom-.087,edge);
    G.box(77.015,77.143,a-.059,b+.045,bottom-.145,bottom-.087,edge);
  }
  for(let i=0;i<rearOpenings.length;i++){
    const {a,b,top}=rearOpenings[i];
    const north=i?rearOpenings[i-1].a:-170.207;
    G.box(77.038,77.164,b,north,1.147,4.862,stucco);
    G.box(77.071,77.167,a,b,top,4.862,slab);
  }
  G.box(77.038,77.16,-205.19,rearOpenings.at(-1).a,1.147,4.862,stucco);
  G.box(77.021,77.138,-205.19,-170.207,4.862,4.956,sash);
  fittings(G);
}

function fittings(G){
  G.box(76.559,77.15,-187.059,-174.854,.12,1.822,edge);
  G.box(76.546,77.153,-187.071,-174.843,1.785,1.822,slab);
  G.box(76.707,77.12,-181.427,-180.687,1.821,2.551,silver);
  G.box(76.692,76.712,-181.414,-180.703,1.839,2.539,slab);
  G.box(76.674,76.692,-181.182,-181.041,2.358,2.461,ink);
  for(const t of [-183.101,-179.301,-175.435]){
    G.box(76.54,76.563,t-.016,t+.016,.58,1.794,edge);
  }
  for(const z of [2.232,2.324]){
    G.tube([76.946,-187.095,z],[76.946,-174.921,z],.029,silver,ink,7);
  }
  for(const [t,w,h] of rearUnits){
    const A=G.at(77.211,t,1.906,-Math.PI/2);
    const r=w*.5,H=h*.5;
    A.box(-r,r,-.509,-.123,.002,h,pale);
    A.box(-r+.015,r-.012,-.522,-.505,.01,h-.017,sash);
    for(const x of [-r+.069,r-.139])A.box(x,x+.072,-.47,-.152,-.084,.01,silver);
    const fan=Math.min(.227,H-.051);
    condenserFan(A.at(-r+.061+fan,0,0),H,fan);
    A.box(r-.139,r-.019,-.532,-.512,.003,h-.004,pale);
    A.plane(r-.12,r-.034,-.536,h-.108,h-.074,ink);
    for(let k=0;k<8;k++)A.box(-r-.003,-r+.003,-.41,-.199,.069+k*.036,.076+k*.036,ink);
    southPipe(A,[[r-.054,-.22,.119],[r+.06,-.22,.115],[r+.06,-.135,.119],[r+.06,-.11,.32],[r+.062,.007,.341]],.016,pale,.045,6);
  }
}
