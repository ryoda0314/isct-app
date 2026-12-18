// 創立70周年記念講堂。南西の雁行窓と透かし積み、舞台の反射壁と照明。
import { foldedScreenBays, toXY } from "./campus3dFeatures.js";
import { hallFrame, auditoriumLighting, stageReflector as reflector, galleryAisles, galleryBlocks, galleryRiser, stageReveal, rakeBays } from "./campus3dAuditoriumPlan.js";
import { PAN_AXIS, PAN_DROP, PAN_MATERIAL, panSection } from "./campus3dSeatPan.js";

const up = [0, 0, 1], down = [0, 0, -1];
// The fourth component indexes a material. Interpolating it between
// the concrete and a dark glass swatch produced spurious window patterns.
const mix = (a,b,t) => [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]];
const noise = (i,j) => { const v=Math.sin(i*31.7+j*67.1)*15731.7; return v-Math.floor(v); };
const material=(c,id)=>[c[0],c[1],c[2],id/255];

// s は最初の辺に沿う距離、d はその右側（表）への距離。
function wallPlane(a,b) {
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const u=[(b[0]-a[0])/length,(b[1]-a[1])/length], n=[u[1],-u[0],0];
  const xy=(s,d) => [a[0]+u[0]*s+n[0]*d,a[1]+u[1]*s+n[1]*d];
  return {length,u,n,xy,P:(s,d,z)=>[xy(s,d),z]};
}

function block(m,F,a,b,l,r,lo,hi,color) {
  m.prism([F.xy(a,l),F.xy(b,l)],[F.xy(a,r),F.xy(b,r)],[lo,lo],[hi,hi],
    {top:color,side:color,bottom:color},{bottom:true});
}

// 一つの素焼きブロックに、円と菱形の穴が並ぶ。表・裏・穴の小口を同じ輪郭で結ぶ。
function clayCourse(m,F,lo,hi,thickness,row,bay,clay,shade) {
  const {length,P,n,u}=F, half=thickness/2;
  for (let col=0;col<2;col++) {
    const w=(length-.046)/2, h=hi-lo, mid=.023+(col+.5)*w, z=(lo+hi)/2;
    const round=(col+row)%2===0, radius=Math.min(w*.345,h*.371);
    const holeZ=z+(col===0 ? -.012 : .012);
    const face=mix(clay,shade,.04+.24*noise(row,bay));
    const bore=mix(face,shade,.64), back=mix(face,shade,.26);
    const sectors=round ? 16 : 8;
    const points=Array.from({length:sectors},(_,i)=>{
      const a=i*2*Math.PI/sectors, x=Math.cos(a), y=Math.sin(a), boxScale=1/Math.max(Math.abs(x),Math.abs(y));
      const r=round ? radius : radius*1.12/(Math.abs(x)+Math.abs(y));
      return {outside:[mid+w*x*boxScale/2,z+h*y*boxScale/2],hole:[mid+r*x,holeZ+r*y]};
    });
    const at=([s,z],d)=>P(s,d,z);
    for(let i=0;i<points.length;i++) {
      const a=points[i], b=points[(i+1)%points.length], loop=[a.outside,b.outside,b.hole,a.hole];
      m.quad(loop.map(q=>at(q,half)),n,face);
      m.quad(loop.map(q=>at(q,-half)),[-n[0],-n[1],0],back);
      const ds=b.hole[0]-a.hole[0], dz=b.hole[1]-a.hole[1], len=Math.hypot(ds,dz);
      const inward=[-u[0]*dz/len,-u[1]*dz/len,ds/len];
      m.quad([at(a.hole,half),at(b.hole,half),at(b.hole,-half),at(a.hole,-half)],inward,bore);
    }
  }
}

export function addFoldedScreen(m,p,g0,look) {
  const bottom=g0+Math.min(...p.zs), top=g0+Math.max(...p.zs);
  const clay=mix([.77,.49,.35,1],look.redBrick,.18), shade=mix(clay,look.dark,.55);
  const fin=mix(look.glazed,look.frame,.48), metal=mix(look.frame,look.mullion,.60);
  for(const [i,[a,b,c]] of foldedScreenBays(p).entries()) {
    const F=wallPlane(a,b), {P,length:L,n}=F;
    const returnFace=wallPlane(b,c);
    block(m,returnFace,-.018,returnFace.length+.018,-.026,.026,bottom,top,fin);
    if(p.kind==="clayScreen") {
      const rows=18, pitch=(top-bottom)/rows;
      for(let j=0;j<rows;j++) {
        const at=bottom+j*pitch;
        clayCourse(m,F,at+.004,at+pitch-.004,p.thickness,j,i,clay,shade);
        block(m,F,.018,L-.018,-p.thickness*.44,p.thickness*.44,at-.004,at+.004,shade);
      }
      for(const s of [0,L-.024]) block(m,F,s,s+.024,-.055,.055,bottom,top,fin);
    } else {
      // The cast glass gets darker under the eave and lighter towards the projecting sill.
      const low=mix(look.glazed,look.frost[1],.46);
      const high=mix(look.frame,look.glass[0],.54-.18*noise(i,3));
      m.quadColors([P(0,0,bottom),P(L,0,bottom),P(L,0,top),P(0,0,top)],n,[low,low,high,high]);
      for(const s of [0,L-.024]) block(m,F,s,s+.024,-.028,.045,bottom,top,metal);
      for(const t of [0,.22,.53,1]) {
        const z=bottom+(top-bottom)*t;
        block(m,F,0,L,-.025,.043,z-.018,z+.018,metal);
      }
    }
  }
}

export function addFaceBrick(m,p,g0,look) {
  const F=wallPlane(...p.coords.slice(0,2).map(toXY));
  const lo=g0+Math.min(...p.zs), hi=g0+Math.max(...p.zs), d=p.thickness/2+.004;
  const red=mix([.65,.36,.25,1],look.redBrick,.22), fired=mix(red,look.dark,.28);
  const width=.226, height=.079;
  for(let row=0;lo+row*height+.006<hi;row++) {
    const shift=(row%2)*width/2, z=lo+row*height+.004, h=Math.min(z+height-.009,hi);
    for(let col=0;col*width-shift<F.length;col++) {
      const a=Math.max(.001,col*width-shift+.004), b=Math.min(F.length-.001,(col+1)*width-shift-.004);
      if(b<=a) continue;
      const tone=noise(col,row), tint=mix(red,fired,tone*tone*.92);
      m.quad([F.P(a,d,z),F.P(b,d,z),F.P(b,d,h),F.P(a,d,h)],F.n,tint);
    }
  }
}

export function addBoardForm(m,p,g0,look) {
  const F=wallPlane(...p.coords.slice(0,2).map(toXY)), lo=g0+Math.min(...p.zs), hi=g0+Math.max(...p.zs);
  const front=p.thickness/2+.003, stone=mix(look.glazed,look.graniteDark,.29), dark=mix(stone,look.dark,.36);
  for(let row=0;lo+row*.15<hi;row++) {
    const z=lo+row*.15, h=Math.min(hi,z+.15);
    for(let col=-1;col*2.4<F.length;col++) {
      const shift=(row%3)*.8, a=Math.max(0,col*2.4+shift), b=Math.min(F.length,(col+1)*2.4+shift-.005);
      if(b<=a || h-z<.008) continue;
      const color=mix(stone,dark,.12+.19*noise(col,row)+.13*(row%12===0));
      m.quadColors([F.P(a,front,z+.003),F.P(b,front,z+.003),F.P(b,front,h-.003),F.P(a,front,h-.003)],
        F.n,[color,color,mix(color,stone,.14),mix(color,dark,noise(col,2)*.16)]);
    }
  }
  for(let s=.46;s<F.length;s+=.92) for(let z=lo+.43;z<hi;z+=.91) {
    const points=Array.from({length:8},(_,i)=>F.P(s+.021*Math.cos(i*Math.PI/4),front+.003,z+.021*Math.sin(i*Math.PI/4)));
    for(let i=1;i<7;i++) for(const v of [points[0],points[i],points[i+1]]) m.vert(...v,F.n,dark);
  }
}

