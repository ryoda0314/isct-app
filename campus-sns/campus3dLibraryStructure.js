// Concrete ribs and chamfered oval piers south of the periodicals,
// distinct from the round line of columns where the galleries meet.
import { objectFrame } from "./campus3dJoinery.js";
import { fixtureAxes,shade,glint,dark } from "./campus3dLibraryDesks.js";
import { stacks as S } from "./campus3dLibraryGrid.js";
import { paint,CAST,LINEAR } from "./campus3dLibraryFinish.js";

const cast=paint(0xe7e5da,CAST),belly=paint(0xd9d6cc,CAST),edge=paint(0xa6a293);
const channel=paint(0x676257),cap=paint(0x9e9a89);
const gasket=paint(0x77746b),steel=paint(0xb4aea1),soffit=paint(0xf3f2e9);
const emitted=paint(0xfffdf6,LINEAR);
const pi=Math.PI;

// Share normals at a casting radius, keep the square rebates sharp.
function ribbon(g,a,b,c,d,n,k,col) {
  for(const [p,N] of [[a,n],[b,k],[c,k],[a,n],[c,k],[d,n]])g.m.vert(...g.pt(p),g.world(N),col);
}

function tie(g,x,y,z) {
  // A dark, recessed upper rim and a lighter plug at the bottom.
  const a=g.at(x,y,z);
  for(let k=0;k<8;k++) {
    const u=k*pi/4,v=u+pi/4;
    const at=t=>[.012*Math.cos(t),-.0004,.012*Math.sin(t)];
    for(const p of [[0,0,0],at(u),at(v)])a.m.vert(...a.pt(p),a.world([0,-1,0]),k<4?gasket:cap);
  }
}
function pier(g,h) {
  for(let j=0;j<2;j++){
    const f=g.at(0,0,0,j*pi);
    f.plane(-.15,.15,-.224,0,h,cast);
    for(const sign of [-1,1]){
      const x=sign*.155;
      f.plane(x-.005,x+.005,-.2238,0,h,edge);
    }
    for(let i=0;i<10;i++){
      const a=pi*(i/10-.5),b=a+pi/10;
      const p=(t,z,r=0)=>[.159+(.261+r)*Math.cos(t),(.223+r)*Math.sin(t),z];
      const n=t=>[Math.cos(t),Math.sin(t),0];
      ribbon(f,p(a,0),p(b,0),p(b,h),p(a,h),n(a),n(b),cast);
      if(h>1.81)ribbon(f,p(a,1.801,.0009),p(b,1.801,.0009),p(b,1.806,.0009),p(a,1.806,.0009),n(a),n(b),edge);
    }
    if(h>1.81)f.plane(-.15,.15,-.2244,1.801,1.806,shade);
    for(let z=.324;z<h-.085;z+=.455) {
      for(const x of [-.122,.122])tie(f,x,-.2243,z);
      tie(f.at(.4204,0,0,pi/2),0,0,z);
    }
  }
}


function roundColumn(g,h,r) {
  for(let k=0;k<24;k++) {
    const a=k*pi/12,b=a+pi/12;
    const p=(t,z,d=0)=>[Math.cos(t)*(r+d),Math.sin(t)*(r+d),z];
    const n=t=>[Math.cos(t),Math.sin(t),0];
    ribbon(g,p(a,0),p(b,0),p(b,h),p(a,h),n(a),n(b),cast);
    ribbon(g,p(a,1.801,.001),p(b,1.801,.001),p(b,1.806,.001),p(a,1.806,.001),n(a),n(b),edge);
  }
  for(const yaw of [0,pi/2,pi,1.5*pi]) {
    const a=g.at(0,0,0,yaw);
    a.plane(-.001,.001,-r-.0007,0,h,shade);
    for(const z of [.462,1.358,2.259,3.155])if(z<h-.061)tie(a,0,-r-.0009,z);
  }
}
function batten(g,w,d,h) {
  const x=w*.5,y=d*.5;
  g.box(-x,x,-y,y,.028,.058,glint);
  g.box(-x+.009,x-.009,-y+.004,y-.004,.001,.029,emitted);
  const n=Math.max(1,Math.round(w/1.41));
  for(let j=0;j<=n;j++){
    const u=(j/n-.5)*(w-.014);
    g.box(u-.007,u+.007,-y-.001,y+.001,0,.039,steel);
    if(j===n)continue;
    const a=u+w/(2*n);
    g.box(a-.004,a+.004,-.004,.004,.057,h,shade);
    g.box(a-.017,a+.017,-.012,.012,h-.026,h,steel);
  }
}

