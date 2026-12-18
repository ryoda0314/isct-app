// Secondary change in level between the outdoor tables and the east
// switchback. IMG_1488 35.167–46.500, IMG_1375 115.033–120.967.
// One straight flight each side of a scored ramp. Each landing starts
// exactly where its height and the height on the slope coincide.
import { centre, coord, place, plan, rect } from "./campus3dTsubameGrid.js";
import { paint, RISER, STEEL } from "./campus3dTsubameFinish.js";
import { UPPER as z, driveLip } from "./campus3dTsubameDatum.js";
import { balcony } from "./campus3dTsubameBalcony.js";
import { bridgeEdge, bridgeWarnings } from "./campus3dTsubameSwitchback.js";
import { textCells } from "./campus3dSignText.js";

const rise=.35, h=rise/3;
const L=47.497,R=48.762, w=.283;
const A=L-w*2,B=L-w,C=R+w,D=R+w*2;
const first=1.587,last=7.252,d=(last-first)/3;
const a=first+d,b=first+2*d;
// IMG_1488 48.767: three mitred corners, with a short strip of
// level paving between the bottom of this flight and the next.
const north=16.552,end=driveLip.face,step=end-w,south=step-w;
export const returnT=end;
// IMG_1488 40.567, 42.733, 44.767, 48.767. The last mitre is
// separated from the cast wall by a clear strip just over 2 m wide.
export const corner=52.824;
const railX=52.772,wallX=52.672,wallY=-1.998,wallEnd=driveLip.wall;
const wallHeight=driveLip.head-z-rise;
const panel=(wallEnd-wallX)/4;
const path=points=>points.map(([x,y])=>coord(x,y));
const box=(u,v,l,r)=>rect((u+v)/2,(l+r)/2,v-u,r-l);
const close=(x,y)=>Math.abs(x-y)<.026;

export function boardwalk(q){
  const tread=(level,ring)=>{
    const height=z+h*level;
    // Facing, fasteners and dark joint under the trim are carried
    // by boardwalkDetails, with the same perimeter as the walk solid.
    return {...q,height,members:[],coords:path(ring)};
  };
  const incline=(l,r,offset=0)=>({...q,coords:box(l,r,first,last),height:z+rise+offset,
    cuts:[{slope:path([[L,first],[L,last]]),low:z+offset}]});
  switch(q.id){
    case "w5r-deck-lookout":
      return {...q,coords:q.coords.map(p=>{
        const [x,t]=plan(p);
        return close(x,48.57)?coord(A,t>14?north:11.352):p;
      })};
    case "w5r-step-e-lower-n":return tread(1,[[A,last],[B,last],[B,north],[A,north]]);
    case "w5r-step-e-upper-n":return tread(2,[[B,last],[L,last],[L,north],[B,north]]);
    case "w5r-step-e-lower-s":return tread(1,[[A,a],[L,a],[L,b],[B,b],[B,last],[A,last]]);
    case "w5r-step-e":return tread(2,[[B,b],[L,b],[L,last],[B,last]]);
    case "w5r-deck-incline":return incline(L,R);
    case "w5r-deck-ramp-trim-1":return incline(L,L+.071,.005);
    case "w5r-deck-ramp-trim-2":return incline(R-.071,R,.005);
    case "w5r-deck-landing":return tread(3,[[L,last],[R,last],[R,b],[D,b],[D,north],[L,north]]);
    case "w5r-step-e-lower-s-2":return tread(1,[[R,south],[corner,south],[corner,step],[C,step],[C,a],[R,a]]);
    case "w5r-step-e-2":return tread(2,[[C,step],[corner,step],[corner,end],[D,end],[D,b],[R,b],[R,a],[C,a]]);
    case "w5r-deck":
      return {...q,panels:q.panels?.filter(p=>p.kind!=="clear" || !close(plan(p.coords[0])[0],62.53)),
        coords:path([[D,end],[bridgeEdge,end],[bridgeEdge,.49],[60.52,.49],
        [60.52,north],[D,north]])};
    case "w5r-para-s":
      return {...q,coords:box(wallX,wallEnd,end,wallY+.103)};
    default:return q;
  }
}

