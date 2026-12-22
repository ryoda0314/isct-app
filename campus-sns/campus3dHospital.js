// 東急病院の植栽スクリーン・屋上庭園・片流れのガラス屋根。
// Measured envelope in campus3dStationVolume. Screen detail compared with
// S__47104004–06 and the JIA design notes. The planter cross-section,
// fine wires and individual plant growth are reconstructed, not surveyed.
import { wallFrame, tintBy } from "./campus3dEnvelope.js";
import { entranceCanopy, stationPlan } from "./campus3dStationVolume.js";
import { IVY, IVORY, FOLDED_SOFFIT, GLAZING, CURTAIN, ROOF } from "./campus3dSunMaterials.js";
import { toXY } from "./campus3dFeatures.js";

function palette(night) {
  const swatch=(r,g,b,a=1)=>tintBy([r/255,g/255,b/255,a],1-.72*night);
  return {
    frame:swatch(75,72,65), silver:swatch(161,154,138), lip:swatch(216,211,196),
    rail:swatch(111,108,101), steel:swatch(122,131,131),
    black:swatch(49,51,50), dark:swatch(37,40,38), edge:swatch(203,198,181),
    glass:swatch(79,100,106,CURTAIN), pane:swatch(89,107,113,GLAZING),
    stone:swatch(149,154,145,ROOF), membrane:swatch(113,120,115,ROOF),
    pot:swatch(161,149,124), soil:swatch(72,68,51),
    leaf:(color,weight)=>swatch(...color,(IVY+weight)/255),
    swatch
  };
}

function seeded(id) {
  let q=Math.imul(id+457,15731)>>>0;
  return ()=>{q=(Math.imul(1664525,q)+1013904223)>>>0;return q/4294967296;};
}

// Each patch has an irregular perimeter and folds around three actual
// ridges. Lighter blades catch the sun above a second layer of foliage.
function clump(m,w,rnd,x,h,rx,rz,d,amount,density,c) {
  const a=rnd()-.5, drift=rx*a*.58;
  const at=(u,v,k)=>w.pt(x+u*rx+v*drift,d+amount*k,h+v*rz);
  const branch=[at(-.87,-.33,.51),at(-.28,-.95,.27),at(.62,-.82,.36),
    at(1,.01,.3),at(.58,.77,.37),at(-.22,1,.31),at(-.94,.46,.23)];
  const p=at(.04,a*.38,1);
  for(let j=0;j<branch.length;j++) {
    const col=tintBy(c,(j<3?.805:1.06)*(.856+.23*rnd()));
    col[3]=(IVY+density)/255;
    const u=branch[j],v=branch[(j+1)%branch.length];
    m.vert(u[0],u[1],w.n,col);
    m.vert(v[0],v[1],w.n,col);
    m.vert(p[0],p[1],w.n,col);
  }
}

