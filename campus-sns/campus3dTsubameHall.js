import { objectFrame } from "./campus3dJoinery.js";
import { textCells } from "./campus3dSignText.js";
import { angle, east, pier, northPier, centre, place } from "./campus3dTsubameGrid.js";
import { sashDetail } from "./campus3dTsubameSash.js";
import { CLEAR } from "./campus3dTsubameDatum.js";
import { eastEnd, LOW, soffitLamps } from "./campus3dTsubameDeck.js";
import { boardwalkDetails } from "./campus3dTsubameBoardwalk.js";
import { airlockDetails } from "./campus3dTsubameAirlock.js";
import { BIRCH, PAINT, GALVANIZED, LAMP, PANEL, STEEL, paint } from "./campus3dTsubameFinish.js";

const plaster=paint(0xf6f3ed,PAINT),sash=paint(0xd3d2c8,STEEL),jet=paint(0x474649,STEEL);
const timber=paint(0xe1cfae,PANEL),wood=paint(0xd9bf8e,BIRCH);
const shadow=paint(0x917859),skin=paint(0xfffdf6,PAINT),chalk=paint(0xd9d3bb,PAINT);
const bar=paint(0xe7e5e0,PAINT),foil=paint(0xc6c6c0,GALVANIZED),cable=paint(0x5f5b56);
const ink=paint(0x504d49),blue=paint(0x315d9e);
const half=Math.PI/2;

function word(F,x,y,z,text,height,col,b=400) {
  const data=textCells(text,height,{b});
  if(!data)return;
  for(const [l,t,w,h] of data.rects){
    const p=x-data.w/2+l;
    F.plane(p,p+w,y,z+t,z+t+h,col);
  }
}

function outlet({box,plane},x,y,z) {
  box(x-.038,x+.038,y-.009,y,z-.065,z+.065,skin);
  for(const dx of [-.009,.009])for(const k of [-1,1]){
    plane(x+dx-.002,x+dx+.002,y-.011,z+k*.026-.007,z+k*.026+.007,jet);
  }
}

function label(F,id,d) {
  word(F,0,-d-.005,1.942,"X"+id,.152,ink,300);
  if(id!==6 && id!==9)return;
  word(F,.076,-d-.006,1.52,"Sky",.251,blue,700);
  const logo=F.at(-.179,-d-.006,1.647);
  logo.face([-.019,0,.104],[.066,0,.008],[.024,0,-.062],[-.081,0,.004],[0,-1,0],blue);
  logo.face([-.03,-.001,.063],[.045,-.001,.03],[.032,-.001,.011],[-.077,-.001,.027],[0,-1,0],plaster);
  word(F,0,-d-.006,1.354,"Table",.136,blue,500);
  for(const k of [-1,1]){
    const x=k*.031;
    F.plane(x-.004,x+.004,-d-.006,1.127,1.216,ink);
    if(k===1) F.plane(x-.014,x+.004,-d-.006,1.192,1.252,ink);
    else {
      F.plane(x-.016,x+.016,-d-.006,1.203,1.209,ink);
      for(const dx of [-.014,0,.014])F.plane(x+dx-.002,x+dx+.002,-d-.006,1.208,1.252,ink);
    }
  }
}

