// IMG_1391.MOV 0.21–4.67 and 66.90–76.72. The directory, canopy,
// umbrella racks and metal ramp rail all sit outside the door plane.
import { tintBy, up, down, wallFrame } from "./campus3dEnvelope.js";
import { eightPost, eightPortal, eightHead, eightDownlights } from "./campus3dIshikawadaiEightPlan.js";
import { SHADED_ENTRY } from "./campus3dSunMaterials.js";
import { EIGHT_NORTH } from "./campus3dIshikawadaiGlazing.js";
import { approach } from "./campus3dEntrance.js";

function arch(mesh,F,S,kit){
  const [x,d,r]=eightPost;
  const {pt,band,face}=F;
  // The porch has one circular granite shaft on its west return. The
  // springing on the other side runs directly into the east wall.
  const point=(a,z,w)=>pt(x+w*Math.cos(a),d+w*Math.sin(a),z);
  for(let j=0;j<36;j++){
    const a=j*Math.PI/18,b=(j+1)*Math.PI/18;
    for(let k=0;k<5;k++){
      const z=.153+.855*k;
      const h=Math.min(4.071,z+.842);
      const fill=tintBy(S.stone,.808+.076*(k%3));
      mesh.quad([point(a,z,r),point(b,z,r),point(b,h,r),point(a,h,r)],null,fill);
      mesh.quad([point(a,h,r+.003),point(b,h,r+.003),point(b,h+.012,r+.003),point(a,h+.012,r+.003)],null,S.black);
    }
  }
  const h=x=>3.083+.489*Math.max(0,1-((x-32.917)/2.873)**2);
  for(let i=0;i<34;i++){
    const a=29.37+i*.208,b=29.37+(i+1)*.208;
    const u=h(a),v=h(b);
    const paint=tintBy(S.stone,.929+.043*Math.sin(i*.671));
    mesh.quad([pt(a,.684,u),pt(b,.684,v),pt(b,.684,4.042),pt(a,.684,4.042)],F.n,paint);
    mesh.quad([pt(a,.684,u),pt(b,.684,v),pt(b,-.038,v),pt(a,-.038,u)],down,tintBy(S.stone,.559));
    mesh.quad([pt(a,-.04,u),pt(b,-.04,v),pt(b,-.04,4.042),pt(a,-.04,4.042)],F.n.map(v=>-v),paint);
    mesh.quad([pt(a,.691,u-.009),pt(b,.691,v-.009),pt(b,.691,v+.022),pt(a,.691,u+.022)],F.n,S.mortar);
    if(i%5===1)face(a,a+.009,u+.017,4.038,.691,S.mortar);
  }
  band(29.089,30.116,3.021,3.87,-1.364,.038,tintBy(S.stone,.763));
  band(29.312,36.655,3.807,3.918,-4.089,.398,S.sash);
  for(let i=0;i<8;i++){
    const b=-3.924+.535*i;
    band(27.663,36.495,3.758,3.797,b,b+.529,tintBy(S.sash,1.112+.06*(i%3)));
  }
  for(let i=0;i<12;i++){
    const x=27.681+i*.784;
    band(x,x+.018,3.728,3.8,-4.013,.42,S.black);
  }
  for(const x of eightDownlights){
    kit.line([x,-.911,3.763],[x,-.911,3.718],.127,S.black,14);
    kit.line([x,-.911,3.718],[x,-.911,3.707],.098,S.lamp,16);
  }
  for(const x of [29.719,32.583,35.33])
    kit.line([x,-3.135,3.746],[x,-3.135,3.709],.059,S.black,12);
}

