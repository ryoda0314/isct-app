// Through drive and the small motorcycle court north of Mishima Hall.
// LAS establishes the wall turns and posts. Vehicle types and colours
// are an approximation of the two partially obscured rows on 6 Nov.
import { approach } from "./campus3dEntrance.js";
import { up,tintBy,wallFrame } from "./campus3dEnvelope.js";
import { sevenST,sevenZ,sevenLevels } from "./campus3dIshikawadaiSevenPlan.js";
import { SEVEN_CAST } from "./campus3dIshikawadaiSevenMaterials.js";
import { sevenCutDetails } from "./campus3dIshikawadaiSevenCut.js";

function markings(mesh,F,S){
  // Local grade is absolute, including the small fall towards the south.
  const p=(s,t,l=.013)=>[F.at(s,t),sevenZ(t)+l];
  const paint=S.color(0xe1dfd5,.5),iron=S.color(0x444446,.5);
  const white=(a,b,t,u,c=paint)=>mesh.quad([p(a,t),p(b,t),p(b,u),p(a,u)],up,c);
  const run=(x,h,a,b,c)=>{
    let y=a;
    for(const [t] of sevenLevels){
      if(t>y && t<b){white(x-h,x+h,y,t,c);y=t;}
    }
    white(x-h,x+h,y,b,c);
  };
  const curve=(x,t,r,h,lo,hi,c,d)=>{
    const q=(v,R)=>p(x+Math.cos(v)*R,t+Math.sin(v)*R,d);
    const n=Math.ceil(7*(hi-lo));
    for(let j=0;j<n;j++){
      const a=lo+(hi-lo)*j/n,b=lo+(hi-lo)*(j+1)/n;
      mesh.quad([q(a,r-h),q(a,r+h),q(b,r+h),q(b,r-h)],up,c);
    }
  };
  const pi=Math.PI;
  // One continuous racetrack, not two rectangles around the piers.
  for(const x of [41.926,43.074])run(x,.052,2.073,12.488);
  curve(42.5,2.073,.574,.052,pi,2*pi,paint);
  curve(42.5,12.488,.574,.052,0,pi,paint);
  run(36.61,.051,-2.18,12.76);
  run(48.41,.051,.187,12.67);
  curve(35.9,12.76,.71,.051,0,pi/2,paint);
  curve(49.215,12.67,.805,.051,pi/2,pi,paint);
  white(49.215,49.99,13.424,13.526);
  white(35.024,35.906,13.415,13.521);
  white(41.805,43.213,3.379,3.454);
  // Circular service lids and the rectangular drain beside the west
  // meeting table. The lids are visible from opposite ends of the drive.
  for(const [x,t,r] of [[40.91,1.067,.341],[42.56,10.538,.259]]){
    curve(x,t,r*.5,r*.5,0,2*pi,iron,.017);
    for(const v of [.316,.963])curve(x,t,r*v,.013,0,2*pi,S.color(0x8b8982,.5),.02);
    for(let i=-3;i<4;i++){
      const a=r*i/4,b=Math.sqrt(r*r-a*a)*.865;
      const q=(v,w)=>p(x+v,t+w,.019);
      mesh.quad([q(-b,a),q(b,a),q(b,a+.009),q(-b,a+.009)],up,S.shadow);
    }
  }
  const metal=S.color(0x979894,.5);
  white(35.16,36.257,12.903,13.362,iron);
  for(let i=0;i<22;i++)for(let j=0;j<7;j++){
    const a=35.17+i*.049,b=12.925+j*.058;
    mesh.quad([p(a,b,.017),p(a+.023,b,.017),p(a+.023,b+.026,.017),p(a,b+.026,.017)],up,metal);
  }
}

