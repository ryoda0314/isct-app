// Equipment beneath the low concrete ceiling. Filmed from the sofa in
// IMG_1087 (8.86, 15.76 and 20.90 s) and IMG_1462 (194–204 s).
import { paint, ALLOY, BOARD } from "./campus3dTakiSpace.js";
import { steel, black, white, rubber, rounded, runTube } from "./campus3dTakiJoinery.js";
import { printPanel } from "./campus3dTakiPrints.js";
import { lettering } from "./campus3dTakiLetters.js";
import { pinned } from "./campus3dTakiNotices.js";

const pi=Math.PI;
const lid=paint(0xf4f3ee),casing=paint(0xe8e8e1),shadow=paint(0x908e87),blackout=paint(0x29292d);
const leg=paint(0x5d5e63,ALLOY),cool=paint(0x9499a4),grey=paint(0xc4c6c3),label=paint(0xe2ddc9);
const dark=paint(0x373741),screen=paint(0x364259),ink=paint(0x494c57),copy=paint(0x9eafa5);
const red=paint(0xa52e32),lit=paint(0xe95548),blue=paint(0x2a507c),oak=paint(0xa49472,BOARD);

// Independently model the output slot, the touch panel on its incline,
// three drawers and the document feeder. The unit faces into the room.
function plazaCopier(g){
  for(const x of [-.28,.28])for(const y of [-.26,.26]){
    g.tube([x,y,.014],[x,y,.078],.029,leg,rubber);
    g.tube([x-.017,y,.031],[x+.017,y,.031],.03,rubber,leg,7);
  }
  g.box(-.29,.29,-.287,.313,.046,.092,dark);
  g.box(-.322,.326,-.314,.315,.076,.676,shadow);
  g.box(-.325,.326,-.319,.31,.099,.671,casing);
  for(const [i,[z,w]] of [[.077,.193],[.195,.305],[.308,.419],[.422,.674]].entries()){
    const j=i===3;
    rounded(g.at(0,-.304),.646,.071,.01,z,w-z,casing,white,2);
    const x=j?-.042:0;
    g.plane(x-.074,x+.074,-.341,w-.072,w-.035,leg);
    g.box(x-.076,x+.076,-.35,-.34,w-.046,w-.034,grey);
    g.plane(-.255,-.194,-.341,w-.071,w-.056,cool);
    g.plane(-.252,-.206,-.342,w-.067,w-.063,ink);
    g.plane(.262,.291,-.342,w-.069,w-.058,shadow);
  }
  g.box(-.314,.321,-.321,.303,.667,.681,dark);
  g.box(-.32,-.153,-.312,.315,.68,1.057,casing);
  g.box(-.207,.318,.069,.318,.681,1.053,ink);
  g.box(-.166,.31,.059,.145,.687,.947,blackout);
  g.box(-.19,.281,-.287,.084,.672,.708,ink);
  g.box(-.12,.123,-.231,.076,.706,.714,white);
  g.box(-.316,.324,-.312,.309,.944,1.004,dark);
  g.box(-.316,.321,-.306,.311,.995,1.043,white);
  rounded(g.at(0,.021),.626,.573,.041,1.045,.063,lid,casing,3);
  g.box(-.287,-.056,-.206,.23,1.103,1.188,casing);
  g.box(-.058,.279,-.18,.221,1.104,1.14,blackout);
  g.box(-.057,.22,-.16,.22,1.14,1.156,shadow);
  rounded(g.at(-.143,.001),.301,.481,.043,1.181,.016,lid,white);
  g.box(-.058,.191,-.003,.191,1.155,1.166,lid);
  // Front control panel with a white status strip.
  g.box(.054,.283,-.385,-.304,.922,.971,black);
  for(const [x,b,y,z,t] of [[.026,.282,-.383,.955,1.128],[.041,.267,-.386,.97,1.113],
    [.047,.26,-.388,.985,1.106],[.047,.26,-.389,1.091,1.106]]){
    const offset=(z-.955)*.39,a=y+offset,u=a+(t-z)*.39;
    g.face([x,a,z],[b,a,z],[b,u,t],[x,u,t],[0,-.93,.36],
      x===.026?dark:x===.041?screen:y===-.389?blue:cool);
  }
  for(let j=0;j<3;j++){
    const x=.052+.068*j;
    g.face([x,-.372,.993],[x+.061,-.372,.993],[x+.061,-.34,1.078],[x,-.34,1.078],[0,-.93,.35],j===0?copy:grey);
  }
  const side=g.at(.326,0,0,pi/2);
  side.box(-.217,.219,-.016,0,.116,.52,casing);
  for(let j=0;j<3;j++)for(let i=0;i<9;i++){
    const p=j*.151-.269,z=.538+i*.009;
    side.plane(p,p+.124,-.003,z,z+.0038,shadow);
  }
  side.plane(-.308,-.263,-.002,.231,.412,leg);
  side.plane(.23,.274,-.002,.236,.386,grey);
  side.plane(-.219,.206,-.018,.495,.52,steel);
  runTube(g,[[-.246,.251,.281],[-.316,.391,.177],[-.26,.42,.014],
    [-.124,.459,.012],[-.156,.564,.008]],.009,black,5);
}