export function pierFinish(F,it,w,d,h) {
  const a=w/2,b=d/2,base=it.z0;
  if(it.dining==="pier"){
    // On the lower side the lining continues below 2F with the stair.
    F.box(-a+.007,a-.007,-b+.007,b-.007,0,h,shadow);
    F.box(-a+.002,a-.002,-b+.002,b-.002,.003,.054,wood);
    const line=(it.south?.37:.535)-base;
    for(let i=0;i<4;i++){
      const x=i%2?b:a,y=i%2?a:b;
      const R=F.at(0,0,0,i*half);
      for(const [z,Z] of [[.058,line],[line+.005,h-.002]]) {
        if(Z<=z)continue;
        for(const j of [-1,1]){
          const [left,right]=j<0?[-x,-.002]:[.002,x];
          R.box(left,right,-y,-y+.012,z,Z,timber);
        }
      }
      if(i===2 && !it.south && !it.north)outlet(R,-.16,-y,.28-base);
      if(i===1 && it.south)outlet(R,-.22,-y,.19-base);
    }
    return;
  }
  F.box(-a,a,-b,b,0,h,plaster);
  F.box(-a-.004,a+.004,-b-.004,b+.004,3.31-base,3.49-base,timber);
  if(it.id && h>1.18 && !it.south){
    const T=F.at(0,0,-it.z0);
    for(const i of [-1,1])word(T.at(0,0,0,i*half),0,-a-.004,1.925,"Y2",.151,ink,300);
    label(T.at(0,0,0,Math.PI),it.id,b);
  }
}

export function hallItem(it) {
  if(!["wood","white","cassette"].includes(it.kind))return it;
  const [s,t]=centre(it);
  if(it.kind==="cassette"){
    // Day (1375 140.13) sees the near edge, night (1078 110.63)
    // sees the far edge of the same row of ceiling units.
    if(s> -6 && s<26 && Math.abs(t-2.1)<.06){
      const x=.821+4.03*Math.round((s-.821)/4.03);
      return place("cassette",x,1.372,.91,.91,3.045,3.165,{dining:"cassette"});
    }
    if(t< -4)return place("cassette",s,-5.247,.91,.91,3.129,3.245,{dining:"cassette"});
    return {...it,dining:"cassette"};
  }
  if(t>11 && s> -6 && s<27 && it.kind==="white"){
    return place(it.kind,s+.46,10.721,.889,1.198,it.z0,3.69,{dining:"post"});
  }
  if(t>11 && s> -6 && s<27 && it.kind==="wood"){
    return place(it.kind,s+.46,10.721,.903,1.214,0,it.z1,{dining:"pier",north:true});
  }
  if(t> -1.2 || t< -8.99 || s< -6 || s>35)return it;
  const id=1+Math.round((s+37.86)/8.06),south=t< -7;
  if(Math.abs(pier(id)-s)>.04 || Math.abs(t-(south?-8.525:-1.9))>.04)return it;
  const lower=it.kind==="wood",top=south?.72:.98;
  const floor=id<=5?0:LOW;
  return place(it.kind,pier(id),south?-8.525:-1.83,(south?.934:.898)-(lower?0:.024),
    (south?.848:1.075)-(lower?0:.024),lower?floor:top,lower?top:CLEAR-.02,
    {dining:lower?"pier":"post",id,south});
}

export function airUnit(F) {
  const {box}=F;
  box(-.451,.451,-.45,.45,.028,.106,skin);
  box(-.338,.338,-.332,.332,.005,.028,bar);
  box(-.265,.265,-.264,.264,0,.005,paint(0x9b958d));
  for(let i=-7;i<=7;i++){
    const y=i*.035;
    box(-.26,.26,y-.009,y+.009,-.008,.001,chalk);
  }
  for(let i=0;i<4;i++){
    const Q=F.at(0,0,0,i*half);
    Q.box(-.325,.325,.342,.404,.017,.032,jet);
    Q.box(-.319,.319,.358,.396,.009,.018,plaster);
    Q.tube([.371,.41,.095],[.371,.41,.69],.006,sash,null,4);
  }
  box(-.389,.389,-.389,.389,.106,.44,foil);
}

