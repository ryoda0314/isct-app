// Reading chairs and the low tables on the south side. Work in the
// chair's own coordinate frame. The +Y axis always points at the knees.
import { paint, ASH, FELT } from "./campus3dTakiSpace.js";
import { bentBack, rounded, runTube, white } from "./campus3dTakiJoinery.js";
import { printTop } from "./campus3dTakiPrints.js";

const oak=paint(0xd9bb8a,ASH),end=paint(0xb08653,ASH),flat=paint(0xe1c49a,56);
const fair=paint(0xe3d9c4,56),dark=paint(0x4b423c,56),trim=paint(0x352f2d);
const grey=paint(0xb5b2a7),brown=paint(0xbba17b,ASH);

// Bevelled foam with a stitched seam at the widest section. Sections
// close in on both sides. A small tilt supports leaning backs and seats.
export function pad(g,w,d,r,z,h,cloth,tilt=0,steps=3){
  const c=Math.cos(tilt),s=Math.sin(tilt);
  const rot=(x,y,u)=>[x,c*y-s*u,s*y+c*u];
  const xyz=(x,y,u)=>{const p=rot(x,y,u);p[2]+=z;return p;};
  const radius=Math.min(r,w*.49,d*.49);
  const a=Math.min(.034,h*.29,radius*.6);
  const N=(steps+1)*4;
  let prev;
  for(const [e,t] of [[a,0],[a*.2,.13],[0,.53],[a*.18,.8],[a*.59,.954],[a,1]]){
    const q=[];
    for(let k=0;k<N;k++){
      const j=Math.floor(k/(steps+1)),u=(j+(k%(steps+1))/steps)*Math.PI/2;
      const x=(j===0 || j===3?1:-1)*(w/2-radius)+(radius-e)*Math.cos(u);
      const y=(j<2?1:-1)*(d/2-radius)+(radius-e)*Math.sin(u);
      q.push({x,y,p:xyz(x,y,h*(t-.5))});
    }
    if(prev)for(let j=0;j<N;j++){
      const u=(j+1)%N,p=q[j],n=q[u],v=prev[j];
      const dx=n.x-p.x,dy=n.y-p.y,dr=Math.hypot(p.x-v.x,p.y-v.y)*(t<.54?-1:1);
      const length=Math.hypot(dx,dy)||1,dz=h*(t===1?.046:t===.954?.154:t===.8?.27:t===.53?.4:.13);
      const m=Math.hypot(dr,dz)||1;
      g.face(v.p,prev[u].p,n.p,p.p,rot(dy/length*dz/m,-dx/length*dz/m,dr/m),cloth);
    }
    if(t===0 || t===1){
      const normal=g.world(rot(0,0,t===1?1:-1));
      for(let j=1;j<N-1;j++){
        for(const k of t?[0,j,j+1]:[0,j+1,j])g.m.vert(...g.pt(q[k].p),normal,cloth);
      }
    }
    prev=q;
  }
}

// Sweep a flat laminated strip along YZ. The path turns continuously at
// the two knees of the arm. The inner and outer faces meet at the joins.
export function laminate(g,x,w,d,path,wood=oak){
  let prev=null;
  for(let j=0;j<path.length;j++){
    const [y,z]=path[j];
    const [a,b]=path[Math.max(0,j-1)],[e,f]=path[Math.min(path.length-1,j+1)];
    const length=Math.hypot(e-a,f-b)||1;
    const u=(f-b)/length,v=(a-e)/length;
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,k])=>
      [x+i*w*.5,y+k*d*.5*u,z+k*d*.5*v]);
    if(prev){
      for(let k=0;k<4;k++){
        const n=(k+1)%4;
        const normal=k%2?[k===1?1:-1,0,0]:k===0?[0,-u,-v]:[0,u,v];
        g.face(prev[k],prev[n],corners[n],corners[k],normal,k%2?end:wood);
      }
    }
    prev=corners;
  }
}

