// Seattle Espress. Walkthroughs IMG_0723 (day) and 815915878 (evening).
// The café's two early shop photographs only inform the timber joinery.
import { paint, plazaSpace, plazaAB, ALLOY, ASH, STRIP, FILAMENT } from "./campus3dTakiSpace.js";
import { standTray } from "./campus3dTakiLayout.js";
import { printPanel, printTop } from "./campus3dTakiPrints.js";

const steel=paint(0x999a98,ALLOY),chrome=paint(0xc7c6bd,ALLOY),black=paint(0x302e2d);
const rubber=paint(0x1e1e22),brown=paint(0x624734),beans=paint(0x4f3124);
const white=paint(0xf3f1e8),glass=paint(0xadc2c2,ALLOY),shade=paint(0x928878,ALLOY);
const side=paint(0xa5835a,ASH),dark=paint(0x775639,ASH),bag=paint(0xdbc192),fold=paint(0xad8a5c);
const light=paint(0xfffadf,STRIP),bulb=paint(0xffecba,FILAMENT);

function rimmedCup(g,x,y,z,large=false,lidded=false){
  const h=large?.125:.084,r=large?.046:.04;
  g.turn(x,y,[[z,r*.78],[z+h-.009,r,white],[z+h-.007,r+.003,white],[z+h,r+.003,white],[z+h,r-.003,white],[z+h-.009,r-.005,bag]],10,lidded?black:beans);
  if(lidded)g.turn(x,y,[[z+h-.005,r+.005],[z+h+.006,r+.004,black],[z+h+.016,r-.005,rubber]],10,black);
}
function stack(g,x,y,z,n) {
  g.turn(x,y,[[z,.032],[z+.083,.042,white]],9,white);
  for(let i=0;i<n;i++){
    const h=z+.078+i*.009;
    g.turn(x,y,[[h,.04],[h+.004,.043,white],[h+.01,.041,white]],9,i===n-1?bag:null);
  }
}

// Two-head espresso machine. All handles and groups project from the front.
function espresso(g){
  g.box(-.395,.395,-.207,.19,.012,.061,steel);
  g.box(-.393,.393,-.039,.17,.06,.351,rubber);
  g.box(-.401,.401,-.215,.2,.281,.459,steel);
  g.box(-.403,.403,-.218,.205,.455,.481,black);
  g.plane(-.372,.372,-.216,.298,.382,rubber);
  g.box(-.381,.381,-.227,-.212,.38,.408,chrome);
  for(const s of [-1,1]){
    const x=s*.163;
    g.box(s<0?-.393:.327,s<0?-.327:.393,-.139,.155,.058,.324,chrome);
    g.turn(x,-.14,[[.228,.053],[.252,.06,chrome],[.259,.06,rubber],[.282,.071,chrome]],9);
    g.tube([x,-.173,.239],[x+s*.062,-.302,.229],.016,black,rubber,7);
    for(let j=-2;j<=2;j++) {
      const a=x+j*.041;
      g.tube([a,-.218,.341],[a,-.226,.341],.013,steel,j===0?white:shade,7);
    }
    g.tube([x,-.14,.228],[x,-.141,.192],.008,chrome,chrome,6);
    g.tube([s*.311,-.173,.304],[s*.307,-.246,.157],.008,chrome,null,6);
    rimmedCup(g,x,-.126,.063);
    for(let i=0;i<3;i++)rimmedCup(g,s*(i*.102+.069),-.064,.481);
  }
  for(let j=0;j<11;j++)g.box(-.287+j*.053,-.284+j*.053,-.192,-.068,.061,.063,black);
  g.tube([-.388,-.179,.527],[.388,-.179,.527],.007,chrome,null,6);
  for(const s of [-1,1])g.tube([s*.381,-.179,.481],[s*.381,-.179,.527],.007,chrome,null,6);
}

