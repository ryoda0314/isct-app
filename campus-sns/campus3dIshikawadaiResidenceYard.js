// The housing approach has a second white fence, separate from the
// one above the main house. The brown gate swings into the lane in
// iih-v1-4. The model keeps that pose without assigning an access right.
import { laneShelter } from "./campus3dIshikawadaiShelters.js";
import { RESIDENCE_COAT } from "./campus3dIshikawadaiResidenceMaterials.js";
import { toLngLat } from "./campusCoordinates.js";
import { wallFrame, tintBy, up } from "./campus3dEnvelope.js";
import { approach } from "./campus3dEntrance.js";
import { clippedBed } from "./campus3dIshikawadaiSouthBeds.js";
import { frontDepth, residenceDatum } from "./campus3dIshikawadaiResidencePlan.js";

function segment(mesh,F,[a,b],[c,d]){
  return wallFrame(mesh,F.at(a,b),F.at(c,d),-1,residenceDatum);
}

const verge=[
  [55.352,4.739,2.32,4.098],[63.916,4.739,2.29,3.928],
  [65.473,4.793,2.29,3.928],[67.168,6.536,2.301,3.764],
  [71.328,8.039,2.329,3.733],[78.438,11.152,2.396,3.865],
  [79.955,11.189,2.473,3.922]
];
const end=[[82.904,12.205,2.575,4.105],[85.797,11.398,2.621,4.163],[88.574,10.971,2.703,4.224]];
function fence(mesh,F,S,points,api){
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    const T=segment(mesh,F,a,b);
    const {line,block}=approach(mesh,T,S,api),w=T.length;
    block(0,w,-.061,.057,Math.min(a[2],b[2])-.151,Math.max(a[3],b[3]));
    if(!mesh)continue;
    const cap=t=>a[3]+(b[3]-a[3])*t, foot=t=>a[2]+(b[2]-a[2])*t;
    T.brace(0,a[2]-.124,w,b[2]-.124,0,.442,.167,S.joint);
    for(const h of [cap,foot]) {
      const d=h===cap?-.078:.166;
      line([0,-.021,h(0)+d],[w,-.021,h(1)+d],.018,S.panel,5);
    }
    const n=Math.round(w/1.85)*13||13;
    for(let j=0;j<=n;j++){
      const t=j/n,u=t*w;
      if(j%13===0)T.band(u-.034,u+.034,foot(t)+.076,cap(t)+.011,-.034,.038,S.light);
      else T.band(u-.013,u+.012,foot(t)+.116,cap(t),-.018,.016,S.panel);
    }
  }
}

function gate(mesh,F,S,api){
  const p=verge.at(-1),B=segment(mesh,F,p,[81.431,11.902]);
  const {box,block}=approach(mesh,B,S,api);
  const w=B.length,low=2.745,top=4.108;
  const brown=S.color(0x78402f,RESIDENCE_COAT),metal=tintBy(brown,1.155);
  box(-.055,.055,-.063,.063,2.252,4.136,brown);
  block(.015,w,-.043,.039,low,top);
  if(!mesh)return;
  const {band,face}=B;
  band(.025,w,top-.061,top,-.034,.046,metal);
  band(.025,w,low-.033,low+.036,-.034,.044,metal);
  for(let i=1;i<=11;i++){
    const x=i*w/11;
    const r=i===11?.027:.011;
    band(x-r,x+r,low+.031,top-.056,-.016,.021,brown);
  }
  band(w-.278,w-.012,3.094,3.237,-.048,.049,brown);
  band(w-.238,w-.049,3.127,3.181,.041,.089,S.trim);
  band(w-.047,w-.031,2.487,low+.011,.015,.034,S.frame);
  band(.521,.944,3.753,4.037,-.062,.072,S.light);
  const warning=S.color(0xb1382b);
  for(const h of [3.856,3.934]){
    for(const d of [.078,-.065])for(let i=0;i<4;i++){
      const x=.612+i*.058;
      face(x,x+.043,h,h+.037,d,warning);
    }
  }
  for(const d of [.079,-.066])for(let i=0;i<9;i++){
    const x=.584+.033*i;
    face(x,x+.021,3.791,3.81,d,S.rail);
  }
}

