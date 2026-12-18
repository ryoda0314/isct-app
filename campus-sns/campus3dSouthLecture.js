// South Lecture, between the south gate and South 5. All walking faces
// are built by the same functions (mesh is null on the collision pass).
import { wallFrame, tintBy } from "./campus3dEnvelope.js";
import { approach, exteriorPalette } from "./campus3dEntrance.js";
import { lectureApron, lectureXY, lectureLevel as Z } from "./campus3dSouthLecturePlan.js";
import { lectureCanopy, lectureLeaves } from "./campus3dSouthLectureDoor.js";
import { LECTURE_RENDER } from "./campus3dSouthLectureMaterials.js";
import { BLUE_GLASS, POLISHED_STEEL, WHITE_METAL } from "./campus3dSunMaterials.js";

function shell(mesh,F,S,g,A){
  const {band,face,lip}=F;
  const wall=S.color(0xfbfaeb,LECTURE_RENDER),stone=S.color(0xc5c0aa),trim=S.color(0xd7d6cf,WHITE_METAL);
  const vent=S.color(0x2a3843),edge=S.color(0x656d75,WHITE_METAL);
  A.box(0,12.201,-15.501,.085,-1.32,5.445,wall);
  A.block(0,12.201,.085,.187,-.79,5.456);
  A.block(3.27,5.057,.14,.274,Z,2.226); // manual, shut
  A.block(1.288,2.486,.14,.464,.203,2.245);
  if(!mesh)return;
  // Negative reveals, including the two recessed louvres at the far end.
  for(const [a,b] of [[0,3.269],[5.053,10.624],[11.447,12.201]])band(a,b,-.65,5.47,.081,.183,wall);
  band(3.269,5.053,-.65,Z,.081,.183,stone);
  band(3.269,5.053,2.245,5.47,.081,.183,wall);
  for(const [a,b] of [[-.66,.525],[1.355,3.919],[4.749,5.47]])band(10.624,11.447,a,b,.08,.183,wall);
  for(const h of [.525,3.919]){
    face(10.63,11.441,h,h+.83,.091,S.shadow);
    for(let i=0;i<15;i++){
      const y=h+.031+i*.0517;
      lip(10.652,11.419,y,y+.048,.154,.103,vent);
      face(10.652,11.419,y,y+.008,.155,edge);
    }
    for(const y of [h+.013,h+.812])band(10.631,11.44,y,y+.021,.093,.161,edge);
    for(const x of [10.631,11.403])band(x,x+.037,h,h+.831,.094,.161,edge);
    band(10.593,11.48,h-.053,h,.156,.204,stone);
  }
  // The stucco base darkens at the splash zone. Coping and drip edge
  // are distinct so the parapet still reads in a grazing view.
  face(0,3.269,-.48,.26,.186,S.dark,wall);
  face(5.058,12.201,-.48,.246,.186,S.dark,tintBy(wall,.934));
  band(-.039,12.239,5.464,5.53,-15.54,.233,trim);
  band(-.052,12.252,5.431,5.465,-15.552,.242,tintBy(trim,.857));
  band(.098,12.114,5.526,5.536,-15.38,.064,S.color(0xbebfba));
  // North return. Upper windows visible obliquely on the campus access
  // map. Repeated bays and the hidden end of the elevation are inferred.
  const N=wallFrame(mesh,lectureXY(12.201,.181),lectureXY(12.201,-.819),1,g);
  for(let i=0;i<5;i++){
    const a=.258+i*3.036,b=a+2.699;
    N.band(a-.041,b+.041,2.627,5.021,-.026,.034,vent);
    for(let j=0;j<3;j++){
      const l=a+(b-a)*j/3,r=l+(b-a)/3;
      N.face(l+.042,r-.042,2.698,4.945,.039,S.color(0x566b72,BLUE_GLASS));
      N.band(l,l+.04,2.631,4.972,.027,.088,S.trim);
    }
    for(const z of [2.607,3.423,4.334,4.921])N.band(a,b,z,z+.045,.034,.089,edge);
    N.band(a-.077,b+.077,2.511,2.627,.008,.169,stone);
    N.band(a-.099,a+.023,-.41,5.355,.034,.165,trim);
  }
  for(const x of [.264,.584,3.296]){
    const tube=(a,b,r)=>A.line([12.436,x*-1,a],[12.436,x*-1,b],r,S.trim,8);
    tube(.019,5.371,.055);
    for(const z of [.875,2.28,3.475,4.97])tube(z,z+.036,.07,edge);
  }
  lectureLeaves(F,S,A);
  lectureCanopy(F,S,A);
}

