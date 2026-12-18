// LAS 09LD4676. s runs east along the long wall, t towards the entrance.
// All heights are relative to the survey mark on the south road (TP 27.70).
import { toLngLat, toXY } from "./campusCoordinates.js";
import { featureKey } from "./campus3dIshikawadaiSurvey.js";
import { laneEdges } from "./campus3dIshikawadaiWellsPlan.js";

const a=6.6*Math.PI/180, c=Math.cos(a), d=Math.sin(a);
export const i1xy=(s,t)=>[53+c*s+d*t,-410.5-d*s+c*t];
export const i1st=([x,y])=>[(x-53)*c-(y+410.5)*d,(x-53)*d+(y+410.5)*c];
export const i1Center=33.55, bay=64.7/9;
export const sillLevels=[8.19,12.01,15.80,19.62,23.40,27.23];
export const i1Arc=[i1Center+1.5*bay,i1Center+2.5*bay];
// Relative to TP 27.70, LAS tops 6.15–6.30 and 6.09–6.29.
export const archCap=6.254;
export const i1Guide={s:44.636,t:27.965};
export const i1RampPosts=[28.09,39.31];
// Joint fit of i1ent1 / i1ent1-3, constrained by the surveyed roof and
// landing. Radius, header and sign locations are approximate.
export const drumRadius=1.495, drumT=23.064, drumLintel=5.883;
export const directory={s:35.69,t:23.59,width:.978,z:3.75,height:.815};
export const markerT=23.398;
export const doorArc=Math.PI*.255;
export const i1MarkerS=31.51;
export const i1box=(l,r,b,t)=>[i1xy(l,b),i1xy(r,b),i1xy(r,t),i1xy(l,t)];

// The first survey line ended only 23 cm from the west pier. The photo
// shows a continuous landing. Retain the foot and elevations and move
// the top edge forward (approximate going, five treads and six rises).
export const i1LandingT=25.12;
// These three narrow strips meet at discontinuous heights. A DEM
// interpolates across the divider and puts a triangular asphalt hump
// over the lower run. Keep their continuous profiles for walking, but
// cap the road with the actual sloping slabs in the mesh.
const i1RampRuns={
  "i1-ramp-n":[25.6,25.09,17.4,25.10,1.9,29.95,30.38],
  "i1-ramp-s":[17.4,23.25,28,23.25,1.8,30.38,30.93],
  "i1-g-turn":[16.5,22.35,16.5,26.05,1.8,30.38,30.38]
};
export function i1PavedRamp(sl){
  const run=i1RampRuns[sl.f.id];
  if(!run || sl.f.type!=="slope" || sl.f.material!=="stone" || sl.xy.length!==2 ||
    sl.prof.e.length!==2 || sl.f.width!==run[4] || sl.side!==0 || sl.walls)return false;
  return sl.xy.every((q,i)=>{
    const [s,t]=i1st(q);
    return Math.hypot(s-run[2*i],t-run[2*i+1])<.026 && Math.abs(sl.prof.e[i]-run[5+i])<.02;
  });
}

// The eastern troughs sit on the dais. Both video dates and the LAS show
// road at the foot of that wall with one box. Leave user-edited beds alone.
export function i1Forecourt(features){
  const road=features.find(f=>f.id==="i1-g-s");
  const shell=features.find(f=>f.id==="i1-base");
  if(road && featureKey(road)===97280595 && shell && fitsI1(shell) &&
      !features.some(f=>f.id?.startsWith("i1-south-well-"))){
    const cuts=laneEdges((...args)=>i1box(...args).map(toLngLat));
    features=features.map(f=>f===shell?{...f,i1Wells:true}:f).concat(cuts);
  }
  const deck=features.find(f=>f.id==="i1-shrubs-deck");
  const base=features.find(f=>f.id==="i1-base");
  if(!deck||!base||!fitsI1(base)||!northBed(deck,false))return features;
  const i1RaisedBed=features.some(f=>f.id==="i1-dais-2" && featureKey(f)===1267760962);
  const i1LowBed=features.some(f=>northBed(f));
  return features.map(f=>f===base?{...f,i1Cabinet:true,i1LowBed}:
    f===deck?{...f,kind:"road",name:"石川台1号館 東の台前舗装",paving:"campusAsphalt",i1RaisedBed}:f);
}
export function northBed(f,ramp=true){
  if(f.id!==(ramp?"i1-shrubs-ramp":"i1-shrubs-deck")||f.type!=="surface"||
    f.kind!=="shrubs"||f.coords?.length!==4||f.plant||f.height||f.paving)return false;
  const ring=ramp?i1box(14.6,25.1,26.3,26.85):i1box(39.7,52.8,26.95,27.5);
  return f.coords.every((ll,i)=>{
    const [x,y]=toXY(ll);
    return Math.hypot(x-ring[i][0],y-ring[i][1])<.022;
  });
}

