import { paint, ALLOY } from "./campus3dTakiSpace.js";
import { white, black, steel, rubber, itemFrame } from "./campus3dTakiJoinery.js";
import { printPanel } from "./campus3dTakiPrints.js";

const rim=paint(0xbebfbb,ALLOY),paper=paint(0xf7f7f2),red=paint(0xb44034),blue=paint(0x355584);

function casters(g,w,z,h,flip) {
  for(const s of [-1,1]) {
    const x=s*(w/2-.061);
    for(const t of [-1,1]){
      const y=.203*t,a=g.at(x,y,0,s*t*.413+.75);
      a.tube([-.012,0,.036],[.012,0,.036],.036,black,rubber,8);
      a.tube([0,0,.061],[0,0,.092],.013,steel,null,5);
      const p=[x,flip?-.012:0,flip?.51:.264];
      g.tube([x,y,.079],p,.013,white,null,6);
      if(t===1)g.tube(p,[x,0,Math.max(z+.057,h-.063)],.014,rim,null,5);
    }
  }
}

function board(M,g,w,h,it){
  const wide=it.style==="memoBoard",tall=it.style==="tallBoard";
  const flip=it.style==="flipBoard";
  const r=w/2,z=wide?h-.63:tall?.363:flip?h-.93:.417;
  casters(g,w,z,h,wide);
  g.box(-r,r,-.018,.016,z,h,rim);
  g.box(-r+.009,r-.009,-.023,.021,z+.016,h-.019,paper);
  g.box(-r+.02,r-.02,-.098,.013,z-.06,z+.006,tall?white:black);
  g.box(-r+.022,r-.022,-.099,-.082,z-.014,z+.026,tall?rim:rubber);
  for(let i=-1;i<=1;i++)g.tube([-.137+i*.143,-.052,z+.019],[i*.143,-.052,z+.019],.012,
    i<0?blue:i===0?rubber:red,white,6);
  if(flip){
    for(const s of [-1,1]){
      g.tube([s*(r-.066),0,h-.446],[s*(r+.012),0,h-.446],.024,steel,black,7);
      g.box(s*(r-.055)-.012,s*(r-.055)+.012,.019,.042,z-.061,h-.446,rim);
    }
    g.box(.078,.211,-.079,-.028,z+.008,z+.046,black);
    return;
  }
  if(it.style==="officeBoard"){
    // White reverses are visible on the way to the lift.
    g.box(-r+.014,r-.014,.021,.026,z+.012,h-.019,paper);
    g.box(-r+.014,r-.014,.025,.057,z-.015,z+.01,rim);
    g.box(-.18,-.061,-.079,-.028,z+.008,z+.046,blue);
    return;
  }
  if(it.style==="postIt"){
    const colors=[0xfcf5a5,0xd2e9c6,0xb0d0e4,0xf3d7c2,0xf5f1b8,0xe8ebaa];
    for(let i=0;i<5;i++)for(let j=0;j<9;j++){
      if(i===4 && ![2,4,6,7,8].includes(j) || i===3 && j<2 || i===2 && j===4)continue;
      const x=(j-4)*.09+.016*Math.cos(i*4+j),v=h-.117-.097*i+.021*Math.sin(13*j+9*i);
      const s=paint(colors[(i*i+9*j+Math.floor(i*j/2))%6]);
      g.face([x-.039,-.048,v-.04],[x+.039,-.047,v-.036],[x+.039,-.026,v+.04],[x-.038,-.026,v+.037],[0,-1,.22],s);
      if(j%4===0 || i===3)for(let k=0;k<3;k++)g.plane(x-.031,x+.019+.009*(k%2),-.049,v-.018+.011*k,v-.016+.011*k,steel);
    }
    g.box(.078,.286,-.055,-.024,z,.722,black);
    printPanel(M,g,"flyer",.087,.277,-.057,z+.012,.71);
  }else if(tall){
    printPanel(M,g,"badge",-r+.026,-r+.243,-.025,h-.158,h-.026);
    g.box(.212,.322,-.084,-.031,z+.008,z+.063,blue);
  }else{
    for(const x of [-.359,-.236,.256])g.tube([x,-.024,h-.03],[x,-.033,h-.03],.009,black,red,6);
  }
}

function atticBulletin(M,g,w,h) {
  const z=.398;
  casters(g,w,z,h,false);
  g.box(-w*.5,w*.5,-.015,.015,z,h,rim);
  g.box(-w*.485,w*.485,-.021,.019,z+.014,h-.015,white);
  printPanel(M,g,"attic",-.388,.388,-.022,h-.349,h-.017);
  const flyers=["forms","green","orange","guide","cyan","yellow","schedule","flyer","forms","green","orange"];
  for(let j=0;j<flyers.length;j++){
    const k=j<3?j:j<7?j-3:j-7;
    const x=-.386+k*.195,y=z+.022+(j<3?.633:j<7?.309:0);
    const top=y+(j===1?.295:.273);
    printPanel(M,g,flyers[j],x,x+.181,-.024,y,top);
    g.tube([x+.032,-.024,top-.01],[x+.032,-.038,top-.01],.013,black,k%2===0?white:red,7);
  }
}

export function mobileBoard(M,it,r,z0,z1) {
  if(!["atticGuide","bulletin","memoBoard","tallBoard","postIt","officeBoard","flipBoard"].includes(it.style))return false;
  const g=itemFrame(M,r,z0),h=z1-z0,w=Math.hypot(r[0][0]-r[1][0],r[0][1]-r[1][1]);
  if(it.style==="atticGuide") {
    const k=w*.5;
    for(const x of [-k+.014,k-.014]){
      g.box(x-.015,x+.013,-.182,.178,.012,.034,rim);
      g.tube([x,-.136,.014],[x,.127,h],.013,white,null,6);
      g.tube([x,.164,.02],[x,.072,h*.777],.014,white,null,6);
    }
    g.face([-k,-.111,.142],[k,-.111,.142],[k,.132,h],[-k,.132,h],[0,-1,.206],white);
    printPanel(M,g,"atticMap",-k+.009,k-.009,.019,h-.516,h-.009,.104);
  }else if(it.style==="bulletin")atticBulletin(M,g,w,h);
  else board(M,g,w,h,it);
  return true;
}
