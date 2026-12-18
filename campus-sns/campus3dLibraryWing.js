// Matching the interior jambs to the exterior photovoltaic blades
// prevents a second, slightly different rhythm appearing through the
// glass. Clear edge caps and the ribs follow the actual glazed span.
import { objectFrame } from "./campus3dJoinery.js";
import { stayAxes } from "./campus3dLibraryStayPlan.js";
import { learning as L } from "./campus3dLibraryGrid.js";
import { fronts, curtainAxis } from "./campus3dLibraryWingGrid.js";
import { paint, SATIN, PANEL, LENS, PAPER } from "./campus3dLibraryFinish.js";

const pearl=paint(0xe6e8e4),glint=paint(0xf1f3ed),shadow=paint(0x777f81);
const gasket=paint(0x484c4d),jamb=paint(0xa9aead,SATIN);
const darken=(q,k)=>[q[0]*k,q[1]*k,q[2]*k,q[3]];

// Frames behind the flush glass. Use world stations, even when a
// glazing strip is split into short pieces for section cuts.
export function wingFrame(m,a,b,z,h) {
  const line=curtainAxis(a,b);
  if(!line || h-z<.124)return false;
  const g=objectFrame(m,z,L.origin,line.angle);
  const sign=line.side;
  const ua=line.u(L.local(a)),ub=line.u(L.local(b));
  const s0=Math.min(ua,ub),s1=Math.max(ua,ub);
  const height=h-z;
  function box(l,r,y,v,lo,hi,col){
    g.box(l,r,sign>0?y:-v,sign>0?v:-y,lo,hi,col);
  }
  box(s0,s1,.059,.192,0,.134,pearl);
  box(s0,s1,.115,.198,.132,.145,glint);
  box(s0,s1,.132,.184,.145,.15,shadow);
  box(s0,s1,.053,.193,height-.029,height,pearl);
  if(height>1.19)box(s0,s1,.122,.166,1.044,1.077,jamb);
  for(const [i,x] of line.bars.entries()){
    if(x<s0+.023 || x>s1-.022)continue;
    const big=i%3===0 && i>=3;
    const d=big?.068:.022;
    box(x-d-.005,x+d+.005,.093,.147,.138,height-.018,gasket);
    box(x-d,x+d,.146,big?.285:.183,.137,height-.012,big?pearl:jamb);
    if(big){
      box(x-d+.011,x+d-.011,.283,.291,.138,height-.012,glint);
      box(x-d+.009,x-d+.014,.285,.293,.138,height-.012,pearl);
    }
  }
  return true;
}

function blade(g,sign,fin,pv,down,top) {
  const w=.045,depth=.536;
  // The panels face south. Leave a thin, bright lip along both sides
  // of the stacked dark cassettes. Their corner is folded around the
  // projecting front edge, which is a little wider than the blade.
  const a=sign===1?-depth:.024,b=sign===1?-.024:depth;
  const rim=darken(fin,.825);
  g.box(-w,w,a,b,down,top,fin);
  for(const y of [a,b]){
    g.box(-w-.006,w+.006,y-.009,y+.009,down-.012,top+.01,fin);
  }
  g.box(-w-.009,w+.013,a-.014,b+.014,down-.023,down+.012,rim);
  g.box(-w-.008,w+.009,a-.009,b+.009,top-.023,top+.012,fin);
  // A narrow shadow falls back to the glass at the foot of the fin.
  const y=-sign*.024;
  g.box(-.062,.062,y-.016,y+.016,down+.009,top-.028,rim);
  // In the low November view the collector is a narrow grey strip
  // on the outer part of the south-facing cheek. The broad return to
  // the glass is white. The black joints are aligned across both.
  const s=sign===1?a+.068:b-.253;
  const e=s+.185;
  const x=-w-.004;
  const line=darken(fin,.327);
  function panel(z,h,l,r,color,at=x) {
    g.face([at,r,z],[at,l,z],[at,l,h],[at,r,h],[-1,0,0],color);
  }
  for(let i=0;i<5;i++){
    const lo=down+(top-down)*i/5,hi=down+(top-down)*(i+1)/5;
    panel(lo+.007,hi-.005,s-.008,e+.008,line,-w-.0017);
    panel(lo+.01,hi-.008,s,e,pv);
    for(let j=1;j<4;j++){
      const z=lo+(hi-lo)*j/4;
      panel(z-.0035,z+.0035,s,e,darken(pv,.815),x-.001);
    }
    if(i===0)continue;
    panel(lo-.006,lo+.006,a,b,line,x-.001);
    g.face([w+.002,a,lo-.004],[w+.002,b,lo-.004],
      [w+.002,b,lo+.005],[w+.002,a,lo+.005],[1,0,0],rim);
  }
}

