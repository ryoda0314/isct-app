// West counter, stationery and duplicated application forms. The last
// bay is deeper at the paper trimmer than below the application notices.
import { westService } from "./campus3dLibraryWestBay.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";
import { paint, CAST, LINEAR, PAPER, SCREEN } from "./campus3dLibraryFinish.js";
import { white, shade, glint, dark, nickel, varnish, power, raisedPower, fixtureAxes } from "./campus3dLibraryDesks.js";

const cast=paint(0xe8e6dc,CAST),strip=paint(0xfffff9,LINEAR);
const shadow=paint(0x7c786e), seam=paint(0xb4b3aa);
const lip=paint(0xd1b471),tray=paint(0x46475c),green=paint(0x50604b);
const sheet=paint(0xf5f3ea,PAPER),amber=paint(0xf1cdbb),mint=paint(0xbecfc9),blue=paint(0x656587);
const smoked=paint(0x5d5d59,SCREEN), milk=paint(0xd9d9ce,SCREEN);
const pale=paint(0xbbbcb4),fitting=paint(0x8a8a81);
const mesh=paint(0xc6c3b3),detent=paint(0xa04439);

export function alcove(g,w,d,h){
  const y=d*.5;
  shelf(g,-w*.5,w*.5,-y,y,h);
  g.box(-w*.5,w*.5,y-.1,y-.017,h-.161,h-.055,shade);
  for(let i=0;i<3;i++)power(g,w*(i-1)/3+.194,y-.059,h);
}

// In IMG_1077 at 425.57, 429.7, 432.27 and 438.8 s a white, raised
// fitting projects about 5 cm above the maple near the left-hand place.
// The opposite end is out of frame. Do not multiply this by the number
// of seats. The front is a continuous lip, without a run of sockets.
export function journalShelf(g,w,d,h,row){
  const x=w/2, y=d/2;
  const glass=row===1 || row>2;
  const back=y-(glass?.057:0);
  shelf(g,-x,x,-y,back,h);
  g.box(-x+.007,x-.007,back-.126,back-.028,h-.16,h-.05,shade);
  g.box(-x+.002,x-.002,-y+.019,-y+.042,h-.065,h-.046,shade);
  for(const u of [-x+.008,x-.008])g.box(u-.008,u+.008,-y+.023,back-.006,h-.113,h-.047,nickel);
  raisedPower(g.at(-.686,back-.164,h));

  if(row===0){
    // The old outline leaves a service recess open on the hall side.
    // Continue the adjacent cast finish behind this fixed desk.
    g.box(.048,1.028,y+.009,y+.097,.003,2.035,cast);
  }
  if(row===1){
    // 429.38–430.18. Pale backing, vertical joint and exposed
    // metal fitting near the left return. The room beyond isn't seen.
    g.box(-x,x,back+.012,back+.029,0,2.018,pale);
    g.box(-x,x,back+.001,back+.016,.721,.726,shadow);
    g.plane(-x,x,back,.726,2.012,milk);
    const a=g.at(-x+.226,back-.001,h);
    a.box(-.003,.003,0,.003,0,1.282,seam);
    a.box(-.039,.045,-.009,.002,.477,.591,fitting);
    a.box(-.217,.029,-.023,-.004,.573,.61,fitting);
    a.box(-.205,-.163,-.022,0,.07,.587,nickel);
    for(const v of [.137,.312])a.box(-.206,-.052,-.02,-.003,v,v+.02,shade);
    for(const u of [-.026,.031])for(const v of [.494,.549,.585])
      a.tube([u,-.009,v],[u,-.025,v],.004,glint,glint,6);
  }
}

function shelf(g,a,b,lo,hi,h) {
  g.box(a,b,lo,hi,h-.046,h-.006,lip);
  g.box(a,b,lo,hi,h-.006,h,varnish);
}

function trimmer(g) {
  g.box(-.213,.213,-.256,.256,0,.032,tray);
  g.box(-.168,.162,-.233,.233,.032,.034,mesh);
  for(let i=-6;i<=6;i++){
    const u=i*.023;
    g.box(u-.0006,u+.0006,-.231,.232,.034,.0344,shade);
  }
  for(let i=-10;i<=10;i++){
    const v=i*.021;
    g.box(-.16,.161,v-.0007,v+.0007,.034,.0346,shade);
  }
  g.box(-.117,.114,-.232,-.191,.035,.04,white);
  g.box(-.196,-.185,-.217,.218,.032,.068,nickel);
  g.box(.079,.139,-.239,.239,.035,.051,glint);
  for(const u of [.085,.117,.13])g.box(u,u+.004,-.236,.236,.051,.056,shade);
  for(const v of [-.243,.243])g.box(.072,.149,v-.013,v+.013,.032,.078,tray);
  g.box(.066,.154,-.211,-.162,.056,.095,tray);
  g.tube([.11,-.202,.092],[.11,-.166,.092],.016,glint,glint,10);
}