export function addBarrelSeams(m,arch,g0,hAt,look) {
  const F=wallPlane(...arch.coords.map(toXY)), count=Math.max(1,Math.round(F.length/arch.seamPitch));
  const color=mix(look.redPanel,look.graniteDark,.44), steps=2*(arch.n||16);
  for(let i=0;i<=count;i++) {
    const s=i*F.length/count, w=.020, left=[],right=[],lo=[],hi=[];
    for(let j=0;j<=steps;j++) {
      const d=arch.half*(2*j/steps-1), p=F.xy(s,d), z=g0+hAt(p);
      left.push(F.xy(s-w,d)); right.push(F.xy(s+w,d)); lo.push(z-.004); hi.push(z+.039);
    }
    m.prism(left,right,lo,hi,{top:color,side:color});
  }
}

// 舞台背面の五連の反射壁。平面の出入りと、見上げたときの弧形の上端を両方作る。
export function addAcousticShell(m,ring,lo,hi,T) {
  const F=wallPlane(ring[0],ring[1]), {P,length}=F;
  const depth=Math.max(.08,Math.hypot(ring[3][0]-ring[0][0],ring[3][1]-ring[0][1]));
  const bay=length/5, cells=12, rows=Math.ceil((hi-lo)/.34);
  const shift=s=>Math.sin(Math.PI*s), relief=s=>.124+(depth-.124)*shift(s);
  const crown=s=>hi-.60+.54*shift(s), stone=T("#c3b79e"), seam=T("#867865");
  // Existing 300 mm wall comes forward to s≈−31.05, inside the old
  // troughs of the arc. Leave both the lining and the stone in front
  // of it, with the walnut backing 29 mm behind the shallowest stone.
  block(m,F,0,length,.072,.095,lo,hi+.35,T("#392b24"));
  for(let k=0;k<5;k++) for(let i=0;i<cells;i++) {
    const a=i/cells, b=(i+1)/cells, x=(k+a)*bay, y=(k+b)*bay, d=relief(a), e=relief(b);
    for(let j=0;j<rows;j++) {
      const base=lo+j*.34, next=base+.34;
      const z=Math.min(base,crown(a)), h=Math.min(base,crown(b));
      const z1=Math.min(next,crown(a)), h1=Math.min(next,crown(b));
      if(z1<=z && h1<=h) continue;
      // p.28 の反射壁は縦目地も上下にそろう。弧の接続部にも目地の色を残す。
      const tint=mix(stone,seam,.04+.28*(1-shift((a+b)/2))+.18*noise(k*4+Math.floor(i/4),j));
      m.quad([P(x,d,z),P(y,e,h),P(y,e,h1),P(x,d,z1)],null,tint);
      if(j && base<Math.min(crown(a),crown(b))) m.quad([P(x,d+.002,z),P(y,e+.002,h),P(y,e+.002,h+.009),P(x,d+.002,z+.009)],null,seam);
      if(i%4===0) {
        const x1=x+.012, d1=d+.012*(e-d)/(y-x);
        m.quad([P(x,d+.004,z),P(x1,d1+.004,z),P(x1,d1+.004,z1),P(x,d+.004,z1)],F.n,seam);
      }
    }
    m.quad([P(x,.095,crown(a)),P(y,.095,crown(b)),P(y,e,crown(b)),P(x,d,crown(a))],up,seam);
  }
}

export function addRakedCarpet(m,r,z,[a,b],carpet,side){
  const lo=z+a,hi=z+b;
  rakeBays(r,(p,q,s,t)=>m.quad([[p,lo],[q,hi],[s,hi],[t,lo]],null,carpet));
  // The rings join along the entire curved edge. Only the two
  // exposed ends need a side. There is no riser across the aisle.
  for(const i of [0,r.length/2-1]){
    const p=r[i],q=r[r.length-1-i];
    m.quad([[p,z],[q,z],[q,hi],[p,lo]],null,side);
  }
}

// The light apron below the wooden lip follows the surveyed stage edge,
// including its bow. The two end returns must stay clear of the stairs.
export function addStageFront(m,r,lo,hi,T,it) {
  const skirt=T("#cec1b2"), lip=T("#75492c"), edge=T("#ad7c4f");
  if(it.stageTread){
    const F=wallPlane(r[0],r[1]);
    block(m,F,.008,F.length-.008,-.022,.022,hi-.031,hi+.002,edge);
    block(m,F,.008,F.length-.008,-.036,-.018,hi,hi+.003,lip);
    return;
  }
  if (r.length<6 || hi-lo<.21) return;
  const k=it.recessedStairs?3:1;
  for(let i=k;i<r.length-k-1;i++) {
    const a=r[i],b=r[i+1], F=wallPlane(a,b);
    const {length:L}=F;
    if(L<.005) continue;
    block(m,F,0,L,-.015,.01,lo,hi-.068,skirt);
    block(m,F,0,L,-.018,.019,hi-.068,hi-.03,lip);
    block(m,F,0,L,-.001,.025,hi-.03,hi-.001,edge);
  }
  if(it.recessedStairs){
    for(const i of [2,r.length-4]){
      const F=wallPlane(r[i],r[i+1]);
      block(m,F,.001,F.length,-.029,.015,hi-.052,hi-.021,lip);
      block(m,F,.001,F.length,-.052,.018,hi-.021,hi+.002,edge);
      block(m,F,.001,F.length,-.063,-.052,hi,hi+.003,lip);
    }
  }
}

// 舞台両袖の石張り。反射壁へ絞られる実際の壁の向きに石の通し目地を合わせる。
export function addStageWing(m,ring,lo,hi,T,cheek=false) {
  const F=wallPlane(ring[0],ring[1]), {length:L,P,n}=F;
  const stone=T("#c5b9a0"), joint=T("#958873");
  // 奥から緩やかに上がる石の袖壁。左右では定義線の向きが逆。
  const reverse=F.u[0]<0;
  const a=L*(reverse ? .05 : .43),b=L*(reverse ? .57 : .95),top=lo+(reverse?1.9:2.41);
  const w=(b-a)/4,x2=b-w*1.233;
  // p.8 looks across a dark opening left of the controls. The old
  // upstream jamb cut through that sight line, even with the camera
  // 8 cm inside the plan. Recess the reveal upstage, within this wing.
  const x1=reverse?a+w*.217:L*.323;
  // Rear view 43967_..._900.jpg and manual p.8. Leave the two
  // displaced leaves on stage left recessed. Preserve the closed room
  // boundary behind them. The backstage route is not documented.
  if(reverse)block(m,F,0,L,0,.045,lo,hi,joint);
  else{
    block(m,F,0,x1,0,.045,lo,hi,joint);
    block(m,F,x2,L,0,.045,lo,hi,joint);
    block(m,F,x1,x2,0,.045,top,hi,joint);
  }
  // Above the old diagonal joints the pale return continues to the
  // sides of the timber canopy. The upper shell begins about 10.15 m
  // over the apron. Keep the stone edge below it at both ends.
  const rise=x=>{
    const r=reverse ? L-x : x;
    return cheek ? hi+.055+Math.min(2.05,.972*r) : hi+.06+.357*r;
  };
  const breakX=reverse ? L-2.05/.972 : 2.05/.972;
  const backing=(a,b)=>m.quad([P(a,.045,hi),P(b,.045,hi),P(b,.045,rise(b)),P(a,.045,rise(a))],n,joint);
  if(cheek && breakX>0 && breakX<L){backing(0,breakX);backing(breakX,L);}
  else backing(0,L);
  const face=(x,y,z,h,d,color) => m.quad([P(x,d,z),P(y,d,z),P(y,d,h),P(x,d,h)],n,color);
  for (let row=0;lo+row*.35<hi+2.6;row++) {
    const z=lo+row*.35, h=z+.35;
    for (let col=0;col*.72-.36<L;col++) {
      const a=col*.72-(row%2)*.36, x=Math.max(0,a), y=Math.min(L,a+.72);
      if(y-x>.012 && z+0.01<Math.min(rise(x),rise(y))) {
        const c=mix(stone,joint,.35*noise(col,row));
        const tile=(i,j,low)=>{
          if(j-i>.012 && h-low>.009)m.quad([
            P(i+.005,.059,low+.004),P(j-.005,.059,low+.004),
            P(j-.005,.059,Math.min(h-.004,rise(j))),P(i+.005,.059,Math.min(h-.004,rise(i)))],n,c);
        };
        if(reverse || z>=top || x>=x2 || y<=x1)tile(x,y,z);
        else{
          tile(x,x1,z);tile(x2,y,z);
          tile(Math.max(x,x1),Math.min(y,x2),top);
        }
      }
    }
  }
  // 舞台床に沿う明るい木の腰板と、それを囲う白い方立。
  const surround=T("#bcae94");
  if(!reverse){
    const oak=material(T("#5a301c"),71),end=T("#3c281e"),shadow=T("#1d1310");
    const throat=top-.086;
    block(m,F,x1,x2,.019,.104,throat,top,surround);
    // Header, side reveals, threshold and return in the shadow of the wing.
    block(m,F,x1,x2,-.154,.108,throat-.043,throat,end);
    block(m,F,x1,x2,-.154,.122,lo-.027,lo+.009,oak);
    block(m,F,x1,x2,-.154,.006,lo+.008,lo+.057,end);
    block(m,F,x1,x2,-.028,.012,lo+.045,lo+.062,T("#61402a"));
    for(const x of [x1-.026,x2]){
      block(m,F,x,x+.026,-.154,.117,lo,throat,end);
      block(m,F,x-.009,x+.037,.104,.138,lo,throat,oak);
    }
    face(x1,x2,lo,throat,-.151,shadow);
    face(x1,x2,lo+.16,lo+.848,-.148,T("#211913"));
    face(x1,x2,lo+.87,lo+1.515,-.148,T("#291d14"));
    block(m,F,x1,x2,-.146,-.067,lo+.861,lo+.883,end);
    block(m,F,x2-.38,x2,-.145,-.029,lo+.029,lo+1.31,shadow);
  }
  for(let i=0;i<4;i++) {
    if(!reverse && (i===1 || i===2))continue;
    const x=reverse?a+i*w:i===0?x1-w*.217:x2;
    const y=!reverse && i===0?x1:a+(i+1)*w;
    block(m,F,x,y,.05,.103,lo,top,surround);
    face(x+.043,y-.043,lo+.02,top-.085,.119,material(T(i%2 ? "#8e653f" : "#996c43"),71));
  }
}