export function i1Approach(f){
  // The two original tiled piers projected through the name and warning
  // plates. Retain the individual building records and move the solid,
  // its tiled face and the truss seat together. Respect editor changes.
  if((f.id==="i1-bay-pier-w"||f.id==="i1-bay-pier-e") &&
      f.base===3.18&&f.height===6.2&&f.material==="stone"&&f.coords?.length===4){
    const sign=f.id.endsWith("-e")?1:-1;
    const x=i1Center+sign*3.425,ring=i1box(x-.375,x+.375,23.17,24.17);
    if(f.coords.every((p,j)=>{
      const [a,b]=toXY(p);
      return Math.hypot(a-ring[j][0],b-ring[j][1])<.026;
    })){
      const centre=i1Center+sign*3.339;
      return {...f,coords:i1box(centre-.409,centre+.409,22.39,23.449).map(toLngLat)};
    }
  }
  if(f.id==="i1-g-slope-e" && f.type==="slope" && f.width===4.6 &&
      f.coords?.length===2 && f.z?.[0]===0 && f.z?.[1]===.03 &&
      f.coords.every((p,j)=>{
        const [s,t]=i1st(toXY(p));
        return Math.hypot(s-70.4,t-(j?22.3:.35))<.025;
      })){
    // Samples between the wheel stops in IMG_1391, 70.09 s. The
    // slope begins south of the I4 corner. A start at t=.35 missed
    // the first 0.5 m of rise and then gained all of it in 1.15 m.
    const profile=[[-4.56,27.70],[-3.117,27.763],[-2.57,27.799],[-1.57,27.919],
      [-.07,28.135],[1.43,28.374],[4.43,28.858],[7,29.18],[11,29.72],[19,29.86],[22.3,29.95]];
    return {...f,width:5.84,coords:profile.map(([t])=>toLngLat(i1xy(69.78,t))),
      fixedHeights:profile.map(([,h])=>h)};
  }
  if(f.id==="i1-deck-rail" && f.kind==="rail" && !f.groundRef && f.coords.length===4){
    // The outer edge samples the lower road. Anchor on the deck.
    const [a,b]=[f.coords[0],f.coords[2]];
    return {...f,groundRef:[(a[0]+b[0])/2,(a[1]+b[1])/2]};
  }
  if(f.id!=="i1-entry-steps" || f.steps?.[0]!==6 || f.coords.length!==4)return f;
  const row=f.coords.map(ll=>i1st(toXY(ll)));
  if(!row.every(([s,t],i)=>Math.hypot(s-33.70,t-[26.85,24.4,24.3,21][i])<.03))return f;
  return {...f,coords:row.map(([s,t],i)=>i===1||i===2?
    toLngLat(i1xy(s,i1LandingT+(i===1?0:-.1))):f.coords[i])};
}

// Retain the source features for the editor. Check positions before applying
// the survey fit so that moving a building doesn't leave its details behind.
const source={
  // s0, s1, t0, t1, base and height. Values in the survey editor, before fitting.
  "i1-base":[1.2,65.9,.35,22.30,0,7.6],
  "i1-w":[1.2,29.5,.35,22.30,7.6,22.6],
  "i1-e":[29.5,65.9,.35,22.30,7.6,30.2],
  "i1-bay":[29.8,37.3,22,23.47,3.25,30.6],
  "i1-stair-e":[65.9,68,2.1,22.2,0,27.85],
  "i1-stair-w":[-1.13,1.2,7.3,22,0,20.25]
};
// The old editor split each window in two. If its grid has been edited
// fall back to the actual authored openings, including custom additions.
const west=[1.90,4.71,8.12,11.05,14.59,17.52,21.06,24,27.53,28.32];
const east=[40.47,43.41,46.94,49.88,53.41,56.35,59.88,62.69];
const grids={
  "i1-base":[[...west.slice(0,8),...east],46,10],
  "i1-w":[west,80,0],"i1-e":[east,128,0],"i1-bay":[[32.15,30.10,35.05],3,3]
};
const originalSills=[8.55,12.40,16.25,20.05,23.85,27.65];
const back=[30.2,31.80,34,36.94,...east];
export function fitsI1(f){
  const p=source[f.id];
  if(!p || f.coords?.length!==4 || (f.base??0)!==p[4] || f.height!==p[5])return false;
  const ring=i1box(...p);
  if(!f.coords.every((ll,j)=>{
    const [x,y]=toXY(ll);
    return Math.hypot(x-ring[j][0],y-ring[j][1])<.03;
  }))return false;
  if(!grids[f.id])return !!f.frame;
  const [row,n,panels]=grids[f.id];
  const entry=f.id==="i1-bay",base=f.id==="i1-base";
  if(f.material!==(entry?"steel":"stone") || f.windows?.length!==n || (f.panels?.length??0)!==panels)return false;
  return f.windows.every((w,i)=>{
    if(base&&i>=16 || i>=120)return true; // retained south and west returns
    const rear=i>=(f.id==="i1-e"?48:40);
    const pattern=rear&&f.id==="i1-e"?back:row;
    const index=i-(rear?(f.id==="i1-e"?48:40):0);
    const bottom=entry?3.23:base?3.95:originalSills[Math.floor(index/pattern.length)];
    const kind=entry?(i?"glassdoor":"autodoor"):base?"dark":"glass";
    if(w.kind!==kind || w.panes!==2 || w.bottom!==bottom || Math.abs(w.top-bottom-(entry?2.6:base?3:1.8))>.01)return false;
    const [s,t]=i1st(toXY(w.coords[0]));
    return Math.hypot(s-pattern[index%pattern.length],t-(entry?23.47:rear?.35:22.3))<.03;
  });
}

