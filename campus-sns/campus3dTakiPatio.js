import { plazaSpace, plazaAB, plazaXY } from "./campus3dTakiSpace.js";
import { toXY, toLngLat } from "./campusCoordinates.js";
import { covers, roadEnd, roadSide, soldier } from "./campus3dTakiPatioPlan.js";

// All metal fittings are pitched with the same planes used by feet.
// A straight cap across the curved gutter would float near the road.
function surface(m,groundAt,night) {
  const g=plazaSpace(m,0);
  const z=(x,y)=>groundAt(toLngLat(plazaXY(x,y)));
  const point=(x,y,h)=>[x,y,z(x,y)+h];
  const flat=(a,b,c,d,color)=>g.face(a,b,c,d,g.up,color);
  const rect=(x,y,w,d,h,col)=>{
    flat(point(x,y,h),point(x+w,y,h),point(x+w,y+d,h),point(x,y+d,h),col);
  };
  const k=(1-.59*night)/255;
  const paint=n=>[(n>>16)*k,((n>>8)&255)*k,(n&255)*k,1];
  return {g,z,point,flat,rect,paint,night};
}

// IMG_0723 68.07: three warning squares across the threshold, three
// four-bar squares, an L of warnings and the run along the stone bed.
function tactile({point,rect,paint,g,flat}) {
  const sand=paint(0xc4a564), edge=paint(0x7a6544),hi=paint(0xe8cc8a);
  function unit(x,y,mode){
    rect(x-.15,y-.15,.30,.30,.006,edge);
    rect(x-.147,y-.147,.294,.294,.008,sand);
    if(mode==="dot"){
      for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
        const a=x+.06*i,b=y+.06*j,r=.014;
        const p=point(a-r,b,.009),q=point(a,b-r,.009),t=point(a+r,b,.009),s=point(a,b+r,.009);
        const top=point(a,b,.016);
        flat(top,p,q,t,edge);
        flat(top,t,s,p,hi);
      }
    }else{
      for(const u of [-.1125,-.0375,.0375,.1125]){
        const p=(s,t,h)=>mode==="across"?point(x+s,y+u+t,h):point(x-u-t,y+s,h);
        const a=p(-.129,-.012,.014),b=p(.129,-.012,.014),c=p(.129,.012,.014),d=p(-.129,.012,.014);
        flat(p(-.134,-.018,.008),p(.134,-.018,.008),b,a,edge);
        g.face(a,b,c,d,g.up,hi);
        flat(d,c,p(.134,.018,.008),p(-.134,.018,.008),sand);
      }
    }
  }
  const y=15.936;
  for(const b of [y-.3,y,y+.3])unit(-.389,b,"dot");
  for(let i=1;i<=3;i++)unit(-.389-.3*i,y,"across");
  for(const [a,b] of [[-1.589,y],[-1.889,y],[-1.889,y-.3]])unit(a,b,"dot");
  for(let j=2;j<=64;j++)unit(-1.889,y-.3*j,"along");
}

function hatch({flat,point,paint},[x,y,r],i) {
  const steel=paint(0x514d49),rim=paint(0x787269),ridge=paint(0x69625c);
  const n=36,tau=2*Math.PI;
  const at=(angle,radius,h)=>point(x+radius*Math.cos(angle),y+radius*Math.sin(angle),h);
  const band=(a,b,d,e,h,col)=>flat(at(a,d,h),at(a,e,h),at(b,e,h),at(b,d,h),col);
  for(let j=0;j<n;j++){
    const a=tau*j/n,b=a+tau/n;
    band(a,b,r-.015,r+.005,.009,i===3?paint(0xcdcbc3):rim);
    band(a,b,r-.038,r-.015,.008,paint(0x373633));
    band(a,b,.037,r-.038,.009,steel);
    band(a,b,.039,.048,.011,rim);
  }
  for(let j=0;j<6;j++){
    const count=8+5*j;
    for(let k=0;k<count;k++){
      const a=tau*(k+.25*j)/count;
      band(a,a+.65*tau/count,.069+j*.038,.086+j*.038,.0115,ridge);
    }
  }
  for(let j=0;j<4;j++){
    const a=j*Math.PI*.5;
    band(a-.064,a+.064,r-.054,r-.029,.013,paint(0x302d2a));
  }
  for(let j=0;j<8;j++){
    const t=tau*j/8;
    flat(at(t,.037,.009),at(t+tau/8,.037,.009),at(t+tau/8,.01,.011),at(t,.01,.011),ridge);
  }
}

