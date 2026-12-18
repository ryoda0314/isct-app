// Freestanding pieces at the two entrances on 1F, IMG_0723 00:39–01:22.
import { paint, ALLOY, FELT } from "./campus3dTakiSpace.js";
import { steel, white, rubber, runTube, hoop, rounded } from "./campus3dTakiJoinery.js";
import { printPanel, printTop } from "./campus3dTakiPrints.js";

const chrome=paint(0xc4c3bc,ALLOY),dark=paint(0x474545,ALLOY);
const paper=paint(0xf9f8f2),umber=paint(0x353236),black=paint(0x282529,ALLOY);
const sides=[-1,1];

function stand(g,x){
  g.turn(x,0,[[.007,.132],[.018,.132,steel],[.034,.037,chrome],[.061,.023,steel],
    [.815,.019,chrome],[.82,.036,steel],[.902,.036,steel],[.913,.025,chrome]],12,steel);
}
function post(M,g,w,h,variant){
  stand(g,0);
  if(variant==="end")return;
  g.box(-w/2,w/2,-.013,.014,.946,h,steel);
  g.box(-.011,.011,-.01,.01,.876,.946,chrome);
  g.plane(.012-w/2,w/2-.012,-.014,.961,h-.012,paper);
  printPanel(M,g,"badge",.018-w/2,w/2-.018,-.016,.972,h-.018);
}

function rope(M,g){
  for(const s of sides)stand(g,s*.8265);
  g.box(-.8265,.8265,-.006,.006,.821,.879,paint(0x597ec0,FELT));
  g.box(-.152,.166,-.015,.003,.674,.896,paper);
  printPanel(M,g,"badge",-.144,.149,-.017,.681,.887);
}

// The dark rim round these standing tables is visible against the windows.
// The white pump is on the one immediately beside the blue belt.
function roundStand(M,g,w,h,variant){
  g.turn(0,0,[[.016,.054],[.033,.06,steel],[.056,.041,chrome],[.068,.035,steel],
    [.738,.03,steel],[.744,.024,dark],[.992,.022,white],[1.027,.093,steel]],12);
  for(let i=0;i<4;i++){
    const a=g.at(0,0,0,i*Math.PI/2);
    a.tube([0,0,.053],[.346,0,.035],.021,chrome,steel,8);
    a.box(.314,.375,-.024,.024,.018,.041,steel);
    a.turn(.35,0,[[.005,.022],[.022,.022,rubber]],8);
  }
  const r=w/2;
  g.turn(0,0,[[h-.03,.001],[h-.03,r-.038,steel],[h-.025,r-.006,chrome],
    [h-.002,r,white],[h,r-.002,white]],28,paint(0xe3dcc9));
  if(variant!=="pump")return;
  const a=g.at(-.175,-.084,h);
  rounded(a,.094,.08,.015,.001,.14,white);
  a.box(-.048,.048,-.041,.041,.043,.103,paper);
  a.plane(-.029,.029,-.042,.082,.091,paint(0x8eb0ce));
  a.turn(0,0,[[.133,.037],[.152,.019,white],[.167,.019,white],
    [.171,.009,white],[.197,.009,white]],10);
  a.box(-.068,.013,-.011,.011,.196,.204,white);
  a.box(-.068,-.058,-.01,.01,.183,.197,white);
}
function stool(M,g,w,h){
  const wood=paint(0xe2c692,56);
  for(const x of sides)for(const y of sides){
    g.tube([x*.095,y*.095,.017],[x*.057,y*.057,h-.029],.016,wood);
    g.tube([x*.095,y*.095,.001],[x*.095,y*.095,.019],.015,rubber);
  }
  g.turn(0,0,[[h-.036,.001],[h-.036,.144,wood],[h-.03,.154,wood],
    [h-.006,.154,wood],[h,.146,wood]],20,wood);
}

// The handles point out into the passage. Fold the black fabric and
// frames together, leaving a gap between the hand rims and tyres.
function chairStore(M,g){
  const fabric=paint(0x32383b,FELT);
  for(const s of sides){
    const x=.139*s,p=.101*s;
    for(const [axis,radius,thick,finish] of [[x,.287,.015,rubber],[.175*s,.251,.008,chrome]]){
      const path=[];
      for(let i=0;i<=24;i++){
        const a=i*Math.PI/12;
        path.push([axis,-.111+radius*Math.cos(a),.303+radius*Math.sin(a)]);
        if(i<24 && axis===x && i%2===0)
          g.tube([x,-.111,.303],path[i],.0024,steel,null,4);
        if(i<24 && axis!==x && i%6===0)
          g.tube(path[i],[x,-.111+.287*Math.cos(a),.303+.287*Math.sin(a)],.004,steel,null,5);
      }
      runTube(g,path,thick,finish,6);
    }
    g.tube([p,-.111,.303],[.16*s,-.111,.303],.025,steel,chrome,10);
    runTube(g,[[x,-.317,.867],[p,-.16,.867],[p,-.154,.326],[p,.217,.323],
      [p,.226,.606],[p,-.151,.606]],.012,chrome);
    g.tube([p,-.195,.867],[x,-.32,.867],.017,rubber,rubber);
    g.tube([p,.216,.419],[p,-.153,.425],.011,steel);
    g.tube([p,-.157,.18],[p,.199,.414],.012,chrome);
    g.tube([p,-.157,.333],[p,-.331,.105],.012,steel,black);
    g.box(p-.023,p+.023,-.168,.24,.599,.628,fabric);
    g.tube([p,.226,.331],[x,.279,.078],.012,chrome);
    g.tube([x-.018,.28,.079],[x+.018,.28,.079],.075,rubber,steel,12);
    g.tube([x+.018,.28,.079],[x-.019,.28,.079],.051,steel,chrome,10);
    g.tube([p,.206,.413],[x,.355,.151],.011,steel);
    g.box(x-.026,x+.026,.24,.44,.143,.16,rubber);
    g.face([0,-.09,.35],[p,-.16,.419],[p,-.16,.819],[0,-.09,.812],[.7*s,1,0],fabric);
    g.face([0,-.09,.35],[p,-.16,.419],[p,.223,.419],[0,.208,.32],[-s,.2,1],fabric);
  }
}