function pavement(mesh,F,S,kit){
  const {slab,rail,block}=kit;
  const {pt,band}=F;
  rail([28.914,1.199,.093],[28.914,-1.759,.293],
    {posts:4,bars:[.429,.729],paint:S.metal,radius:.018,half:.056});
  block(29.08,36.499,-.039,.667,3.096,4.081);
  block(36.419,37.003,-4.032,.433,.169,3.9);
  // In i8ent1-3 the outside tile is flush with the asphalt. The
  // single lip occupies the next tile, with a short metal bevel. Keep
  // the existing 28.00 m sill. The return to it has a shallow pitch.
  // Only the low paved grades use foot contact. A body-radius edge at
  // the upper lip would lift a pedestrian 30 cm before the plate ends.
  const opts={step:.246,grout:S.floorJoint,under:-.066,face:S.ochre,contact:.012};
  const ledge=t=>.30-.118*Math.max(0,t+2.39)/3.64;
  slab(29,36.999,-4.029,-2.39,.3,.3,S.floor,opts);
  slab(29,36.999,-2.39,1.25,.3,.182,S.floor,opts);
  slab(29,36.999,1.25,1.606,.028,.006,S.floor,opts);
  const tin=S.paint(0xb5b9bd,.324);
  slab(31.685,33.29,1.249,1.625,.193,.012,tin,{under:-.028,step:0,contact:.009});
  if(!mesh)return;
  slab(27.6,29,-4.027,-2.387,.305,.305,S.floor,opts);
  slab(27.614,28.935,-2.408,1.604,.303,.009,S.floor,opts);
  band(28.825,28.995,-.041,.614,-1.826,1.301,S.tile);
  band(28.812,29.006,.614,.631,-1.826,1.305,S.white);
  for(let j=0;j<12;j++){
    const t=-1.769+j*.26;
    band(28.81,29.004,.636,.643,t,t+.248,S.gray,false);
  }
  for(let j=0;j<6;j++){
    const t=1.174-j*.929;
    const h=ledge(t)+.013,H=ledge(t+.072)+.013;
    mesh.quad([pt(29.024,t,h),pt(36.976,t,h),pt(36.976,t+.072,H),pt(29.024,t+.072,H)],up,S.floorJoint);
    if(t<-2.419)band(27.635,29,.315,.319,t,t+.084,S.floorJoint,false);
    else {
      const h=.318-.0735*(t+2.408);
      mesh.quad([pt(27.641,t,h),pt(28.849,t,h),pt(28.849,t+.084,h-.006),pt(27.641,t+.084,h-.006)],up,S.floorJoint);
    }
  }
  for(let j=0;j<8;j++){
    const s=29.445+.986*j;
    band(s,s+.061,.313,.315,-4.019,-2.39,S.floorJoint,false);
    mesh.quad([pt(s,-2.39,.315),pt(s+.061,-2.39,.315),pt(s+.061,1.25,.197),pt(s,1.25,.197)],up,S.floorJoint);
  }
  for(let j=0;j<31;j++){
    const s=29.003+.256*j;
    if(s>31.56 && s<33.22)continue;
    F.face(s+.003,s+.251,.032,.18,1.256,tintBy(S.ochre,.826+.119*(j%2)));
  }
  // Round over the two beveled ends of the metal plate.
  for(const side of [-1,1]){
    const x=side===1?33.289:31.686;
    for(let i=0;i<9;i++){
      const p=t=>pt(x+side*.16*Math.sin(t),1.619-.371*Math.cos(t),.021+.173*Math.cos(t));
      const u=i*Math.PI/18,v=(i+1)*Math.PI/18,base=pt(x,1.618,.021);
      mesh.quad([p(u),p(v),base,base],up,tintBy(tin,1.015+i*.009));
    }
  }
  for(let i=0;i<=4;i++){
    const x=31.686+.4*i;
    kit.line([x,1.246,.196],[x,1.617,.023],.004,S.gray,4);
  }
  for(let i=0;i<12;i++){
    const t=1.251+.032*i,h=.198-.0153*i;
    kit.line([31.695,t,h],[33.286,t,h],.003,tintBy(tin,1.095),4);
  }
  band(36.419,36.989,.058,3.83,-4.008,.448,S.tile);
  band(30.537,35.95,.315,.324,-4.02,-3.551,S.sash);
  for(let i=0;i<13;i++){
    const d=-3.987+i*.034;
    band(32.786,34.754,.324,.33,d,d+.021,S.gray,false);
  }
  for(let i=0;i<2;i++){
    const x=32.871+1.029*i;
    band(x,x+.788,.312,.324,-3.414,-2.963,S.mortar,false);
  }
}