function streetEdge(s) {
  const {point,flat,paint,rect,g}=s;
  const iron=paint(0x454445),slot=paint(0x2c2b29),edge=paint(0x888786),side=paint(0x5c5b59);
  const course=[0x96938e,0x8c8a87,0x928f8b,0x9d9a94,0x878684].map(paint);
  function stoneRow(start,end,n,width,at) {
    for(let k=0;k<n;k++){
      const a=start+(end-start)*k/n,b=start+(end-start)*(k+1)/n;
      const p=at(a,0,.006),q=at(b,0,.006),r=at(b,width,.006),t=at(a,width,.006);
      flat(p,q,r,t,side);
      flat(at(a+.003,.004,.009),at(b-.003,.004,.009),at(b-.003,width-.003,.009),at(a+.003,width-.003,.009),course[k%5]);
      g.face(at(a,0,-.028),at(b,0,-.028),q,p,[0,-1,0],side);
    }
  }
  stoneRow(-18.76,-5.591,22,.157,(x,v,h)=>point(x,roadEnd(x)+v+.003,h));
  stoneRow(-3.51,11.01,24,.156,(b,v,h)=>point(roadSide(b)+v+.003,b,h));
  // Tight header courses seam both bonds against the wedge.
  stoneRow(11.1,22.74,146,.248,(b,v,h)=>point(soldier+v,b,h));
  // Narrow twin slot and perpendicular gully at the first post.
  const at=(a,v,h)=>point(a,roadEnd(a)-v,h);
  for(const [lo,hi,col,z] of [[.026,.125,iron,.008],[.04,.067,slot,.01],[.082,.111,slot,.01]]){
    for(let i=0;i<12;i++){
      const a=-18.655+i*.76;
      flat(at(a,hi,z),at(a+.76,hi,z),at(a+.76,lo,z),at(a,lo,z),col);
    }
  }
  for(let k=0;k<114;k++){
    const a=-18.655+.08*k;
    flat(at(a,.125,.012),at(a+.014,.125,.012),at(a+.014,.026,.012),at(a,.026,.012),side);
  }
  const x=-10.184,y=roadEnd(x)-.51;
  rect(x,y,.386,.488,.012,slot);
  for(let j=0;j<=8;j++)rect(x+.046*j,y,.016,.49,.015,side);
  for(let j=0;j<=6;j++)rect(x,y+.079*j,.387,.013,.016,iron);
  rect(x,y,.387,.009,.018,edge);
  // Return across the tactile route by the ginkgo.
  rect(-5.622,.768,4.71,.082,.017,slot);
  for(let i=0;i<133;i++)rect(-5.622+i*.0354,.769,.012,.081,.02,side);
  // White arrow on the road, seen from inside at 70.89 s.
  const line=paint(0xd0cebf);
  for(let j=0;j<6;j++){
    const a=-13.66+j*.445,b=8.35-.063*(a+13.66);
    flat(point(a,b,.01),point(a+.445,b-.028,.01),point(a+.445,b+.088,.01),point(a,b+.116,.01),line);
  }
  flat(point(-11,7.965,.012),point(-9.24,8.12,.012),point(-9.24,8.125,.012),point(-11,8.5,.012),line);
  rect(-12.85,10.12,.68,.12,.012,line);
  rect(-16.6,10.19,.68,.12,.012,line);
}

function rail({g,z,paint},f) {
  const bars=paint(0x999a99),leg=paint(0x808386),cap=paint(0xc7c6c0);
  const [p,q,r,t]=f.coords.map(v=>plazaAB(toXY(v)));
  const pts=[p,q,...[1,2].map(i=>q.map((a,j)=>a+(r[j]-a)*i/3)),r,t];
  const top=Math.max(z(...q),z(...r))+.788;
  pts.forEach(([a,b],i)=>{
    const base=z(a,b);
    g.box(a-.017,a+.017,b-.017,b+.017,base-.02,top,leg);
    g.box(a-.055,a+.055,b-.055,b+.055,base-.005,base+.006,bars);
    if(i===0)return;
    const [x,y]=pts[i-1];
    for(const h of [top-.57,top-.284,top])g.line(x,y,a,b,h-.016,h,.026,h===top?cap:bars);
  });
}

function posts({g,z,paint},f) {
  const body=paint(0x494a50),roll=paint(0x63636b),rim=paint(0x999a9a),groove=paint(0x26262a);
  for(const ll of f.coords){
    const [x,y]=plazaAB(toXY(ll)),h=f.height;
    g.at(x,y,z(x,y)).turn(0,0,[[-.017,.056],[.007,.056,groove],[.012,.039,roll],
      [h-.038,.039,body],[h-.032,.035,groove],[h-.025,.04,roll],[h-.013,.035,groove],
      [h-.009,.044,body],[h,.044,rim]],10,rim);
  }
}

