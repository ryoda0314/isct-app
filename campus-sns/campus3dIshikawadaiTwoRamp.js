// I2 east. The outer run rises north, turns on a single level apron,
// then climbs south alongside the wall. All lengths are metres.
import { approach } from "./campus3dEntrance.js";
import { tintBy,wallFrame } from "./campus3dEnvelope.js";
import { toLngLat,toXY } from "./campusCoordinates.js";
import { featureKey } from "./campus3dIshikawadaiSurvey.js";
import { WHITE_METAL } from "./campus3dSunMaterials.js";
import { TWO_TERRACE } from "./campus3dIshikawadaiTwoMaterials.js";
import { twoRamp, twoStep } from "./campus3dIshikawadaiTwoPlan.js";

// Use the original asphalt stamp and its bearing. The raised entry
// has its own slabs, so stop the road grid in front of the nosings.
export function eastCourtPaving(building,road,ground){
  if(!building?.twoCourt || road.paving!=="campusAsphalt" || road.grade ||
     featureKey(road)!==2125753588)return;
  const ring=building.coords.map(toXY);
  const F=wallFrame(null,ring[1],ring[2],1,0);
  const area=[],z=new Map();
  const height=q=>{
    if(!z.has(q))z.set(q,ground(toLngLat(q))+.015);
    return z.get(q);
  };
  const row=x=>[5.241,5.884,6.658,7.381,8.022].map(y=>F.at(x,y));
  let a=row(17.72);
  for(let i=1;i<=21;i++){
    const b=row(17.72+i*1.055);
    for(let j=1;j<a.length;j++){
      const face=[a[j-1],b[j-1],b[j],a[j]];
      if(face.every(q=>Number.isFinite(height(q))))area.push([face]);
    }
    a=b;
  }
  return area.length?{area,height}:null;
}

// The two-step landing has white uprights, offset rails and small
// knees. Model the top return as one rail around the end (i2ent1-1).
export function landingRails(mesh,F,S,api){
  const {line,block}=approach(mesh,F,S,api);
  const {end:p,turn:q,high:r,lip:z}=twoStep;
  const {middle:d,head:s}=twoRamp;
  const tube=S.color(0xe2e4e2,WHITE_METAL),post=S.color(0xf0eeea,WHITE_METAL);
  const shoe=S.color(0x8a8b89,WHITE_METAL),cap=tintBy(tube,.83);
  const segments=[[p,r+.405,p,r,[]],[p,r,q,r,[]],[q,r,q,z,[.525,1.243,2.189]],
    [q,z,s,z,[(q+s)*.5]],[s,z,s,d,[2.56]]];
  for(const [a,b,c,e,parts] of segments){
    block(Math.min(a,c)-.043,Math.max(a,c)+.043,Math.min(b,e)-.043,Math.max(b,e)+.043,
      a===p&&c===p?.713:1.01,1.918);
    if(!mesh)continue;
    line([a,b,1.896],[c,e,1.896],.0195,tube,9);
    line([a,b,1.91],[c,e,1.91],.006,post,5);
    if(a!==p||c!==p){
      const dx=a===c?(a===q?-.061:.055):0,dy=b===e?(b===r?-.048:-.054):0;
      line([a+dx,b+dy,1.661],[c+dx,e+dy,1.661],.0185,tube,9);
      line([a,b,1.661],[a+dx,b+dy,1.661],.018,cap,7);
      line([c,e,1.661],[c+dx,e+dy,1.661],.018,cap,7);
    }
    for(const [x,y] of [[a,b],...parts.map(u=>a===c?[a,u]:[u,b])]){
      const base=x===p&&y>r?.895:1.05;
      line([x,y,base],[x,y,1.876],.018,post,8);
      line([x,y,base+.003],[x,y,base+.027],.036,shoe,8);
      line([x,y,1.842],[x,y,1.883],.023,cap,8);
      for(const side of [-.052,.052])
        line([x,y,1.797],[x+(a===c?0:side),y+(a===c?side:0),1.884],.0095,post,6);
      if(x===q||x===s){
        const u=x===q?-.061:.055;
        line([x,y,1.549],[x+u,y,1.554],.014,post,7);
        line([x+u,y,1.554],[x+u,y,1.652],.014,post,7);
        line([x+u,y-.031,1.661],[x+u,y+.031,1.661],.022,cap,8);
      }
    }
  }
}

