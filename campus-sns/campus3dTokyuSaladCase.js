// The third gondola. Coordinates measured from the middle of the table,
// +X toward the flower bucket aisle and +Y toward the long vegetable table.
import { rotateFrom } from "./campus3dTokyuIllustration.js";

const black="#312831",violet="#9b75a7",kraft="#bc976c",cream="#efe4d4",white="#fff8f2";
const pi=Math.PI;
function crate(m,x,y,z,w,d,h,color,liner,raised=false){
  // Front and rear edges are at different heights. Four narrow sides
  // leave the interior visible even when just a few pieces remain.
  m.box(x,y,z,w,d,.013,color);
  m.box(x,y,z+.012,w-.017,d-.018,.011,liner);
  for (const s of [-1,1]){
    const lip=s>0?.006:0;
    m.box(x,y+s*(d*.5-.003),z,w,.008,h+lip,color);
    m.box(x,y+s*(d*.5-.003),z+h+lip,w,.01,.004,cream);
    m.box(x+s*(w*.5-.004),y,z,.008,d,h,color);
    if(raised)m.box(x+s*(w*.5-.014),y,z+h,.029,d,.006,white);
    if(m.detail){
      m.box(x+s*(w*.5-.004),y,z+h-.01,.012,d,.011,cream);
      m.box(x+s*(w*.5-.003),y,z+h*.58,.011,d*.172,.019,"#745c49");
      if(raised)m.box(x,y+s*(d*.5-.014),z+h,w,.028,.006,white);
    }
  }
}
function vegetableCard(m,x,y,z,angle,label,price,pole=.14) {
  const k=m.v.length;
  m.turned(0,0,[[z-.019,.004],[z+pole,.003]],black,5);
  m.box(0,0,z+.009,.022,.033,.024,black);
  m.box(0,0,z+pole-.013,.035,.014,.026,black);
  m.box(0,-.008,z+pole,.151,.006,.087,white);
  m.box(0,-.012,z+pole+.063,.148,.004,.023,"#e0bc8a");
  if(m.detail){
    m.text(label,0,-.016,z+pole+.066,.132,.014,"#652b2e",0);
    m.text(price,.028,-.015,z+pole+.016,.057,.03,"#4c343e",0);
    m.box(-.037,-.015,z+pole+.017,.045,.004,.017,"#e0bfad");
  }
  rotateFrom(m,k,angle,x,y);
}

