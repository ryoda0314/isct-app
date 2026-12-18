// The mobile chairs in the group study area are small enough to tuck
// underneath the worktops. The opening between the cushion and the lower
// tray and the four castors are legible even from the aisles.
import { objectFrame } from "./campus3dJoinery.js";
import { paint, LINO, PLY, PAPER } from "./campus3dLibraryFinish.js";
import { pentagon } from "./campus3dLibraryPlan.js";
import { learning } from "./campus3dLibraryGrid.js";
import { maple, varnish, layer, dark, glint, rim, shell, white, shade } from "./campus3dLibraryDesks.js";

const mould=paint(0xf5f5f0), inside=paint(0xe0e0da);
const edge=paint(0xe8e7dc), joint=paint(0xe3dac4), biscuit=paint(0xd4b162,PLY);
const shoe=paint(0x999a92), jet=paint(0x292b2c), tyre=paint(0x383530);
const chocolate=paint(0x392d25,LINO), pad=paint(0x231c19,LINO);
const ink=paint(0x595445), paper=paint(0xf9f8f1,PAPER);

function plate(g,x0,x1,y0,y1,z,C) {
  g.face([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],g.up,C);
}

// The printed card is drawn as ink, rules and small blocks. A blank border
// keeps the type from bleeding into the lacquer at grazing angles.
function notice(g) {
  plate(g,-.094,.094,-.061,.061,.0008,edge);
  plate(g,-.089,.089,-.057,.057,.0014,paper);
  plate(g,-.078,-.058,-.041,.044,.0018,ink);
  for(let j=0;j<6;j++) {
    const y=-.041+.0143*j;
    plate(g,-.049,j===3?.026:.048,y,y+.005,.0019,ink);
  }
  for(let k=0;k<2;k++) {
    plate(g,.054,.078,-.042+.054*k,-.016+.054*k,.0018,ink);
    plate(g,.059,.071,-.037+.054*k,-.022+.054*k,.002,paper);
  }
}

export function pentagonalTable(m,it,z) {
  const center=learning.xy(...learning.center(it));
  const g=objectFrame(m,z,center,learning.angle+it.angle);
  const h=it.z1-it.z0;
  const shape=pentagon.map(([x,y])=>g.xy(x,y));
  m.polygon([shape],z+h,g.up,varnish);
  m.polygon([shape],z+h-.025,g.down,biscuit);
  for(let k=0;k<5;k++) {
    const [x,y]=pentagon[k],[u,v]=pentagon[(k+1)%5];
    const len=Math.hypot(u-x,v-y);
    const N=[(v-y)/len,(x-u)/len,0];
    const band=(a,b,C)=>g.face([x,y,a],[u,v,a],[u,v,b],[x,y,b],N,C);
    band(h-.025,h-.021,layer);
    band(h-.021,h-.003,biscuit);
    band(h-.003,h,maple);
    const a=x*.907,b=y*.907;
    g.turn(a,b,[[.002,.021],[.011,.021,shoe],[.016,.015,shoe],
      [.049,.0135,glint],[.051,.0205,joint],[h-.048,.0205,mould],
      [h-.044,.031,shell],[h-.0247,.031,white]],8);
  }
  notice(g.at(0,0,h,it.desk%3===0?-.14:.069));
}

function wheel(g) {
  // The fork floats above a pair of small dark tyres. The upper tube
  // terminates inside the white cross, leaving the floor under it open.
  g.box(.174,.224,-.017,.017,.034,.071,jet);
  g.tube([.207,-.026,.026],[.207,.026,.026],.025,tyre,tyre,8);
  g.tube([.207,-.024,.026],[.207,-.026,.026],.023,tyre,tyre,8);
}