export function twoSwitchback(mesh,F,S,api){
  const {head,back,middle,inner,outer,gate,start,bend,end,lower,turn,upper}=twoRamp;
  const {line,rect,block}=approach(mesh,F,S,api);
  const base=F.pt(0,0,0)[1];
  const walking=api.solid;
  const kit=mesh && approach(mesh,F,S,{...api,solid:null});
  const floor=S.color(0xbfafa1,TWO_TERRACE),wall=S.color(0x9f8f79,TWO_TERRACE);
  const kerb=S.color(0xd5c5a7,TWO_TERRACE),metal=S.color(0xdedfdc,WHITE_METAL);
  const mount=tintBy(metal,.699);
  function run(a,b,c,d,h,k){
    // Keep foot contact at the break in grade. Expanding the landings
    // by a full body radius creates a spurious step on the uphill side.
    if(walking){
      const corners=rect(a,b,c,d),[x,y]=corners[0],[u,v]=corners[1];
      const rise=(k-h)/((u-x)**2+(v-y)**2);
      walking(corners,base-.19,(px,py)=>base+h+((px-x)*(u-x)+(py-y)*(v-y))*rise,.006);
    }
    if(mesh)kit.slab(a,b,c,d,h+.009,k+.009,floor,{along:true,step:0,under:-.176,face:wall});
  }
  run(head,bend,back-.042,middle+.053,upper,turn);
  run(bend,end+.088,back-.042,outer+.087,turn,turn);
  run(gate-.061,start,inner-.076,outer+.102,lower,lower);
  run(start,bend,inner-.076,outer+.087,lower,turn);

  // Two rails on upright posts, with a solid upstand below. Every
  // collision segment has the same endpoints as the corresponding tube.
  function guard(a,b,h,k,offset,along,xs,first=true,last=true){
    const l=along?a:offset-.041,r=along?b:offset+.041;
    const c=along?offset-.041:a,d=along?offset+.041:b;
    block(l,r,c,d,-.17,Math.max(h,k)+.891);
    if(!mesh)return;
    const pos=(x,z)=>along?[x,offset,z]:[offset,x,z];
    const height=x=>h+(k-h)*(x-a)/(b-a);
    kit.slab(l,r,c,d,h+.101,k+.101,kerb,{along,step:0,under:-.094,face:wall});
    for(const t of [.623,.849]){
      line(pos(a,h+t),pos(b,k+t),.022,metal,8);
      line(pos(a,h+t+.018),pos(b,k+t+.018),.006,tintBy(metal,1.18),5);
    }
    for(const x of [...(first?[a]:[]),...xs,...(last?[b]:[])]){
      const z=height(x);
      line(pos(x,z+.095),pos(x,z+.867),.018,metal,8);
      line(pos(x,z+.104),pos(x,z+.143),.038,mount,8);
      line(pos(x,z+.608),pos(x,z+.641),.025,mount,6);
    }
  }
  // Retain the clear opening at s = 32.87–34.89 on the court side.
  guard(inner,outer+.042,lower,lower,gate,false,[2.706]);
  guard(gate,start,lower,lower,inner,true,[],false);
  guard(start,bend,lower,turn,inner,true,[35.577],false);
  guard(start,bend,lower,turn,outer,true,[35.58,36.62]);
  guard(bend,end,turn,turn,outer,true,[],false);
  guard(back,outer,turn,turn,end,false,[1.244,2.605,3.207],false,false);
  guard(bend,end,turn,turn,back,true,[],false);
  // At the U-turn the central divider ends in a short rounded return.
  guard(middle,inner,turn,turn,bend,false,[],false,false);
  for(const d of [back,middle]){
    guard(head,bend,upper,turn,d,true,[30.872,32.874,34.917,36.927]);
  }
}