export function saladDeck(m,shelf) {
  m.box(0,0,.424,1.684,.249,.706,"#c7b5a2");
  for(const x of [-.612,.744]) {
    m.box(x,0,.425,.029,.283,.735,black);
    for(const z of [.866,1.10])m.box(x,0,z,.024,.806,.049,"#93898a");
  }
  // Two pairs of open crates looking in from the entrance. The near
  // avocado corner at 180–184 s is (15.11,5.55,.47) in the shop frame.
  for(const s of [-1,1]) {
    const z=s<0?.425:.585, y=s<0?-.616:-.307;
    if (s>0)m.box(.293,y,.426,.915,.307,.159,black);
    crate(m,.535,y,z,.443,.302,.079,kraft,violet);
    crate(m,.069,y,z,.469,.302,.109,white,kraft,true);
    if(m.detail)for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      m.turned(.364+i*.085,y+(j-1)*.089,[[z+.021,.04],[z+.05,.032]],violet,6);
    }
  }
  vegetableCard(m,.052,-.491,.541,.114,"パプリカ","199",.048);
  vegetableCard(m,.346,-.462,.649,-.116,"アボカド","158",.086);
  vegetableCard(m,1.067,-.106,.437,-.231,"ブロッコリー","299",.421);
  // Dark folded sheet under the loose and packed tomatoes.
  const a=-.589,b=.796;
  m.face([[a,.749,.432],[b,.749,.432],[b,.137,.773],[a,.137,.773]],"#49424d",[0,1,1]);
  for(const x of [a,-.226,.073,.384,b]) {
    m.face([[x,.749,.431],[x,.137,.771],[x,.137,.846],[x,.749,.536]],"clear");
    m.face([[x,.749,.431],[x,.137,.431],[x,.137,.771]],black);
  }
  m.box(.104,.381,.429,1.381,.192,.188,black);
  for(let s=0;s<2;s++) {
    // t=170.625, 170.875, 171.25, 172: cartons span V=3.51–4.15.
    const x=-1.143+.325*s;
    crate(m,x,.558,.428,.319,.432,.276,s?"#b69d72":"#bf9e77","#aa8357");
    const start=m.v.length;
    m.box(.087,-.221,.552,.071,.003,.045,"#9e6e8e");
    m.box(0,-.221,.652,.058,.004,.016,"#66513a");
    if(m.detail){
      m.text("北海道",0,-.225,.607,.143,.023,black,0);
      m.text("玉ねぎ",-.036,-.225,.506,.251,.056,black,0);
      m.text("L",.083,-.225,.565,.016,.014,white,0);
    }
    rotateFrom(m,start,pi,x,.558);
  }
  crate(m,-.985,.144,.429,.649,.341,.141,"#d1af74","#b58256");
  // The rear and front crossings have different amounts of free deck.
  // The end over cucumbers is at U=15.44,V=4.28,Z=.95, the opposite lip
  // above the loose tomatoes reaches U=16.31,V=5.79.
  for (const [w,d,z,x] of [[1.898,.879,.954,.016],[1.818,.706,1.173,.032]]){
    const k=m.v.length;
    shelf(m,w,d,z);
    rotateFrom(m,k,0,x,0);
  }
  m.box(-.726,-.228,.949,.431,.433,.192,"#393138");
  m.box(-.73,-.322,.966,.405,.25,.012,"#5d5e4e");
  m.box(.723,.211,.958,.377,.377,.025,black);
  vegetableCard(m,-.921,.616,.659,pi,"玉ねぎ","99",.119);
  vegetableCard(m,1.196,.381,.426,pi,"レタス","159",.259);
  // The red and white lid on the upper level is open.
  for(let j=0;j<3;j++){
    const z=1.176+.069*j;
    m.box(-.402,.162,z,.547,.306,.068,j===2?white:"#f1e7de");
    m.box(-.403,.304,z+.002,.553,.025,.065,"#ac2f36");
    m.box(-.385,.319,z+.004,.278,.004,.057,white);
    m.box(-.667,.152,z+.016,.035,.046,.021,black);
  }
  const k=m.v.length;
  m.box(-.624,.161,1.381,.014,.301,.204,"#cab59b");
  m.box(-.634,.16,1.384,.006,.307,.2,white);
  m.box(-.64,.16,1.403,.006,.179,.177,"#bd3e39");
  for(let i=k;i<m.v.length;i+=10){
    m.v[i]+=(m.v[i+2]-1.381)*.401;
    m.v[i+5]-=m.v[i+3]*.401;
  }
}

