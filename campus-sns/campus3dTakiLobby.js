// Taki Plaza 1F. The sofa profile is visible end-on in S__47226944.
// IMG_0723 and the café's two interior photographs show the joinery on both sides of the counter.
import earcut from "earcut";
import polygonClipping from "polygon-clipping";
import { toXY } from "./campus3dFeatures.js";
import { displaySpace } from "./campus3dPicody.js";
import { ASH, ALLOY, FELT } from "./campus3dTakiSpace.js";
import { printFace } from "./campus3dTakiPrints.js";

const turn = 2 * Math.PI;
const unit = a => {
  const length = Math.hypot(...a) || 1;
  return a.map(v => v / length);
};

// End-on sections from S__47226944 and IMG_0723 at 00:45. Positive depth is
// the rear of the sofa. The seat rolls over its shallow base. The second
// outline travels around both sides of a folded upholstered back, including
// the tall triangular opening visible from either end.
const seatSection=[
  [-.497,.279],[-.484,.237],[-.451,.217],[-.34,.203],[.38,.199],[.466,.207],[.490,.231],[.496,.267],
  [.473,.302],[.391,.330],[.223,.350],[.078,.370],[-.061,.399],[-.224,.434],[-.349,.451],
  [-.422,.448],[-.463,.423],[-.486,.376],[-.498,.318],
];
const backSection=[
  [.020,.351],[.043,.326],[.091,.330],[.121,.354],
  [.176,.491],[.228,.643],[.261,.758],[.277,.809],[.291,.821],[.308,.804],
  [.324,.749],[.371,.538],[.417,.313],[.439,.254],[.462,.229],[.486,.236],
  [.500,.272],[.493,.342],[.459,.508],[.410,.700],[.357,.873],[.327,.946],
  [.297,.972],[.266,.974],[.235,.951],[.201,.901],[.147,.784],[.085,.602],[.034,.428],
];
const upholsteryWidths=[-1,-.989,-.963,-.91,-.72,-.48,-.22,-.057,-.012,0,.012,.057,.22,.48,.72,.91,.963,.989,1];
const difference=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

function upholstery(g,section,W,D,H,back) {
  const cloth=back ? "#b8b1a8" : "#beb6ab";
  const centerY=back ? .275 : 0, centerZ=back ? .53 : .29;
  // The end of the fabric folds in on the stuffing. Taper towards the
  // centreline of the folded pad, preserving the opening below its crown.
  const foldLine=[[.077,.343],[.157,.579],[.225,.778],[.281,.897],[.336,.724],[.406,.454],[.463,.249]];
  const hems=section.map(([y,z])=>{
    if (!back) return [y,.29+(y+.5)*.021];
    let closest, best=Infinity;
    for(let i=1;i<foldLine.length;i++){
      const [a,b]=foldLine[i-1], dy=foldLine[i][0]-a, dz=foldLine[i][1]-b;
      const along=Math.max(0,Math.min(1,((y-a)*dy+(z-b)*dz)/(dy*dy+dz*dz)));
      const point=[a+along*dy,b+along*dz], distance=Math.hypot(point[0]-y,point[1]-z);
      if(distance<best){ best=distance; closest=point; }
    }
    return closest;
  });
  const rings=upholsteryWidths.map(t=>{
    const span=Math.abs(t), puff=Math.sin(Math.PI*span), rim=Math.max(0,(span-.9)/.1)**1.6;
    const seam=Math.max(0,1-span/.057)**2;
    const widthScale=1+.032*puff-.045*rim-.011*seam;
    const heightScale=1+.074*puff-.094*rim-.026*seam;
    return section.map(([baseY,baseZ],i)=>{
      const taper=(back ? .57 : .61)*rim;
      const y=baseY+(hems[i][0]-baseY)*taper, z=baseZ+(hems[i][1]-baseZ)*taper;
      // Slight gathering around the rolled crest dies out before the seat.
      const fold=back ? rim*.005*Math.exp(-((z-.85)**2)/.045)*Math.sin(24*z+46*y) : 0;
      return [t*W/2,(centerY+(y-centerY)*widthScale)*D+fold,(centerZ+(z-centerZ)*heightScale)*H];
    });
  });
  const count=section.length;
  const normals=rings.map((ring,j)=>ring.map((p,i)=>{
    const prev=ring[(i+count-1)%count], next=ring[(i+1)%count];
    const before=unit(difference(p,prev)), after=unit(difference(next,p));
    const around=before.map((v,k)=>v+after[k]);
    const across=difference(rings[Math.min(rings.length-1,j+1)][i],rings[Math.max(0,j-1)][i]);
    return unit(cross(around,across));
  }));
  for(let j=0;j<rings.length-1;j++) {
    const seam=Math.max(Math.abs(upholsteryWidths[j]),Math.abs(upholsteryWidths[j+1]))<=.012;
    g.surface(count,1,(u,v)=>{
      const i=Math.round(u*count)%count, row=j+Math.round(v);
      return [rings[row][i],normals[row][i]];
    },seam ? (back ? "#aaa399" : "#b4ab9f") : cloth,.009);
  }
  for (const j of [0,rings.length-1]) {
    const end=rings[j], cap=earcut(end.flatMap(p=>[p[1],p[2]]));
    for (let i=0;i<cap.length;i+=3) {
      const vertices=cap.slice(i,i+3).map(k=>end[k]);
      g.triangle(j ? vertices : vertices.reverse(),[j?1:-1,0,0],back ? "#afa79d" : "#b8afa3");
    }
  }
}

