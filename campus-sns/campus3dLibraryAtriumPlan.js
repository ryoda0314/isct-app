// B1, under the fan of exposed roof beams. Preserve loose pieces in
// the editor. Only replace a cluster when its source layout still matches.
import { stacks as S } from "./campus3dLibraryGrid.js";

const pi=Math.PI;
function seat(items,x,y,angle,finish,group,pullOut) {
  items.push({...S.place("chair","readingShell",x,y,.399,.467,.816,angle),
    color:"#d9b963",shell:finish,desk:group,pullOut});
}

// IMG_1077 249.7–256.7 s, especially 252.267. Four backs on each
// long edge and two on the end, none at the pointed tip. The top runs
// parallel to one aisle and perpendicular to the other at its wide end.
function tapered(items,original) {
  const inGroup=it=>{
    if(it.kind!=="chair" && it.kind!=="table")return false;
    const [x,y]=S.center(it);
    return x>19.35 && x<22.75 && y>26 && y<31;
  };
  if(original(items.filter(inGroup))!==1960911802)return items;
  const next=items.filter(it=>!inGroup(it));
  const plan=[[20.515,26.575],[22.611,27.612],[20.683,31.635],[20.429,31.631]];
  next.push({kind:"table",style:"whiteTaper",desk:"whiteTaper",z0:0,z1:.716,coords:plan.map(S.coord)});
  for(const [j,stations] of [
    [3,[1.533,2.419,3.251,4.072]],
    [1,[.676,1.558,2.393,3.259]],
    [0,[.828,1.543]],
  ]){
    const [x,y]=plan[j],[a,b]=plan[(j+1)%4];
    const t=Math.atan2(b-y,a-x),cs=Math.cos(t),sn=Math.sin(t);
    for(const u of stations)seat(next,x+u*cs+.006*sn,y+u*sn-.006*cs,t,"cream","whiteTaper",.255);
  }
  return next;
}

// Most Ls have two pairs of reading positions. In the 2021 guide,
// p.6: the open side of every return was registered against the 17
// round piers. Short sides are left/right handed independently. The
// direction and pull-back are set from the two passes in IMG_1077
// (195–202, 244–259, 359–379 s) where the backs are actually visible.
// Loose placements behind other desks retain estimated spacing.
//
// x,y mark the centre of the corner cell. Axes u and v point down the
// long and short legs. Normally both rows face into the outside corner.
const U=[1,0],D=[0,1],L=[-1,0],B=[0,-1];
const turns=[
  [8.209,17.925,U,D,[.175,.052,.077,.112]],  // first desk by the display
  // Both passes put the first foot near (12.06,18.23). The closer
  // of the two backs is pulled out much further (588.17–589.47).
  [11.638,20.148,B,L,[.224,-.106,.073,.127]],
  [7.13,20.699,D,L,[.077,.018,.101,.072]],
  [10.562,22.599,L,B,[.079,.088,.024,.045]],
  [10.966,25.406,D,L,[.098,.158,.082,.167]],
  [14.474,21.728,L,D,[.118,.024,.049,.064]],
  // Two Ls touch under the fanlight. Four backs in one line, 372.27 s.
  [14.474,24.872,B,U,[.187,.073,.077,.136],true],
  [17.825,24.857,D,L,[.039,.027,.088,.149],false,true],
  [13.501,29.037,B,U,[.041,.123,.061,.048]],
  // Chair partly behind the jacket at 254.17, rear leg against
  // the aisle edge. Its neighbour sits further out (253.67).
  [18.202,28.821,L,B,[.154,.055,-.136,.061]],
  [18.371,31.784,D,L,[.038,.128,.069,.079]],
  [23.615,30.796,B,L,[.222,.071,.041,.056,.054]],
  [23.62,34.928,L,D,[.173,.117,.154,.082]],
];
const singles=[
  [7.102,23.055,pi/2,.111],[9.059,20.726,0,.129],
  [12.535,23.793,pi,-.027],[13.596,19.921,pi/2,.041],
  // IMG_1077 247.57–248.00 from the south, 370.13 from the
  // east. The black face is on the far edge looking south.
  [16.423,26.461,pi,-.018],[15.823,29.017,0,.104],
  [15.577,31.177,-pi/2,.132],
];

// The high-backed DVD chairs belong to another bank. For the maple
// chairs in the atrium, keep the actual time of a visible seat, frame
// or back with each pick. Zero retains an inferred slot in the row.
const views=[
  [196.1,379.12,195.87,590.55], [588.17,376.03,244.97,373.27],
  [372.7,0,0,0], [0,0,245.23,244.63], [370.13,370.7,245.7,244.63],
  [245.23,245.23,372.43,373.0], [372.27,372.27,247.57,247.8],
  [369.97,370.13,248,248.7], [370.13,0,370.13,370.13], [0,0,254.47,253.67],
  [255.39,255.75,254.72,254.85],
  [362.23,363.6,361.51,361.21,363.8],
  [0,258.04,359.83,357.83],
];
const singleViews=[0,0,371.8,375.43,247.8,0,0];

function blackSeat(out,x,y,angle,desk,gap,slot,sighting) {
  const it=S.place("chair","readingShell",x,y,.4,.469,.816,angle);
  out.push({...it,desk,slot,sighting,color:"#d9b963",shell:"black",
    pullOut:Math.max(.021,.273-gap)});
}

// Centres on the long axis in units of the 786 mm corner cell.
// The signed gap in turns[] is measured to the centre of the shell.
const longSide={
  1:[.894,1.979,6], 4:[.762,1.711,-2], 7:[.823,1.649,2], 11:[1.062,1.918,0],
};

