// Local X runs from the vegetable wall towards the registers. Local Y
// increases towards the next fixture. Values are metres, including shelf z.
import { paint, rotateFrom } from "./campus3dTokyuIllustration.js";
import { orchard } from "./campus3dTokyuGreens.js";

const ash="timber:#c9ac96", milk="#ebddcb", nickel="#8a7873", black="#2f292d";
const iridescent="#d4c5c2", grey="#88756b", deck="#ede4d1";
const paper="#fff9e9";
function stamp(m,x,y,z,w,orange) {
  m.box(x,y,z,w,.002,.064,orange?"#f0d2a3":"#fff6ed");
  m.box(x,y-.002,z+.056,w,.003,.008,orange?"#ce8645":"#b04149");
  m.box(x-w*.293,y-.002,z+.015,w*.194,.003,.025,"#e3bfa5");
  if(m.detail){
    m.text(orange?"498":"398",x+w*.157,y-.005,z+.014,w*.418,.031,black,0);
    m.box(x+w*.049,y-.004,z+.049,w*.54,.002,.003,grey);
  }
}
function acrylic(m,points) {
  // A bent transparent upstand along each quarter of the case.
  for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j],lift=p=>[p[0],p[1],p[2]+.084];
    m.face([a,b,lift(b),lift(a)],"clear");
    m.tube([lift(a),lift(b)],.0027,"#ced5d3",4);
  }
}
function priceChannel(m,side,y,z,w,tilt) {
  // Shelf back, steel strip and price channel.
  m.box(0,side*y,z-.041,w,.021,.038,nickel);
  m.box(0,side*(y+.012),z-.024,w-.006,.011,.019,iridescent);
  m.box(0,side*y,z-.003,w,.009,.037,"clear");
  m.box(0,side*y,z+.032,w,.01,.003,"#d5cec7");
  const n=m.v.length;
  for(let i=0;i<6;i++)stamp(m,(i-2.5)*w/6,-y-.022,z-.053,.132,tilt&&i%2);
  rotateFrom(m,n,side>0?Math.PI:0);
}
function glassShelf(m,width,depth,z){
  const d=depth/2;
  m.box(0,0,z-.043,width,depth,.032,iridescent);
  m.box(0,0,z-.01,width-.026,depth-.018,.011,"#4e4540");
  for (const side of [-1,1]){
    priceChannel(m,side,d,z,width,z<1.1);
    m.box(0,side*(d-.087),z-.057,width-.108,.032,.014,"lit:#fffbdb");
    m.box((width/2-.008)*side,0,z-.039,.017,depth,.031,iridescent);
    if(m.detail){
      m.box((width/2-.008)*side,0,z-.004,.009,depth,.049,"clear");
      m.box((width/2-.008)*side,0,z+.044,.009,depth,.004,"#c5c3bc");
    }
  }
}
function riser(m,w,d,lo,hi) {
  m.box(0,0,lo,w,d,hi-lo,deck);
  if(m.detail)for(let x=-w/2+.398;x<w/2;x+=.401)
    for(const sign of [-1,1])m.box(x,sign*d*.501,lo,.006,.004,hi-lo,grey);
}
function stepped(m,D,k,citrus){
  // 142.125, 143.875, 145.125 and 146.25 s: the front upper shelf lip
  // is at 1.21 m, the next at 0.97. No tall panel backs the fruit.
  const [first,second,third]=k;
  const span=citrus?1.956:2.046;
  riser(m,span-.158,.32,first,third-.041);
  for(const s of [-1,1]){
    m.box(s*(span/2-.052),0,first,.035,.178,third-first-.017,grey);
    for(let i=0;i<2;i++){
      const z=i?third:second,d=i?.764:.938;
      m.box(s*(span/2-.056),0,z-.081,.024,d-.064,.03,nickel);
    }
    // From below each run the open drawer and its sloping insert are visible.
    const i=m.v.length;
    const y=-D*.5+.056;
    const edge=citrus&&s<0?-.611:-.969;
    const mid=(.969+edge)/2,spanX=.969-edge;
    m.box(mid,y+.449,first,spanX-.072,.343,.125,"#d6c6ad");
    for (const u of [edge,.969])
      m.face([[u,y,first],[u,y+.676,first],[u,y+.676,first+.378]],"#c3b7a5");
    const z=first+.01;
    const close=(a,b,mat)=>{
      m.face([[a,y,z],[b,y,z],[b,y+.676,z+.375],[a,y+.676,z+.375]],mat,[0,-1,1]);
    };
    close(edge,0,citrus?"#e1e1d7":"#dcd5c7");
    close(0,.969,s<0&&citrus?"#e6e6df":"#3e3435");
    // Clear separators, with shallow grooves only in the white liners.
    if(m.detail) {
      for(let j=0;j<4;j++){
        const x=(j-1.5)*.429;
        if(x<edge)continue;
        m.face([[x,y,z+.004],[x,y+.639,z+.359],[x,y+.639,z+.403],[x,y,z+.041]],"clear");
        m.tube([[x,y,z+.042],[x,y+.639,z+.404]],.0017,"#dfdfda",4);
      }
      for(let j=0;j<11;j++){
        const f=j/11+.032, end=s>0?-.005:.954;
        const a=y+.676*f,h=z+.375*f;
        m.box((edge+end)/2,a,h+.0005,end-edge,.002,.002,"#d3cfc6");
      }
    }
    for (const a of [edge+.179,.22]) {
      m.box(a,y+.48,z+.317,.015,.031,.104,black);
      m.box(a,y+.451,z+.377,.197,.014,.104,"#eae4de");
      stamp(m,a,y+.439,z+.39,.183,a>0);
    }
    rotateFrom(m,i,s>0?Math.PI:0);
  }
  glassShelf(m,span,citrus?1.007:.896,second);
  glassShelf(m,span-.081,citrus?.848:.716,third);
  if(m.detail)for(let j=0;j<2;j++){
    m.box(0,0,(j?third:second)+.006,span-.125,.038,.04,black);
    for(let i=0;i<39;i++)
      m.box((i-19)*.046,0,(j?third:second)+.038,.013,.054,.017,"#655853");
  }
}

