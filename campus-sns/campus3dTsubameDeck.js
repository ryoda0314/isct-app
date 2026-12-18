import { centre, coord, pier, plan, place, rect } from "./campus3dTsubameGrid.js";
import { CLEAR, UPPER as deck, terraceLevels } from "./campus3dTsubameDatum.js";
import { south, header } from "./campus3dTsubameSash.js";
import { balcony, balconyGuard } from "./campus3dTsubameBalcony.js";
import { eastBridge } from "./campus3dTsubameSwitchback.js";
import { boardwalk, boardwalkRail, corner, returnT } from "./campus3dTsubameBoardwalk.js";
import { airlockAperture, airlockWall, modelPlan } from "./campus3dTsubameAirlock.js";

// East return. In IMG_1488 57.07 the three risers start against the fixed
// pane beside the low door. IMG_1078 149.03–153.86 crosses a level threshold.
export const LOW=-.45;
export { south };
export const eastEnd=43.30,stepEnd=-2.94;
// Three nosings are visible at t = -2.16, -2.46 and -2.76. The
// banquette recess continues a little way across the upper landing.
export const stepLip=-2.166, recess=-1.747;
export const benches=[[pier(10)+.45,40.92,7],[pier(8)+.45,pier(9)-.45,9],[pier(7)+.45,pier(8)-.45,9]];
const stairBase=stepEnd-.60, halfStep=stepEnd-.30;

const p=(x,t)=>coord(x,t);
const path=points=>points.map(([x,t])=>p(x,t));
const box=(l,r,b,t)=>rect((l+r)/2,(b+t)/2,r-l,t-b);
const between=(x,l,r)=>x>=l && x<=r;

function tread(q,l,r,b,t,rise) {
  const h=deck+rise;
  return {...q,coords:box(l,r,b,t),height:h,members:[]};
}

function landing(q) {
  switch(q.id){
    case "w5r-deck-dining-approach":
      return {...q,coords:box(eastEnd,45.981,balcony.front,stairBase),height:deck+LOW,cuts:[]};
    case "w5r-deck-south-seats":return {...q,coords:box(45.981,51.19,balcony.front,stairBase),height:deck+LOW};
    case "w5r-step-corner":return {...q,coords:box(51.19,corner,balcony.front,stairBase),height:deck+LOW};
    case "w5r-deck-middle-edge":return {...q,coords:box(48.57,corner,stepEnd,returnT)};
    case "w5r-step-entry-lower":return tread(q,eastEnd,corner,stairBase,halfStep,LOW*2/3);
    case "w5r-step-entry-upper":return tread(q,eastEnd,corner,halfStep,stepEnd,LOW/3);
    case "w5r-step-entry-top":return tread(q,eastEnd,48.57,stepEnd,returnT,0);
    default:return boardwalk(q);
  }
}

function envelope(f) {
  // Round the corner on the same facade module. The two diagonals of
  // each bay are tubular and sit inside the line of glass.
  const windows=f.windows.map(q=>{
    const [s,t]=centre(q);
    if(Math.abs(s-43.3)<.04 && Math.abs(t-1.55)<.04)return airlockAperture(q,deck);
    if(t>11.4 && between(s,-3,24) && q.kind==="opening")
      return {...q,coords:q.coords.map(v=>{const [u,t]=plan(v);return p(u+.46,t);}),
        bottom:deck+1.085,top:deck+2.966};
    if(Math.abs(t+9.05)<.055){
      if(s>34)return {...q,bottom:deck+LOW,top:deck+header,
        coords:path([[34.844,south],[eastEnd-.024,south]])};
      const [a]=plan(q.coords[0]),[b]=plan(q.coords.at(-1));
      return {...q,bottom:deck+.002,top:deck+header,
        coords:path([[a< -21?-21.977:a+.044,south],[b+.236,south]])};
    }
    if(Math.abs(s-40.8)<.04 && t< -1)return {...q,bottom:deck+LOW,top:deck+CLEAR-.04,
      coords:path([[eastEnd,south+.075],[eastEnd,-2.662]])};
    return q;
  });
  const coords=f.coords.flatMap(q=>{
    const [x,t]=plan(q);
    if(Math.abs(x-40.8)>.035){
      if(t< -9.015 && x< -22)return [p(-22.025,south),q];
      return [q];
    }
    return t> -1?[]:[p(eastEnd,south)];
  });
  return {...f,coords,windows,letters:f.letters?.filter(it=>it.text!=="W5" || centre(it)[0]<43)};
}