function pipe(g,w,h) {
  const x=w*.5;
  g.tube([-x,0,.025],[x,0,.025],.024,glint,cap,9);
  const n=Math.max(1,Math.floor(w/2.95));
  for(let j=0;j<n;j++) {
    const u=(j+.5)*w/n-x;
    g.tube([u-.007,0,.025],[u+.007,0,.025],.031,steel,null,8);
    g.box(u-.006,u+.006,-.003,.003,.048,h,cap);
    g.box(u-.028,u+.028,-.011,.011,h-.021,h,glint);
  }
}
function sign(g,w,d,h) {
  g.box(-w/2,w/2,-d/2,d/2,0,.187,soffit);
  for(const a of [0,pi]) {
    const f=g.at(0,0,0,a);
    f.plane(-.064,.064,-d/2-.0007,.164,.172,cap);
    f.plane(-.026,.026,-d/2-.0007,.019,.024,cap);
    for(const s of [-1,1]){
      f.line(.034*s,-d/2-.001,.03*s,-d/2-.001,.078,.126,.003,gasket);
      f.plane(.002,.012,-d/2-.001,.092,.121,channel);
    }
  }
  g.box(-.005,.005,-.004,.004,.187,h,steel);
}

function rib(g,w,d,h) {
  const x=w/2;
  // Each rib flares into the ceiling. The cove lights wash the upper
  // curve. Use one sweep instead of stacking progressively wider boxes.
  const path=[
    [0,.01,0,-1],[d*.38,.029,.348,-.937],[d*.57,.068,.659,-.752],
    [d*.704,.126,.875,-.484],[d*.81,.231,.929,-.347],
    [d*1.08,.475,.906,-.424],[d*1.283,.59,.701,-.714],
    [d*1.61,.676,.46,-.888],[d*1.962,h,0,-1],
  ];
  for(const yaw of [0,pi]){
    const t=g.at(0,0,0,yaw);
    for(let i=1;i<path.length;i++){
      const [a,b,ny,nz]=path[i-1],[u,v,dy,dz]=path[i];
      ribbon(t,[-x,a,b],[-x,u,v],[x,u,v],[x,a,b],[0,ny,nz],[0,dy,dz],i<3?belly:cast);
      t.face([-x,u,v],[-x,a,b],[-x,a,h],[-x,u,h],[-1,0,0],cast);
      t.face([x,a,b],[x,u,v],[x,u,h],[x,a,h],[1,0,0],cast);
    }
  }
}

function head(g,w,d,h) {
  const x=w/2,y=d/2;
  g.box(-x,x,-y,y,0,h,cast);
  for(let j=0;j<2;j++){
    const f=g.at(0,0,0,j*pi);
    for(let k=0;k<19;k++){
      const u=1.578*(k-9);
      for(const z of [.261,.631])tie(f.at(-x-.001,u,0,-pi/2),0,0,z);
    }
  }
}

function well(g,w,d,h) {
  const x=w/2,y=d/2;
  g.box(-x,x,-y,y,0,h,steel);
  for(const s of [-1,1]){
    const a=s*(y-.014);
    g.box(-x-.009,x+.004,a-.012,a+.012,0,h,channel);
    g.box(-x-.012,-x-.008,a-.005,a+.005,0,h,shade);
  }
  g.box(-x-.003,x,-y,y,0,.043,channel);
}
function grille(g,w,d,h){
  const x=w*.5,y=d*.5;
  g.box(-x,x,-y,y,.014,h,soffit);
  g.box(-x+.012,x-.012,-y+.01,y-.01,.012,.014,dark);
  for(let j=0;j<12;j++){
    const t=-y+.015+j*(d-.03)/11;
    g.face([-x+.012,t-.002,.003],[-x+.012,t+.004,.007],
      [x-.012,t+.004,.007],[x-.012,t-.002,.003],[0,.387,-.923],shade);
  }
}