function grinder(g){
  g.box(-.129,.129,-.159,.15,.005,.032,steel);
  g.box(-.102,.102,-.054,.131,.031,.344,black);
  g.box(-.116,.116,-.112,.136,.236,.344,rubber);
  g.plane(-.072,.072,-.114,.263,.315,paint(0x577482));
  g.tube([0,-.092,.264],[0,-.143,.181],.021,steel,black,8);
  g.turn(0,.024,[[.339,.073],[.375,.065,black],[.462,.124,beans],[.546,.124,brown],[.588,.119,glass],[.602,.13,black]],12,black);
  g.tube([-.083,-.071,.153],[.083,-.071,.153],.008,chrome,null,6);
}

function checkout(M,g){
  g.box(-.219,.219,-.139,.163,.002,.043,black);
  g.plane(-.152,.152,-.14,.01,.023,steel);
  g.box(-.069,.069,-.014,.051,.041,.198,steel);
  g.box(-.209,.209,.023,.059,.166,.386,rubber);
  g.box(-.129,.129,-.051,.019,.103,.265,black);
  printPanel(M,g,"counter",-.12,.12,-.053,.114,.252);
  const card=g.at(.313,-.128,0,-.234);
  card.box(-.065,.065,-.086,.088,.001,.027,rubber);
  printTop(M,card,"screen",-.056,.056,-.013,.082,.028);
  for(let j=0;j<4;j++)card.box(-.052+j*.028,-.032+j*.028,-.061,-.03,.027,.031,steel);
}

function packet(M,g,row){
  const accent=[paint(0x904331),paint(0x62564a),paint(0xd2a65d)][row];
  g.box(-.054,.054,-.059,.049,.001,.129,bag);
  g.box(-.052,.052,-.04,.035,.129,.166,fold);
  g.box(-.056,.056,-.045,.025,.16,.179,bag);
  g.box(-.052,.052,-.05,-.039,.159,.172,accent);
  printPanel(M,g,"coffee",-.036,.036,-.06,.014,.116);
}

function glassCabinet(g) {
  g.box(-.283,.283,-.235,.235,0,.044,black);
  for(const x of [-.27,.27])for(const y of [-.223,.223])g.box(x-.009,x+.009,y-.009,y+.009,.039,.689,steel);
  for(let k=0;k<4;k++){
    const z=.069+k*.199;
    g.box(-.278,.278,-.231,.23,z,z+.012,steel);
    g.box(-.271,.271,-.19,-.166,z-.006,z,white);
    if(k===3)break;
    for(let i=-1;i<=1;i++){
      const x=.162*i;
      g.turn(x,-.043,[[z+.013,.063],[z+.025,.07,white],[z+.091,.048,k%2?brown:bag],[z+.128,.037,fold]],8,bag);
      g.box(x-.054,x+.054,-.175,-.169,z+.012,z+.049,white);
    }
  }
}

// Stackable resin shell. A slit in the seat is visible from above, as are
// the separate edges of each back. The carried chairs have no sit targets.
function spareChairs(g,n){
  const shell=paint(0xe9e9df),edge=paint(0xd1d4cf);
  for(let i=0;i<n;i++){
    const a=g.at(0,(i-(n-1)/2)*.035,i*.036);
    const h=.447;
    for(const side of [-1,1]) {
      for(const end of [-1,1]){
        const y=end*.168;
        a.box(side*.194-.015,side*.194+.015,y-.012,y+.012,.012,h-.008,edge);
        a.box(side*.194-.016,side*.194+.016,y-.012,y+.012,0,.012,shade);
      }
      a.box(side*.132-.089,side*.132+.089,-.18,.197,h-.026,h,shell);
    }
    a.box(-.044,.044,-.18,-.046,h-.025,h,shell);
    a.box(-.044,.044,-.025,.197,h-.025,h,shell);
    a.box(-.221,.221,.194,.21,h-.024,h-.004,edge);
    for(let j=0;j<6;j++){
      const x0=(j-3)*.073,x1=x0+.073;
      const y=x=>-.188+.588*x*x;
      const p=[x0,y(x0),h-.009],q=[x1,y(x1),h-.009],
        u=[x0,y(x0)-.038,h+.349],v=[x1,y(x1)-.038,h+.349];
      const rim=([x,y,z])=>[x,y-.014,z];
      a.face(p,q,v,u,[-(x0+x1)*.58,1,.105],shell);
      a.face(...[q,p,u,v].map(rim),[(x0+x1)*.58,-1,-.105],edge);
      a.face(u,rim(u),rim(v),v,a.up,shell);
      if(j===0 || j===5) {
        const [b,t]=j===0?[p,u]:[q,v];
        a.face(b,t,rim(t),rim(b),[j===0?-1:1,0,0],edge);
      }
    }
  }
}