export function wingOutside(m,base,look){
  const lo=3.7,hi=13;
  const fin=look.fin.map((x,i)=>i===3?x:x*[1.103,1.081,1.041][i]);
  const frame=darken(fin,.886),seam=darken(fin,.423);
  const pv=look.solar.map((x,i)=>i===3?x:x*.779+fin[i]*.221);
  for(const line of fronts){
    const g=objectFrame(m,base,L.origin,line.angle);
    const s=line.side,y=-s*.022;
    for(const t of line.bars){
      g.box(t-.029,t+.029,y-.013,y+.013,lo,hi,frame);
    }
    for(const t of line.fins)blade(g.at(t,0),s,fin,pv,lo,hi+.105);
    for(const z of [5.329,7.434,9.086,11.197]) {
      g.box(.004,line.length-.011,y-.018,y+.018,z-.03,z+.03,frame);
      g.box(.004,line.length-.012,y-.011,y+.011,z-.043,z-.031,seam);
      g.box(.008,line.length-.017,y-.023,y+.023,z+.027,z+.038,fin);
    }
    g.box(.002,line.length-.003,-.042,.042,lo-.033,lo+.022,fin);
    g.box(.002,line.length-.003,-.027,.027,lo+.021,lo+.048,seam);
    g.box(-.037,line.length+.026,-.069,.069,hi-.062,hi+.017,frame);
    g.box(-.128,line.length+.049,-.092,.092,hi+.014,hi+.046,fin);
  }
}

// The perimeter of the floor used to coincide with the curtain wall.
// A recessed metal backpan closes the void between stories but leaves
// the transparent skin in front, including at the tip.
const backing=paint(0x8194a1,PANEL);
export function wingBand(m,p,q,n,a,b,c,d) {
  const u=[p[0]-.046*n[0],p[1]-.046*n[1]];
  const v=[q[0]-.046*n[0],q[1]-.046*n[1]];
  m.quad([[u,a],[v,b],[v,c],[u,d]],n,backing);
}

const enamel=paint(0xf5f3ef,PANEL),web=paint(0xe6e4e2,PANEL);
const edge=paint(0xcfcfcf,PANEL);
export function wingStay(m,w,zf,top){
  const {rows,dir,d}=w.wingStay;
  const {origin,angle,side}=stayAxes[dir],c=side*d;
  const g=objectFrame(m,zf,origin,angle);
  const y=c-w.t/2,t=c+w.t/2;
  for(let i=1;i<rows.length;i++) {
    const [z,a,b]=rows[i-1],[high,l,r]=rows[i],h=Math.min(high,top-zf);
    if(h<=z+.00001)break;
    const k=(h-z)/(high-z),p=a+k*(l-a),q=b+k*(r-b);
    for(const j of [-1,1]){
      const v=j<0?y:t;
      const inside=j===side;
      if(inside && h>2.46 && high-z>1.511)
        wash(g,a,b,p,q,v,z,h,j,dir!==2);
      else g.face([a,v,z],[b,v,z],[q,v,h],[p,v,h],[0,j,0],inside?enamel:web);
      const u=j<0?a:b,s=j<0?p:q;
      const f=(s-u)/(h-z);
      const inv=j/Math.hypot(1,f);
      g.face([u,y,z],[u,t,z],[s,t,h],[s,y,h],[inv,0,-f*inv],inv*f>0?edge:web);
    }
    if(h<high-.00001 || (i===rows.length-1 && h>2.46))
      g.face([p,y,h],[q,y,h],[q,t,h],[p,t,h],g.up,enamel);
  }
}

