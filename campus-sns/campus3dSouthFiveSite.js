// South 5 entrances 1, 3 and 4. Dimensions from 09LD4666 and SSC.
// Only the short recesses visible from the street are represented.
import { tintBy } from "./campus3dEnvelope.js";
import { LECTURE_RENDER } from "./campus3dSouthLectureMaterials.js";
import { inscription } from "./campus3dSouthLectureDoor.js";
import { WHITE_METAL, POLISHED_STEEL } from "./campus3dSunMaterials.js";
import { fiveEnds, entryGrid } from "./campus3dSouthFivePlan.js";
import { fiveSlider, fiveVestibule } from "./campus3dSouthFiveDoors.js";

// IMG_0729.MOV 6.76, 7.59 and 10.34 s. The exposed roots run into a
// narrow verge beside the rail. Follow the sloping brick courses here,
// otherwise the unpaved cutout would float at the downhill end.
export function fiveTreePit({mesh,S,F,api}){
  if(!mesh)return;
  const h=x=>{
    const j=entryGrid.findIndex(([s])=>s>x);
    const [a,z]=entryGrid[j-1],[b,u]=entryGrid[j];
    return z-31.05+(u-z)*(x-a)/(b-a);
  };
  const p=(s,d,z=0)=>F.pt(s,d,h(s)+z);
  const lo=16.196,hi=17.763,west=6.468,east=7.562;
  const dirt=S.color(0x79664c),soil=S.color(0x493f32),grit=S.color(0xb9a286);
  const mid=p(16.97,7.108,.084),up=[0,0,1];
  const rnd=api.seeded(50729);
  const corner=[[lo,west],[hi,west],[hi,east],[lo,east]];
  const ring=[];
  for(let j=0;j<4;j++){
    const [x,y]=corner[j],[u,v]=corner[(j+1)%4];
    const n=j%2?9:12;
    for(let i=0;i<n;i++){
      const k=i/n;
      ring.push(p(x+(u-x)*k+(rnd()-.5)*.057,y+(v-y)*k+(rnd()-.5)*.061,.014+.009*rnd()));
    }
  }
  for(let j=0;j<ring.length;j++){
    const e=ring[j],f=ring[(j+1)%ring.length];
    mesh.quadColors([mid,e,f,mid],up,[soil,tintBy(dirt,.831+.394*rnd()),dirt,soil]);
  }
  for(let i=0;i<97;i++){
    const s=lo-.037+rnd()*(hi-lo+.074),d=west-.074+rnd()*(east-west+.081);
    const u=.004+.037*rnd(),v=.003+.026*rnd();
    const z=.09-.065*Math.min(1,Math.max(Math.abs(s-16.97)/.785,Math.abs(d-7.108)/(d<7.108?.64:.454)));
    mesh.quad([p(s-u,d,z),p(s,d+v,z),p(s+u,d+v*.26,z),p(s+.27*u,d-v,z)],up,tintBy(i%3?soil:grit,.66+.58*rnd()));
  }
}

const tile=0xe3c7a1;
function tactile({F,S},l,r,d,z){
  const c=S.color(0xf4c945);
  const n=Math.max(1,Math.round((r-l)/.299));
  for(let i=0;i<n;i++){
    const x=l+(r-l)*i/n;
    F.band(x+.003,x+(r-l)/n-.003,z+.008,z+.014,d,d+.284,c,false);
    for(let j=0;j<4;j++)F.band(x+.032,x+(r-l)/n-.032,z+.014,z+.023,d+.023+j*.068,d+.043+j*.068,tintBy(c,.853),false);
  }
}

