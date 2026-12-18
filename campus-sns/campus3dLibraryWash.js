// IMG_1077 273.10 and 296.05 s: a wall-hung solid-surface basin
// with an offset waste, arched chrome tap, mirror and handwashing notice.
// The mirrors face the bookcases, not the closed room behind the wall.
import { paint, SATIN, SCREEN } from "./campus3dLibraryFinish.js";
import { glint, nickel, white, dark } from "./campus3dLibraryDesks.js";
import { pane, wallDepth, westBasin } from "./campus3dLibraryWashPlan.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";
const snow=paint(0xfefdf8), sink=paint(0xe9e9e4),top=paint(0xf7f6ed);
const shade=paint(0xd6d6ce), silver=paint(0xeef1ea,SCREEN);
const tape=paint(0xf8f6ee),chrome=paint(0xe0e2e0,SATIN),amber=paint(0xbd714b);

// Rounded corners and a short bevel allow the strip lighting to turn
// from the counter into the bowl. There is no solid top over the waste.
function bowl(g,x,y,h){
  const outside=(p,q,r,s)=>g.box(p,q,r,s,h-.06,h,top);
  outside(-x,-.274,-y,y);
  outside(.274,x,-y,y);
  outside(-.274,.274,-y,-.182);
  outside(-.274,.274,.112,y);
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  function ring(w,d,r,z){
    const p=[];
    for(const [a,b] of corners)for(let j=0;j<=5;j++){
      const angle=Math.atan2(b,a)+(j/5-.5)*Math.PI*.5;
      p.push([a*(w-r)+r*Math.cos(angle),-.035+b*(d-r)+r*Math.sin(angle),h-z]);
    }
    return p;
  }
  const sections=[
    [.274,.147,.00001,0,top],[.263,.136,.029,0,top],
    [.258,.131,.029,.004,snow],[.251,.124,.035,.099,sink],
    [.233,.104,.049,.124,shade],
  ];
  let prev=null;
  for(const [w,d,r,z,col] of sections){
    const pts=ring(w,d,r,z);
    if(prev)for(let j=0;j<pts.length;j++){
      const i=(j+1)%pts.length;
      const a=prev[j],b=prev[i],c=pts[i],e=pts[j];
      const dx=b[0]-a[0],dy=b[1]-a[1],height=b[2]-c[2];
      const n=[-dy*height,dx*height,dx*(c[1]-b[1])-dy*(c[0]-b[0])];
      const k=Math.hypot(...n)||1;
      g.face(a,b,c,e,n.map(v=>v/k),col);
    }
    prev=pts;
  }
  for(let j=0;j<prev.length;j++){
    const a=prev[j],b=prev[(j+1)%prev.length],mid=[.005,-.035,h-.129];
    const v=[(a[0]+b[0])*.5,(a[1]+b[1])*.5,h-.124];
    g.face(a,v,b,mid,[0,0,1],sink);
  }
  g.box(-.253,.253,-.151,.083,h-.145,h-.136,snow);
  for(const q of [-1,1]){
    g.box(q*.254-.007,q*.254+.007,-.156,.087,h-.14,h-.058,sink);
    const y=q*.128-.035;
    g.box(-.256,.256,y-.007,y+.007,h-.14,h-.058,sink);
  }
  g.turn(.026,-.019,[[h-.131,.023],[h-.121,.023,glint],[h-.119,.019,chrome]],14,nickel);
  g.tube([.026,-.019,h-.117],[.026,-.019,h-.115],.014,steel,steel,10);
}
const steel=paint(0x676865);
function tap(g,h){
  const y=.161;
  g.turn(0,y,[[h,.025],[h+.007,.025,nickel],[h+.009,.021,chrome],
    [h+.061,.02,chrome],[h+.065,.018,nickel]],15);
  let a=[0,y,h+.063];
  for(let j=1;j<=12;j++){
    const t=j*Math.PI/12.6,b=[0,y-.061+.061*Math.cos(t),h+.063+.064*Math.sin(t)];
    g.tube(a,b,.0177,chrome,chrome,10);
    a=b;
  }
  g.tube(a,[0,.04,h+.051],.017,glint,steel,10);
  g.tube([0,.04,h+.054],[0,.04,h+.049],.011,dark,dark,10);
  g.box(-.101,-.009,.139,.171,h+.05,h+.059,chrome);
  g.tube([-.024,y,h+.005],[-.024,y,h+.051],.013,glint,glint,9);
}
function soap(g,x,y,h,label=amber){
  g.turn(x,y,[[h,.034],[h+.005,.038,top],[h+.083,.038,white],
    [h+.108,.019,sink],[h+.125,.02,white],[h+.135,.009,shade],[h+.152,.007,white]],10);
  g.box(x-.01,x+.011,y-.041,y+.011,h+.146,h+.156,snow);
  g.plane(x-.013,x+.013,y-.039,h+.021,h+.081,label);
}
export function washBasin(M,g,it,w,d,h){
  const x=w/2,y=d/2,u=it.mirror,a=g.at(u,0);
  // The two ledges differ in length; both put the basin at the left.
  const l=-x-u,r=x-u;
  a.box(l,-.351,-y,y,h-.06,h,top);
  a.box(.351,r,-y,y,h-.06,h,top);
  bowl(a,.351,y,h);
  a.box(l,r,y-.021,y,h,h+.055,snow);
  tap(a,h);
  if(w>2)soap(a,-.135,.131,h);
  const edge=y+pane.b-wallDepth;
  const {z,w:mw,h:mh}=pane;
  a.box(-mw/2-.004,mw/2+.004,edge+.001,edge+.012,z-.004,z+mh+.003,nickel);
  a.plane(-mw/2,mw/2,edge,z,z+mh,silver);
  for(const t of [-1,1]){
    const lo=t*mw/2;
    a.box(lo-.005,lo+.005,edge-.003,edge+.003,z+.016,z+.032,chrome);
    a.box(lo-.005,lo+.005,edge-.003,edge+.003,z+mh-.03,z+mh-.016,chrome);
  }
  const poster=a.at(w>2?.604:.469,edge+.013,1.265);
  poster.box(-.116,.116,0,.002,-.006,.312,white);
  cardFace(M,poster,"washing",-.109,.109,-.001,0,.306);
  for(const b of [-.101,.101])for(const k of [.004,.302])poster.box(b-.017,b+.017,-.002,.002,k-.006,k+.005,tape);
  // The white conduit is clipped at both ends. A slender post takes
  // the unsupported end of the longer counter at the exit.
  for(const c of [l+.11,r-.117])a.box(c-.016,c+.016,-y+.048,y,.619,h-.053,white);
  a.box(-.103,.085,.023,.181,.243,h-.122,white);
  a.tube([.023,-.014,.538],[.023,-.014,.662],.027,sink,null,10);
  a.tube([.023,-.015,.541],[.023,.048,.541],.027,shade);
  a.box(.043,.108,y-.088,y,.275,.41,glint);
  a.tube([.068,y-.035,.19],[r-.187,y-.035,.19],.008,white);
  a.tube([.068,y-.035,.19],[.068,y-.035,.27],.008,white);
  a.box(r-.21,r-.157,y-.047,y,.147,.259,white);
  a.box(r-.2,r-.169,y-.049,y-.046,.169,.227,glint);
  if(w>2)a.tube([r-.039,-y+.038,0],[r-.039,-y+.038,h-.044],.012,white);
}

