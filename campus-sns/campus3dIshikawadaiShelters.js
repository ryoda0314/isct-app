// Two independent roofs in the north road frame, in metres relative to
// TP 24.90. 09LD4676-lp.las resolves both trailing curves. Only the one
// by I9 is identified on the university's cycle parking plan.
// Cross sections are [northing, top]. Posts, panel joints, dark gutters
// and the lower guard tube are estimates. No inferred bicycle count.
import { approach } from "./campus3dEntrance.js";
import { tintBy } from "./campus3dEnvelope.js";
import { WHITE_METAL } from "./campus3dSunMaterials.js";
import { residenceFrame } from "./campus3dIshikawadaiResidencePlan.js";

const nine=[[13.226,4.957],[13.415,4.967],[14.008,4.928],[14.871,4.858],
  [15.153,4.83],[15.323,4.768],[15.478,4.636],[15.638,4.429],[15.759,4.15]];
const lane=[[1.497,4.464],[1.708,4.457],[2.648,4.404],[3.123,4.373],
  [3.45,4.338],[3.701,4.255],[3.872,4.134],[4.035,3.967],[4.137,3.815]];

function shelter(mesh,F,S,api,a,b,profile,g){
  const {pt,band,n}=F;
  const {line,block,box}=approach(mesh,F,S,api);
  const metal=S.color(0xaeafb0,WHITE_METAL),edge=S.color(0x646e71,WHITE_METAL);
  const [front,high]=profile[0],[rear,low]=profile.at(-1);
  const h=rear-.506;
  const upstand=S.color(0x77756d),cover=S.color(0xd4d5cd,WHITE_METAL);
  // Only the rear stop and the three posts reach the ground. The
  // curve at the back lowers the clearance well below eye height.
  box(a+.061,b-.061,h-.03,h+.188,g-.18,g+.122,upstand);
  block(a+.095,b-.095,h-.037,h+.037,g+.247,g+.53);
  line([a+.089,h,g+.493],[b-.089,h,g+.493],.036,edge,8);
  for(const x of [a+.126,(a+b)/2,b-.126]){
    box(x-.067,x+.067,h-.076,h+.076,g-.112,profile[4][1]-.045,metal);
    if(!mesh)continue;
    band(x-.121,x+.121,g-.11,g+.042,h-.151,h+.127,edge);
    band(x-.088,x+.088,g+.035,g+.16,h-.093,h+.093,edge);
    line([x,h,low-.097],[x,h-.88,profile[3][1]-.086],.044,edge,5);
    for(let j=1;j<=4;j++){
      const [c,z]=profile[j-1],[d,k]=profile[j];
      line([x,c,z-.094],[x,d,k-.094],.054,metal,6);
    }
  }
  for(let i=1;i<profile.length;i++){
    const [c,z]=profile[i-1],[d,k]=profile[i];
    block(a,b,c,d,Math.min(z,k)-.05,Math.max(z,k)+.009);
    if(!mesh)continue;
    const r=Math.hypot(d-c,z-k),u=(z-k)/r;
    const normal=[u*n[0],u*n[1],(d-c)/r];
    const sheet=(l,w,t,paint,N=normal)=>mesh.quad([
      pt(l,c,z+t),pt(w,c,z+t),pt(w,d,k+t),pt(l,d,k+t)
    ],N,paint);
    sheet(a,b,0,tintBy(cover,1-.008*(i%3)));
    sheet(a,b,-.042,tintBy(metal,.83),normal.map(v=>-v));
    for(const side of [-1,1]){
      const x=side===-1?a:b;
      mesh.quad([pt(x,c,z-.052),pt(x,d,k-.052),pt(x,d,k+.013),pt(x,c,z+.013)],
        [side*n[1],-side*n[0],0],metal);
    }
    for(let j=0;j<=10;j++){
      const x=a+.018+j*(b-a-.036)/10;
      sheet(x-.014,x+.014,.008,metal);
      sheet(x-.012,x+.012,-.047,edge,normal.map(v=>-v));
    }
  }
  if(!mesh)return;
  band(a-.004,b+.004,high-.113,high+.014,front-.019,front+.049,edge);
  band(a-.006,b+.006,high-.064,high+.009,front-.027,front+.011,metal);
  band(a-.006,b+.006,low-.082,low+.034,rear-.055,rear+.049,edge);
  line([b-.139,rear,low-.034],[b-.139,h+.105,low-.267],.046,edge);
  line([b-.139,h+.105,low-.267],[b-.139,h+.105,g],.045,edge);
}

export function nineShelter(mesh,S,api){
  shelter(mesh,residenceFrame(mesh),S,api,57.799,63.981,nine,2.732);
}


// The two open centres persist at several elevations. Model the
// measured outside edges only. No signs or assumed use of the frames.
function courtFrames(mesh,F,S,api){
  const {block}=approach(mesh,F,S,api),{band}=F;
  const cap=S.color(0xbdbeb6,WHITE_METAL),web=S.color(0x777e7b,WHITE_METAL);
  for(const [x,y,w,d] of [[41.249,7.485,.978,.952],[43.794,7.546,.99,.924]]){
    const a=x-w,b=x+w,c=y-d,e=y+d;
    // A collision volume per side preserves the opening in plan.
    for(const [l,r,u,v] of [[a,b,c-.052,c+.052],[a,b,e-.052,e+.052],
      [a-.052,a+.052,c,e],[b-.052,b+.052,c,e]]){
      block(l,r,u,v,2.718,5.003);
      if(!mesh)continue;
      band(l,r,2.736,3.087,u,v,S.joint);
      band(l-.027,r+.027,3.087,3.149,u-.026,v+.026,S.concrete);
      band(l,r,4.15,4.216,u,v,web);
      band(l-.014,r+.014,4.891,4.992,u-.013,v+.013,cap);
      for(let j=1;j<4;j++){
        const s=l+(r-l)*(r-l>v-u?j/4:.5),t=u+(v-u)*(v-u>r-l?j/4:.5);
        band(s-.018,s+.018,3.127,4.903,t-.018,t+.018,web);
      }
    }
    if(mesh)for(const s of [a,b])for(const t of [c,e]){
      band(s-.045,s+.045,3.124,4.941,t-.045,t+.045,web);
      band(s-.062,s+.062,4.942,5.007,t-.062,t+.062,cap);
    }
  }
}

export function laneShelter(mesh,F,S,api){
  courtFrames(mesh,F,S,api);
  shelter(mesh,F,S,api,42.167,48.284,lane,2.301);
}