function pavedRamp(mesh,F,S,api,a,b,c,d,low,high,landing=0) {
  const {slab,rail}=approach(mesh,F,S,api);
  const start=a+landing;
  const options={step:.524,along:true,under:Math.min(low,high)-.396,face:S.light};
  if(landing)slab(a,start,c,d,low,low,S.joint,options);
  slab(start,b,c,d,low,high,S.joint,options);
  for(const t of [c+.036,d-.038]){
    const guard=(x,y,h,k,posts)=>{
      rail([x,t,h],[y,t,k],{posts,bars:[.771],radius:.017,paint:S.trim});
      if(mesh)F.brace(x,h+.057,y,k+.057,t,.131,.068,S.ceramic);
    };
    if(landing && t>c+.1)guard(a,start,low,low,2);
    guard(start,b,low,high,8);
  }
}


// The low edge, grates and the rough grass above the gate are distinct
// from the asphalt. Drape the small pieces onto the same sloping surface.
function gateVerge(mesh,F,S,api){
  if(!mesh || !api.groundAt)return;
  const g=(x,y,h=0)=>{
    const p=F.at(x,y);
    return [p,api.groundAt(toLngLat(p))+h];
  };
  const stone=tintBy(S.concrete,.674),stem=S.color(0x617336);
  const seed=api.seeded(360817);
  // The grass seen behind the white rail is above the grade of the
  // lane. Follow each bend and the foot of the bank with short strips.
  const lawn=S.color(0x73804a),weed=S.color(0x768331,251/255);
  for(let i=1;i<verge.length;i++){
    const [a,b]=verge[i-1],[c,d]=verge[i];
    const n=Math.ceil(Math.hypot(c-a,d-b)/.603);
    for(let j=0;j<n;j++){
      const sample=(u,v,z=.038)=>{
        const x=a+(c-a)*(j+u)/n,y=b+(d-b)*(j+u)/n;
        // At the turn the asphalt already reaches y=12.128.
        // Taper the bank into the opening alongside the hinge.
        const cap=x<71.4?9.822:Math.min(12.034,9.822+.367*(x-71.4));
        const w=Math.max(.38,Math.min(3.352,cap-y-.132));
        return g(x,y+.11+v*w,z);
      };
      for(let k=0;k<4;k++){
        const l=k*.25,h=l+.25;
        mesh.quad([sample(0,l),sample(1,l),sample(1,h),sample(0,h)],up,
          tintBy(lawn,.733+.21*seed()+.069*k));
      }
      if(api.plantings===false)continue;
      for(let t=0;t<18;t++){
        const [[x,y],z]=sample(seed(),.47*seed(),.033);
        const h=.081+.235*seed();
        const blade=(a,b,c)=>[[x+a,y+b],z+c];
        for(let r=0;r<3;r++){
          const a=seed()*6.28,u=Math.cos(a),v=Math.sin(a),k=h*(.42+.705*seed());
          const mid=(s,d,t)=>blade(u*s-v*d,v*s+u*d,k*t);
          mesh.quad([mid(0,-.008,0),mid(0,.009,0),mid(.28*k,.003,1),mid(.106*k,-.011,.62)],up,
            tintBy(weed,.672+.632*seed()));
        }
      }
    }
  }
  // The light strip crosses behind the angled gate leaf. Lift the
  // slots separately to keep the drain free of coplanar fragments.
  for(let i=0;i<7;i++){
    const x=79.947+i*.428,y=11.141-.038*i;
    const t=(u,v,h=.036)=>g(x+u*.428,y-.038*u+v,h);
    mesh.quad([t(.01,-.116),t(.99,-.116),t(.99,.108),t(.01,.108)],up,stone);
    if(i===0 || i===6){
      for(let j=0;j<11;j++){
        const a=.052+.079*j;
        mesh.quad([t(a,-.085,.042),t(a+.046,-.085,.042),t(a+.046,.084,.042),t(a,.084,.042)],up,S.rail);
      }
    }
  }
  for(const [a,b,c,d] of [[76.281,79.494,11.222,13.462],[76.198,77.405,13.442,16.473],
    [76.719,77.163,16.473,21.382],[82.042,82.582,13.623,17.527],[81.847,82.367,17.518,22.492]]){
    const w=b-a,h=d-c;
    const soil=S.color(0x51422d);
    for(let j=0;j<6;j++){
      const y=c+h*j/6,v=y+h/6;
      mesh.quad([g(a,y,.043),g(b,y,.043),g(b,v,.043),g(a,v,.043)],up,soil);
    }
    for(let j=0;j<6;j++){
      const y=c+h*j/6,v=y+h/6;
      const x=a>80?a:b;
      mesh.quad([g(x-.051,y,.098),g(x+.048,y,.098),g(x+.048,v,.098),g(x-.051,v,.098)],up,stone);
      for(const dx of [-.051,.048])mesh.quad([g(x+dx,y,-.037),g(x+dx,v,-.037),
        g(x+dx,v,.1),g(x+dx,y,.1)],null,S.joint);
    }
    if(api.plantings===false)continue;
    for(let i=0;i<31*w*h;i++){
      const x=a+seed()*w,y=c+seed()*h;
      const [[u,v],z]=g(x,y,.025);
      const height=.122+.263*seed()+(seed()>.881?.241:0);
      for(let k=0;k<5;k++){
        const l=height*(.56+.576*seed()),t=1.257*k+seed()*.867,dx=Math.cos(t),dy=Math.sin(t);
        const r=.008+.009*seed(),s=.112+.535*seed();
        const tip=(q,f)=>[[u+l*q*q*dx*s+r*f*dy,v+l*q*q*dy*s-r*f*dx],z+l*q];
        const colour=tintBy(stem,.417+seed()*.693);
        mesh.quad([tip(0,-1),tip(0,1),tip(.71,.611),tip(.71,-.611)],up,colour);
        mesh.quad([tip(.71,-.611),tip(.71,.611),tip(.989,.09),tip(1,-.09)],up,tintBy(colour,1.137));
      }
    }
  }
}