export function addAuditoriumSpeaker(m,ring,lo,hi,T,sign) {
  // The fixing returns are square to the timber wall. The speaker
  // between them is aimed into the seats. In DSC06057 we see through
  // the side of the timber casing almost tangentially to the grille.
  let F=wallPlane(ring[0],ring[1]);
  if(sign){
    const H=lo+.59,plank=T("#835339"),rim=T("#583426"),shadow=T("#35261e");
    const d=1.006, mid=F.length*.5;
    const foot=(x,y)=>F.xy(mid+x*sign,y);
    // Taper the shelf behind the grille. From the wing the visible
    // front of the gusset rises from the wall to the timber sill.
    const shelf=(l,r,p,q,lo,hi,c)=>{
      m.prism([foot(-.713,.002),foot(l,p)],[foot(.618,.002),foot(r,q)],
        [lo,lo],[hi,hi],{top:c,side:c,bottom:c},{bottom:true});
    };
    shelf(-.222,.564,d,.562,H-.059,H,plank);
    shelf(-.212,.553,d-.009,.547,H-.086,H-.059,rim);
    const v=(a,i)=>F.P(mid+sign*[.591,.591,-.56][i],.042+a,i===0?lo:H-.08);
    for(const w of [0,.044])for(const i of [0,1,2])
      m.vert(...v(w,i),offset(F.n,w===0?-1:1),w?plank:rim);
    m.quad([v(0,0),v(.044,0),v(.044,2),v(0,2)],null,rim);
    m.quad([v(0,0),v(.044,0),v(.044,1),v(0,1)],null,rim);
    block(m,F,mid-.158,mid+.234,.091,.396,H-.253,H-.078,shadow);
    block(m,F,mid-.137,mid+.216,.396,.405,H-.245,H-.099,T("#191b1f"));
    block(m,F,mid-.034,mid+.092,.406,.408,H-.151,H-.138,T("#77736a"));
    // Independent mount, including the hardware seen through the side.
    const a=sign*.525,c=Math.cos(a),s=Math.sin(a),w=.736;
    const at=(x,y)=>F.xy(mid-.207*sign+x*c+y*s,.232-x*s+y*c);
    const r=[at(-w/2,0),at(w/2,0),at(w/2,.641),at(-w/2,.641)];
    F=wallPlane(r[0],r[1]);
    ring=r;
    lo=H;
    for(const x of [0,w-.054]){
      block(m,F,x,x+.054,.013,.595,lo,lo+.125,plank);
      block(m,F,x,x+.054,.01,.079,lo,hi,plank);
      block(m,F,x+.011,x+.043,.12,.34,lo+.186,hi-.132,T("#141314"));
    }
  }
  const {length:L}=F;
  const depth=Math.hypot(ring[3][0]-ring[0][0],ring[3][1]-ring[0][1]);
  const oak=T("#966b47"), end=T("#68492f"), grille=T("#17191d"), slat=T("#353536");
  // DSC06057.jpg. An open return in a timber surround, a triangular
  // shelf below, and the rounded case projecting beyond the stile.
  block(m,F,0,L,0,.10,lo,hi,oak);
  block(m,F,sign?.118:.06,L-(sign?.118:.06),.10,depth-.101,lo+.10,hi-.09,T("#211e1b"));
  for(const x of [0,L-.06]){
    block(m,F,x,x+.06,depth-.108,depth-.052,lo,hi,oak);
    if(sign)continue;
    // The gusset meets the wall at the bottom of its long edge.
    for(const d of [0,.034]){
      const n=offset(F.u,d>0?1:-1);
      for(const pt of [F.P(x+d,.013,lo-.356),F.P(x+d,.013,lo-.017),F.P(x+d,depth-.043,lo-.017)])
        m.vert(...pt,n,end);
    }
    m.quad([F.P(x,.013,lo-.356),F.P(x+.034,.013,lo-.356),
      F.P(x+.034,depth-.043,lo-.017),F.P(x,depth-.043,lo-.017)],null,T("#4f301d"));
  }
  // The cabinet projects from the sides of the timber casing. Its lower
  // grille curls back towards the shelf (DSC06057, upper left).
  block(m,F,-.012,L+.012,.028,depth-.048,hi-.047,hi+.021,oak);
  const face=(x,t,gap=0)=>F.P(x,depth-.07+.191*Math.sin(2.6*t+.06)+gap,lo+.083+t*(hi-lo-.19));
  for(let i=0;i<24;i++){
    const a=i/24,b=(i+1)/24;
    const l=.069,r=L-.069;
    const cover=mix(grille,slat,.29+.28*Math.sin(4.6*a));
    m.quad([face(l,a),face(r,a),face(r,b),face(l,b)],null,cover);
    m.quad([face(l,a,.002),face(r,a,.002),face(r,a+.003,.002),face(l,a+.003,.002)],F.n,slat);
    for(const x of [l,r]){
      const back=t=>F.P(x,depth-.112,lo+.083+t*(hi-lo-.19));
      m.quad([back(a),face(x,a),face(x,b),back(b)],null,grille);
    }
  }
  block(m,F,-.03,L+.03,.026,depth-.037,lo+(sign?0:-.043),lo+.049,end);
  for(const x of [.066,L-.065]){
    block(m,F,x,x+.003,depth+.01,depth+.039,lo+.717,lo+.82,grille);
    block(m,F,x-.001,x+.004,depth+.013,depth+.032,lo+.726,lo+.809,T("#0f0f0e"));
  }
  block(m,F,L*.475,L*.525,depth+.026,depth+.041,lo+.285,lo+.315,T("#928e7c"));
}