export function stairEntry(G,E,l,r,d){
  const {F,A,mesh,S}=G,{band}=F,z=.849;
  const wall=S.color(0xf3f0e7,LECTURE_RENDER),stone=S.color(tile);
  // Seen from the north the sliding doors are in the wall to the
  // visitor's right. Four risers and two courses of warning tiles.
  A.slab(l,r,24.331,28.617,z,z,stone,{step:.241});
  A.stairs(l,r,28.617,d,.204,z,4,stone,.16);
  A.slab(l,r,d,d+1.291,.204,.137,stone,{step:.204});
  A.rail([l+.106,28.634,z],[l+.106,d,.212],{posts:3,bars:[.651,.892],radius:.022,paint:S.trim});
  A.box(l-.14,l,24.223,28.692,z,3.934,wall);
  A.box(l-.036,r+.065,24.134,24.342,z,3.934,wall);
  A.box(r,r+.081,24.243,25.292,z,3.934,wall);
  A.box(r,r+.081,28.265,d,z,3.934,wall);
  A.box(r,r+.085,25.292,28.265,3.378,3.934,wall);
  A.box(l,r,24.274,d,3.819,4.169,wall);
  fiveVestibule(E,26.781,-r+.012,z,3.023,1.902);
  fiveSlider(E,25.302,-r+.012,z,2.952);
  if(!mesh)return;
  tactile(G,l+.181,r-.061,28.179,z);
  // The lower strip follows the small cross fall at the foot.
  tactile(G,l+.161,r-.016,d+.115,.198);
  for(const x of [l+.601,r-.603])for(const y of [25.259,27.921]){
    band(x-.077,x+.077,3.803,3.829,y-.077,y+.077,S.trim);
    band(x-.053,x+.053,3.796,3.807,y-.056,y+.056,S.lamp);
  }
  band(l+.207,l+.382,z,3.816,24.344,24.583,S.concrete);
  A.line([l+.49,24.449,1.342],[l+.49,24.449,3.82],.024,S.trim);
}

function southLanding(G){
  const {mesh,A,F,S}=G,{band}=F;
  const step=S.color(tile),side=S.color(0xf7f5f2,LECTURE_RENDER);
  const wall=-fiveEnds.south,h=.854,edge=-12.964;
  const a=-51.58,b=-48.249,c=-46.755,d=-45.226;
  const steel=S.color(0xa6a69d,POLISHED_STEEL);
  const rails={posts:4,bars:[.071,.806],paint:steel,radius:.023};
  // At the top the landing extends across the opening, the stairs
  // and the head of the switchback. The lower flight doubles back.
  A.slab(a,c,wall-.593,edge,h,h,step,{step:.211});
  A.stairs(a,b,edge,-11.523,.129,h,5,step,.159);
  A.slab(a,b,-11.523,-10.66,.129,.065,S.color(0x827f7a),{step:0});
  A.slab(b,c,edge,-9.342,h,.626,step,{step:.212});
  A.slab(b,d,-9.342,-7.847,.626,.626,step,{step:.209});
  A.slab(c,d,-12.922,-9.342,.423,.626,step,{step:.211});
  A.slab(c,-43.965,-14.008,-12.922,.423,.423,step,{step:.223});
  A.slab(d,-43.965,-12.922,-7.831,.423,.094,step,{step:.219});
  A.rail([a+.063,wall,h],[a+.063,edge,h],{...rails,posts:2});
  A.rail([a+.063,edge,h],[a+.063,-11.526,.129],{...rails,posts:3});
  A.rail([b-.028,edge,h],[b-.028,-9.342,.626],rails);
  A.rail([b-.028,-9.342,.626],[b-.028,-7.868,.626],{...rails,posts:2});
  A.rail([c,wall+.05,h],[c,edge,h],{...rails,posts:2});
  A.rail([c,edge,h],[c,-9.342,.626],rails);
  A.rail([d,-12.897,.425],[d,-9.342,.626],rails);
  A.rail([d,-9.342,.626],[d,-7.854,.626],{...rails,posts:2});
  A.rail([-43.98,-13.94,.437],[-43.98,-7.828,.094],{...rails,posts:6});
  A.box(b-.087,d+.048,-7.85,-7.729,-.39,.65,side);
  A.rail([b,-7.827,.624],[d,-7.827,.624],{...rails,posts:3});
  A.box(a,a+.146,wall-.685,wall,h,3.795,side);
  A.box(b-.13,b,wall-.679,wall,h,3.806,side);
  A.box(a,b,wall-.733,wall,h+2.542,3.712,side);
  fiveVestibule(G,-49.905,wall-.529,h,3.12,1.657);
  fiveSlider(G,a+.152,wall-.529,h,3.03);
  if(!mesh)return;
  // Two thin kickplates on the inside of the return.
  const plate=S.color(0x5d625f,WHITE_METAL);
  band(b+.023,b+.192,h+1.272,h+1.527,wall+.006,wall+.043,plate);
  band(b+.026,b+.196,h+1.284,h+1.295,wall+.041,wall+.047,S.rim);
  band(a+.082,b-.036,3.654,3.705,wall-.523,wall+.023,S.trim);
}

