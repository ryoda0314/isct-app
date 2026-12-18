// Freestanding office fixtures used on several public floors.
import { paint, ALLOY, FELT } from "./campus3dTakiSpace.js";
import { printPanel, printTop } from "./campus3dTakiPrints.js";

const casework=paint(0x303132),off=paint(0x18202d),key=paint(0x404343);
const frame=paint(0x969796,ALLOY),edge=paint(0xb6b2ac),ink=paint(0x484647);
const paper=paint(0xf6f5e9),steel=paint(0x656766,ALLOY),white=paint(0xebece6);

export function paperwork(M,g,count=3,name="forms"){
  const t=.006*count;
  g.box(-.105,.105,-.147,.147,0,t,paper);
  for(let i=1;i<count;i+=2)g.plane(-.104,.104,-.148,.006*i-.001,.006*i,edge);
  printTop(M,g,name,-.105,.105,-.147,.147,t+.001);
}

export function uprightFiles(g,count=5) {
  const files=[0xd4d0bc,0x7694a0,0xa9bb8b,0xddd1a9,0xb4bdb7,0x89899a,0xc3a09c];
  for(let i=0;i<count;i++){
    const x=i*.041,h=.297+.012*(i*5%3), y=.009*(i*3%4);
    g.box(x,x+.038,y,y+.218,0,h,paint(files[i%7]));
    g.plane(x+.003,x+.035,y-.001,.104,h-.049,paper);
    g.plane(x+.006,x+.031,y-.002,.212,.226,ink);
    g.plane(x+.006,x+.031,y-.002,.036,.058,steel);
  }
}

export function desktop(M,g,on=true) {
  g.box(-.108,.108,-.059,.065,0,.015,casework);
  g.box(-.028,.028,.006,.043,.012,.212,steel);
  g.box(-.231,.231,-.045,-.018,.111,.396,casework);
  g.box(-.123,.123,-.019,.026,.142,.307,key);
  if(on)printPanel(M,g,"screen",-.218,.218,-.046,.128,.384);
  else g.plane(-.218,.218,-.046,.128,.384,off);
  for(let i=0;i<8;i++)g.plane(-.096+i*.024,-.079+i*.024,.027,.264,.277,off);
  g.plane(-.035,.035,.028,.202,.215,frame);
  g.box(-.177,.177,-.256,-.123,0,.013,casework);
  printTop(M,g,"keyboard",-.177,.177,-.256,-.123,.014);
  g.turn(.222,-.163,[[0,.03],[.014,.032,casework],[.023,.024,key]],7,key);
  // Route the thin lead behind the monitor.
  g.tube([-.07,.024,.16],[-.063,.052,.012],.004,off,null,4);
}

export function notebook(M,g,on=true) {
  g.box(-.17,.17,-.221,.01,0,.014,casework);
  printTop(M,g,"keyboard",-.164,.164,-.147,-.032,.015);
  g.box(-.047,.047,-.21,-.154,.014,.015,steel);
  const rear=[0,1,-.235],n=[0,-1,.235];
  const lid=(d,N)=>g.face([-.17,d,.011],[.17,d,.011],[.17,.049+d,.218],[-.17,.049+d,.218],N,casework);
  lid(.009,rear);lid(-.001,n);
  if(on)printPanel(M,g,"screen",-.16,.16,.001,.025,.208,.043);
  else g.face([-.16,.001,.025],[.16,.001,.025],[.16,.044,.208],[-.16,.044,.208],n,off);
  g.face([-.17,.048,.218],[.17,.048,.218],[.17,.058,.218],[-.17,.058,.218],g.up,key);
}

export function rollerBase(g,x=0) {
  for(const s of [-1,1]){
    const y=s*.209;
    g.tube([x-.018,y,.038],[x+.018,y,.038],.036,ink,steel,7);
    g.box(x-.017,x+.017,y-.018,y+.018,.05,.102,frame);
  }
  g.box(x-.019,x+.019,-.239,.239,.092,.119,edge);
  g.box(x-.014,x+.014,-.016,.016,.112,.628,white);
}

export function operatorSeat(g,color=paint(0x47484c,FELT)){
  g.tube([0,0,.063],[0,0,.409],.029,steel);
  for(let i=0;i<5;i++){
    const p=g.at(0,0,0,i*Math.PI*.4);
    p.tube([0,0,.108],[.227,0,.059],.015,ink,null,5);
    p.box(.2,.252,-.023,.023,.004,.064,casework);
  }
  g.box(-.206,.206,-.201,.161,.402,.457,color);
  g.tube([0,-.079,.399],[0,-.218,.395],.022,ink);
  g.tube([0,-.218,.395],[0,-.247,.72],.018,ink);
  for(const s of [-1,1]){
    const a=.201*s;
    g.face([0,-.232,.521],[a,-.18,.535],[a*.89,-.209,.857],[0,-.258,.882],[s*.24,-.97,-.11],color);
    g.face([0,-.212,.521],[a,-.16,.535],[a*.89,-.189,.857],[0,-.238,.882],[-s*.24,.97,.11],color);
    g.tube([0,-.248,.88],[a*.89,-.199,.857],.011,ink,null,5);
  }
}