export function stackStructure(m,it,r,z0,z1) {
  const h=z1-z0;
  if(it.style==="castPier") {
    pier(objectFrame(m,z0,S.xy(...S.center(it)),S.angle),h);
    return true;
  }
  if(it.style==="castColumn" || it.style==="roundPier"){
    const origin=S.xy(...S.center(it));
    roundColumn(objectFrame(m,z0,origin,S.angle),h,it.style==="roundPier"?.307:.222);
    return true;
  }
  if(r.length!==4 || (it.kind!=="white" && it.kind!=="glow" && it.kind!=="light"))return false;
  const {g,w,d}=fixtureAxes(m,r,z0);
  const x=w/2,y=d/2;
  switch(it.style) {
    case "southSlot":
      g.box(-x,x,-y,.92*y,0,.083,soffit);
      g.box(-x,x,y-.048,y,0,.098,cap);
      g.box(-x,x,y-.094,y-.056,.088,.271,dark);
      g.box(-x,x,-y+.023,y-.072,.257,h,belly);
      for(let i=0;i<Math.round(w/1.208);i++){
        const a=-x+(i+.5)*1.208;
        g.box(a-.006,a+.006,y-.078,y-.023,.09,.261,channel);
      }
      break;
    case "wallStrip":
      g.box(-x,x,-y,y,0,h-.003,glint);
      g.box(-x,x,-y+.001,y-.001,h-.003,h,emitted);
      for(let j=0;j<=Math.floor(w/2.365);j++){
        const a=-x+.013+j*2.365;
        g.box(a-.011,a+.011,y+.156,y+.178,0,.429,channel);
      }
      break;
    case "wellChannel":g.box(-x,x,-y,y,0,h,channel);break;
    case "wellFin":well(g,w,d,h);break;
    case "panelJoin":g.box(-x,x,-y,y,.005,h,shade);break;
    case "soffitGrille":grille(g,w,d,h);break;
    case "soffitPlug":
      g.tube([0,0,h],[0,0,.012],.016,glint,shade);
      g.tube([0,0,.012],[0,0,0],.007,cap,gasket);
      break;
    case "fanSquare":
      g.box(-x,x,-y,y,0,h,cast);
      for(let j=0;j<4;j++) {
        const face=g.at(0,0,0,j*pi/2),depth=j%2?x:y;
        for(let z=.297;z<h;z+=.526)for(const u of [-.158,.158])tie(face,u,-depth,z);
      }
      break;
    case "journalHead":
    case "journalRib": {
      const rib=it.style==="journalRib";
      g.box(-x,x,-y,y,0,h,cast);
      const n=Math.max(1,Math.round(w/.638));
      for(const s of [0,pi]){
        const f=g.at(0,0,0,s);
        f.plane(-x,x,-y-.0007,0,.009,belly);
        for(let i=0;i<n;i++) {
          const u=(i+.5)*w/n-x;
          tie(f,u,-y,.159);
          if(!rib && h>.482)tie(f,u,-y,h-.155);
        }
      }
      break;
    }
    case "journalStrip":batten(g,w,d,h);break;
    case "pipeRun":pipe(g,w,h);break;
    case "smallPlaque":sign(g,w,d,h);break;
    case "castRib":rib(g,w,d,h);break;
    case "crossCap":head(g,w,d,h);break;
    case "indirectLight":
      g.face([-x,-y,.009],[-x,y,.009],[x,y,.009],[x,-y,.009],g.down,emitted);
      break;
    default:return false;
  }
  return true;
}
