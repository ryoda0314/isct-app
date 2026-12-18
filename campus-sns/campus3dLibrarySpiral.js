// 北側の渡りとらせん階段。上から見て反時計回りに上がる。
// ラチスは厚みのある縦桟と、外からも中からも透ける網に分ける。
import { objectFrame } from "./campus3dJoinery.js";
import { northAisle as A } from "./campus3dLibraryGrid.js";
import { outsideStair, cageLimits } from "./campus3dLibrarySpiralPlan.js";

const {x,y,ground,deck,cap,radial,rim,plates,left,right,top,bottom,posts,turn,n,step}=outsideStair;
const fabric=[.51,.533,.538,58/255];
const between=([x,y],[u,v],s)=>[x+s*(u-x),y+s*(v-y)];

function slab(g,ring,z,d,c){
  const path=[ring.map(q=>g.xy(...q))];
  g.m.polygon(path,z,g.up,c.paver);
  g.m.polygon(path,z-d,g.down,c.soot);
  let signed=0;
  const last=ring.length;
  for(const [i,[a,b]] of ring.entries()){
    const [u,v]=ring[(i+1)%last];
    signed+=a*v-b*u;
  }
  for(const [i,p] of ring.entries()){
    const q=ring[(i+1)%last],dx=q[0]-p[0],dy=q[1]-p[1];
    const scale=Math.sign(signed)/Math.hypot(dx,dy);
    const normal=[dy*scale,-dx*scale,0];
    const side=(h,k,col)=>g.face([...p,h],[...q,h],[...q,k],[...p,k],normal,col);
    side(z-d,z-.012,c.iron);side(z-.012,z,c.edge);
  }
}

function stair(g,c){
  g.turn(x,y,[[ground-.06,.194],[ground+.074,.194,c.iron],
    [ground+.098,.149,c.edge],[cap-.041,.148,c.gray],
    [cap-.034,.163,c.iron],[cap-.008,.163,c.edge],[cap,.135,c.ribbon]],28,c.gray);
  const rail=(t,r,k)=>[...radial(t,r),ground+.5*step+t*step+k];
  for(const [j,{ring,top:z}] of plates.entries()){
    slab(g,ring,z,.05,c);
    const r=g.at(x,y,z,Math.PI+j*turn);
    r.box(.145,1.406,.019,.048,-.169,-.049,c.iron);
    r.box(.152,1.392,.016,.052,-.174,-.167,c.soot);
    r.box(.459,1.378,.022,.059,.0007,.003,c.ink);
    r.box(.459,1.378,.067,.073,.0007,.003,c.ribbon);
    r.box(.459,1.378,.082,.088,.0007,.003,c.ribbon);
    r.box(1.356,1.479,-.024,.024,-.086,-.022,c.gray);
    r.box(.145,.209,.014,.063,-.172,-.019,c.gray);
    for(let i=0;i<3;i++) {
      const t=j+i/3;
      for(const [u,h,w,k] of [[.489,.872,.021,c.edge],[1.371,.898,.02,c.edge],
          [1.424,-.121,.017,c.iron]]){
        g.tube(rail(t,u,h),rail(t+1/3,u,h),w,k,null,8);
      }
    }
    for(const u of [.491,1.373]){
      if(u<.82 && j%2===1)continue;
      const zt=u<.82?.872:.898;
      g.tube([...radial(j,u),z-.028],rail(j,u,zt),.012,c.gray,c.edge,7);
      if(u>.9)g.tube(rail(j,u,.795),rail(j,1.457,.795),.011,c.edge,null,6);
    }
  }
  for(const u of [.489,1.371]){
    g.tube(rail(n,u,.88),[...radial(n,u),deck-.036],.015,c.gray,c.edge,7);
    g.tube(rail(0,u,.88),[...radial(0,u),ground+.017],.015,c.gray,c.edge,7);
  }
}