export function islandModel(m,round,ring,fitOut) {
  const W=round?2.77:2.78,D=round?1.87:1.624,r=round?.515:.198;
  const first=round?.42:.417;
  const shape=(z,pad=0)=>ring(0,0,z,W-pad*2,D-pad*2,r-pad,m.detail?9:4);
  for (const [lo,hi,pad,color]of [[.012,.105,.087,"#4a403d"],[.093,.328,.041,ash],
    [.328,.343,.022,nickel],[.343,.379,.008,"#d4bdb1"],[.379,first,.002,iridescent],
    [first,first+.005,.037,round?"#f0eddd":"#4a4246"]])
    m.loft([shape(lo,pad),shape(hi,pad)],color);
  const rim=shape(first+.005,.025);
  acrylic(m,[...rim,rim[0]]);
  for(const s of [-1,1])for(const t of [-1,1]) {
    m.box((W*.5-r)*s,(D*.5-.017)*t,.311,.117,.047,.093,black);
    m.box((W*.5-.019)*s,(D*.5-r)*t,.311,.044,.117,.091,black);
    if(m.detail){
      for(const i of [-1,1])
        m.oval(s*(W/2-r)+i*.033,t*(D/2+.008),.373,.005,.002,.005,nickel,6,4);
      m.box(.529*s,t*(D/2-.048),.102,.003,.017,.219,"#977f67");
      m.box(.573*s,t*(D/2-.026),.306,.529,.014,.011,"#c5b5aa");
    }
  }
  if(fitOut)return fitOut(m,glassShelf);
  stepped(m,D,round?[.42,.976,1.219]:[.417,.938,1.178],round);
}
function packageLid(m,w,d,h){
  m.loft([m.rect(0,0,.021,w*.932,d*.934),m.rect(0,0,h*.25,w,d),
    m.rect(0,0,h*.83,w*.962,d*.97),m.rect(0,0,h,w*.873,d*.892)],"clear");
  m.box(.018,.091,h,.362,.236,.009,"#f7f5dd");
  m.box(.017,.156,h+.009,.355,.049,.012,2);
  if(m.detail)for(let i=0;i<6;i++)m.box(-.111+i*.043,.052,h+.009,.011,.067,.007,black);
}
function wrappedPair(m) {
  for (const s of [-1,1]){
    const y=s*.208;
    orchard(m,0,y,.04,.428,.212,.849,true,s*.466);
  }
  packageLid(m,.969,.931,.891);
}
function persimmons(m) {
  const carton="#cca371", blush="#bd7549";
  for(let layer=0;layer<2;layer++){
    const z=.003+.411*layer;
    m.box(0,0,z,.973,.973,.036,"#b68f62");
    for(let j=0;j<4;j++){
      const k=m.v.length;
      m.box(0,-.493,z,.994,.018,.373,carton);
      m.box(0,-.494,z+.372,.998,.021,.021,"#f3d7ac");
      m.box(0,-.503,z+.032,.947,.007,.306,"#623923");
      m.box(0,-.508,z+.054,.921,.007,.26,blush);
      m.box(0,-.514,z+.05,.415,.007,.276,"#e8cfa5");
      m.text("柿",0,-.523,z+.091,.182,.172,"#56301f",0);
      if(m.detail){
        const {spot}=paint(m,-.52);
        for(const s of [-1,1]){
          spot(s*.33,z+.164,.068,.078,"#9d4831",-.3,9);
          spot(s*.285,z+.25,.027,.051,"#514a2b",.82,8);
        }
      }
      rotateFrom(m,k,j*Math.PI/2);
    }
  }
  m.box(0,0,.495,.951,.951,.103,"#755037");
  for(let i=0;i<4;i++)for(let j=0;j<4;j++) {
    const x=(i-1.5)*.234,y=(j-1.5)*.235;
    m.oval(x,y,.763+.024*Math.sin(i*5+j*7),.12,.121,.193,(i+j)%3===0?2:1,m.detail?9:6,5);
    m.oval(x+.021,y,.912,.044,.041,.021,"#b45915",7,3);
  }
}
function shippingBox(m) {
  m.box(0,0,.011,.957,.989,.064,"#ab784f");
  for(const i of [-1,1]) {
    m.box(0,i*.48,.032,.964,.026,.897,"#c39963");
    m.box(i*.48,0,.032,.024,.975,.902,"#cd9c62");
    const j=m.v.length;
    m.box(0,-.497,.013,.963,.011,.069,"#dac5a4");
    const {polygon,spot}=paint(m,-.501);
    polygon([[-.464,.091],[.462,.716],[.462,.325],[-.166,.091]],"#b75d42");
    spot(.198,.427,.21,.22,"#b75d42");
    m.text("かき",-.287,-.512,.48,.273,.211,"#473735",0);
    m.text("福岡",.212,-.512,.37,.287,.183,"#f7dfb7",0);
    rotateFrom(m,j,i===1?0:Math.PI);
  }
}
function standingPouch(m) {
  m.loft([m.rect(0,0,.008,.867,.556),m.rect(0,0,.217,.973,.857),
    m.rect(0,.013,.588,.903,.772),m.rect(.023,.031,.912,.972,.136),
    m.rect(.023,.031,.989,.942,.092)],"#f2eceb");
  m.box(.263,-.394,.173,.142,.075,.49,"#7b5545");
  m.oval(-.071,-.419,.327,.253,.068,.164,"#9b5d44");
  if(m.detail)for(let i=0;i<3;i++)m.box(-.188+i*.11,-.401,.512,.032,.05,.156,black);
}
function grapeCup(m) {
  m.turned(0,0,[[.009,.29],[.033,.31],[.347,.39],[.384,.43]],"#c695a8",12);
  m.turned(0,0,[[.374,.437],[.405,.443]],"#ffe5da",12);
  for(let j=0;j<4;j++)for(let i=0;i<(j===3?3:6);i++){
    const a=i*Math.PI/3+j*.63;
    const r=j===3?.125:.228;
    m.oval(r*Math.cos(a),r*Math.sin(a),.406+j*.118,.139,.143,.086,i%3?1:2,7,4);
  }
  if(m.detail){
    m.loft([m.ring(0,0,.36,.421,.417,7),m.ring(0,0,.767,.39,.385,7),
      m.ring(0,0,.86,.132,.105,7),m.ring(0,0,1,.338,.33,7)],"clear");
    m.turned(0,0,[[.842,.15],[.892,.154]],"#d6964f",7);
  }
}

