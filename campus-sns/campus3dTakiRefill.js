// The opposite side of the island. Compare IMG_1063 7.26–10.00
// and IMG_0723 528.11, 545.22 and 546.67–548.46.
import { paint, ALLOY, LCD } from "./campus3dTakiSpace.js";
import { white, steel, rubber, black, rounded, runTube } from "./campus3dTakiJoinery.js";
import { printPanel } from "./campus3dTakiPrints.js";
import { kitchenName } from "./campus3dTakiVinyl.js";
import { wallSocket } from "./campus3dTakiOvens.js";

const ivory=paint(0xedede8),shell=paint(0xf8f7f4),mid=paint(0xbab9b5);
const paper=paint(0xf3f2ef),mint=paint(0xc4d781),red=paint(0xad3732);
const inset=paint(0x655e58),dark=paint(0x363837),trim=paint(0xbcbcc1,ALLOY);
const button=paint(0xe03321,LCD),hot=paint(0xca4843),whiteLed=paint(0xebf5ff,LCD);

function refill(g,h,it,M){
  rounded(g,.335,.449,.027,.005,.023,rubber);
  rounded(g,.366,.477,.014,.028,.737,ivory);
  const f=-.239;
  g.box(-.179,.179,-.115,.233,.765,h-.173,shell);
  g.box(-.18,.18,f,.232,h-.194,h-.007,shell);
  rounded(g,.368,.478,.014,h-.008,.008,ivory);
  g.box(-.16,.16,-.237,-.107,.764,.777,white);
  g.box(-.146,.146,-.217,-.129,.777,.781,mid);
  for(let i=0;i<8;i++)g.box(-.143,.14,-.215+i*.011,-.21+i*.011,.781,.785,white);
  g.box(-.085,.074,-.225,-.187,.785,.786,mint);
  g.box(.085,.136,-.185,-.141,.782,.785,black);
  for(const s of [-1,1]){
    const x=s*.071;
    g.box(x-.025,x+.025,-.139,-.108,.883,1.002,ivory);
    g.box(x-.026,x+.026,-.148,-.132,.884,.909,paper);
    g.tube([x,-.173,1.065],[x,-.173,1.018],.011,trim,steel);
    g.plane(x-.018,x+.018,-.116,.819,.862,s<0?hot:mid);
    const side=g.at(.184*s,.029,.61,s*Math.PI/2);
    side.plane(-.048,.048,0,-.012,.013,mid);
    side.plane(-.039,.039,-.001,-.007,.003,inset);
  }
  for(let i=0;i<5;i++){
    const x=-.108+.055*i;
    g.plane(x-.014,x+.014,f-.001,1.155,1.163,mid);
    g.tube([x,f,1.178],[x,f-.002,1.178],.0042,mid,i===1 || i===3?whiteLed:steel,6);
  }
  g.plane(-.14,-.02,f-.001,1.095,1.146,mint);
  for(let i=0;i<2;i++)g.plane(-.121,-.037+i*.012,f-.002,1.104+i*.019,1.111+i*.019,inset);
  g.plane(-.148,.161,f-.001,.484,.719,mid);
  printPanel(M,g,"refill",-.145,.157,f-.002,.495,.712);
  g.box(-.119,.121,-.197,-.082,h,h+.002,paper);
  g.box(-.089,.056,-.137,-.116,h+.002,h+.003,mint);
  for(let j=0;j<4;j++)g.box(-.091,.08-j*.005,-.148-.011*j,-.144-.011*j,h+.002,h+.003,mid);
}
function refillWall(g,h,it,M){
  g.box(-3.187,3.29,.002,.026,.006,.048,white);
  wallSocket(g.at(1.301,-.002,.213));
  runTube(g,[[1.301,-.03,.227],[1.276,-.05,.142],[1.296,-.04,.032],
    [1.326,-.053,.009],[2.62,-.063,.009],[2.876,-.104,.036]],.004,rubber,5);
  g.box(2.745,3.094,-.009,.005,1.799,1.967,shell);
  printPanel(M,g,"bottle",2.758,3.081,-.01,1.825,1.953);
}

function kitchenReel(g,h,it,M){
  g.box(-.322,.322,-.005,.015,0,h,inset);
  g.box(-.315,.315,-.009,-.004,.007,h-.007,ivory);
  printPanel(M,g,"reel",-.195,.195,-.01,h-.431,h-.341);
  const dot=h-.169;
  g.tube([0,-.009,dot],[0,-.026,dot],.044,hot,red,16);
  g.tube([0,-.027,dot],[0,-.039,dot],.034,red,button,14);
  g.tube([0,-.039,dot],[0,-.04,dot],.009,button,paint(0xffb04a,LCD),9);
}
function kitchenGrille(g,h){
  g.box(-.312,.312,-.003,.017,.012,h,dark);
  for(const x of [-.305,.305])g.box(x-.008,x+.008,-.016,.021,.005,h,ivory);
  for(let i=0;i<98;i++){
    const z=.02+(h-.024)*i/98;
    g.face([-.3,-.017,z],[.3,-.017,z],[.3,-.006,z+.012],[-.3,-.006,z+.012],[0,-.737,.676],white);
    g.plane(-.3,.3,-.017,z-.004,z+.002,trim);
  }
}

function kitchenNotice(g,h,it,M){
  rounded(g,.367,.354,.015,.005,.023,rubber);
  g.turn(0,0,[[.027,.154],[.038,.166,red],[.062,.134,hot],[.659,.023,red],[.666,.017,hot]],14,red);
  g.box(-.212,.212,-.022,.022,h-.03,h,red);
  for(const s of [-1,1]){
    const p=g.at(0,0,0,s===1?0:Math.PI);
    const y=z=>-.216+.197*z/h;
    for(const x of [-.202,.202]){
      p.tube([x,-.211,.002],[x,-.014,h-.011],.013,red,red,6);
      p.tube([x,-.161,.25],[x,.003,.25],.0067,steel);
    }
    p.face([-.204,y(.16),.16],[.204,y(.16),.16],[.204,y(h),h],[-.204,y(h),h],[0,-.982,.189],red);
    if(s===1){
      p.face([-.15,y(.551)-.002,.551],[.15,y(.551)-.002,.551],[.15,y(.98)-.002,.98],[-.15,y(.98)-.002,.98],[0,-.982,.189],shell);
      printPanel(M,p,"kitchenGuide",-.145,.145,y(.558)-.003,.558,.975,y(.975)-y(.558));
    }
  }
}
export const refillFittings={refill,refillWall,kitchenGrille,kitchenNotice,kitchenReel,kitchenName};
