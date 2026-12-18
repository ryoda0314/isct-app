// IMG_1138.MOV 1.71, 2.29, 2.68. Count selection buttons rather
// than the packages behind them. Packaging and cap colours are estimates.
import { storeColor } from "./campus3dSouthStoreMaterials.js";
import { machineSpans,machineFront } from "./campus3dSouthApproachPlan.js";

const paint=v=>storeColor(v,126);
const tin=paint(0xb1b1ae),coal=paint(0x242430),seal=paint(0x363637),white=paint(0xe2dfdc);
const blue=paint(0x1f316c),red=paint(0xb23130),brass=paint(0xc89e41),grey=paint(0x6c727b);
const display=paint(0xd2e7fb),green=paint(0x40db33);
const labels=[0x9cb3be,0xb63c3f,0xd5a556,0xf8e7ba,0x84a2bc,0xe7c963,0x506375,
  0x79896a,0xc6dbcc,0x72768f,0xb4808e,0xe2dbd5,0x504b48].map(paint);
const assortment=[
  [[12,3,2,10,1,10,4,4,6,1,1,3],[4,4,0,7,7,5,5,5,7,7,11,2],[4,4,0,4,2,2,0,4,3,8,8,7]],
  [[1,2,1,9,6,9,3,12,3,11],[7,4,4,7,12,3,3,3,12,12],[1,1,4,12,8,3,3,3,2,3]]
];
export const selectionRows=assortment.map(machine=>machine.map(row=>row.length));

function displayCase(A,id,a,b){
  const accent=id?red:blue;
  // Keep a real setback between the clear cover and the buttons. The
  // backplate, shelves, samples and push buttons are separate surfaces.
  A.box(a,b,.121,.148,.766,1.766,id?tin:display);
  for(const [row,stock] of assortment[id].entries()){
    const z=.779+.323*row,step=(b-a)/stock.length;
    A.box(a,b,-.003,.126,z,z+.043,white);
    A.plane(a,b,-.004,z+.04,z+.06,id&&row===0?brass:accent);
    for(const [i,k] of stock.entries()){
      const x=a+(i+.5)*step;
      const tall=id===0||row===1&&i<5||row===2&&i<3;
      const lo=z+.066,hi=lo+(tall ? .207:.148),r=Math.min(.03,step*.431);
      const profile=[[lo,r],[lo+.024,r,white],[hi-.011,r,labels[k]],[hi,r,labels[k]]];
      if(tall)profile.push([hi+.017,.014,labels[k]],[hi+.035,.014,id?white:blue]);
      A.turn(x,.074,profile,6,tin);
      A.plane(x-r*.63,x+r*.63,.073-r,lo+.057,lo+.071,white);
      A.plane(x-.022,x+.022,-.005,z+.045,z+.055,white);
      A.tube([x,-.002,z+.021],[x,-.021,z+.021],.016,seal,coal,7);
      A.plane(x-.009,x+.009,-.022,z+.021,z+.026,id?white:display);
    }
  }
  A.box(a,b,-.012,.14,1.75,1.774,white);
}

function machine(G,id){
  const [x0,x1]=machineSpans[id],w=x1-x0;
  const A=G.at(x1,machineFront,1.228,Math.PI);
  const coat=id?white:blue,accent=id?red:brass;
  const a=.079,b=w-.229;
  A.box(.046,w-.046,.025,.631,.009,.082,coal);
  A.box(0,w,.149,.70,.079,1.851,id?paint(0xaaa9ac):blue);
  A.box(.004,w-.005,.002,.152,.081,.766,coat);
  A.box(.002,a,-.006,.151,.759,1.771,coat);
  A.box(b,w-.003,-.006,.151,.751,1.771,coat);
  A.box(0,w,-.004,.154,1.77,1.851,coat);
  displayCase(A,id,a,b);
  // Collection hatch, advertising pocket, reader, coin return and key.
  A.box(.164,w-.252,-.026,.007,.164,.345,coal);
  A.plane(.179,w-.267,-.029,.174,.338,grey);
  A.box(.173,w-.26,-.043,-.021,.172,.199,seal);
  A.box(.168,w-.255,-.036,-.021,.346,.365,tin);
  A.box(.125,.581,-.024,.007,.427,.717,id?tin:coal);
  A.plane(.151,.556,-.027,.44,.703,id?white:paint(0x984051));
  if(id){
    for(let i=0;i<4;i++)A.plane(.171,.531,-.028,.461+i*.053,.477+i*.053,i===2?brass:red);
  }else{
    A.plane(.172,.363,-.028,.454,.684,white);
    A.plane(.188,.353,-.03,.474,.557,grey);
  }
  A.box(b-.174,b+.07,-.029,.005,.689,.741,coal);
  A.plane(b-.143,b-.075,-.032,.704,.731,green);
  A.box(b+.054,b+.147,-.042,.002,.826,1.211,id?grey:blue);
  A.plane(b+.063,b+.136,-.044,.858,.971,seal);
  for(const [x,z,r,c] of [[b+.06,.694,.051,accent],[b+.136,.728,.027,tin],
    [b-.033,.62,.066,id?red:coal],[b+.157,.367,.026,tin]]){
    A.tube([x,-.036,z],[x,-.068,z],r,c,c,10);
    A.plane(x-.016,x+.016,-.07,z-.005,z+.008,seal);
  }
  A.tube([b+.061,-.05,.695],[b+.114,-.062,.663],.013,accent,tin,7);
  A.plane(b+.044,b+.162,-.009,1.33,1.788,white);
  if(id){
    A.tube([b+.101,-.008,1.368],[b+.101,-.013,1.368],.058,red,red,14);
    A.tube([b+.101,-.014,1.368],[b+.101,-.018,1.368],.032,white,white,10);
  }else{
    A.box(b+.078,b+.145,-.058,.002,1.166,1.324,seal);
    A.plane(b+.082,b+.139,-.059,1.178,1.31,display);
  }
  A.box(.103,.745,-.026,.019,1.774,1.971,id?brass:red);
  for(let j=0;j<5;j++){
    const x=.133+j*.073;
    A.plane(x,x+.061,-.028,1.786,1.93-j%2*.033,labels[j+1]);
  }
  for(let j=0;j<3;j++)A.plane(.55,.712,-.028,1.811+.052*j,1.823+.052*j,white);
  A.box(.018,.085,.014,.157,1.847,1.993,ventGrey);
}
const ventGrey=paint(0x6d6966);

function recycle(G){
  // IMG_1392 17.80 and 18.14: slanted pale head with two dark openings.
  const A=G.at(96.82,-169.987,1.227,Math.PI);
  A.box(-.177,.177,-.159,.17,0,.624,coal);
  A.box(-.198,.198,-.187,.188,.616,.664,grey);
  A.box(-.18,.18,-.155,.165,.656,.691,tin);
  for(const s of [-1,1]){
    A.face([s*.18,-.16,.68],[s*.18,.116,.901],[s*.18,.116,.67],[s*.18,-.16,.67],[s,0,0],tin);
    A.tube([s*.078,-.009,.774],[s*.078,-.026,.798],.054,seal,coal,10);
  }
  A.box(-.18,.18,.116,.164,.68,.901,grey);
  A.face([-.18,-.16,.68],[.18,-.16,.68],[.18,.116,.901],[-.18,.116,.901],[0,-.625,.781],tin);
}
export function northDrinks(G,which){
  if(which==="bin")recycle(G);
  else if(which==="white"||which==="blue")machine(G,which==="white"?1:0);
}
