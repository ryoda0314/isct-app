// West 5, beneath the east dining deck. Same frame as the south
// approach. The deck and the accessible bridge above are independent.
// IMG_1078.MOV 2.933–8.233, 15.133 and IMG_1375.MOV 274.333–278.567.
import { driveLip } from "./campus3dTsubameDatum.js";
import { coord } from "./campus3dTsubameGrid.js";
import { GALVANIZED, LAMP, MATTE, PAINT, PANEL, STEEL, paint } from "./campus3dTsubameFinish.js";

const path=p=>p.map(([s,t])=>coord(s,t));
const grey=paint(0xbfbdb9,PAINT),tile=paint(0xd0c9bd,PANEL);
const cast=paint(0xd8d5cf,PAINT),post=paint(0xaaa8a3,PAINT);
const silver=paint(0xb1b2af,STEEL),seam=paint(0x60615d,STEEL);
const pale=paint(0xdddad2,STEEL),dark=paint(0x42423d,STEEL);
const glow=paint(0xfffbe3,LAMP);

export const loadingBay={
  back:46.96,side:51.887,toe:.521,head:10.382,soffit:4.734,
  // The small concrete cheek is visible below the end of the handrail.
  nose:[51.797,1.101,1.423],cabinets:[48.412,50.623,9.748,3.503]
};
export const barrier={x:53.435,y:14.789,right:60.02,bottom:1.45,top:2.91,bays:5};
const {back,side,toe,head,soffit}=loadingBay;
const wallFront=-5.445,wallEnd=-8.053;
export const driveWall=[
  [60.128,16.599],[59.985,wallFront],[60.505,-5.756],
  [60.31,-7.724],[60.227,wallEnd],[66.417,-9.817],
];
export const wallAnchors=[[3.057,3.022],[4.115,3.017],[2.131,1.509],[4.192,1.504]];
export const pendants=[
  [52.405,-5.827,4.66],
  [52.442,-4.158,4.666],[52.469,-2.159,4.74],
  [52.527,.589,4.726],[52.608,3.485,4.741],[52.687,6.402,4.729],
  [52.762,9.459,4.723],[52.881,12.194,4.719],[52.97,15.037,4.712],
  [49.816,5.742,4.661],[49.91,8.607,4.665],
];

// The original fourth support stood across the five open panels
// in the sightline to the far wall. Keep it on the return pier.
export function loadingSupport(f,groundRef){
  const poles={
    "w5r-col-1":[60.433,15.97,.235],"w5r-col-2":[60.367,7.642,.235],
    "w5r-col-3":[51.879,15.904,.236],"w5r-col-4":[51.641,10.667,.214],
  };
  if(!Object.hasOwn(poles,f.id)||f.coords?.length!==4||!groundRef)return f;
  const [x,t,d]=poles[f.id];
  return {...f,groundRef,height:6.087,
    coords:path([[x-d,t-d],[x+d,t-d],[x+d,t+d],[x-d,t+d]])};
}

export function bayOutline(){
  // Inset the shell behind the jambs clad by drawBay.
  return [[back-.104,toe],[back-.104,head+.149],[side-.117,head+.149],
    [side-.117,11.618],[43.301,11.618]];
}
export function loadingRails(){
  const {x,y,right}=barrier;
  const boundary=(p,z0,h,t)=>({kind:"rail",coords:path(p),z0,h,t,diningGuard:true});
  return [
    boundary(driveWall,0,4.55,.12),
    boundary([[x,y],[right,y]],1.399,1.492,.076),
    boundary([[51.829,16.413],[60.36,16.413]],1.399,1.257,.039),
    boundary([[side-.024,head],[51.979,13.928],[52.093,15.892]],0,4.62,.093),
    boundary([[48.407,9.887],[50.647,9.887]],.925,2.58,.269),
    boundary([[51.741,toe],[51.782,1.103]],.632,.79,.099),
  ];
}

// Keep the link level with the end of the approach at t = -0.841.
// The grades through the gate are interpolated between the observed
// sill, wheel contact, gate foot and the points beside the drain.
export function loadingFloor(add){
  const strip=(id,rows,brick=false)=>{
    const p=[...rows.map(r=>r[0]),...rows.map(r=>r[1]).reverse()];
    add({id:"w5-loading-"+id,type:"surface",kind:brick?"brick":"road",
      name:"西5号館　東デッキ下の通路",paving:brick?"arcadeBrick":"campusAsphalt",
      pavingBearing:162.5,coords:path(p),grade:p.map(v=>28.55+v[2]),sections:true,groundBlend:.38});
  };
  const runs=[[-.841,.707],[toe,.767],[1.101,.792],[5.304,.968],
    [head,1.194],[barrier.y,barrier.bottom],[16.644,1.524]];
  const line=(s,h,gain=0)=>runs.map(([t,z],i)=>[s,t,i===0?h:z+gain]);
  const a=line(50.122,.648,.039),b=line(50.773,.669,.024);
  const c=line(53.182,.707),d=line(56.793,.722,.009),e=line(58.009,.753,.014);
  const f=line(60.45,.872,.029),g=line(62.89,1.093,.136);
  const band=(id,p,q,brick)=>strip(id,p.map((v,i)=>[v,q[i]]),brick);
  band("inner",a,b,true);band("walk",b,c,true);
  band("road",c,d);band("lane",d,e);band("edge",e,f);band("wall",f,g);
  band("shed",line(back-.146,.658,.101).slice(1,5),a.slice(1,5),true);
}

