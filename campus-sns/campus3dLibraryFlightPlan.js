// IMG_1077 397–410 s. Six rises end on a trapezoidal landing. The
// upper flight turns 124.6 degrees and meets B1 on the skew slab edge.
import { stacks as S } from "./campus3dLibraryGrid.js";

const central=q=>S.center(q)[0]<9;
const run=q=>q.kind==="rubber" && central(q);
const landing=q=>q.kind==="platform" && central(q);
const centralWall=q=>{
  if(q.kind!=="conc")return false;
  const [x,y]=S.center(q);
  return x>2.52 && x<8 && y>15 && y<20;
};

// Leave the survey-derived hood, thickness and open edge intact. Its
// inclined soffit and vertical cheek are a single exposed concrete pour.
export function hoodPlan(f,original) {
  const hood=it=>it.kind==="wedge";
  if(original(f.items.filter(hood))!==198774974)return f;
  return {...f,items:f.items.map(it=>hood(it)?{...it,style:"castHood"}:it)};
}

function lip(s,end) {
  const [a,b]=s.coords.map(S.plan),[x,y]=end?b:a;
  const i=b[0]-a[0],j=b[1]-a[1],u=.5*s.width/Math.hypot(i,j);
  return [-1,1].map(k=>S.coord([x-j*k*u,y+i*k*u]));
}

const placeholder=it=>it.kind==="box" && it.color==="#e2c35a";

function lounge(items) {
  // 545.633, 546.633 and 547.8 s locate one side of the floor hatch.
  // 549.767 and 550.367 s fix the other side and the projecting arms.
  // The backs are narrower than the open fronts. Preserve that taper
  // for seat picking as well as for the physical outlines.
  const seat=(x,y,heading,cloth,row,index)=>{
    const yaw=(heading-90)*Math.PI/180,c=Math.cos(yaw),s=Math.sin(yaw);
    const coords=[[-.275,-.271],[.275,-.271],[.347,.271],[-.347,.271]]
      .map(([u,v])=>S.coord([x+c*u-s*v,y+s*u+c*v]));
    items.push({kind:"lounge",style:"journalPod",z0:0,z1:.554,cloth,row,index,coords});
  };
  seat(7.283,16.461,19.3,"lime","hatch",0);
  seat(6.989,17.158,24.6,"ivory","hatch",1);
  seat(4.922,18.553,35.8,"yellow","turn",0);
  seat(4.404,19.086,41.6,"cocoa","turn",1);

  // 411.167–412.467 s: lectern corner and the grille just in front of
  // it. The far end is obscured. 515.5–517.67 s shows pink and white
  // squabs behind it. Use the six positions in the film's 538.467 s
  // directory as an estimate, with the front edges aligned as filmed.
  const colors=["rose","ivory","ivory","yellow","cocoa","ivory"];
  for(let i=0;i<6;i++)seat(.021+.706*i,19.782,90,colors[i],"catalogue",i);
  items.push(S.place("table","journalStand",1.785,19.06,3.139,.676,.862));
  for(const [x,y] of [[.546,18.652],[7.31,19.421],[-1.735,18.731],[-2.044,21.722]]){
    const it=S.place("hatch","floorDiffuser",x,y,.208,.208,0,0,-.01);
    items.push({...it,color:"#626361",slotted:true});
  }
  items.push(S.place("hatch","powerHatch",6.347,16.12,.576,.578,.006,0,-.01));
  items.push(S.place("hatch","powerHatch",3.44,20.947,.57,.57,.006,0,-.01));
  items.push(S.place("white","transferCart",4.956,15.297,.459,.672,.842,-.021));
}

export function flightPlan(f,original) {
  const steps=f.stairs.filter(run);
  if(original(steps)!==3278538290 ||
    original(f.items.filter(landing))!==3141951822 ||
    original(f.walls.filter(centralWall))!==1162876407)return f;
  const stairs=f.stairs.map(q=>run(q)?{...q,castFlight:q.z0>0?"upper":"lower"}:q);
  const [lo,hi]=lip(steps[0],true);
  const [far,near]=lip(steps[1],false);
  const fit=original(f.items.filter(placeholder))===3024519589;
  const src=fit ? f.items.filter(q=>!placeholder(q)) : f.items;
  const items=src.map(it=>landing(it)?{...it,style:"castLanding",finish:"studdedRubber",z0:.916,color2:"#d5d2cb",
    coords:[lo,it.coords[1],far,near,hi]}:it);
  // The east cheek has an open triangular underside. The base runs
  // back to the landing only. The inclined part follows the stair.
  const walls=f.walls.filter(w=>!centralWall(w) || S.center(w)[1]<17.35).map(w=>{
    if(!centralWall(w))return w;
    const [x,y]=S.center(w);
    if(y<16 && x>5)return {...w,h:3.236,coords:[w.coords[0],S.coord([4.589,15.541])]};
    return {...w,h:3.227};
  });
  const edge=(a,b,d,bottom)=>{
    const x=b[0]-a[0],y=b[1]-a[1],w=Math.hypot(x,y);
    items.push(S.place("white","landingCheek",a[0]+x/2,a[1]+y/2,w,d,3.235,Math.atan2(y,x),bottom));
  };
  edge([4.585,15.541],[7.626,15.542],.218,.923);
  edge([7.556,15.47],[6.018,17.831],.217,.919);
  if(fit)lounge(items);
  items.push(S.place("white","flightLintel",3.225,16.267,.955,1.239,3.229,0,2.45));
  // Reflected strip light inside the stair, behind the conduit.
  items.push(S.place("light","flightCove",5.297,18.59,2.263,.041,4.754,2.174,4.70));
  items.push(S.place("light","flightHeader",5.531,17.126,1.59,.049,3.198,0,3.147));
  return {...f,stairs,items,walls};
}