function wrap(g,profile,angle,steps) {
  // Develop a patch on the moulding. A varying arc width cuts the
  // handholes into the bowl and continues into the narrowed back.
  let last;
  for(let j=0;j<profile.length;j++) {
    const [z,r,width,offset,rise]=profile[j];
    const points=[];
    for(let i=0;i<=steps;i++) {
      const t=(2*i/steps-1),a=t*width+angle;
      const x=Math.sin(a),y=-Math.cos(a);
      const at=q=>[q*x,offset+q*y,z+rise*t*t];
      points.push([at(r),at(r-.009),x,y]);
    }
    for(let i=1;i<points.length;i++) {
      const [a,b,x,y]=points[i-1],[d,e,u,v]=points[i];
      if(last) {
        const [A,B]=last[i-1],[D,E]=last[i];
        const tx=d[0]-a[0],ty=d[1]-a[1],tz=d[2]-a[2];
        const sx=a[0]-A[0],sy=a[1]-A[1],sz=a[2]-A[2];
        const n=[ty*sz-tz*sy,tz*sx-tx*sz,tx*sy-ty*sx];
        const l=Math.hypot(...n)||1;
        g.face(A,D,d,a,n.map(q=>q/l),mould);
        g.face(E,B,b,e,n.map(q=>-q/l),inside);
        if(i===1)g.face(A,a,b,B,[y,-x,0],edge);
        if(i===steps)g.face(D,E,e,d,[-v,u,0],edge);
      } else g.face(a,b,e,d,g.down,inside);
      if(j===profile.length-1)g.face(a,d,e,b,g.up,white);
    }
    last=points;
  }
}

export function caster(g) {
  const foot=g.at(0,0,0,.189);
  foot.turn(0,0,[[.065,.042],[.104,.043,mould],[.139,.034,edge],[.151,.079,shell]],9,edge);
  for(let k=0;k<4;k++) {
    const arm=foot.at(0,0,0,k*Math.PI/2);
    arm.box(.021,.228,-.018,.018,.064,.099,mould);
    wheel(arm);
  }
  g.turn(0,0,[[.129,.053],[.138,.101,inside],[.151,.143,mould],[.169,.154,mould],
    [.175,.153,mould],[.175,.144,edge],[.163,.135,inside],[.153,.105,inside]],16,inside);
  wrap(g,[
    [.157,.143,1.49,0,.012],[.184,.164,1.13,0,-.004],
    [.217,.181,.927,0,0],[.291,.199,.825,0,0],
    [.344,.2,.936,0,.006],[.37,.2,1.175,0,.011],[.397,.2,1.476,0,.011],
    [.418,.2,1.012,0,.012],[.443,.201,.846,0,.01],
    [.52,.2,.788,-.006,.006],[.653,.216,.715,-.007,-.009],
    [.688,.227,.737,-.004,-.012],[.711,.226,.774,-.002,-.014],
  ],0,11);
  wrap(g,[
    [.157,.143,1.47,0,.011],[.186,.162,.806,0,0],
    [.24,.185,.635,0,0],[.311,.197,.555,0,0],
    [.352,.197,.722,0,.007],[.377,.193,1.028,0,.011],[.396,.19,1.55,0,.007],
  ],Math.PI,8);
  g.turn(0,0,[[.373,.149],[.381,.186,edge],[.396,.198,mould],
    [.409,.197,mould],[.41,.179,white],[.42,.179,pad],
    [.432,.165,chocolate],[.436,.129,pad]],16,pad);
}

export function benchPad(g,w,d,h) {
  const x=w*.5,y=d*.5;
  g.box(-x+.017,x-.017,-y+.014,y-.065,.006,.059,dark);
  g.box(-x+.014,x-.014,-y+.012,y-.054,.059,h-.059,layer);
  g.box(-x+.008,x-.008,-y+.008,y-.018,h-.085,h-.06,rim);
  g.box(-x,x,-y,y,h-.057,h-.006,inside);
  g.box(-x,x,-y+.001,y-.001,h-.006,h,white);
}

export function benchRail(g,w,d,h,wing) {
  const x=w*.5,y=d*.5;
  g.box(-x+.021,x-.021,-y+.014,y-.014,.009,.075,shade);
  g.box(-x+.005,x-.005,-y+.005,y-.005,.073,h-.027,maple);
  g.box(-x,x,-y,y,h-.027,h-.005,biscuit);
  g.box(-x,x,-y,y,h-.005,h,varnish);
  const a=wing?-x+.85:-x+.64;
  g.box(a-.042,a+.042,-.038,.038,h,h+.033,white);
  for(const sign of [-1,1]) {
    plate(g,a+.007*sign-.002,a+.007*sign+.002,-.009,.009,h+.034,ink);
  }
}
