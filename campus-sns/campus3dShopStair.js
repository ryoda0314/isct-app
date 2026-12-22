// The open yellow stair south of the signal. S__47104035 (front),
// S__47587336 (oblique, 11+ edges visible). The hidden end and landing
// are estimates. The saved editor has eight double-height blocks and
// a solid ceiling immediately above them. Keep later edits intact.
import { toLngLat, toXY } from "./campusCoordinates.js";
import { ringDirection, wallFrame } from "./campus3dEnvelope.js";

const oldSteps=[1362139607,25622037,904897623,869395205,2983007235,3540396330,3175191383,174197637];
const count=16, rise=3.05/count, run=.214, first=.138;
const lip=i=>-first-run*i;
const L=.29,R=1.712;
function beamFrame(ring){
  return wallFrame(null,ring[0],ring[1],ringDirection(ring),0);
}

export function shopStairPlan(features,key) {
  const beam=features.find(f=>f.id==="ok-c21-beam-y");
  if(!beam || beam.shopFlight || beam.stationShop)return features;
  const parts=new Map(features.filter(f=>f.id?.startsWith("ok-c21-")).map(f=>[f.id,f]));
  const intact=(f,k,z,base,material)=>f?.type==="building" && f.height===z &&
    f.material===material && f.base===base && key(f.coords)===k &&
    !f.carves?.length && !f.members?.length && !f.windows?.length && !f.panels?.length;
  const floor=parts.get("ok-c21-floor"), cover=parts.get("ok-c21-awning");
  const stair=oldSteps.map((_,i)=>parts.get("ok-c21-step-"+(i+1)));
  if(!intact(beam,3016535437,2.95,2.62,"yellow") ||
     !intact(floor,203176129,3.05,2.9,"charcoal") ||
     !stair.every((t,i)=>intact(t,oldSteps[i],(i+1)*36/100,undefined,"yellow") &&
        !parts.has(t.id+"-half")))return features;
  const {at}=beamFrame(beam.coords.map(toXY));
  const p=(s,d)=>toLngLat(at(s,d));
  const stairs=new Map(stair.map((f,i)=>[f,2*i]));
  const tread=(f,i,id)=>({...f,id,shopTread:true,height:rise*(i+1),
    coords:[p(L,lip(i)),p(R,lip(i)),p(R,lip(i+1)),p(L,lip(i+1))]});
  const changeRoof=intact(cover,171754078,11.2,9.55,"blue") &&
    cover.arch?.half===4.5 && cover.arch.rise===1.6 && key(cover.arch.coords)===1032562101;
  const out=[];
  for(const f of features){
    if(f===beam)out.push({...f,shopFlight:true,shopCanopy:changeRoof});
    else if(stairs.has(f)){
      const i=stairs.get(f);
      out.push(tread(f,i,f.id+"-half"),tread(f,i+1,f.id));
    }else if(f===floor){
      // The upper tread meets the edge of the return, flush with the deck.
      out.push({...f,shopLanding:true,coords:[f.coords[0],p(L-.085,0),p(L-.085,lip(count)),
        p(R+.144,lip(count)),p(R+.144,0),...f.coords.slice(1)]});
    }else if(f===cover && changeRoof){
      // 09LD4656, 562 returns. Ridge normal to the shop front, radius
      // ~2.68 m, crest T.P.44.77, approach T.P.33.46. Blue end fascia.
      const c=(d,r=0)=>p(2.308-.081*d+r,d);
      out.push({...f,coords:[c(.806,-1.941),c(.806,1.941),c(-3.992,1.941),c(-3.992,-1.941)],
        height:11.31,base:10.437,arch:{coords:[c(.806),c(-3.992)],half:1.94,rise:.83,n:14}});
    }else out.push(f);
  }
  return out;
}

export function shopStairContact(ring,solid) {
  const {at}=beamFrame(ring);
  const wall=(a,b,d,e,lo,hi)=>solid([at(a,d),at(b,d),at(b,e),at(a,e)],lo,hi);
  // The stair is tightly enclosed. No step onto the stringer, through
  // the glazed listing display or into the unsurveyed upper tenancy.
  for(const s of [L-.041,R+.041]){
    for(let i=0;i<4;i++)wall(s-.039,s+.039,lip(i*4),lip(i*4+4),-.09,(i*4+3.5)*rise+.83);
    wall(s-.039,s+.039,lip(count),-4.26,2.88,4.089);
  }
  wall(L-.09,R+.09,-4.184,-4.27,3.04,5.44);
  wall(1.823,4.379,-1.48,-1.587,-.092,2.832);
}

