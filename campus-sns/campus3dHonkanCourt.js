// From the lecture building to Honkan Entrance 8. IMG_1381.MOV
// 115.47–142.86 and 681.57–692.48 s. Measurements: estimate-court.py.
// The top straight nosing and the vertical axis of the main arch define
// the origin. Positive y points towards B1, positive x towards B32.
const a=Math.cos(7.7*Math.PI/180),b=Math.sin(7.7*Math.PI/180);
const xy=(x,y)=>[a*(37.891+x)+b*(y-10.323),a*(y-10.323)-b*(37.891+x)];
const right=7.36,back=4.027;
const altitude=.13;  // Relative to the lecture building ground reference.
const up=[0,0,1],down=[0,0,-1];
const colour=(r,g,b)=>[r/255,g/255,b/255,79/255];
const stone=colour(202,194,173),top=colour(214,207,189),side=colour(177,166,142);
const pale=colour(214,211,197),soffit=colour(202,199,183),fan=colour(150,141,126);
const granite=colour(163,156,147),rust=colour(91,68,57),white=colour(226,222,208);
const iron=colour(73,67,62),dark=colour(45,42,39),soil=colour(80,67,51);
const steel=colour(137,133,127),amber=colour(223,195,78),warning=colour(164,159,157);
const red=colour(193,59,34),lead=colour(93,88,82),silver=colour(184,180,171);

const H=.775,R=2.283,dr=.279,dt=.271,L=3.751;
const outer=1.237,mouth=2.895,head=H+1.904,half=1.269,wing=2.81;
const radius=.684,rim=.224,edge=-.205,depth=.65;
const start=2.842,ramp=-.046,run=1.435,finish=4.16;