const vines=[[77,92,43],[75,91,51],[95,102,45],[54,77,49],[83,95,59],[104,96,44],[101,77,47]];
// Twining stems on the wire screen. Dense portions have a continuous
// second growth behind them, while clear bays expose the hospital glass.
function screen(m,w,p,spec) {
  const {band,face,length:L}=w;
  const {seed,low,top,dense,railTop=top,depth=.69,base=false}=spec;
  const rnd=seeded(seed),dy=depth,small=L<3;
  const count=Math.max(1,Math.round(L/1.395));
  const pick=(amount=.5)=>p.leaf(vines[Math.floor(rnd()*(amount>.7?5:vines.length))],3);
  if(!base) {
    // Rows of bronze-coloured structural rails one layer behind the cables.
    for(let k=0;k<=count;k++) {
      const x=.06+(L-.12)*k/count;
      band(x-.045,x+.045,low,railTop,dy-.164,dy-.02,p.frame);
      face(x-.039,x-.014,low,railTop,dy-.012,p.rail);
    }
    for(let h=low+.172;h<railTop;h+=1.793)band(0,L,h,h+.062,dy-.134,dy-.025,p.frame);
    band(0,L,railTop-.158,railTop,dy-.27,dy+.096,p.silver);
    // 15–20 cm wire spacing. Build as slender fins, not printed stripes.
    const cables=Math.ceil(L/.179);
    for(let i=0;i<cables;i++) {
      const x=(i+.5)*L/cables;
      face(x-.0059,x+.0059,low,railTop-.09,dy+.038,p.frame);
    }
  }
  const bins=base?[low]:[5.12,9.13,12.69,16.31,19.87,23.44].filter(z=>z+.06<railTop&&z>=low&&z<top);
  for(let j=0;j<bins.length;j++) {
    const z=bins[j], end=Math.min(bins[j+1]??top,top);
    if(!base) {
      band(0,L,z-.18,z+.057,dy-.299,dy+.137,p.pot);
      band(0,L,z+.027,z+.068,dy+.131,dy+.174,p.lip);
      band(0,L,z-.203,z-.177,dy-.074,dy+.142,p.frame);
      band(.037,L-.037,z+.058,z+.093,dy-.22,dy+.11,p.soil);
      for(let k=0;k<count;k++) {
        const x=(k+.5)*L/count;
        band(x-.052,x+.052,z-.144,z-.04,0,dy-.227,p.rail);
      }
    }
    if(end-z<.16)continue;
    const widthStep=dense?.63:.46;
    const cols=Math.max(1,Math.round(L/widthStep));
    for(let k=0;k<cols;k++) {
      const x=(k+.5)*L/cols;
      const progress=x/L;
      const limit=14.9+3.24*Math.cos(progress*4.6);
      const thick=typeof dense==="function" ? z+.35<dense(x,progress) :
        (dense===true || (typeof dense==="number" && progress<dense)) &&
        (base || z+Math.min(1.97,(end-z)/2)<limit);
      const a=thick?.91:
        Math.max(.034,.258+.273*Math.cos(.747*x+seed+j*.82)+.217*rnd()-.039*j);
      const amount=small?Math.max(.41,a):a;
      const d0=dy+.092+rnd()*.057;
      if(thick) {
        const lo=z+(base?0:.033);
        const upper=Math.max(lo+.1,end-.073);
        const b=.68+.18*rnd();
        face(Math.max(0,k*L/cols-.017),Math.min(L,(k+1)*L/cols+.017),lo,upper,dy+.031,
          tintBy(p.leaf([41,51,31],4),b),tintBy(p.leaf([52,66,36],4),b));
      }
      const grow=Math.min(end-z,thick?end-z:(end-z)*(.49+1.55*rnd())*amount+.038);
      if(!thick && j>0 && rnd()>.24+amount*1.18)continue;
      const steps=Math.max(1,Math.ceil(grow/(thick?.59:.48)));
      const offset=(rnd()-.5)*.17;
      for(let r=0;r<steps;r++){
        if(!thick && r>0 && rnd()>.55+amount)continue;
        const u=(r+.45)/steps;
        const zz=z+grow*u;
        const xx=x+Math.sin(u*6.283+progress*19.)*(.06+u*.139)+offset;
        const rx=thick?.47+.26*rnd():.143+.204*rnd();
        const rz=thick?.453+.202*rnd():Math.min(.404,.207+.22*rnd());
        if(!thick)w.brace(x,z+.093,xx,zz,dy+.07,.009,.015,p.soil);
        const leaf=pick(amount);
        clump(m,w,rnd,Math.max(.124,Math.min(L-.123,xx)),zz,rx,rz,d0,.076+.159*rnd(),thick?3:1,
          thick?tintBy(leaf,.725+.235*rnd()):leaf);
      }
      if(!base && j<3 && rnd()<.62)
        clump(m,w,rnd,x,z+.185,.267+.16*rnd(),.185+.337*rnd(),dy+.15,.104,2,pick());
    }
  }
}