function deckChair(g){
  const frame=paint(0x655e54,ALLOY),slat=paint(0xc1955c,ASH);
  const rail=(p,q)=>g.tube(p,q,.012,frame,null,7);
  for(let j=0;j<7;j++){
    const y=-.201+j*.061,z=.406+.24*y*y;
    g.box(-.213,.213,y,y+.052,z,z+.018,slat);
  }
  for(let j=0;j<4;j++)g.box(-.186,.186,-.23-.008*j,-.215-.008*j,.558+.057*j,.602+.057*j,slat);
  for(const s of [-1,1]) {
    rail([s*.221,.238,.01],[s*.216,.14,.605]);
    rail([s*.237,-.26,.01],[s*.18,-.249,.767]);
    rail([s*.213,-.21,.413],[s*.222,.194,.407]);
    rail([s*.213,-.248,.333],[s*.225,.19,.34]);
    rail([s*.216,.14,.605],[s*.218,.11,.636]);
    rail([s*.218,.11,.636],[s*.188,-.174,.75]);
    rail([s*.188,-.174,.75],[s*.174,-.249,.77]);
  }
  rail([-.18,-.249,.772],[.18,-.249,.772]);
  rail([-.224,-.255,.107],[.224,-.255,.107]);
}

function trayReturn(M,g){
  for(const x of [-.46,.46])for(const y of [-.337,.337]){
    g.tube([x-.017,y,.046],[x+.017,y,.046],.046,black,rubber,8);
  }
  g.box(-.516,.516,-.399,.406,.075,.21,steel);
  g.box(-.527,.527,-.41,.41,.196,1.119,side);
  for(let j=0;j<6;j++){
    g.box(-.523+.175*j,-.351+.175*j,-.418,-.409,.196,.88,j%3?paint(0x937255,ASH):paint(0x8b6744,ASH));
  }
  g.box(-.525,.525,-.425,-.411,.873,1.123,chrome);
  for(const s of [-1,1]){
    const x=.259*s;
    g.plane(x-.249,x+.249,-.427,.891,1.101,rubber);
    g.box(x-.243,x+.245,-.46,-.423,.886,.907,steel);
  }
  g.box(-.536,.536,-.439,.424,1.119,1.149,chrome);
  g.box(-.53,.53,-.09,.41,1.491,1.515,steel);
  for(const x of [-.518,.518]){
    g.box(x-.012,x+.012,-.09,.41,1.149,1.493,glass);
    g.box(x-.014,x+.014,-.105,-.087,1.149,1.51,chrome);
  }
  g.box(-.513,.514,.34,.36,1.149,1.504,glass);
  g.box(.15,.341,-.18,-.15,1.149,1.383,white);
  printPanel(M,g,"counter",.161,.33,-.153,1.22,1.358);
  for(let i=0;i<4;i++)g.box(-.421,-.012,-.249,.093,1.152+i*.019,1.168+i*.019,i%2?dark:rubber);
}

