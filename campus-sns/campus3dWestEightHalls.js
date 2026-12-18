// Covered ways, lift hall and lecture-room entrance on level 1.
// Geometry follows WestEightGround. Decorative items stay out of cut
// views above the occupied floor and have no photographic textures.
import { objectFrame } from "./campus3dJoinery.js";
import { inscription } from "./campus3dWestEight.js";
import { threshold8,slotEdges,slotProfile } from "./campus3dWestEightGround.js";
import { ASHLAR,POLISHED_STEEL,PORCH_GRANITE } from "./campus3dSunMaterials.js";

const white=[.932,.916,.845,1],wall=[.823,.78,.685,1],beige=[.78,.681,.562,1];
const buff=[.735,.644,.511,1],wood=[.592,.461,.309,1],sepia=[.506,.445,.379,1];
const tile=[.747,.676,.632,ASHLAR],grit=[.663,.558,.532,PORCH_GRANITE];
const jamb=[.61,.495,.461,ASHLAR];
const joint=[.435,.382,.365,1],iron=[.224,.228,.219,1],stone=[.738,.725,.688,1];
const rim=[.428,.421,.413,POLISHED_STEEL],frame=[.714,.711,.67,POLISHED_STEEL];
const lamp=[1,.969,.885,.5],red=[.767,.211,.145,1],amber=[.956,.751,.362,1];
const blue=[.196,.321,.393,1],green=[.167,.239,.191,1],mat=[.356,.202,.162,1];
const half=Math.PI/2;
function strip(F,x,y,z,length=.68,width=.44){
  const l=length/2,r=width/2;
  F.box(x-r-.039,x+r+.039,y-l-.036,y+l+.036,z-.039,z+.035,rim);
  F.box(x-r,x+r,y-l,y+l,z-.052,z-.032,lamp);
}
function trim(B,a,b,top=2.111){
  for(const v of [a,b]){
    B.box(v-.043,v+.042,-.076,.055,.017,top+.04,beige);
    B.box(v-.026,v+.028,-.084,-.069,.021,top,white);
  }
  B.box(a-.046,b+.046,-.084,.042,top-.003,top+.074,beige);
}
function board(B,a,b){
  const rows=2,cols=Math.round((b-a)/.572);
  B.box(a,b,-.073,.083,.888,2.104,rim);
  B.plane(a+.033,b-.033,-.077,.926,2.07,[.594,.533,.396,1]);
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const x=a+.029+(b-a-.058)*(i+.5)/cols,z=1.007+.496*j;
    B.plane(x-.181,x+.181,-.084,z,z+.446,((i^j)&1)?white:wall);
    B.plane(x-.153,x+.148,-.087,z+.333,z+.385,i%3===1?blue:sepia);
    for(let k=0;k<4;k++)B.plane(x-.136,x+.13-.018*(k%2),-.089,z+.061*k+.057,z+.061*k+.08,sepia);
  }
  B.box(a-.014,b+.014,-.128,-.062,.885,.924,frame);
  for(let x=a+.012;x<=b-.01;x+=(b-a-.025)/3)
    B.box(x-.012,x+.012,-.104,-.082,.931,2.068,frame);
}
function smallSign(B,s,x,y,z,w){
  B.box(x-w/2,x+w/2,y-.025,y+.016,z,z+.159,iron);
  inscription(B,s,x,y-.03,z+.035,.085,white,w-.04);
}