function stapler(g) {
  g.box(-.025,.025,-.074,.074,0,.009,green);
  g.box(-.015,.015,-.067,-.046,.009,.012,glint);
  g.box(-.022,.022,.038,.068,.009,.036,green);
  g.tube([-.024,.062,.03],[.024,.062,.03],.007,glint,glint,10);
  g.box(-.015,.015,-.072,.067,.028,.034,nickel);
  g.box(-.021,.021,-.075,.065,.034,.048,green);
}
function forms(g) {
  g.box(-.161,.161,-.062,.055,0,.006,glint);
  for(const s of [-1,1])g.box(s*.158-.002,s*.158+.002,-.062,.056,0,.162,glint);
  for(let j=0;j<8;j++){
    const h=.216+(j%4)*.003,y=j*.013-.046;
    g.box(-.148,.148,y,y+.012,.006,h,j<4?amber:mint);
    if(j===0){
      g.plane(-.114,.096,y-.0007,.168,.178,seam);
      for(let i=0;i<4;i++)g.plane(-.134,.129,y-.0007,.084+i*.019,.085+i*.019,shade);
    }
  }
  g.box(-.157,.157,-.063,-.062,.006,.044,white);
}

function copyDesk(M,g,w,d,h) {
  const x=w*.5,y=d*.5;
  shelf(g,-x,-.033,-y,y,h);
  shelf(g,-.033,x,-y,y-.25,h);
  trimmer(g.at(-.961,-.023,h,-.086));
  stapler(g.at(-.564,.169,h,1.264));
  stapler(g.at(-.449,.157,h,.924));
  forms(g.at(.332,-.021,h,.018));
  g.box(.031,.148,-.037,.022,h,h+.124,sheet);
  // Notice board against the shallow part of the wall.
  for(let i=0;i<2;i++)cardFace(M,g,"notice",.294+i*.267,.54+i*.267,.087,h+.558,h+.902);
  cardFace(M,g,"notice",.434,.663,.087,h+.408,h+.533);
  const b=g.at(.77,-.027,h);
  b.face([-.168,0,0],[.168,0,0],[.168,.113,.386],[-.168,.113,.386],[0,-.96,.281],white);
  b.face([.149,.002,.003],[-.149,.002,.003],[-.149,.116,.382],[.149,.116,.382],[0,.96,-.28],blue);
  cardFace(M,b,"copy",-.156,.156,-.001,.008,.381,.109);
}

function recess(g,w,d,h) {
  const x=w*.5,y=d*.5;
  g.box(-x,x,-y,y,0,h,cast);
  for(const u of [-.934,.934]){
    g.plane(u-.001,u+.001,-y-.0008,0,h,seam);
    for(const z of [.222,.812,1.402]){
      for(const d0 of [-.112,.112])
        g.tube([u+d0,-y,z],[u+d0,-y-.002,z],.012,shade,shadow,9);
    }
  }
  for(let i=0;i<5;i++){
    const s=i*.036;
    g.box(-x,x,y-.239+s,y-.221+s,-.018,0,shade);
  }
}
function closedBay(g,w,d,h) {
  const x=w*.5,y=-d*.5;
  g.box(-x,x,y,-y,0,h,cast);
  g.box(-x+.025,.31,y-.028,y,0,2.015,shade);
  g.box(-x+.056,.276,y-.036,y-.025,.009,2.007,seam);
  for(const s of [-1,1]){
    const t=-.51+.027*s;
    g.box(t-.009,t+.009,y-.051,y-.035,.875,1.016,nickel);
  }
  g.box(.367,1.29,y-.034,y,.018,1.391,shadow);
  g.box(.384,1.277,y-.041,y-.033,.021,1.374,shade);
  g.tube([1.13,y-.044,1.26],[1.13,y-.074,1.26],.041,glint,detent,11);
  g.tube([1.13,y-.043,1.106],[1.13,y-.051,1.106],.059,nickel,dark,11);
}
export function westCounter(M,it,r,z0,z1) {
  if(!["alcoveHead","alcoveLight","preparationShelf","copyPanel","copyDesk","journalGlazing","westService"].includes(it.style))return false;
  const {g,w,d}=fixtureAxes(M.m,r,z0);
  const h=z1-z0;
  if(it.style==="journalGlazing"){
    const x=w/2,y=-d/2;
    g.box(-x,x,y+.002,-y,0,h,shadow);
    g.box(-x,x,y-.001,y+.004,.718,.725,dark);
    g.plane(-x,x,y,.725,h,smoked);
    for(const u of [-x,x])g.box(u-.007,u+.007,y-.002,y+.005,.72,h,nickel);
  }
  if(it.style==="alcoveHead")recess(g,w,d,h);
  if(it.style==="alcoveLight") {
    g.box(-w/2,w/2,-d/2,d/2,.024,h,shade);
    g.box(-w/2+.01,w/2-.01,-d/2+.007,d/2-.007,.008,.024,strip);
  }
  if(it.style==="preparationShelf")shelf(g,-w/2,w/2,-d/2,d/2,h);
  if(it.style==="westService")westService(M,g,w,d,h);
  if(it.style==="copyPanel")closedBay(g,w,d,h);
  if(it.style==="copyDesk")copyDesk(M,g,w,d,h);
  return true;
}