function copyCard(g,h){
  g.box(-.129,.129,-.144,.142,.02,h,white);
  g.box(-.127,.127,-.157,-.128,.083,.92,casing);
  g.plane(-.085,.019,-.158,.78,.831,steel);
  g.plane(-.075,.015,-.159,.81,.822,blackout);
  g.tube([.063,-.146,.811],[.063,-.163,.811],.031,leg,silver,9);
  g.box(-.109,.104,-.129,.117,h,h+.01,blackout);
  g.plane(-.069,.073,-.146,.945,.978,ink);
}

function loungeAED(g,h){
  const r=.161;
  g.box(-r,r,-.162,.157,.009,h-.174,white);
  g.box(-r,r,-.022,.157,h-.174,h-.079,white);
  g.face([-r,-.161,h-.173],[r,-.161,h-.173],[r,.056,h-.069],[-r,.056,h-.069],[0,-.432,.9],black);
  g.tube([0,-.041,h-.106],[0,-.049,h-.082],.047,steel,grey,9);
  g.plane(-.107,.107,-.164,.206,h-.193,leg);
  g.plane(-.097,.097,-.166,.214,h-.208,blackout);
  g.plane(-.053,.036,-.167,.241,h-.29,dark);
  g.box(-.169,.169,.105,.114,h-.068,h+.079,lid);
  lettering(g.at(.028,.102,h-.042),"AED",.194,.089,red,.009);
  for(const x of [-.12,-.089])g.tube([x,.101,h+.021],[x,.098,h+.021],.028,red,red,9);
  g.face([-.146,.097,h+.004],[-.065,.097,h+.004],[-.105,.097,h-.037],[-.107,.097,h-.037],[0,-1,0],red);
  g.plane(-.108,-.103,.096,h-.002,h+.03,lid);
  g.plane(-.123,-.089,.096,h+.011,h+.016,lid);
}

function loungeTree(g){
  const greens=[0x53683e,0x526541,0x648356,0x4b5e36,0x799560].map(x=>paint(x));
  g.turn(0,0,[[0,.114],[.018,.126,casing],[.321,.165,lid],[.337,.166,white]],16,leg);
  g.tube([0,0,.329],[.019,.017,1.54],.015,oak,shadow,7);
  for(let j=0;j<34;j++){
    const p=g.at(0,0,.579+.028*j,2.39996*j);
    const r=.093+.087*Math.sin(pi*j/36);
    p.tube([.012,0,0],[r-.021,0,.239],.0037,greens[0],null,4);
    for(let k=0;k<9;k++){
      const a=k/9,s=k%2?1:-1;
      const x=r*a*.79+.012,z=a*.247;
      const c=greens[(j+k*3)%5];
      p.face([x,0,z],[x+.028,.019*s,z+.067],[x+.03,.032*s,z+.096],
        [x-.003,.023*s,z+.059],[.64,-.52*s,.42],c);
      p.face([x,0,z],[x+.028,-.014*s,z+.039],[x+.048,-.038*s,z+.053],
        [x+.023,-.036*s,z+.034],[.79,.36*s,.41],greens[(j*3+k)%5]);
    }
  }
}