// 木の背板は上へ行くほど後ろに傾く。布張りの表は中央が浅くくぼみ、上縁が丸く回り込む。
export function addAuditoriumSeat(m, xy, width, depth, floor, top, cloth, wood, side, {rowIndex=0,rowSize=1,soles}={}) {
  const [cx,cy]=xy(width*.5,depth*.5);
  const stain=noise(cx,cy);
  cloth=material(mix(cloth,side,.11*stain),73);
  wood=material(mix(wood,side,.12*stain),74);
  const height = top-floor, seat = floor+Math.min(.44,height*.50);
  const arm = floor+Math.min(.62,height*.70);
  const P = (x,y,z) => [xy(x,y),z];
  const rim = material(mix(wood,side,.25),74);
  const trim = material(mix(wood,[.993,.728,.367,1],.55),74);
  const shoe = material([.118,.107,.095],74);
  const steel = material([.392,.389,.399],74);
  const capLight = material([.654,.639,.611],74);
  const capDark = material([.171,.162,.154],74);
  const bevel = material(mix(wood,[.932,.643,.341,1],.39),74);
  const welt = material(mix(cloth,[.914,.634,.466,1],.354),73);
  // Put a pair of joints at the vertical
  // seams. The outside spans describe the rolled shoulders of the pad.
  const joints=[0,.029,.113,.229,.5,.771,.887,.971,1];
  const crossSection = t => {
    const x = width*(.05+.9*t), arch = Math.sqrt(Math.max(0,1-(2*t-1)**2));
    const back = .012+.05*(1-arch), crown = top-.081*(1-arch)-.013*(2*t-1)**2;
    return [
      P(x,.108,seat-.16), P(x,back,crown-.012),
      P(x,back+.022,crown), P(x,back+.066,crown-.023), P(x,.136,seat+.002),
    ];
  };
  const finishes = [wood,bevel,welt,cloth];
  const shadows = [material(mix(wood,side,.56),74),material(mix(cloth,side,.532),73)];
  const [x0,y0]=xy(0,0),[x1,y1]=xy(0,depth);
  const nx=(x1-x0)/depth,ny=(y1-y0)/depth;
  let a = crossSection(0);
  const cap = (points,sign) => {
    const axis=xy(width,0), origin=xy(0,0), n=[sign*(axis[0]-origin[0])/width,sign*(axis[1]-origin[1])/width,0];
    for(let j=1;j+1<points.length;j++) for(const v of [points[0],points[j],points[j+1]]) m.vert(...v,n,rim);
  };
  cap(a,-1);
  // The foot of the backrest is straight. One underside quad frees
  // the vertices for the two additional curves on the crown.
  const rightEnd=crossSection(1);
  m.quad([a[4],rightEnd[4],rightEnd[0],a[0]],null,rim);
  // Smooth all eight existing spans of the rolled top. Carry separate
  // normals through the oak, the narrow bevel and the upholstered welt.
  // The transverse derivative is limited at the two vertical tangents.
  const [wx,wy]=xy(width,0),sx=(wx-x0)/width,sy=(wy-y0)/width;
  const unit=(x,y,z)=>{
    const k=1/Math.hypot(x,y,z);
    return [(sx*x+nx*y)*k,(sy*x+ny*y)*k,z*k];
  };
  const profile=t=>{
    const a=t*2-1, f=.9*width;
    const arc=Math.max(.185,Math.sqrt(Math.max(0,1-a*a)));
    const slope=.10*a/(arc*f), dome=-(.162/arc+.052)*a/f;
    const roll=d=>unit(-dome-slope*d,d,1);
    const oak=unit(slope,-1,-.141),pad=unit(-slope,1,.12);
    const shoulder=roll(-.982),welt=roll(.864),crest=roll(0);
    return [unit(slope*.14,-1,-.141),oak,shoulder,crest,welt,pad,unit(-slope*.17,1,.12)];
  };
  let prev=profile(0);
  const last=joints.length-1;
  for(let i=1;i<=last;i++){
    const b=crossSection(joints[i]),next=profile(joints[i]);
    const emit=(j,k,l,ca,cb,da,db)=>{
      m.vert(...a[j],prev[k],ca);
      m.vert(...b[j],next[k],cb);
      m.vert(...b[j+1],next[l],db);
      m.vert(...a[j],prev[k],ca);
      m.vert(...b[j+1],next[l],db);
      m.vert(...a[j+1],prev[l],da);
    };
    const fade=(j,t)=>mix(finishes[j],shadows[j===0?0:1],.63*(2*t-1)**8);
    const oa=fade(0,joints[i-1]),ob=fade(0,joints[i]);
    const ta=fade(3,joints[i-1]),tb=fade(3,joints[i]);
    emit(0,0,1,shadows[0],shadows[0],oa,ob);
    emit(1,2,3,oa,ob,bevel,bevel);
    emit(2,3,4,welt,welt,ta,tb);
    emit(3,5,6,ta,tb,shadows[1],shadows[1]);
    a=b;
    prev=next;
  }
  cap(a,1);

  // Manual p.8 and DSC06057.jpg. The rust-coloured face on an empty
  // chair is the underside of the cushion. Round the front of the pad
  // over the edge of the backing. It turns as one piece under the sitter.
  const seatFront=material(mix(cloth,side,.365),73);
  const red=material(mix([.687,.211,.151,1],side,.085),PAN_MATERIAL);
  const deep=material(mix([.545,.146,.075,1],side,.26),PAN_MATERIAL);
  const skirt=material(mix(cloth,side,.30),PAN_MATERIAL);
  const piping=material(mix(cloth,[.949,.537,.414,1],.44),PAN_MATERIAL);
  const textile=material(cloth,PAN_MATERIAL);
  const hinge=depth*PAN_AXIS;
  const section=[
    [.175,-.036,deep],[.193,-.048,deep],[.89,-.048,red],[.969,-.041,textile],[.991,-.018,piping],
    [.997,.016,piping],[.97,.039,piping],[.884,.048,textile],
    [.57,.056,textile],[.176,.025,skirt]
  ];
  const pad=(lateral,along,h)=>{
    const [y,z]=panSection(along*depth-hinge,h);
    return P(width*lateral,hinge+y,seat-PAN_DROP+z);
  };
  const part=(j,side)=>{
    const [f,h]=section[j],trim=.067+Math.max(0,f-.941)*.66;
    return pad(side?1-trim:trim,f,h);
  };
  const left=xy(0,depth),right=xy(width,depth);
  const edgeNormal=[(right[0]-left[0])/width,(right[1]-left[1])/width,0];
  for(let j=0;j<section.length;j++){
    const k=(j+1)%section.length;
    const l=part(j,false),r=part(j,true),t=part(k,true),u=part(k,false);
    const [a,b]=section[j],[c,d]=section[k];
    const [dy,dz]=panSection(depth*(c-a),d-b);
    const len=Math.hypot(dy,dz);
    const normal=[nx*dz/len,ny*dz/len,-dy/len];
    m.quadColors([l,r,t,u],normal,[section[j][2],section[j][2],section[k][2],section[k][2]]);
  }
  // Close each cap from the high point on the cloth, reusing the
  // edge vertices rather than adding another centre for every seat.
  const peak=section.length-2;
  for(const end of [0,1]){
    const n=end?edgeNormal:edgeNormal.map(i=>-i);
    for(let j=1;j<section.length-1;j++){
      const a=(peak+j)%section.length,b=(a+1)%section.length;
      for(const k of end?[peak,a,b]:[peak,b,a])m.vert(...part(k,end),n,skirt);
    }
  }
  // A small, recessed fastener above the cross-piece.
  m.quad([pad(.479,.691,-.049),pad(.521,.691,-.049),pad(.521,.728,-.049),pad(.479,.728,-.049)],
    [nx,ny,-.14],deep);
  // p.8 と DSC06057.jpg。布地の縦の縫い目と、座の下の赤い化粧板、脚先の横桟。
  // 隣の席と共用する肘掛けを二重に描かない。通路側は座席の外に張り出さない。
  for(const i of [3,5]) {
    const a=crossSection(joints[i]),center=crossSection(.5);
    // Coplanar with the rendered face even near the shoulders.
    const b=a.map(([[x,y],z],j)=>{
      const [[u,v],w]=center[j];
      return [[x+.021*(u-x),y+.021*(v-y)],z+.021*(w-z)];
    });
    const forward=([p,z])=>[[p[0]+nx*.0014,p[1]+ny*.0014],z];
    m.quad([forward(a[3]),forward(b[3]),forward(b[4]),forward(a[4])],[nx,ny,.16],seatFront);
  }
  // Upper metal tie and slim dark foot rail. Both stop at the shared
  // vertical legs and follow the small crossfall at the end of a row.
  const shoeHeight=(u,v)=>{
    if(!soles)return floor;
    return floor+(1-v)*(soles[0]*(1-u)+soles[1]*u)+v*(soles[3]*(1-u)+soles[2]*u);
  };
  const across=(a,b,z0,z1,c0,c1)=>{
    const at=(u,y,z)=>P(width*u,depth*y,shoeHeight(u,y)+z);
    const d=depth*(b-a),h=z1-z0,k=Math.hypot(d,h);
    m.quadColors([at(.048,a,z0),at(.952,a,z0),at(.952,b,z1),at(.048,b,z1)],
      [nx*h/k,ny*h/k,-d/k],[c0,c0,c1,c1]);
  };
  across(.827,.827,.102,.132,capDark,steel);
  across(.827,.812,.132,.139,steel,capLight);
  across(.812,.752,.139,.139,capLight,steel);
  across(.752,.752,.139,.102,steel,capDark);
  across(.851,.851,.012,.039,shoe,capDark);
  across(.851,.783,.039,.04,steel,capDark);
  const ends=[[rowIndex===0 ? .016 : -.001,rowIndex===0]];
  if(rowIndex===rowSize-1) ends.push([width-.016,true]);
  for (const [center,end] of ends) {
    const w=end ? .016 : .026;
    const strip = (half,y0,y1,z0,z1,color) => m.prism(
      [xy(center-half,y0),xy(center-half,y1)], [xy(center+half,y0),xy(center+half,y1)],
      z0,z1,{top:color,side:color},{bottom:false});
    const sole=(y)=>shoeHeight(center/width,y);
    const front=sole(.896),rear=sole(.14);
    strip(w,depth*.14,depth*.896,[rear-.003,front-.003],[rear+.043,front+.043],capDark);
    if(end){
      strip(w*1.02,depth*.82,depth*.87,[front+.042,front+.042],[front+.127,front+.125],steel);
    }
    if(end)strip(w*.87,depth*.16,depth*.72,[sole(.16)+.042,sole(.72)+.042],[arm-.031,arm-.048],rim);
    const leg=end?.715:.364;
    strip(w*.93,depth*leg,depth*.82,[sole(leg)+.04,sole(.82)+.04],[arm-.032,arm-.048],shoe);
    strip(w,depth*.105,depth*.769,[arm-.033,arm-.051],[arm+.008,arm-.012],trim);
    // Rounded metal cap. The narrow specular crest is distinguishable
    // from the wood at the front of each arm in manual p.8.
    const key=[[.765,-.009],[.809,-.009],[.848,-.021],[.858,-.049],[.83,-.073],[.76,-.074]];
    const tang=(i,dir)=>P(center+w*dir,depth*key[i][0],arm+key[i][1]);
    const gloss=[steel,capLight,steel,capDark,shoe,capDark];
    for(let i=1;i<key.length;i++){
      const d=(key[i][0]-key[i-1][0])*depth,h=key[i][1]-key[i-1][1],k=Math.hypot(d,h);
      m.quadColors([tang(i-1,-1),tang(i-1,1),tang(i,1),tang(i,-1)],
        [-nx*h/k,-ny*h/k,d/k],[gloss[i-1],gloss[i-1],gloss[i],gloss[i]]);
    }
    for(const s of [-1,1]){
      m.quad([tang(0,s),tang(1,s),tang(2,s),tang(3,s)],null,steel);
      m.quad([tang(0,s),tang(3,s),tang(4,s),tang(5,s)],null,capDark);
    }
  }
}