function umbrellaRacks(mesh,F,S,api){
  const W=wallFrame(mesh,F.at(36.421,0),F.at(36.421,1),-1,F.pt(0,0,0)[1]);
  const {band,face}=W;
  const {block,box,line,label}=approach(mesh,W,S,api);
  // Along +t, west is positive depth here.
  const white=S.white;
  for(const [t,w,dark] of [[-3.956,.564,true],[-3.356,1.196,false],[-2.128,1.179,false]]){
    block(t,t+w,.015,.438,.302,.992);
    if(!mesh)continue;
    const paint=dark?S.sash:white;
    band(t,t+w,.364,.404,.028,.418,paint);
    for(let k=0;k<8;k++){
      const x=t+w*(k+.5)/8;
      band(x,x+.017,.401,.409,.044,.39,S.gray);
    }
    for(const x of [t,t+w-.019]){
      for(const d of [.042,.388])band(x,x+.027,.308,.883,d,d+.032,paint);
      band(x,x+.026,.644,.872,.039,.425,paint);
    }
    band(t,t+w,.636,.887,.399,.427,paint);
    band(t,t+w,.878,.894,.033,.411,S.sash);
    // Many folded handles overlap in 69.32. Count the racks; the
    // umbrella distribution is a representative sample only.
    const cloths=[S.sash,white,S.gray,S.paint(0x40482f,.683),white,S.paint(0x282944,.415),white];
    const rng=api.seeded(Math.round((4+t)*8937));
    const n=dark?4:9;
    for(let i=0;i<n;i++){
      const a=t+.061+(w-.12)*i/(n-1),d=.127+rng()*.156;
      const u=a+.122*(rng()-.5),v=d+.084*(rng()-.5);
      const h=1.117+.163*rng(),color=cloths[Math.floor(rng()*cloths.length)];
      line([a,d,.403],[u,v,h-.069],.016,S.gray);
      line([a,d,.828],[u,v,h-.068],.049,color,6);
      for(let j=0;j<3;j++)
        line([a,d,.889],[u+.018*j-.015,v+.022*Math.sin(j*2.1),h-.102],.023,tintBy(color,.742+.128*j),5);
      const handle=dark&&i===1?S.paint(0xe4ba61,.126):i%3===0?white:S.sash;
      line([u,v,h-.109],[u,v,h],.012,handle);
      for(let j=0;j<6;j++){
        const p=theta=>[u+.039*(1-Math.cos(theta)),v,h+.039*Math.sin(theta)];
        line(p(j*Math.PI/6),p((j+1)*Math.PI/6),.011,handle,5);
      }
    }
  }
  if(!mesh)return;
  box(-3.732,-3.423,.01,.182,1.391,1.883,S.sash);
  face(-3.687,-3.476,1.478,1.805,.194,S.black);
  band(-3.938,-3.794,1.442,1.627,0,.064,S.gray);
  face(-3.905,-3.832,1.488,1.59,.068,[.496,1,.551,.5]);
  for(const t of [-3.229,-2.817])band(t,t+.334,1.59,1.863,.015,.053,white);
  band(-2.235,-1.885,1.548,1.872,.015,.291,S.metal);
  band(-1.747,-1.251,1.534,1.857,.004,.044,S.paint(0xae3331,.166));
  label(-1.499,.05,1.656,"NO SMOKING",.063,white,{kx:.857});
}

// Reading from the approach, x increases towards the west. The four
// rounded letters and two rings are separate enamel strokes. Dimensions
// are estimated from the width of the frosted light in i8ent1-2.
function elsiLetters(F,kit,ink){
  const width=.00278,x=t=>31.578-t*width,z=t=>1.804+t*width;
  function path(points,w=10.5){
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[c,d]=points[i];
      const r=.85/(Math.hypot(c-a,d-b)||1),u=(c-a)*r,v=(d-b)*r;
      F.brace(x(a-u),z(b-v),x(c+u),z(d+v),-3.975,w*width,.003,ink);
    }
  }
  function arc(cx,cy,rx,ry,a,b,count){
    return Array.from({length:count+1},(_,i)=>{
      const t=(a+(b-a)*i/count)*Math.PI;
      return [cx+rx*Math.cos(t),cy+ry*Math.sin(t)];
    });
  }
  path([[42,69],...arc(22,53,16,16,.5,1.5,9),[42,37]]);
  path([...arc(22,21,16,16,.5,1.5,9),[42,5]]);
  path([[58,74],...arc(73,20,15,15,1,1.5,6),[96,5]]);
  path([...arc(129,53,16.5,16,.025,1.5,14),...arc(129,21,16.5,16,.5,-.934,14)]);
  path([[169,74],[169,0]]);
  path(arc(203,54,16.8,16.6,0,2,21),10);
  path(arc(265,38,39,36,0,2,28),4.7);
  for(const sign of [-1,1]){
    path([[227,38+sign*10],[248,38+sign*4],[265,38+sign*1.9],
      [283,38+sign*4],[303,38+sign*10]],3.5);
    for(const [i,u] of [238,247,256,265,274,283,292].entries()){
      const h=Math.sqrt(1-((u-265)/39)**2)*33.6;
      const cut=10+(sign===1?[7,0,3,11,1,10,0]:[1,10,2,0,6,1,7])[i];
      path([[u,38+sign*cut],[u,38+sign*h]],3.6);
    }
  }
  kit.label(31.151,-3.98,1.743,"EARTH  LIFE  SCIENCE  INSTITUTE",.026,ink,{gap:.009,kx:1.18,stroke:.151});
}