// The rollers stop short of the left side. Leave the actual person-wide
// gap, with a second railing at the edge behind it.
function slidingGate(F){
  const {x,y,right,bottom,top,bays}=barrier;
  const frame=paint(0x9c9e9d,STEEL),leaf=paint(0x898e91,STEEL);
  const bay=(right-x)/bays;
  for(let j=0;j<=bays;j++){
    const p=x+bay*j;
    const side=j===0||j===bays;
    const d=side?.05:.029;
    F.box(p-d,p+d,y-.037,y+.042,bottom+.056,top,frame);
    if(side){
      F.box(p-.038,p+.038,y+.051,y+.135,bottom-.07,top-.01,dark);
      F.box(p-.072,p+.072,y+.047,y+.139,bottom-.066,bottom+.037,metalFoot);
    }
    if(!j)continue;
    for(let i=1;i<=8;i++){
      const a=p-i*bay/9;
      F.box(a-.009,a+.01,y-.016,y+.014,bottom+.155,top-.024,leaf);
    }
    const w=p-bay+.148;
    F.box(w-.056,w+.056,y-.014,y+.052,bottom+.022,bottom+.098,seam);
    F.tube([w,y-.035,bottom+.043],[w,y+.028,bottom+.043],.045,dark,silver,9);
  }
  F.box(x,right,y-.025,y+.025,top-.037,top,frame);
  F.box(x,right,y-.026,y+.021,bottom+.066,bottom+.155,frame);
  F.box(x,right,y-.045,y-.021,bottom+.125,bottom+.145,silver);
  F.box(x-.129,right,y-.025,y+.087,bottom-.022,bottom+.014,metalFoot);
  F.box(x-.066,x+.011,y-.081,y-.021,top-.471,top-.311,seam);
  F.box(51.988,52.092,y+.11,y+.21,bottom-.044,top,frame);
  for(const h of [bottom+.204,top-.244])F.box(52.02,52.14,y+.079,y+.173,h,h+.044,silver);
  F.box(51.807,60.247,16.389,16.437,2.652,2.699,silver);
  F.box(51.807,60.247,16.404,16.425,1.723,1.748,frame);
  for(let i=0;i<=8;i++){
    const p=51.928+i*1.023;
    F.box(p-.015,p+.016,16.399,16.431,1.41,2.652,frame);
  }
}
const metalFoot=paint(0x5e5c55,STEEL);

function drawBay(F){
  const {nose:[l,r,h],cabinets:[a,b,t,z]}=loadingBay;
  F.box(l-.319,l,toe-.122,r,.575,h,post);
  F.box(l-.337,l+.012,toe-.132,r+.013,h-.04,h,grey);
  F.box(l-.33,l+.004,toe-.121,r+.003,1.001,1.013,seam);
  F.box(back-.155,back,toe-.011,head+.17,.184,soffit,post);
  F.box(back,51.65,toe-.13,toe,.137,soffit,tile);
  F.box(back-.01,side-.091,head,head+.241,.48,soffit,cast);
  F.box(side-1.044,side,head-.028,head+.578,.557,soffit,grey);
  F.box(side-.129,side+.052,head+.565,11.652,.46,soffit,tile);
  F.box(side-.093,side+.164,11.642,14.074,.48,soffit,tile);
  F.box(side+.011,side+.124,13.892,15.663,.552,soffit,post);
  F.box(51.615,52.134,15.641,16.166,.831,soffit,grey);
  // Low access panel on the last pier and the vertical return pipe.
  F.box(side+.163,side+.19,13.206,13.413,1.89,2.218,seam);
  F.box(side+.19,side+.193,13.238,13.388,1.91,2.19,paint(0xb18848));
  F.tube([50.929,head-.124,1.096],[50.929,head-.124,4.723],.063,silver,pale,9);
  for(const bottom of [1.396,3.336,4.473])
    F.tube([50.929,head-.124,bottom],[50.929,head-.124,bottom+.029],.071,seam,null,8);
  // The six cabinet heads can be counted above the van at 4.167,
  // 6.633 and 8.233. Door bottoms are occluded. Model the empty bay.
  F.box(a-.02,b+.023,t+.016,head,1.168,z-.022,silver);
  for(let i=0;i<6;i++){
    const x=a+(b-a)*i/6,w=(b-a)/6;
    F.box(x+.008,x+w-.008,t,t+.022,1.221,z,pale);
    F.box(x+.066,x+w-.07,t-.005,t,z-.168,z-.132,seam);
    F.box(x+w-.062,x+w-.032,t-.012,t,2.324,2.422,metalFoot);
    F.box(x+.02,x+w-.02,t-.005,t,1.265,1.282,silver);
  }
}

