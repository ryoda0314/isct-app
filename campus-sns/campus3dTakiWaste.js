// Six bays behind the B2 kitchen. IMG_1063 at 0:01.76 and 0:03.73
// shows four fixed fronts, two open bays, a spare bin by the bucket
// and a separate blue liner across the corner from the drinks display.
import { paint, ALLOY } from "./campus3dTakiSpace.js";
import { black, rubber, white, steel, rounded, runTube } from "./campus3dTakiJoinery.js";
import { printPanel } from "./campus3dTakiPrints.js";
import { decal } from "./campus3dTakiVinyl.js";

const snow=paint(0xf6f5ef),chalk=paint(0xeeeae2),ivory=paint(0xe5e2d7);
const label=paint(0xece9de),grey=paint(0xb3b2ac),greyBin=paint(0xaaa9a1);
const rim=paint(0xe3e1da),bag=paint(0xd9d9d2),blue=paint(0x374fa8),cobalt=paint(0x495eca);
const inner=paint(0xb9b5a7),dark=paint(0x49474a),inside=paint(0x69666a);
const wire=paint(0xaaa9ab,ALLOY),base=paint(0x8c919b),pail=paint(0x8995aa);

// Five uneven folds around the rim. Work in rings so the liner can turn
// inwards and remain open instead of being capped by a white rectangle.
function liner(g,w,d,z,azure,seed){
  const n=24,power=x=>Math.sign(x)*Math.pow(Math.abs(x),.315);
  const colors=azure?[blue,cobalt,blue,paint(0x253675)]:[bag,snow,rim,inner];
  const profile=[[-.113,.006],[-.069,.014],[.005,.006],[.025,-.019],[-.104,-.037]];
  const rings=profile.map(([h,t],k)=>Array.from({length:n},(_,i)=>{
    const u=i*Math.PI*2/n,v=seed+u*7.0+k*3;
    const swell=t+.012*Math.sin(v);
    return [power(Math.cos(u))*(w*.5+swell),power(Math.sin(u))*(d*.5+swell),
      z+h+.013*Math.sin(5*u-seed)+.009*Math.sin(v*2.19)];
  }));
  for(let k=0;k<4;k++)for(let j=0;j<n;j++){
    const i=(j+1)%n;
    const a=rings[k][j],b=rings[k][i],c=rings[k+1][i],p=rings[k+1][j];
    const x=b[0]-a[0],y=b[1]-a[1],u=p[0]-a[0],v=p[1]-a[1],t=p[2]-a[2];
    const l=Math.hypot(y*t,-x*t,x*v-y*u)||1;
    g.face(a,b,c,p,[y*t/l,-x*t/l,(x*v-y*u)/l],colors[k]);
  }
}

function bin(g,w,d,z,type,M){
  const azure=type===3,iv=type===0,body=iv?ivory:greyBin;
  rounded(g,w-.047,d-.047,.031,.007,.016,dark);
  rounded(g,w,d,.024,.019,z-.132,azure?paint(0x1f2856):inner,body);
  liner(g,w,d,z,azure,type*.87);
  const y=-d*.5-.003,b=z-.345;
  if(iv){
    g.plane(-.205,.2,y,b-.033,b+.166,chalk);
    printPanel(M,g,"burnable",-.178,.071,y-.001,b,b+.108);
  }else{
    const u=type===1?.156:.175;
    g.box(-u,u,y-.002,y+.004,b-.027,b+.151,label);
    printPanel(M,g,azure?"sorted":"burnable",-u+.012,u-.012,y-.003,b-.011,b+.138);
    if(!azure)g.plane(-.103,.056,y-.005,b-.04,b-.015,paint(0xabb894));
  }
}
function spareBin(g,h,it,M){bin(g,.408,.399,h-.029,2,M);}
function recycleBlue(g,h,it,M){bin(g,.407,.384,h-.03,3,M);}
function bluePail(g,h){
  g.turn(0,0,[[.005,.114],[.016,.118,base],[h-.019,.146,pail],[h-.012,.154,base],
    [h,.154,pail],[h,.139,rim],[.046,.109,base]],16,inside);
  const pts=Array.from({length:13},(_,j)=>{
    const t=Math.PI*j/12;
    return [.153*Math.cos(t),-.135*Math.sin(t),h-.044-.107*Math.sin(t)];
  });
  runTube(g,pts,.0042,wire,5);
  // A dustpan and a broom leaning on the wall.
  g.box(-.305,-.165,-.016,.087,.009,.016,paint(0xbabb93));
  g.tube([-.231,.027,.023],[-.29,.218,.862],.0081,ivory,grey);
  for(let i=0;i<11;i++){
    const dx=.0095*(i-5);
    g.tube([-.234+dx,.024,.018],[-.239+dx*.5,.049,.111],.0063,paint(0xcabc7f),null,4);
  }
  g.box(-.277,-.2,.032,.061,.095,.128,paint(0xadb484));
}