const silver=paint(0xc4c1bb,ALLOY);
const trim=paint(0xe9e7df),panel=paint(0xebe9e2),louver=paint(0x979895);

function leaf(g,w,h,handle=1){
  g.box(-w/2,w/2,-.011,.001,.006,h,shadow);
  g.box(-w/2+.005,w/2-.005,-.015,-.01,.019,h-.007,panel);
  if(!handle)return;
  const x=handle*(w/2-.077);
  g.tube([x,-.015,.979],[x,-.039,.979],.027,steel,leg,9);
  g.tube([x,-.016,.904],[x,-.046,.904],.036,steel,silver,10);
  g.tube([x,-.037,.904],[x,-.094,.904],.015,silver,steel,6);
  if(handle<0)g.tube([x,-.092,.904],[x+.117,-.092,.904],.014,silver,steel,6);
  else g.tube([x,-.042,.901],[x,-.042,.833],.016,steel,silver,6);
}

export function rearWall(M,g){
  const p=g.at(20.695,48.596,0,Math.atan2(3.25,4.01)).at(0,-.08);
  p.box(-.272,5.152,-.012,.003,.002,.052,shadow);
  leaf(p.at(2.429,0),.747,2.337,0);
  leaf(p.at(3.18,0),.75,2.337,-1);
  p.box(3.558,4.405,-.012,.004,0,2.337,leg);
  for(let i=0;i<131;i++){
    const z=.019+.01768*i;
    p.face([3.56,-.025,z],[4.401,-.025,z],[4.401,-.013,z+.01],[3.56,-.013,z+.01],[0,-.65,.76],louver);
  }
  p.box(3.971,3.981,-.026,-.011,.009,2.339,grey);
  p.box(.247,1.33,-.01,.002,.089,1.158,shadow);
  for(const [a,b] of [[.252,.617],[.621,1.324]])p.box(a,b,-.014,.003,.095,1.152,trim);
  p.tube([.979,-.015,1.016],[.979,-.026,1.016],.072,leg,red,15);
  p.tube([.979,-.028,1.016],[.979,-.039,1.016],.05,red,lit,11);
  p.box(.568,.59,-.028,-.013,1.019,1.14,steel);
  for(let j=0;j<6;j++){
    const x=.806+.055*j;
    p.plane(x,x+.039,-.016,.809,.815,shadow);
    p.plane(x+.017,x+.022,-.016,.794,.828,shadow);
  }
  // The angled return and sliver behind the copy machine were open
  // to the upper shell in the old simplified plan.
  p.box(-.273,.107,-.001,.21,.023,3.244,panel);
  g.box(20.444,20.639,47.646,48.58,.004,3.24,panel);
  g.box(20.618,20.648,47.644,48.485,.002,.061,shadow);
  g.box(20.453,20.643,47.638,47.653,.002,.061,shadow);
  p.box(-.013,.663,-.017,.002,1.519,2.069,label);
  p.plane(.003,.646,-.019,1.533,2.06,panel);
  printPanel(M,p,"campus",.018,.631,-.022,1.555,2.042);
  pinned(M,p.at(0,-.005),"forms",.347,1.197,.466,.278);
  const q=g.at(26.127,51.76);
  q.box(-1.407,.721,-.006,.002,.003,.044,shadow);
  leaf(q,.865,2.091,-1);
}

export const rearFittings={plazaCopier,copyCard,loungeAED,loungeTree};
