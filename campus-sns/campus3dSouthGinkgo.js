// Low limbs above the transition to the grey walk, IMG_0728.MOV
// 11.31–17.84 s. The 18 low clusters and tips at 5–8 m follow
// points tracked in several frames. Branch junctions are interpolated.
import {storeXY,storeLL} from "./campus3dSouthStorePlan.js";

const shoots=[
  [-1.26,.22,2.65,.58],[-1.01,-.87,2.67,.52],[-1.71,-.79,2.74,.42],
  [-1.89,-.62,2.74,.43],[-2.05,.16,2.89,.49],[-2.15,-.24,2.90,.44],
  [-1.82,-.28,2.90,.46],[-2.42,-.02,2.99,.45],[-1.82,1.63,3.18,.68],
  [-2.10,1.17,3.19,.59],[-1.87,-1.62,3.27,.69],[-2.37,-.29,3.28,.55],
  [-2.13,.63,3.35,.56],[-2.66,.37,3.71,.67],[-2.53,1.35,3.85,.66],
  [-2.94,1.07,4.00,.57],[-2.88,2.12,4.78,.73],[-3.11,-1.79,4.85,.81],
  [-1.68,1.84,4.04,.59],[-2.35,2.60,5.24,.85],[-2.08,2.14,4.73,.75],
  [-2.56,1.30,6.12,.76],[-2.78,.57,6.74,.98],[-3.07,.36,7.17,.92],
  [-3.13,.18,7.32,.75],[-2.61,.55,7.96,.86]
];
const forks=[
  [[0,0,2.27],[-.67,.17,2.619],[-1.4,.142,2.878],[0,4,5,6,7,11]],
  [[0,0,2.7],[-.55,-.236,2.912],[-1.31,-.692,2.995],[1,2,3,10]],
  [[0,0,2.819],[-.84,.423,3.18],[-1.558,1.112,3.338],[8,9,12,14]],
  [[0,0,3.18],[-1.094,.35,3.647],[-2.273,.851,4.014],[13,15,16]],
  [[0,0,3.424],[-.918,-.532,4.142],[-2.457,-1.28,4.675],[17]],
  [[0,0,3.526],[-.75,.63,4.06],[-1.75,1.84,4.546],[18,19,20]],
  [[0,0,4.176],[-1.22,.67,5.88],[-2.41,.82,6.579],[21,22,23,24,25]]
];
export function coopGinkgo(m,tree,bough,foliage,branch){
  const {p,base,bark}=tree;
  const tip=([s,t,h])=>{
    const [x,y]=storeXY(s,t);
    return [p[0]+x,p[1]+y,base+h];
  };
  const leaves={...tree,leafShade:1.604};
  for(const [a,b,c,ids] of forks){
    const point=tip(c);
    m.part(branch);
    const w=a[2]<2.9?.036:a[2]<4?.053:.067;
    bough(m,[tip(a),tip(b),point],[w,w*.65,w*.31],bark,6);
    for(const j of ids){
      const q=shoots[j],end=tip(q);
      m.part(branch);
      const bend=point.map((x,i)=>.51*x+.49*end[i]+(i===2?.058:0));
      bough(m,[point,bend,end],[.012,.009,.004],bark,4);
      foliage(m,end,q[3],q[3]*.907,leaves,j<18?15:12,point);
    }
  }
}

// The tree is offset from the grating. 13.52 and 13.96 s project the
// south-west corner to s=105.03 and t=-130.39. In 13.773 s sixteen
// slots can be traced on the near side, two more end in occlusion.
export function coopGrate(m,groundAt,height,soil){
  const x=105.025,y=-130.39,length=1.899,depth=.465;
  const frame=[.685,.678,.675,125/255],metal=[.858,.851,.836,125/255];
  const slot=[.174,.163,.169,1],edge=[.474,.462,.453,1];
  const sample=(u,v)=>{
    const z=groundAt(storeLL(x+u,y+v));
    return Number.isFinite(z)?z:height;
  };
  const z=sample(0,0),dx=(sample(2.43,0)-z)/2.43,dy=(sample(0,2.246)-z)/2.246;
  const face=(points,h,color)=>m.quad(points.map(([u,v])=>[
    storeXY(x+u,y+v),z+dx*u+dy*v+h]),[0,0,1],color);
  const rect=(a,b,c,d,h,col)=>face([[a,b],[c,b],[c,d],[a,d]],h,col);
  rect(0,0,2.55,2.169,.013,soil);
  rect(0,0,depth,length,.019,slot);
  rect(0,0,2.55,depth,.018,slot);
  rect(0,length-depth,.746,length,.018,slot);
  // Parallel slots narrow towards the tree. Mitres turn the bars
  // through a right angle. The far ends behind the trunk are estimates.
  const pitch=i=>depth*(1.31*i-.31*i*i);
  for(let i=0;i<=18;i++){
    const a=pitch(i/19)+(i?.0038:0),b=pitch((i+1)/19)-(i===18?0:.0038);
    const col=i===0||i===18?frame:metal;
    face([[a,a],[b,b],[b,length-b],[a,length-a]],.031,col);
    face([[a,a],[2.55,a],[2.55,b],[b,b]],.031,col);
    face([[b,length-b],[.746,length-b],[.746,length-a],[a,length-a]],.031,col);
  }
  for(let j=1;j<8;j++){
    const v=length*j/8;
    rect(.009,v-.012,Math.min(depth,v,length-v),v+.011,.024,edge);
  }
  rect(-.008,0,.004,length,.034,edge);
  // The small flush cover at the north-west corner is also visible at
  // 1.61 and 2.92 s. Its hidden latch is not modelled.
  rect(-.328,1.792,.323,2.427,.019,edge);
  rect(-.31,1.809,.305,2.409,.026,frame);
}