export function familyYard(mesh,F,S,api) {
  fence(mesh,F,S,verge,api);
  fence(mesh,F,S,end,api);
  gate(mesh,F,S,api);
  gateVerge(mesh,F,S,api);
  laneShelter(mesh,F,S,api);
  const {box,block,line}=approach(mesh,F,S,api);
  // Residence side of the drive and the cut-back next to the I5 lane.
  pavedRamp(mesh,F,S,api,78.531,88.711,2.581,3.879,3.221,2.754,1.537);
  const left=segment(mesh,F,[78.398,frontDepth(1,78.398)],[79.405,frontDepth(1,79.405)]);
  approach(mesh,left,S,api).box(.012,1.221,-.094,1.003,2.306,3.221,S.concrete);
  box(35.071,41.665,.914,4.63,1.956,2.538,S.joint);
  block(35.158,41.579,1.021,4.519,2.524,3.748);
  const seed=mesh?api.seeded(36465):null;
  const plants=mesh && api.plantings!==false;
  const soil=S.color(0x53422e);
  if(mesh)F.band(35.164,41.572,2.533,2.548,1.007,4.54,soil);
  if(plants){
    for(const [a,b,c,d,top] of [[35.17,41.542,1.02,1.756,4.02],[35.17,41.54,3.87,4.508,3.931],
      [35.217,36.224,1.652,3.964,4.073],[40.232,41.536,1.754,3.938,3.737]]){
      clippedBed(mesh,F,S,seed,a,b,c,d,2.546,top);
    }
  }
  for(const [i,a,b,d,h] of [[0,30.315,38.881,1.94,3.726],[0,47.883,57.961,1.831,3.814],
    [1,58.691,71.826,1.72,3.652]]){
    const T=segment(mesh,F,[a,frontDepth(i,a)],[b,frontDepth(i,b)]);
    const w=T.length;
    const {box,block}=approach(mesh,T,S,api);
    box(0,w,.127,d,1.84,2.486,S.joint);
    block(.082,w-.089,.19,d-.12,2.456,h);
    if(mesh)T.band(.062,w-.061,2.48,2.519,.168,d-.07,soil);
    if(plants)for(let j=0,n=Math.ceil(w/3.52);j<n;j++)
      clippedBed(mesh,T,S,seed,.088+(w-.183)*j/n,.113+(w-.182)*(j+1)/n,.194,d-.085,2.512,h+.105*seed());
  }
  // Estimate the lamp from its bearing and apparent shaft diameter.
  // The lower part lies outside the frame of iih-v1-33.
  block(30.023,30.229,1.239,1.449,2.41,8.391);
  if(!mesh)return;
  const stem=h=>[30.126,1.343,h];
  F.band(29.954,30.298,2.48,2.557,1.171,1.515,S.rail);
  for(const u of [-.121,.121])for(const v of [-.121,.121])
    line([30.126+u,1.343+v,2.551],[30.126+u,1.343+v,2.585],.014,S.joint,6);
  line(stem(2.309),stem(3.825),.111,S.frame,10);
  line(stem(3.819),stem(8.438),.062,S.frame,9);
  line(stem(3.796),stem(3.874),.114,S.rail,10);
  line(stem(8.421),[30.127,.502,8.527],.054,S.frame,6);
  F.band(30.008,30.244,8.4,8.516,.082,.79,S.dark);
  F.band(30.029,30.222,8.366,8.394,.136,.688,S.tube);
  // In the two north views there is a pair of lids in the foreground
  // on each side of the gate. Their diameters and pattern are inferred.
  if(api.groundAt)for(const [x,y,r] of [[81.274,6.162,.282],[82.341,6.108,.281],
    [79.735,21.349,.176],[78.235,21.412,.178]]){
    const mark=(a,t)=>{
      const p=F.at(x+a*Math.cos(t),y+a*Math.sin(t));
      return [p,api.groundAt(toLngLat(p))+.038];
    };
    const bronze=S.color(0x594e46);
    for(let i=0;i<18;i++){
      const t=i*Math.PI/9,u=(i+1)*Math.PI/9;
      mesh.quad([mark(r,t),mark(r,u),mark(r-.029,u),mark(r-.029,t)],up,bronze);
      mesh.quad([mark(r-.03,t),mark(r-.03,u),mark(.001,u),mark(.001,t)],up,
        tintBy(bronze,.863+.057*(i%2)));
    }
  }
}