function sweptTube(g,path,radius,paint,reference,gloss=.04) {
  const rings=path.map((p,i)=>{
    const a=path[Math.max(0,i-1)], b=path[Math.min(i+1,path.length-1)];
    const tangent=unit(difference(b,a)), across=unit(cross(tangent,reference)), other=cross(tangent,across);
    return u=>{
      const angle=turn*u, n=across.map((v,k)=>v*Math.cos(angle)+other[k]*Math.sin(angle));
      return [p.map((v,k)=>v+radius*n[k]),n];
    };
  });
  g.surface(10,rings.length-1,(u,v)=>rings[Math.round(v*(rings.length-1))](u),paint,gloss);
  for(const j of [0,path.length-1]) {
    const normal=unit(difference(path[j],path[j ? j-1 : 1]));
    for(let i=0;i<10;i++) {
      const a=rings[j](i/10)[0], b=rings[j]((i+1)/10)[0];
      g.triangle(j ? [path[j],a,b] : [path[j],b,a],normal,paint);
    }
  }
}

export function addFoldedLounge(M,F,D,z0,z1,T) {
  const upholsteryTint=color=>{
    const c=T(color);
    return M.plaza && color!=="#73746f" && color!=="#5c5750"?[...c.slice(0,3),FELT/255]:c;
  };
  const g=displaySpace(M,F,D,z0,upholsteryTint),H=z1-z0,W=F.L;
  for (const x of [-W*.405,W*.405]) {
    const sled=[[-D*.405,H*.222],[-D*.36,.033],[-D*.338,.017],[D*.348,.017],[D*.370,.031],[D*.407,H*.221]];
    sweptTube(g,sled.map(([y,z])=>[x,y,z]),.011,"#73746f",[1,0,0],.05);
  }
  g.box(-W*.477,-D*.452,W*.477,D*.455,H*.174,H*.217,"#5c5750");
  upholstery(g,seatSection,W,D,H,false);
  upholstery(g,backSection,W,D,H,true);
}

export function addLobbyLowTable(M,F,D,z0,z1,T) {
  const g = displaySpace(M,F,D,z0,T), W = F.L, H = z1-z0;
  for (const x of [-W*.39,W*.39]) {
    const y=D*.39;
    g.box(x-.012,-y,x+.012,y,.013,.034,"#484641");
    for (const end of [-y,y]) g.tube([x,end,.020],[x,end*1.06,H-.022],.011,.011,"#4e4b46");
  }
  g.box(-W/2,-D/2,W/2,D/2,H-.023,H-.004,"#b79772");
  g.box(-W/2,-D/2,W/2,D/2,H-.004,H,"#dfbd91");
  g.box(-.139,-.104,.139,.104,H+.0008,H+.002,"#eee9da");
  if(M.plaza)printFace(M,{pt:g.point,world:g.normal},"loungeCard",
    [[-.138,-.103,H+.003],[.138,-.103,H+.003],[.138,.103,H+.003],[-.138,.103,H+.003]],[0,0,1]);
}

