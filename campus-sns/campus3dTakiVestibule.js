// North vestibule, looking towards the outdoor stair. The two thresholds
// are 4.23 m apart in plan. Details from IMG_0723 at 440.91, 444.13,
// 445.90, 446.46, 449.40 and 454.95. All the glass leaves are animated in
// campus3dDoors. Only the short fixed guards and floor shoes live here.
import { paint, ALLOY, FELT, CEMENT, BULB, plazaSpace } from "./campus3dTakiSpace.js";
import { steel, black, white, rubber, runTube } from "./campus3dTakiJoinery.js";
import { printPanel } from "./campus3dTakiPrints.js";

const silver=paint(0xbbb9b3,ALLOY),post=paint(0x777773,ALLOY),green=paint(0x779087,ALLOY);
const enamel=paint(0xf3f2ef),coat=paint(0xebe9e4,CEMENT),concrete=paint(0x918d84,CEMENT);
const pad=paint(0x564f46,FELT),rub=paint(0x463d33),lit=paint(0xfffdf2,BULB);

export function northEntrance(M,g,cut){
  // Keep a shallow edge all round the brush mat. The ribs use the local
  // grid in the material, and fade into the pile at grazing angles.
  const b=g.at(16.19,43.46);
  if(!cut)printPanel(M,b,"exit",1.981,2.155,-.161,2.947,3.123);
  b.box(.055,4.001,.024,4.216,.0005,.01,rub);
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const x=.057+1.972*i,y=.037+2.078*j;
    b.box(x,x+1.964,y,y+2.073,.009,.016,pad);
  }
  for(const y0 of [.015,4.132]){
    for(let j=0;j<4;j++){
      const y=y0+.023*j;
      b.box(.048,4.021,y,y+.021,.008,.017,silver);
      b.box(.052,4.019,y+.003,y+.01,.016,.019,post);
    }
  }
  const glass=plazaSpace(M.glassy,g.z0);
  // Opaque plaster on the walls, sight lines past the short transparent
  // returns. No vertical bar on the fixed edge of the two sliding leaves.
  for(const [x,s] of [[.074,1],[3.932,-1]]){
    const w=b.at(x,0,0,s*Math.PI/2);
    w.box(s<0?-4.206:.015,s<0?-.015:4.206,-.002,.035,.004,3.32,coat);
    for(const [u,v] of [[.126,.996],[3.368,4.145]]){
      const a=x+.036*s;
      glass.face([16.19+a,43.46+u,.036],[16.19+a,43.46+v,.036],
        [16.19+a,43.46+v,.856],[16.19+a,43.46+u,.856],[s,0,0],[.69,.81,.764,.171]);
      b.box(a-.011,a+.011,u,v,.005,.048,steel);
      b.box(a-.004,a+.004,u,v,.851,.858,green);
      for(const y of [u,v])b.box(a-.003,a+.003,y,y+.005,.045,.856,green);
    }
    b.box(x-.025,x+.021,0,.108,.006,3.26,steel);
  }
  // White radiator covers and the short outside section behind the wall.
  const r=b.at(3.923,0,0,-Math.PI/2);
  for(const y of [.244,3.113,4.555]){
    const n=y<4?2:3;
    for(let i=0;i<n;i++){
      const lo=-y-.452*(i+1);
      r.box(lo,lo+.435,-.102,.007,.089,.54,white);
      r.plane(lo+.002,lo+.433,-.106,.091,.536,enamel);
      for(let j=0;j<4;j++)r.box(lo+.023,lo+.413,-.084+.017*j,-.075+.017*j,.54,.542,post);
      r.box(lo+.019,lo+.409,-.051,-.018,.072,.093,post);
    }
  }
  const j=b.at(.083,4.298,0,Math.PI/2);
  j.plane(.038,.999,-.01,.057,.982,post);
  for(let i=0;i<2;i++){
    j.plane(.044+i*.481,.511+i*.481,-.012,.064,.976,white);
  }
  j.tube([.601,-.013,.779],[.601,-.023,.779],.059,white,paint(0xbe5e50),10);
  const p=b.at(.548,3.815,0,-.76);
  p.turn(0,0,[[.016,.113],[.019,.123,rubber],[.025,.119,post],[.031,.097,silver]],18,silver);
  p.tube([0,0,.027],[0,0,1.084],.01,post,steel);
  const a=[-.135,-.104,1.05],c=[.135,-.104,1.05],d=[.135,.108,1.18],e=[-.135,.108,1.18];
  p.face(a,c,d,e,[0,-.523,.852],white);
  for(const [l,h] of [[a,c],[c,d],[d,e],[e,a]])p.tube(l,h,.004,silver);
  p.box(-.088,.087,-.044,.042,1.074,1.087,steel);
}

export function entranceSoffit(g){
  g.box(16.17,20.36,43.409,47.73,3.259,3.421,concrete);
  const p=g.at(16.19,43.46);
  // Two partial formwork lines, exposed conduit and two pipe elbows.
  for(const x of [1.017,2.893])p.box(x,x+.009,.07,4.17,3.256,3.276,steel);
  for(const x of [.275,3.802]){
    const side=x<1?-1:1;
    runTube(p,[[x+side*.24,.14,3.073],[x,.14,3.073],[x,.337,3.073],
      [x,3.792,3.073],[x,3.89,3.041],[x,3.953,2.963],[x,3.956,2.561],
      [x,3.947,2.484],[x+side*.089,3.948,2.398],[x+side*.282,3.948,2.398]],.032,steel,9);
    for(let y=.31;y<4.18;y+=.705)p.box(x-.008,x+.008,y,y+.025,3.04,3.27,silver);
  }
  for(const y of [.667,1.842,3.128]){
    p.tube([2.025,y,3.264],[2.025,y,3.173],.103,white,lit,12);
    p.box(.51,1.392,y+.19,y+.207,3.214,3.237,enamel);
    p.box(2.714,3.583,y+.19,y+.207,3.214,3.237,enamel);
  }
  p.tube([2.366,1.381,3.26],[2.366,1.381,3.137],.089,steel,white,10);
  p.box(.039,4.027,4.096,4.223,2.915,3.213,post);
  p.box(1.928,2.142,4.069,4.154,2.949,3.003,black);
  p.box(1.946,2.12,4.061,4.087,2.955,2.991,rubber);
  // Emergency-direction panel and the recessed lamp on the outer soffit.
  p.box(1.951,2.185,-.158,-.049,2.924,3.143,black);
  p.plane(1.968,2.166,-.16,2.938,3.13,lit);
  p.box(1.924,2.211,5.44,5.73,3.356,3.41,white);
  p.tube([2.065,5.58,3.359],[2.065,5.58,3.347],.092,steel,lit,12);
}
