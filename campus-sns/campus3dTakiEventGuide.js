// West edge of the event space. In particular, the kiosk is carried by
// a tilted steel tray with a separate battery, not by a vertical box.
import { paint, ALLOY } from "./campus3dTakiSpace.js";
import { black, white, steel, rubber, runTube, rounded } from "./campus3dTakiJoinery.js";
import { wheel } from "./campus3dTakiLanding.js";
import { printPanel } from "./campus3dTakiPrints.js";

const wall=paint(0xf1efe9),trim=paint(0xb1b1aa,ALLOY),eggshell=paint(0xf8f8f3);
const shade=paint(0x9a9a98,ALLOY),frame=paint(0xe8e9e4);
const lcd=paint(0x12141a),caseTone=paint(0x2d2c2e),metal=paint(0x535354,ALLOY);
const sprigs=[0x955a51,0xd8bd50,0xeac880,0xeda8ad,0xe27965,0xefa666].map(v=>paint(v));

function slopedFrame(g,w,y0,y1,z0,z1,d,col){
  const v=(y1-y0)/(z1-z0);
  const front=[[-w,y0,z0],[w,y0,z0],[w,y1,z1],[-w,y1,z1]];
  const back=front.map(([x,y,z])=>[x,y+d,z]);
  g.face(...front,[0,-1,v],col);
  g.face(...back,[0,1,-v],col);
  const normals=[[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]];
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    g.face(front[i],front[j],back[j],back[i],normals[i],col);
  }
}

function tiltGuide(g,h,it,M){
  for(const x of [-.187,.187])for(const y of [-.21,.204])wheel(g,x,y,x+y+.36);
  g.box(-.215,.215,-.235,.234,.058,.084,metal);
  g.box(-.21,.21,-.23,.23,.083,.092,black);
  rounded(g.at(.022,.086),.321,.231,.019,.092,.141,metal,caseTone,2);
  for(let i=0;i<7;i++){
    const x=-.093+.021*i;
    g.box(x,x+.008,.199,.205,.122,.196,black);
  }
  // The lens of the little status light stands almost flush in the rim.
  slopedFrame(g,.31,-.246,.134,.234,h,.043,lcd);
  slopedFrame(g,.261,-.171,.14,.321,h-.098,.032,black);
  printPanel(M,g,"eventGuide",-.298,.298,-.241,.253,h-.019,.366);
  const line=z=>-.246+.38*(z-.234)/(h-.234)+.075;
  for(const x of [-.177,.177]){
    g.tube([x,-.217,.089],[x,line(.96),.96],.026,metal,black);
    g.tube([x,.212,.096],[x,line(.736),.736],.015,metal,steel);
    g.tube([x,-.04,.309],[x,.217,.097],.012,metal);
  }
  for(const x of [-.243,.243]){
    runTube(g,[[x,.135,1.052],[x,.223,1.032],[x,.208,.944],[x,.111,.91]],.009,black);
  }
  slopedFrame(g,.201,-.217,-.152,.123,.311,.043,caseTone);
  g.tube([.295,.135,h-.041],[.314,.135,h-.041],.004,steel,paint(0x91dc8b),6);
  runTube(g,[[.106,.127,.996],[.144,.196,.83],[.148,.237,.586],[.143,.218,.36],
    [.11,.186,.24]],.0062,rubber);
  runTube(g,[[-.054,.142,.245],[-.13,.206,.195],[-.178,.285,.07],[-.207,.371,.011],
    [-.2,.45,.01],[-.1,.487,.013],[.062,.483,.015],[.196,.492,.017],
    [.213,.533,.062],[.195,.56,.092]],.0064,black);
  runTube(g,[[.081,.14,.234],[.02,.127,.311],[-.016,.136,.318],
    [-.072,.13,.257],[-.106,.033,.176]],.0054,white);
}

function eventBoard(g,h,it,M){
  for(const x of [-.324,.324]){
    for(const s of [-1,1]){
      const y=.172*s;
      wheel(g,x,y,.32*s);
      runTube(g,[[x,y,.062],[x,y,.12],[x,0,.224],[x,0,.40]],.012,white);
    }
  }
  g.box(-.382,.382,-.02,.02,.275,h,frame);
  g.plane(-.375,.375,-.021,.283,h-.009,eggshell);
  g.box(-.371,.371,-.024,.02,.267,.284,white);
  printPanel(M,g,"wellPlan",.015,.352,-.023,1.216,1.419);
  printPanel(M,g,"terminalCard",.039,.324,-.022,.956,1.155);
  printPanel(M,g,"terminalSlip",.034,.325,-.022,.624,.825);
  g.box(-.341,-.077,-.038,-.021,h-.056,h-.031,trim);
  g.box(-.212,-.097,-.046,-.021,.851,.865,steel);
  g.box(-.175,-.099,-.048,-.042,.851,.865,white);
  for(const x of [.024,.341])g.tube([x,-.022,1.405],[x,-.033,1.405],.013,steel,white,9);
}

