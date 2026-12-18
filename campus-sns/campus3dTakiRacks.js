// The three five-bay cubby shelves on the window wall, west to east.
// Inventory from IMG_1080 at 10.61, 12.61, 33.19 and 41.82. No personal
// notes. Only the visible groups and the empty cells are meaningful here.
import { paint,ALLOY,ASH,BOARD } from "./campus3dTakiSpace.js";
import { steel,black,white,rubber,hoop,runTube } from "./campus3dTakiJoinery.js";
import { printPanel,printTop } from "./campus3dTakiPrints.js";

const rail=paint(0xe3e4e3,ALLOY),foot=paint(0x48484c);
const top=paint(0xdad0b8,BOARD),back=paint(0xc7b89c,BOARD),side=paint(0xcbbd9e,56);
const light=paint(0xe5d4aa,ASH),lip=paint(0xd9c292),ash=paint(0xc1a677,ASH);
const dark=paint(0x34354c),sheet=paint(0xf8f8f5),paper=paint(0xf2ecde),grey=paint(0xaaaaad);
const ink=paint(0x33404b),red=paint(0xaa523f);
const covers=[
  0xe9e9e9,0xede7d6,0x7a93a0,0xeae2cf,0xc76d5e,0xf2eee8,0xbbae98,
  0x617493,0xe4e3e4,0xb4ca9d,0x27394a,0x59556a,0xd5bfbe,0xddcf90,0xbb899a
].map(x=>paint(x));

function bookRow(g,offset,count,key,tilt=0){
  let x=offset;
  for(let j=0;j<count;j++){
    const i=key+j;
    const w=.016+.004*(i*11%4),y=-.107+.009*(i%5),h=.17+.013*((i*3+key)%7);
    const col=covers[i%covers.length];
    const slope=j===count-1?tilt:0;
    const spine=(a,b,color,u=0,v=w,dy=0)=>{
      const q=t=>x+slope*t/h,Y=y-dy;
      g.face([q(a)+u,Y,a],[q(a)+v,Y,a],[q(b)+v,Y,b],[q(b)+u,Y,b],[0,-1,0],color);
    };
    spine(0,h,col);
    const xx=x+slope;
    const bound=[x,x+w];
    for(const k of [0,1]){
      const X=bound[k];
      g.face([X,y,0],[X,y+.145,0],[X+slope,y+.145,h],[X+slope,y,h],[k?1:-1,0,(k?-1:1)*slope/h],col);
    }
    g.face([xx,y,h],[xx+w,y,h],[xx+w,y+.144,h],[xx,y+.144,h],g.up,paper);
    spine(.016,.031,i%3?white:red,0,w,.0006);
    const label=(i%15===7||i%15===10||i%15===11)?sheet:ink;
    for(let k=0;k<4;k++)spine(h-.03-k*.017,h-.017-k*.017,label,.006,w-.006,.0007);
    x+=w+.0014;
  }
}

function display(M,g,tile,hold=true) {
  const w=tile==="frontend"?.137:.123;
  const y=hold?-.037:-.071,h=w*1.412;
  if(hold){
    g.box(-.122,.122,-.069,.055,0,.011,light);
    g.box(-.122,.122,-.073,-.058,.006,.032,lip);
    g.box(-.106,.106,-.005,.009,.01,.095,light);
    g.plane(-.107,-.063,-.0736,.014,.021,paint(0x8c99b5));
  }
  g.box(-w/2,w/2,y,y+.027,.011,h+.011,sheet);
  g.box(-w/2-.003,-w/2+.003,y-.001,y+.024,.011,h+.011,grey);
  printPanel(M,g,tile,-w/2,w/2,y-.001,.011,h+.011);
}

function stack(g,n=3,col=white) {
  for(let k=0;k<n;k++){
    const a=g.at(.004*k,0,.022*k,.047*Math.sin(k*5.+.42));
    a.box(-.072,.072,-.109,.109,0,.02,k%2?paper:col);
    a.box(-.073,.073,-.109,.109,.018,.022,k===n-1?col:sheet);
    a.plane(-.061,.011,-.11,.004,.01,grey);
  }
}

function supplies(g){
  g.box(-.177,.177,-.145,.096,0,.012,light);
  for(const x of [-.173,-.057,.042,.171])g.box(x-.004,x+.004,-.145,.096,.011,.09,lip);
  g.box(-.178,.178,-.15,-.142,.002,.089,lip);
  for(let i=0;i<4;i++)g.box(-.154,-.08,-.13+.04*i,-.108+.04*i,.012,.119+.009*i,i%2?paper:white);
  for(let i=0;i<9;i++){
    const x=.08+.029*(i%3);
    g.tube([x,-.113+.04*Math.floor(i/3),.043],[x+.015,-.114+.04*Math.floor(i/3),.158+.006*(i%3)],
      .011,i%4?white:red,i%4?dark:red,6);
  }
  g.turn(.002,-.066,[[.053,.036],[.143,.036,grey],[.151,.034,white]],10,grey);
}

function power(g) {
  g.box(-.178,.001,-.094,.096,0,.038,black);
  g.box(-.174,-.006,-.093,.095,.024,.072,white);
  g.box(.029,.146,-.114,-.014,0,.067,sheet);
  for(let k=0;k<3;k++)g.box(.046+k*.03,.064+k*.03,-.102,-.037,.067,.071,grey);
  for(let i=0;i<3;i++)hoop(g.at(.068,.063),.074-.005*i,.011+.01*i,black,.004,12);
}