// x across the shop, d out towards the road. Tread polygons used for
// contact are also the yellow structural blocks in the scene.
export function shopStairDetail(e,tube,canopy){
  const {pt,face,band,brace}=e;
  const yellow=[.991,.681,.054,1], shadow=[.778,.436,.027,1], charcoal=[.139,.132,.124,1];
  const cream=[.919,.897,.825,.5],al=[.64,.658,.684,.625], steel=[.216,.212,.215,.625];
  const paper=[.641,.594,.5,.5],edge=[.331,.237,.144,1];
  for(let i=0;i<count;i++){
    const d=lip(i),z=(i+1)*rise;
    band(L,R,z-.039,z+.004,d-.051,d+.012,al);
    band(L,R,z-.056,z-.04,d,d+.009,shadow,false);
    band(L,R,z-rise+.003,z-.056,d,d+.005,yellow,false);
    for(const s of [L-.041,R+.041]){
      band(s-.038,s+.038,-.06,z+.132,d-run,d,yellow);
      if(i>1)band(s-.021,s+.021,z+.124,z+.764,d-run,d,shadow);
    }
  }
  for(const s of [L-.041,R+.041]){
    const top=i=>(i+1)*rise+.769;
    tube(pt(s,lip(2),top(2)),pt(s,lip(15),top(15)),.042,yellow,8);
    tube(pt(s,lip(2),top(2)),pt(s,lip(2),.704),.044,yellow,8);
    tube(pt(s,lip(15),top(15)),pt(s,-4.221,top(15)),.042,yellow,8);
    for(const d of [-3.53,-4.133])tube(pt(s,d,3.037),pt(s,d,3.815),.032,yellow,7);
  }
  band(.212,1.792,3.045,5.527,-4.256,-4.186,steel);
  face(.309,1.699,3.142,5.441,-4.18,[.215,.203,.176,.5],[.365,.347,.303,.5]);
  band(.501,.541,3.837,4.536,-4.178,-4.102,al);
  band(1.799,4.39,.005,2.873,-1.586,-1.487,edge);
  // The orange transoms over the listing panels are more visible than
  // the room behind them. Do not reproduce individual property notices.
  for(let i=0;i<4;i++){
    const s=1.858+i*.61;
    band(s,s+.037,.076,2.842,-1.496,-1.371,steel);
    face(s+.041,s+.604,1.604,2.775,-1.456,[.616,.297,.059,.5],[.969,.533,.121,.5]);
    face(s+.033,s+.598,.136,1.542,-1.426,i===0?[.139,.132,.124,.5]:paper,cream);
    for(let j=0;j<(i===0?1:3);j++){
      const h=1.39-j*.431;
      face(s+.065,s+.556,h-.26,h+.079,-1.402,paper);
      face(s+.08,s+.53,h,h+.038,-1.391,i%2?edge:steel);
      for(let k=0;k<4;k++)face(s+.095,s+.261+.057*(k%3),h-.055-k*.045,h-.044-k*.045,-1.39,edge);
    }
  }
  for(const h of [.119,.864,1.554,2.772])band(1.81,4.331,h-.027,h+.031,-1.459,-1.357,steel);
  for(const x of [.44,1.54]){
    tube(pt(x,.061,2.856),pt(x,.461,2.76),.043,steel);
    tube(pt(x,.431,2.792),pt(x,.488,2.621),.112,al,9);
    band(x-.092,x+.092,2.603,2.631,.421,.544,cream);
  }
  band(1.958,4.267,2.772,2.796,-1.26,-1.181,cream);
  for(const d of [-.037,-3.992]){
    for(const x of [.156,4.376])band(x-.06,x+.06,5.378,8.814,d-.064,d+.061,steel);
    for(const h of [5.574,6.929,8.803])band(.078,4.524,h-.055,h+.045,d-.069,d+.078,charcoal);
    if(!canopy)continue;
    const front=d>-.2, a=front?.75:-3.922, c=2.308-a*.081;
    for(const dir of [-1,1]){
      const s=c+dir*1.84;
      tube(pt(s,d,8.369),pt(s,a,10.442),.036,steel,8);
      if(front)tube(pt(s,a,10.421),pt(s+.38,-3.94,10.421),.032,steel,8);
      brace(s,8.875,c-dir*1.84,10.381,d,.014,.014,al);
    }
    band(c-1.924,c+1.924,10.396,10.448,a-.043,a+.024,steel);
  }
}