export function singleYard(mesh,F,S,api){
  // North ramp at y=-16.8. The 20th to 80th percentile returns at x
  // -14, -10, -6 and -4 correspond to +.76, .50, .31, .17 m.
  pavedRamp(mesh,F,S,api,-14.344,-2.746,-17.43,-15.996,.947,-.006,.418);
  const {box}=approach(mesh,F,S,api);
  const T=segment(mesh,F,[-11.465,-33.589],[-11.465,-34.744]);
  // Landing on the short southern return. Its lower steps are concealed
  // in plan. Keep a separate flight rather than inventing a second ramp.
  const K=approach(mesh,T,S,api);
  K.stairs(0,1.28,0,1.576,-.016,.946,6,S.sill,.306,{side:S.ceramic});
  for(const s of [.048,1.232])K.rail([s,0,.946],[s,1.576,-.016],{posts:3,paint:S.trim});
  for(const [a,b,c,d] of [[-18.986,-9.234,-33.381,-18.794],[-7.922,-2.662,-33.381,-18.794]]){
    const z=t=>.057+.041*(t+33.4)/14.61;
    // Low stone edging leaves the centre path free.
    for(const x of [a,b])box(x-.035,x+.035,c,d,-.178,.108,S.concrete);
    for(const y of [c,d])box(a,b,y-.034,y+.034,-.178,.113,S.concrete);
    if(!mesh)continue;
    const seed=api.seeded(a<-9?389:433);
    const field=S.color(0x8a914d),green=S.color(0x75873b),pale=S.color(0x9b9d56);
    const w=b-a,h=d-c;
    const anchor=(x,y)=>F.pt(x,y,z(y));
    mesh.quad([anchor(a,c),anchor(b,c),anchor(b,d),anchor(a,d)],up,tintBy(field,.856));
    if(api.plantings===false)continue;
    for(let i=0;i<Math.round(5.6*w*h);i++){
      const x=a+.031+seed()*(w-.061),y=c+.048+seed()*(h-.096);
      const r=.041+.072*seed(),k=seed()*6.28,dx=Math.sin(k)*.028,dy=Math.cos(k)*.028;
      const blade=(dx,dy)=>mesh.quad([F.pt(x-dx,y-dy,z(y)),F.pt(x+dx,y+dy,z(y)),
        F.pt(x+dx+dy,y+dy-dx,z(y)+.759*r),F.pt(x+1.383*dy,y-1.383*dx,z(y)+r)],up,
        tintBy(seed()>.744?pale:green,.641+seed()*.585));
      blade(dx,dy);blade(-dy,dx);
    }
  }
}