// Preserve the saved features, the balustrades and both access decks.
// Replace the old stack of discs, stone boxes and four temporary posts
// as a unit, only when the survey and its recorded footprint still match.
export function courtPlan(features,toXY,toLngLat){
  if(!features.some(f=>f.lowerHall && f.id==="hon-int-b1"))return features;
  const ids=new Map();
  for(const f of features)if(f.id?.startsWith("hon-"))ids.set(f.id,f);
  const marked=new Map();
  function at(p,s,t){
    const [x,y]=toXY(p);
    return Math.hypot(a*x-b*y-s,b*x+a*y-t)<.011;
  }
  for(const [id,k,n,h,x,y,X,Y] of [
    ["court-c-step1",1,32,.2,40.697,-7.899,35.802,-7.9],
    ["court-c-step2",2,32,.4,40.249,-7.893,36.249,-7.896],
    ["court-c-step3",3,32,.6,39.802,-7.897,36.696,-7.891],
    ["court-c-step4",4,32,.8,39.353,-7.89,37.153,-7.897],
    ["court-c-step5",5,4,.6,35.604,-7.244,40.894,-6.249],
    ["court-c-step6","entry",4,.8,35.599,-6.741,40.894,-6.249],
    ["lect-nbox-w","west",4,5.93,25.868,-10.352,35.551,-6.244],
    ["lect-nbox-e","east",4,5.93,40.946,-10.351,50.538,-6.244],
    ["lect-nbox-w-step","left",4,.83,32.702,-11.253,35.253,-10.326],
    ["lect-nbox-e-step","right",4,.83,41.351,-11.248,43.894,-10.333]
  ]){
    const f=ids.get("hon-"+id);
    if(!f || f.type!=="building" || f.court8 || f.base || f.members || f.panels ||
       f.material!=="granite" || f.height!==h || f.coords?.length!==n ||
       f.groundRef?.[0]!==139.6837253 || f.groundRef[1]!==35.6044395 ||
       !at(f.coords[0],x,y) || !at(f.coords[n/2],X,Y))return features;
    if(h===5.93){
      const [u,v]=f.windows||[],offset=k==="east"?44.042:35.402;
      if(!u || !v || f.windows.length!==2 || u.kind!=="dark" || v.kind!=="dark" ||
         u.bottom!==.83 || v.bottom!==2.28 || u.top!==4.58 || v.top!==4.38 ||
         !at(u.coords[0],offset,-10.35) || !at(v.coords[0],k==="east"?48.28:29.539,-10.346))return features;
    }else if(f.windows)return features;
    marked.set(f,{...f,court8:k});
  }
  const deck=ids.get("hon-lect-deck-n"),bridge=ids.get("hon-lect-br-n");
  if(deck?.base!==3.38 || deck.height!==5 || bridge?.base!==4.55 || !deck.members ||
    !at(deck.coords[0],31.867,-19.125) || !at(deck.coords[2],43.995,-11.349) ||
    !at(bridge.coords[0],35.482,-11.347) || !at(bridge.coords[2],40.401,-6.249))return features;
  const west=ids.get("hon-lect-deck-w");
  if(west?.lectureArcade?.side==="west" && west.lectureArcade.floor===.13 &&
     at(west.coords[2],31.865,-11.344) && at(west.coords[1],31.863,-62.666))
    marked.set(west,{...west,courtBend:true});
  // 109.51, 111.46, 113.68, 115.47 and 117.15: after the
  // last full opening the concrete screen ends in a broad vertical
  // blade. The canopy projects past it. Keep the existing spring
  // profile, tie holes, low clearance, and all the H-section posts.
  for(const [dir,x] of [["w",-8.867],["e",8.961]]){
    const f=ids.get("hon-lect-deck-"+dir);
    if(!f?.lectureArcade || f.base!==3.38 || f.height!==5 || !f.panels)continue;
    const arches=f.panels.filter(p=>p.kind==="castArch");
    const p=arches.at(-2),q=arches.at(-1);
    if(!p || !q || p.coords.length!==22 || q.coords.length!==13 || p.thickness!==.3 ||
       q.thickness!==.3 || p.zs[10]!==.58 || q.zs[10]!==.58 || q.zs[12]!==3.38 ||
       !at(p.coords[0],37.891+x,-17.43) || !at(p.coords[10],37.891+x,-16.11) ||
       !at(q.coords[0],37.891+x,-13.154) || !at(q.coords[12],37.891+x,-11.346))continue;
    const end=toLngLat(xy(x,-2.892));
    const blade={...p,courtEnd:true,coords:[...p.coords.slice(0,11),end,end],
      zs:[...p.zs.slice(0,11),.58,3.38]};
    const panels=f.panels.filter(v=>v!==q).map(v=>v===p?blade:v);
    marked.set(f,{...(marked.get(f)||f),panels});
  }
  const supports=deck.members.filter(q=>q.size===.45 && q.zs.length===2 &&
    q.zs[0]===.13 && q.zs[1]===3.38 && !q.kind && q.coords.length===2 &&
    [43.599,40.759,34.923,32.302].some(s=>q.coords.every(p=>at(p,s,-15.38))));
  if(supports.length!==4)return features;
  marked.set(deck,{...deck,base:L+altitude+.031,members:deck.members.filter(m=>!supports.includes(m))});
  return features.map(f=>marked.get(f)||f);
}

const rect=(x,y,X,Y)=>[xy(x,y),xy(X,y),xy(X,Y),xy(x,Y)];
const tau=Math.PI*2;
const loop=(r,n=44)=>Array.from({length:n},(_,j)=>xy(r*Math.cos(tau*j/n),r*Math.sin(tau*j/n)));
const theta=(r,d)=>Math.asin(Math.max(-1,Math.min(1,d/r)));
const arc=(r,d,n)=>Array.from({length:n+1},(_,i)=>{
  const t=theta(r,d),p=Math.PI+t+(Math.PI-2*t)*i/n;
  return xy(r*Math.cos(p),r*Math.sin(p));
});