// The long concrete face, the recessed double panel and the older
// retaining wall with four anchors are separate planes.
function retaining(F){
  const [a,b,c,d,e,f]=driveWall;
  const span=(p,q,t,z,h,color)=>F.line(p[0],p[1],q[0],q[1],z,h,t,color);
  const G=F.at(b[0],b[1],0,Math.atan2(a[1]-b[1],a[0]-b[0]));
  const run=Math.hypot(a[0]-b[0],a[1]-b[1]);
  G.box(0,run,-.353,0,.18,4.573,cast);
  G.box(0,run,-.121,.027,.174,.591,grey);
  G.box(2.61,run,-.358,.001,4.573,5.372,cast);
  G.box(3.305,run,-.349,.008,5.368,6.034,post);
  G.box(3.269,run,.001,.035,5.337,5.418,seam);
  for(let j=0;j<24;j++){
    const u=.454+j*.914;
    if(u>=run)break;
    const level=.51+.047*u;
    if((j&1)===1)G.box(u-.457,u-.453,0,.0014,level,4.573,post);
    for(const h of [.831,1.746,2.661,3.576]){
      const z=h+level;
      if(z>=4.562)break;
      G.tube([u,.001,z],[u,.003,z],.019,post,seam,7);
    }
  }
  span(b,c,.206,.259,4.573,cast);
  span(c,d,.085,.242,2.456,grey);
  span(c,d,.079,2.453,2.503,seam);
  for(const z of [2.501,3.44]){
    span(c,d,.098,z,z+.92,paint(0xafa9a3,STEEL));
    span(c,d,.112,z+.92,z+.943,seam);
  }
  span(d,e,.236,.247,4.958,grey);
  span(e,f,.274,.226,4.958,post);
  const yaw=Math.atan2(f[1]-e[1],f[0]-e[0]);
  const R=F.at(e[0],e[1],0,yaw);
  for(const [u,h] of wallAnchors){
    R.box(u-.143,u+.143,-.164,-.131,h-.127,h+.13,silver);
    R.tube([u,-.162,h],[u,-.302,h+.102],.068,metalFoot,post,10);
    R.tube([u,-.276,h+.082],[u,-.314,h+.113],.083,grey,silver,10);
  }
  // Timber-ramp planting at the head of the retaining wall.
  G.box(.043,2.615,-.797,-.11,4.342,4.535,post);
  G.box(.068,2.564,-.746,-.158,4.536,4.567,paint(0x645b4c,MATTE));
  for(let i=0;i<12;i++){
    const x=.15+i*.203,v=i%2?-.33:-.517;
    for(let j=-2;j<=2;j++){
      const h=4.76+.287*Math.sin(1.34*i+.76*j)**2;
      const col=paint((i+j)%2?0x717c48:0x596a40,MATTE);
      const u=x+j*.039;
      G.tube([x,v,4.559],[u,v+.063*j,h],.009,col,null,4);
      for(let k=0;k<3;k++){
        const a=h-k*.083,b=u+.069*(k%2?1:-1),w=v+.06*j;
        G.face([u-.009,w,a-.034],[b,w-.022,a],[b+.019,w,a+.064],[u+.015,w+.018,a-.026],[0,1,.2],col);
      }
    }
  }
}