export function i1Flight(f) {
  if((f.id!=="i1-stair-e" && f.id!=="i1-stair-w") || !fitsI1(f))return f;
  const east=f.id==="i1-stair-e";
  const authored=[3.25,7.6,11.45,15.3,19.1,22.9,26.7];
  if(f.levels?.length!==(east?7:5)||f.levels.some((h,j)=>h!==authored[j]))return f;
  // 09LD4676: six east, four west top rails at 3.8 m intervals.
  // The first soffit is above the road. Only the basement well is solid
  // at grade. The editor's original frame and level controls are retained.
  const outline=east?i1box(65.90,68,7.2,22.2):i1box(-1.13,1.2,7.3,22.0);
  return {...f,coords:outline.map(toLngLat),base:6.65,height:east?27.54:19.94,
    gallery:{east,well:east?i1box(65.89,66.98,4.5,22.1):i1box(-1.28,1.21,5.2,22.03),
      levels:[7.07,10.87,14.67,18.47,22.27,26.07].slice(0,east?6:4)}};
}

// Replace the former row of brick fins with the real piers. Keep the two
// ramp runs and the gap joining the upper landing clear.
export function i1Obstacles(f,g0,solid){
  const block=(ring,lo,hi)=>solid(ring,g0+lo,g0+hi);
  if(f.id==="i1-base"){
    for(let j=0;j<=9;j++){
      if(j===4||j===5)continue;
      const x=1.2+bay*j;
      block(i1box(Math.max(1.2,x-.38),Math.min(65.9,x+.38),22.27,22.59),1.95,7.5);
    }
    if(f.i1Cabinet){
      block(i1box(40.596,41.488,27.554,28.122),2.205,3.781);
      const {s,t}=i1Guide;
      block(i1box(s-.073,s+.073,t-.073,t+.073),2.20,4.763);
    }
    for(const x of i1Arc)block(i1box(x-.23,x+.23,26.11,26.56),3.19,archCap);
  }
  if(f.id==="i1-bay"){
    const {s,t,width,z,height}=directory;
    // A round base leaves the diagonal approach clear. The straight
    // inner doors sit behind the curve. Keep the rear threshold solid.
    const disc=Array.from({length:16},(_,i)=>i1xy(i1MarkerS+.204*Math.cos(i*Math.PI/8),
      markerT+.204*Math.sin(i*Math.PI/8)));
    block(disc,3.21,4.217);
    block(i1box(29.8,37.30,22,23.234),3.19,drumLintel);
    block(i1box(29.8,37.30,22,23.47),drumLintel,30.61);
    block(i1box(s-width/2,s+width/2,t-.058,t),3.21,z+height);

    for(const x of i1RampPosts)block(i1box(x-.122,x+.122,24.5,26.80),2.24,4.09);
    // The rails fold around each side of the drain. The clear gap between
    // the tiled cheeks is preserved, including the turn onto the lower run.
    block(i1box(25.525,25.808,26.036,27.194),2.175,3.061);
    block(i1box(27.666,28.016,24.33,27.194),2.175,3.529);
    for(const q of [-1,1]){
      const p=(i,r)=>i1xy(i1Center+q*r*Math.sin(i),drumT+r*Math.cos(i));
      for(let j=0;j<4;j++){
        const start=doorArc+j*(Math.PI/2-doorArc)/4,end=start+(Math.PI/2-doorArc)/4;
        const a=drumRadius-.03,b=drumRadius+.04;
        block([p(start,a),p(end,a),p(end,b),p(start,b)],3.18,drumLintel);
      }
    }
  }
}
