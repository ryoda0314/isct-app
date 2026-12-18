// Low tables, upholstered plinths and woven mats. Size and location come
// from TakiMatPlan. No scanned furniture, screen grabs or photo textures.
import { paint,ASH,ALLOY,FELT,REED_A,REED_B,LCD } from "./campus3dTakiSpace.js";
import { steel,white,black,rubber,runTube } from "./campus3dTakiJoinery.js";
import { sockets } from "./campus3dTakiGallery.js";

const reedA=paint(0xeee5c3,REED_A),reedB=paint(0xe6d9a9,REED_B);
const cloth=paint(0x757575,FELT),welt=paint(0x999691),flax=paint(0xd1c7ac);
const side=paint(0x796245,ASH),ply=paint(0xc7a97d,ASH),bolt=paint(0x969391,ALLOY);
const top=paint(0xe1c48b,56),edge=paint(0xc0975e),trim=paint(0x956f44);
const blackGlass=paint(0x151624,LCD),bezel=paint(0x22232b,ALLOY);
const pi=Math.PI;

function panel(g,width,h,inside) {
  const x=width*.5-.002;
  // The plywood is visible inside the well. The outer grey panels have
  // small point fasteners and a thin, slightly lifted lower edge.
  g.plane(-x,x,-.001,.014,h-.061,inside?ply:cloth);
  if(!inside){
    g.plane(-x,x,-.002,.017,.025,welt);
    for(const dx of [-1,1]){
      const u=dx*(x-.109);
      g.tube([u,-.001,h-.16],[u,-.006,h-.16],.012,welt,bolt,8);
      g.plane(u-.015,u+.015,-.003,.022,.042,bolt);
    }
  }
  g.plane(-x,x,-.002,h-.062,h-.009,flax);
}

function reed(g,h,it) {
  const {ix,iy,cols,rows,u,v,nx,ny}=it;
  const a=-cols*u/2,b=-rows*v/2;
  g.box(a+.002,-a-.002,b+.002,-b-.002,.025,h-.013,side);
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const x=a+i*u,y=b+j*v;
    const k=ix+i,l=iy+j;
    const corner=(k+l)%2===1;
    const col=corner?reedA:reedB;
    const bleed=.00096;
    g.face([x+bleed,y+bleed,h],[x+u-bleed,y+bleed,h],
      [x+u-bleed,y+v-bleed,h],[x+bleed,y+v-bleed,h],g.up,col);
    if(i===0)panel(g.at(x,y+v/2,0,-pi/2),v,h,k!==0);
    if(i===cols-1)panel(g.at(x+u,y+v/2,0,pi/2),v,h,k<nx-1);
    if(j===0)panel(g.at(x+u/2,y),u,h,l!==0);
    if(j===rows-1)panel(g.at(x+u/2,y+v,0,pi),u,h,l<ny-1);
    // Recessed flush socket cover by the nearer corner. IMG_1080 69.45.
    if(ix===0 && iy===2 && cols===4 && i===2 && j===0){
      const c=g.at(x+.219,y+.68,h);
      c.box(-.084,.084,-.053,.053,-.003,.001,steel);
      c.box(-.074,.074,-.045,.045,.001,.003,black);
      c.box(-.072,.072,-.041,.042,.002,.005,paint(0xd7d1bf));
      c.box(-.015,.015,-.041,-.027,.005,.006,steel);
    }
  }
}

function sunken(g,z,it){
  const a=it.length*.5,b=it.width*.5;
  // Thin projecting top, two rectangular leg frames with a cable rail.
  g.box(-a,a,-b,b,z-.023,z-.002,edge);
  g.box(-a,a,-b,b,z-.004,z,top);
  g.box(-a+.009,a-.009,-b+.008,b-.008,z-.031,z-.023,trim);
  for(const s of [-1,1]){
    const x=(a-.279)*s;
    g.box(x-.019,x+.019,-b+.066,b-.066,z-.068,z-.029,steel);
    for(const sign of [-1,1]){
      const y=(b-.096)*sign;
      g.box(x-.019,x+.019,y-.021,y+.021,.014,z-.057,steel);
      g.box(x-.023,x+.023,y-.026,y+.026,.002,.022,rubber);
    }
    g.box(x-.012,x+.012,-b+.086,b-.086,.019,.045,steel);
  }
  g.box(-a+.164,a-.163,-.037,.037,z-.083,z-.031,steel);
  sockets(g.at(-a+.427,-.049,z-.083),2);
  sockets(g.at(a-.427,.048,z-.083,pi),2);
  runTube(g,[[a-.279,.007,z-.066],[a-.273,.136,z-.142],[a-.277,b-.116,.173],
    [a-.235,b-.099,.055],[a-.094,b-.159,.029],[a+.021,b-.162,.029]],.006,black);
}

function wallFlat(g,h,it){
  const w=it.width*.5;
  g.box(-w*.52,w*.52,-.025,.066,h*.263,h*.744,black);
  g.box(-w,w,-.063,-.003,0,h,rubber);
  g.box(-w,w,-.068,-.054,.003,h,bezel);
  g.plane(-w+.009,w-.009,-.069,.018,h-.01,blackGlass);
  g.plane(-.019,.019,-.070,.006,.011,steel);
  g.plane(-.033,-.028,-.071,.006,.012,paint(0x7c321f));
  runTube(g,[[.244,.012,.066],[.264,.015,-.051],[.253,.006,-.119],[.248,-.007,-.135]],.004,rubber,5);
  if(it.width>1.5){
    const a=g.at(-.166,.048,-.265);
    a.box(-.13,.13,-.015,.021,.022,.19,white);
    a.plane(-.123,.123,-.016,.036,.18,paint(0x988474));
    a.plane(-.082,.062,-.017,.066,.161,white);
    for(let i=0;i<4;i++)a.plane(-.071,.046-.01*i,-.018,.14-.016*i,.143-.016*i,steel);
  }
}

export const matFittings={reed,sunken,wallFlat};