function stock(M,f,which) {
  if(which===0){
    display(M,f(0,3),"botany",false);
    display(M,f(2,3),"code");
    display(M,f(3,3),"frontend");
    const free=f(4,3).at(.039,-.218,.407,-.03);
    free.box(-.115,.115,-.002,.001,-.175,.016,white);
    printPanel(M,free,"freeUse",-.115,.115,-.004,-.174,.016);
    for(let j=0;j<3;j++)display(M,f(j,2),["science","design","code"][j]);
    bookRow(f(3,2),-.176,9,7,.022);
    bookRow(f(4,2),-.155,11,7,.04);
    for(let k=0;k<2;k++)supplies(f(k,1));
    stack(f(2,1),3,black);
    stack(f(3,1).at(-.081,0),5,light);
    stack(f(3,1).at(.076,0),3,sheet);
    bookRow(f(4,1),-.181,14,2);
    stack(f(1,0),2,dark);
    stack(f(2,0),2,sheet);
    // Clock power lead descends behind the centre bay.
    const a=f(2,3);
    runTube(a,[[0,.122,.408],[.007,.19,.43],[.047,.19,.005],[.118,.19,-.237],[.089,.19,-.403],
      [.127,.19,-.496],[.091,.19,-.677],[.078,.19,-.837]],.003,rubber,4);
    return;
  }
  if(which===1){
    bookRow(f(0,3),-.175,12,0,.031);
    display(M,f(1,3),"design");
    display(M,f(3,3),"botany",false);
    bookRow(f(0,2),-.163,1,10,.053);
    bookRow(f(1,2),-.075,4,8);
    stack(f(2,2),1,white);
    display(M,f(3,2),"science",false);
    bookRow(f(4,2),-.132,5,2,.045);
    bookRow(f(0,1),-.165,4,4,.021);
    stack(f(1,1),1,sheet);
    printTop(M,f(1,1),"design",-.069,.069,-.103,.105,.024);
    stack(f(2,1).at(.018,.03,0,-.09),1,paper);
    bookRow(f(4,1),.051,4,7);
    for(let i=0;i<4;i++)hoop(f(0,0).at(.054,-.079),.111-i*.007,.005+i*.009,white,.004,16);
    return;
  }
  bookRow(f(0,3),-.162,7,5,.048);
  power(f(0,2));
  stack(f(1,2),1,sheet);
  for(let i=0;i<3;i++)hoop(f(4,0).at(.06,0),.133-i*.004,.014+i*.01,white,.005);
}

function atticBooks(g,h,it,M) {
  const L=it.width*.5,dx=it.width/5,dz=(h-.072)/4;
  const Z=i=>.072+i*dz;
  const rx=j=>-L+.011+(it.width-.022)*j/5;
  for(let i=0;i<6;i++){
    const x=rx(i);
    for(const y of [-.184,.185]){
      g.box(x-.01,x+.01,y-.01,y+.01,.02,h,rail);
      g.box(x-.009,x+.009,y-.009,y+.009,0,.027,foot);
    }
    for(let k=0;k<5;k++)g.box(x-.01,x+.01,-.184,.185,Z(k)-.021,Z(k),rail);
    if(i===0 || i===5)g.box(x-.009,x+.009,-.179,.179,.065,h-.015,side);
  }
  for(let i=0;i<5;i++){
    const z=Z(i);
    for(const y of [-.184,.185])g.box(-L,L,y-.01,y+.01,z-.021,z,rail);
    g.box(-L+.015,L-.015,-.175,.181,z-.017,z,top);
    if(i===1||i===3)g.box(-L+.017,L-.017,.166,.182,z,Z(i+1)-.02,back);
  }
  stock(M,(j,k)=>g.at((j-2)*dx,0,Z(k)+.0006),it.shelf);
}

function stepStool(g,h,it,M){
  for(const x of [-.205,.205]){
    g.tube([x,.251,.005],[x,.101,.678],.012,rail,white,7);
    g.tube([x,-.267,.015],[x,.102,h-.083],.014,rail,null,7);
    g.tube([x,-.265,.012],[x,-.244,.057],.016,black,null,6);
  }
  for(let j=1;j<=3;j++){
    const y=-.239+.09*j;
    g.box(-.19,.192,y-.081,y+.091,j*.213-.025,j*.213,foot);
    g.box(-.205,.205,y-.084,y-.073,j*.213-.017,j*.213,steel);
  }
  runTube(g,[[-.205,.102,h-.082],[-.175,.116,h-.017],[-.144,.119,h],[.153,.119,h],
    [.186,.115,h-.01],[.205,.103,h-.083]],.014,white);
  printPanel(M,g,"badge",-.115,.11,.032,.728,.891,.05);
}

function stockBox(g) {
  const a=g;
  a.box(-.163,.173,-.157,.168,0,.683,lip);
  a.box(-.154,.166,-.152,.164,.683,.69,ash);
  a.plane(-.103,.085,-.159,.576,.655,paper);
}

export const rackFittings={atticBooks,stepStool,stockBox};