function screen(F,S,api,kit,g){
  const {pt,face,band}=F;
  const {label}=kit;
  const [l,b,c,d,r]=eightPortal;
  const frame=S.black;
  const top=3.598;
  for(const x of eightPortal){
    band(x-.039,x+.039,.299,top+.019,-4.153,-3.912,frame);
    face(x-.028,x-.016,.336,top,-3.909,S.sash);
  }
  band(l-.031,r+.027,eightHead,2.833,-4.165,-3.885,frame);
  band(l-.038,r+.039,top-.061,top+.04,-4.176,-3.942,frame);
  band(c-.12,d+.12,eightHead-.021,eightHead+.137,-3.934,-3.787,S.sash);
  band(33.508,34.03,2.721,2.804,-3.788,-3.744,S.black);
  const pane=(a,b,z,h,col)=>api.glass.quad(
    [pt(a,-4.009,z),pt(b,-4.009,z),pt(b,-4.009,h),pt(a,-4.009,h)],F.n,col);
  const clear=S.night>.36?[.446,.434,.392,EIGHT_NORTH]:[.132,.139,.145,EIGHT_NORTH];
  for(let i=0;i<4;i++)pane(eightPortal[i]+.03,eightPortal[i+1]-.034,2.831,top-.056,clear);
  for(const [x,y] of [[l,b],[b,c],[d,r]]){
    band(x,y,.311,.384,-4.153,-3.943,S.black);
    if(x!==l)pane(x+.031,y-.031,.381,eightHead,clear);
  }
  // Model the transition from sun to the much darker lobby. This
  // optical layer fades before reaching the door, also while it slides.
  const shade=wallFrame(api.glass,F.a,F.b,-1,g);
  shade.face(b+.032,r-.052,.38,top-.059,-4.152,[.053,.061,.059,SHADED_ENTRY],[.028,.029,.034,SHADED_ENTRY]);
  shade.face(l+.032,b-.031,2.831,top-.059,-4.152,[.028,.029,.034,SHADED_ENTRY]);
  // Frost on the west sidelight only. Type is built from solid strokes.
  const frost=S.paint(0x9faeaa,.122);
  band(l+.021,b-.023,.377,eightHead,-4.135,-3.99,frost);
  face(l+.043,b-.047,.385,eightHead-.016,-3.988,
    S.paint(0xabb8b3,.092),S.paint(0x818886,.216));
  const red=S.paint(0x934647,.152);
  elsiLetters(F,kit,red);
  const cream=S.paint(0xece2c5,.097);
  face(32.236,32.689,1.875,2.102,-3.988,cream);
  label(32.39,-3.981,1.97,"AED",.083,red,{stroke:.158});
  kit.line([32.589,-3.979,2.011],[32.589,-3.97,2.011],.059,red,10);
  kit.line([32.575,-3.964,1.979],[32.595,-3.964,2.041],.007,cream,5);
  face(32.263,32.666,1.897,1.922,-3.978,S.sash);
  face(31.945,32.468,1.358,1.727,-3.984,cream);
  face(31.951,32.462,1.365,1.422,-3.973,S.paint(0xdfd06b,.151));
  label(32.105,-3.969,1.601,"NO",.048,S.sash);
  label(32.11,-3.969,1.522,"SMOKING",.046,S.sash);
  kit.line([32.36,-3.973,1.573],[32.36,-3.963,1.573],.083,red,16);
  kit.line([32.36,-3.962,1.573],[32.36,-3.957,1.573],.071,cream,16);
  kit.line([32.303,-3.951,1.564],[32.417,-3.951,1.564],.01,S.sash);
  kit.line([32.3,-3.947,1.513],[32.421,-3.947,1.634],.008,red);
  face(32.483,32.741,1.461,1.794,-3.988,cream);
  face(32.711,32.751,1.468,1.788,-3.974,S.paint(0x587093,.145));
  for(const s of [32.551,32.618])face(s,s+.012,1.499,1.761,-3.978,red);
}

export function eightEntrance(mesh,F,g,S,api){
  const kit=approach(mesh,F,S,api);
  pavement(mesh,F,S,kit);
  umbrellaRacks(mesh,F,S,api);
  if(!mesh)return;
  screen(F,S,api,kit,g);
  arch(mesh,F,S,kit);
}
