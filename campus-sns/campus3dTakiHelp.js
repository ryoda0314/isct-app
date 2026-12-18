// The small desk at the entrance, the notice trolleys, and the
// international exchange wall (1087 at 4.52, 5.85, 7.56, 20.39–22.27).
import { paint, ALLOY, BOARD } from "./campus3dTakiSpace.js";
import { printPanel, printFace } from "./campus3dTakiPrints.js";
import { medallion } from "./campus3dTakiCloud.js";
import { pinned } from "./campus3dTakiNotices.js";
import { steel, rubber, white, black, rounded } from "./campus3dTakiJoinery.js";
import { wheel } from "./campus3dTakiLanding.js";
import { exchangeFittings } from "./campus3dTakiExchange.js";

const graphite=paint(0x454140,BOARD),chalk=paint(0x292429),ash=paint(0xceac80,BOARD);
const grey=paint(0x969697,ALLOY),silver=paint(0xd3d3cc,ALLOY),cream=paint(0xe9e3d9);
const right=paint(0x6b686d),left=paint(0x706764),paper=paint(0xfbfaf7),edge=paint(0xf7f6f2);
const pale=paint(0xd4d0bd),sky=paint(0x788fac),blue=paint(0x35609c),red=paint(0xa3392c);
const whitewood=paint(0xeadecb,BOARD),groove=paint(0x95938e),bronze=paint(0x645447);

function helpDesk(g,h,it,M){
  const eastern=it.variant===1;
  for(const x of [-.257,.257]){
    rounded(g.at(x,0),.052,.549,.023,.008,.019,silver,white);
    g.box(x-.011,x+.011,-.019,.019,.026,h-.004,white);
    g.box(x-.009,x+.009,-.227,.233,h-.061,h-.025,silver);
  }
  rounded(g,.606,.553,.016,h-.031,.023,silver,white);
  rounded(g,.602,.55,.016,h-.008,.008,eastern?right:left);
  const x=eastern?.173:-.202;
  medallion(g,x,-.164,h+.001,.05,true);
  g.box(-.302,.302,-.277,-.271,.083,h-.028,edge);
  g.box(-.307,.307,-.292,-.273,h-.053,h+.003,paper);
  const center=eastern?-.031:.031;
  printPanel(M,g,eastern?"globalB":"globalA",center-.268,center+.268,-.278,.086,h-.05);
}

function bifold(g,h,it,M){
  const desk=it.style==="helpSign",w=desk?.255:.247;
  // Top hinge, folding spreader, separate metal lips for the two
  // sheets on the smaller frame by the television.
  for(const i of [0,1]){
    const k=g.at(0,0,0,i*Math.PI);
    for(const x of [-w+.016,w-.016]){
      k.tube([x,-.184,.012],[x,0,h-.012],.0155,graphite,black,5);
      k.box(x-.012,x+.012,-.195,-.168,.001,.021,graphite);
    }
    const y=z=>-.184*(1-z/h);
    const panel=(a,b,z,t,d,c)=>k.face([a,y(z)-d,z],[b,y(z)-d,z],
      [b,y(t)-d,t],[a,y(t)-d,t],[0,-.984,.182],c);
    panel(-w+.019,w-.019,.143,h-.019,-.007,chalk);
    panel(-w+.011,w-.011,h-.039,h-.002,.01,graphite);
    panel(-w+.009,w-.009,.101,.15,.008,graphite);
    if(i===1)continue;
    const put=(id,a,b,z,t)=>printPanel(M,k,id,a,b,y(z)-.014,z,t,y(t)-y(z));
    if(desk){
      put("globalLanguages",-.122,.161,.409,h-.109);
      for(const z of [.542,.591,.641,.81,.855,.905]){
        const x=-.175;
        k.tube([x,y(z)-.009,z],[x,y(z)-.025,z],.018,grey,white,8);
        k.tube([x-.008,y(z)-.028,z-.003],[x+.009,y(z)-.027,z+.004],.004,red,null,5);
      }
    }else{
      for(const z of [.168,.55]){
        put("globalNotice",-.211,.211,z,z+.355);
        panel(-.221,.221,z-.012,z,.022,silver);
      }
    }
  }
  for(const s of [-1,1]){
    const x=s*(w-.018);
    g.tube([x,-.121,.315],[x,.121,.315],.005,black);
    g.tube([x-s*.022,0,h-.019],[x+s*.014,0,h-.019],.017,grey,steel);
  }
}

