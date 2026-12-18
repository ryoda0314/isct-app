// IMG_1077 at 140.46–144.63 and 457.0–457.97. The two grey leaves
// and white passage leaf have different sight lines and hinge sides.
// The signs, recesses and handles rotate about the same origin as the
// collision panel. No photographic texture is used.
import { objectFrame } from "./campus3dJoinery.js";
import { textCells } from "./campus3dSignText.js";
import { paint as plazaPaint } from "./campus3dTakiSpace.js";
import { paint, SATIN, LINEAR, LINO } from "./campus3dLibraryFinish.js";

const porcelain=paint(0xf4f2ed),edge=paint(0xb7b6af,SATIN),paper=paint(0xfffdfa);
const grey=paint(0x888984,SATIN),steel=paint(0x909392,SATIN),lip=paint(0xd5d6d1,SATIN);
const dark=paint(0x393934),black=paint(0x1d2325),blackout=paint(0x565956);
const green=paint(0x04734d),red=paint(0xaa2d20),blue=paint(0x193e5e),yellow=paint(0xffd442);
const lamp=paint(0xe6fff1,LINEAR),lit=paint(0x05ae76);
const pi=Math.PI;

// A small planar pictogram. Normal points toward the viewer (-y).
function print(g,w) {
  const base=(x,z)=>[x*w,0,z*w];
  const quad=(a,b,c,d,col)=>g.face(base(...a),base(...b),base(...c),base(...d),[0,-1,0],col);
  const square=(x,z,u,v,col)=>quad([x,z],[u,z],[u,v],[x,v],col);
  function line(x,z,a,b,t,col) {
    const q=.5*t/Math.hypot(a-x,b-z),u=(b-z)*q,v=(x-a)*q;
    quad([x+u,z+v],[a+u,b+v],[a-u,b-v],[x-u,z-v],col);
  }
  function circle(x,z,r,col,t=r) {
    const p=(j,k)=>[x+k*Math.cos(j*pi/9),z+k*Math.sin(j*pi/9)];
    for(let j=0;j<18;j++)quad(p(j,r),p(j+1,r),p(j+1,r-t),p(j,r-t),col);
  }
  return {square,quad,line,circle};
}

function runner(g,w,lighting=false) {
  const col=lighting?lit:green,pale=lighting?lamp:paper;
  print(g,w).square(-.5,-.5,.5,.5,col);
  const frame=print(g.at(0,-.0006),w);
  frame.square(-.339,-.439,.322,.425,pale);
  frame.square(-.5,-.46,.5,-.407,pale);
  const ink=print(g.at(0,-.0013),w);
  ink.circle(-.123,.275,.076,col);
  ink.line(-.033,.174,.079,-.047,.178,col);
  for(const [x,z,p,q,t] of [
    [-.058,.17,.2,.123,.07],[.177,.132,.29,-.002,.058],
    [-.014,.17,-.18,.024,.093],[-.16,.033,-.324,.033,.062],
    [.117,-.02,-.102,-.19,.12],[-.067,-.14,-.205,-.433,.076],
    [.052,-.038,.217,-.241,.115],[.186,-.229,.418,-.228,.068],
  ])ink.line(x,z,p,q,t,col);
}

function label(g,msg,w,h,z,color) {
  const cells=textCells(msg,h,{b:600});
  if(!cells?.w)return;
  const a=w/cells.w;
  for(const [x,y,p,q] of cells.rects)
    g.plane((x-cells.w/2)*a,(x+p-cells.w/2)*a,0,z+y,z+y+q,color);
}

function notices(g) {
  const film=g.at(-.139,-.024,1.356);
  film.plane(-.14,.14,0,0,.229,paper);
  film.plane(-.129,.129,-.0005,.073,.218,red);
  film.plane(-.126,.126,-.001,.076,.215,yellow);
  const type=film.at(0,-.0017);
  label(type,"館内での撮影は",.198,.027,.173,black);
  label(type,"禁止されています",.223,.027,.131,black);
  label(type,"ご協力をお願いします",.201,.017,.093,black);
  for(const [z,w] of [[.044,.158],[.03,.105]])type.plane(-.055,w-.055,0,z,z+.004,black);
  const camera=type.at(-.096,0,.041);
  camera.plane(-.018,.018,0,-.009,.01,black);
  camera.plane(-.008,.005,0,.01,.015,black);
  print(camera.at(0,-.0005),1).circle(0,0,.006,paper,.002);
  const slash=print(camera.at(0,-.001),1);
  slash.circle(0,0,.025,red,.003);
  slash.line(-.017,.017,.017,-.017,.004,red);
  const quiet=g.at(.168,-.024,1.407);
  quiet.plane(-.139,.139,0,0,.283,paper);
  quiet.plane(-.138,.138,-.0005,.142,.282,blue);
  label(quiet.at(0,-.001),"館内ではお静かに",.212,.022,.222,paper);
  label(quiet.at(0,-.001),"QUIET PLEASE",.154,.023,.171,paper);
  const face=print(quiet.at(0,-.001,.072),.097);
  face.circle(.056,.065,.355,blue,.048);
  face.line(.04,-.28,-.023,-.49,.055,blue);
  face.line(-.395,-.39,-.395,.006,.068,blue);
  face.line(-.46,-.232,-.46,-.366,.054,blue);
  for(const [x,c] of [[-.192,dark],[-.096,red]]){
    const tag=g.at(x,-.024,1.609);
    tag.plane(-.046,.046,0,0,.133,c);
    tag.plane(-.044,.044,-.0005,.002,.131,paper);
    const sign=print(tag.at(0,-.001,.083),.077);
    if(c===red) {
      sign.circle(0,0,.438,red,.055);
      sign.line(-.29,.29,.29,-.29,.062,red);
    } else {
      sign.quad([-.46,0],[0,-.46],[.46,0],[0,.46],yellow);
      tag.plane(-.003,.003,-.0015,.078,.104,dark);
    }
    for(const v of [.015,.024,.036])tag.plane(-.029,.029,-.001,v,v+.004,c);
  }
}

