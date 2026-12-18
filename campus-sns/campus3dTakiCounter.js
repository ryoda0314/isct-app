// Student support, looking towards -B. 0723 303.51 and 310.97–312.59
// for the open counter. 1462 at 244.33 and 245.54 for the closed blind,
// display case, and the two machines against the return on the right.
import { paint, ALLOY, BOARD, BULB, SHADE, STRIP } from "./campus3dTakiSpace.js";
import { steel, white, rubber } from "./campus3dTakiJoinery.js";
import { lettering } from "./campus3dTakiLetters.js";
import { uprightFiles } from "./campus3dTakiOffice.js";
import { printPanel } from "./campus3dTakiPrints.js";
import { stand } from "./campus3dTakiBooks.js";

const plate=paint(0xb89a74,BOARD),lip=paint(0xd0b584,BOARD),slat=paint(0x9a7a58,BOARD);
const wall=paint(0xeeeae5),casework=paint(0xdcdad4),metal=paint(0xa3a09c,ALLOY);
const clear=paint(0x98999a,SHADE),paper=paint(0xf8f7ed),sign=paint(0x225080);
const trim=paint(0x767776,ALLOY),ink=paint(0x2a333c),black=paint(0x252529),grey=paint(0xb7b4af);
const cool=paint(0xfbfbf6,BULB),strip=paint(0xfcfaf4,STRIP);

const labels=[[-3.401,"INTERNATIONAL","EXCHANGE SUPPORT",1.879],
  [-1.192,"INTERNATIONAL","STUDENT SUPPORT",1.728],
  [1.035,"","CAMPUS LIFE SUPPORT",2.029],[3.399,"","STUDENT SUPPORT CENTER",2.255]];

function supportWindow(g,h,it,M){
  const w=4.6;
  g.box(-w,w,-.287,.31,0,h-.044,plate);
  g.box(-w,w,-.328,.436,h-.044,h,paper);
  for(let k=0;k<14;k++){
    const z=.025+k*.07;
    g.box(-w,w,-.309,-.28,z,z+.042,lip);
    g.plane(-w,w,-.294,z-.015,z,slat);
  }
  // A painted soffit at the head returns to the service side of the wall.
  g.box(-w-.08,w+.08,-.396,.427,2.591,3.142,wall);
  g.box(-w-.08,w+.08,-.147,.423,3.133,4.19,wall);
  g.box(-w,w,-.399,-.29,2.549,2.591,casework);
  g.box(-w,w,-.386,-.371,2.546,2.551,metal);
  g.box(-w,w,-.146,-.069,2.491,2.539,strip);
  for(const x of [-w,w]){
    g.box(x-.069,x+.069,-.38,.335,0,2.591,wall);
    g.box(x-.017,x+.017,-.398,-.352,.009,2.59,metal);
  }
  // The SHADE material below grade is the shutter, raised in daylight.
  g.plane(-w+.001,w-.001,-.351,.007,2.59,clear);
  for(const [x,top,bottom,width] of labels){
    if(top)lettering(g.at(x,-.399,2.821),top,1.554,.122,trim,.009);
    lettering(g.at(x,-.399,2.648),bottom,width,.122,trim,.009);
  }
  for(let i=0;i<4;i++){
    const x=-3.779+i*2.449,p=g.at(x,0,h);
    p.box(-.22,.22,-.27,-.13,0,.067,sign);
    p.plane(-.153,.149,-.272,.029,.04,casework);
    p.box(-.013,.013,.012,.032,.015,.678,metal);
    p.box(-.146,.146,-.013,.013,.503,.689,paper);
    printPanel(M,p,"forms",-.127,.127,-.016,.512,.672);
    for(const j of [-1,1])p.box(j*.072-.034,j*.072+.034,-.274,-.271,.041,.047,grey);
    p.box(.299,.356,-.126,.115,.006,.135,ink);
    for(let k=0;k<3;k++){
      const l=.308+k*.018;
      p.tube([l,-.065,.082],[l+.017*(k-1),-.063,.202+k*.014],.004,k%2?white:ink,null,4);
    }
    if(i!==2)stand(M,p.at(.501,-.164),"guide",.147,.205);
  }
  // Visible tops of files and monitors on the office side. No contents
  // from individual service windows are read into the scene.
  for(let i=0;i<5;i++){
    const x=-3.91+i*1.829,p=g.at(x,.941);
    p.box(-.656,.664,-.418,.391,.703,.735,wall);
    for(const a of [-.549,.559])p.box(a-.022,a+.022,-.346,.302,.012,.705,white);
    p.box(-.242,.246,-.152,-.098,.974,1.292,ink);
    p.box(-.039,.039,-.146,-.08,.736,.986,metal);
    p.plane(-.105,.096,-.153,1.137,1.152,trim);
    uprightFiles(p.at(.347,-.194,.735),i%2?6:3);
  }
}
function terminal(g,h,it,M){
  g.box(-.286,.286,-.258,.26,0,.058,rubber);
  g.box(-.314,.314,-.286,.292,.048,.913,black);
  g.box(-.318,.318,-.089,.281,.906,h,black);
  g.face([-.313,-.271,.91],[.313,-.271,.91],[.313,-.089,h],[-.313,-.089,h],[0,-1,.29],black);
  printPanel(M,g,"screen",-.228,.228,-.226,1.089,1.372,.083);
  g.plane(-.201,.204,-.288,.723,.817,rubber);
  g.plane(-.164,.17,-.291,.763,.783,cool);
  printPanel(M,g,"caution",-.182,.186,-.289,.397,.634);
  g.plane(-.048,.047,-.096,h-.018,h-.002,paper);
  for(const s of [-1,1]){
    const x=.311*s;
    g.face([x,-.277,.901],[x,-.087,h],[x,.14,h],[x,.14,.908],[s,0,0],ink);
  }
}
function terminalNotes(g,h,it,M){
  g.box(-.183,.183,-.019,.028,.044,h,white);
  for(const x of [-.176,.176]){
    g.box(x-.014,x+.014,-.198,.196,.02,.054,steel);
    g.box(x-.009,x+.009,-.023,.027,.049,h,metal);
    for(const y of [-.167,.166])g.tube([x-.014,y,.023],[x+.014,y,.023],.022,black,rubber,7);
  }
  for(const [y,tile] of [[.929,"guide"],[.458,"forms"]])printPanel(M,g,tile,-.152,.152,-.022,y,y+.453);
}
export const windowFittings={supportWindow,terminal,terminalNotes};