// IMG_1077 438.65–442.15. One deep white apron across the whole niche.
// The polished tap is on the left, a yellow-labelled pump on its right.
// Behind the basin there is a portrait mirror, then the blue hand card.
const yellow=paint(0xe2b330),blue=paint(0x345291);
export function journalBasin(M,g,w,d,h,center){
  const {t,b,z,w:mw,h:mh}=westBasin;
  const x=w/2,y=d/2,c=t-center[1],edge=b+center[0],a=g.at(c,0);
  const left=-x-c,right=x-c;
  a.box(left,-.343,-y,y,h-.063,h,top);
  a.box(.343,right,-y,y,h-.063,h,top);
  bowl(a,.343,y,h);
  a.box(left,right,-y,-y+.04,h-.152,h-.059,snow);
  a.box(left,right,-y+.04,y,h-.153,h-.147,sink);
  a.box(left,right,-y+.057,y-.01,h-.146,h-.143,shade);
  a.box(-.168,.168,y-.188,y,.174,h-.147,shade);
  tap(a.at(0,.014),h);
  soap(a,.204,.17,h,yellow);
  a.plane(.181,.198,.13,h+.048,h+.071,blue);
  a.box(left,right,y-.005,y+.004,h,h+.011,sink);
  a.box(-mw/2-.003,mw/2+.003,edge+.001,edge+.014,z-.003,z+mh+.003,chrome);
  a.plane(-mw/2,mw/2,edge,z,z+mh,silver);
  for(const u of [-mw/2,mw/2])for(const v of [z+.011,z+mh-.034])
    a.box(u-.005,u+.005,edge-.004,edge+.002,v,v+.019,nickel);
  const card=a.at(.506,edge+.016,1.323);
  card.box(-.144,.144,0,.004,-.006,.397,tape);
  cardFace(M,card,"washing",-.138,.138,-.001,0,.389);
  for(const u of [-.147,.147])for(const v of [-.006,.39])
    card.at(u,-.002,v).box(-.016,.016,0,.001,-.007,.007,tape);
}