export function courtEight(m,f,g0,solid){
  const z=g0+altitude,k=f.court8;
  const P=(x,y,h)=>[xy(x,y),z+h];
  const block=(x,y,X,Y,h,H,c,contact)=>{
    if(solid)solid(rect(x,y,X,Y),z+h,z+H,contact);
    else box(x,y,X,Y,h,H,c);
  };
  function box(x,y,X,Y,h,H,c){
    m.prism([xy(x,Y),xy(X,Y)],[xy(x,y),xy(X,y)],[z+h,z+h],[z+H,z+H],
      {side:c,top:c,bottom:c},{bottom:true});
  }
  function sheet(x,y,X,Y,h,c){
    m.quad([P(x,y,h),P(X,y,h),P(X,Y,h),P(x,Y,h)],up,c);
  }
  function panel(p,q,h,H,c){
    m.quad([[p,z+h],[q,z+h],[q,z+H],[p,z+H]],null,c);
  }
  function strip(p,q,w,h,c){
    const u=q[0]-p[0],v=q[1]-p[1],d=w*.5/Math.hypot(u,v);
    const edge=(r,s)=>[[r[0]+d*s*v,r[1]-d*s*u],z+h];
    m.quad([edge(p,1),edge(q,1),edge(q,-1),edge(p,-1)],up,c);
  }
  function cylinder(x,y,h,H,r,R,c,n=12){
    const ring=(j,h,r)=>P(x+r*Math.cos(tau*j/n),y+r*Math.sin(tau*j/n),h);
    for(let i=0;i<n;i++){
      m.quad([ring(i,h,r),ring(i+1,h,r),ring(i+1,H,R),ring(i,H,R)],null,c);
      for(const p of [ring(i,H,R),ring(i+1,H,R),P(x,y,H)])m.vert(...p,up,c);
    }
  }
  function pipe(x,y,h,X,Y,H,r,c,n=8){
    const u=X-x,v=Y-y,w=H-h,d=Math.hypot(u,v),l=Math.hypot(u,v,w);
    const C=d?u/d:1,S=d?v/d:0;
    const pt=(j,t)=>{
      const p=tau*j/n,a=r*Math.cos(p),b=r*Math.sin(p);
      return P(x+t*u+a*S+b*C*w/l,y+t*v-a*C+b*S*w/l,h+t*w-b*d/l);
    };
    for(let i=0;i<n;i++)m.quad([pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1)],null,c);
  }
  // The straight runs are tangent to neither the axis nor a full
  // circle. Intersect each riser with its own concentric arc.
  if(typeof k==="number"){
    const i=5-k,r=R+i*dr,d=i*dt,h=k*H/5;
    const face=[xy(-right,-d),...arc(r,d,40),xy(right,-d)];
    const ring=[xy(-right,back),...face,xy(right,back)];
    if(solid){
      solid(ring,z-.19,z+h,.004);
      return;
    }
    m.polygon([ring],z+h,up,i?stone:top);
    for(let j=1;j<face.length;j++){
      const p=face[j-1],q=face[j];
      panel(p,q,h-H/5-(i===4?.163:0),h-.012,side);
      panel(p,q,h-.012,h,stone);
      strip(p,q,.013,h+.002,top);
    }
    for(const s of [-1,1])panel(xy(s*right,-d),xy(s*right,i?dt-d:back),-.17,h,side);
    return;
  }
  // The curved intrados, lower edge of the lintel and collision
  // clearance all share the same spring and radius.
  function opening(x,y,Y,r,base,h,c=granite){
    const n=32;
    const arch=(i,j=0)=>[x-(r+j)*Math.cos(Math.PI*i/n),base+(r+j)*Math.sin(Math.PI*i/n)];
    if(solid){
      solid(rect(x-r,y,x+r,Y),(u,v)=>{
        const d=u*a-v*b-37.891-x;
        return z+base+Math.sqrt(Math.max(0,r*r-d*d));
      },z+h,.018);
      return;
    }
    const t=Array.from({length:n+1},(_,i)=>arch(i));
    m.prism(t.map(([e])=>xy(e,Y)),t.map(([e])=>xy(e,y)),
      t.map(([,w])=>z+w),t.map(()=>z+h),{side:c,top:c,bottom:fan},
      {bottom:true,caps:false});
    for(let i=0;i<n;i++){
      const [l,b]=t[i],[u,w]=t[i+1],w1=(i===15||i===16)?.139:.073;
      const [L,B]=arch(i,w1),[U,W]=arch(i+1,w1);
      const cy=y-.014;
      m.quad([P(l,cy,b),P(u,cy,w),P(U,cy,W),P(L,cy,B)],null,i%6<2?stone:colour(176,163,148));
      m.quad([P(l,cy,b),P(u,cy,w),P(u,y+.014,w),P(l,y+.014,b)],down,fan);
      if(i%2===0 && i){
        const [l0,b0]=arch(i-.038,-.003),[l1,b1]=arch(i+.038,-.003);
        const [l2,b2]=arch(i+.038,w1),[l3,b3]=arch(i-.038,w1);
        m.quad([P(l0,cy-.002,b0),P(l1,cy-.002,b1),P(l2,cy-.002,b2),P(l3,cy-.002,b3)],null,pale);
        m.quad([P(l0,y,b0),P(l1,y,b1),P(l1,Y,b1),P(l0,Y,b0)],down,pale);
      }
    }
  }

  // The lip against the grass, short straight runs and raised platform
  // on both sides. There is a drop on the outside of the kerb.
  if(k==="left" || k==="right"){
    const s=k==="left"?-1:1;
    const slab=(l,r,y,Y,h,U,c)=>block(s===1?l:-r,y,s===1?r:-l,Y,h,U,c,.013);
    slab(right,11.45,-.614,back,-.245,H,granite);
    slab(11.45,12.117,.78,back,-.245,H,granite);
    slab(right,7.87,-1.281,-.614,-.225,H,granite);
    slab(7.87,11.55,-.773,-.614,-.215,H+.024,granite);
    if(!m)return;
    slab(right,11.452,-.621,.873,H-.121,H+.002,top);
    slab(7.87,11.55,-.784,-.591,H-.137,H+.063,stone);
    slab(right-.006,7.885,-1.303,-.605,H-.139,H+.022,stone);
    // Small safety cone beneath the east coping (138.74, 140.24).
    if(s>0){
      box(7.894,-1.441,8.22,-1.115,0,.044,dark);
      cylinder(8.057,-1.278,.044,.213,.121,.084,red);
      cylinder(8.057,-1.278,.213,.303,.084,.063,white);
      cylinder(8.057,-1.278,.303,.497,.063,.021,red);
    }
    return;
  }
  if(k==="east" || k==="west"){
    const s=k==="west"?-1:1,east=s===1;
    const lower=outer+.886,roof=5.8;
    const slab=(l,r,y,Y,h,U,c)=>block(east?l:-r,y,east?r:-l,Y,h,U,c);
    const bays=[[4.073,7.11],[8.124,11.078]];
    const dash=(l,r,y,Y,h,U,c)=>box(east?l:-r,y,east?r:-l,Y,h,U,c);
    // Two full-height openings. The shorter arched recess at the
    // outer end is blind (115.47 east, 133.89 west).
    for(const [l,u] of bays)opening(s*(l+u)/2,outer,lower,(u-l)/2,head,roof-.148);
    for(const [l,u] of [[wing,4.073],[7.11,8.124],[11.078,12.374]]){
      slab(l,u,outer,lower,H,roof-.148,granite);
    }
    slab(wing,3.66,lower,3.632,H,roof-.148,granite);
    slab(11.33,12.374,lower,4.056,H,roof-.148,granite);
    slab(wing,12.374,lower,back,4.064,roof-.148,fan);
    slab(wing-.125,12.519,outer-.119,back+.042,roof-.148,roof,fan);
    slab(3.563,11.43,3.932,back,H,4.064,fan);
    slab(3.558,11.37,3.238,3.936,3.545,4.069,granite);
    slab(6.801,7.58,3.41,3.945,H,3.545,granite);
    const sill=2.108,T=4.99;
    slab(12.374,15.845,2.894,4.131,-.163,T,granite);
    slab(12.374,15.845,2.702,2.896,-.158,sill,granite);
    slab(12.374,13.041,2.702,2.896,sill,T,granite);
    slab(14.217,15.845,2.702,2.896,sill,T,granite);
    opening(s*13.629,2.702,2.896,.588,3.622,T);
    slab(12.378,15.916,2.603,4.14,T,T+.134,fan);
    const acX=east?8.335:5.493,acY=east?3.12:3.14;
    slab(acX-.426,acX+.426,acY,acY+.511,H,H+(east?1.243:.756),white);
    // Low service cabinet, wheeled rails and pipe chases stay clear
    // of the walking opening and share its collision world.
    if(east)slab(8.983,10.606,2.947,3.197,H,H+1.204,iron);
    else{
      slab(5.933,6.974,3.147,3.65,H,H+.804,white);
      slab(10.437,11.148,2.452,3.747,H,H+1.801,steel);
    }
    if(!m)return;
    dash(12.951,14.309,2.482,2.905,sill-.133,sill+.022,fan);
    dash(12.997,14.258,2.59,2.76,sill-.21,sill-.127,granite);
    for(const [l,r] of bays){
      for(const [x,X] of [[l-.089,l],[r,r+.089]])dash(x,X,outer-.016,outer+.006,H,head,stone);
    }
    // Frames and separate glazing behind the stonework. The west
    // window next to the compressor has a vertical grille.
    function window(l,u,h,A,n,grille=false){
      dash(l-.065,u+.065,3.817,3.936,h-.079,A+.063,dark);
      dash(l,u,3.797,3.836,h,A,colour(80,86,83));
      for(let i=0;i<=n;i++){
        const x=l+(u-l)*i/n;
        dash(x-.017,x+.017,3.753,3.807,h,A,silver);
      }
      for(const a of [h,h+(A-h)*.414,A])dash(l,u,3.741,3.8,a-.026,a+.026,silver);
      dash(l-.094,u+.094,3.685,3.854,h-.107,h-.042,steel);
      if(grille){
        for(let x=l+.046;x<u;x+=.091)dash(x,x+.016,3.696,3.723,h,A,iron);
        for(const z of [h,A,h+.603])dash(l,u,3.69,3.735,z-.02,z+.018,lead);
      }
    }
    if(east){
      window(4.304,5.977,1.487,3.064,3);
      window(7.777,9.889,1.571,3.1,4);
      window(10.411,11.247,1.601,3.112,1);
      for(const x of [8.983,10.562]){
        dash(x-.016,x+.043,2.916,3.217,H,H+1.205,rust);
        for(const y of [2.966,3.141])cylinder(s*x,y,H,H+.141,.046,.05,lead,8);
      }
      for(const h of [H+.265,H+.796,H+1.096])dash(8.981,10.572,2.914,2.975,h,h+.037,rust);
    }else{
      window(5.936,6.911,1.532,3.069,2);
      window(4.053,5.152,1.579,3.056,1,true);
      pipe(-5.014,3.587,H+.051,-5.014,3.587,H+.784,.017,silver);
      dash(4.971,5.072,3.54,3.733,1.37,1.652,white);
      dash(4.266,4.374,3.851,3.935,1.116,1.252,steel);
      window(8.139,9.403,1.46,3.131,2);
      window(10.136,11.129,1.553,3.12,2,true);
      dash(10.439,11.146,2.44,2.466,H+.247,H+1.605,lead);
      dash(10.562,10.934,2.421,2.45,H+.669,H+1.106,fan);
      dash(10.371,11.136,2.328,3.749,H+.024,H+.112,iron);
    }
    // Round condenser fan, trim and grille. 118.36 shows the eastern
    // stacked pair. 135.62 shows a single lower unit to the west.
    for(let j=0;j<(east?2:1);j++){
      const h=H+(east?.317:.422)+.579*j,r=east?.17:.223;
      dash(acX-.373,acX+.377,acY-.031,acY+.016,h-.249,h+.25,white);
      const x=acX+(east?-.065:.063);
      for(let i=0;i<16;i++){
        const p=k=>P(s*(x+r*Math.cos(k*tau/16)),acY-.041,h+r*Math.sin(k*tau/16));
        for(const v of [p(i),p(i+1),P(s*x,acY-.041,h)])m.vert(...v,[-b,-a,0],iron);
      }
      for(let i=-4;i<=4;i++){
        const w=r*Math.sqrt(1-(i*.21)**2),v=h+i*.21*r;
        dash(x-w,x+w,acY-.058,acY-.05,v-.005,v+.005,steel);
      }
      for(let i=0;i<6;i++){
        const w=h+.057*i-.142,D=east?.213:-.316;
        dash(acX+D,acX+D+.103,acY-.048,acY-.042,w,w+.018,steel);
      }
    }
    for(const [i,h] of [3.189,3.391,3.856].entries()){
      const y=i===2?2.828:3.235+.214*i;
      pipe(s*3.386,y,h,s*11.281,y,h,i===1?.058:.032,i?white:steel);
      const x=s*[6.79,10.103,4.583][i];
      pipe(x,y,h,x,3.68,h,.037,white);
      pipe(x,3.68,h,x,3.68,H+.082,i===1?.055:.03,steel);
    }
    return;
  }
  if(k!=="entry")return;
  const spring=mouth+depth;
  opening(0,mouth,spring,half,head,4.471);
  // Recessed stone reveals behind the opening. The return of the
  // hall's own shell starts 4.03 m from our origin.
  for(const s of [-1,1]){
    const slab=(l,r,y,Y,h,U,c)=>block(s===1?l:-r,y,s===1?r:-l,Y,h,U,c);
    slab(half,wing,mouth,spring,H,4.471,granite);
    slab(wing,3.562,spring,3.865,H,4.471,granite);
    slab(1.106,1.39,3.748,back,H,3.709,fan);
    slab(.998,1.106,3.853,back,H,3.709,fan);
    slab(1.389,3.562,3.862,back,H,4.471,fan);
    // The last pair of weathered steel I-sections belongs to the
    // flanking decks. Only four free-standing RC piers on this row.
    for(const x of [s*2.992,s*5.177])
      block(x-.377,-4.323,x+.377,-3.927,-.135,L,pale);
  }
  block(-1.107,3.835,1.107,back,3.476,4.471,fan);
  block(-3.39,spring,3.39,3.872,3.966,4.471,soffit);
  // The downstand at the bridge ends above the spring. A shallow
  // canopy projects beyond the retained upper deck.
  block(-2.447,edge,2.464,mouth,4.119,4.437,soffit);
  block(-6.023,-8.79,6.096,-1.025,L,L+.035,soffit);
  block(-6.023,-1.026,6.096,edge,L,4.786,soffit);
  block(-8.348,-8.796,8.359,-.086,-.213,.002,pale,.01);
  const x=ramp-run/2,X=ramp+run/2;
  if(solid){
    const climb=(u,v)=>z+H+.009+(.866-H-.009)*
      Math.max(0,Math.min(1,(u*b+v*a+10.323-start)/(finish-start)));
    solid(rect(x,start,X,finish),z+H-.024,climb,.026);
    solid(loop(radius),z+H,z+H+rim,false);
    solid(loop(.091,12),z+H,z+H+.301);
    return;
  }
  // The north end of the lecture building is blank cast concrete,
  // photographed from above at 687.64 s. Its south face and classroom
  // glazing remain on the original shell.
  panel(xy(6.091,-8.768),xy(-6.019,-8.768),-.162,L+.01,pale);
  panel(xy(6.091,-8.752),xy(-6.019,-8.752),L-.245,L,soffit);
  for(let j=-6;j<=6;j++){
    const x=.902*j;
    panel(xy(x+.006,-8.763),xy(x-.006,-8.763),.08,L-.242,steel);
  }
  for(const h of [.67,2.438,3.36])
    panel(xy(6.02,-8.762),xy(-6.007,-8.762),h,h+.011,steel);
  for(const s of [-1,1]){
    const l=s<0?-9.034:6.083,r=s<0?-6.009:9.102;
    // Exposed edge beams over the two passages meet at different
    // levels. Follow the existing side slab down to 3.25 m.
    panel(xy(l,-1.012),xy(r,-1.012),3.25,4.867,soffit);
    panel(xy(s<0?-6.011:6.079,-1.026),xy(s<0?-6.011:6.079,-8.792),3.25,L,soffit);
    const x=s<0?-8.341:8.276,X=s<0?-15.791:16.044;
    const lawn=colour(151,161,108);
    const y=s<0?-8.346:8.357,Y=s<0?-9.231:9.247;
    // Keep the existing grades and leave a narrow apron alongside
    // the cast arches. The bed is lower than the entrance walk.
    sheet(y,-8.792,Y,-1.032,.009,pale);
    sheet(Y,-8.791,X,-1.027,-.102,lawn);
    sheet(x,-1.026,X,2.768,-.103,lawn);
    sheet(s*9.264,-2.656,s*15.737,-2.134,-.089,soffit);
    sheet(s*14.438,-8.792,s*14.985,-2.635,-.091,soffit);
    panel(xy(s<0?-9.026:9.122,-2.911),xy(s<0?-9.026:9.122,-1.026),3.25,4.868,soffit);
    sheet(s*11.551,-.291,s*12.029,2.48,-.086,side);
    // Staggered blades break up the skyline at the edge of the grass.
    for(let i=0;i<83;i++){
      const p=s*(9.323+5.846*((i*41)%83)/83);
      const q=-8.784+7.87*((i*19)%71)/71;
      const h=-.064+(i%5)*.008;
      m.quad([P(p-.099,q,-.104),P(p+.087,q,-.104),P(p+.021,q+.024,h),
        P(p-.033,q+.014,h-.017)],null,lawn);
    }
  }
  // Dull metal access plate. Keep its lower corners as measured,
  // leaving the open half of the inner door to the west.
  m.prism([xy(x,start),xy(x,finish)],[xy(X,start),xy(X,finish)],
    [z+H-.002,z+H+.003],[z+H+.009,z+.866],{side:dark,top:colour(126,111,95)});
  for(const s of [-1,1]){
    const a=half*s;
    box(Math.min(a,a+.083*s),mouth-.014,Math.max(a,a+.083*s),mouth+.013,H,head,stone);
    const c=s===1?wing-.046:-wing+.046;
    pipe(c,1.764,H+.877,c-.164*s,1.764,H+.877,.052,iron);
    pipe(c-.158*s,1.764,H+.828,c-.158*s,1.764,H+.966,.063,rust);
    if(s===1){
      pipe(c-.184,1.69,H+.946,c-.184,1.842,H+.946,.031,iron);
      pipe(c-.161,1.764,H+.938,c-.161,1.764,H+1.027,.018,red);
      pipe(c-.161,1.703,H+1.011,c-.161,1.825,H+1.011,.011,iron);
    }
  }
  for(const [y,h,r] of [[3.589,3.584,.065],[3.757,3.48,.026]]){
    pipe(-1.414,y,h,1.414,y,h,r,white,12);
    for(const x of [-.87,.254,.936]){
      pipe(x,y,h,x,y,3.985,.009,iron,6);
      pipe(x-.022,y,h,x+.022,y,h,r+.005,rust);
    }
  }
  // Eight dark stones encircle the exposed centre. Real bevels on
  // both edges of the annulus read even when looking along the lip.
  const K=H+rim,inner=radius*.65;
  m.polygon([loop(inner,56)],z+K-.029,up,soil);
  cylinder(0,0,K-.036,H+.298,.082,.078,iron);
  cylinder(0,0,H+.298,H+.302,.08,.078,silver);
  cylinder(0,0,H+.302,H+.306,.061,.06,rust);
  cylinder(0,0,H+.306,H+.31,.037,.036,iron);
  for(let j=0;j<22;j++){
    const r=.128+.277*((j*11)%23)/23,p=tau*j/22;
    cylinder(r*Math.cos(p),r*Math.sin(p),K-.039,K-.023+j%3*.002,
      .045,.035,colour(97-j%4*6,86-j%3*8,72-j%5*5),5);
  }
  for(let j=0;j<56;j++){
    const t=tau*(j/56+1/16),r=tau/56;
    const place=(u,h,i)=>P(u*Math.cos(t+r*i),u*Math.sin(t+r*i),h);
    const round=(u,h,v,w,c,n=null)=>m.quad([place(u,h,0),place(u,h,1),place(v,w,1),place(v,w,0)],n,c);
    const grey=[89,121,154,139,105,94,78,152][Math.floor(j/7)];
    round(radius,H,radius,K-.012,colour(58,58,55));
    round(radius,K-.012,radius-.011,K,silver);
    round(radius-.011,K,inner+.007,K,colour(grey,grey-1,grey-6),up);
    round(inner+.007,K,inner,K-.009,steel);
    round(inner,K-.009,inner,K-.046,dark);
    if(j%7===0){
      strip(place(radius-.002,0,0)[0],place(inner,0,0)[0],.004,K+.001,dark);
      m.quad([place(radius+.001,H,0),place(radius+.001,H,.061),
        place(radius+.001,K-.012,.061),place(radius+.001,K-.012,0)],null,steel);
    }
  }
  // Twin indicators facing the steps on the lecture building wall.
  // Reprojected from the return pass at 687.64 and 688.15.
  box(-4.594,-8.786,-4.322,-8.686,.843,1.368,steel);
  box(-4.577,-8.691,-4.341,-8.674,.854,1.355,white);
  for(const h of [.962,1.158]){
    pipe(-4.462,-8.677,h,-4.462,-8.627,h,.072,red);
    box(-4.509,-8.629,-4.416,-8.624,h-.049,h+.049,red);
  }
  // Warning studs across the two flights and around the continuous
  // nosing. Yellow guides dog-leg west of the stone centre, then turn
  // west again on the lower pavement (683.14, 687.64 and 126.44).
  const e=R-.325,level=H+.007;
  for(let i=0;i<21;i++){
    const cap=(j,r)=>{
      const u=Math.PI*(1+j/21);
      return P(r*Math.cos(u),r*Math.sin(u),level);
    };
    m.quad([cap(i+.009,e+.147),cap(i+.991,e+.147),cap(i+.991,e-.147),cap(i+.009,e-.147)],up,warning);
  }
  for(const s of [-1,1]){
    const draw=(l,y,r,Y)=>sheet(s===1?l:-r,y,s===1?r:-l,Y,level,warning);
    draw(e-.147,.001,e+.147,.419);
    for(let j=0;j<18;j++){
      const l=e+.147+j*.29;
      draw(l+.003,.125,l+.287,.419);
    }
  }
  function guide(x,y,X,Y,h){
    sheet(x,y,X,Y,h,amber);
    const vertical=X-x<Y-y;
    for(const d of [.039,.112,.186,.259]){
      if(vertical)sheet(x+d-.012,y,x+d+.012,Y,h+.005,colour(238,219,131));
      else sheet(x,y+d-.012,X,y+d+.012,h+.005,colour(238,219,131));
    }
  }
  guide(-.581,2.426,.322,2.726,level);
  guide(-.281,1.325,.019,2.426,level);
  guide(-1.266,1.025,.019,1.325,level);
  guide(-1.266,-1.168,-.966,1.025,level);
  guide(-.966,-1.168,.15,-.868,level);
  guide(-.15,-1.792,.15,-1.168,level);
  guide(-.15,-5.294,.15,-3.79,.012);
  guide(-7.677,-5.594,.15,-5.294,.012);

  // Narrow paving gutter and square grates, just below the first
  // straight riser. These do not raise the walking surface.
  for(const s of [-1,1]){
    const l=s>0?3.198:-7.834,r=s>0?7.844:-3.198;
    sheet(l,-1.69,r,-1.309,.006,side);
    sheet(l,-1.645,r,-1.345,.008,top);
    const x=s*6.672;
    sheet(x-.176,-1.616,x+.176,-1.417,.011,dark);
    for(let i=-3;i<=3;i++)sheet(x+i*.046-.007,-1.612,x+i*.046+.007,-1.418,.013,iron);
  }
}