// The exposed tubes include straight central shafts, bolted end pieces
// and the wider collars visible from the low deck (1488 57.07).
function braces(F) {
  function leg(a,b) {
    const px=t=>a.map((k,i)=>k+(b[i]-k)*t);
    F.tube(px(.004),px(.107),.092,sash,plaster,10);
    F.tube(px(.068),px(.938),.139,bar,plaster,16);
    for(const t of [.065,.105,.921])F.tube(px(t),px(t+.006),.149,plaster,null,16);
    F.tube(px(.929),b,.112,plaster,plaster,10);
    F.box(a[0]-.15,a[0]+.15,a[1]-.079,a[1]+.079,a[2]-.07,a[2]+.06,bar);
  }
  for(const i of [9,10]){
    const end=pier(i+1)-.46;
    const x=pier(i)+.48,mid=(x+end)/2;
    for(const u of [x,end])leg([u,-8.392,LOW+.127],[mid,-8.392,3.655]);
  }
  const s=eastEnd-.426;
  for(const v of [-7.964,-2.668])leg([s,v,LOW+.148],[s,-5.309,3.642]);
}

function windowLining(F) {
  const {box}=F;
  sashDetail(F,LOW,eastEnd);
  for(let i=5;i<=8;i++){
    const l=northPier(i)+.437,r=northPier(i+1)-.437;
    box(l,r,10.862,11.34,.712,1.086,plaster);
    box(l,r,10.837,11.34,1.086,1.131,skin);
    box(l,r,10.824,11.344,2.951,3.676,chalk);
    box(l,r,10.884,11.344,2.906,2.959,bar);
    for(let j=0;j<=8;j++){
      const x=j===0?l:j===8?r:northPier(i)+j*1.0075;
      box(x-.021,x+.021,10.888,11.015,1.13,2.918,sash);
      box(x-.024,x-.019,10.881,10.965,1.131,2.915,jet);
      if(j%2===0 && j<8){
        box(x+.026,x+.043,10.849,10.906,1.61,1.837,sash);
        box(x+.019,x+.049,10.841,10.894,1.714,1.74,jet);
      }
    }
  }
}

// The service aisle is still lit at 17:49. North of the first row the
// black cable rack, suspended tracks and unlit cans remain visible.
function northCeiling({box,tube}) {
  const l=-5.54,r=26.91;
  const enamel=paint(0xeeeae2,PAINT);
  box(l,36.1,-.546,.172,3.19,3.316,cable);
  for(const t of [-.568,.188])box(l,36.1,t-.012,t+.012,3.123,3.32,sash);
  for(let i=0;i<140;i++){
    const x=l+i*.296;
    box(x-.011,x+.011,-.565,.195,3.143,3.17,sash);
  }
  const light=paint(0xfff9e6,LAMP);
  for(const t of [-.17,2.893,5.86,8.986]){
    const on=t<1, end=on?36.14:r;
    box(l,end,t-.021,t+.021,3.142,3.181,bar);
    for(let j=0;j<21;j++){
      const x=.795+2.015*(j-3);
      if(x>end)break;
      tube([x,t,3.137],[x,t,3.015],.056,skin,on?light:enamel,8);
      if(j%2===0)tube([x,t,3.18],[x,t,3.68],.007,bar,null,4);
    }
  }
  for(const [y,z,radius] of [[.842,3.455,.081],[2.06,3.432,.096],[2.36,3.374,.112],
    [3.873,3.36,.131],[4.062,3.47,.086],[5.08,3.39,.111],[6.97,3.5,.096],
    [7.224,3.47,.088],[9.964,3.38,.072],[10.245,3.374,.09]]){
    tube([l,y,z],[r,y,z],radius,foil,null,10);
  }
  for(let i=0;i<8;i++){
    const x=.82+4.03*(i-1);
    for(const t of [1.08,3.34,5.04,7.86,9.56]) {
      const u=x-.823;
      box(u-.022,u+.022,t-.686,t+.686,3.116,3.141,sash);
      for(const v of [t-.63,t+.63])tube([u,v,3.133],[u,v,3.67],.006,sash,null,4);
    }
    const s=x+1.2;
    for(const y of [3.68,7.521]){
      tube([s,y+.22,3.389],[s,y+1.119,3.389],.13,foil,null,10);
      tube([s,y+1.119,3.389],[s-.19,y+1.297,3.39],.13,foil,null,10);
      tube([s-.19,y+1.297,3.39],[s-.838,y+1.297,3.39],.13,foil,null,10);
      box(s-.21,s+.21,y-.213,y+.227,3.06,3.58,foil);
      box(s-.21,s+.21,y-.213,y+.227,3.027,3.098,jet);
      box(s-.195,s+.195,y-.199,y+.212,3.026,3.035,plaster);
    }
  }
}