// Looking uphill, six pipes can be traced through the first deep
// beam, and six turns of conduit are exposed above the loading bay.
function underDeck(F){
  const iron=paint(0x686b6d,STEEL),zinc=paint(0x949492,STEEL);
  // Stop the soffit at the edge of the recess. From 275.733
  // and 276.833 the track crosses below the exposed pipe elbows.
  F.box(46.768,51.531,toe,16.51,soffit,6.043,grey);
  F.box(46.768,51.52,-3.478,toe,4.547,5.519,post);
  F.box(51.408,52.869,-7.136,-2.098,4.837,5.522,grey);
  F.box(51.383,52.86,10.382,16.387,4.861,5.415,post);
  F.box(51.41,60.311,-2.128,16.532,6.016,6.052,post);
  const {face,wall,end,head,base}=driveLip;
  // Formwork seams line up across the narrow lip and the wall above.
  // Keep the outer skin clear of the cast wall mesh and the bridge rails.
  F.box(52.768,end,face-.012,face+.349,base,6.046,post);
  F.box(52.753,wall,face-.026,face+.009,base,head,cast);
  F.box(wall,end+.59,face-.021,face-.005,base,6.446,cast);
  F.box(end,end+.547,face+.014,face+.388,base-.102,6.011,grey);
  for(let i=0;i<4;i++){
    const x=wall-i*1.811;
    if(i)F.box(x-.004,x+.004,face-.028,face-.024,base,head,grey);
    for(let j=0;j<3;j++){
      const u=x-.303-.603*j;
      if(u<52.83)continue;
      for(const h of [5.884,6.804,7.646])
        F.tube([u,face-.024,h],[u,face-.028,h],.014,grey,post,7);
    }
  }
  // Faces underneath the two parapets are continuous slab, without
  // cutting through the walk surfaces of the dining deck.
  F.box(51.42,52.865,-11.964,-3.504,5.507,5.634,post);
  F.box(51.54,52.864,-3.505,-2.106,5.508,5.655,post);
  F.box(51.599,52.87,-2.107,toe,5.698,6.028,post);
  F.box(51.591,52.892,-11.969,-2.138,5.633,5.663,cast);
  F.box(52.795,52.883,-11.904,-2.121,4.678,5.635,cast);
  F.box(51.44,52.829,-2.171,-2.104,4.719,5.66,post);
  F.box(52.768,52.888,-11.962,-2.127,4.647,4.683,silver);
  F.box(51.468,52.874,-7.122,-2.111,4.831,4.846,post);
  F.box(51.441,52.881,-7.174,-7.111,4.511,4.839,paint(0x887f72,GALVANIZED));
  for(const t of [.919,5.971,10.793,15.744]){
    F.box(51.6,60.345,t-.176,t+.197,4.985,6.063,grey);
    F.box(51.6,60.308,t-.182,t+.211,4.982,5.026,post);
    F.box(52.437,60.234,t-1.822,t-1.703,5.892,6.04,zinc);
  }
  for(let i=0;i<6;i++){
    const x=54.886+i*.748,h=5.793-.012*i,r=i<4?.119:.079;
    F.tube([x,-1.77,h],[x,10.799,h],r,iron,null,9);
    for(const t of [.736,5.788,10.615]){
      F.tube([x,t,h],[x,t+.011,h],r+.028,seam,dark,11);
      F.tube([x,t-.016,h],[x,t+.377,h],r,iron,seam,10);
    }
    for(const t of [-1.523,.721,5.778])
      F.tube([x,t-.079,h],[x,t,h],r+.024,seam,zinc,10);
    F.tube([x,-1.529,h],[x,-1.529,6.034],.027,zinc,null,7);
    const y=[1.518,1.973,2.514,3.464,3.996,4.49][i];
    const z=i<3?5.486:5.309;
    const elbow=[[51.397,y,z-.296],[51.732,y,z-.296],[51.886,y,z-.245],
      [52.169,y,z-.038],[52.284,y,z],[52.522,y,z]];
    const link=(a,b)=>F.tube(a,b,.066,zinc,iron,10);
    for(let k=1;k<elbow.length;k++)link(elbow[k-1],elbow[k]);
    link(elbow.at(-1),[56.63,y,z]);
    link([56.63,y,z],[56.772,y,z+.124]);
    link([56.772,y,z+.124],[56.772,y,5.962]);
    for(const u of [51.711,52.378,55.86]){
      const v=z-(u<52?.296:0);
      F.tube([u-.019,y,v],[u+.018,y,v],.076,seam,zinc,9);
    }
  }
  F.tube([51.441,.057,5.23],[51.698,.057,5.23],.061,zinc,null,9);
  F.tube([51.698,.057,5.23],[52.166,.055,5.652],.061,zinc,null,9);
  F.tube([52.166,.055,5.652],[54.583,.055,5.652],.061,zinc,null,9);
  F.tube([52.371,-7.101,4.776],[52.998,15.293,4.776],.024,dark,null,8);
  for(let i=0;i<=15;i++){
    const t=-6.956+i*1.461,x=52.35+(t+7.1)*.029;
    const high=t< -2.108 || t>10.38?4.869:6.036;
    F.box(x-.012,x+.012,t-.01,t+.01,4.767,high,dark);
  }
  for(const [x,y,z] of pendants){
    F.box(x-.013,x+.013,y-.013,y+.013,z+.06,4.876,seam);
    F.tube([x,y,z+.127],[x,y,z+.084],.078,seam,null,10);
    F.tube([x,y,z+.102],[x,y,z],.089,pale,silver,12);
    F.tube([x,y,z+.009],[x,y,z-.023],.081,glow,glow,12);
  }
}

export function drawLoading(F,cut){
  drawBay(F);
  slidingGate(F);
  retaining(F);
  if(!cut)underDeck(F);
}