export function addStageBatten(m,ring,lo,hi,T,station,floor) {
  const F=wallPlane(ring[0],ring[1]), {length:L,P}=F;
  const black=T("#292b2b"), steel=T("#51504b"), lens=T("#ddd8bf");
  const height=s=>hi-.07-.68*(2*s/L-1)**2;
  const count=12;
  for(let i=0;i<count;i++) {
    const a=i*L/count, b=(i+1)*L/count, s=(a+b)/2, h=height(s);
    m.prism([F.xy(a,-.034),F.xy(b,-.034)],[F.xy(a,.034),F.xy(b,.034)],
      [height(a)-.04,height(b)-.04],[height(a)+.04,height(b)+.04],{top:steel,side:black,bottom:black},{bottom:true});
    if(i%3===1) {
      const t=(i+1)*L/count;
      const ceiling=Number.isFinite(station)&&Number.isFinite(floor)
        ? floor+ceilingAt(station,t-L/2) : height(t)+.432;
      block(m,F,t-.016,t+.016,-.016,.016,height(t),ceiling+.018,black);
      block(m,F,t-.062,t+.062,-.055,.055,height(t)-.059,height(t)+.056,steel);
    }
    for(const x of [s-.128,s+.103]) block(m,F,x,x+.025,-.021,.021,h-.21,h,black);
    // 照明の筒は舞台に向かって傾く。レンズと手前のフードの間にも深さを持たせる。
    const base=Math.max(lo+.03,h-.44);
    const circle=(radius,d,z)=>Array.from({length:12},(_,i)=>{
      const ang=i*Math.PI/6;
      return P(s+radius*Math.cos(ang),d+radius*.70*Math.sin(ang),z-radius*.71*Math.sin(ang));
    });
    const rings=[circle(.096,.10,h-.12),circle(.116,-.08,base+.09),circle(.132,-.14,base+.03)];
    for(let k=1;k<rings.length;k++) for(let j=0;j<12;j++) {
      const jj=(j+1)%12;
      m.quad([rings[k-1][j],rings[k-1][jj],rings[k][jj],rings[k][j]],null,black);
    }
    const glass=circle(.094,-.143,base+.027);
    // 背面の筒を閉じる。壇上から見たときレンズが筐体を貫いて光らないようにする。
    const cap=circle(.062,.125,h-.098);
    for(let j=0;j<12;j++) {
      m.quad([rings[0][j],rings[0][(j+1)%12],cap[(j+1)%12],cap[j]],null,steel);
      for(const v of [P(s,.125,h-.098),cap[j],cap[(j+1)%12]]) m.vert(...v,up,black);
      m.quad([rings[2][j],rings[2][(j+1)%12],glass[(j+1)%12],glass[j]],down,steel);
      for(const v of [P(s,-.143,base+.027),glass[j],glass[(j+1)%12]]) m.vert(...v,down,lens);
    }
  }
}

// 半円筒の天井に沿って取付面までの距離を測る。器具の縁も木の天井から離れない。
export function addVaultFixture(m, kind, at, normal, T) {
  if (kind === "roundVent") {
    const profile = [[.285,0,"#84776a"],[.266,.024,"#a5927f"],[.230,.012,"#3f3632"],
      [.185,.012,"#51463e"],[.165,.045,"#a58e78"],[.143,.023,"#4b413b"],
      [.095,.026,"#5a4c43"],[.078,.052,"#9d8570"],[0,.025,"#423832"]];
    const point = (k,r,h) => at(r*Math.cos(k*Math.PI/12),r*Math.sin(k*Math.PI/12),h);
    for (let j=1;j<profile.length;j++) {
      const [ra,ha]=profile[j-1], [rb,hb,color]=profile[j];
      for (let k=0;k<24;k++) m.quad([point(k,ra,ha),point(k+1,ra,ha),point(k+1,rb,hb),point(k,rb,hb)],normal,T(color));
    }
    return;
  }
  // Recessed light well with a rolled trim. Stand the cells off the
  // thin diffuser so the two rows stay distinct when viewed end-on.
  const corners=(a,b,h)=>[at(-a,-b,h),at(a,-b,h),at(a,b,h),at(-a,b,h)];
  const body=corners(.347,.163,-.016),rim=corners(.339,.157,.026);
  const inner=corners(.325,.144,.026),face=corners(.308,.135,.017);
  // Cool swatches select the metal and glass part of ceiling material 72.
  const frame=material(T("#737984"),72),silver=material(T("#b5c1cb"),72);
  const glass=material(T("#d2dee5"),72);
  for(let i=0;i<4;i++) {
    const j=(i+1)%4;
    m.quad([body[i],body[j],rim[j],rim[i]],null,frame);
    m.quad([rim[i],rim[j],inner[j],inner[i]],normal,silver);
    m.quad([inner[i],inner[j],face[j],face[i]],null,silver);
  }
  m.quad(face,normal,glass);
  for (let i=0;i<3;i++) for (let j=0;j<2;j++) {
    const x=-.292+i*.206,y=-.118+j*.127;
    m.quad([at(x,y,.024),at(x+.174,y,.024),at(x+.174,y+.105,.024),at(x,y+.105,.024)],
      normal,material(T("#fff9ed"),75));
  }
}

// 取扱説明書 p.9 の照明回路 9～12。各列の中心を壁柱の間に合わせる。
// Two opposite views plus DSC06057 and the central aisle constrain
// the acoustic lining, independently of the outer barrel roof.
const grid=auditoriumLighting;
const vaultHeight=(s,d)=>11.4+.54*(1.4-s)/24.58-.7*(d/9.7)**2;
const ceilingAt=(s,d)=>vaultHeight(s,d)-.11*Math.cos(2*Math.PI*(s-grid.rear)/grid.pitch);
const offset=(axis,sign)=>[axis[0]*sign,axis[1]*sign,0];

