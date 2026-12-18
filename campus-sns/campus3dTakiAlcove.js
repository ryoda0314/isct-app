// B1. The base, shelf backs and two upholstered runs meet on one mitre.
// See 1081, 0.08 and 1.86 seconds, and 1462, 229.49–239.34 seconds.
import { paint, ALLOY, FELT, BOARD, plazaSpace } from "./campus3dTakiSpace.js";
import { banks } from "./campus3dTakiAlcovePlan.js";
import { issue, stand } from "./campus3dTakiBooks.js";
import { runTube } from "./campus3dTakiJoinery.js";

const ply=paint(0xd9bc8c,BOARD),veneer=paint(0xe3c893,BOARD),edge=paint(0xc5a170);
const felt=paint(0xb6b5ba,FELT),stitch=paint(0x8b8b91,FELT),cream=paint(0xf0eeea,FELT);
const dark=paint(0x3b352d),navy=paint(0x25324b,FELT),sea=paint(0xa4c2b6,FELT),yellow=paint(0xd7bd6e,FELT);
const spines=[0x484d62,0x9b6c6e,0xc7b661,0xe1d2c3,0x5f838e,0xe1d8ca,0xc8afa3,0x7ca48d,
  0xe4dfdc,0x817e81,0x2a363e,0x36446b,0xac9981,0xf5e9ce,0xccc9bf].map(h=>paint(h));

function slab(g,b,d0,d1,z0,z1,col){
  const corners=b.plank(d0,d1),r=z=>corners.map(([s,d])=>[s,-d,z]);
  const p=r(z0),q=r(z1);
  g.face(...q,[0,0,1],col);
  g.face(...p,[0,0,-1],col);
  for(let i=0;i<4;i++){
    const j=(i+1)%4,dx=p[j][0]-p[i][0],dy=p[j][1]-p[i][1],n=Math.hypot(dx,dy);
    g.face(p[i],p[j],q[j],q[i],[dy/n,-dx/n,0],col);
  }
}

// Small variations in depth and lean. Omit the hidden sides of adjoining
// volumes but keep the visible spines, titles and top page edges separate.
function titles(g,w,id){
  const lean=(id%4)*.014,sign=id%2?1:-1;
  const stop=w-.013-lean;
  let x=.012+lean;
  for(let j=0;x<stop-.011;j++){
    const n=(j*29+id*11+(j*j)%5),d=.012+(n%6)*.0042,r=Math.min(x+d,stop);
    const h=.175+(n%11)*.009,y=.061+(n%5)*.008;
    const dx=sign*lean*h/.25,c=spines[n%spines.length];
    const L=[x,y,0],R=[r-.001,y,0],A=[x+dx,y,h],B=[r-.001+dx,y,h];
    g.face(L,R,B,A,[0,-1,0],c);
    const a=[A[0],.276,h],b=[B[0],.276,h];
    g.face(A,B,b,a,[0,0,1],spines[3]);
    if(!j || j%4===0)g.face(L,[x,.276,0],a,A,[-1,0,dx/h],c);
    if(r>stop-.012)g.face(R,[r-.001,.276,0],b,B,[1,0,-dx/h],c);
    const band=(t,v)=>[x+dx*t+v*(r-x),y-.001,t*h];
    const k=j%4===0?.23:.7;
    g.face(band(k,.12),band(k,.88),band(k+.12,.88),band(k+.12,.12),[0,-1,0],n%4?spines[13]:dark);
    x=r;
  }
}

function bookcase(M,g,b,side){
  slab(g,b,-.283,.558,.002,.049,edge);
  slab(g,b,-.027,.584,.045,.331,ply);
  slab(g,b,-.027,.623,.309,.337,veneer);
  slab(g,b,-.029,.002,.058,1.039,ply);
  slab(g,b,-.326,-.021,.046,.059,edge);
  for(const h of [.057,.381,.704]){
    slab(g,b,-.331,-.024,h,h+.022,veneer);
  }
  slab(g,b,-.333,.008,1.03,1.052,veneer);
  const a=b.left(-.331),c=b.right(-.331),n=side?7:8,span=(c-a)/n;
  const end=side?c:a;
  // Leave a small overhang at both free ends. Open on all three levels.
  g.box(end-.005,end+.008,.029,.33,.074,1.032,ply);
  for(let i=0;i<n;i++){
    const x=a+i*span;
    if(i)g.box(x-.009,x+.009,.028,.329,.071,1.036,ply);
    for(let j=0;j<3;j++){
      const k=i+side*7+11*j;
      if(!j && (k%4===0 || k%7===0))continue;
      const l=x+.008+(k%3)*.024;
      const w=Math.min(x+span-.011-l,span*(.67+.17*(k%3)));
      const jx=side && i===0?.124:0;
      const jn=!side && i===n-1?.114:0;
      titles(g.at(l+w-jn,.315,[.079,.403,.726][j],Math.PI),w-jn-jx,k);
    }
  }
  for(let i=0;i<(side?11:10);i++){
    const s=side?.281+i*.238:.847+i*.218;
    const p=g.at(s,.178,1.052,Math.PI+.011*(i%3-1));
    issue(M,p,[4,0,3,1,7,2,0,4,1,3,5][i],.204,.279,side&&i===2?.052:i%3===0?.029:.009);
  }
}