function helpRoll(g,h,it,M){
  for(const s of [-1,1]){
    for(const t of [-1,1])wheel(g,s*.297,t*.216,s+t*.64);
    g.box(s*.296-.016,s*.296+.016,-.234,.235,.059,.082,white);
    g.box(s*.296-.013,s*.296+.013,-.217,-.189,.079,.36,white);
  }
  g.box(-.313,.313,-.192,-.166,.068,.083,steel);
  g.box(-.315,.315,.153,.174,.073,.085,steel);
  const at=f=>[-.205+.269*f*f,.35+f*(h-.35)];
  for(let k=0;k<9;k++){
    const f=k/9,t=(k+1)/9,[a,z]=at(f),[b,u]=at(t);
    for(const x of [-.296,.296])g.tube([x,a,z],[x,b,u],.016,white,null,6);
    g.face([-.29,a+.004,z],[.29,a+.004,z],[.29,b+.004,u],[-.29,b+.004,u],
      [0,1,-(b-a)/(u-z)],white);
    printFace(M,g,"globalEvent",[[-.281,a,z],[.281,a,z],[.281,b,u],[-.281,b,u]],
      [0,-1,(b-a)/(u-z)],1-t,1-f);
  }
  for(const f of [0,1]){
    const [a,z]=at(f);
    g.box(-.303,.303,a-.011,a+.011,z-.009,z+.009,white);
  }
}

function display(g,h,it,M){
  // The blue easel was moved from the aisle (0723, 388–390 s) to
  // the TV wall in both later clips. It is the same mobile board.
  const b=it.style==="loungeMobile",k=b?.398:.37,col=b?sky:white,z=b?.637:.372;
  for(const s of [-1,1]){
    const x=s*k;
    for(const t of [-1,1]){
      wheel(g,x,.21*t,s*(t-.63));
      if(b)g.tube([x,.21*t,.063],[x,0,z-.073],.014,col,null,6);
    }
    if(!b){
      g.box(x-.019,x+.019,-.229,.23,.065,.091,col);
      g.box(x-.016,x+.016,-.014,.014,.08,z+.109,col);
    }
  }
  g.box(-.442,.442,-.021,.023,z-.016,h,silver);
  g.box(-.439,.439,-.025,.026,z-.014,h-.003,paper);
  g.box(-.446,.446,-.067,.049,z-.091,z,col);
  g.box(-.445,.445,-.071,-.062,z-.092,z+.022,col);
  if(b){
    for(let j=-1;j<2;j++){
      const x=j*.236-.018;
      g.tube([x-.067,-.046,z+.01],[x+.069,-.046,z+.01],.011,j<0?black:j>0?red:blue,white,6);
    }
    g.box(-.308,-.22,-.073,-.018,z,z+.042,grey);
  }else{
    pinned(M,g.at(0,-.026),"green",-.216,h-.373,.196,.306);
    pinned(M,g.at(0,-.026),"forms",.099,h-.313,.287,.258);
    pinned(M,g.at(0,-.026),"abroad",-.203,z+.047,.268,.219);
    g.box(-.438,.438,-.086,-.02,z+.027,z+.059,cream);
  }
}

export function globalNotices(M,g){
  // A continuous low bench with space for bags between the two
  // upholstered units. The laptop tables remain independent.
  g.box(20.453,21.16,44.113,47.484,.226,.259,whitewood);
  for(const y of [44.176,45.734,47.412])g.box(20.487,21.102,y-.013,y+.013,.012,.229,white);
  const p=g.at(20.444,43.479,0,Math.PI/2);
  p.box(0,5.106,-.009,0,.001,.051,groove);
  p.box(.019,5.103,-.006,.003,.961,.969,groove);
  p.box(.019,5.103,-.005,.003,.974,2.022,white);
  const b=p.at(0,-.007);
  // Tall notice, shallow document pocket, mixed upper row then a
  // denser band of blue and white sheets over the north cushion.
  pinned(M,b,"globalNotice",.294,1.42,.448,.593);
  b.box(.115,.475,-.078,.001,1.043,1.23,ash);
  pinned(M,b.at(0,-.013),"green",.292,1.092,.327,.278);
  b.box(.117,.473,-.087,-.077,1.103,1.119,bronze);
  for(const [i,name] of ["abroad","green","career8"].entries())pinned(M,b,name,.793,1.756-.264*i,.464,.257);
  for(const [j,name] of ["globalB","orange","career1","forms"].entries()){
    const y=j<2?1.186:1.343;
    pinned(M,b,name,1.326+j*.545,y,.527,2.01-y);
  }
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){
    const x=3.205+.405*j;
    pinned(M,b,"career"+[4,1,10,5,11,6,3,2][j*2+i],x,.994+i*.51,.392,.502);
  }
  for(const x of [1.076,2.746,3.812]){
    b.box(x-.134,x+.132,-.015,.007,2.105,2.186,pale);
    b.plane(x-.096,x+.096,-.016,2.15,2.16,bronze);
    b.plane(x-.065,x+.065,-.016,2.129,2.137,bronze);
  }
  for(const x of [.978,1.782])medallion(b,x,-.004,1.045,.056);
  b.box(.653,.741,-.046,.001,1.017,1.095,silver);
  b.plane(.668,.729,-.048,1.055,1.076,blue);
  pinned(M,b,"forms",2.049,.99,.324,.167);
}

export const helpFittings={helpDesk,helpRoll,helpSign:bifold,loungeSign:bifold,
  loungeMobile:display,loungeBoard:display,courtMap:exchangeFittings.standingMap};