// The photo is taken from the passage looking towards the interior.
// x positive to the right of the incoming walker, y positive inwards.
function eastRoom(F,open){
  const L=F.at(-1.268,0,0,half),R=F.at(1.274,0,0,-half);
  F.box(-1.269,1.277,.011,15.519,-.018,.008,[.719,.576,.417,1]);
  for(let i=1;i<26;i++){
    const y=i*.596;
    F.box(-1.269,1.277,y-.003,y+.003,.008,.01,[.649,.516,.376,1]);
  }
  for(let x=-.938;x<1.0;x+=.594)F.box(x-.003,x+.003,.011,15.517,.008,.01,[.649,.516,.376,1]);
  F.box(-.471,.741,.113,.925,.016,.026,mat);
  for(let i=0;i<28;i++)F.box(-.457,.73,.117+.028*i,.124+.028*i,.026,.028,[.41,.231,.164,1]);
  for(const [a,b] of [[0,.69],[1.774,5.51],[6.595,8.257],[9.346,13.749],[14.86,15.52]])
    L.box(a,b,-.047,.055,.014,.118,sepia);
  for(const [a,b] of [[-3.092,0],[-5.239,-4.01],[-6.637,-6.237]])R.box(a,b,-.039,.057,.012,.122,sepia);
  for(const v of [.741,5.54,8.295,14])trim(L,v,v+1);
  for(const v of [-4.047,-6.296]){
    trim(R,v,v+.90);
    F.box(.588,1.246,-v-.89,-v,.01,.028,green);
  }
  trim(F.at(0,15.519),-.831,.826,2.166);
  // w8ent2-1: bulletin case, narrow folding table, rectangular lights,
  // signs on the right jamb. Paper layout and spacing are approximate.
  board(L,2.023,5.167);
  L.box(2.162,3.226,-.343,.053,.736,.771,wood);
  for(const s of [2.194,3.176])for(const y of [-.323,-.041])
    L.tube([s,y,.021],[s,y,.736],.018,rim);
  L.box(2.395,2.703,-.282,-.086,.77,.785,white);
  L.box(2.857,2.998,-.263,-.168,.772,.937,stone);
  L.box(2.897,2.96,-.237,-.194,.934,1.013,frame);
  // A single marker on the fixed right sidelight. The AED itself
  // remains where the floor plan places it, by the lifts.
  const sign=F.at(.987,-.066);
  sign.box(-.139,.14,-.014,.014,1.222,1.606,red);
  inscription(sign,"AED",0,-.019,1.488,.067,white,.237);
  sign.tube([0,-.016,1.373],[0,-.021,1.373],.09,white,white,14);
  sign.plane(-.014,.014,-.024,1.321,1.43,red);
  sign.plane(-.055,.055,-.025,1.362,1.39,red);
  // Return walls, sensor, brushed stainless runner and drain.
  for(const [B,s] of [[L,1],[R,-1]]){
    const [a,b]=s===1?[-1.413,.009]:[-.009,1.413];
    B.box(a,b,-.063,.055,.012,2.554,jamb);
    for(let i=1;i<=4;i++)B.plane(a,b,-.071,.586*i-.008,.586*i+.006,joint);
  }
  L.box(-1.257,-1.013,-.106,-.055,.659,.873,red);
  L.plane(-1.177,-1.076,-.11,.701,.827,white);
  for(const z of [1.127,1.526]){
    R.box(.328,1.103,-.117,-.051,z,z+.264,iron);
    R.plane(.355,1.076,-.124,z+.035,z+.199,white);
    R.plane(.475,.996,-.128,z+.109,z+.132,sepia);
  }
  F.box(-1.277,1.273,-1.404,.04,-.039,.014,tile);
  for(let i=0;i<13;i++)F.box(-1.214,1.213,-.307+.017*i,-.299+.017*i,.013,.019,rim);
  F.box(-1.226,1.226,-.106,.075,.014,.026,frame);
  F.box(-1.233,1.233,-.122,.071,2.183,2.538,frame);
  F.box(-.223,.173,-.197,-.114,2.295,2.369,iron);
  for(const x of [-1.196,-.3,.767,1.192])F.box(x-.026,x+.026,-.04,.034,.03,2.198,frame);
  const end=F.at(0,15.504);
  smallSign(end,"W8E-101",0,-.037,2.321,1.02);
  if(!open){
    F.box(-1.197,1.197,-1.419,.055,2.534,2.596,beige);
    strip(F,-.33,-.847,2.534,.54,.43);
    F.box(-1.279,1.283,.023,15.546,2.827,2.886,[.656,.58,.458,.5]);
    for(let j=0;j<26;j++){
      const v=.187+j*.601;
      F.box(-1.267,1.256,v,v+.009,2.82,2.831,beige);
    }
    for(const y of [.847,3.99,6.91,10.755,13.948])strip(F,0,y,2.819,.632,.467);
    F.box(-1.273,1.277,15.475,15.543,2.544,2.858,wall);
  }
}

function drumHall(F,open){
  F.box(-8.827,.153,80.476,82.652,.002,.013,[.768,.724,.651,1]);
  for(let i=1;i<15;i++){
    const x=-8.85+i*.607;
    F.box(x,x+.006,80.485,82.63,.012,.016,sepia);
  }
  F.box(-8.64,-7.256,80.699,82.429,.014,.027,green);
  const door=F.at(-8.632,81.562,0,-half);
  trim(door,-1.09,1.091,2.312);
  for(const x of [2.925,5.339]){
    const ev=F.at(x,75.61,0,Math.PI);
    trim(ev,-.724,.724,2.242);
    smallSign(ev,"1F",0,-.018,2.265,.409);
    ev.box(-.047,.047,-.047,-.019,2.541,2.579,amber);
    for(let i=0;i<3;i++)ev.box(-.709,.708,.132+.026*i,.143+.026*i,.012,.025,rim);
  }
  const panel=F.at(4.132,75.513,0,Math.PI);
  panel.box(-.09,.09,-.093,.007,.828,1.39,frame);
  panel.plane(-.073,.073,-.095,1.114,1.365,blue);
  inscription(panel,"1",0,-.098,1.172,.113,white,.111);
  for(const z of [.943,1.04])panel.tube([0,-.098,z],[0,-.105,z],.03,iron,amber,8);
  if(!open){
    for(const x of [-6.656,-3.305,-.195])strip(F,x,81.566,3.558,.28,1.047);
    for(const x of [2.93,5.318])strip(F,x,76.434,3.535,.455,.462);
  }
}

