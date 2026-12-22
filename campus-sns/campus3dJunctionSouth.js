// On the south approach the 2023 road edge bends into the former gate
// island. Use the newer IMG_0720 28.947, 32.682 and 33.832 s instead.
// Only alter this approach when the complete original road is present.
import {toLngLat} from "./campusCoordinates.js";

const ll=pts=>pts.map(toLngLat);
export function southRoad(f,matches){
  return f?.type==="road" && f.lanes===2 && f.center==="yellow" && f.width===8 && !f.edge &&
    f.walk?.[0]===2.5 && f.walk[1]===1 &&
    matches(f,[153.204,254.996,156.571,244.112,156.074,204.104,150.127,159.823]);
}

// First two points are the ends of the white stop bar. Its western end
// is at the roadway edge, not halfway across the concrete strip.
export const southStop=[[153.151,237.979],[156.739,238.162]];
export const southCorner=[[153.436,233,.093],[153.311,235.91,.086],[...southStop[0],.078],
  [152.93,238.875,.077],[152.611,239.514,.061],[151.978,240.233,.024]];

// Leave the yellow centre line south of the photographed reach intact.
// The road painter still clips both strips at the pedestrian crossings.
export function southCentre(xy){
  return [
    {pts:[southStop[1],[156.72,236.29],
      [156.56,233.78],[156.43,231.65],[156.08,226.599],[155.683,220.033],
      [155.686,214.24],[155.947,208.981],xy[2]],color:"white"},
    {pts:xy.slice(2),color:"yellow"}
  ];
}

export function bankLane(add,offsetLine){
  // In 28.947 s the centre stripe meets the fifth painted bar directly.
  // The generic road clip would leave a half-metre gap at the stop end.
  add({id:"x-bank-lead",type:"marking",kind:"solid",name:"南側横断歩道まで続く白線",
    coords:ll([southStop[1],[156.809,240.033],[156.826,241.636]]),width:.15});
  const west=[[152.024,205.01],[152.29,212.6],[152.756,217.4],[153.308,224.67],[153.448,229.82],southCorner[0].slice(0,2)];
  const east=[[160.5,233],[160.255,229.827],[159.922,225.09],[159.662,220.082],
    [159.291,215.144],[158.87,208.48],[158.842,205.01]];
  const surface=(key,name,points,paving,extra)=>add({id:"x-bank-"+key,type:"surface",name,kind:"walk",
    coords:ll(points),paving,...extra});
  surface("carriage","銀行前の車道",east.concat(west),"asphalt",{junctionCarriage:true});
  surface("margin","正門前広場に沿う舗装",west.concat([[150.61,233],[149.864,219.883],[150.19,205.01]]),
    "asphalt",{junctionApron:true,junctionTint:{light:"#716f6c",dark:"#393839"}});
  surface("walk","銀行前の歩道",east.concat([[161.818,205.01],[163.675,226.484],[163.977,233]]),
    "walkBond",{junctionApron:true,pavingBearing:95.54,junctionTint:{light:"#787678",dark:"#444245"}});
  for(const [key,line,thick,rise] of [["campus",west,.452,.068],["shop",east,.236,.127]]){
    add({id:"x-bank-kerb-"+key,type:"surface",kind:"slab",name:"商店街の縁石",
      coords:ll([...line,...offsetLine(line,thick).reverse()]),roadInset:"junctionKerb",
      paleStones:key==="campus"?line.length-1:0,
      kerbRise:line.map((_,i)=>key==="campus" && i===line.length-1?southCorner[0][2]:rise)});
  }
  for(const [i,[x,y,r]] of [[158.625,236.08,.322],[155.97,232.30,.327]].entries()){
    add({id:"x-bank-cover-"+i,type:"surface",kind:"slab",name:"車道の鋳鉄蓋",roadInset:"ironCover",
      coords:ll([[x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r]])});
  }
  const paint=(name,pts,width,extra={})=>add({id:"x-cycle-"+name,name:"自転車の通行位置の目安",type:"marking",
    kind:"solid",finish:"faded",width,coords:ll(pts),...extra});
  const a=.05,pt=(u,v)=>[153.579+u-a*v,236.65+v];
  for(let i=0;i<3;i++){
    const y=-i*.518;
    paint("chevron-"+i,[pt(-.313,y-.259),pt(0,y),pt(.313,y-.259)],.182);
  }
  paint("tail",[pt(0,-1.08),pt(0,-1.549)],.237);
  paint("rider",[pt(0,-2.38),pt(0,-3.97)],.095,{junctionCycle:true});
  // Works rails have separate feet. The pavement and tactile line on
  // the gate side stay clear. End the run at the last identifiable legs.
  const rail=(id,name,points,part)=>add({id:"x-bank-"+id,type:"wall",kind:"rail",name,coords:ll(points),
    height:.917,thickness:.372,junctionPart:part});
  rail("white","赤いロープを掛けた白い仮設柵",[[150.441,238.113],[150.298,234.89],
    [150.21,231.42],[150.13,227.37],[150.16,224.32],[150.11,220.22]],"ropeRail");
  rail("green","銀行前の移動柵",[[160.282,230.24],[159.894,226.44],[159.543,221.84],
    [159.216,217.49],[158.918,213.181],[158.609,208.61]],"greenRail");
}

// Simplified white silhouette measured in the road plane. The head is a
// circle and the paired bent arms and legs point towards the intersection.
export function riderBars([p,q]){
  const dx=p[0]-q[0],dy=p[1]-q[1],L=Math.hypot(dx,dy);
  const xy=([u,v])=>[p[0]+u*dy/L-v*dx,p[1]-u*dx/L-v*dy];
  const head=Array.from({length:14},(_,i)=>[.102*Math.cos(i*Math.PI/7),.071+.069*Math.sin(i*Math.PI/7)]);
  const bars=[head,[[-.084,.147],[.086,.147],[.141,.339],[.096,.448],[-.099,.448],[-.142,.347]],
    [[-.037,.425],[.035,.425],[.035,1],[-.037,1]],[[-.305,.458],[.304,.458],[.304,.493],[-.305,.493]]];
  for(const s of [-1,1]){
    bars.push([[.065,.158],[.199,.199],[.312,.427],[.249,.456],[.147,.285],[.072,.293]].map(([x,y])=>[x*s,y]));
    const h=s>0?.986:.83;
    bars.push([[.103,.494],[.18,.494],[.18,h],[.103,h]].map(([x,y])=>[x*s,y]));
    bars.push([[.079,h-.059],[.231,h-.059],[.231,h],[.079,h]].map(([x,y])=>[x*s,y]));
  }
  return bars.map(points=>points.map(xy));
}
