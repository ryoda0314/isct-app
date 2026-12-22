// 登り坂のある緑が丘は、同じ建物でも庭側と道路側で玄関の基準階が異なる。
// 東京都の地表と屋根の比高、大学の各玄関図をもとに、編集前の輪郭だけに適用する。
import {frontPlan} from "./campus3dFrontPlan.js";
import {kitaguchiPlan} from "./campus3dKitaguchiPlan.js";
import {streetFront,shopSigns} from "./campus3dStationShops.js";
import {bankApproach} from "./campus3dJunctionBank.js";
import {pointAPlan} from "./campus3dPointACorner.js";
import {shopStairPlan} from "./campus3dShopStair.js";
import {schoolPlan} from "./campus3dSchoolPlan.js";
import {eastPairPlan} from "./campus3dEastPairPlan.js";
import {officePlan} from "./campus3dOfficePlan.js";
import {northGround} from "./campus3dNorthGround.js";
import {romancePlan} from "./campus3dRomancePlan.js";
import {greenwayPlan} from "./campus3dNomiPlan.js";
import {pondEnclosure} from "./campus3dPondPlan.js";
import {northShell} from "./campus3dNorthPlan.js";
import {toXY, toLngLat} from "./campusCoordinates.js";
import {ringDirection, wallFrame} from "./campus3dEnvelope.js";

const surveyed = {
  m3:[2564901031,18.22], m4:[667231983,7.58], m6:[3323189303,17.56],
  m_house:[1437863393,11.55], m_soko:[3326827425,4.87],
};

function outlineKey(coords) {
  let h=2166136261;
  for(const p of coords)for(const v of p)h=Math.imul(h^Math.round(v*1e7),16777619);
  return h>>>0;
}

function exteriorLandings(f,p,put) {
  const datum=f.groundRef||toLngLat(p.reduce(([s,t],[x,y])=>[s+x/p.length,t+y/p.length],[0,0]));
  const run=(i,x,name,id,w,a,b,z1,z2,steps=0)=>{
    const e=wallFrame(null,p[i],p[(i+1)%p.length],ringDirection(p),0);
    put({type:"bridge",id:"ridge-"+id,name:f.name+" "+name,groundRef:datum,
      coords:[a,b].map(d=>toLngLat(e.at(x,d))),width:w,z:[z1,z2],steps,
      surface:"walk",thickness:steps?.175:.232,piers:false,railing:!!steps,handrail:"pickets"});
  };
  if(f.ridgeSite==="m4"){
    run(0,14.537,"西側の踊り場","m4-side",1.878,-3.12,.962,.12,.12);
    run(0,14.537,"西側の階段","m4-rise",1.803,.962,3.823,.12,-1.327,9);
  }
  if(f.ridgeSite==="m6"){
    run(1,42.11,"ピロティの踊り場","m6-bay",3.26,-5.02,-3.441,1.52,1.52);
    run(1,42.11,"ピロティの階段","m6-rise",2.722,-3.441,-.812,1.52,.143,9);
  }
}

function recessedEnds(f,p) {
  const cuts=[[0,12.178,18,-3.16],[2,-1.2,6.57,-2.816]].map(([i,a,b,d])=>{
    const e=wallFrame(null,p[i],p[(i+1)%4],ringDirection(p),0);
    return {coords:[[a,d],[b,d],[b,.94],[a,.94]].map(q=>toLngLat(e.at(...q))),bottom:0,top:3.363};
  });
  return {...f,carves:cuts};
}

function pilotis(f,p) {
  const edge=wallFrame(null,p[1],p[2],ringDirection(p),0);
  const cut=[[37.61,-5.04],[47.6,-5.04],[47.6,1.2],[37.61,1.2]];
  // Two sides of the lower entrance are open at the corner. The entrance
  // and beam above share this exact cut with the walking model.
  return {...f,carves:[{coords:cut.map(q=>toLngLat(edge.at(...q))),bottom:0,top:5.38}]};
}

export function ridgePlan(features) {
  features=schoolPlan(features,outlineKey);
  features=eastPairPlan(features,outlineKey);
  features=officePlan(features,outlineKey);
  features=pondEnclosure(features,outlineKey,toLngLat);
  features=greenwayPlan(features,outlineKey);
  features=romancePlan(features,outlineKey);
  features=frontPlan(features,outlineKey);
  features=bankApproach(features,outlineKey);
  features=shopSigns(features,outlineKey);
  features=pointAPlan(features,outlineKey);
  features=shopStairPlan(features,outlineKey);
  features=kitaguchiPlan(features,outlineKey);
  const ids=new Set(features.map(f=>f.id));
  const extra=[];
  const put=q=>{if(!ids.has(q.id)){extra.push(q);ids.add(q.id);}};
  let different=false;
  const out=features.map(f=>{
    if(f.type==="building"&&/^(ok-|sc-|mc-)/.test(f.id)){
      const shop=streetFront(f,outlineKey);
      if(shop!==f)different=true;
      return shop;
    }
    if(!f.id?.startsWith("oky-b-")||f.ridgeSite||f.type!=="building")return f;
    const id=f.id.slice(6),fit=surveyed[id];
    if(!fit){
      const next=northShell(f,id,outlineKey,put);
      if(next!==f)different=true;
      return next;
    }
    if(f.height!==fit[1]||outlineKey(f.coords)!==fit[0]||
       f.windows?.length||f.panels?.length||f.base||f.carves?.length)return f;
    const p=f.coords.map(toXY);
    let shell={...f,ridgeSite:id};
    if(id==="m4")shell=recessedEnds(shell,p);
    if(id==="m6")shell=pilotis(shell,p);
    if(id==="m4"||id==="m6")exteriorLandings(shell,shell.coords.map(toXY),put);
    different=true;
    return shell;
  });
  // Cut only the surveyed hedge, at the stair beside the western lobby.
  if(extra.some(q=>q.id==="ridge-m4-rise")){
    const k=out.findIndex(f=>f.id==="oky-land-m2-hedge"&&f.kind==="hedge"&&outlineKey(f.coords)===1420797571);
    if(k>=0){
      const f=out[k],[a,b,c,d]=f.coords;
      const along=(p,q,s)=>p.map((v,j)=>v+(q[j]-v)*s);
      out[k]={...f,coords:[a,b,along(c,b,.312)]};
      put({...f,id:"ridge-m4-bank",coords:[along(c,d,.48),d]});
    }
  }
  return different?northGround([...out,...extra],outlineKey):features;
}