function smallBin(g){
  g.turn(0,0,[[0,.166],[.029,.184,black],[.599,.184,rubber],[.607,.186,chrome],
    [.624,.185,steel],[.677,.179,black],[.738,.155,black],[.786,.098,black],
    [.791,.071,chrome],[.757,.068,rubber]],16,rubber);
}

// Survey furniture is only added to the campus representation.
export function cafeFurniture(M,it,r,z0) {
  const {style}=it;
  if(style!=="shellStack" && style!=="deckSlats" && style!=="cafeCart" && style!=="cafeBin")return false;
  const [a,b]=r.map(plazaAB);
  const g=plazaSpace(M.m,z0,plazaAB([(r[0][0]+r[2][0])/2,(r[0][1]+r[2][1])/2]),
    Math.atan2(b[1]-a[1],b[0]-a[0]));
  if(style==="shellStack")spareChairs(g,it.stack);
  if(style==="deckSlats")deckChair(g);
  if(style==="cafeCart")trayReturn(M,g.at(0,0,0,Math.PI));
  if(style==="cafeBin")smallBin(g);
  return true;
}

// Shelf and counter centres are calculated in each item's measured frame,
// including the slight skew relative to the building grid.
export function cafeEquipment(M,it,r,zf) {
  if(r.length!==4 || !["box","chalk","white","register","coffee","wood"].includes(it.kind))return false;
  const points=r.map(plazaAB);
  const [x,y]=points.reduce(([a,b],p)=>[a+p[0]/4,b+p[1]/4],[0,0]);
  if(x>7.19 || y<7.94 || y>12.41)return false;
  const g=plazaSpace(M.m,zf+it.z0,[x,y],Math.PI-.014);
  if(it.kind==="white" && y<8.5 && it.z0>2.21 && it.z1<2.57)return true;
  if(it.kind==="box" && x>6.77 && x<6.99) {
    packet(M,g.at(.025,0,0,Math.PI/2),Math.floor((it.z0-1)*2.45));
    return true;
  }
  if(it.kind==="wood" && x>7 && it.z1>3) {
    for(let i=0;i<26;i++) {
      const v=-2.60+i*.2;
      g.box(-.03,.03,v,v+.198,0,3.419,i%3?side:dark);
    }
    return true;
  }
  if(it.kind==="register"){checkout(M,it.style==="cafeTill"?g:g.at(2.225,-.044));return true;}
  if(it.kind==="coffee"){
    if(it.style==="espressoBar")espresso(g);
    else grinder(g);
    return true;
  }
  if(it.kind==="chalk"){
    g.box(-1.097,1.097,-.041,.026,0,it.z1-it.z0,black);
    printPanel(M,g,"menu",-1.087,1.087,-.043,.012,it.z1-it.z0-.01);
    return true;
  }
  return false;
}

function westDoor(M,g){
  const wall=g.at(.248,15.941,0,Math.PI/2);
  wall.box(-2.18,2.078,-.075,.28,2.445,2.608,steel);
  wall.box(-2.186,2.072,-.085,.062,2.442,2.48,rubber);
  wall.box(-2.184,2.071,-.071,.254,2.606,2.884,white);
  for(const x of [-2.172,-.918,.909,2.041]) {
    wall.box(x-.024,x+.024,-.037,.278,2.439,2.891,chrome);
    wall.box(x-.027,x+.027,.119,.265,.023,2.456,steel);
  }
  for(const x of [-2.15,1.105])wall.box(x-.05,x+.95,.018,.264,.022,.083,steel);
  wall.box(-.933,.932,.063,.236,.002,.015,shade);
  for(let x=-1.804;x<1.9;x+=.525)wall.box(x-.025,x+.025,-.083,.034,2.413,2.439,black);
  wall.box(-.155,.155,-.113,-.066,2.537,2.596,rubber);
  wall.box(-.165,.165,-.096,.027,2.953,3.289,white);
  printPanel(M,wall,"exit",-.155,.155,-.098,2.962,3.281);

  // Recessed panel on the square pier next to the service counter.
  const c=g.at(6.702,14.014,0,Math.PI);
  c.box(-.449,.45,-.019,.035,.02,1.242,shade);
  for(const x of [-.224,.223])c.box(x-.22,x+.22,-.026,-.017,.036,1.235,white);
  c.tube([-.183,-.024,1.019],[-.183,-.049,1.019],.057,steel,rubber,14);
  c.tube([-.183,-.045,1.019],[-.183,-.058,1.019],.041,paint(0xa42214),paint(0xe33a19),12);
  c.box(-.267,-.119,-.032,-.024,.835,.866,greyText);
  c.plane(-.278,-.143,-.033,.846,.856,paint(0xb66552));
}
const greyText=paint(0xe1ded7),card=paint(0xe4d6b6);

