// Ookayama west cutting, grade separation and Midorigaoka station.
// Work from the same survey centre lines as the trains and deck slabs.
import { toXY, toLngLat, offsetLine, prepareBridge } from "./campus3dFeatures.js";
import { wallFrame, down, tintBy } from "./campus3dEnvelope.js";
import { BLOCK } from "./campus3dSunMaterials.js";

const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function sectionAt(d,x,m) {
  const i=d.xy.findIndex(q=>q[0]>=x);
  if(i<1)return null;
  const a=d.xy[i-1],b=d.xy[i], t=(x-a[0])/(b[0]-a[0]);
  const p=mix(a,b,t),q=[p[0]+b[0]-a[0],p[1]+b[1]-a[1]];
  return {axis:wallFrame(m,p,q,1,0),z:d.elev[i-1]+t*(d.elev[i]-d.elev[i-1])};
}
const slice=(xy,v)=>offsetLine(xy,-v);
function run(m,d,lo,hi,v,w,col,a=0,b=d.xy.length) {
  const p=d.xy.slice(a,b),h=d.elev.slice(a,b);
  if(p.length<2)return;
  m.prism(slice(p,v-w*.5),slice(p,v+w*.5),h.map(z=>z+lo),h.map(z=>z+hi),
    {top:col,side:col,bottom:tintBy(col,.73)},{bottom:true});
}
const rect=(e,x,y,a,b)=>[e.at(x,a),e.at(x,b),e.at(y,b),e.at(y,a)];
const palette=night=>{
  const s=1-night*.63;
  const rgb=(x,y,z,a=1)=>[x*s,y*s,z*s,a];
  return {stone:rgb(.611,.59,.547,BLOCK),edge:rgb(.71,.688,.627),web:rgb(.362,.402,.388),
    dark:rgb(.235,.246,.255),metal:rgb(.473,.497,.504),glow:night>.32?[.993,.856,.664,.5]:rgb(.862,.839,.753),
    walk:rgb(.55,.538,.51), warning:rgb(.90,.699,.197),steel:rgb(.63,.661,.662),white:rgb(.815,.808,.761),
    warm:rgb(.64,.334,.212),glass:rgb(.26,.348,.363,.86)};
};

// Large structural members are also used to construct the walkable world.
// Leave clear spans above the rail junction, greenway and north passage.
function pierRows(d,g,m,make) {
  const positions=[-516,-498,-481,-467,-449,-432,-414,-396,-378,-360,-344,-326,-302,
    -285,-228,-208,-190,-172,-158,-140];
  for(const x of positions) {
    const p=sectionAt(d,x,m);
    if(!p)continue;
    const {axis:e,z}=p;
    const station=x>-462 && x<-349;
    const width=station?5.74:2.66,inner=z-1.68;
    for(const v of [-width,width]) {
      const h=g(...e.at(0,v));
      if(Number.isFinite(h)&&h<inner-.1) make(e,-.615,.615,h-.75,inner,v-.525,v+.525,"stone",true);
    }
    make(e,-.73,.73,inner-.17,z-1,width*-1-.82,width+.82,"edge",false);
    make(e,-.83,.83,inner-.22,inner-.09,width*-1-.83,width+.83,"stone",false);
  }
}

function tunnel(d,m,c,make) {
  const {xy,elev}=d,l=xy.length-1;
  const e=wallFrame(m,xy[l-1],xy[l],-1,elev[l]),L=e.length;
  const w=d.f.width/2;
  // Solar-open retaining walls with a short lintel and centre column at
  // the portal. The station's modelled platforms begin behind this.
  const v=w-.12;
  for(const side of [-1,1]) {
    if(m) {
      const pts=slice(xy,side*v);
      const cap=[1.41,1.94,3.05,4.41,6.8];
      const heights=elev.map((z,i)=>z+(side<0?Math.min(7.46,(cap[i]||2)+2):(cap[i]||2)));
      for(const [bottom,top,width,color] of [[elev.map(h=>h-.54),heights,.44,c.stone],[heights,heights.map(h=>h+.18),.58,c.edge]]){
        m.prism(slice(pts,-width*.5),slice(pts,width*.5),bottom,top,{top:color,side:color});
      }
    }
    make(e,L-.78,L+.3,-.41,7.31,side*(w-.29)-.51,side*(w-.29)+.51,"stone",true,elev[l]);
  }
  make(e,L-.91,L+3.25,5.52,7.4,-w-.22,w+.22,"stone",true,elev[l]);
  make(e,L-.84,L+.48,-.38,5.67,-.3,.3,"edge",true,elev[l]);
  if(!m)return;
  e.band(L-1.18,L+.6,7.38,7.65,-w-.36,w+.36,c.edge);
  e.band(L-.96,L-.86,5.52,5.72,-w,w,c.dark);
  for(let j=-4;j<=4;j++)e.band(L-1.26,L-.79,5.76,7.31,1.96*j-.099,1.96*j+.099,c.edge);
}