function apron(mesh,F,S,A){
  const {slab,block,line}=A,{band,face}=F;
  const [start,joint,end,depth]=lectureApron;
  const steel=S.color(0xaaa9a3,POLISHED_STEEL),tile=S.color(0xf6e6c6,LECTURE_RENDER);
  const wall=S.color(0xb7b2a4,LECTURE_RENDER),joints=S.color(0x978b77);
  // The path climbs to meet the north end. The 2 cm fall across the
  // runway follows the low returns, not the slope of the road outside.
  const options={step:.151,along:true,face:joints,grout:joints,under:-.513,contact:.023};
  slab(start,joint,.167,depth,Z,Z,tile,options);
  slab(joint,end,.167,depth,Z,.115,tile,options);
  slab(end,9.972,.167,depth,.115,.14,tile,options);
  for(const [d,h] of [[1.84,.862],[.317,.829]]){
    const left=joint+.111,right=d>1?end:end+.535;
    block(left-.031,right+.034,d-.038,d+.039,.073,Z+h);
    if(!mesh)continue;
    for(let i=0;i<4;i++){
      const x=left+(right-left)*i/3;
      line([x,d,.132],[x,d,Z+h],.021,steel,8);
      line([x,d,.126],[x,d,.163],.039,S.trim,8);
      line([x,d,.16],[x,d,.174],.031,steel,8);
      for(const z of [.688,h])line([x,d,Z+z-.018],[x,d,Z+z+.016],.024,steel,8);
    }
    for(const z of [.688,h])line([left-.029,d,Z+z],[right+.023,d,Z+z],z===h?.024:.018,steel,10);
  }
  A.box(joint,end+.084,depth-.145,depth+.018,-.423,.156,wall);
  A.box(end-.111,end+.065,depth-.128,depth+.713,-.331,.198,wall);
  if(!mesh)return;
  const m=20;
  for(let j=0;j<m;j++){
    const a=start+j*(joint-start)/m,b=a+(joint-start)/m;
    face(a+.004,b-.004,-.079,Z-.021,depth+.004,tintBy(tile,.73+.11*Math.sin(j*39.1)));
    band(a+.003,b-.003,Z-.026,Z+.007,depth-.031,depth+.017,tile);
  }
  face(joint,end+.082,-.102,.142,depth+.02,S.dark,wall);
  for(let i=0;i<6;i++){
    const x=joint+.14+i*.661;
    line([x,depth+.019,.049],[x,depth+.022,.049],.014,S.dark);
  }
  band(joint,end+.092,.133,.162,depth-.164,depth+.026,tintBy(wall,1.11));
  for(const s of [start+.08,start+.233,start+.412]){
    face(s,s+.018,Z-.189,Z-.039,depth+.006,tintBy(joints,.946));
  }
}