function recliner(g,h,it){
  const cloth=paint(it.cloth,FELT);
  for(const s of [-1,1]){
    const x=.315*s;
    laminate(g,x,.057,.024,[[-.36,.016],[.205,.016],[.237,.029],[.244,.056],
      [.201,.182],[.15,.346],[.152,.419],[.179,.486],[.213,.54],
      [.215,.565],[.197,.58],[.153,.587],[-.262,.587]],flat);
    laminate(g,x,.047,.023,[[-.344,.019],[-.275,.086],[-.185,.327],
      [-.18,.427],[-.316,.847],[-.35,.989]],flat);
    g.tube([x-.029,-.228,.58],[x+.029,-.228,.58],.012,end,oak,7);
  }
  for(const y of [-.327,.133])g.box(-.316,.316,y-.023,y+.023,.013,.038,flat);
  g.box(-.309,.309,-.201,.24,.291,.316,flat);
  g.box(-.309,.309,-.358,-.329,.881,.984,flat);
  pad(g.at(0,.027),.607,.598,.081,.346,.099,cloth,.11);
  pad(g.at(0,-.22),.604,.484,.073,.589,.137,cloth,1.852);
  pad(g.at(0,-.277),.601,.276,.071,.895,.153,cloth,1.773);
}

function footrest(g,h,it) {
  for(const x of [-.254,.254])for(const s of [-1,1]){
    g.tube([x*1.06,s*.214,.004],[x,s*.113,.311],.021,oak,null,6);
  }
  rounded(g,.614,.464,.055,.288,.021,flat,end,2);
  pad(g,.618,.463,.074,.348,.096,paint(it.cloth,FELT),-.037);
}

function lowSettee(g,h,it) {
  const cloth=paint(it.cloth,FELT);
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=.633*s,y=.256*t;
    g.tube([x,y,.004],[x,y,.018],.014,end,null,6);
    g.turn(x,y,[[.016,.011],[.13,.024,oak],[.179,.027,oak]],7);
  }
  rounded(g,1.419,.613,.104,.151,.041,cloth,cloth,3);
  pad(g.at(0,.056),1.478,.624,.123,.271,.19,cloth,0,4);
  const oneSide=[[-.277,.6,.739],[-.307,.61,.653],[-.277,.548,.687],[-.205,.424,.751],[-.074,.387,.759],[.097,.354,.771],[.231,.34,.764]];
  // Curved backs turn into low arms. Use swept profiles instead of box
  // ends, and splay the back out slightly above the seat cushion.
  const ends=oneSide.slice(1).reverse().map(([y,z,x])=>[-x,y,z]);
  const course=[...ends,[-.60,-.317,.72],[-.518,-.335,.737],[0,-.345,.74],
    [.518,-.335,.737],[.60,-.317,.72],...ends.slice().reverse().map(([x,y,z])=>[-x,y,z])];
  let last;
  for(let i=0;i<course.length;i++){
    const [x,y,z]=course[i],a=course[Math.max(0,i-1)],b=course[Math.min(course.length-1,i+1)];
    const length=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/length,ny=(a[0]-b[0])/length;
    const sections=[[-.059,.246],[-.085,.311],[-.052,z-.057],[-.038,z-.009],
      [0,z],[.032,z-.014],[.049,z-.05],[.036,.235],[.012,.179],[-.042,.178]];
    const ring=sections.map(([u,h])=>[x+nx*u,y+ny*u,h]);
    if(last)for(let j=0;j<ring.length;j++){
      const k=(j+1)%ring.length,dr=sections[k][0]-sections[j][0],dh=sections[k][1]-sections[j][1];
      const n=Math.hypot(dr,dh)||1;
      g.face(last[j],ring[j],ring[k],last[k],[-dh*nx/n,-dh*ny/n,dr/n],cloth);
    }
    if(i===0 || i===course.length-1){
      for(let j=1;j<ring.length-1;j++){
        for(const k of [0,j,j+1])g.m.vert(...g.pt(ring[k]),g.world([0,1,0]),cloth);
      }
    }
    last=ring;
  }
}

