// Channels of angular black stone separate the soft banks and the
// paving. S__47112228 and 29 show the short white cylindrical fittings
// directly in front of the stone. Their spacing is estimated.
import { reception } from "./campus3dLibraryVaultShape.js";
import { paint,SATIN,LENS,PANEL } from "./campus3dLibraryFinish.js";

const surface=paint(0x4a4948,188),bricks=paint(0x706964,188),joint=paint(0x413e3c,188);
const brushed=paint(0xd9dbd6,SATIN),sill=paint(0x707271,SATIN),frost=paint(0xe1e3d4,LENS);
const stones=[0x433f3d,0x514f4e,0x363638,0x605f5e,0x595758,0x414044,0x71706c].map(q=>paint(q,188));
const brick=paint(0x887969,PANEL);

export function rubble(g,rnd,x,y,z) {
  const a=rnd()*6.28,u=Math.cos(a),v=Math.sin(a);
  const r=.039+rnd()*.08,d=r*(.476+rnd()*.44);
  const at=(p,q,h)=>[x+r*p*u-d*q*v,y+r*p*v+d*q*u,z+h*r];
  const l=at(-1,-.751,-.034),s=at(.597,-.927,-.039);
  const t=at(.978,.548,-.037),m=at(-.597,.911,-.027);
  const p=at(-.466,-.447,.342),q=at(.213,.427,.426);
  const ink=stones[Math.floor(rnd()*stones.length)];
  g.face(l,s,q,p,[u*.611,v*.611,.791],ink);
  g.face(s,t,q,q,[v*.56,-u*.56,.829],ink);
  g.face(t,m,p,q,[-u*.45,-v*.45,.893],ink);
  g.face(m,l,p,p,[-v*.533,u*.533,.846],ink);
}
function beacon(g,x,y,z){
  g.turn(x,y,[[z-.014,.078],[z+.012,.078,sill],[z+.024,.071,brushed],
    [z+.031,.05,sill],[z+.163,.047,brushed],[z+.279,.047,frost],
    [z+.297,.048,brushed]],12,brushed);
}

export function ledge(g,rnd,marks,h,west=false) {
  let dist=0,lamp=3.781;
  for(let i=1;i<marks.length;i++){
    const [x,y]=marks[i-1],[u,v]=marks[i];
    const length=Math.hypot(u-x,v-y),dx=(u-x)/length,dy=(v-y)/length;
    const n=Math.ceil(length/.131);
    const pt=(t,d,w)=>{
      const a=x+t*dx-d*dy,b=y+t*dy+d*dx;
      return [a,b,h(a,b)+w];
    };
    const width=west?2.38:.985;
    const strip=(u,v,lo,hi,d,color)=>g.face(pt(u,lo,d),pt(v,lo,d),pt(v,hi,d),pt(u,hi,d),g.up,color);
    const stretch=west?(i===1?.811:.112):1.601;
    for(let j=0;j<n;j++){
      const a=length*j/n,b=length*(j+1)/n;
      strip(a,b,-stretch,-.126,0,brick);
      strip(a,b,-.134,.031,.004,joint);
      strip(a+.003,b-.003,-.124,.02,.008,bricks);
      strip(a,b,.03,width,.001,surface);
      for(let r=0;r<(west?21:9);r++) {
        const t=a+(b-a)*rnd(),d=.095+r*.097+.062*rnd();
        const [x,y,z]=pt(t,d,.019+rnd()*.017);
        rubble(g,rnd,x,y,z);
      }
    }
    if(!west && lamp>=dist && lamp<dist+length){
      beacon(g,...pt(lamp-dist,.048,.009));
      lamp+=6.40;
    }
    dist+=length;
  }
}

const shadow=paint(0x443f31,188);
export function gardenSlot(g,rnd) {
  // A strip of dark stones against the return of the full-height glass.
  // The fall follows the ramp, while the toe remains level with the
  // four cones and the shorter stretch of paving in front of it.
  // IMG_1077, 381.43–383.90 s. The sloping garden backing is
  // behind the cast wall over the B1 counter, including at grade.
  const rear=reception-.018;
  const at=t=>Math.max(0,Math.min(1,(t-11.2)/10.78));
  const lo=t=>-6.157-.414*Math.max(0,Math.min(1,(t-14.87)/2.834));
  const z=t=>.05+3.308*Math.pow(at(t),1.271);
  const metal=paint(0xb7b7ad,SATIN),edge=paint(0x8f8c87,SATIN);
  for(let i=0;i<28;i++){
    const a=10.589+i*.407,b=a+.407;
    function run(p,q,x0,x1,y0,y1,col){
      g.face([x0,a,z(a)+p],[x1,a,z(a)+q],[y1,b,z(b)+q],[y0,b,z(b)+p],[0,-.286,.958],col);
    }
    const u=lo(a),v=lo(b);
    run(.05,.05,u,u+.042,v,v+.042,metal);
    run(.05,0,u+.042,u+.063,v+.042,v+.063,edge);
    run(0,0,u+.063,rear,v+.063,rear,surface);
    g.face([u,a,.016],[v,b,.016],[v,b,z(b)+.049],[u,a,z(a)+.049],[-1,0,0],edge);
    g.face([rear,a,.008],[rear,b,.008],[rear,b,z(b)],[rear,a,z(a)],[1,0,0],shadow);
    for(let j=0;j<36;j++){
      const t=a+rnd()*.404,x=lo(t)+.128+rnd()*1.51;
      rubble(g,rnd,x,t,z(t)+.023+.027*rnd());
    }
  }
}
export function bedUnder(g,coords,d){
  // Darken the sheltered strip immediately beneath the first leaves.
  for(let i=1;i<coords.length;i++){
    const [x,y]=coords[i-1],[u,v]=coords[i];
    const foot=x=>x<12?.018:-.018;
    const h=(x,y,t)=>[x,y+t,foot(x)+.017+.161*t];
    g.face(h(x,y,.37),h(u,v,.37),h(u,v,d),h(x,y,d),[0,-.159,.987],shadow);
  }
}
export function stairToe(g) {
  g.face([.26,10.585,.029],[6.665,11.84,.028],[6.665,12.81,.028],[.26,12.759,.029],g.up,brick);
  g.face([.24,10.584,.026],[6.676,10.584,.026],[6.676,11.844,.026],[.24,12.097,.026],g.up,brick);
  g.face([6.612,11.43,.033],[9.787,12.214,.033],[8.447,13.36,.033],[6.612,12.769,.033],g.up,brick);
}