function spot(mesh,F,S,api,ring,k){
  const [x,t]=sevenST(ring.reduce((v,q)=>[v[0]+q[0]/4,v[1]+q[1]/4],[0,0]));
  const {band}=F,{line}=approach(mesh,F,S,api);
  const tone=S.color(0xbab7b1,SEVEN_CAST),steel=S.color(0x97979a,.5);
  const casing=S.color(0xc7c4bf,.5);
  band(x-.225,x+.225,-.26,2.96,t-.225,t+.225,tone);
  band(x-.249,x+.249,2.963,3.017,t-.249,t+.249,steel);
  band(x-.254,x+.254,3.014,3.034,t-.254,t+.254,casing);
  const glass=S.night>.15?[1,.963,.837,.5]:[.35,.357,.35,.5];
  const dir=t<23?-1:1;
  for(const [u,v] of [[0,dir],[-1,0],[1,0]]){
    const q=(d,h)=>[x+u*d,t+v*d,2.559+h];
    line(q(.208,0),q(.287,0),.064,steel,8);
    line(q(.282,.073),q(.404,-.126),.092,casing,8);
    line(q(.406,-.127),q(.411,-.136),.077,glass,8);
  }
  if(k==="lamp-7")band(x-.229,x+.229,.023,.967,t-.231,t+.231,S.color(0x85817c,SEVEN_CAST));
}

// Low-poly scooter with paired wheels, a sculpted fairing, fork,
// mirrors and an occasional luggage box. The machines are stationary.
function scooter(mesh,F,S,api,x,t,v,i,g){
  const dir=.061*Math.sin(i*5.67);
  const U=wallFrame(mesh,F.at(x,t),F.at(x+v*dir,t+v),1,g+.115);
  const {band,pt}=U,{line}=approach(mesh,U,S,api);
  const rubber=S.color(0x202028,.5),tire=S.color(0x171620,.5),steel=S.color(0x999b9e,.5);
  const enamel=S.color([0x262634,0xd8d4cf,0x3c4053,0x383e7f,0x282934,0x36354a,0x222432][(i+(v===1?3:0))%7],.5);
  const radius=i%3?.246:.275;
  for(const a of [-.56,.593]){
    const point=(r,h)=>pt(a+Math.cos(h)*r,-v*.085,radius+Math.sin(h)*r);
    line([a,-.072,radius],[a,.071,radius],radius,tire,11);
    line([a,-.081,radius],[a,.081,radius],radius*.662,steel,10);
    for(let j=0;j<6;j++){
      const h=j*Math.PI/3;
      mesh.quad([point(.06,h),point(radius*.542,h+.07),point(radius*.542,h+.81),point(.065,h+.77)],U.n,rubber);
    }
    for(const d of [-1,1])line([a,d*.075,radius],[a<0?-.071:.358,d*.087,a<0?.331:1.011],.029,steel,4);
  }
  U.brace(-.72,.45,.024,.473,0,.217,.421,enamel);
  U.brace(.006,.375,.429,.837,0,.286,.347,enamel);
  band(-.614,.169,.56,.724,-.217,.212,rubber);
  band(-.732,-.578,.446,.549,-.189,.189,S.color(0xab3938,.5));
  band(-.747,-.697,.345,.443,-.108,.108,S.color(0xe4dbce,.5));
  line([-.612,-.207,.274],[.036,-.208,.28],.064,steel,6);
  U.brace(.243,.758,.39,.95,0,.171,.433,enamel);
  line([.37,-.334,.939],[.37,.334,.939],.027,tire,4);
  for(const d of [-1,1]){
    line([.377,d*.23,.923],[.42,d*.328,1.167],.012,steel,4);
    line([.398,d*.325,1.167],[.471,d*.329,1.207],.053,rubber,5);
  }
  if(i%3===0 || (v===1 && i===2)){
    band(-.856,-.495,.708,.822,-.183,.184,steel);
    band(-.927,-.471,.802,1.128,-.253,.253,rubber);
    band(-.935,-.912,.928,.98,-.223,.223,S.color(0x87383c,.5));
  }
  mesh.quad([pt(-.87,-.34,.007),pt(.85,-.29,.007),pt(.9,.316,.007),pt(-.826,.357,.007)],up,tintBy(tire,1.76));
}