function disc(g,r,y,z,height,paint,slices=28) {
  const side = (a,h) => [r*Math.cos(a),y+r*Math.sin(a),h];
  for (let j = 0; j < slices; j++) {
    const a = turn*j/slices, b = turn*(j+1)/slices;
    g.quad([side(a,z),side(b,z),side(b,z+height),side(a,z+height)],[Math.cos((a+b)/2),Math.sin((a+b)/2),0],paint);
    g.triangle([[0,y,z+height],side(a,z+height),side(b,z+height)],[0,0,1],paint);
    g.triangle([[0,y,z],side(b,z),side(a,z)],[0,0,-1],paint);
  }
}

function horizontalHoop(g,rx,ry,z,wire,paint) {
  g.surface(40,8,(u,v)=>{
    const a=turn*u, b=turn*v, x=Math.cos(a), y=Math.sin(a);
    const radial=unit([x/rx,y/ry,0]), n=[radial[0]*Math.cos(b),radial[1]*Math.cos(b),Math.sin(b)];
    return [[rx*x+wire*n[0],ry*y+wire*n[1],z+wire*n[2]],n];
  },paint,.035);
}

export function addSeattleTable(M,F,D,z0,z1,T,style) {
  const finish=color=>{
    const c=T(color);
    if(!M.plaza)return c;
    if(color==="#d9b27f")return [...c.slice(0,3),ASH/255];
    if(color==="#302f30")return [...T("#373a36").slice(0,3),ALLOY/255];
    return c;
  };
  const g=displaySpace(M,F,D,z0,finish), W=F.L, H=z1-z0, standing=style==="cafeHigh";
  if (standing) {
    disc(g,W*.37,0,.004,.037,"#343435");
    disc(g,W*.5,0,H-.025,.025,"#302f30");
    const radius=W*.293, h=H*.275;
    horizontalHoop(g,radius,radius,h,.011,"#373736");
    for (let j=0;j<3;j++) {
      const a=j*turn/3;
      g.tube([.027*Math.cos(a),.027*Math.sin(a),h-.017],[radius*Math.cos(a),radius*Math.sin(a),h],
        .008,.008,"#41413e");
    }
  } else {
    g.box(-W*.31,-D*.31,W*.31,D*.31,0,.032,"#393735");
    g.box(-W/2,-D/2,W/2,D/2,H-.030,H-.005,"#a88658");
    g.box(-W/2,-D/2,W/2,D/2,H-.005,H,"#d9b27f");
  }
  g.tube([0,0,.028],[0,0,H-.024],standing?.033:.036,.033,"#353432");
}

export function addCafeBowChair(M,F,D,z0,z1,T) {
  const g=displaySpace(M,F,D,z0,T), W=F.L, H=z1-z0, seat=Math.min(.45,H*.56);
  const wood="#c29b68";
  disc(g,Math.min(W,D)*.432,-.008,seat-.027,.027,"#caa877");
  for (const s of [-1,1]) for (const end of [-1,1]) {
    g.tube([s*W*.390,end*D*.373,.006],[s*W*.316,end*D*.285,seat-.015],.015,.020,wood);
  }
  // The bentwood stretcher meets the four legs below the round seat.
  horizontalHoop(g,W*.337*Math.SQRT2,D*.310*Math.SQRT2,seat*.69,.011,"#b59061");
  // A single bent rail rises from each side and bows around the back.
  const bow=Array.from({length:21},(_,i)=>{
    const a=Math.PI*i/20;
    return [-W*.47*Math.cos(a),D*(-.13+.585*Math.sin(a)),seat+(H-seat)*(.44+.515*Math.sin(a))];
  });
  sweptTube(g,bow,.019,wood,[0,0,1]);
  for(const s of [-1,1]) {
    g.tube([s*W*.316,D*.285,seat-.020],[s*W*.386,D*.19,seat+(H-seat)*.73],.016,.018,wood);
    g.tube([s*W*.316,-D*.285,seat-.018],[s*W*.47,-D*.13,seat+(H-seat)*.44],.016,.019,wood);
  }
}