function twoLamps(g) {
  for(const x of [4.81,5.51]){
    g.tube([x,9.766,3.479],[x,9.766,2.079],.006,black);
    g.turn(x,9.766,[[1.925,.094],[1.936,.096,chrome],[2.036,.068,shade],[2.087,.026,shade],[2.132,.02,black]],12,black);
    g.tube([x,9.766,1.943],[x,9.766,1.924],.083,white,bulb,10);
  }
}

export function cafeDetails(M,zf,cut,coffee) {
  const g=plazaSpace(M.m,zf);
  westDoor(M,g);
  if(!cut)twoLamps(g);
  if(coffee) {
    for(let j=0;j<5;j++){
      const table=g.at(1.99+.697*j,12.49,.729,Math.PI);
      table.box(-.061,.061,-.201,-.123,.001,.003,white);
      printTop(M,table,"badge",-.057,.057,-.199,-.125,.004);
    }
    if(!cut)g.box(.86,6.09,13.632,13.677,3.422,3.508,steel);
    // The drop track runs just under the beam behind the letters.
    g.box(.827,.841,13.405,13.431,0,2.853,shade);
    g.box(.819,6.106,13.285,13.431,2.838,2.861,steel);
    g.box(.822,6.102,13.331,13.354,2.832,2.844,black);
    if(!cut)for(let j=0;j<6;j++) {
      const x=1.163+j*.887;
      g.tube([x,13.65,3.44],[x,13.65,3.32],.019,steel,null,6);
      g.tube([x,13.65,3.33],[x,13.65,3.282],.036,white,bulb,8);
    }
    // Three illuminated shelves behind glass, to the left of the till.
    for(let j=0;j<3;j++){
      const z=.958+j*.199;
      g.box(3.824,4.346,9.578,9.609,z+.094,z+.249,paint(0xbdcce4,STRIP));
      g.box(3.833,4.331,9.924,9.949,z+.24,z+.253,paint(0xb3d5ef,FILAMENT));
    }
  }
  // Back counter: cove light, white tile returns, hanging glasses and
  // a recessed shelf of crockery at the right end.
  if(!cut){
    g.box(.756,6.013,8.078,8.444,2.768,2.867,white);
    g.face([.752,8.478,2.803],[6.017,8.392,2.803],[6.017,8.407,2.879],[.752,8.493,2.879],[0,.94,-.33],light);
    for(let j=0;j<4;j++)g.box(.91+j*1.558,1.148+j*1.558,8.58,8.937,3.411,3.448,shade);
  }
  g.box(1.05,6.966,7.996,8.067,.89,1.817,greyText);
  for(let j=0;j<5;j++){
    const x=6.01+j*.193;
    g.box(x,x+.191,8.03,8.34,1.777,2.771,j%2?side:dark);
  }
  for(const x of [1.78,2.34]){
    g.box(x-.133,x+.133,8.17,8.473,.904,1.251,chrome);
    g.box(x-.105,x+.105,8.462,8.503,.962,1.127,black);
    g.box(x-.125,x+.125,8.468,8.532,1.145,1.227,steel);
    g.tube([x,8.476,1.146],[x,8.579,1.063],.013,chrome,null,6);
  }
  for(let k=0;k<7;k++)g.box(1.196,6.914,8.068,8.071,.926+.127*k,.93+.127*k,steel);
  for(let k=0;k<20;k++){
    const x=1.232+k*.288;
    g.box(x,x+.003,8.066,8.069,.901,1.778,steel);
  }
  g.box(4.683,6.113,8.16,8.441,1.735,1.776,steel);
  for(let j=0;j<13;j++) {
    const x=4.766+j*.102;
    g.turn(x,8.322,[[1.535,.042],[1.644,.039,glass],[1.678,.008,chrome],[1.724,.006,steel],[1.73,.038,chrome]],8,steel);
  }
  g.box(1.49,2.64,8.105,8.421,1.595,1.768,steel);
  for(let x=1.60;x<2.64;x+=.16)g.box(x,x+.036,8.356,8.466,1.496,1.624,white);
  for(let j=0;j<5;j++){
    const x=(coffee?4.09:2.549)+j*.109;
    stack(g,x,8.377,.89,5+(j*2)%5);
    if(j!==2)stack(g,x,8.193,.89,4);
  }
  g.box(5.401,6.028,8.021,8.468,.891,1.345,black);
  g.box(5.463,5.947,8.463,8.484,.925,1.271,steel);
  g.box(5.519,5.927,8.473,8.51,1.204,1.222,black);
  g.box(5.527,5.912,8.485,8.491,.962,1.157,rubber);
  // A lower section of worktop carries both cases.
  const base=coffee?.958:1.005;
  glassCabinet(g.at(4.086,9.787,base,Math.PI));
  const bar=g.at(0,0,coffee?1.153:1.005);
  for(let j=0;j<3;j++){
    const x=2.58+j*.128;
    stack(bar,x,9.792,0,6-j);
    bar.turn(x,9.996,[[0,.057],[.093,.06,white],[.131,.054,chrome]],9,rubber);
  }
  for(let j=0;j<4;j++){
    const x=1.61+j*.122,h=.171+.035*(j%2);
    const syrup=j%2?paint(0x916442):paint(0x733a25);
    bar.turn(x,9.76,[[0,.044],[h-.06,.049,syrup],[h-.03,.024,syrup],[h,.021,syrup],[h+.014,.024,black]],8,black);
    bar.box(x-.038,x+.042,9.798,9.813,.028,.11,bag);
  }
  bar.box(2.036,2.465,9.865,9.996,.002,.048,black);
  bar.box(1.167,1.505,9.57,9.94,0,.019,rubber);
  for(let i=0;i<4;i++)rimmedCup(bar,1.247+(i%2)*.137,9.69+Math.floor(i/2)*.114,.02,i%2===0,true);
  const box=g.at(4.545,10.101,base,Math.PI);
  box.box(-.102,.102,0,.017,0,.157,bag);
  printPanel(M,box,"counter",-.09,.09,-.002,.01,.147);
  const end=g.at(6.16,9.746,base,Math.PI);
  end.box(-.134,.121,-.15,.193,0,.226,steel);
  for(let j=0;j<3;j++)end.box(-.104,.096,-.156,-.15,.028+j*.072,.063+j*.072,rubber);
  stack(end,0,.006,.226,8);
  // A single tray on the eastern standing table in the daytime film.
  const b=coffee?g.at(...standTray,-.43):g.at(4.48,15.196,1.055,-.43);
  b.box(-.181,.181,-.121,.121,.001,.011,black);
  b.box(-.163,.163,-.107,.107,.011,.013,card);
  rimmedCup(b,.083,.004,.013,true,true);
  b.box(-.134,-.034,-.065,.029,.013,.021,white);
  printTop(M,b,"badge",-.132,-.036,-.063,.027,.022);
}