function benchCushion(g,b,j){
  const span=b.splits[j],end=b.splits[j+1],L=b.splits.length-2;
  // Inset each pad by 3 mm on either side of a split. The last pad
  // follows the diagonal seam, including the bevel at the top.
  let down;
  for(const [z,delta] of [[.337,.012],[.348,.003],[.389,0],[.411,.002],[.426,.013],[.429,.027]]){
    const dx=.003+delta,start=d=>(j===0?b.left(d):span)+dx,stop=d=>(j===L?b.right(d):end)-dx;
    const a=.008+delta,c=.59-delta;
    const p=[[stop(a),-a,z],[start(a),-a,z],[start(c),-c,z],[stop(c),-c,z]];
    if(down)for(let i=0;i<p.length;i++){
      const k=(i+1)%4,u=p[k][0]-p[i][0],v=p[k][1]-p[i][1];
      const l=Math.hypot(u,v);
      const theta=Math.atan2(Math.sign(z-.368)*Math.hypot(p[i][0]-down[i][0],p[i][1]-down[i][1]),z-down[i][2]);
      const c=Math.cos(theta);
      g.face(down[i],down[k],p[k],p[i],[c*v/l,-c*u/l,Math.sin(theta)],felt);
    }
    if(z===.429)g.face(...p,[0,0,1],felt);
    if(z===.389)g.tube(p[2],p[3],.0017,stitch,null,4);
    down=p;
  }
}

// The loose cushions have pinched corners, a piped border and two
// differently coloured sides. Squash toward the bottom on the upright pair.
function pillow(g,tilt,pattern){
  const ct=Math.cos(tilt),st=Math.sin(tilt);
  const turn=([x,y,z])=>[x,y*ct-z*st,y*st+z*ct];
  const n=8;
  for(const side of [-1,1]){
    let prev;
    for(let j=0;j<=n;j++){
      const v=j*2/n-1,pts=[];
      for(let i=0;i<=n;i++){
        const u=i*2/n-1,t=(1-u*u)*(1-v*v);
        const z=.002+Math.sqrt(Math.max(0,t))*(.074+.006*Math.cos(9*u-5*v));
        const p=turn([u*(.191+.017*v*v),v*(.18+.017*u*u),side*z]);
        const normal=turn([.608*u,.6*v,side*(.21+1.56*t)]);
        const length=Math.hypot(...normal);
        const c=side<0||!pattern?cream:(u+.4)**2+(v+.46)**2<.203?sea:
          Math.abs(v-.23+.483*u)<.206 && u<.12?navy:
            (u-.42)**2+(v-.25)**2<.118?yellow:(u+.31)**2+(v-.729)**2<.223?sea:cream;
        pts.push([g.pt(p),g.world(normal.map(r=>r/length)),c]);
        if(i && j){
          for(const [p,N,col] of [prev[i-1],prev[i],pts[i],prev[i-1],pts[i],pts[i-1]])g.m.vert(...p,N,col);
        }
      }
      prev=pts;
    }
  }
}