function island(out,[x,y,u,v,gaps,inside=false,side=false],id) {
  const span=.786;
  const p=(a,b)=>[x+(a*u[0]+b*v[0])*span,y+(a*u[1]+b*v[1])*span];
  // At 362.23 and 363.60 s the wall side has one occupied place,
  // then TWO backs before the leg at y=28.2. The guide's shorter L
  // would end between those two chairs. The joint is not resolved.
  const run=id===11?3.823:3;
  const loop=[[-.5,-.5],[run-.5,-.5],[run-.5,.5],[.5,.5],[.5,1.5],[-.5,1.5]];
  const desk="elbow-"+id;
  out.push({kind:"table",style:"readingElbow",desk,z0:0,z1:.713,run,
    coords:loop.map(([a,b])=>S.coord(p(a,b))),inside,side});
  const chair=(j,i,turn=0)=>{
    const long=j<2||j===4,axis=long?v:u,sign=long&&inside?-1:1;
    const gap=gaps[j],offset=-sign*(.5+gap/span);
    const pos=long?p(i,offset):p(offset,i);
    const angle=Math.atan2(axis[1]*sign,axis[0]*sign)-pi/2+turn*pi/180;
    blackSeat(out,...pos,angle,desk,gap,j,views[id][j]);
  };
  // Across from the taper the two backs subtend 0.65 m at the rear
  // feet (369.53–370.47 s). They do not span the full length of the L.
  const [start,end,turn]=longSide[id] || [1.036,1.973,0];
  chair(0,start,turn);
  chair(1,end,side?-2:0);
  chair(2,id===5?.067:.026);
  chair(3,id===5?.851:.954);
  if(id===11)chair(4,2.825,-3);
}

// IMG_1077 359.30–361.51. In the old guide a square table occupies
// this bay. Two independent views put the front corners about 1.6 m
// apart. The black face beside the bag belongs to the nearer table,
// next to the pale back of a different seat at the long L.
function northPair(out) {
  const desk="atriumPair",x=23.181,y=32.565;
  out.push({...S.place("table","readingPair",x,y,1.591,.921,.713),desk});
  const places=[
    [-.383,-1,.069,0,0],[.363,-1,.024,2,361.21],
    [-.392,1,.156,-6,359.84],[.328,1,.223,2,360.58],
  ];
  for(const [slot,[u,s,gap,yaw,t]] of places.entries())
    blackSeat(out,x+u,y+s*(.4605+gap),s===1?pi+yaw*pi/180:yaw*pi/180,desk,gap,slot,t);
}

function woodTables(items,original) {
  const inGroup=it=>{
    if(it.kind!=="chair" && it.kind!=="table")return false;
    if(it.kind==="chair" ? it.style!=="readingShell" || it.desk : it.style)return false;
    const [x,y]=S.center(it);
    return x>5.8 && x<26 && y>16.62 && y<36.6 && (x<20 || y>26) && (x>10 || y<26.8);
  };
  if(original(items.filter(inGroup))!==1889792845)return items;
  const next=items.filter(it=>!inGroup(it));
  turns.forEach((t,i)=>island(next,t,i));
  singles.forEach(([x,y,a,gap],i)=>{
    const desk="square-"+i;
    next.push({...S.place("table","readingSquare",x,y,.785,.785,.713,a),desk});
    blackSeat(next,x+Math.sin(a)*(.393+gap),y-Math.cos(a)*(.393+gap),a,
      desk,gap,0,singleViews[i]);
  });
  northPair(next);
  return next;
}

function surface(rooms,original) {
  const floor=rooms[1];
  if(floor?.finish!=="studdedRubber" || original([floor])!==146820114)return rooms;
  // The grey line does not run into the wall at the north end of the
  // reading desks. It crosses two round piers at 249.7 and 365.77 s.
  const join=[[15.782,19.685],[16.489,20.434],[17.568,21.411],[18.74,22.357],
    [20.126,23.358],[21.44,24.147],[23.232,25.124],[26.348,26.591]];
  const coords=[...floor.coords.slice(0,20),...join.map(S.coord),...floor.coords.slice(31)];
  return rooms.map(r=>r===floor?{...r,coords}:r);
}

function discs(items,original) {
  const nearby=it=>{
    // The media bay supplies its own two grilles before this pass.
    // Only original editor discs belong in the signature below.
    if(it.kind!=="hatch"||it.style!=="floorDiffuser"||it.mediaVent)return false;
    const [x,y]=S.center(it);
    return x>12 && y>21.5 && y<33;
  };
  if(original(items.filter(nearby))!==3908197597)return items;
  const next=items.filter(it=>!nearby(it));
  for(const [x,y] of [[17.351,22.256],[19.758,24.298],[22.673,26.152],[24.863,27.408],
    // Wall aisle, seen in reverse at 359.83, 362.77 and 363.60 s.
    [24.843,29.268],[24.789,33.069],
    [14.51,21.715],[16.612,24.091],[18.979,26.126],[20.396,31.179],
    [19.615,32.905],[22.019,35.068]]) {
    const it=S.place("hatch","floorDiffuser",x,y,.204,.204,0,0,-.01);
    next.push({...it,color:"#85847f",slotted:true,atriumVent:true});
  }
  next.push(S.place("hatch","powerHatch",21.11,24.993,.578,.578,.008,0,-.01));
  return next;
}

export function openReading(items,rooms,original) {
  const next=tapered(discs(items,original),original);
  return {items:woodTables(next,original),rooms:surface(rooms,original)};
}