const wall=paint(0xeeeae1),trim=paint(0xb7b6b1);
// Staggered relief. Row ends and projection vary across the wall, including
// a break in the lower line. These dimensions approximate the view at 01:16.
const relief=[
  [529,224,2,7],[1499,194,3,6],[379,225,5,5],[179,235,8,4],[59,276,8,3],[-61,272,9,2],
  [209,255,8,1],[359,240,8,0],[619,247,6,10],[894,241,4,9],[1151,238,2,8]
];
const timbers=[0xd6b384,0xdabc91,0xe1c799,0xcbac7f,0xe0c196].map(c=>paint(c,57));
function westWall(M,g,w,h){
  g.box(-w/2,w/2,-.1,.1,0,h,wall);
  g.box(-w/2,w/2,-.109,-.097,.003,.042,trim);
  relief.forEach(([start,width,n,k],i)=>{
    const z=1.347+Math.max(i-1,0)*.071;
    for(let j=0;j<n;j++){
      const x=(start+j*(width+14))/1000,u=x+width/1000,depth=.132+.006*((k+6*j)%11);
      g.box(x,u,-depth,-.099,z,z+.049,timbers[(k+3*j)%timbers.length]);
    }
  });
}
function smallTable(M,g,w,h){
  g.turn(0,0,[[.004,.253],[.028,.241,black],[.053,.048,black],[.652,.036,black],
    [h-.036,.12,black]],16);
  rounded(g,w,.638,.012,h-.036,.036,umber,black);
  printTop(M,g,"tabletop",-.31,-.164,-.274,-.207,h+.001);
}

// IMG_0723 64.85: thin diagonal lattice over a circular frame, arched
// back with two scrolls and curved corner braces under the seat.
function bistro(M,g){
  hoop(g,.201,.448,black,.008,24);
  const mesh=g.at(0,0,0,Math.PI/4);
  for(let j=-11;j<=11;j++){
    const x=j*.017,d=Math.sqrt(.201*.201-x*x);
    const h=.448,a=x-.0029,b=x+.0029;
    mesh.face([a,-d,h],[b,-d,h],[b,d,h],[a,d,h],[0,0,1],dark);
    mesh.face([-d,a,h+.001],[d,a,h+.001],[d,b,h+.001],[-d,b,h+.001],[0,0,1],black);
  }
  for(const s of sides){
    for(const t of sides){
      runTube(g,[[s*.169,t*.166,.01],[s*.161,t*.156,.068],
        [s*.148,t*.142,.321],[s*.14,t*.14,.448]],.008,black);
      g.turn(s*.169,t*.166,[[.001,.011],[.021,.011,rubber]],7);
      runTube(g,[[s*.144,t*.14,.35],[s*.112,t*.152,.414],[s*.062,t*.174,.447]],.005,black);
    }
    const wire=(points,r)=>runTube(g,points.map(([x,z])=>{
      const edge=-Math.sqrt(.201**2-x*x);
      const depth=edge+Math.min(1,Math.max(0,(z-.448)/.223))*(-.216+1.4*x*x-edge);
      return [s*x,depth,z];
    }),r,black,6);
    wire([[.14,.448],[.17,.541],[.195,.669],[.187,.749],[.157,.803],[.115,.835],
      [.06,.849],[0,.85]],.0065);
    wire([[.085,.451],[.126,.601],[.155,.681],[.155,.742],[.136,.795],[.099,.828],
      [.059,.832],[.024,.811],[.002,.775],[.012,.743],[.038,.723],[.064,.725],
      [.077,.742],[.071,.759],[.058,.755]],.0052);
    wire([[.168,.534],[.127,.534],[.094,.493],[.054,.487],[.03,.503],[.03,.523],[.042,.529]],.005);
  }
}

export const lobbyFixtures={
  post,rope,roundStand,stool,chairStore,westWall,smallTable,bistro,
  return:(M,g,w,h,variant,d)=>g.box(-w/2,w/2,-d/2,d/2,0,h,wall)
};