// 天井。室の長手の勾配と、幅方向の緩い円弧の上で、各列の木パネルを少しずつ波打たせる。
function hallCeiling(m,F,T) {
  const {xy,P,rear,u,v,Z}=F;
  const wood=material(T("#955635"),72), warm=material(T("#bf7854"),72);
  const height=(s,d)=>Z+ceilingAt(s,d);
  const point=(s,d,h=0)=>[xy(s,grid.middle+d),height(s,d)-h];
  const normal=(s,d)=>{
    const a=(height(s+.02,d)-height(s-.02,d))/.04;
    const b=(height(s,d+.02)-height(s,d-.02))/.04;
    const L=Math.hypot(a,b,1);
    return [(a*u[0]+b*v[0])/L,(a*u[1]+b*v[1])/L,-1/L];
  };
  const a=rear?-11:reflector.start,b=rear?1.4:-11;
  const n=Math.ceil((b-a)/.32);
  for(let i=0;i<n;i++) {
    const x=a+(b-a)*i/n, y=a+(b-a)*(i+1)/n;
    for(let k=-14;k<14;k++){
      const d=k*.711,e=(k+1)*.711;
      const c=mix(wood,warm,.22+.095*noise(i,Math.floor(k/5)));
      m.quad([point(x,d),point(y,d),point(y,e),point(x,e)],normal((x+y)/2,(d+e)/2),c);
    }
  }
  for(const [index,count] of grid.banks.entries()) {
    const s=grid.rear-index*grid.pitch;
    if((s>=-11)!==rear) continue;
    const lamp=(kind,t)=>addVaultFixture(m,kind,(x,y,h)=>point(s+x,t+y,h+.009),normal(s,t),T);
    for(let j=0;j<count;j++) lamp("lampBank",(j-(count-1)/2)*grid.across);
    for(const d of [-grid.across,grid.across]) lamp("roundVent",d);
  }
  if(rear) return;
  // Fold the timber lining down past the rearmost four lights. The
  // first bend clears the flat part of the outer roof behind the arch.
  // Use the same edge vertices as the vault to avoid a slit of daylight.
  const {middle,start,knee,front,end,half,tail,top,bottom,shoulder}=reflector;
  const z0=d=>height(start,d)-Z;
  const z1=d=>10.038-.32*(d/9.7)**2;
  const z2=d=>top+.136*Math.max(0,1-(d/shoulder)**2);
  const grain=material(T("#95512f"),72), edge=material(T("#60351f"),72);
  const shade=material(T("#33221a"),70), oak=material(T("#b27651"),72);
  const soffit=(a,b,f,g,centre,c)=>{
    for(let k=-14;k<14;k++){
      const d=k*.711,e=(k+1)*.711;
      m.quad([P(a,centre+d,f(d)),P(b,centre+d,g(d)),P(b,centre+e,g(e)),P(a,centre+e,f(e))],
        null,mix(c,wood,.15*noise(4,k)));
    }
  };
  soffit(start,knee,z0,z1,grid.middle,wood);
  soffit(knee,front,z1,d=>z2(d+grid.middle-middle),grid.middle,grain);
  // The central reflector narrows towards the back. It ends in a dark
  // return above the five masonry crowns. The wings rise to the higher
  // front corners on both sides. There is no full-height vertical fascia.
  const dS=front-end;
  const width=s=>half+(tail-half)*(front-s)/dS;
  const roof=s=>bottom+(top-bottom)*(s-end)/dS;
  const section=(s,r,h=0)=>P(s,middle+r*width(s),roof(s)+h);
  const boards=30;
  for(let j=0;j<boards;j++){
    const t=2*j/boards-1,w=t+2/boards;
    const tint=mix(grain,oak,.443+.397*noise(j,6));
    m.quad([section(front,t),section(end,t),section(end,w),section(front,w)],null,tint);
    m.quad([section(front,t),section(front,w),section(front,w,z2(w*half)-top),section(front,t,z2(t*half)-top)],offset(u,1),edge);
    m.quad([section(end,t,.024),section(end,w,.024),section(end,w,-.087),section(end,t,-.087)],offset(u,1),edge);
    m.quad([section(end,t,-.087),P(-31.14,middle+t*5.63,7.947),P(-31.14,middle+w*5.63,7.947),section(end,w,-.087)],null,shade);
  }
  // Connect the narrow centre to each stone return with a canted
  // lining and a folded edge. Close the dark space above the shell.
  for(const sign of [-1,1]){
    const at=(s,d,z)=>P(s,middle+sign*d,z);
    const a=at(front,half,top),b=at(end,tail,bottom);
    const outer=at(front,shoulder+.16,top+.02),inner=at(end,6.09,9.812);
    const head=at(front,half,z2(half)),far=at(-31.14,5.63,7.947);
    const slab=material(T("#beb49f"),70);
    m.quad([a,b,inner,outer],null,slab);
    m.quad([outer,inner,at(end,6.08,bottom-.28),at(front,shoulder+.16,top-.38)],null,shade);
    m.quad([b,far,at(-31.14,5.86,7.648),inner],null,shade);
    m.quad([a,outer,at(front,shoulder+.16,top+.068),head],offset(u,1),edge);
    for(const q of [b,at(end,tail,bottom-.087),far])m.vert(...q,offset(v,-sign),shade);
  }
}

// 白い透かし格子の奥に曇りガラス。方立と小口に奥行きを持たせ、斜視でセルが閉じて見えるように。
function hallScreens(m,F,T) {
  const {P,u,v}=F;
  const tint=T("#d8dbd1"), reveal=T("#a39f91"), glass=T("#a7c0cb");
  const bays=[-17.45,-13.76,-9.97,-6.18,-2.39,1.38];
  for(let i=1;i<bays.length;i++) {
    if((i>2)!==F.rear)continue;
    const a=bays[i-1]+.17,b=bays[i]-.17;
    const z=4.59,h=vaultHeight(b,9.56)+.177;
    const face=(x,y,lo,hi,t,c)=>m.quad([P(x,t,lo),P(y,t,lo),P(y,t,hi),P(x,t,hi)],offset(v,1),c);
    face(a,b,z,h,110.845,glass);
    const cells=13,rows=22;
    for(let j=0;j<=cells;j++) {
      const s=a+(b-a)*j/cells;
      face(s-.022,s+.022,z,h,110.951,tint);
      for(const side of [-1,1]) {
        const x=s+side*.022;
        m.quad([P(x,110.825,z),P(x,110.95,z),P(x,110.95,h),P(x,110.825,h)],offset(u,side),reveal);
      }
    }
    // From the two ends of the hall the dark cells recur on the
    // opposite half of each successive row. Alternate the recessed
    // faces, leaving the reveals and bright panes visible behind.
    for(let k=0;k<rows;k++){
      const pitch=(h-z)/rows,lo=z+k*pitch+.025,hi=z+(k+1)*pitch-.024;
      for(let j=k%2;j<cells;j+=2) {
        const x=a+(b-a)*j/cells+.022,y=a+(b-a)*(j+1)/cells-.022;
        const sheen=mix(glass,reveal,.51+.23*noise(k,j));
        m.quadColors([P(x,110.882,lo),P(y,110.882,lo),P(y,110.85,hi),P(x,110.85,hi)],
          offset(v,1),[tint,glass,sheen,sheen]);
      }
    }
    for(let j=0;j<=rows;j++) {
      const p=z+(h-z)*j/rows;
      face(a,b,p-.023,p+.023,110.946,tint);
      for(const side of [-1,1]) {
        const w=p+side*.023;
        m.quad([P(a,110.823,w),P(b,110.823,w),P(b,110.945,w),P(a,110.945,w)],side>0?up:down,reveal);
      }
    }
    F.box(a,b,110.81,110.973,z-.093,z-.015,tint);
  }
}