export function sevenCourt(mesh,F,S,api,g){
  const {band,face}=F;
  const {box,block,line,slab}=approach(mesh,F,S,api);
  const stone=S.color(0xb4b2ae,SEVEN_CAST),cap=S.color(0x827f78,.5);
  const road=S.color(0x979695,.5);
  box(47.708,66.77,21.376,27.298,-.19,.111,road);
  box(50.219,66.77,20.491,21.376,-.19,.111,road);
  slab(47.708,50.219,20.202,21.376,.027,.111,road,{step:0});
  for(const [l,r,a,b,h] of [
    [47.656,47.923,20.533,24.757,.497],[47.656,47.923,24.757,27.419,1.962],
    [50.196,50.477,24.944,27.398,1.807],[50.35,66.918,20.423,20.677,.797],
    [50.207,50.481,20.68,22.589,.797],
    [50.448,66.884,27.185,27.382,.574],[66.693,66.944,20.646,27.442,1.182]
  ]){
    box(l,r,a,b,-.33,h,stone);
    if(mesh)band(l-.024,r+.024,h,h+.043,a-.02,b+.02,cap);
  }
  // The two portable signs and five dark posts are clustered by the
  // short wall, leaving a clear way to the central parking aisle.
  block(48.205,48.765,22.527,23.16,.105,1.362);
  block(48.246,48.734,20.57,21.194,.02,.848);
  for(const [x,t] of [[48.269,21.55],[48.793,21.56],[48.324,21.927],[48.815,21.94],[49.053,22.263]]){
    block(x-.121,x+.121,t-.122,t+.122,.082,.651);
    if(!mesh)continue;
    line([x,t,.099],[x,t,.633],.12,S.color(0x4f535b,.5),9);
    line([x,t,.618],[x,t,.655],.124,cap,9);
  }
  for(const v of [-1,1]){
    const t=v<0?21.744:26.023;
    for(let i=0;i<7;i++){
      const x=51.72+i*1.289+(v===1?.557:0);
      block(x-.331,x+.346,t-.919,t+.925,.104,1.201);
      if(mesh)scooter(mesh,F,S,api,x,t,v,i,g);
    }
  }
  if(!mesh)return;
  for(let j=0;j<9;j++)band(48.311+j*2.08,48.328+j*2.08,.111,.115,20.511,27.279,cap,false);
  // Fence on the lower wall and the darkened streaks below its cap.
  for(let j=0;j<94;j++){
    const x=50.48+j*.175;
    band(x,x+.018,.614,1.724,27.21,27.236,S.trim);
    if(j%2)face(x,x+.057,.274,.547,27.386,stone,tintBy(stone,.571));
  }
  for(const h of [.698,1.617])band(50.47,66.828,h,h+.032,27.198,27.254,S.trim);
  const sign=wallFrame(mesh,F.at(0,0),F.at(0,1),-1,g);
  const blue=S.color(0x6482a1,.5),paper=S.color(0xe1e3df,.5);
  const brief=approach(mesh,sign,S,api);
  for(const [t,x,h,c] of [[22.845,48.441,.515,paper],[20.884,48.423,.065,S.color(0xdec463,.5)]]){
    sign.band(t-.291,t+.286,h,h+.816,-x-.113,-x,c);
    sign.face(t-.244,t+.245,h+.095,h+.759,-x+.006,paper);
    sign.face(t-.207,t+.206,h+.103,h+.122,-x+.013,blue);
    sign.band(t-.316,t+.316,.027,h+.031,-x-.291,-x+.169,c);
    if(h>.1){
      brief.line([t,-x+.016,h+.526],[t,-x+.021,h+.526],.163,blue,14);
      for(const a of [-.086,.08])brief.line([t+a,-x+.023,h+.467],[t+a,-x+.028,h+.467],.027,paper,8);
      brief.line([t-.092,-x+.024,h+.481],[t+.08,-x+.024,h+.481],.017,paper);
      brief.line([t+.08,-x+.024,h+.493],[t+.043,-x+.024,h+.594],.014,paper);
      brief.label(t,-x+.019,h+.201,"PARKING",.051,blue);
    }
  }
  markings(mesh,F,S);
}

export function sevenYard(mesh,F,S,api,f,k,ring,g){
  if(!k.startsWith("lamp-"))return false;
  if(mesh)spot(mesh,F,S,api,ring,k);
  else api.solid(ring,g-.21,g+3.035);
  if(k==="lamp-7")sevenCourt(mesh,F,S,api,g);
  if(mesh && f.sevenCut)sevenCutDetails(mesh,F,S,g,api,f.sevenCut);
  return true;
}