const color={
  avo:["#483039","#4c4c31"], pear:["#746448","#806a43"], onion:["#dfb679","#9f6232"],
  potato:["#e2c896","#ceb882"],gold:["#f6bf0b","#fcda3d"],orange:["#e26419","#ff9525"],
  tomato:["#e16d5a","#e1a282"], cherry:["#d54e45","#f68c66"],
  purple:["#3e3649","#443249"], pale:["#b5d592","#e1edc7"], green:["#295437","#739745"],
  sprout:["#3f5c49","#6f876c"],celery:["#638f46","#b8d880"]
};
export function saladStock({L,D,H,z0,seed,put,random}) {
  put("tokyu/saladStand",L/2,D/2,z0,L,D,H,0,[cream,black],1.186);
  let n=seed;
  const rand=()=>random(n+=211);
  const item=(name,x,y,z,w,d,h,tint,angle=0,scatter=.17,hidden=false)=>{
    const loose=(rand()-.5)*.006;
    put(name,L*(.5+(x+loose)/2.78),D*(.5+(y-loose)/1.624),z0+z*(H/1.4),
      w*L/2.78,d*D/1.624,h*H/1.4,angle+(rand()-.5)*scatter,color[tint],1.14+.096*rand(),hidden);
  };
  for(const s of [-1,1]){
    const z=s<0?.45:.612, y=s<0?-.616:-.307;
    for(let i=0;i<5;i++)for(let j=0;j<3;j++) {
      const x=.364+i*.085,b=y+(j-1)*.089;
      if((i+2*j+(s>0?2:0))%7!==2)
        item("tokyu/avocado",x,b,z+.016,.079,.089,.114+.013*rand(),rand()>.8?"pear":"avo",0,6);
      if(i===4&&j===2)continue;
      item("tokyu/bellPepper",x-.463,b,z,.089,.091,.107+.022*rand(),s<0?"gold":"orange",0,2.46);
    }
  }
  for(let i=0;i<9;i++) {
    item("tokyu/cucumber",-.486+.061*i,-.211,.954,.06,.399,.174,"green",.063,.122);
    item("tokyu/scallions",-.737+i*.133,-.171,1.175,.148,.189,.344,"celery",0,.23);
    if(i<3)item("greens",.096+i*.171,-.248,.956,.181,.318,.192,"pale");
  }
  for(let i=0;i<3;i++)for(let j=0;j<3;j++) {
    item("tokyu/protectedFruit",.606+i*.138,-.351+.134*j,.957,.137,.141,.163,"pear",0,5);
    item("tokyu/looseTomato",.535+i*.107,.103+j*.121,.987,.105,.105,.098,"tomato",pi,4);
    if (j<2)item("tokyu/eggplants",-.974+i*.163,-.651+j*.252,.425,.159,.308,.175,"purple",0,.24);
    if (i<2)item("tokyu/broccoli",-.907-.221*i,-.658+j*.183,.432,.213,.194,.171,"sprout",-.912,1.452);
  }
  for (let i=0;i<3;i++)for(let j=0;j<2;j++)
    item("tokyu/celery",.827+.184*i,-.561+j*.314,.421,.182,.33,.177,"celery",-1.393,.252);
  for(let i=0;i<2;i++)for(let j=0;j<4;j++)
    item("tokyu/broccoli",1.108+.176*i,-.445+j*.184,.432,.184,.204,.172,"sprout",pi*.5,1.427);
  for(let i=0;i<10;i++)
    item("greens",-.568+.046*(i%3),-.638+Math.floor(i/3)*.189,.427+.059*(i%3),.266,.327,.194,"green",-.124,.313);
  // Outer onion box is partly empty. Small pale roots fill the box
  // between the onions and the broccoli on the short end.
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const x=-1.248+i*.101,y=.404+j*.104;
    for (let l=0;l<2;l++)for(let c=0;c<2;c++) {
      if(c===0&&(l&&i+j>1))continue;
      const z=.453+(c===0?.026:.087)+.096*l;
      item("tokyu/onion",x+.324*c,y,z,.104,.102,.109,"onion",pi,4,!l);
    }
    item("tokyu/onion",-1.197+j*.143,.049+i*.092,.505,.132,.107,.117,"potato",pi,5);
  }
  for(let i=0;i<8;i++)for(let j=0;j<3;j++){
    const a=.091+j*.19;
    if(i>5&&j===1)continue;
    item("tokyu/tilt/tomatoPack",-.5+i*.168,.748-a,.436+.554*a,.158,.18,.099,
      i<3?"tomato":"cherry",pi,.134);
  }
  for(let i=0;i<3;i++)for(let j=0;j<3;j++) {
    if(j===1&&i===0)continue;
    item("cabbage",.88+i*.186,.277+.183*j,.423,.191,.196,.186,"pale",pi,3.3);
  }
  for(let i=0;i<7;i++) {
    item(i<3?"tomatoPack":"cabbage",-.815+i*.189,.243,.957,.181,.234,.15,
      i<3?"cherry":"pale",pi,.39);
    if(i<4)item("tomatoPack",-.096+i*.26,.193,1.178,.228,.211,.167,"tomato",pi);
  }
  item("tokyu/broccoli",.494,-.17,1.176,.231,.254,.264,"sprout");
  item("tokyu/bellPepper",.762,-.195,1.176,.152,.164,.194,"gold");
}