export function stackLeaf(m,point,a,b,z0,z1,kind) {
  const u=point(a,0),v=point(b,0),h=z1-z0,w=(b-a)/2;
  const g=objectFrame(m,z0,point((a+b)/2,0),Math.atan2(v[1]-u[1],v[0]-u[0]));
  const white=kind==="stackPassage";
  g.box(-w,w,-.022,.022,0,h,white?porcelain:grey);
  g.box(-w,w,-.023,.023,0,.018,edge);
  for(const z of [.173,.911,h-.155])
    g.tube([-w-.009,.02,z-.043],[-w-.009,.02,z+.043],.009,steel,lip,9);
  for(const s of [-1,1]) {
    const x=w-.076;
    for(const z of [.936,1.039]){
      g.tube([x,s*.022,z],[x,s*.033,z],.028,edge,lip,15);
      g.tube([x,s*.033,z],[x,s*.039,z],.019,steel,steel,13);
    }
    g.box(x-.003,x+.003,s*.039-.001,s*.039+.0015,1.032,1.046,dark);
    g.tube([x,s*.033,.936],[x,s*.083,.936],.011,steel,steel,10);
    g.tube([x+.006,s*.081,.936],[x-.115,s*.081,.936],.011,edge,steel,10);
    if(white) {
      const tag=g.at(x-.033,s*.024,1.075,s<0?0:pi);
      tag.plane(-.082,.082,0,0,.039,paper);
      tag.plane(-.047,.047,-.0006,.021,.025,dark);
    }
  }
  if(white)notices(g.at(0,0,0,pi));
  else runner(g.at(kind==="stackExit"?.143:.013,-.023,1.575),.171);
}

// Fixed alarm, hanging light and white flooring remain on the building
// when the two leaves are animated.
export function exitFixture(g,name,w,d,h) {
  if(name==="bridgeSoffit") {
    g.box(-w/2,w/2,-d/2,d/2,0,h,plazaPaint(0xfbfaf5));
    return true;
  }
  if(name==="bridgeFloor" || name==="bridgeRecess") {
    const x=w/2,y=d/2;
    const color=name==="bridgeRecess"?plazaPaint(0xf9f6eb):paint(0xf7f4ec,LINO);
    g.face([-x,-y,h],[x,-y,h],[x,y,h],[-x,y,h],g.up,color);
    if(name==="bridgeFloor"){
      g.box(-x,-x+.033,-.538,.469,h,h+.003,edge);
      g.box(x-.018,x+.019,-.538,.469,h,h+.003,edge);
    } else {
      for(const s of [-1,1])g.box(-x,x,s*y-.014,s*y+.014,h,.064,edge);
    }
    return true;
  }
  if(name==="bridgeSign") {
    g.box(-w/2,w/2,-d/2,d/2,0,h,porcelain);
    g.box(-.119,.119,-.014,.019,h,h+.016,steel);
    for(const x of [-.071,.071]) {
      g.tube([x,0,h],[x,0,h+.452],.006,steel,null,8);
    }
    for(const a of [0,pi])runner(g.at(0,-Math.cos(a)*(.5*d+.001),h/2,a),.269,true);
    return true;
  }
  if(name==="bridgeRiser"){
    // The riser is visible above the right edge of the alarm in
    // both passes. Two exposed runs continue below the bronze beam.
    g.tube([0,0,0],[0,0,h],.046,steel,edge,14);
    for(const z of [.149,1.341,2.469,h-.151]){
      g.tube([0,0,z-.019],[0,0,z+.019],.052,edge,lip,13);
      g.box(.036,.137,-.02,.02,z-.013,z+.013,edge);
    }
    for(const z of [2.783,2.96]){
      g.tube([0,-5.945,z],[0,.107,z],.032,steel,edge,12);
      for(const y of [-5.29,-3.81,-2.291,-.811,.03])
        g.tube([0,y-.026,z],[0,y+.026,z],.039,edge,lip,10);
      g.tube([0,.108,z],[.15,.108,z],.032,steel,edge,8);
    }
    g.tube([0,0,2.644],[-.006,.478,2.644],.036,steel,edge,10);
    return true;
  }
  if(name!=="bridgeAlarm")return false;
  const x=w/2,y=d/2;
  g.box(-x,x,-y,y+.002,0,h,steel);
  g.box(-x+.005,x-.005,-y-.005,-y,.006,h-.006,edge);
  for(const u of [-x+.018,x-.018])for(const z of [.019,h-.019])
    g.tube([u,-y-.003,z],[u,-y-.008,z],.004,steel,lip,7);
  const disk=(z,r,t,a,b,c)=>g.tube([0,-y-a,z],[0,-y-b,z],r,t,c,20);
  disk(.37,.076,steel,.005,.014,lip);
  disk(.37,.066,dark,.014,.018,blackout);
  disk(.37,.056,red,.018,.044,paint(0xf33316));
  disk(.37,.041,red,.044,.053,paint(0xff5437));
  for(let i=-5;i<=5;i++) {
    const z=.235+i*.0082;
    g.plane(-.069,.069,-y-.006,z,z+.003,blackout);
  }
  disk(.107,.069,dark,.005,.017,blackout);
  disk(.107,.041,steel,.017,.023,edge);
  disk(.107,.026,red,.023,.029,red);
  return true;
}