export function eightHall(m,zf,east,open){
  const F=objectFrame(m,zf,[-41.616,6.013],82.22*Math.PI/180);
  if(east)eastRoom(F.at(threshold8,41.31,0,Math.PI),open);
  else drumHall(F,open);
}

function westFloor(F){
  // Surface heights are the same five crossfall strips that carry
  // the walker. Do not run a flat cover over the ramp under the roof.
  const base=F.z0,granite=[.723,.652,.612,ASHLAR],ink=[.464,.397,.37,1];
  for(let j=2;j<slotProfile.length-1;j++){
    const [v,z0,w0]=slotProfile[j-1],[t,z1,w1]=slotProfile[j];
    const rows=Math.max(1,Math.round((t-v)/.72));
    for(let i=0;i<5;i++){
      const l=slotEdges[i],r=slotEdges[i+1],edge=i===0||i===4;
      const cols=edge?2:3;
      const q=(x,y,d)=>{
        const k=(x-l)/(r-l),p=(y-v)/(t-v);
        const lo=i===1?k:i===3?1-k:edge?0:1;
        const z=(1-p)*(z0*lo+w0*(1-lo))+p*(z1*lo+w1*(1-lo));
        return [x,y,z+d-base];
      };
      const patch=(x,X,y,Y,h,c)=>F.face(q(x,y,h),q(X,y,h),q(X,Y,h),q(x,Y,h),F.up,c);
      for(let s=0;s<rows;s++)for(let n=0;n<cols;n++){
        const a=l+(r-l)*n/cols,b=v+s*(t-v)/rows;
        const tint=edge?(s%2===n?tile:granite):((i+s+n)%3===0?grit:[.621,.525,.489,PORCH_GRANITE]);
        patch(a,a+(r-l)/cols,b,b+(t-v)/rows,.013,ink);
        patch(a+.007,a+(r-l)/cols-.007,b+.006,b+(t-v)/rows-.006,.021,tint);
      }
      if(i===1)patch(l+.042,l+.087,v,t,.032,amber);
      if(i===3)patch(r-.087,r-.042,v,t,.032,amber);
    }
  }
}
function westPiers(F){
  // The open bay occupies the middle of the east and west fronts.
  for(const side of [-1,1]){
    const Q=F.at(-11.96,side===1?71.94:89.693,0,side===1?0:Math.PI);
    const y=side===1?-.06:-.84;
    for(const x of [-3.238,3.238]){
      Q.box(x-.229,x+.228,-.103,.057,y,4.432,grit);
      Q.box(x-.246,x+.246,-.127,.068,y,.481,sepia);
      for(let j=0;j<7;j++)Q.plane(x-.229,x+.229,-.11,.483+j*.603,.497+j*.603,joint);
      Q.box(x-.133,x+.133,-.15,-.09,3.799,4.075,frame);
      Q.plane(x-.103,x+.103,-.155,3.833,4.044,wall);
      Q.plane(x-.007,x+.007,-.159,3.833,4.044,iron);
    }
    Q.box(-3.02,3.02,-.097,.16,3.745,3.896,iron);
    Q.box(-3.02,3.02,-.101,.172,3.881,4.418,grit);
    for(let i=-2;i<=2;i++)Q.plane(i-.007,i+.007,-.106,3.881,4.417,joint);
    smallSign(Q,"West 8W",0,-.136,3.918,1.061);
  }
}
function westWalls(F){
  F.box(-14.95,-8.966,71.948,89.681,3.697,3.805,[.413,.377,.344,1]);
  for(let i=0;i<17;i++){
    const v=72.404+i*1.051;
    F.box(-14.94,-8.969,v-.009,v+.009,3.689,3.701,iron);
  }
  for(const x of [-13.16,-10.76])for(const y of [73.066,77.688,82.413,87.545]){
    F.tube([x,y,3.716],[x,y,3.635],.169,rim,rim,12);
    F.tube([x,y,3.637],[x,y,3.618],.123,frame,lamp,12);
  }
  // Nested frame normals point into the covered way on each side.
  for(const north of [true,false]){
    const W=F.at(north?-9.027:-14.886,0,0,north?-half:half);
    const [a,b,l,r,h]=north?[-89.661,-71.958,-82.677,-80.448,2.63]:[71.959,89.667,80.445,81.582,2.528];
    for(const [left,right,low] of [[a,l,-.832],[l,r,h],[r,b,-.832]]){
      W.box(left,right,-.028,.058,low,3.703,grit);
      for(let i=-1;i<6;i++)if(.59*i+.511>low)
        W.plane(left,right,-.038,.59*i+.505,.59*i+.519,joint);
      const count=Math.round((right-left)/1.228);
      for(let i=1;i<count;i++){
        const x=left+i*(right-left)/count;
        W.plane(x-.007,x+.007,-.04,low,3.699,joint);
      }
      if(low<0)W.box(left,right,-.052,.041,-.832,-.066,joint);
    }
    W.box(l-.068,r+.068,-.087,.234,h-.018,h+.101,frame);
    for(const x of [l,r])W.box(x-.048,x+.051,-.096,.235,.111,h+.058,frame);
    W.box(l,r,-.119,.243,.308,.359,frame);
    if(north){
      smallSign(W,"W8W",-81.571,-.079,2.775,1.121);
      const A=W.at(-79.56,-.029);
      A.box(-.416,.416,-.07,.02,1.255,2.096,iron);
      A.plane(-.394,.394,-.074,1.285,2.062,white);
      inscription(A,"1F",0,-.081,1.886,.117,blue,.645);
      for(let i=0;i<6;i++)A.plane(-.279,.317-(i%2)*.116,-.085,1.423+i*.069,1.457+i*.069,sepia);
    }
  }
}
function drum(F){
  const Q=F.at(3.93,76.16);
  for(let i=-7;i<4;i++){
    const a=(i+.5)*Math.PI/12,b=a+Math.PI/12,m=a+Math.PI/24;
    const pt=r=>[r*Math.cos(m),r*Math.sin(m)],p=(r,x)=>[r*Math.cos(x),r*Math.sin(x)];
    const strip=(l,r,h,col)=>Q.face([...p(l,a),h],[...p(l,b),h],[...p(r,b),h],[...p(r,a),h],Q.down,col);
    strip(5.018,5.916,5.149,wall);
    for(const r of [5.018,5.872,5.982]){
      const [x,y]=p(r,a),[u,v]=p(r,b);
      Q.line(x,y,u,v,5.105,5.201,.047,r===5.018?rim:stone);
    }
    if(i%2===0){
      const [x,y]=pt(5.46);
      Q.tube([x,y,5.158],[x,y,5.083],.141,rim,rim,12);
      Q.tube([x,y,5.084],[x,y,5.069],.103,frame,lamp,12);
    }
  }
  // Continue the return walls that are masked where the two shells
  // overlap. Preserve the single motorised north panel at 15 degrees.
  const cladding=(B,l,r)=>{
    B.box(l,r,-.076,.091,.308,5.166,grit);
    for(let i=0;i<8;i++)B.plane(l,r,-.083,.62*i+.49,.62*i+.507,joint);
    B.box(l,r,-.086,.081,.31,.437,sepia);
  };
  cladding(F.at(0,71.946),6.647,8.53);
  cladding(F.at(8.556,0,0,half),71.944,74.221);
  cladding(F.at(8.556,0,0,half),78.125,81.019);
  const entry=Q.at(4.955*Math.cos(Math.PI/12),4.955*Math.sin(Math.PI/12),0,half+Math.PI/12);
  entry.box(-.728,.729,-.156,.062,2.457,2.677,rim);
  entry.box(-.197,.196,-.21,-.14,2.48,2.601,iron);
  for(const x of [-.638,.635])entry.box(x-.036,x+.036,-.066,.041,.336,2.55,frame);
  entry.box(-.687,.693,-.148,.103,.331,.352,frame);
}
function edge(F,top){
  const Q=F.at(3.93,76.16);
  const R=top>.2?6.45:6.897;
  for(let i=-10;i<6;i++){
    const x=i*Math.PI/20,y=x+Math.PI/20;
    const a=r=>[r*Math.cos(x),r*Math.sin(x)];
    Q.line(...a(R),R*Math.cos(y),R*Math.sin(y),top-.046,top+.005,.047,stone);
    Q.line(...a(R-.042),...a(R-(top>.2?1.462:.44)),top,top+.005,.013,joint);
  }
}
export function westEightPiece(F,f){
  if(f.westPiece==="westSlot"){
    westFloor(F);
    westWalls(F);
    westPiers(F);
  }else if(f.westPiece==="westDrum")drum(F);
  else edge(F,f.height);
  return false;
}
