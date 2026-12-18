// Shared study desks and fittings in the two open rooms upstairs.
import { paint, ASH, ALLOY, BOARD } from "./campus3dTakiSpace.js";
import { white,black,steel,rubber,runTube,rounded,hoop } from "./campus3dTakiJoinery.js";
import { printPanel,printTop } from "./campus3dTakiPrints.js";
import { notebook,uprightFiles } from "./campus3dTakiOffice.js";
import { sockets } from "./campus3dTakiGallery.js";
import { loungeFittings } from "./campus3dTakiLounge.js";
import { studyChairs } from "./campus3dTakiChairs.js";

const edge=paint(0xb28750,ASH),pine=paint(0xd8c18c,56),oak=paint(0xcab17e,ASH);
const side=paint(0xc6ac75,BOARD),light=paint(0xead6ae,56),milk=paint(0xeae7de),sand=paint(0xcec9bf);
const ivory=paint(0xf6f4ec),slate=paint(0x5e5e63),caseGrey=paint(0xc9c5b9,56),tape=paint(0x9d9886);
const wire=paint(0x45434a),coil=paint(0xbbb9ad),chrome=paint(0x9b9995,ALLOY);
const deskSet=[
  [[-.417,1,.061],[-.373,-1,-.022]],
  [[.429,-1,.127],[-.446,1,-.042]],
  [[-.389,1,.042],[.44,-1,.066]],
  [[.368,1,.012],[-.327,-1,.036]],
  [[.493,1,-.047]],[[.416,-1,-.151],[.33,1,.037]]
];

function worktop(M,g,z,i){
  const p=g.at(0,0,z);
  p.box(-.108,.108,-.057,.057,.001,.003,chrome);
  p.box(-.103,.103,-.052,.052,.003,.004,wire);
  p.box(-.097,.097,-.052,.018,.004,.009,sand);
  sockets(p.at(0,.019,.003),4);
  for(const [x,s,yaw] of deskSet[i]){
    notebook(M,p.at(x,.276*s,.001,(s>0?Math.PI:0)+yaw));
    runTube(p,[[x-.175,.394*s,.011],[x-.205,.361*s,.012],
      [x-.21,.2*s,.003],[x-.153,.085*s,.003],[.02,.085*s,.009],[.034,.022,.023]],.0033,wire,4);
  }
  const b=p.at(.13*(i%2?1:-1),-.309,0,i%2?.066:-.034);
  if(i===2 || i===4){
    b.box(-.101,.101,-.145,.145,.001,.012,ivory);
    printTop(M,b,"forms",-.1,.1,-.144,.144,.013);
    b.tube([-.081,-.063,.018],[.027,.042,.018],.005,rubber,null,5);
  }
  const shade=[0x809ba5,0x48494d,0xb3b572,0x87766c,0x3d4349,0xcdd0ce];
  const body=paint(shade[i]);
  p.turn(i%2?.656:-.681,.097,[[0,.036],[.011,.037,steel],[.165,.037,body],
    [.182,.029,body],[.194,.022,body],[.212,.025,milk]],10,milk);
}

function pairedStudy(g,h,it,M){
  const i=it.variant;
  rounded(g,1.796,1.18,.054,h-.032,.032,pine,side,4);
  g.box(-.766,.766,-.034,.034,h-.086,h-.032,white);
  for(const s of [-1,1])for(const t of [-1,1]){
    const a=[s*.839,t*.52,.017],b=[s*.722,t*.435,h-.078];
    g.tube([a[0],a[1],.002],a,.021,slate,null,6);
    g.tube(a,b,.024,white,null,7);
    g.tube(b,[s*.619,t*.09,h-.062],.022,milk,null,7);
  }
  worktop(M,g,h,i);
  g.box(-.064,.064,-.05,.05,h-.115,h-.079,steel);
  if(i%2===0){
    runTube(g,[[0,0,h-.1],[.063,0,h-.174],[.093,.056,.064],
      [.018,.032,.013],[.082,.153,.009],[.031,.169,.006],[-.143,.156,.006]],.006,coil,5);
    hoop(g.at(-.074,.12),.11,.009,coil,.0036,11);
    g.box(-.18,-.027,.092,.209,.002,.007,steel);
    g.box(-.168,-.039,.1,.201,.006,.008,tape);
  }
}

function workPair(g,z,it,M){
  rounded(g,.751,1.442,.024,z-.027,.027,pine,side);
  for(const s of [-1,1]){
    const y=.656*s;
    runTube(g,[[-.35,y,.016],[-.308,y,z-.097],[-.298,y,z-.066],
      [-.272,y,z-.05],[.27,y,z-.05],[.293,y,z-.065],[.309,y,z-.088],[.355,y,.014]],.017,white);
    g.box(.291*s-.017,.291*s+.017,-.656,.656,z-.059,z-.027,milk);
  }
  notebook(M,g.at(.025,it.variant?.333:-.177,z,-Math.PI/2));
  g.turn(.07,.116,[[z,.069],[z+.016,.069,slate],[z+.018,.062,white],
    [z+.169,.062,white],[z+.183,.054,ivory]],8,milk);
  for(let k=0;k<3;k++)g.plane(.044,.096,.051,z+.037+.041*k,z+.063+.041*k,slate);
}