// Two pools of light across the top of each diagonal (726.47,
// 728.37, 740.90). The light falls vertically onto the inclined
// face. Interpolate on the face to keep this independent of resolution.
const porcelain=paint(0xf3f1eb),diode=paint(0xfff8da,LENS);
function wash(g,l,r,p,q,v,z,h,side,pair){
  const lamps=pair?[p+.23*(q-p),p+.747*(q-p)]:[(p+q)*.5];
  const ring=paint(0x8a8681,SATIN);
  const normal=g.world([0,side,0]);
  const glow=(x,y)=>{
    const d=h-y;
    const radius=.096+d*.269;
    const cosine=lamps.reduce((sum,u)=>sum+Math.exp(-((x-u)*(x-u))/(radius*radius)),0);
    const t=cosine*Math.exp(-d*1.67)*(.35+.65*Math.min(1,d*12));
    const bounce=.94-.047*Math.min(1,d)+.174*t-.024*Math.exp(-d*22);
    return [Math.min(1,bounce+.026*t),Math.min(1,bounce-.007+.01*t),
            Math.min(1,bounce-.024-.027*t),PAPER/255];
  };
  for(const x of lamps){
    const point=g.at(x,v+side*.172,h);
    point.tube([0,0,-.002],[0,0,-.014],.042,porcelain,ring,10);
    point.tube([0,0,-.013],[0,0,-.016],.031,diode,diode,10);
  }
  let last;
  for(const d of [0,.022,.045,.075,.113,.151,.192,.243,.305,.382,.464,.576,.72,.93,1.15,1.57,h-z]){
    const k=d/(h-z);
    const a=p+(l-p)*k,b=q+(r-q)*k;
    const row=[];
    for(let j=0;j<=24;j++){
      const x=a+(b-a)*j/24;
      row.push([g.pt([x,v,h-d]),glow(x,h-d)]);
      if(last && j){
        const cell=[last[j-1],last[j],row[j],row[j-1]];
        g.m.quadColors(cell.map(c=>c[0]),normal,cell.map(c=>c[1]));
      }
    }
    last=row;
  }
}

// The lowered sections are temporary. Keep them in the observed bays,
// including the one lit by a task lamp behind the second-floor tables.
const screens=[
  [[0,34.86,36.312],[1,7.319,8.665],[1,32.747,34.121]],
  [[1,36.214,37.696]],
];
const cotton=paint(0xccc9c0),hem=paint(0xcdcbbe,SATIN);
export function wingShades(m,zf,f,limit){
  const index=f.id==="lib-int-3f"?1:0;
  const h=Math.min(f.ceiling.z,limit-zf);
  if(h<.753)return;
  for(const [dir,l,r] of screens[index]){
    const {origin,angle,side}=stayAxes[dir];
    const g=objectFrame(m,zf,origin,angle);
    const y=.191*side;
    const n=g.world([0,side,0]);
    const top=h-.026,half=.5*(r-l);
    const lo=.752;
    g.box(l,r,y-.005,y+.005,lo,lo+.019,hem);
    if(top>lo+.015)g.box(l,r,y-.018,y+.018,top,h,pearl);
    g.face([l,y,lo],[r,y,lo],[r,y,top],[l,y,top],[0,-side,0],cotton);
    if(top<=lo+.015)continue;
    // Faint vertical folds. Light from the desk falls only on the
    // blind in the western bay at 726.47, not on the adjacent glass.
    const lamp=index===0 && dir===1 && l<10;
    const color=(x,z)=>{
      const waves=.007*Math.cos(x*18.5)+.005*Math.cos(x*29.);
      const cos=(x-l)/half-1;
      const spot=lamp?.278*Math.exp(-2.6*cos*cos-9.4*(z-1.062)**2):0;
      const light=.809+waves+spot-.076*Math.abs(cos)**5-.074*(z/h)**8;
      return [Math.min(1,light),Math.min(1,light-.017),Math.min(1,light-.039),PAPER/255];
    };
    let last;
    const count=Math.ceil((top-lo)/.154);
    for(let j=0;j<=count;j++){
      const z=lo+(top-lo)*(j/count),row=[];
      for(let k=0;k<=15;k++){
        const x=l+(r-l)*k/15;
        row.push([g.pt([x,y+side*.001,z]),color(x,z)]);
        if(k && last){
          const cell=[last[k-1],last[k],row[k],row[k-1]];
          m.quadColors(cell.map(p=>p[0]),n,cell.map(p=>p[1]));
        }
      }
      last=row;
    }
  }
}