function westLanding(G){
  const {mesh,F,A,S}=G,{band,face}=F;
  const d=fiveEnds.west,l=-23.656,r=-20.924,z=.828;
  const rail=S.color(0x868785,POLISHED_STEEL);
  const stone=S.color(0xbab3a6,LECTURE_RENDER);
  A.slab(l,r,d,d+1.415,z,z,stone,{step:0});
  A.slab(r,-14.147,d,d+1.415,z,.007,stone,{step:0,along:true});
  A.rail([r,d+1.391,z],[-14.182,d+1.391,.018],
    {bars:[.824],radius:.022,paint:rail,posts:6});
  A.rail([l+.061,d+1.392,z],[r,d+1.392,z],
    {bars:[.096,.391,.862],radius:.021,paint:rail,posts:3});
  A.rail([l+.061,d,z],[l+.061,d+1.392,z],{bars:[.096,.391,.862],radius:.02,paint:rail,posts:2});
  // A short planted bed separates the west ramp from B15.
  A.box(-21.541,-16.236,77.782,78.966,-.464,.221,S.color(0x635644));
  if(!mesh)return;
  // West pair is manual. Keep the physical wall and a dark reveal
  // behind the glass. No invented route through to the north.
  const l0=-23.318,r0=-21.132;
  band(l0-.109,r0+.109,z,z+2.839,d,d+.016,S.shadow);
  const aluminum=S.color(0xd1d1c9,WHITE_METAL);
  for(let i=0;i<4;i++){
    const x=l0+.547*i;
    face(x,x+.547,z+.078,z+2.786,d+.052,S.color(0x323f46,.5),S.glass);
    band(x-.029,x+.029,z,z+2.787,d+.014,d+.099,aluminum);
    if(i===1||i===2){
      const u=x+(i===1?.451:.089);
      A.line([u,d+.156,z+.721],[u,d+.156,z+1.163],.016,rail,7);
      for(const v of [.737,1.148])A.line([u,d+.058,z+v],[u,d+.158,z+v],.013,rail,6);
    }
  }
  band(r0-.031,r0+.023,z,z+2.785,d+.014,d+.099,aluminum);
  for(const u of [0,2.12,2.714])band(l0,r0,z+u,z+u+.071,d+.023,d+.097,aluminum);
  band(l0-.161,l0+.502,z+2.106,z+2.399,d,d+.292,S.trim);
  for(let i=0;i<14;i++)face(l0-.124,l0+.463,z+2.146+i*.015,z+2.15+i*.015,d+.295,S.dark);
}

export function fiveRamps(south,west){
  southLanding(south);
  westLanding(west);
}

// Camera-side of the movable barrier at the wood / brick joint,
// IMG_0729.MOV 11.69, 12.37, 12.97 s. Rear text is not legible.
export function cycleBoard({F,S,A,mesh}){
  const x=-5.437,d=13.787,z=.269;
  const white=S.color(0xeeeeea),edge=S.color(0x9a9d9a),ink=S.color(0x282832,.5);
  A.box(x-.238,x+.238,d-.141,d+.163,z,z+.165,white);
  A.block(x-.227,x+.227,d-.091,d+.093,z,z+1.151);
  if(!mesh)return;
  const {band,face,brace}=F;
  band(x-.211,x+.211,z+.15,z+1.13,d-.088,d+.066,S.concrete);
  for(const u of [x-.213,x+.186]){
    band(u,u+.029,z+.157,z+1.124,d-.092,d+.088,white);
    for(let j=0;j<4;j++)band(u+.002,u+.022,z+.228+j*.226,z+.256+j*.226,d+.087,d+.092,edge);
  }
  for(const v of [.166,.288,1.119])band(x-.218,x+.217,z+v,z+v+.021,d-.089,d+.091,white);
  band(x-.037,x+.039,z+.173,z+1.134,d+.068,d+.081,edge);
  band(x-.164,x+.16,z+.52,z+1.091,d+.063,d+.092,white);
  const red=S.color(0xa2352e,.5),blue=S.color(0x314d81,.5);
  face(x-.155,x+.155,z+.908,z+1.082,d+.094,red);
  inscription(F,"二輪車の",x,z+1.015,.214,.054,d+.098,white);
  inscription(F,"走行は禁止",x,z+.927,.277,.054,d+.098,white);
  inscription(F,"WALK YOUR BIKE",x,z+.862,.271,.035,d+.098,ink);
  for(const side of [-1,1])brace(x,z+.837,x+side*.088,z+.696,d+.099,.019,.002,blue);
  face(x-.089,x+.089,z+.687,z+.701,d+.1,blue);
  for(let j=0;j<4;j++)face(x-.128,x+.11-.036*(j%3),z+.544+j*.026,z+.552+j*.026,d+.098,ink);
  for(const u of [-.056,.056])A.line([x+u,d+.076,z+.381],[x+u,d+.11,z+.381],.03,S.trim);
}