// Under the trellis the continuous glazing has an aluminium pressure cap,
// dark returns at the slab and a lighter reflection at the upper edge.
function windows(w,p,top,screened,low=4.84,atrium=false) {
  const L=w.length,bays=Math.max(1,Math.round(L/1.262));
  const rows=Math.max(1,Math.round((top-low)/3.64));
  for(let j=0;j<rows;j++){
    const a=low+(top-low)*j/rows,b=low+(top-low)*(j+1)/rows;
    w.face(0,L,a,b,.018,p.frame);
    for(let k=0;k<bays;k++) {
      const x=k*L/bays,y=(k+1)*L/bays;
      const gain=.82+.04*((k+3*j)%5);
      // At the station end the bright roof of the long atrium reads
      // through the outer glass, with paired transoms and a catwalk.
      if(atrium) {
        const glass=p.swatch(152,158,161,GLAZING);
        w.face(x+.04,y-.038,a+.473,b-.202,.03,tintBy(glass,gain*.528),tintBy(glass,gain*1.35));
        for(const h of [a+.739,b-1.086,b-.919]) w.face(x,y,h,h+.052,.045,p.frame);
        const m=(x+y)/2;
        w.face(m-.025,m+.025,a+.47,b-.192,.051,p.rail);
      } else {
        w.face(x+.04,y-.038,a+.473,b-.202,.03,tintBy(p.glass,gain*.539),tintBy(p.glass,gain*1.24));
      }
      w.band(x+.009,x+.058,a+.272,b-.022,.031,.1,screened?p.frame:p.silver,false);
    }
    w.band(0,L,a+.207,a+.439,.016,.115,p.rail);
    w.face(0,L,b-.66,b-.611,.049,p.frame);
    w.band(0,L,b-.203,b-.034,.02,.19,p.edge);
  }
}

// Stepped green ribbons visible to the north of the glazed atrium.
// Starting and ending stations follow the photographed set-backs. Thin
// bands of private garden partitions stop short of the planting.
function garden(m,w,p,z,x0,y0,x1,y1,width,seed,partitions=true) {
  const rng=seeded(seed),a=w.at(x0,y0),b=w.at(x1,y1);
  const strip=wallFrame(m,a,b,-1,z);
  const L=strip.length, {band,at}=strip;
  const half=width*.5;
  band(0,L,.004,.134,-half,half,p.soil);
  for(let side of [-half,half])band(-.05,L+.05,.012,.246,side-.062,side+.062,p.edge);
  if(partitions) {
    const n=Math.round(L/3.41);
    for(let j=0;j<n;j++) {
      const s=j*L/n,e=(j+1)*L/n;
      const d=.87+1.12*rng();
      band(s,e,.133,.15,-half,-half+d,p.swatch(77,79,70));
      band(s,e,.15,1.488,-half,-half+.091,p.edge);
      band(s,s+.092,.15,1.478,-half+.091,-half+d,p.silver);
      band(s,s+.107,1.478,1.51,-half,-half+d,p.lip);
    }
  }
  const colors=[[69,87,46],[98,108,44],[81,101,53],[109,121,63],[73,94,52],[56,93,66],[122,100,50]];
  for(let j=0;j<Math.floor(L*(partitions?width-1.89:width)*.69);j++){
    const s=.51+rng()*(L-1.02);
    const t=(partitions?1.88:0)-half+.34+rng()*(width-.68-(partitions?1.88:0));
    const rx=.45+.65*rng(),h=.47+rng()*1.23,wide=5;
    const base=at(s,t),q=z+h;
    const col=p.leaf(colors[Math.floor(rng()*colors.length)],4);
    const edge=Array.from({length:wide},(_,k)=>{
      const a=2*Math.PI*k/wide;
      return [at(s+Math.cos(a)*rx,t+Math.sin(a)*rx),z+.136+.06*rng()];
    });
    for(let k=0;k<wide;k++) {
      const [u,b0]=edge[k],[v,b1]=edge[(k+1)%wide];
      const dx=u[0]-base[0],dy=u[1]-base[1],len=Math.hypot(dx,dy,.98);
      const n=[dx/len,dy/len,.98/len];
      m.vert(u,b0,n,tintBy(col,.65));m.vert(v,b1,n,tintBy(col,.68));m.vert(base,q,n,tintBy(col,1.32));
    }
  }
}