function gravel({g,rect,z,paint,night}) {
  let seed=36;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const tones=[0xd6d6d1,0xb0aca5,0xe2e0da,0xd2ccc9,0xc4c6c4,0xcfcac3].map(paint);
  const edge=paint(0x848381);
  for(let i=0;i<18;i++) {
    const b=.02+i*.586;
    rect(-.925,b,.89,.586,.012,paint(0x918f8b));
    rect(-.954,b,.044,.581,.023,edge);
  }
  // Irregular truncated stones; no hemispheres or photograph.
  for(let j=0;j<66;j++)for(let i=0;i<6;i++){
    const x=-.838+i*.142+.06*(rnd()-.5),y=.126+j*.158+.068*(rnd()-.5);
    const h=z(x,y),a=rnd()*Math.PI,r=.076+.048*rnd(),u=.047+.048*rnd();
    const stone=g.at(x,y,h,a),col=tones[Math.floor(6*rnd())];
    const H=.039+.063*rnd(),dx=.043*(rnd()-.5);
    const ring=(i,k,t)=>[Math.cos(i*1.257)*r*k+dx*t,Math.sin(i*1.257)*u*k,H*t];
    for(let k=0;k<5;k++){
      const ang=1.257*(k+.5);
      stone.face(ring(k,1,.05),ring(k+1,1,.05),ring(k+1,.57,1),ring(k,.57,1),
        [.85*Math.cos(ang),.85*Math.sin(ang),.526],col);
    }
    stone.face(ring(0,.57,1),ring(1,.57,1),ring(2,.57,1),ring(3,.57,1),g.up,col);
    for(const k of [0,3,4])g.m.vert(...stone.pt(ring(k,.57,1)),g.up,col);
  }
  const base=paint(0x999996),body=paint(0xd9d8d4);
  for(const [a,b] of [[-.78,-.12],[-.68,10.664],[-.44,18.23]]){
    const glass=night>.3?[1,.86,.595,.5]:body;
    g.at(a,b,z(a,b)).turn(0,0,[[-.008,.10],[.012,.10,base],[.018,.059,body],
      [.138,.059,body],[.15,.06,base],[.295,.06,glass],[.302,.056,body]],10,glass);
  }
}

function cone({g,z,paint},f) {
  const [[a,b],[x,y],[u,v]]=f.coords.map(p=>plazaAB(toXY(p)));
  const c=g.at((a+u)/2,(b+v)/2,z((a+u)/2,(b+v)/2),Math.atan2(y-b,x-a));
  const red=paint(0xbb4126), cream=paint(0xebe6d7);
  c.box(-.17,.17,-.17,.17,0,.036,paint(0x423d39));
  c.box(-.15,.15,-.15,.15,.036,.052,red);
  c.turn(0,0,[[.05,.138],[.241,.101,red],[.328,.084,cream],[.425,.065,red],
    [.51,.048,cream],[.605,.029,red],[.61,.023,red]],12,red);
}

function cabinet({g,z,paint}) {
  const box=g.at(-5.57,16.94,z(-5.57,16.94)),body=paint(0xb9b6aa);
  box.box(-.085,.085,-.212,.212,.31,.806,body);
  for(const y of [-.157,.157])box.box(-.072,.072,y-.05,y+.05,-.015,.32,paint(0x968f81));
  box.box(-.1,.1,-.23,.23,.797,.832,paint(0xd7d4c8));
  box.box(.086,.091,-.196,.196,.338,.778,paint(0xccc8b7));
  box.box(.091,.118,-.161,-.14,.51,.603,paint(0x797970));
  box.tube([0,0,0],[0,0,.315],.032,paint(0x48464a));
}

// IMG_0406 209.66, 211.0: iron tree frame and clipped grass. Leave
// the trunk itself in the seasonal tree layer and its original collider.
function treeWell({rect,paint,point,flat,g},f) {
  const [a,b]=plazaAB(toXY(f.coords[0]));
  const steel=paint(0x5e615f),soil=paint(0x50463b),leaves=paint(0x7d833e);
  const x=a-1.28,y=b-1.29;
  for(let i=0;i<8;i++)rect(x+i*.32,y,.32,2.58,.011,soil);
  for(const d of [0,2.52]){
    rect(x+d,y,.04,2.58,.023,steel);
    rect(x,y+d,2.56,.04,.023,steel);
  }
  for(let i=0;i<51;i++)for(const d of [0,2.25]){
    rect(x+i*.05,y+d,.018,.31,.017,steel);
    rect(x+d,y+i*.05,.31,.018,.017,steel);
  }
  let seed=505;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  for(let i=0;i<270;i++){
    const r=.4+.83*rnd(),angle=i*2.4;
    const u=a+r*Math.cos(angle),v=b+r*Math.sin(angle);
    const col=i%3===0?leaves:paint(i%2?0x656838:0x8e9149);
    flat(point(u-.126,v,.022),point(u,v-.11,.026),point(u+.126,v,.027),point(u,v+.124,.028),col);
    g.face(point(u-.021,v,.016),point(u+.035,v,.018),point(u+.057,v,.06),point(u+.04,v,.056+.097*rnd()),[0,-.8,.6],col);
  }
}