function ovalWire(g,h,it,M){
  const w=it.dark?.984:h>.48?1.218:1.015;
  const d=h>.48?.742:.634;
  const col=it.dark?dark:fair,lip=it.dark?trim:grey;
  rounded(g,w,d,d*.47,h-.022,.022,col,lip,8);
  for(const s of [-1,1]) {
    const x=w*.325*s;
    const path=[[-.079,0,.011],[0,0,.011],[x*.82,0,.011],[x,.05,.011],
      [x,.205,.011],[x*.968,.231,.02],[x*.791,.241,h-.028]];
    runTube(g,path,.009,white);
    runTube(g,path.slice(2).map(([a,b,c])=>[a,-b,c]),.009,white);
    g.tube([x*.795,.243,h-.03],[x*.795,-.244,h-.03],.009,white);
  }
  if(it.dark)g.tube([-.28,-.189,h+.004],[-.203,-.102,h+.005],.0049,trim,null,5);
  if(w>1.1)printTop(M,g.at(.19,-.031,0,-.158),"flyer",-.076,.078,-.117,.109,h+.001);
}

function saddle(g,h,it){
  const cloth=paint(it.cloth,FELT);
  for(const s of [-1,1]){
    const y=.172*s;
    for(const t of [-1,1]){
      const x=.186*t;
      g.box(x-.014,x+.014,y-.014,y+.014,.003,h-.024,oak);
    }
    g.box(-.198,.198,y-.01,y+.01,.216,.237,oak);
    g.box(-.211,.211,y-.008,y+.008,h-.06,h-.024,end);
    g.box(.186*s-.011,.186*s+.011,-.17,.17,.325,.351,oak);
  }
  const pos=t=>h-.021+.021*t*t;
  for(let j=0;j<8;j++){
    const a=j*.25-1,b=a+.25,x=a*.219,v=b*.219;
    g.face([x,-.199,pos(a)],[v,-.199,pos(b)],[v,.199,pos(b)],[x,.199,pos(a)],[-.09*(a+b),0,.986],cloth);
    for(const s of [-1,1]){
      const y=s*.199;
      g.face([x,y,pos(a)],[v,y,pos(b)],[v,y,pos(b)-.021],[x,y,pos(a)-.021],[0,s,0],cloth);
      g.face([x,y,pos(a)-.021],[v,y,pos(b)-.021],[v,y,pos(b)-.033],[x,y,pos(a)-.033],[0,s,0],flat);
    }
  }
  for(const s of [-1,1])g.box(s*.215-.007,s*.215+.007,-.21,.21,h-.033,h,flat);
}

function nest(g,h,it){
  const cloth=paint(it.cloth,FELT);
  for(let k=0;k<3;k++){
    const p=g.at(0,0,0,k*Math.PI*2/3);
    p.box(.135,.168,-.02,.02,.002,h-.027,oak);
    p.box(.03,.166,-.021,.021,h-.047,h-.03,oak);
  }
  g.turn(0,0,[[h-.037,.17],[h-.03,.181,flat],[h-.011,.181,cloth],[h,.172,cloth]],14,cloth);
}

function perch(g,h) {
  for(const x of [-.19,.19]){
    runTube(g,[[x,-.197,.018],[x,.172,.018],[x,.175,.687],[x,-.143,.687],
      [x,-.166,.693],[x,-.213,.921]],.011,grey);
  }
  g.tube([-.189,.176,.261],[.189,.176,.261],.011,grey);
  rounded(g,.413,.414,.047,.684,.039,trim,trim,3);
  bentBack(g.at(0,.313),[[.012,.807],[.031,h],[.048,h],[.041,.809]],.489,.429,trim,8);
}

export const loungeFittings={recliner,footrest,lowSettee,ovalWire,saddle,nest,perch};