function glassRoof(m,w,p,start,end,y,width,z,rise) {
  const rows=Math.ceil((end-start)/1.48);
  const u=w.at(start,y),v=w.at(end,y);
  const side=wallFrame(m,u,v,-1,z), L=side.length;
  const a=side.pt(0,0,.025),b=side.pt(L,0,.025),c=side.pt(L,width,rise),d=side.pt(0,width,rise);
  m.quad([a,b,c,d],null,p.pane);
  for(let i=0;i<=rows;i++) {
    const x=i*L/rows;
    const k=Math.min(L-.029,Math.max(.029,x));
    m.quad([side.pt(k-.029,0,.059),side.pt(k+.029,0,.059),
      side.pt(k+.029,width,rise+.038),side.pt(k-.029,width,rise+.038)],null,p.lip);
  }
  for(let j=1;j<4;j++) {
    const t=width*j/4,h=.046+j*(rise-.025)/4;
    side.band(0,L,h-.065,h,t-.033,t+.033,p.silver);
  }
  side.band(0,L,0,rise,width-.04,width+.02,p.rail);
  for(const x of [0,L]) {
    const n=x===0?[-w.n[1],w.n[0],0]:[w.n[1],-w.n[0],0];
    const r=side.pt(x,width,0),t=side.pt(x,width,rise);
    m.quad([side.pt(x,0,0),r,t,side.pt(x,0,.032)],n,p.rail);
  }
}

function plantEnclosure(m,ring,p,g,f) {
  const w=wallFrame(m,ring[0],ring[1],-1,g);
  const W=w.length,D=Math.hypot(ring[3][0]-ring[0][0],ring[3][1]-ring[0][1]),z=f.height;
  w.band(-.035,W+.035,z-.024,z+.056,-.035,D+.035,p.lip);
  const louvers=wallFrame(m,ring[0],ring[1],1,g);
  louvers.face(.123,W-.123,f.base+.21,z-.135,.021,p.black);
  const n=Math.round((z-f.base-.36)/.165);
  for(let i=0;i<n;i++) {
    const h=f.base+.215+i*(z-f.base-.36)/n;
    louvers.face(.112,W-.112,h,h+.061,.034,p.silver);
  }
  if(D>1.38) {
    const count=Math.floor(W/1.27);
    for(let j=0;j<count;j++) {
      const x=W*(j+.5)/count;
      w.band(x-.503,x+.503,z+.052,z+.131,D/2-.48,D/2+.48,p.steel);
      w.band(x-.435,x+.435,z+.13,z+.165,D/2-.417,D/2+.417,p.black,false);
      for(let i=0;i<6;i++)w.band(x-.399,x+.405,z+.162,z+.183,D/2-.381+i*.137,D/2-.334+i*.137,p.rail,false);
    }
  }
}

function stationCrown(m,w,p,{planeText,textWidth}) {
  const L=w.length;
  const white=p.swatch(248,248,236);
  // Western return of the freestanding roof sign. Open steelwork is
  // visible between strokes, including the smaller Latin inscription.
  for(const z of [21.14,22.31,22.82,23.53,24.45])
    w.band(0,L,z,z+.083,.521,.807,p.rail);
  for(let k=0;k<=6;k++) {
    const s=.074+k*(L-.15)/6;
    w.band(s-.05,s+.05,20.68,24.57,-.493,-.401,p.rail);
    for(const z of [21.18,22.346,24.448])w.band(s-.049,s+.049,z,z+.071,-.49,.654,p.frame);
  }
  const N=w.n, U=[-N[1],N[0],0];
  const plane={P:(x,y,d)=>w.pt(x,.838+d,y),N,U,V:[0,0,1]};
  for(const [str,z,h,gap] of [["東急病院",23.149,.898,.109],["TOKYU HOSPITAL",22.517,.361,.058]]) {
    const opt={gap,d0:.017,d1:.119,stroke:.093};
    const a=(L-textWidth(str,h,opt))/2;
    planeText(m,plane,str,a,z,h,opt,white,p.frame);
  }
}

