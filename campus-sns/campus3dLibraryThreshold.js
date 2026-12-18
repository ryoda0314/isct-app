// Entrance fixtures on the short bridge from Taki Plaza. Each lane's
// clear moving flaps are generated separately in campus3dDoors.
import { stacks as S } from "./campus3dLibraryGrid.js";
import { LINO, SATIN, paint, readingGlass } from "./campus3dLibraryFinish.js";
import { fixtureAxes, glint, nickel, white, shade, dark } from "./campus3dLibraryDesks.js";
import { readingClock } from "./campus3dLibraryFittings.js";
import { portalFitting } from "./campus3dLibraryPortal.js";
import { exitFixture } from "./campus3dLibraryExit.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";

const trim=paint(0x999c9c,SATIN),bead=paint(0xdce0df,SATIN),face=paint(0x888c8d,SATIN);
const recess=paint(0x323331),polish=paint(0x656867,SATIN),black=paint(0x161917);
const blue=paint(0x626cf5),ice=paint(0xd2ebff);
const weave=[0x94918c,0x858381,0x92908b,0x7f7e79].map(c=>paint(c,LINO));
const pi=Math.PI;

function cabinet(g,w,d,h,left) {
  const x=w*.5,y=d*.5;
  g.box(-x+.013,x-.013,-y+.009,y-.009,.004,.037,recess);
  g.box(-x,x,-y,y,.033,h-.028,trim);
  g.box(-x-.001,x+.001,-y-.001,y+.001,h-.029,h-.013,black);
  g.box(-x,x,-y,y,h-.014,h,polish);
  const inner=g.at(0,0,0,left?pi:0);
  inner.plane(-x+.011,x-.011,-y-.001,.048,h-.044,face);
  for(const s of [-1,1]){
    const end=g.at(0,0,0,s*pi/2);
    end.plane(-y+.017,y-.017,-x-.0068,.047,h-.049,nickel);
    const q=s*x;
    g.box(q-.006,q+.006,-y,y,.033,h-.027,polish);
    inner.plane(s<0?-x+.044:.042,s<0?-.042:x-.044,-y-.002,.081,.087,dark);
    if(left===(s<0)) {
      end.plane(-.071,.071,-x-.0076,.795,.908,black);
      end.plane(-.055,.055,-x-.0083,.808,.896,blue);
      for(let j=-1;j<1;j++){
        const a=.031*j,b=a+.031;
        const p=(z,t)=>[t+.73*Math.abs(z)-.022,-x-.009,z+.852];
        end.face(p(a,-.025),p(a,.023),p(b,.023),p(b,-.025),[0,-1,0],ice);
      }
      g.box(q-.183*s-.069,q-.183*s+.069,-.074,.074,h,h+.003,black);
    }
  }
  const v=-y-.023;
  inner.turn(0,v,[[.012,.03],[.945,.03,polish],[.953,.03,glint]],16,nickel);
  for(const z of [.124,.839])inner.box(-.036,.036,v,-y+.003,z,z+.041,bead);
}

function mat(g,w,d) {
  const x=.5*w,y=.5*d;
  const n=46;
  for(let j=0;j<n;j++){
    const v=j*d/n-y,t=(j+1)*d/n-y;
    g.face([-x,v,.008],[x,v,.008],[x,t,.008],[-x,t,.008],g.up,weave[j%4]);
  }
  for(const s of [-1,1]){
    const u=s*(x-.009);
    g.box(u-.01,u+.01,-y,y,.008,.01,nickel);
  }
}

function panel(M,g,w,d,h) {
  const x=w*.5,y=d*.5;
  g.box(-x,x,-y,y,.009,.143,shade);
  g.box(-x+.005,x-.005,-y+.003,y-.003,.029,.147,glint);
  for(const s of [-1,1]){
    const u=s*(x-.009);
    g.box(u-.006,u+.006,-.011,.011,.099,h-.022,glint);
    g.box(u-.006,u+.006,-.011,.011,h-.023,h-.006,white);
  }
  g.box(-x+.009,x-.009,-.01,.01,h-.012,h,glint);
  if(M.glassy)M.glassy.quad([[-x,0,.147],[x,0,.147],[x,0,h],[-x,0,h]].map(g.pt),
    g.world([0,-1,0]),readingGlass.plain);
  for(const z of [.303,1.344])g.box(-x+.076,x-.076,-.003,.003,z,z+.006,bead);
}

function post(g,h) {
  g.turn(0,0,[[.001,.15],[.008,.15,trim],[.022,.046,glint],[.023,.028,nickel],
    [h-.074,.026,polish],[h-.064,.028,nickel],[h-.01,.028,recess],[h,.027,polish]],18,dark);
  g.box(-.009,.009,-.038,.038,h-.084,h-.012,black);
}
function notice(M,g,w,h) {
  const x=w*.5;
  g.box(-x,x,-.011,.011,.471,h,shade);
  for(const s of [-1,1]){
    const u=(x-.009)*s;
    g.box(u-.009,u+.009,-.012,.012,.039,h,nickel);
    g.box(u-.011,u+.011,-.143,.143,.021,.04,glint);
    for(const k of [-.115,.115])g.tube([u-.011,k,.017],[u+.011,k,.017],.017,dark,black,8);
  }
  g.box(-x+.018,x-.018,-.017,-.011,h-.347,h-.002,white);
  cardFace(M,g,"entryNote",-x+.021,x-.021,-.0176,h-.344,h-.004);
}

export function entranceFitting(M,it,r,z0,z1,clocks){
  const name=it.style;
  if(name.startsWith("portal"))return portalFitting(M,it,r,z0,z1);
  if(name!=="stackClock"&&!name.startsWith("bridge"))return false;
  const {g,w,d}=fixtureAxes(M.m,r,z0),h=z1-z0;
  switch(name) {
    case "bridgeReader":cabinet(g,w,d,h,S.center(it)[1]< -9.3);break;
    case "bridgeMat":mat(g,w,d);break;
    case "bridgePanel":panel(M,g,w,d,h);break;
    case "bridgePost":post(g,h);break;
    case "bridgeNotice":notice(M,g,w,h);break;
    case "stackClock":readingClock(g.at(0,d*.49,h*.5),clocks,w*.5);break;
    default:return exitFixture(g,name,w,d,h);
  }
  return true;
}