function screen(g,haze,c){
  for(const j of posts) {
    const [z,h]=cageLimits(j),[a,b]=cageLimits((j+n-1)%n);
    const p=radial(j);
    const lo=Math.min(a,z),hi=Math.max(b,h);
    const u=g.at(...p,0,j*turn);
    u.box(-.019,.019,-.011,.011,lo-.004,hi,c.gray);
    u.box(-.019,-.013,-.014,.014,lo-.004,hi,c.edge);
    u.box(-.043,.039,-.041,.041,lo-.023,lo+.016,c.iron);
    if(lo<ground+.1)u.box(-.036,.032,-.037,.037,ground-.018,lo+.002,c.iron);
    for(let t=3*j;t<3*j+3;t++){
      const a=rim[t],b=rim[t+1];
      const norm=g.world([-Math.cos((t+.5)*turn/3),-Math.sin((t+.5)*turn/3),0]);
      haze.quad([[...a,z],[...b,z],[...b,h],[...a,h]].map(g.pt),norm,fabric);
      g.tube([...a,h],[...b,h],.014,c.edge,null,6);
      g.tube([...a,z],[...b,z],.015,c.gray,null,6);
    }
  }
}

function guard(g,p,q,z,c,count){
  for(let i=0;i<=count;i++){
    const [x,y]=between(p,q,i/count);
    g.box(x-.014,x+.014,y-.016,y+.016,z-.117,z+1.053,c.gray);
    g.box(x-.029,x+.029,y-.032,y+.032,z+.016,z+.027,c.iron);
  }
  for(const h of [.257,.514,.771,1.057]) {
    const w=h>1?.02:.0057;
    g.tube([...p,z+h],[...q,z+h],w,h>1?c.edge:c.gray,c.edge,7);
  }
  g.line(...p,...q,z,z+.066,.022,c.gray);
  g.line(...p,...q,z-.192,z-.033,.044,c.iron);
  g.line(...p,...q,z-.199,z-.186,.057,c.ribbon);
}

function landings(g,c) {
  slab(g,bottom,ground+.024,.058,c);
  guard(g,bottom[0],bottom[3],ground+.024,c,2);
  guard(g,bottom[1],bottom[2],ground+.024,c,2);
  slab(g,top,deck,.176,c);
  guard(g,left,radial(4,1.427),deck,c,2);
  guard(g,right,radial(6,1.427),deck,c,3);
  guard(g,radial(6,1.427),[x+.107,y-.105],deck,c,1);
  for(const i of [0,1,2,3,4]){
    const corner=1.421;
    if(i<4)for(let k=0;k<3;k++){
      const a=radial(i+k/3,corner),b=radial(i+(k+1)/3,corner);
      g.tube([...a,deck+.894],[...b,deck+.894],.018,c.edge,null,8);
    }
    g.tube([...radial(i,corner),deck],[...radial(i,corner),deck+.891],.012,c.gray,c.edge,6);
  }
  for(let j=1;j<=9;j++){
    const t=j/10;
    const p=between(left,radial(4,1.427),t),q=between(right,radial(6,1.427),t);
    g.line(...p,...q,deck+.0002,deck+.0018,.004,c.soot);
    if(j%3===1)g.line(...p,...q,deck-.236,deck-.165,.041,c.iron);
  }
  // The building end of the bridge has a single leaf. The survey
  // shows the outside only. No walk-through or open-door interaction.
  const door=g.at(4.62,24.496,deck);
  door.box(-.611,.611,-.044,.086,0,.052,c.iron);
  for(const sign of [-1,1]){
    const w=sign*.565;
    door.box(w-.033,w+.033,-.057,.049,.01,2.206,c.edge);
    door.box(w-.018,w+.018,.048,.051,.03,2.18,c.gray);
  }
  door.box(-.574,.574,-.061,.051,2.118,2.206,c.edge);
  door.box(-.539,.539,.043,.058,.052,.136,c.edge);
  door.box(-.536,-.508,.043,.058,.126,2.128,c.gray);
  door.box(.497,.537,.043,.058,.126,2.128,c.gray);
  for(const h of [.812,1.104])door.box(.414,.435,.041,.112,h,h+.021,c.iron);
  door.tube([.425,.11,.789],[.425,.11,1.152],.016,c.edge,c.ribbon,8);
}

export function librarySpiral(m,haze,night,tint){
  const gray=v=>tint([v*(1-.655*night),v*(1.01-.649*night),v*(1.013-.597*night),1]);
  const c={gray:gray(.545),edge:gray(.691),iron:gray(.376),soot:gray(.231),ink:gray(.289),
    paver:tint([118/255,124/255,132/255,88/255]),ribbon:gray(.601)};
  const g=objectFrame(m,0,A.origin,A.angle);
  stair(g,c);
  landings(g,c);
  screen(g,haze,c);
}