export function midDeck(coords){
  return coords.flatMap(p=>{
    const [s,t]=plan(p);
    if(close(s,52.232))return [coord(corner,t< -4?balcony.front:end)];
    if(!close(s,48.57))return [p];
    return t>0?path([[A,11.352],[A,a],[L,a],[L,first],[R,first]]):[coord(R,south)];
  });
}

export function boardwalkRail(w){
  const [s,t]=centre(w);
  // 1375 107.30 and 109.533 show open pickets both on the
  // bridge landing and all the way up to the emergency ladder box.
  if(w.kind==="conc" && close(t,-1.29) && s>55 && s<61){
    if(s>57)return [];
    return Array.from({length:4},(_,i)=>({...w,h:wallHeight,t:.204,diningForm:true,
      coords:path([[wallX+i*panel,wallY],[wallX+(i+1)*panel,wallY]])}));
  }
  if(w.kind!=="bars")return null;
  if(w.coords.length===3 && close(plan(w.coords[1])[0],52.175)){
    return [{...w,z0:-.45,h:balcony.top-z+.45,coords:[coord(plan(w.coords[0])[0],balcony.outer),coord(railX,balcony.outer),coord(railX,-3.773)]}];
  }
  if(close(s,52.175)){
    if(t> -2.7)return [];
    return [{...w,z0:-.45,z02:rise,h:1.062,h2:1.062,
      coords:path([[railX,-3.773],[railX,end]])}];
  }
  if(close(t,-1.338) && s>52 && s<55)return [{...w,h:1.177,
    coords:path([[wallEnd,wallY],[bridgeEdge-.052,wallY],[bridgeEdge-.052,.481]])}];
  if(close(s,58.714) && w.coords.length===3)
    return [{...w,coords:[...w.coords,coord(bridgeEdge-1.95,.525)]}];
  if(t<14)return null;
  const [x]=plan(w.coords.at(-1));
  const line=(l,r,z0)=>({...w,coords:path([[l,16.505],[r,16.505]]),z0});
  if(close(x,48.569))return [{...w,coords:[...w.coords.slice(0,-1),coord(A,16.505)]}];
  if(close(x,49.082))return [line(A,B,h)];
  if(close(x,49.594))return [line(B,L,h*2),line(L,49.59,rise)];
  return null;
}

// The lamp nearest the return is on the same line as the next one,
// not against the parapet. Keep the existing steel cap and luminous band.
const beacons=[[47.768,12.293],[47.778,8.752],[49.026,5.742],[49.645,1.664],[49.631,-1.879]];
export function boardwalkPost(it){
  if(!(it.kind==="grey" && it.z0===.35 || it.kind==="glow" && it.z0===.73 ||
       it.kind==="steel" && it.z0===.78))return it;
  const [x,t]=centre(it);
  if(x<47 || x>50 || t<-1.15 || t>16.03)return it;
  const index=x<48?1:t>13?0:t>7?2:t>1?3:4;
  const [s,y]=beacons[index],dim=it.kind==="grey"?.118:.124;
  const [z0,z1]=it.kind==="grey"?[.35,.67]:it.kind==="glow"?[.67,.713]:[.713,.729];
  return place(it.kind,s,y,dim,dim,z0,z1,{color:it.color,dining:"beacon"});
}