function passage(f,m,c,make,apronEnd) {
  if(!f.sections||!f.grade||f.coords.length<6)return;
  const pts=f.coords.map(toXY),n=pts.length/2;
  const center=i=>mix(pts[i],pts[pts.length-1-i],.5);
  const e=wallFrame(m,center(0),center(n-1),1,0),L=e.length;
  const width=Math.hypot(...pts[0].map((t,k)=>t-center(0)[k]))-.29;
  const h=Math.min(...f.grade),roof=h+3.01;
  for(const sign of [-1,1]) {
    const v=width*sign;
    make(e,0,L-2,h-.32,roof+.61,Math.min(v,v+sign*.48),Math.max(v,v+sign*.48),"stone",true);
    if(!m)continue;
    e.band(.08,L-2,roof+.52,roof+.72,v-.36,v+.36,c.edge);
    const side=v-sign*.02;
    e.band(0,L-2,h+.35,h+.5,side-.045,side+.045,c.dark);
    e.band(.08,L-2,h+.94,h+1.07,side-.055,side+.055,c.warm);
    for(let j=0;j<10;j++){
      const s=.8+(L-4)*j/9;
      e.band(s,s+.043,h+.06,roof+.32,side-.028,side+.028,c.web);
      if(j%2===1)e.band(s-.09,s+.109,h+.83,h+1.19,side-.088,side+.088,c.white);
    }
  }
  make(e,1.16,L-3.22,roof,roof+.32,-width,width,"walk",true);
  if(!m)return;
  if(apronEnd){
    // A flush cross-drain at the change from cambered asphalt to the
    // level lane. Its upper edge lies on the measured gradient.
    const [at,z]=apronEnd;
    const sections=8,span=width*2/sections;
    e.band(at-.067,at+.185,z-.066,z+.012,-width,width,c.dark);
    for(const t of [-.058,.153])e.band(at+t,at+t+.021,z+.012,z+.022,-width,width,c.steel);
    for(let i=0;i<sections;i++){
      const y=-width+i*span;
      e.band(at-.044,at+.162,z+.012,z+.021,y,y+.027,c.web);
      for(let j=1;j<12;j++){
        const v=y+j*span/12;
        e.band(at-.044,at+.159,z+.013,z+.022,v,v+.017,c.metal);
      }
    }
  }
  for(const x of [1.15,L-3.42]) e.band(x-.21,x+.37,roof-.18,roof+.56,-width-.55,width+.55,c.edge);
  for(let j=0;j<6;j++) {
    const x=2.9+j*(L-8.4)/5;
    e.band(x-.06,x+.08,roof-.089,roof+.02,-width,width,c.dark);
    for(const v of [-1.8,1.8]){
      e.band(x+.15,x+1.68,roof-.109,roof,v-.145,v+.145,c.web);
      e.band(x+.23,x+1.61,roof-.13,roof-.107,v-.096,v+.096,c.glow);
    }
  }
}

function platform(m,d,c) {
  const sign=d.f.id.endsWith("-n")?-1:1;
  const h=d.f.width/2;
  run(m,d,.011,.03,0,2*h,c.walk);
  run(m,d,.033,.063,-sign*(h-.45),.295,c.warning);
  run(m,d,.015,.044,-sign*(h-.12),.14,c.white);
  run(m,d,-.53,1.14,sign*(h-.1),.17,c.stone);
  run(m,d,1.12,1.21,sign*(h-.1),.21,c.metal);
  // Continuous pitched canopy, with fascia and trusses at each change
  // in grade. The higher central ridge sits above the two railway tracks.
  const inside=-sign*(h+.42), outside=sign*(h+.32);
  const pts=d.xy;
  for(let i=1;i<pts.length;i++){
    const e=wallFrame(m,pts[i-1],pts[i],1,0),L=e.length,z=d.elev[i-1];
    const v=sign*(h-.52),rail=sign*.24;
    e.band(-.113,.113,z,z+3.74,v-.125,v+.125,c.metal);
    e.band(-.1,.1,z+3.28,z+3.47,-h-.07,h+.07,c.web);
    e.band(-.07,.07,z+1.21,z+3.29,sign*(h-.13)-.059,sign*(h-.13)+.059,c.steel);
    e.band(.29,L-.41,z+3.219,z+3.31,rail-.064,rail+.064,c.glow);
    const p=(s,dv,r)=>e.pt(s,dv,z+(d.elev[i]-z)*s/L+r);
    const plane=(v,w,z0,z1,col)=>m.quad([p(0,v,z0),p(L,v,z0),p(L,w,z1),p(0,w,z1)],null,col);
    const ridge=sign*.13;
    plane(inside,ridge,3.85,4.54,c.white);
    plane(ridge,outside,4.54,3.71,c.steel);
    m.quad([p(0,inside,3.76),p(L,inside,3.76),p(L,outside,3.59),p(0,outside,3.59)],down,c.walk);
    for(let j=0;j<6;j++) {
      const a=L*j/6;
      m.quad([p(a,inside,3.87),p(a+.064,inside,3.87),p(a+.064,ridge,4.56),p(a,ridge,4.56)],null,c.steel);
      m.quad([p(a,ridge,4.56),p(a+.064,ridge,4.56),p(a+.064,outside,3.73),p(a,outside,3.73)],null,c.white);
    }
    if(i%3===2) {
      // Hanging direction panels and sets of seats.
      e.band(.55,.64,z+2.32,z+2.91,-.87,.89,c.dark);
      e.band(.53,.67,z+2.42,z+2.53,-.81,.83,c.white);
      for(let j=0;j<5;j++) {
        const s=2.39+j*.69;
        e.band(s,s+.58,z+.37,z+.49,sign*.92-.24,sign*.92+.24,c.web);
        e.band(s,s+.58,z+.49,z+.91,sign*1.14-.042,sign*1.14+.042,c.web);
      }
    }
    if(i===1||i===pts.length-1){
      const s=i===1?0:L;
      m.quad([p(s,inside,3.71),p(s,inside,3.85),p(s,ridge,4.54),p(s,ridge,3.66)],null,c.edge);
      m.quad([p(s,ridge,3.66),p(s,ridge,4.54),p(s,outside,3.71),p(s,outside,3.59)],null,c.edge);
    }
  }
  run(m,d,3.52,3.88,inside,.105,c.white);
  run(m,d,3.51,3.76,outside,.165,c.steel);
  run(m,d,4.53,4.59,sign*.13,.19,c.white);
}