// 客席後壁のリブは扉と誘導灯の開口では切る。前列の腰壁は白四枚ごとに天端を通す。
function galleryDetails(m,F,T) {
  const {P,u,box}=F;
  const rib=material(T("#866444"),71),strip=material(T("#614e3c"),71);
  const brass=T("#ab885a"),black=T("#3b322a"),noser=T("#c2af9b");
  for(const [lo,hi] of galleryBlocks) {
    box(-11.056,-10.868,lo-.047,hi+.047,2.137,2.197,brass);
    for(let j=0;j<=4;j++){
      const t=lo+(hi-lo)*j/4;
      box(-11.044,-11.011,t-.017,t+.017,1.155,2.154,black);
    }
    box(-11.04,-11.02,lo,hi,1.105,1.225,black);
  }
  for(let j=0;j<24;j++) {
    const z=1.1+(j+1)*3.45/24;
    for(const [lo,hi] of galleryAisles) {
      const s=galleryRiser(j,lo);
      const end=j===0 && lo===galleryAisles.at(-1)[0] ? 130.35:hi;
      box(s-.004,s+.04,lo,end,z-.018,z+.006,noser);
    }
  }
  const portals=[115.80,120.34,124.75];
  // Continue the dark lining behind the ribs up to the raised crown.
  box(1.197,1.234,110.79,130.34,6.773,11.55,strip);
  for(let j=0;j<241;j++) {
    const t=110.80+j*.081,bottom=portals.some(q=>Math.abs(t-q)<.96)?6.73:4.55;
    const h=vaultHeight(1.18,t-120.55)+.16;
    const d=1.125;
    m.quad([P(d,t,bottom),P(d,t+.067,bottom),P(d,t+.067,h),P(d,t,h)],offset(u,-1),mix(rib,strip,noise(j,3)*.59));
    m.quad([P(d,t,bottom),P(1.19,t,bottom),P(1.19,t,h),P(d,t,h)],offset(F.v,-1),strip);
  }
  for(const q of portals) {
    box(1.08,1.185,q-.996,q+.996,6.69,6.765,black);
    for(const t of [q-.93,q+.93]) box(1.08,1.18,t-.055,t+.055,4.55,6.73,black);
    box(1.055,1.13,q-.305,q+.305,6.765,6.985,T("#deddd1"));
    box(1.04,1.056,q-.26,q+.26,6.778,6.96,material(T("#bff8eb"),75));
    box(1.03,1.045,q-.059,q+.051,6.781,6.95,T("#35887c"));
  }
  // Four dark recesses around the centreline. The outer pair is higher
  // in images (1).jpg. Their function and depth cannot be read.
  for(const sign of [-1,1])for(const outer of [false,true]){
    const q=120.34+sign*(outer?1.04:.49), z=outer?9.12:8.68;
    box(1.044,1.16,q-.183,q+.183,z-.132,z+.132,black);
    box(1.033,1.046,q-.146,q+.146,z-.102,z+.102,T("#161711"));
    box(1.007,1.09,q-.193,q+.193,z-.149,z-.131,brass);
  }
}

// The solid piers already belong to the floor plan. Use their plan
// corners for the exposed face and shadow gaps in the timber lining.
// All casing stays within 18 mm of the existing solid, clear of the doors.
function pierLining(m,F,items,T) {
  const {xy,u,v,P,rear}=F;
  const [ox,oy]=xy(0,0);
  const local=q=>{
    const [x,y]=toXY(q);
    return [u[0]*(x-ox)+u[1]*(y-oy),v[0]*(x-ox)+v[1]*(y-oy)];
  };
  const cement=material(T("#bcb7a7"),70),edge=material(T("#d7d1c5"),70);
  const shade=material(T("#817b72"),70),gap=material(T("#4e392a"),70);
  for(const it of items||[]) {
    if(it.kind!=="white" || it.z1<5 || !it.coords?.length)continue;
    const c=it.coords.map(local),xs=c.map(p=>p[0]),ys=c.map(p=>p[1]);
    const a=Math.min(...xs), b=Math.max(...xs), s=(a+b)*.5;
    const south=ys[0]<120.55, dir=south?1:-1;
    if(b-a<.36 || b-a>.44 || Math.abs(ys[0]-120.55)<9.42)continue;
    const front=(south?Math.max(...ys):Math.min(...ys))+dir*.017;
    const low=it.z0+(rear?1.1:0),high=ceilingAt(s,front-120.55)+.055;
    const strip=(x,y,t,w,dx,dy,c1,c2,z=high)=>{
      m.quadColors([P(x,t,low),P(y,w,low),P(y,w,z),P(x,t,z)],
        [u[0]*dx+v[0]*dy,u[1]*dx+v[1]*dy,0],[c1,c2,c2,c1]);
    };
    const original=it.z1+(rear?1.1:0);
    if(high>original)F.box(a,b,Math.min(...ys),Math.max(...ys),original-.001,high,shade);
    strip(a+.014,b-.014,front,front,0,dir,cement,cement);
    for(const d of [-1,1]) {
      const x=d>0?b:a, t=front-dir*.012;
      strip(x-.014*d,x,front,t,.65*d,.76*dir,edge,cement);
      strip(x,x,t,t-.071*dir,d,0,cement,shade);
      const inset=south?111.032:130.17;
      strip(x,x+.016*d,inset,inset,0,dir,gap,shade,south?Math.min(4.59,high):high);
    }
  }
}

// 木壁の縦桟、スピーカーのある壁の灰色の巾木。窓前の幕は幅方向に折り、上部を格子の下で止める。
function sidePanels(m,F,T) {
  const {rear,P,v,box}=F;
  const timber=material(T("#bd9662"),71),shade=material(T("#775938"),71);
  const side=(x,y,t,w,z,h,n,c)=>m.quad([P(x,t,z),P(y,w,h),P(y,w,n),P(x,t,n)],null,c);
  for(const sign of [-1,1]) {
    const wall=s=>120.55+sign*(9.70+Math.min(0,s+17.45)*(sign<0?.355:.414)+
      Math.max(0,-23.17-s)*(sign>0?.179:-.068));
    const first=rear?-11:-24.24,last=rear?1.28:-11;
    const n=Math.ceil((last-first)/.091);
    const bottom=s=>rear?1.1+(s+11)*3.45/11.2:.69+Math.min(1.1,Math.max(0,(s+22.5)*.10));
    const top=s=>sign<0 && s>-17.45?4.60:vaultHeight(s,wall(s)-120.55)+.22;
    for(let j=0;j<n;j++) {
      const a=first+(last-first)*j/n,b=first+(last-first)*(j+1)/n-.003;
      const exit=sign>0 && !rear && a>=-12.78;
      const z=exit?3.23:bottom(a),h=exit?3.23:bottom(b),k=top((a+b)/2);
      const drape=sign<0 && a>-17.45;
      const x=wall(a)-sign*(drape?(.116+.06*(j%2)):.071);
      const y=wall(b)-sign*(drape?(.116+.06*((j+1)%2)):.071);
      const c=mix(timber,shade,noise(j,sign)*.45+(drape ? .42 : .04));
      side(a,b+.004,x+sign*.017,y+sign*.017,z,h,k,shade);
      side(a,b,x,y,z,h,k,c);
      if(!rear && !exit){
        side(a,b+.004,x,y,z-.76,h-.76,Math.max(z,h)+.003,T("#a1a4ac"));
        side(a,b,x-sign*.01,y-sign*.01,z,h,z+.046,shade);
      }
    }
    // 間接光の溝と反射板は講堂の側壁上端に沿わせる。
    for(let j=0;j<16;j++){
      const a=first+(last-first)*j/16,b=first+(last-first)*(j+1)/16;
      const at=s=>wall(s)-sign*.159;
      const z=s=>vaultHeight(s,at(s)-120.55)-.174;
      m.quad([P(a,at(a),z(a)),P(b,at(b),z(b)),P(b,at(b),z(b)+.065),P(a,at(a),z(a)+.065)],
        offset(v,-sign),material(T("#e8c890"),71));
    }
    if(!rear) {
      const t=sign>0?130.13:111.05;
      const a=-12.75,b=-11.025,frame=T("#4c362a");
      for(const x of [a,b]) box(x-.049,x+.049,t-.06,t+.06,1.08,3.26,frame);
      box(a,b,t-.06,t+.06,3.17,3.26,frame);
      box(-12.15,-11.60,t-.088,t+.088,3.28,3.48,material(T("#f1fcf6"),75));
      box(-11.97,-11.81,t-.10,t+.10,3.29,3.47,T("#469c8b"));
      if(sign<0) {
        for(const x of [a,(a+b)/2]) box(x+.012,x+(b-a)/2-.012,t-.027,t+.008,1.1,3.17,T("#58392a"));
      } else {
        // The north door stands on the B1 passage, 30 cm lower. The
        // oak returns connect the higher hall casing to that head.
        box(-12.73,-11.09,t-.02,130.449,2.987,3.176,frame);
        for(const x of [-12.714,-11.112])box(x-.035,x+.035,t-.023,130.448,1.09,2.99,frame);
      }
      continue;
    }
    const t=sign>0?130.07:110.99;
    box(-6.33,-6.04,t-.08,t+.08,5.95,6.11,T("#765c43"));
    box(-6.34,-6.03,t-.16,t+.16,5.99,6.24,T("#322f29"));
  }
}

