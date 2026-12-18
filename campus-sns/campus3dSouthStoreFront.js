import { objectFrame } from "./campus3dJoinery.js";
import { shopFace } from "./campus3dShop.js";
import { shopBays, shopLeaves, shopGlass, shopHead, shopPiers, shopVents, storeAngle, storeXY, pierBack } from "./campus3dSouthStorePlan.js";
import { SHOP_PANE, SHOP_SASH, SHOP_BRICK, SHOP_LINTEL, storeColor } from "./campus3dSouthStoreMaterials.js";

const metal=v=>storeColor(v,SHOP_SASH);
const light=metal(0xebece9),silver=metal(0xc4c6ca),reveal=metal(0x737274),rubber=metal(0x3f3b3a);
const stone=storeColor(0xa7a59c,SHOP_LINTEL),paint=storeColor(0xb8b5a8,SHOP_LINTEL);

function leaves(F,V,a,b) {
  const x=shopGlass,h=shopHead;
  const w=(b-a)/shopLeaves;
  const pane=storeColor(0xe1ebe7,SHOP_PANE);
  // Both sides read the same sheet. Double glazing here formerly blended
  // the grey sky twice and veiled the tables behind the shop window.
  V.face([x,a,.043],[x,b,.043],[x,b,h],[x,a,h],[1,0,0],pane);
  F.box(x-.054,x+.054,a,b,.019,.036,reveal);
  F.box(x-.037,x+.034,a,b,.036,.102,silver);
  F.box(x-.037,x+.034,a,b,h-.061,h-.006,silver);
  F.box(x-.048,x+.05,a,b,h-.013,h+.012,rubber);
  for(let i=0;i<=shopLeaves;i++){
    const y=a+w*i;
    const l=y-(i ? .05 : .012),r=y+(i===shopLeaves ? .012 : .05);
    F.box(x-.028,x+.028,l-.005,r+.005,.099,h-.05,reveal);
    F.box(x-.036,x+.035,l,r,.045,h-.015,i%2?silver:light);
    if(!i||i===shopLeaves)continue;
    const joint=i%2 ? .004 : .009;
    F.box(x-.038,x+.037,y-joint,y+joint,.047,h-.016,i%2?reveal:rubber);
    F.box(x+.035,x+.038,l,l+.008,.05,h-.018,light);
    if(i%2===0){
      for(const z of [.211,1.957])
        F.tube([x-.038,y,z],[x-.038,y,z+.079],.01,silver,reveal,6);
    }
  }
}

// IMG_0728 37.20, 40.58, 56.00. Two different prohibition symbols. The
// second has a diagonal spray. Omit the illegible small print.
function notices(F,finishes){
  const board=F.at(98.351,-157.546,1.685,Math.PI*.5);
  const red=metal(0x791f29),ink=metal(0x3e3939),tape=metal(0xad9977);
  board.box(-.222,.222,-.009,0,-.168,.168,tape);
  for(const [i,x] of [-.096,.096].entries()){
    const A=board.at(x,-.01,0);
    A.box(-.089,.089,-.006,0,-.134,.134,light);
    if(!i&&finishes){
      const q=[[-.087,-.008,-.131],[.087,-.008,-.131],[.087,-.008,.131],[-.087,-.008,.131]];
      shopFace({finishes},56,q.map(A.pt),A.world([0,-1,0]));
      continue;
    }
    for(let j=0;j<16;j++){
      const q=j*Math.PI/8,r=(j+1)*Math.PI/8;
      A.tube([.068*Math.cos(q),-.008,.043+.068*Math.sin(q)],
        [.068*Math.cos(r),-.008,.043+.068*Math.sin(r)],.009,red,null,4);
    }
    A.tube([-.049,-.013,.094],[.049,-.013,-.008],.009,red,null,5);
    if(!i){
      A.box(-.05,.048,-.009,-.006,.024,.039,ink);
      for(let j=0;j<2;j++)A.box(.031+j*.012,.036+j*.012,-.01,-.006,.046,.071,ink);
    }else{
      A.box(-.018,.022,-.01,-.006,.033,.081,ink);
      A.tube([.021,-.011,.068],[.036,-.011,.027],.004,ink,null,5);
    }
    for(let j=0;j<2;j++)A.box(-.064,.064,-.008,-.006,-.088+.014*j,-.084+.014*j,ink);
  }
}

export function storeFront(m,f,g,glass,finishes) {
  const F=objectFrame(m,g,storeXY(0,0),storeAngle);
  if(f.storePier!=null){
    const [a,b]=shopPiers[f.storePier];
    F.box(pierBack,98.35,a,b,-.23,shopHead,storeColor(0x7f5043,SHOP_BRICK));
    F.box(pierBack,98.01,a,b,shopHead,2.823,storeColor(0x745349,SHOP_BRICK));
    if(f.storePier===1)notices(F,finishes);
    return;
  }
  const V=objectFrame(glass,g,storeXY(0,0),storeAngle);
  for(const [a,b] of shopBays)leaves(F,V,a,b);
  F.box(97.993,98.387,-164.46,-150.286,shopHead,2.821,stone);
  // Place the grills at the back of the reveal. The jamb occludes a
  // different amount of the black on the outbound and return walks.
  F.box(98.165,98.35,-164.45,-150.287,3.118,3.666,paint);
  let stop=-164.45;
  for(const [a,b] of shopVents) {
    F.box(98.165,98.35,stop,a,2.821,3.118,paint);
    F.box(98.164,98.202,a,b,2.821,3.118,metal(0x121417));
    for(let j=0;j<8;j++)F.box(98.202,98.226,a,b,2.834+j*.036,2.844+j*.036,metal(0x2a2b2e));
    stop=b;
  }
  F.box(98.165,98.35,stop,-150.287,2.821,3.118,paint);
  F.box(98.025,98.091,-164.45,-150.287,shopHead,2.833,light);
}
