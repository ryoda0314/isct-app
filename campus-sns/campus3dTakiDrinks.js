// Japanese drink dispenser. The close pass in IMG_0723, 537.86–542.80,
// shows three different shelf heights, ten switches on each shelf,
// and a card reader beside the window. No product images or logos.
import { paint, ALLOY, LCD } from "./campus3dTakiSpace.js";
import { black, rubber, white, steel } from "./campus3dTakiJoinery.js";
import { printPanel } from "./campus3dTakiPrints.js";

const snow=paint(0xf6f6f4),alum=paint(0xc4c6c8,ALLOY),chrome=paint(0xe6e6e4,ALLOY);
const pearl=paint(0xe5e6e8),strip=paint(0xf1f2ff,LCD),caseLight=paint(0xd7dded,LCD);
const enamel=paint(0xddf0fb,LCD),badge=paint(0x36476b,LCD),switchCap=paint(0x444449,ALLOY);
const glass=paint(0x798190,LCD),smoke=paint(0x696661,ALLOY);
const red=paint(0xb7392a),lime=paint(0x8fa353,LCD),yellow=paint(0xe3c25e,LCD);
const navy=paint(0x344c81,LCD),tea=paint(0xb67a41,LCD),cream=paint(0xe3d6ba,LCD);

const assortment=[
  [0x373232,0x373232,0xb6986c,0xb6986c,0xa39064,0x41498a,0x41498a,0xa3784b,0xc5a95d,0x3d4a79],
  [0xb9bf66,0xb9bf66,0x4883a6,0x4883a6,0x4883a6,0xd3cabc,0xd3cabc,0xd3cabc,0xd1b07e,0x9a8463],
  [0xc2d3df,0xc2d3df,0xb78f4e,0xc6974c,0xae3232,0xb73b36,0xdbbb76,0xe1b365,0x23242d,0x23242d]
];

function bottle(g,z,row,j){
  const x=-.392+j*.0795,y=-.208;
  const pet=row===1?j<8:row===2 && j<2;
  const height=pet?.231:row===2?(j>7?.225:.181):row===1?.158:.143;
  const shell=paint(assortment[row][j],LCD);
  const band=pet?(j<2?strip:tea):row===2 && j>7?lime:j%3===2?navy:cream;
  const top=z+height;
  const profile=[[z,.03],[z+.011,.034,alum],[top-(pet?.049:.016),.034,shell]];
  if(pet)profile.push([top-.023,.016,row===1?tea:pearl],[top-.014,.013,alum],[top,.016,j<2?lime:red]);
  else profile.push([top-.005,.031,shell],[top,.031,chrome]);
  g.turn(x,y,profile,7,pet?white:alum);
  // A coloured label with a band or a vertical stroke at the front.
  const a=z+height*.34,b=z+height*.67;
  if(pet){
    g.plane(x-.022,x+.022,y-.035,a,b,band);
    for(let k=0;k<3;k++)g.plane(x-.012,x+.012,y-.036,a+.013*k+.008,a+.013*k+.013,navy);
  }else{
    g.plane(x-.023,x+.023,y-.035,b-.012,b+.005,band);
    g.plane(x-.005,x+.005,y-.036,a-.007,b-.012,band);
  }
  const f=-.274;
  g.box(x-.031,x+.031,f+.003,f+.013,z-.007,z+.014,badge);
  g.plane(x-.017,x+.017,f+.002,z-.001,z+.006,cream);
  g.tube([x-.022,f-.003,z-.023],[x+.022,f-.003,z-.023],.009,switchCap,switchCap,6);
  g.plane(x-.012,x+.012,f-.013,z-.025,z-.022,enamel);
}

