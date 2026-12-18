// One broad, black-fronted oven with a card hanging from the handle,
// and two smaller units with white controls. IMG_1063 1.76 and 3.73 s.
import { paint, ALLOY, LCD } from "./campus3dTakiSpace.js";
import { black, rubber, steel, white, rounded, runTube } from "./campus3dTakiJoinery.js";
import { printFace, printPanel } from "./campus3dTakiPrints.js";
import { pantryVinyl } from "./campus3dTakiVinyl.js";

const milk=paint(0xf2f1ee),ink=paint(0x16171c),edge=paint(0x48484d,ALLOY);
const window=paint(0x303038,ALLOY),paper=paint(0xf4f1e4),alum=paint(0xd5d4ce,ALLOY);

function feet(g,a,b){
  for(const x of [-a,a])for(const y of [-b,b])
    g.turn(x,y,[[0,.022],[.006,.027,rubber],[.019,.023,black]],8);
}
function grille(g,w,d){
  const f=g.at(-w*.5-.001,0,.046,-Math.PI/2);
  for(let j=0;j<5;j++){
    const z=j*.009;
    for(let i=0;i<4;i++)f.plane(-.152+i*.064,-.105+i*.064,0,z,z+.0031,steel);
  }
  f.plane(-.153,-.074,0,.096,.146,white);
  for(let j=0;j<5;j++)f.plane(-.145,-.092+j*.006,-.0006,.1+j*.008,.103+j*.008,steel);
  g.box(-w*.333,w*.333,d*.372,d*.476,.102,.19,alum);
}
function ovenSmall(g,h,it,M){
  feet(g,.173,.127);
  rounded(g,.454,.411,.013,.017,h-.017,milk);
  const y=-.206;
  grille(g,.454,.411);
  g.box(-.222,.133,y-.019,y,.029,h-.038,white);
  g.plane(-.219,.124,y-.021,.041,h-.049,ink);
  g.plane(-.191,.099,y-.022,.065,h-.07,window);
  g.plane(-.191,.099,y-.0225,h-.09,h-.079,edge);
  g.box(.12,.144,y-.039,y,.042,h-.049,milk);
  printPanel(M,g,"ovenTape",-.108,.072,y-.001,h-.035,h-.004);
  printPanel(M,g,"ovenKeys",.151,.221,y-.002,.076,h-.022);
  g.box(.143,.222,y-.017,y+.002,.021,.069,white);
}
function ovenWide(g,h,it,M){
  feet(g,.209,.162);
  rounded(g,.502,.447,.017,.015,.056,rubber,ink);
  rounded(g,.51,.455,.013,.07,h-.07,milk);
  grille(g,.51,.455);
  for(let i=0;i<13;i++){
    const x=i*.026-.156;
    g.box(x-.008,x+.008,.135,.195,h,h+.005,edge);
  }
  const y=-.228;
  g.box(-.247,.249,y-.014,y+.001,.071,h-.002,ink);
  g.plane(-.216,.152,y-.015,.147,h-.058,window);
  g.plane(-.216,.152,y-.0154,.262,.287,edge);
  g.plane(.173,.232,y-.015,.138,.232,black);
  for(let i=0;i<4;i++)g.plane(.182,.221,y-.016,.148+i*.02,.151+i*.02,white);
  g.plane(.174,.228,y-.015,.267,.294,paint(0x33383b,LCD));
  for(const x of [-.209,.209])g.box(x-.011,x+.011,y-.058,y,.342,.363,black);
  g.box(-.247,.247,y-.071,y-.056,.339,.364,ink);
  g.box(-.236,.236,y-.0717,y-.071,.359,.362,edge);
  const a=[-.114,y-.079,.098],b=[.052,y-.079,.011],c=[.195,y-.075,.257],d=[.029,y-.075,.344];
  runTube(g,[[.01,y-.056,.403],d,[.068,y-.056,.346]],.0014,rubber,4);
  g.face(a,b,c,d,[0,-1,.017],paper);
  printFace(M,g,"ovenSlip",[a,b,c,d].map(([x,y,z])=>[x,y-.001,z]),[0,-1,.017]);
  runTube(g,[[-.14,.16,.064],[-.29,.155,.046],[-.361,.115,.009],[-.426,.115,.007]],.0041,black,5);
}
export function wallSocket(g){
  g.box(-.037,.037,-.007,.013,-.058,.058,milk);
  g.plane(-.023,.023,-.008,-.044,.044,white);
  for(const x of [-.007,.007])for(const z of [-.033,.008])g.plane(x-.002,x+.002,-.009,z,z+.016,black);
  g.box(-.023,.021,-.036,-.007,.002,.033,black);
  g.plane(-.019,.019,-.0093,-.056,-.039,paint(0xe2d08c));
}
function pantryWall(g){
  pantryVinyl(g);
  const socket=g.at(-2.205,0,.213);
  wallSocket(socket);
  runTube(g,[[-2.205,-.029,.229],[-2.018,-.03,.251],[-1.958,-.052,.297],
    [-1.935,-.105,.361],[-1.925,-.133,.535],[-1.943,-.126,.821],[-1.926,-.16,.865],
    [-1.888,-.215,.884],[-1.884,-.217,.889]],.0045,rubber,5);
  g.box(-3.48,3.48,-.001,.045,.01,.048,alum);
}
export const ovenFittings={ovenSmall,ovenWide,pantryWall};