// The north lighting control sits on the return just behind the stair.
// Manual p.8, photo 28, looking out to the auditorium. Distances below
// are from the backstage face of the timber post, heights from the
// auditorium floor. The paper is drawn as marks, with no image texture.
function lightingPanel(m,F,T) {
  const {s,t,base,top}=stageReveal;
  const timber=material(T("#8e4c26"),71),rim=material(T("#653423"),71);
  const paint=hex=>material(T(hex),71);
  const shade=paint("#453326"), slot=paint("#261e17"), cream=paint("#c9ba94"), biscuit=paint("#ac9672");
  const ink=paint("#806741"), paper=paint("#dcc69b"),face=paint("#ead5a5");
  // q increases toward the left in the photograph. d points backstage.
  const box=(q,w,z,h,d,D,c)=>F.box(s-D,s-d,t+q,t+q+w,z,z+h,c);
  const line=(q,z,w,h,c=ink)=>box(q,w,z,h,.068,.0689,c);
  box(-.003,.171,base,top-base,-.126,.012,timber);
  box(-.007,.015,base,top-base,-.123,.015,rim);
  // A narrow worn arris catches light at the stage edge and the
  // darker skirting seats the upright solidly against the oak boards.
  box(-.009,.008,base+.116,top-base-.13,-.123,.016,material(T("#b5723b"),71));
  box(-.008,.181,base,.047,-.13,.017,rim);
  box(.166,.264,base+.014,top-base-.014,-.002,.004,biscuit);
  box(.427,.11,base,top-base,.001,.009,shade);
  box(.451,.073,base,top-base,.009,.038,slot);
  box(.436,.050,1.11,1.13,.035,.047,T("#201611"));
  box(.413,.022,base,top-base,.005,.034,cream);
  box(.171,.258,base,.045,.004,.018,rim);
  // Recesses, small screws and a separate outlet in the lower half.
  box(.232,.138,1.707,.228,.003,.048,biscuit);
  box(.236,.130,1.712,.218,.048,.056,face);
  box(.233,.134,1.712,.004,.056,.058,cream);
  for(const q of [.259,.334]){
    box(q-.012,.024,1.838,.044,.056,.058,ink);
    box(q-.007,.014,1.841,.026,.058,.061,slot);
    box(q-.007,.014,1.871,.008,.058,.062,cream);
    box(q-.016,.032,1.901,.012,.056,.057,paper);
    box(q-.012,.024,1.904,.003,.057,.058,ink);
  }
  box(.278,.047,1.748,.046,.056,.059,biscuit);
  box(.282,.039,1.752,.038,.059,.061,cream);
  for(const q of [.291,.306])box(q,.005,1.762,.020,.061,.064,slot);
  for(const z of [1.724,1.825,1.916])box(.298,.006,z,.006,.056,.058,ink);
  // Surface conduit, the two hanging turns above the lighting sheet
  // and the pull. Four shallow cable clips hold the tubes off the wall.
  const tube=(sections,radius,colour,n=6)=>{
    let last;
    for(const [q,z,d,dx,dz] of sections){
      const loop=Array.from({length:n},(_,j)=>{
        const a=j*Math.PI*2/n,r=radius*Math.cos(a);
        return F.P(s-d-radius*Math.sin(a),t+q+dx*r,z+dz*r);
      });
      if(last)for(let j=0;j<n;j++){
        const k=(j+1)%n;
        m.quad([last[j],last[k],loop[k],loop[j]],null,colour);
      }
      last=loop;
    }
  };
  for(const q of [.364,.397])tube([[q,base+.031,.027,1,0],[q,top,.027,1,0]],.0106,cream,8);
  for(const z of [1.11,1.746,2.68,3.12])box(.35,.063,z,.016,.031,.044,biscuit);
  box(.334,.033,2.689,.144,.02,.041,ink);
  const elbow=Array.from({length:11},(_,i)=>{
    const a=i*Math.PI/20,x=Math.cos(a),y=Math.sin(a);
    return [.233+.134*x,2.746+.134*y,.039,x,y];
  });
  tube([...elbow,[.186,2.88,.038,0,1]],.0108,slot,8);
  tube([[.185,1.054,.035,1,0],[.185,top,.035,1,0]],.0067,slot);
  for(const n of [0,1]) {
    const ring=Array.from({length:25},(_,i)=>{
      const a=i*Math.PI/12,x=Math.cos(a),y=Math.sin(a);
      const normal=Math.hypot(.188*x,.024*y);
      return [.161+.024*x,2.788+.066*n+.188*y,.048+.014*n+.004*y,.188*x/normal,.024*y/normal];
    });
    tube(ring,.0032,slot);
  }
  box(.177,.014,1.467,.179,.044,.064,face);
  // Manual p.8, x≈89–231 y≈154–514. The large pale diagram is
  // directly above the switch. Its two thin clips cast short shadows.
  box(.205,.260,2.102,.623,.041,.064,cream);
  box(.208,.255,2.105,.618,.064,.0679,paper);
  for(const q of [.213,.449]){
    box(q,.012,2.712,.03,.066,.077,shade);
    box(q-.004,.020,2.717,.008,.077,.078,cream);
  }
  box(.294,.072,2.710,.011,.067,.074,shade);
  line(.287,2.681,.091,.005);
  for(const z of [2.572,2.655])line(.252,z,.156,.0019);
  for(const q of [.251,.406])line(q,2.572,.002,.085);
  for(let i=0;i<12;i++)line(.257+i*.0127,2.584,.0037,.009);
  for(let j=0;j<5;j++)line(.233,2.552-j*.0142,.127+j%3*.018,.0028);
  for(let j=0;j<5;j++)for(let i=0;i<13;i++)
    line(.265+i*.011,2.459-j*.010,.0058,.007,i+j>7?T("#973f24"):biscuit);
  for(let j=0;j<8;j++){
    for(const u of [.237,.373])line(u,2.361-j*.022,.020+j%4*.006,.0024);
    line(.311,2.378-j*.024,.052,.0017);
  }
  for(const q of [.31,.365])line(q,2.179,.0021,.199);
  line(.311,2.179,.054,.002);
  line(.222,2.127,.047,.003);
}

export function addAuditoriumInterior(m,f,zf,T) {
  if(!f.hallPlan) return;
  const frame=hallFrame(f,toXY);
  const Z=zf-(frame.rear?1.1:0);
  const P=(s,t,z)=>[frame.xy(s,t),z+Z];
  const box=(x,y,a,b,z,h,c)=>m.prism([frame.xy(x,a),frame.xy(y,a)],[frame.xy(x,b),frame.xy(y,b)],
    [Z+z,Z+z],[Z+h,Z+h],{top:c,side:c,bottom:c},{bottom:true});
  const F={...frame,Z,P,box};
  hallCeiling(m,F,T);
  sidePanels(m,F,T);
  pierLining(m,F,f.items,T);
  hallScreens(m,F,T);
  if(frame.rear) {
    galleryDetails(m,F,T);
  } else {
    if(f.items?.some(it=>it.stagePost))lightingPanel(m,F,T);
    // The splayed walls meet the inclined reflector, with walnut returns hiding the outer shell.
    for(const side of [-1,1]) {
      const x=-24.36,y=-23.09;
      const t=120.46+side*7.06,w=120.46+side*7.52;
      m.quad([P(x,t,1),P(y,w,1),P(y,w,9.72),P(x,t,9.29)],offset(frame.v,-side),material(T("#986337"),71));
      m.quad([P(y,w,1),P(y,w+side*.42,1),P(y,w+side*.42,9.72),P(y,w,9.72)],offset(frame.u,1),material(T("#845431"),71));
      m.quad([P(x,t,9.15),P(y,w,9.15),P(y,w+side*.58,9.15),P(x,t+side*.58,9.15)],down,material(T("#845431"),72));
    }
  }
}
