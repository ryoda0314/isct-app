// Exposed joinery of the white core on the two study floors.
// Source dimensions in LibraryReturnPlan. The hardware positions refer
// to the longitudinal axis through the window counters, in metres.
import { objectFrame } from "./campus3dJoinery.js";
import { fixtureAxes, white, glint, nickel, shade, dark } from "./campus3dLibraryDesks.js";
import { paint, SATIN } from "./campus3dLibraryFinish.js";
import { learning as L } from "./campus3dLibraryGrid.js";

const pi=Math.PI;
const graphite=paint(0x343538), lock=paint(0x666869,SATIN);
const seam=paint(0x928f8b), milk=paint(0xeeede6), enamel=paint(0xf6f6f1);
const trim=paint(0xddddd6), fin=paint(0xdfe2df), gasket=paint(0xaaa79c);

function post(m,r,z,h,joint) {
  const c=[(r[0][0]+r[8][0])/2,(r[0][1]+r[8][1])/2];
  const R=Math.hypot(c[0]-r[0][0],c[1]-r[0][1]);
  const g=objectFrame(m,z,c,L.angle+.242+pi);
  const ring=[];
  if(joint)ring.push([-.029,R],[0,R-.0059,gasket],[.029,R,shade]);
  else ring.push([0,R]);
  for(let j=1;j<48;j++)ring.push([j*pi/24,R]);
  const point=([a,b],z)=>[b*Math.cos(a),b*Math.sin(a),z];
  for(let j=0;j<ring.length;j++) {
    const a=ring[j],b=ring[(j+1)%ring.length];
    const p=point(a,0),q=point(b,0);
    const x=q[1]-p[1],y=p[0]-q[0],length=Math.hypot(x,y);
    const n=[x/length,y/length,0];
    g.face(p,q,point(b,.004),point(a,.004),n,shade);
    g.face(point(a,.004),point(b,.004),point(b,h),point(a,h),n,b[2]||enamel);
  }
}

function key(g,x,z,side) {
  const disc=(h,r,t,body,plate)=>g.tube([x,-.002,h],[x,-t,h],r,body,plate,16);
  disc(z,.025,.012,lock,nickel);
  disc(z,.014,.014,nickel,glint);
  g.plane(x-.0017,x+.0017,-.0143,z-.009,z+.008,graphite);
  if(!side)return;
  const y=z-.089;
  disc(y,.024,.009,lock,nickel);
  disc(y,.012,.054,nickel,glint);
  g.tube([x,-.053,y],[x+side*.115,-.053,y],.0095,nickel,glint,10);
  g.tube([x+side*.112,-.053,y],[x+side*.112,-.035,y],.009,glint,nickel,8);
}

function louvres(g,x) {
  const w=.454,z=.057,h=2.305;
  g.box(x-w-.021,x+w+.021,-.02,.006,z-.016,h+.019,trim);
  for(const [lo,hi] of [[z,1.008],[1.036,1.145],[1.177,h]]) {
    // The dividers cast continuous shadows across the pale vanes.
    g.plane(x-w,x+w,-.0204,lo,hi,graphite);
    const count=Math.round((hi-lo)/.0193);
    for(let j=1;j<count;j++) {
      const k=lo+j*(hi-lo)/count;
      g.face([x-w,-.034,k],[x+w,-.034,k],[x+w,-.021,k+.005],
        [x-w,-.021,k+.005],[0,-.359,.933],fin);
      g.plane(x-w,x+w,-.034,k-.0027,k,milk);
    }
    g.box(x-.008,x+.008,-.036,-.018,lo,hi,trim);
  }
  for(const u of [x-w-.008,x+w+.008])g.box(u-.009,u+.009,-.038,-.018,z,h,white);
  for(const v of [z-.008,1.022,1.161,h+.008])g.box(x-w,x+w,-.037,-.019,v-.009,v+.009,white);
}

function equipment(g,w,d,h,second,center) {
  const l=center-w/2,r=center+w/2;
  const a=g.at(-center,-d/2);
  a.box(l,r,-.001,d,0,h,milk);
  const height=second?2.348:2.309;
  const joints=second?[32.066,33.069,33.787,34.511,35.529]:
    [30.68,31.427,32.096,32.848,33.52,34.542,35.536];
  a.box(l,r,-.003,.004,0,.034,trim);
  a.plane(joints[0],joints.at(-1),-.002,.011,height,seam);
  for(let i=0;i<joints.length-1;i++){
    const x=joints[i]+.0028,y=joints[i+1]-.0028;
    a.box(x,y,-.005,.001,.012,height-.005,white);
    const hinge=i%2===0?x+.011:y-.011;
    a.tube([hinge,-.007,.008],[hinge,-.007,.027],.009,glint,nickel,8);
    a.box(hinge-.012,hinge+.012,-.018,-.004,height-.051,height-.014,nickel);
  }
  if(second) {
    louvres(a,31.217);
    key(a,32.998,1.049,-1);
    key(a,34.64,.938,0);
  } else {
    key(a,31.509,1.026,1);
    key(a,32.927,1.024,1);
    key(a,34.616,.932,0);
  }
  const x=second?31.896:33.811;
  a.box(x-.034,x+.034,-.013,-.001,.226,.346,trim);
  a.plane(x-.027,x+.027,-.0135,.236,.336,enamel);
}

function track(g,w,d,h) {
  const a=-w*.5,b=w*.5;
  g.box(a,b,-d/2,d/2,0,h,milk);
  for(const f of [g,g.at(0,0,0,pi)]) {
    const y=-d/2;
    f.plane(-.027,.027,y-.001,0,h,dark);
    for(const s of [-1,1]) {
      const x=s*.024;
      f.box(x-.006,x+.006,y-.015,y+.002,0,h,glint);
    }
  }
}

export function readingReturn(m,it,r,z0,z1) {
  const h=z1-z0;
  if(it.style==="readingPost" && r.length===16) {
    post(m,r,z0,h,it.joint);
    return true;
  }
  if(r.length!==4 || !["readingSplay","readingRebate","readingCabinet","readingHatch"].includes(it.style))return false;
  const {g,w,d}=fixtureAxes(m,r,z0);
  if(it.style==="readingRebate")track(g,w,d,h);
  else if(it.style==="readingSplay")g.box(-w/2,w/2,-d/2,d/2,0,h,milk);
  else if(it.style==="readingHatch") {
    g.tube([0,0,h],[0,0,.008],w/2,shade,gasket,36);
    g.tube([0,0,.008],[0,0,.006],w/2-.004,white,enamel,36);
    g.tube([.183,0,.006],[.183,0,.001],.011,nickel,lock,8);
  } else equipment(g,w,d,h,it.grille,L.center(it)[0]);
  return true;
}