// A low return separates the equipment from the walking surface.
// Follow the edge with the collision hulls too, including the bevels
// around the ginkgo. There is a clear gap at the head of the ramp.
function rails(mesh,F,S,{line},api,points,bars,outer=false){
  const metal=S.color(0xb5b7b2,POLISHED_STEEL),concrete=S.color(0xb8b09d,LECTURE_RENDER);
  const h=bars.at(-1),size=outer?.057:.074;
  for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j];
    const T=wallFrame(mesh,lectureXY(...a),lectureXY(...b),1,31.05);
    const low=Math.min(a[2],b[2]),hi=Math.max(a[2],b[2]);
    const {length:L,at,pt}=T;
    api.solid?.([at(0,-size),at(L,-size),at(L,size),at(0,size)],31.05+low-.347,31.05+hi+h);
    if(!mesh)continue;
    const count=Math.max(1,Math.round(L/1.23));
    for(let i=0;i<count;i++){
      const l=i/count,r=(i+1)/count;
      const base=a[2]+(b[2]-a[2])*(l+r)*.5;
      T.band(l*L,r*L,base-.311,base,-size,size,concrete);
      T.band(l*L,r*L,base-.022,base+.012,-size-.008,size+.008,tintBy(concrete,1.126));
      const post=u=>{
        const A=pt(u*L,0,a[2]+u*(b[2]-a[2]));
        api.addTube(mesh,A,[A[0],A[1]+h],.022,metal,8);
        api.addTube(mesh,A,[A[0],A[1]+.035],.037,S.trim,8);
      };
      post(l);
      if(i+1===count&&j===points.length-1)post(1);
    }
    for(const z of bars)line([a[0],a[1],a[2]+z],[b[0],b[1],b[2]+z],z===h?.024:.015,metal,8);
  }
}

// Low concrete upstand to the tunnel. Each strip follows the longitudinal
// fall. Keep soil below the coping and leave the crown opening unpaved.
function treeBed(mesh,F,S,tree,A){
  A.block(2.715,11.695,7.231,7.569,-.383,.723);
  if(!mesh)return;
  const {pt}=F;
  const grey=S.color(0x908c7e,LECTURE_RENDER),edge=S.color(0xb8b3a2,LECTURE_RENDER);
  const soil=S.color(0x514638,LECTURE_RENDER),dry=S.color(0xac8c5b);
  const random=i=>{const u=Math.sin(72.743*i+46.13)*16462.163;return u-Math.floor(u);};
  const stone=(x,z,w,h,d,k)=>{
    const c=pt(x,d,z);
    const p=(u,v,dy)=>pt(x+u*w,d+v*h,z+dy);
    for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]])
      mesh.quad([p(u,v,0),p(.68*(u-v),.68*(v+u),.004),p(-v,u,.001),c],[0,0,1],k);
  };
  for(let j=1;j<tree.length;j++){
    const [x,d,z]=tree[j-1],[b,e,t]=tree[j];
    const H=7.414,rise=u=>z+u*(t-z);
    const p=(u,v,h)=>pt(x+u*(b-x),v,rise(u)+h);
    const lip=(u,w)=>p(u,d+u*(e-d)+.051,w);
    mesh.quad([lip(0,-.014),p(0,H,-.014),p(1,H,-.014),lip(1,-.014)],[0,0,1],soil);
    mesh.quad([p(0,H,-.424),p(0,H,.428),p(1,H,.428),p(1,H,-.424)],F.n.map(v=>-v),grey);
    mesh.quad([p(0,H-.017,.425),p(1,H-.017,.425),p(1,H+.186,.425),p(0,H+.186,.425)],[0,0,1],edge);
    for(let i=0;i<43;i++){
      const seed=j*256+i,u=random(seed),s=d+u*(e-d);
      const v=s+.093+random(seed+93)*Math.max(.012,H-s-.139);
      const hue=random(seed+161);
      stone(x+u*(b-x),rise(u)-.006,.014+.043*hue,.009+.021*hue,v,
        tintBy(hue>.53?dry:grey,.49+.628*random(seed+61)));
    }
  }
  // A narrow grated drain crosses the brick path between the planters
  // in IMG_1139 at 4.96 and 6.17 s.
  const steel=S.color(0x57554e,POLISHED_STEEL);
  F.band(1.229,1.426,-.21,-.168,1.74,4.952,S.color(0x48423c));
  for(const x of [1.223,1.32,1.424])F.band(x,x+.013,-.174,-.15,1.743,4.951,steel,false);
  for(let j=0;j<77;j++){
    const d=1.752+.04158*j;
    F.band(1.231,1.421,-.169,-.153,d,d+.012,steel,false);
  }
}