function icon(g,i){
  const {line,fill,oval}=decal(g);
  if(i<2){
    fill([[0,.004],[-.021,.023],[-.018,.041],[-.004,.056],[-.001,.068],[.018,.044],[.017,.015]],black);
    fill([[-.007,.005],[-.001,.028],[.008,.004]],snow,-.001);
  }else{
    for(let j=0;j<(i===4?1:3);j++){
      const x=.021*j;
      if(j===1){oval(x,.047,.007,.016);line([[x,.021],[x,.054]],.014);}
      else{line([[x,.01],[x,.05]],.015);line([[x,.05],[x,.066]],.008);}
    }
  }
}

function wasteCabinet(g,h,it,M){
  const l=1.83,y=-.328;
  g.box(-l,l,.302,.328,.01,h-.03,grey);
  g.box(-l,l,y+.019,.302,.006,.026,inner);
  g.box(-l,l,y+.019,.328,h-.05,h,snow);
  g.face([-l,y,h-.021],[l,y,h-.021],[l,y+.02,h-.05],[-l,y+.02,h-.05],[0,-.82,-.566],ivory);
  g.box(-l,l,y,y+.02,h-.022,h,snow);
  for(let i=0;i<=6;i++){
    const x=-1.82+.606667*i;
    g.box(x-.01,x+.01,y+.015,.325,.005,h-.041,chalk);
    if(i===6)break;
    const u=x+.30333,cell=g.at(u,0);
    if(i===2 || i===3){
      const light=i===2;
      bin(cell.at(light?.006:-.02,light?-.028:-.015,0,light?.024:-.031),
        light?.482:.448,.498,light?.687:.653,i-2,M);
    }else{
      cell.box(-.301,.301,y-.002,y+.017,.009,h-.184,snow);
      cell.box(-.285,.285,y+.082,.23,.036,h-.197,i<2?inside:paint(0x262a57));
      const w=i<2?.279:i===4?.416:.502;
      printPanel(M,cell,i<2?"burnable":i===4?"plastic":"glass",-.268,w-.268,y-.0035,h-.326,h-.202);
      if(!i || i===4)printPanel(M,cell,"noLitter",-.143,.139,y-.004,h-.46,h-.356);
      icon(cell.at(-.248,y-.006,.042),i);
    }
  }
}

function pump(g,h,accent){
  g.turn(0,0,[[.004,.032],[.136,.039,snow],[.152,.021,white],[.171,.021,grey],[.179,.009,white],
    [h,.009,rim]],9,white);
  g.box(-.009,.053,-.008,.008,h-.009,h+.003,white);
  g.box(.041,.055,-.007,.007,h-.019,h,white);
  g.plane(-.023,.023,-.04,.033,.115,white);
  g.plane(-.021,.019,-.0407,.071,.095,accent);
  for(let i=0;i<3;i++)g.plane(-.015,.017,-.041,.059-i*.007,.061-i*.007,dark);
}
function kitchenSoap(g,h,it,M){
  for(const [i,x] of [[0,-.253],[1,-.147]])
    pump(g.at(x,.074,0,i?.244:-.14),h-.011,paint(i?0xe2ce4a:0x315596));
  for(let i=0;i<2;i++){
    const t=g.at(.219-.233*i,-.079,0,i?.007:-.017);
    t.box(-.116,.116,-.058,.058,0,.071,white);
    t.box(-.077,.077,-.018,.018,.071,.072,rim);
    t.face([-.055,-.004,.072],[.063,-.004,.072],[.032,.022,.131],[-.061,.03,.148],[0,-.93,.37],snow);
    t.face([-.061,.03,.148],[.032,.022,.131],[.065,.049,.103],[-.04,.055,.138],[0,.6,.8],edgePaper);
    for(let j=0;j<3;j++)t.plane(.048+.017*j,.061+.017*j,-.0586,.018,.036,paint(0x85978b));
  }
  const guide=g.at(-.54,-.132,.003,.045);
  guide.box(-.147,.147,-.112,.112,-.002,0,ivory);
  guide.box(-.14,.14,-.106,-.081,0,.001,paint(0xc2d691));
  guide.box(-.121,.117,-.05,-.036,0,.002,grey);
}
const edgePaper=paint(0xfdfcf9);
export const wasteFittings={wasteCabinet,spareBin,recycleBlue,bluePail,kitchenSoap};