function railDetails(m,d,c,beam) {
  const {xy,elev,f}=d,viaduct=f.id==="oky-rail-viaduct",h=f.width/2;
  if (f.surface!=="rail")return;
  // Ballast, dark drainage and maintenance strips.
  run(m,d,.001,.013,0,f.width-.014,c.web);
  for(const sign of [-1,1]) {
    const v=sign*(h-.128);
    run(m,d,.011,.112,v,.225,c.edge);
    if(viaduct) {
      run(m,d,-1.35,-.91,sign*(h-1.2),.68,c.web);
      run(m,d,-1.41,-1.31,sign*(h-1.2),.87,c.steel);
      run(m,d,-.86,-.69,sign*(h-.031),.17,c.metal);
      // No side screens between the two tracks and the platforms.
      const idx=x=>xy.findIndex(([px])=>px>=x);
      for(const [a,b] of [[0,idx(-459)+1],[idx(-352),idx(-127)+1]]) {
        if(b-a<2)continue;
        run(m,d,.1,.99,v,.124,c.edge,a,b);
        run(m,d,.99,1.044,v,.18,c.white,a,b);
        for(let j=a;j<b;j++) {
          const p=slice(xy.slice(Math.max(0,j-1),j+2),v)[j?1:0];
          const frame=wallFrame(m,p,[p[0]+1,p[1]],1,elev[j]);
          frame.band(-.093,.093,.05,1.11,-.11,.11,c.metal);
        }
      }
    }
  }
  if(viaduct){
    const span=[-518,-492,-465,-442,-418,-395,-371,-350,-326,-300,-277,-251,-226,-202,-177,-153,-128,-104,-80];
    for(const x of span){
      const sec=sectionAt(d,x,m);
      if(!sec)continue;
      const {axis:e,z}=sec;
      const w=x>-459&&x<-352?7.32:x>-127?9.41:4.18;
      const y=z+6.14;
      for(const side of [-1,1]){
        const u=w*side;
        e.band(-.098,.098,z-.32,y+.31,u-.092,u+.092,c.web);
        e.band(-.17,.17,z-.1,z+.51,u-.149,u+.149,c.edge);
        beam(m,e.pt(0,u,y-1.03),e.pt(0,u-side*1.41,y),.106,c.metal);
        const k=side*1.85;
        e.band(-.122,.122,y-.65,y,k-.113,k+.113,c.steel);
        e.band(-.027,.027,y-.83,y-.58,k-.58,k+.58,c.dark);
      }
      e.band(-.088,.087,y,y+.17,-w-.19,w+.19,c.web);
    }
  }
}
export function guideway(f,groundAt,mesh,night=0,beam,collide) {
  const c=mesh?palette(night):null;
  const make=(e,x,y,lo,hi,a,b,color,solid,base=0)=>{
    if(mesh)e.band(x,y,lo,hi,a,b,c[color]);
    if(collide&&solid)collide(rect(e,x,y,a,b),lo+base,hi+base);
  };
  if(f.id==="oky-rail-lane" && f.portalSection)return passage(f.portalSection,mesh,c,make,f.apronEnd);
  if(f.type!=="bridge")return;
  const d=prepareBridge(f,groundAt);
  if(!d)return;
  if(f.id==="oky-rail-viaduct")pierRows(d,groundAtXY,mesh,make);
  if(f.id==="oky-rail-mouth")tunnel(d,mesh,c,make);
  if(mesh) {
    if(f.id.startsWith("oky-rail-platform-"))platform(mesh,d,c);
    railDetails(mesh,d,c,beam);
  }
  return d;
  function groundAtXY(x,y){return groundAt(toLngLat([x,y]));}
}