function controls(g,M){
  // Payment panel and inclined enamel bezels under the display.
  printPanel(M,g,"pay",-.444,-.087,-.287,.603,.866);
  printPanel(M,g,"returnCoin",.075,.211,-.289,.826,.88);
  g.box(.406,.519,-.287,-.279,1.01,1.297,black);
  g.plane(.421,.502,-.289,1.109,1.197,enamel);
  g.plane(.419,.508,-.289,1.221,1.276,badge);
  for(let k=0;k<3;k++)g.plane(.424+.032*k,.443+.032*k,-.29,1.034,1.069,smoke);
  g.plane(.402,.525,-.287,1.308,1.581,pearl);
  for(let i=0;i<10;i++){
    const z=1.325+.024*i;
    g.plane(.414,.505+(i%3)*.007,-.288,z,z+.013,[yellow,yellow,steel,white,lime,badge,white,steel,red,white][i]);
  }
  const label=g.at(.404,-.288,1.853);
  for(let j=0;j<3;j++)printPanel(M,label,"sale",0,.12,0,-.062*j-.059,-.062*j);
  for(const [x,z,r] of [[.156,.716,.079],[.256,.803,.062],[.346,.847,.04]]){
    g.tube([x,-.281,z],[x,-.311,z],r,red,red,14);
    g.tube([x,-.31,z],[x,-.315,z],r*.706,steel,smoke,11);
    g.box(x-r*.623,x+r*.623,-.319,-.314,z-.009,z+.01,rubber);
    if(r>.07)g.plane(x-.04,x+.04,-.32,z-.018,z-.007,paint(0x6fc192,LCD));
  }
  g.box(.417,.469,-.309,-.277,.658,.792,chrome);
  g.tube([.443,-.308,.744],[.443,-.327,.744],.016,steel,black);
  g.box(.35,.476,-.284,-.275,.302,.454,red);
  g.plane(.367,.461,-.286,.333,.448,rubber);
  g.box(.361,.465,-.306,-.284,.321,.341,red);
  g.box(-.42,.23,-.283,-.272,.321,.513,rubber);
  g.plane(-.397,.212,-.285,.365,.508,smoke);
  g.plane(-.383,.194,-.287,.467,.505,steel);
  g.box(-.42,.23,-.301,-.282,.311,.333,black);
  for(let i=0;i<6;i++)g.plane(.316,.416,-.283,.193+i*.007,.196+i*.007,steel);
}

function kitchenDrinks(g,h,it,M){
  for(const x of [-.413,.413]){
    g.box(x-.061,x+.061,-.558,.227,.002,.015,steel);
    g.box(x-.023,x+.023,-.429,.231,.015,.042,alum);
    g.box(x-.049,x+.049,-.279,.198,.042,.118,smoke);
    g.turn(x,-.397,[[.039,.019],[.051,.019,chrome]],6,steel);
  }
  g.box(-.543,.543,-.14,.28,.084,h,snow);
  g.box(-.543,.543,-.281,-.137,.084,.924,snow);
  g.box(-.543,.543,-.281,-.137,h-.076,h,snow);
  g.box(-.543,-.476,-.281,-.139,.922,h-.075,snow);
  g.box(.401,.543,-.281,-.139,.922,h-.075,snow);
  g.plane(-.476,.401,-.142,.924,h-.076,glass);
  g.plane(-.543,.543,-.282,.103,.124,steel);
  for(const [i,z] of [[0,.966],[1,1.214],[2,1.549]]){
    g.box(-.472,.399,-.276,-.143,z-.039,z-.003,strip);
    g.plane(-.462,.388,-.277,z-.017,z-.012,caseLight);
    for(let j=0;j<10;j++)bottle(g,z,i,j);
  }
  const pane=[[-.476,-.265,.93],[.401,-.265,.93],[.401,-.265,h-.079],[-.476,-.265,h-.079]];
  M.glassy?.quad(pane.map(g.pt),g.world([0,-1,0]),paint(0xd3dae5));
  controls(g,M);
  // Small units on top and the white folded panel to the right.
  g.box(-.126,.106,-.051,.093,h,h+.164,steel);
  g.plane(-.103,.082,-.053,h+.013,h+.155,black);
  g.plane(-.051,.048,-.054,h+.043,h+.13,pearl);
  g.box(-.245,-.193,-.03,.056,h,h+.091,rubber);
  const b=g.at(.647,-.088,0,-.215);
  b.box(-.089,.057,-.016,.014,.011,.712,snow);
  b.box(.036,.081,-.024,.039,.01,.714,white);
  b.plane(-.01,.044,-.0165,.642,.706,paint(0xc1d2ae));
}

export const drinkFittings={kitchenDrinks};