// The escape stair is enclosed. Its end slab projects past the
// board-marked cheek walls, leaving a shallow dark slot at the toe.
function stairCap({g,paint,z},f,base) {
  const [[l,a],[r],[,b]]=f.coords.map(p=>plazaAB(toXY(p)));
  const h=y=>base+f.cuts[0].low+(f.height-f.cuts[0].low)*(y-a)/(b-a);
  const cap=paint(0x918e8c),side=paint(0xe6e2db),dark=paint(0x48433f),edge=paint(0x85817c);
  const face=(x,y,H,W,k)=>g.face([l,x,H],[r,x,H],[r,y,W],[l,y,W],k[0],k[1]);
  face(a,b,h(a),h(b),[[0,-.397,.918],cap]);
  face(a,a,h(a)-.112,h(a),[[0,-1,0],edge]);
  face(a+.61,a,h(a+.61)-.112,h(a)-.112,[g.down,dark]);
  face(a+.61,a+.61,base-.12,h(a+.61)-.112,[[0,-1,0],dark]);
  for(const x of [l,r]){
    const n=x===r?[1,0,0]:[-1,0,0];
    const strip=(y,v,h0,h1,t0,t1,col)=>{
      const p=[[x,y,h0],[x,v,h1],[x,v,t1],[x,y,t0]];
      g.face(...(x===r?p:p.reverse()),n,col);
    };
    strip(a,a+.61,h(a)-.112,h(a+.61)-.112,h(a),h(a+.61),side);
    strip(a+.61,b,base-.15,base-.15,h(a+.61),h(b),side);
    const X=x===r?x+.005:x-.005;
    g.box(X-.004,X+.004,a+.61,b,base+.159,base+.167,edge);
    g.box(X-.003,X+.003,a+3.4,b,base+1.69,base+1.696,edge);
    if(x===r){
      const glazing=g.at(r+.008,17.94,base,Math.PI*.5);
      glazing.plane(0,2.61,0,1.75,1.95,paint(0x343333));
      glazing.plane(.055,2.56,-.006,1.776,1.924,paint(0x5a6062));
    }
  }
  face(b,b,h(b),base-.14,[[0,1,0],side]);
  const hatch=g.at(-7.635,b+.003,base,Math.PI);
  hatch.plane(0,.93,0,-.01,2.16,dark);
  hatch.plane(.019,.91,-.014,-.002,2.135,paint(0xe7e6e4));
  hatch.box(.076,.097,-.061,-.014,.858,1.12,edge);
  for(const y of [.29,1.78])hatch.box(.898,.926,-.032,0,y,y+.1,edge);
  // Weeds trapped along the damp joint, away from the clear path.
  for(let i=0;i<84;i++){
    const y=a+.2+((i*1.731)%6.77),x=(i%2?l-.033:r+.039)+.03*Math.sin(i);
    const v=z(x,y);
    const plant=g.at(x,y,v,i*1.42);
    plant.face([-.046,0,0],[.038,0,0],[.071,0,.062+.035*Math.cos(i)],[-.017,0,.038],[0,-.6,.8],
      paint(i%3?0x616535:0x899044));
  }
}

export function patioDetails(m,f,groundAt,night) {
  const s=surface(m,groundAt,night);
  if(!Number.isFinite(groundAt(f.coords[0])))return;
  if(f.patioWedge)return stairCap(s,f,groundAt(f.groundRef));
  if(f.patioPit)return treeWell(s,f);
  if(f.patioCabinet)return cabinet(s);
  if(f.patioCone)return cone(s,f);
  if(f.patioRail)return rail(s,f);
  if(f.patioStones)return gravel(s);
  if(f.patioPosts)return posts(s,f);
  if(f.patioHardware){
    tactile(s);
    covers.forEach((c,i)=>hatch(s,c,i));
    streetEdge(s);
  }
}