// Bell shade, rolled rim and the lighter inner surface are separate surfaces.
export function addCafeBell(M,F,D,z0,z1,T) {
  const finish=color=>M.plaza && color==="#433e3b"?[...T("#5e5751").slice(0,3),ALLOY/255]:T(color);
  const g=displaySpace(M,F,D,z0,finish), r=Math.min(F.L,D)/2, H=z1-z0;
  const shell=[[1,.05],[1,.12],[.90,.17],[.66,.80],[.37,1.03],[.19,1.07],[.14,1.27]];
  for (const [scale,sgn,paint] of [[1,1,"#433e3b"],[.955,-1,"#f5d9a2"]]) {
    g.surface(32,shell.length-1,(u,v)=>{
      const j=Math.round(v*(shell.length-1)), [radius,z]=shell[j], a=turn*u;
      const [rb,zb]=shell[Math.max(0,j-1)],[rt,zt]=shell[Math.min(j+1,shell.length-1)];
      return [[r*scale*radius*Math.cos(a),r*scale*radius*Math.sin(a),z*r],unit([sgn*Math.cos(a),sgn*Math.sin(a),sgn*(rb-rt)/(zt-zb)])];
    },paint,.17);
  }
  g.ellipsoid([0,0,r*.27],[r*.18,r*.18,r*.28],"#fff2cd");
  g.tube([0,0,r*1.24],[0,0,H],.007,.007,"#595650");
  disc(g,.046,0,H-.024,.024,"#595650");
}

// Oak vertical boards, brushed steel counter, recessed plinth and cabinet doors.
export function addCafeJoinery(M,F,D,z0,z1,T,style) {
  const wall=style==="cafeCupboard",front=D/2;
  const woods=["#886c50","#947353","#87664a","#a27d57","#8e7053"];
  const finish=color=>{
    const c=T(color);
    if(M.plaza && woods.includes(color))return [...c.slice(0,3),ASH/255];
    if(M.plaza && color==="#b8b9b3")return [...c.slice(0,3),ALLOY/255];
    return c;
  };
  const g=displaySpace(M,F,D,z0,finish),W=F.L,H=z1-z0;
  // Clear the underside of the stainless cap. A coplanar panel here
  // flickered over half the worktop as the camera came close.
  g.box(-W/2,-front,W/2,front-.012,0,H-.025,"#584431");
  const n=Math.max(1,Math.round(W/(wall?.31:.21)));
  for (let i=0;i<n;i++) {
    const x=-W/2+W*i/n, next=x+W/n;
    g.box(x+.002,front-.014,next-.002,front,wall?.018:.075,H-.025,woods[(i*7+Math.floor(i/3))%woods.length]);
    if (wall && i%2===1) g.box(next-.046,front,next-.035,front+.01,.09,.165,"#5e5c51");
  }
  g.box(-W/2-.009,-front-.008,W/2+.009,front+.016,H-.025,H,wall?"#ad8f68":"#b8b9b3");
}

export function addCafePastryCase(M,F,D,z0,z1,T) {
  const g=displaySpace(M,F,D,z0,T), W=F.L, H=z1-z0, x=W/2, y=D/2;
  const pane=(a,b,c,d,n)=>M.glassy?.quad([a,b,c,d].map(g.point),g.normal(n),T("#e3ece9"));
  g.box(-x,-y,x,y,0,.045,"#6c6e69");
  for (const h of [.13,H*.56,H-.028]) {
    pane([-x,-y,h],[x,-y,h],[x,y,h],[-x,y,h],[0,0,1]);
    g.box(-x,y-.014,x,y,h-.008,h+.005,"#8d938b");
  }
  pane([-x,y,.041],[x,y,.041],[x,y,H],[-x,y,H],[0,1,0]);
  for (const end of [-x,x]) {
    pane([end,-y,.041],[end,y,.041],[end,y,H],[end,-y,H],[Math.sign(end),0,0]);
    for (const back of [-y,y]) g.tube([end,back,.041],[end,back,H],.008,.008,"#71776e");
  }
  for (const h of [.14,H*.56+.012]) for (let i=0;i<4;i++) {
    const px=(i-1.5)*W*.225;
    g.box(px-.092,-.105,px+.092,.105,h,h+.012,"#f0e8d6");
    const pastry=(i+(h>.17?1:0))%4;
    if(pastry===0 || pastry===3) {
      const colors=pastry===0?["#bd8144","#f4c981","#97583b","#edd59b"]:["#593930","#e6cf9f","#704230","#493028"];
      for(let j=0;j<4;j++)g.box(px-.058,-.07,px+.058,.044,h+.013+.017*j,h+.03+.017*j,colors[j]);
    }else{
      g.ellipsoid([px,.002,h+.047],[.078,.066,.039],pastry===2?"#b97b38":"#d69e55",.014);
      if(pastry===1)g.box(px-.071,-.061,px+.070,.058,h+.039,h+.049,"#89a247");
      else for(const off of [-.036,-.008,.026])g.box(px+off,-.021,px+off+.009,.019,h+.075,h+.083,"#e9c179");
    }
    g.box(px-.067,y-.077,px+.067,y-.066,h,h+.043,"#eee6cf");
    for(const j of [0,1])g.box(px-.043,y-.066,px+.035+j*.012,y-.064,h+.015+j*.012,h+.019+j*.012,"#816953");
  }
}