function equipment(F) {
  // 1078 161.23, 162.97 and 1375 138.20. A row of ceiling cassettes
  // separates the insulated pipes and the two runs of cable ladder.
  const {box,tube}=F;
  box(-8.9,39.96,-.996,-.8,3.579,3.64,cable);
  for(const [t,z,r] of [[-7.038,3.327,.097],[-7.276,3.397,.081],[-6.93,3.696,.106],
    [-6.019,3.633,.085],[-4.04,3.239,.067],[-2.882,3.657,.09],[-1.486,3.52,.073]]){
    tube([-8.97,t,z],[40.04,t,z],r,foil,null,9);
  }
  box(-9,39.95,-4.602,-4.378,3.574,3.814,foil);
  for(let i=0;i<=11;i++){
    const x=pier(5)+i*4.03;
    for(const t of [-6.86,-4.046,-.899]){
      const y=t===-.899?.391:.59;
      const z=t===-.899?3.505:3.05;
      box(x-.019,x+.019,t-y,t+y,z,z+.03,bar);
      for(const v of [t-y+.03,t+y-.03])tube([x,v,z],[x,v,CLEAR],.006,sash,null,4);
    }
    for(const k of [-1,1]){
      const s=x+1.25*k;
      box(s-.193,s+.193,-.517,-.167,3.167,3.74,foil);
      box(s-.189,s+.189,-.513,-.171,3.155,3.168,jet);
      for(let j=-5;j<=5;j++)box(s+.031*j-.006,s+.031*j+.006,-.503,-.181,3.151,3.16,sash);
    }
    tube([x,-.893,3.549],[x,-.893,3.334],.046,skin,paint(0xfffdeb,LAMP),9);
    if(i<11){
      const u=x+2.015;
      box(u-.158,u+.158,-8.151,-2.204,3.755,3.954,foil);
      box(u-.178,u+.178,-4.688,-4.323,3.539,3.76,foil);
      box(u-.155,u+.155,-4.683,-4.33,3.533,3.54,jet);
    }
  }
  for(let i=0;i<=5;i++){
    const x=pier(5+i);
    box(x-.24,x+.24,-8.905,11.38,3.734,CLEAR,chalk);
    for(const t of [-7.584,-5.37,-2.977,1.16]){
      const s=x-1.282;
      tube([s,t,3.77],[s-.146,t,3.142],.009,bar,null,4);
      tube([s-.146,t,3.142],[s-.146,t+.42,3.041],.009,bar,null,4);
    }
  }
}

export function hallEnvelope(m,z,cut) {
  const F=objectFrame(m,z,east(0,0),angle);
  windowLining(F);
  boardwalkDetails(F);
  airlockDetails(F,cut);
  if(!cut){
    // Recessed cans below the returning eaves. The trim is proud of
    // the soffit, the opening faces the deck, not the interior room.
    F.box(45.813,45.939,-11.958,2.086,2.946,3.009,skin);
    F.box(45.799,45.816,-11.958,2.086,2.958,3.005,jet);
    F.box(43.302,45.815,1.995,2.089,2.946,3.009,skin);
    for(const t of soffitLamps){
      F.tube([44.616,t,3.01],[44.616,t,2.979],.098,sash,skin,12);
      F.tube([44.616,t,2.982],[44.616,t,2.976],.072,skin,paint(0xfff8e6,LAMP),12);
    }
    braces(F);
    equipment(F);
    northCeiling(F);
  }
}