const brass=paint(0x987338,ALLOY),pale=paint(0xd4d3cf),wire=paint(0xa68d55,ALLOY);
const seas=paint(0x719aba,ALLOY),poles=paint(0xbab9b5),coast=paint(0x8f908c);
const islands=[
  [[-18,15],[-7,35],[13,37],[33,26],[42,14],[51,8],[39,-9],[31,-32],[19,-34],[11,-13],[8,3]],
  [[-8,41],[2,49],[19,55],[23,70],[55,65],[76,74],[121,69],[155,66],[166,56],[140,50],[119,22],[102,2],[90,23],[80,8],[68,23],[52,21],[42,35],[30,41],[24,36],[13,44]],
  [[112,-21],[119,-16],[138,-12],[145,-17],[151,-26],[138,-39],[126,-32],[115,-35]],
  [[130,30],[135,36],[143,45],[143,38],[139,35]],
  [[-163,59],[-156,69],[-102,72],[-60,57],[-78,33],[-95,21],[-87,13],[-103,18],[-123,47]],
  [[-78,6],[-64,12],[-47,-1],[-35,-8],[-56,-33],[-68,-54],[-77,-19]],
  [[-55,59],[-53,76],[-21,80],[-34,66]]
];
function globe(g,r,small){
  const foot=small?dark:brass,sea=small?seas:pale,land=small?pale:poles,ink=small?cream:coast;
  const pole=small?.068:.119,h=r+pole;
  const b=.503*r;
  g.turn(0,0,[[0,b],[.011,b,foot],[.016,b*.87,foot],[.023,.153*r,foot],
    [pole-.012,.075*r,foot],[pole+.004,.191*r,foot]],12,foot);
  const tilt=.353,ct=Math.cos(tilt),st=Math.sin(tilt),rad=Math.PI/180;
  const pt=(a,b,L=r)=>{
    const x=L*Math.cos(b)*Math.sin(a),z=L*Math.sin(b);
    return [x*ct+z*st,-L*Math.cos(a)*Math.cos(b),h-x*st+z*ct];
  };
  const surf=([a,b],d)=>pt(rad*(a-97),rad*b,r+d);
  const N=small?16:24,step=2*Math.PI/N;
  const polar=(i,j)=>{
    const p=pt(step*i,step*j-Math.PI/2);
    return [g.pt(p),g.world([p[0]/r,p[1]/r,(p[2]-h)/r])];
  };
  for(let j=0;j<N/2;j++)for(let i=0;i<N;i++){
    const a=polar(i,j),b=polar(i+1,j),c=polar(i+1,j+1),d=polar(i,j+1);
    for(const [p,n] of [a,b,c,a,c,d])g.m.vert(...p,n,sea);
  }
  // Short lat/lon edges follow the curvature. No image is wrapped.
  for(const shape of islands){
    const verts=[];
    for(let i=0;i<shape.length;i++){
      const [a,b]=shape[i],[x,y]=shape[(i+1)%shape.length];
      const n=Math.ceil(Math.hypot(x-a,y-b)/9);
      for(let j=0;j<n;j++)verts.push([a+(x-a)*j/n,b+(y-b)*j/n]);
    }
    const center=shape.reduce(([u,v],[x,y])=>[u+x/shape.length,v+y/shape.length],[0,0]);
    let prev;
    for(let j=0;j<=5;j++){
      const cur=verts.map(([x,y])=>surf([x+(center[0]-x)*j/5,y+(center[1]-y)*j/5],.0013));
      if(prev)for(let k=0;k<cur.length;k++){
        const i=(k+1)%cur.length,p=cur[k];
        g.face(prev[k],prev[i],cur[i],p,[p[0]/r,p[1]/r,(p[2]-h)/r],land);
      }
      if(j===0 && !small)runTube(g,[...cur,cur[0]],.0007,ink,3);
      prev=cur;
    }
  }
  const n=small?14:24;
  const curve=f=>Array.from({length:n+1},(_,i)=>f(i/n));
  const band=curve(t=>pt(Math.PI/2,(t-.5)*Math.PI,r*1.074));
  runTube(g,band,small?.0035:.006,small?coast:brass,5);
  g.tube(band[0],band[n],small?.004:.006,foot,foot,6);
  if(!small)runTube(g,curve(t=>pt(t*2*Math.PI,0,r+.002)),.0017,wire,4);
}
function looseBlocks(p){
  const colors=[0xd7b456,0xbb5332,0x679b9f,0x2b4e79,0x868765].map(h=>paint(h));
  for(let i=0;i<5;i++){
    const x=.037*(i%3),y=i<3?0:.049;
    for(let j=0;j<=i%4;j++){
      p.box(x,x+.036,y,y+.045,.021*j,.021*(j+1),colors[(i*2+j)%5]);
    }
  }
  p.box(-.079,-.022,.012,.05,.02,.036,colors[2]);
  p.box(-.056,-.022,.012,.05,.033,.063,colors[0]);
  for(const x of [-.07,-.032])p.tube([x,.002,.012],[x,.058,.012],.012,dark,colors[0],8);
}
function tableLabel(p){
  const ring=(r,c,d)=>p.tube([0,d+.005,0],[0,d,0],r,c,c,20);
  ring(.073,dark,0);
  ring(.064,cream,-.001);
  p.plane(-.035,.002,-.002,-.023,-.009,dark);
  p.plane(.012,.034,-.002,-.027,.014,dark);
  p.plane(.009,.036,-.002,.011,.018,dark);
  p.tube([-.049,-.009,.05],[.05,-.009,-.05],.005,dark,dark,5);
}
export function alcove(M,it,z){
  const side=it.variant,b=banks[side],g=plazaSpace(M.m,z,[b.a,b.b],b.angle);
  if(it.style==="readingPad"){
    benchCushion(g,b,it.part);
    return;
  }
  bookcase(M,g,b,side);
  for(const x of side?[.814,2.387]:[.88,2.542])tableLabel(g.at(x,-.003,.948));
  if(!side){
pillow(g.at(.959,-.301,.486,-.194),.02,true);
pillow(g.at(2.041,-.133,.579,-.094),1.046,false);
pillow(g.at(2.602,-.147,.599,.169),1.332,true);
    globe(g.at(.161,.173,1.052,2.193),.155,false);
    globe(g.at(.596,.229,1.052,2.599),.066,true);
    stand(M,g.at(.53,.067,1.052,.024),"abroad",.191,.268);
    looseBlocks(g.at(3.026,.196,1.052,-.35));
  }else{
    for(const [i,x] of [1.465,1.694,1.923,2.209,2.475].entries()){
      stand(M,g.at(x,.234,1.052,i%2?-.052:.042),["voyage","listing","study","abroad","tokyo"][i],.164,i===2?.18:.146);
    }
  }
}