export function diningDeck(features) {
  if(!features.some(f=>f.id==="w5-2f-floor" && f.holes?.some(q=>Math.abs(centre(q)[0]-21.816)<.03)))return features;
  // Three provisional exterior lamp meshes occupied the same deck as
  // the five surveyed posts. Suppress them only with the 2F plan present.
  return terraceLevels(features).filter(q=>!/^w5-sign-y2-(?:[6-9]|10)$|^film-deck-light-[012]$|^w5r-para-sl-[se]$/.test(q.id))
    .flatMap(f=>{
      if(f.id==="w5-2f")return envelope(f);
      if(f.id==="w5-sign-2f-map")return modelPlan(f);
      if(f.id==="w5-canopy")return [
        {...f,coords:path([[-22,south-.008],[-23.5,-11.963],[43.30,-11.963],[43.30,south-.008]])},
        {...f,id:"w5-east-eaves",height:deck+3.255,coords:box(43.30,45.94,-11.963,2.09)},
      ];
      if(f.id==="w5-sign-lobby-logo")return {...f,coords:[p(30.846,1.197)],width:6.902,lit:false};
      if(f.id==="w5r-para-s")return boardwalk(f);
      if(/^w5r-(?:step-|deck)/.test(f.id))return {...landing(f),tsubamePlatform:true};
      return f.id.startsWith("w5r-")?eastBridge(f):f;
    });
}

export function canopyCut(f) {
  // One connected cut, avoiding a thin remaining slab under the doorway.
  const holes=f.holes.filter(h=>{
    const [s,t]=centre(h);
    return !(t< -4 && (Math.abs(s-21.816)<.03 || Math.abs(s-47.1)<.04));
  });
  // Cut through the edge of the high floor. Coincident longitude /
  // latitude edges can leave a sliver 450 mm above the low platform.
  const west=balcony.x-.025;
  const points=[[2.817,south+.014],[west,south+.014],[west,balcony.front-.13],
    [corner+.11,balcony.front-.13],[corner+.11,returnT],[eastEnd,returnT],[eastEnd,stepLip]];
  // Recess the banquette bases into the step. A full-width high slab
  // here would hide the seats and create false landing surfaces.
  for(const [l,r] of benches){
    points.push([r,stepLip],[r,recess],[l,recess],[l,stepLip]);
  }
  points.push([2.817,stepLip]);
  holes.push({coords:path(points),ceil:false});
  return holes;
}

export function diningCeiling(ceiling) {
  if(!ceiling?.holes)return ceiling;
  // The corner of the eaves at 143.17, 145.60 and 147.77 works out to
  // s=45.9. Continue the interior soffit right up to the window, leaving
  // the stair and lift openings in the centre of the plan intact.
  return {...ceiling,holes:ceiling.holes.map(q=>Math.abs(centre(q)[0]-50.4)<.05
    ? {...q,coords:box(eastEnd,60,-9.551,-.595)}
    :centre(q)[1]< -14?{...q,coords:box(-45,60,-20,south)}:q)};
}

export const soffitLamps=[-10.421,-7.828,-5.234,-2.639,-.045];