function yard(mesh,F,S,A,api,cut){
  const rim=[[10.562,.154,.189],[10.562,2.179,.193],[11.863,3.412,.262],[13.688,3.813,.316],[15.125,3.843,.372]];
  const tree=[[2.739,6.597,.059],[4.178,6.346,.038],[7.234,6.346,.148],[8.561,5.979,.217],
    [10.128,5.978,.275],[11.619,7.21,.311],[14.516,7.248,.423]];
  if(cut)treeBed(mesh,F,S,tree,A);
  rails(mesh,F,S,A,api,rim,[.241,.481,.682,.87]);
  rails(mesh,F,S,A,api,tree,[.284,.538,.811],true);
  // Air conditioning condensers. The units in IMG_1139 0.02 and
  // 0.74 stand below the deck, not on the walkway. Grille relief,
  // frames, casing seams and drain lines are geometry.
  const tint=S.color(0xd2d0c4,WHITE_METAL),grill=S.color(0x4d5253);
  const {band,face}=F;
  for(const [x,d,h] of [[11.39,2.02,1.798],[12.672,2.095,1.978]]){
    A.box(x,x+1.149,d,d+.914,.095,h,tint);
    if(!mesh)continue;
    for(const u of [x+.092,x+.937])band(u,u+.149,-.19,.114,d-.064,d+1.022,S.trim);
    band(x-.024,x+1.173,h-.039,h+.046,d-.02,d+.944,S.ivory);
    const grille=(W,l,r,s)=>{
      W.face(l,r,.215,h-.064,s,grill);
      for(let i=1;i<19;i++){
        const a=l+i*(r-l)/19;
        W.face(a-.005,a+.005,.214,h-.063,s+.003,tint);
      }
      for(let z=.286;z<h-.077;z+=.051)W.face(l,r,z,z+.007,s+.006,S.trim);
    };
    grille(F,x+.043,x+.938,d+.919);
    grille(wallFrame(mesh,lectureXY(x+1.149,d+.914),lectureXY(x+1.149,d),1,31.05),.08,.815,.006);
    A.line([x+1.064,d+.951,.158],[x+1.064,d+.951,1.068],.041,S.trim,8);
    A.line([x+1.064,d+.951,1.066],[x+1.063,d+.873,1.163],.041,S.trim,8);
    band(x+.988,x+1.091,.371,.419,d+.903,d+.931,S.rim);
  }
}

// The older planter caps have a constant datum while the approach
// drops to the south. Close the gap below them down to the actual grade.
function retaining(mesh,S,plant,api) {
  const c=S.color(0xbfbba7,LECTURE_RENDER);
  const cap=S.color(0xbbb7a8),ties=S.color(0x6b685c);
  const runs=[];
  if(plant.planter)runs.push([.27,[[-5.1,.952],[-5.149,1.671],[2.454,1.757],[2.454,.091]]]);
  if(plant.opposite)runs.push([.33,[[2.792,6.601],[1.677,4.971],[-6.07,4.973],[-7.905,6.06]]]);
  for(const [h,row] of runs)for(let j=1;j<row.length;j++){
    const M=wallFrame(mesh,lectureXY(...row[j-1]),lectureXY(...row[j]),1,31.05);
    const W=M.length;
    M.band(-.014,W+.014,-1.071,h-.011,-.149,.179,c);
    M.band(-.018,W+.018,h-.041,h+.006,-.172,.184,cap);
    M.face(.008,W-.008,-.657,h-.034,.181,tintBy(c,.651),c);
    const n=Math.ceil(W/1.854);
    for(let i=0;i<n;i++){
      const x=W*i/n;
      if(i)M.face(x-.004,x+.004,-.652,h-.037,.183,tintBy(c,.71));
      for(const v of [.227,.774]){
        const u=x+W*v/n;
        api.addTube(mesh,M.pt(u,.178,h-.167),M.pt(u,.186,h-.167),.019,ties,8);
      }
    }
  }
}

export function southLecture(mesh,f,night,api){
  const S=exteriorPalette(night),F=wallFrame(mesh,lectureXY(0,0),lectureXY(1,0),1,31.05);
  const A=approach(mesh,F,S,api);
  shell(mesh,F,S,31.05,A);
  apron(mesh,F,S,A);
  if(mesh)retaining(mesh,S,f.lectureFront,api);
  if(f.lectureFront.landing)yard(mesh,F,S,A,api,f.lectureFront.bed);
}