const unit=draw=>({size:[1,1,1],draw});
export const fruitCaseModels={
  applePair:unit(wrappedPair),
  persimmonBox:unit(persimmons),
  openBox:unit(shippingBox),
  fruitPouch:unit(standingPouch),
  grapeCup:unit(grapeCup)
};
const pairRed=["#d76c63","#f3cb9e"],pairGreen=["#ced47c","#f4e8a4"];
const gold=["#ed9021","#f8ad2a"], green=["#c1c968","#dae795"];
const growers=["#f4b462","#d6993b"];
function freshStock({L,D,H,z0,seed,put,random,natural,packs,tag,it}) {
  const citrus=["oranges","apples"].includes(it.stock);
  const w=citrus?2.77:2.78,d=citrus?1.87:1.624;
  const k=H/1.4,sx=L/w,sy=D/d;
  const decks=citrus?[.42,.976,1.219]:[.417,.938,1.178];
  let n=seed;
  const rand=()=>random(n+=43);
  function place(model,x,y,z,dim,color,yaw=0,scatter=false,behind=false){
    const wobble=scatter?.0035:0;
    const [a,b,c]=dim;
    put(model,L*.5+(x+(rand()-.5)*wobble)*sx,D*.5+(y+(rand()-.5)*wobble)*sy,
      z0+z*k,a*sx,b*sy,c*k,yaw+(scatter?(rand()-.5)*.116:0),
      color||[paper,black],1.115+.064*rand(),behind);
  }
  put("tokyu/"+(citrus?"roundStand":"fruitStand"),L/2,D/2,z0,L,D,H,0,[milk,nickel],1.15);
  const fruit=(kind,x,y,z,side,scale=1,colors,angle=0,behind=false,tilt=false)=>{
    const dim=packs[kind].map(d=>d*scale);
    const variants=natural[kind]||[gold];
    place(tilt?"tokyu/tilt/"+kind:kind,x,y,z,dim,colors||variants[Math.floor(rand()*variants.length)],
      (side===1?Math.PI:0)+angle,true,behind);
  };
  if(citrus) {
    // Two-deep cartons marked 柿 beside the apples. Outer corner observed
    // at (10.75, 3.77, .66) looking in from both the short and long aisle.
    for(const [x,y,a,size] of [[-.927,.632,.251,.363],[-1.14,.204,.053,.372],[-1.143,-.189,.039,.366]])
      place("tokyu/persimmonBox",x,y,.43,[size,.343,.276],gold,Math.PI*.5+a);
    place("tokyu/openBox",-.842,-.624,.425,[.347,.356,.215],gold,-.086);
    place("tokyu/openBox",-.802,-.315,.429,[.323,.255,.272],growers,-.034);
    for(let j=0;j<3;j++)for(let i=-1;i<=1;i++) {
      place("tokyu/wrappedFruit",1.141+.043*rand(),(i*.236)+.053*j,.432+.144*j,
        [.221,.221,.2],gold,Math.PI/2+1.6*rand(),true);
    }
    // Downhill lip faces the door. Keep the partly sold-through section of
    // the white liner clear and the top level lined with tied citrus bags.
    for(let j=0;j<3;j++)for(let i=0;i<9;i++){
      if(rand()<.445 && i>0&&i<8)continue;
      const a=.129+.184*j;
      place("tokyu/tilt/wrappedFruit",-.512+.178*i,-d*.5+.055+a,decks[0]+.012+.555*a,[.179,.181,.171],gold,(rand()-.5)*.158,true);
    }
    for(let r=0;r<6;r++)for(let i=0;i<9;i++) {
      const x=-.767+i*.084+.022*rand(),a=.067+r*.081+.01*rand(),h=.432+.555*a;
      if(rand()<.082&&r>2)continue;
      const tint=rand()>.57?["#ed9180","#f0bc93"]:["#ce4943","#f7b272"];
      fruit("apple",x,d/2-.055-a,h,1,.926+.087*rand(),tint,(rand()-.5)*.368,false,true);
    }
    for(let i=0;i<8;i++)for(let j=0;j<3;j++){
      if(j&&i!==1&&rand()<.525)continue;
      const a=.119+.187*j;
      place("tokyu/tilt/applePair",.011+i*.117,d/2-.058-a,.432+.554*a,[.109,.201,.116],
        i>4?pairGreen:pairRed,Math.PI,true);
    }
    for(const side of [-1,1]){
      for(let i=0;i<10;i++) {
        const x=-.868+.193*i;
        if(side>0&&i>6)
          place("tokyu/fruitPouch",x,.277,1.22,[.186,.151,.224],gold,Math.PI,true);
        else if(side>0&&i>1&&i<6) {
          fruit("apple",x,.288,1.223,1,1.15,["#eec07d","#cd6344"]);
          if(i%2)fruit("apple",x-.065,.136,1.222,1,1.08,pairRed);
        }
        else place("tokyu/wrappedFruit",x,side*.265,1.217,[.172,.185,.21],gold,side<0?0:Math.PI,true);
        if(side<0 && i>1 && i<7)continue;
        if(i===0||i===9)
          place("tokyu/wrappedFruit",x,side*.304,.974,[.19,.205,.209],gold,side<0?0:Math.PI,true);
        else for(let j=0;j<3;j++)for(let b=0;b<2;b++) {
          if(j===1&&rand()<.26)continue;
          fruit("apple",x+(b-.5)*.086,side*(.173+.119*j),.977,side,1.024,i<6?green:pairGreen,rand()*.3,j===0);
        }
      }
    }
  } else {
    for (let side of [-1,1]) {
      const yaw=side>0?Math.PI:0;
      for(let i=0;i<11;i++){
        const x=(i-5)*.17;
        const org=side>0, base=decks[0]+.012;
        const name=it.stock==="cutFruit"?"cutFruit":org?"banana":i<=1?"grapes":"banana";
        for(let j=0;j<2;j++){
          const a=.145+.221*j;
          fruit(name,x,side*(d*.5-.047-a),base+a*.554,side,.883,undefined,.122*(rand()-.5),false,true);
        }
        if(i%3===0)place("tokyu/grapeCup",x,side*.154,decks[2],[.138,.125,.205],green,yaw,true);
        const mid=i<6?"cutFruit":"banana";
        fruit(mid,x,side*.292,decks[1]+.002,side,mid==="banana"?.856:.987);
        tag((x+w/2)*sx,D/2+side*(D/2-.03),z0+.381*k,yaw,seed+i,.138,.055);
      }
    }
    for(let i=0;i<7;i++)for(let j=0;j<2;j++) {
      const x=1.111+.135*j,y=.163*(i-3);
      place("tokyu/grapeCup",-x,y,.428,[.138,.141,.201+.027*rand()],green,-Math.PI/2,true);
      fruit("banana",x,y,.428,-1,.756,undefined,Math.PI/2);
    }
  }
  for(const side of [-1,1]) {
    tag(L/2+side*(L/2-.005),D/2-.131,z0+.399*k,side*Math.PI/2,seed+4,.142,.07);
  }
}
export {freshStock};