function stationCanopy(m,at,p,g,f) {
  const west=wallFrame(m,at(0,6.4),at(0,5.4),1,g);
  const {band,face}=west;
  const {depth:d,fold:jointAt,end,bays}=entranceCanopy(f);
  const length=6.4-end;
  // S__47104006, 13 and 16. Each panel closes the void between a
  // projecting fascia, the soffit and the shallow pitched metal roof.
  const section=[[.03,4.686],[d,4.61],[d+.006,4.49],[jointAt,f.stationWestEntry?4.452:4.113],[.03,4.527]];
  const joint=p.swatch(97,89,80);
  const skin=[p.rail,p.swatch(225,222,210),p.swatch(207,199,186),p.swatch(149,144,134,FOLDED_SOFFIT),p.frame];
  const fold=(x,y,j,col,drop=0)=>{
    const [d0,z0]=section[j], [d1,z1]=section[(j+1)%section.length];
    const h=z1-z0,d=d1-d0,k=Math.hypot(h,d);
    const n=[-h*west.n[0]/k,-h*west.n[1]/k,d/k];
    m.quad([west.pt(x,d0,z0-drop),west.pt(y,d0,z0-drop),
      west.pt(y,d1,z1-drop),west.pt(x,d1,z1-drop)],n,col);
  };
  for(let j=0;j<5;j++)fold(.002,length-.008,j,skin[j]);
  for(const x of [0,length-.01]) {
    const v=section.map(([d,z])=>west.pt(x,d,z));
    const n=[west.n[1],-west.n[0],0].map(k=>x?k:-k);
    m.quad([v[0],v[1],v[2],v[3]],n,p.silver);
    for(const k of [3,4,0])m.vert(v[k][0],v[k][1],n,p.silver);
  }
  band(.003,length-.006,4.492,4.626,d-.006,d+.029,p.lip);
  for(let i=0;i<=bays;i++) {
    const x=.061+i*(length-.15)/bays;
    fold(x,x+.016,2,joint,.006);
    band(x-.027,x+.055,section[3][1]-.062,section[3][1]+.011,jointAt-.034,jointAt+.063,p.rail);
  }
  if(f.stationWestEntry){
    // A recessed channel, hangers and a shallow reveal behind each panel.
    band(.04,length-.01,4.435,4.461,jointAt-.042,jointAt+.036,p.frame);
    band(5.29,9.235,4.618,4.659,d-.183,d+.001,p.frame);
    band(14.76,16.039,2.56,3.297,.87,1.395,p.frame);
  }
  // Lintel above the entrance and the upper course of rectangular tiles.
  band(.04,13.78,3.449,4.907,-.371,.083,p.swatch(156,147,133,IVORY));
  for(let j=0;j<6;j++){
    const x=.057+2.46*j;
    face(x,x+.014,3.484,4.715,.092,p.rail);
  }
  band(.045,13.809,3.404,3.477,-.41,.163,p.rail);
  band(2.3,10.87,3.393,3.429,-.314,.085,p.lip);
}

function southScreen(m,at,p,g) {
  const w=wallFrame(m,at(27.43,-21.012),at(119.83,-20.96),1,g);
  const {band,face,length:L}=w;
  band(.01,L,.019,.592,.033,.416,p.rail);
  for(let i=0;i<66;i++) {
    const x=.16+1.394*i;
    if(i%6!==5)face(x,x+1.303,2.448,3.413,.043,p.pane);
    band(x,x+.057,.482,4.869,.403,.512,p.frame);
    for(let j=0;j<6;j++)face(x+.15+.207*j,x+.164+.207*j,.591,4.789,.449,p.rail);
  }
  for(const h of [.643,2.289,3.636,4.676])band(.06,L,h,h+.068,.302,.543,p.rail);
  const rng=seeded(4112);
  for(let k=0;k<173;k++){
    const s=.14+k*.527,h=.47+1.84*rng();
    clump(m,w,rng,s,.53+h*.416,.36,h*.53,.45,.16,2,p.leaf(vines[k%5],2));
  }
}