// Loose furniture on three different floors. Keep the two-seaters at
// the parapet, with a corridor between their backs and the four-seaters.
export function patioSeats(items) {
  const set=(s,t,z,yaw,positions=[.618,.624,.604,.629])=>{
    const h=z===0?.659:.696,w=z===0?.667:.712;
    items.push(place("table",s,t,w,w,z,z+h,{dining:"patioTable"},yaw));
    positions.forEach((radius,i)=>{
      if(!radius)return;
      const a=yaw+i*Math.PI/2;
      items.push(place("chair",s+radius*Math.sin(a),t-radius*Math.cos(a),
        .501,.502,z,z+.801,{dining:"patioChair",pullOut:.079},a));
    });
  };
  // IMG_1078 146.43 and 150.27, IMG_1488 46.50, 47.60, 51.77.
  // From the stairs (1078 214.300–218.300) the boards at the
  // west end are exposed. One front foot projects to (37.6,-11.37).
  // The back occupies the outer strip. Leave the window-side aisle
  // open. The middle pair of chairs is interpolated.
  for(const s of [38.556,40.592,42.616])set(s,-11.142,LOW,0,[0,.65,0,.65]);
  set(44.601,-5.524,LOW,.124,[.56,.556,.542,.56]);
  set(44.592,-8.045,LOW,-.033);
  // Centre (44.576,-11.16), top .702 m above deck from the four
  // oblique night views. The eastern pairs are pulled a little away
  // from the rail in 1488 (46.267–47.800).
  set(44.576,-11.163,LOW,.024,[0,.61,0,.64]);
  set(47.128,-5.443,LOW,-.613,[.536,.527,.501,.524]);
  set(47.33,-7.55,LOW,-.064);
  set(46.82,-10.583,LOW,.012,[0,.624,0,.64]);
  set(50.029,-5.403,LOW,.041);
  set(50.043,-7.93,LOW,-.055);
  set(48.912,-10.54,LOW,.014,[0,.642,0,.611]);
  // IMG_1488 35.8 to 40.57. The last table by the wall has a chair
  // drawn back from the group. Its position is not fixed.
  set(44.683,4.192,0,.066);
  set(44.626,6.633,0,-.038);
  set(44.552,8.76,0,-.652,[.545,.658,.647,.563]);
  for(const [x,y,a] of [[51.35,3.541,-.028],[51.265,5.958,.019],
    [51.77,8.436,-.056],[51.21,10.968,.011],[55.288,3.733,.056],
    [55.436,5.944,-.041],[55.373,8.392,.016],[55.313,10.904,-.024]])set(x,y,.35,a);
}

export function annexWalls(w) {
  const gate=airlockWall(w);
  if(gate)return gate;
  const rear=boardwalkRail(w);
  if(rear)return rear;
  const [s,t]=centre(w),[a]=plan(w.coords[0]);
  if(w.kind==="bars"){
    if(Math.abs(a-33.1)<.03 && t< -9)return [balconyGuard(w)];
    if(s>33 && t< -4)return [{...w,z0:LOW,h:balcony.top-deck-LOW,
      coords:w.coords.map(pt=>{const [x,t]=plan(pt);return t< -11?coord(x,balcony.outer):pt;})}];
    if(w.z0===-.36)return [{...w,z0:LOW}];
  }
  if(w.kind==="glass" && !w.pane && Math.abs(a-40.8)<.075 && t< -1) {
    // One lever and one broad kick plate at 146.433. The pane on the
    // other side has a blind chain and butts into the first riser (56.867).
    const line=[south,-8.13,-7.25,-6.35,-5.455,-4.491,-3.548,-2.634];
    const coords=line.map(v=>p(eastEnd,v));
    return [
      {...w,coords,z0:LOW,h:CLEAR-.03-LOW,doors:[[-5.455-south,-4.491-south,"right"]],diningSash:true,
        doorFinish:"glass",hardware:"tsubameDeck",doorHeight:2.48},
      {kind:"wall",t:.14,coords:path([[eastEnd,-2.634],[eastEnd,-1.405]]),h:CLEAR-.03},
    ];
  }
  if(w.kind==="glass" && w.pane && between(s,41.18,41.38) && between(t,-5.24,-3.29)){
    return [];
  }
  if(w.kind==="wall" && Math.abs(s-40.82)<.02 && w.z0===-.35)return [];
  return null;
}

export function lowBalcony(items){
  items.push(place("platform",(balcony.edge+eastEnd)/2,(south+balcony.front)/2,eastEnd-balcony.edge,south-balcony.front,
    -.70,LOW,{finish:"terraceBoards",color:"#d3c9bd",color2:"#cfc8bc"}));
}