function shelfLeaf(g,z,it,M){
  g.box(-1.201,1.201,-.191,.194,z-.026,z,caseGrey);
  for(const s of [-1,1]){
    g.box(s*1.125-.025,s*1.125+.025,-.163,.171,z-.061,z-.026,sand);
    g.box(s*1.125-.018,s*1.125+.018,-.046,.009,0,z-.047,milk);
  }
  notebook(M,g.at(.38,.079,z,.026));
}

function studioCrate(g,h,it,M){
  g.box(-.465,.455,.188,.205,.053,2.087,white);
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=s*.457,y=t*.184;
    g.box(x-.032,x+.032,y-.036,y+.036,.052,h,oak);
    g.tube([x-.016,y,.033],[x+.016,y,.033],.032,slate,chrome,7);
    for(const z of [.097,1.04,2.084])g.box(x-.006,x+.006,y-.037,y-.035,z,z+.012,edge);
  }
  for(const z of [.083,1.042,2.099]){
    for(let k=0;k<5;k++){
      const y=k*.083-.17;
      g.box(-.484,.49,y-.035,y+.035,z-.014,z+.009,pine);
    }
    for(const x of [-.41,.41])g.box(x-.021,x+.021,-.202,.201,z-.031,z-.012,side);
  }
  for(const x of [-.044,.187]){
    const p=g.at(x,-.081);
    p.face([-.057,-.05,1.051],[.057,-.05,1.051],[.057,0,1.18],[-.057,0,1.18],[0,-.935,.36],white);
    p.face([-.057,.05,1.051],[.057,.05,1.051],[.057,0,1.18],[-.057,0,1.18],[0,.935,.36],milk);
    printPanel(M,p,"flyer",-.054,.054,-.051,1.051,1.18,.05);
  }
}

function oakStore(g,z){
  const w=.903;
  g.box(-w,w,.193,.218,.053,1.193,caseGrey);
  for(let j=0;j<4;j++){
    const x=(j-1.5)*.59;
    g.box(x-.014,x+.014,-.228,.218,.046,z-.009,caseGrey);
    g.box(x-.007,x+.007,-.216,.21,.002,.061,milk);
    g.box(x-.012,x+.012,-.228,-.208,.006,z,white);
  }
  for(let i=0;i<=3;i++){
    const h=.074+i*.383;
    g.box(-w,w,-.232,.22,h-.021,h,caseGrey);
    g.box(-w,w,-.235,-.218,h-.016,h,white);
  }
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    if(j===1 && i===2 || j===2 && i===0)continue;
    const x=(j-1)*.59,h=.075+.383*i;
    const color=(i+j)%2?ivory:slate;
    g.box(x-.239,x+.239,-.199,.173,h,h+.238,color);
    g.box(x-.242,x+.242,-.209,.177,h+.233,h+.254,color);
    g.plane(x-.062,x+.062,-.21,h+.124,h+.183,milk);
    g.plane(x-.049,x+.049,-.211,h+.196,h+.22,black);
  }
  for(let i=0;i<2;i++){
    const a=g.at(.53,-.02,z+.002+i*.114);
    a.turn(0,0,[[0,.117],[.112,.151,i?steel:rubber],[.12,.156,chrome]],16,steel);
    for(const s of [-1,1])a.box(s*.158-.024,s*.158+.024,-.024,.024,.08,.094,wire);
  }
  uprightFiles(g.at(-.77,.069,z+.002),5);
}

function rails(g,h){
  for(const s of [-1,1])for(const t of [-1,1]){
    g.box(.916*s-.014,.916*s+.014,.217*t-.014,.217*t+.014,.003,h,milk);
  }
  for(const z of [.075,.438,1.861,2.146]){
    g.box(-.93,.93,-.224,.224,z-.023,z,caseGrey);
    g.box(-.932,.932,-.229,-.217,z-.027,z,milk);
  }
  g.tube([-.925,0,1.787],[.925,0,1.787],.015,chrome,null,7);
  for(const [x,t] of [[-.533,-.048],[.097,.068],[.274,-.061]]){
    const a=g.at(x,0,1.787,t);
    runTube(a,[[.02,0,-.016],[.018,0,.011],[0,0,.019],[-.014,0,.017],[0,0,-.059]],.003,steel,4);
    runTube(a,[[0,0,-.06],[0,-.178,-.156],[0,.178,-.156],[0,0,-.06]],.008,side,6);
  }
}

function waterTable(g,h) {
  g.turn(0,0,[[h-.021,.281],[h,.283,light]],22,light);
  for(let j=0;j<3;j++){
    const p=g.at(0,0,0,j*Math.PI*2/3);
    runTube(p,[[0,0,.016],[.221,0,.016],[.237,0,h-.018]],.009,white);
  }
  g.turn(.101,.042,[[h,.028],[h+.137,.033,paint(0xbec785)],
    [h+.161,.018,white],[h+.18,.017,white]],9,white);
}

export const studyFittings={
  ...loungeFittings,...studyChairs,oakStore,rails,waterTable,
  pairedStudy,workPair,shelfLeaf,studioCrate
};