export function addRibbedMat(M,F,D,z0,z1,T) {
  const g=displaySpace(M,F,D,z0,T), x=F.L/2, y=D/2, H=z1-z0;
  g.box(-x,-y,x,y,0,H*.65,"#585755");
  const n=Math.ceil(D/.024);
  for (let i=0;i<n;i++) {
    const a=-y+i*D/n;
    g.box(-x+.009,a+.004,x-.009,a+D/n-.003,H*.65,H,i%3?"#76736c":"#696862");
  }
}

// Parallel recessed channels run all the way to the oblique street threshold.
export function addVestibuleGrate(m,r,z0,z1,T) {
  const [a,b,c,d]=r, up=[0,0,1], blend=(p,q,f)=>p.map((n,i)=>n+(q[i]-n)*f);
  m.polygon([r],z0+.001,up,T("#484942"));
  const pitch=.031, width=Math.hypot(b[0]-a[0],b[1]-a[1]), count=Math.round(width/pitch);
  for(let j=0;j<count;j++) {
    const u=(j+.09)/count,v=(j+.57)/count;
    const slat=[blend(a,b,u),blend(a,b,v),blend(d,c,v),blend(d,c,u)];
    m.quad(slat.map(p=>[p,z1]),up,T("#989990"));
    m.quad([[slat[0],z0],[slat[0],z1],[slat[3],z1],[slat[3],z0]],[-1,0,0],T("#777a71"));
  }
}

// Saw cuts follow the structural grid across the public floor. Clip them against
// the slab itself, including the descending staircase and the edge of the void.
const panelCache = new WeakMap();
export function concretePanels(area) {
  const previous=panelCache.get(area);
  if (previous) return previous;
  const origin=toXY([139.6847582,35.6061555]), a=-6.63*Math.PI/180, cs=Math.cos(a), sn=Math.sin(a);
  const intoGrid=([x,y])=>[(x-origin[0])*cs+(y-origin[1])*sn,(y-origin[1])*cs-(x-origin[0])*sn];
  const toWorld=([x,y])=>[origin[0]+x*cs-y*sn,origin[1]+x*sn+y*cs];
  const points=area.flat(2).map(intoGrid);
  if (!points.length) return area;
  const xs=points.map(p=>p[0]), ys=points.map(p=>p[1]);
  const x0=Math.min(...xs)-.2, x1=Math.max(...xs)+.2, y0=Math.min(...ys)-.2, y1=Math.max(...ys)+.2;
  const strips=[];
  const slot=(x,y,X,Y)=>strips.push([[[x,y],[X,y],[X,Y],[x,Y]].map(toWorld)]);
  for(let x=Math.ceil(x0/6.85)*6.85;x<x1;x+=6.85) slot(x-.006,y0,x+.006,y1);
  for(let y=Math.ceil(y0/3.43)*3.43;y<y1;y+=3.43) slot(x0,y-.006,x1,y+.006);
  const panels=strips.length ? polygonClipping.difference(area,...strips) : area;
  panelCache.set(area,panels);
  return panels;
}