const enamel=paint(0xc4c1bb,RISER), reveal=paint(0x494645,RISER);
const nosing=paint(0x837e79,RISER), screw=paint(0x6f6c69,STEEL);
// The caps are a separate material. A fine reveal follows the mitre.
// Individual screws are visible at IMG_1488 48.767 and 54.533.
export function boardwalkDetails(F) {
  parapet(F);
  bridgeWarnings(F);
  function front(x,y,yaw,width,top,riser=h){
    const G=F.at(x,y,top,yaw),{plane,face}=G;
    const n=Math.max(1,Math.round(width/1.227));
    plane(0,width,-.004,-riser,-.016,reveal);
    G.box(-.005,width+.005,-.009,.005,-.015,.0018,nosing);
    for(let i=0;i<n;i++){
      const l=width*i/n,r=width*(i+1)/n;
      plane(l+.001,r-.001,-.005,-riser+.003,-.019,enamel);
      if(r-l<.62)continue;
      for(const u of [l+.028,r-.028])for(const v of [-riser+.024,-.039]){
        const point=(a,b)=>[u+a,-.006,v+b];
        face(point(-.004,-.003),point(.003,-.004),point(.004,.003),point(-.003,.004),[0,-1,0],screw);
      }
    }
  }
  for(const [x,y,z] of [[A,a,h],[B,b,h*2],[L,last,rise]]){
    front(x,north,-Math.PI/2,north-y,z);
    if(x<L)front(x,y,0,L-x,z);
  }
  for(const [x,y,t,z] of [[R,south,a,h],[C,step,a,h*2],[D,end,b,rise]]){
    front(x,t,-Math.PI/2,t-y,z);
    front(x,y,0,corner-x,z);
  }
  front(R,b,-Math.PI/2,b-a,h*2);
  front(R,last,-Math.PI/2,last-b,rise);
  front(R,a,0,C-R,2*h);
  front(R,b,0,D-R,rise);
  // Where the ramp rises above the lower tread the exposed cheek is
  // triangular. The metal edge cap runs up the slope, never horizontally.
  const edgeCoat=paint(0xaaa9a4,RISER);
  const at=(x,t,delta)=>[x,t,(t-first)*rise/(last-first)+delta];
  for(let i=0;i<3;i++){
    const l=first+d*i,r=l+d,u=L-.004;
    const p=at(u,l,.004),q=at(u,r,.004);
    F.face(p,q,[u,r,p[2]-.004],[u,l,p[2]-.004],[-1,0,0],enamel);
  }
  for(const x of [L,R-.071])for(let i=0;i<5;i++){
    const l=first+i*(last-first)/5,r=l+(last-first)/5-.003;
    F.face(at(x,l,.007),at(x+.071,l,.007),at(x+.071,r,.007),at(x,r,.007),[0,-.0616,.9981],edgeCoat);
  }
  for(let i=0;i<3;i++)front(43.30,-2.94-.30*i,0,corner-43.30,-.15*i,.15);
}

function parapet(F) {
  // Holes straddle the horizontal plywood seam, three per panel per
  // course. Rain streaks are evaluated in the same local frame as the wall.
  const cast=F.at(wallEnd,wallY,rise,Math.PI);
  const line=paint(0x726d65),hole=paint(0x58534e),rim=paint(0xb5b3ac);
  const w=4*panel;
  cast.plane(0,w,-.104,.596,.603,rim);
  cast.plane(0,w,-.105,.593,.596,line);
  cast.plane(0,w,-.104,0,.026,line);
  for(let i=0;i<4;i++){
    const a=panel*i;
    if(i>0)cast.plane(a-.004,a+.004,-.105,.004,wallHeight-.002,line);
    for(const x of [a+.251,a+panel/2,a+panel-.251])for(const z of [.468,1.188]){
      cast.tube([x,-.101,z],[x,-.105,z],.018,rim,rim,7);
      cast.tube([x,-.105,z],[x,-.106,z],.012,hole,hole,7);
    }
  }
  // The labelled box and hatch are common to the two directions
  // IMG_1375 109.533 and IMG_1488 42.733.
  const metal=paint(0xc9c8c2,STEEL),ink=paint(0x302e2b);
  const G=cast.at(.868,-.104,0,0);
  G.box(-.232,.232,-.146,0,0,.372,metal);
  G.box(-.243,.243,-.161,.002,.364,.384,metal);
  G.plane(-.198,.198,-.147,.203,.208,ink);
  const label=textCells("避難はしご",.06);
  if(label)for(const [x,y,u,v] of label.rects){
    const a=x-label.w/2;
    G.plane(a,a+u,-.148,.237+y,.237+y+v,ink);
  }
  F.box(60.409,60.633,-2.021,.417,.35,.363,metal);
  for(const x of [wallEnd+.011,60.246])F.box(x-.005,x+.005,-1.937,-.963,.35,.354,line);
  for(const y of [-1.937,-.963])F.box(wallEnd+.011,60.246,y-.005,y+.005,.35,.354,line);
}