export function hospitalTexture(m,f,ring,g,night,letters) {
  const p=palette(night);
  if(f.stationUnit!=null)return plantEnclosure(m,ring,p,g,f);
  const {at}=stationPlan(f.groundRef,toXY);
  const roof=wallFrame(m,at(0,0),at(1,0),-1,g);
  const edge=i=>wallFrame(m,ring[i],ring[(i+1)%ring.length],1,g);
  if(f.stationBase) {
    if(f.id==="stn-green"){
      for(const i of [0,1,2]){
        const w=edge(i);
        if(f.stationWestEntry && i<2)w.face(0,w.length,.047,4.848,.026,p.swatch(42,52,31));
        screen(m,w,p,{seed:350+i,low:.21,top:4.964,dense:true,base:true,depth:.024});
        w.band(0,w.length,1.94,2.056,.169,.319,p.pot);
        w.band(0,w.length,.008,.31,.002,.179,p.soil);
      }
      if(f.stationWestEntry){
        const side=wallFrame(m,at(1.25,-7.5),ring[0],1,g);
        side.face(0,side.length,.049,4.552,.018,p.swatch(38,48,29));
        screen(m,side,p,{seed:349,low:.103,top:4.568,dense:true,base:true,depth:.017});
        side.band(0,side.length,1.94,2.056,.158,.279,p.pot);
      }
    }
    if(f.id==="stn-north"){
      garden(m,roof,p,g+f.height,8.79,19.32,59.77,19.16,3.178,139,false);
      if(f.stationApron)stationCanopy(m,at,p,g,f);
    }
    if(f.id==="stn-south")southScreen(m,at,p,g);
    return;
  }
  const z=f.height,id=f.stationTerrace;
  const glazing=(i,dense,seed,railTop=z,vines=railTop-.079)=>{
    const a=typeof i==="number"?edge(i):i;
    windows(a,p,z,true,4.84,[14,15,16].includes(seed));
    screen(m,a,p,{seed,low:4.89,top:vines,dense,railTop});
  };
  const row=(i,low=4.84)=>windows(edge(i),p,z,false,low);
  // Fine metal cap on the perimeter.
  for(let i=0;i<ring.length;i++){
    const a=edge(i);
    a.band(0,a.length,z-.064,z+.276,-.13,.025,p.rail);
    a.band(0,a.length,z+.27,z+.315,-.141,.052,p.lip);
  }
  if(id==="tower"){
    const split=at(-.05,-9.45);
    glazing(wallFrame(m,ring[0],split,1,g),()=>20.72,9,20.79);
    const crown=wallFrame(m,split,ring[1],1,g);
    glazing(crown,(_,t)=>17.88+3.1*Math.sin(5.3*t),10,24.62,20.64);
    stationCrown(m,crown,p,letters);
    glazing(1,true,11,24.62,20.61);
    glazing(2,.298,12,24.62,20.97);
    glazing(5,()=>20.81,13,20.81);
    row(3,17.61);
    row(4,17.39);
    glassRoof(m,roof,p,.21,85.57,-9.82,4.068,z,.96);
    // Long maintenance walkway and high screen between the plant and street.
    roof.band(2.64,85.31,z+.022,z+.14,-20.36,-19.74,p.silver);
    for(let i=0;i<29;i++) {
      const x=2.73+i*2.921;
      roof.band(x,x+.105,z,24.61,-20.28,-20.18,p.rail);
    }
    for(const h of [21.148,22.374,24.5])roof.band(2.73,84.62,h,h+.073,-20.265,-20.206,p.silver);
  } else if(id==="lowEast"){
    glazing(0,false,45,20.36);
    row(1);row(2,13.19);
    glassRoof(m,roof,p,88.1,118.9,-9.83,3.958,z,.79);
  } else if(id==="clerestory"){
    glazing(3,(_,t)=>7.9+21*t,14);
    row(2,13.19);
    glassRoof(m,roof,p,.29,94.42,-5.367,4.703,z,1.932);
  } else if(id==="gallery"){
    glazing(ring.length-1,(_,t)=>t>.938?11.93:0,15);
    row(3);
    for(const i of [5,6,7,8,9])row(i,9.61);
    garden(m,roof,p,g+z,2.79,4.03,50.46,3.776,6.73,132);
    garden(m,roof,p,g+z,53.13,3.5,64.69,3.437,5.18,133);
    garden(m,roof,p,g+z,65.4,3.44,78.27,3.2,5.169,134);
    glassRoof(m,roof,p,4.39,61.45,-.247,.869,z,.217);
    glassRoof(m,roof,p,95.056,118.87,-5.22,5.042,z,.842);
  } else if(id==="north"){
    glazing(ring.length-1,false,16);
    for(const i of [6,7,8,9,10,11])row(i);
    garden(m,roof,p,g+z,4.6,12.337,58.77,11.842,6.1,167);
    garden(m,roof,p,g+z,60.44,11.18,65.86,10.907,5.11,133);
    garden(m,roof,p,g+z,76.27,9.49,94.17,8.85,4.017,152);
    garden(m,roof,p,g+z,96.09,5.83,116.63,4.09,6.276,153);
  }
}