function blossom(g,x,z,d,j){
  const c=sprigs[j%sprigs.length];
  for(let i=0;i<5;i++){
    const u=i*2*Math.PI/5+j*1.38,v=Math.sin(u)*d,w=Math.cos(u)*d;
    const point=(a,b,t)=>[x+a*w+b*v,-.016-t,z+a*v-b*w];
    g.face(point(.08,0,0),point(.68,.356,.002),point(1,0,0),point(.71,-.302,.001),[0,-1,0],c);
  }
  g.tube([x,-.016,z],[x,-.021,z],d*.18,c,sprigs[1],6);
}
function displayLiner(g,h){
  g.box(-3.9765,3.9765,-.275,.28,0,h,wall);
  g.box(-3.9765,3.9765,-.281,-.271,.001,.035,trim);
  g.box(-3.371,-3.283,-.292,-.272,.051,.139,frame);
  const f=g.at(-2.031,-.276);
  // Hand-drawn blooms below the large display, tapering out to single
  // scattered petals towards the door, 1462 161.63 and 163.00.
  const ink=paint(0x627151);
  const stems=[[-.192,.779],[.004,.646],[-.124,.602],[.13,.798],[.157,.403],[.266,.531],
    [.369,.728],[.487,.358],[.516,.512],[.601,.669],[.258,.358],[.061,.469]];
  for(let i=0;i<stems.length;i++){
    const [x,z]=stems[i];
    const start=.073+.418*(x>.29?1:0)+Math.sin(i)*.067;
    runTube(f,[[start,-.003,.133],[.682*start+.318*x,-.007,.242],[x,-.009,z]],.0021,ink,4);
    blossom(f,x,z,.049+.013*Math.cos(i),i);
    if(i%2===1)blossom(f,x-.041,z+.103,.032,i+2);
  }
  for(let i=0;i<32;i++){
    const t=(i+.38)/32;
    const x=.214+4.362*t,z=.531+.818*Math.abs(Math.sin(4.22+i*1.359))+.46*t;
    if(i<6)blossom(f,x,z,.027,i+1);
    else f.face([x,-.004,z],[x+.014,-.004,z-.009],[x+.028,-.004,z+.013],
      [x+.011,-.004,z+.015],[0,-1,0],sprigs[i%sprigs.length]);
  }
}
function projectionLiner(g,h){
  g.box(-6.537,6.537,-.268,.27,0,h,wall);
  g.box(-6.537,6.537,-.275,-.26,.001,.032,trim);
  g.box(4.652,4.665,-.27,-.267,.017,h,shade);
  g.box(-6.513,5.991,-.272,-.265,.461,.465,frame);
  for(const x of [-5.91,-4.601,-1.671,1.327,3.682]){
    g.box(x,x+.134,-.276,-.27,.357,.432,eggshell);
    for(let j=0;j<2;j++)g.plane(x+.018+.063*j,x+.04+.063*j,-.278,.391,.411,trim);
  }
}
// IMG_1462, 92.23 s and the return pass at 153.80 s. The three
// seed heads are .69, .63 and .57 m above the floor. Fit the artwork
// relative to the arris so it stays attached to the surveyed post.
function flowerPier(g,h){
  g.box(-.25,.25,-.25,.25,0,h,paint(0xefeeea));
  g.box(-.252,.252,-.252,.252,0,.024,frame);
  const f=g.at(-.251,0,0,-Math.PI/2);
  const leaf=paint(0x74804b),vein=paint(0x48522f);
  const gold=paint(0xdbbf39),pale=paint(0xede179),bud=paint(0xa09346);
  const blade=(x,z,u,v,w,c,level=.006)=>{
    const b=[x,-level,z],t=[u,-level,v];
    const l=.46*x+.54*u,m=.36*z+.64*v;
    f.face(b,[l-w,-level-.001,m-.002],t,[l+w,-level,m+.014],[0,-1,0],c);
  };
  const twig=(coords,r=.002,c=leaf)=>runTube(f,coords.map(([x,z])=>[x,-.005,z]),r,c,4);
  twig([[-.081,.022],[-.102,.226],[-.104,.449],[-.164,.593],[-.171,.684]]);
  twig([[-.111,.454],[-.098,.516],[-.073,.625]]);
  twig([[-.066,.024],[.018,.249],[.038,.434],[-.003,.577]]);
  twig([[.034,.412],[.057,.501],[.046,.55]]);
  for(const [x,z] of [[-.17,.676],[-.073,.612],[-.003,.576],[.046,.551]]){
    blade(x,z-.022,x+.011,z+.023,.009,bud);
  }
  for(const [x,z,u,v] of [[-.101,.463,-.15,.382],[-.102,.338,-.184,.229],[-.1,.332,-.046,.21],
    [.022,.206,-.076,.112],[.024,.201,.042,.081],[-.103,.45,-.021,.393]]){
    blade(x,z,u,v,.012,leaf);
    blade(x,z,u,v,.004,vein,.008);
  }
  for(const [i,x,z] of [[0,.04,.463],[1,-.068,.477],[2,.116,.453],[3,-.019,.435],[4,.046,.498],
    [5,.095,.426],[6,.016,.447]]){
    blade(.023,.259,x,z,.019,i%2?gold:pale,.009+i*.0006);
    blade(.023,.259,x,.063+.8*z,.008,i%2?bud:vein,.015);
  }
  blade(-.113,1.354,-.057,1.344,.006,bud);
  blade(-.211,.926,-.194,.943,.004,vein);
  const side=g.at(0,-.251);
  side.face([-.072,-.004,.92],[-.037,-.004,.894],[-.005,-.004,.916],
    [-.041,-.004,.907],[0,-1,0],leaf);
}

export const guideFittings={eventBoard,tiltGuide,projectionLiner,displayLiner,flowerPier};
