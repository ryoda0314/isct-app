// IMG_1462, 54.3–62.8 s from the east and 133.6–143.2 s from the west.
// Numbers are relative to the Taki structural grid, in metres. The six
// lines below run from the lectern to the corridor. Read each one from
// the open partition to the south glazing. A block contains TWO separate
// flip-top tables, except at the northeast corner (also IMG_1063, 16.76 s).
import { centerOf, place } from "./campus3dTakiLayout.js";

const halfTurn=Math.PI, west=halfTurn/2;
const fabric={G:0x758545,N:0x29365e,S:0x86858e};
// Uppercase if the cushion is readable, lowercase if its colour is a
// guess. "unseen" includes ambiguous partial backs and occluded places.
// The camera does not see every back directly, even after registration.
const rows=[
  {a:[16.724,16.729,16.719,16.707,16.724,16.736],
   b:[12.131,10.246,8.339,6.145,4.251,2.385],pads:"GSNS-sNGsnns",unseen:[]},
  {a:[17.852,17.814,17.836,17.849,17.872,17.864],
   b:[12.113,10.200,8.338,6.156,4.294,2.394],pads:"NNGgNsGgsnsn",unseen:[7]},
  {a:[18.953,18.938,18.954,18.959,18.971,18.982],
   b:[12.112,10.187,8.319,6.161,4.259,2.375],pads:"SgnsngGsNnns",unseen:[3,10,11]},
  {a:[20.056,20.026,20.055,20.057,20.071,20.068],
   b:[12.083,10.156,8.315,6.129,4.256,2.377],pads:"nsNgsnnsnsgn",unseen:[0,8,10,11]},
  {a:[21.221,21.155,21.182,21.191,21.192,21.217],
   b:[12.097,10.146,8.298,6.118,4.232,2.355],pads:"GGgsnNssngsn",unseen:[3,10,11]},
  {a:[22.478,22.397,22.387,22.398,22.416,22.432],
   b:[12.108,10.204,8.314,6.115,4.269,2.316],pads:"-NSNNGnsnsnN",unseen:[7]}
];
// A few wheeled chairs are pulled out or turned. The grey one in the
// third block is missing its neighbour (141.19, 141.51 and 141.91 s).
// Aisle green at 57.1 s is a pulled-out seat, counted only once.
// Each triple gives desk-to-seat displacement, lateral shift, turn.
const moved=[
  [[.231,.016,-.006],[.244,.031,-.101],[.165,-.018,.055],[.389,-.041,-.16],null,
    [.243,-.028,-.054],[.212,.013,.026],[.204,-.016,-.035]],
  [[.241,.027,.078],[.252,-.009,.021],[.304,.038,-.072],[.235,-.006,.071],
    [.235,.008,.287],[.233,-.034,-.022],[.292,.024,-.064]],
  [[.207,.024,-.092],[.223,-.029,.039],[.263,.042,-.061]],
  [[.401,-.007,.149],[.223,-.013,-.003],[.309,.016,.106]],
  [[.187,.022,-.02],[.706,.136,-.257],[.206,.024,.027]],
  [null,[.181,.009,-.024],[.273,.027,.035],[.208,.026,.042],
    [.224,-.017,-.066],[.247,.008,.03],null,null,null,null,null,[.501,-.086,-.099]]
];
const chairDepth=.261;

function desks(){
  const out=[];
  rows.forEach(({a,b,pads,unseen},i)=>{
    for(let j=0;j<12;j++){
      if(i===5 && !j)continue;
      const k=j>>1;
      const id=i+"-"+j;
      const x=a[k]+((j&1) ? .009 : 0),y=b[k]-(j%2+.5)*.702;
      out.push({...place("table","flipDesk",x,y,.698,.45,.701,west),
        position:id,estimate:i===3 && k===0});
      if(pads[j]==="-")continue;
      const tone=pads[j].toUpperCase();
      const [pull,shift,angle]=moved[i]?.[j] ||
        [.217+.011*((i*7+j*5)%6),.009*((i+j*3)%7-3),.018*((i*3+j)%7-3)];
      // Only the part behind the table protrudes into the walkway.
      // The cushion continues forward under the top. The standing
      // footprint terminates there, leaving a separate chair pick.
      const depth=Math.min(.491,pull+chairDepth-.232-Math.abs(Math.sin(angle))*.27);
      const inset=chairDepth-depth*.5;
      const cx=x+pull+inset*Math.cos(angle),cy=y+shift+inset*Math.sin(angle);
      out.push({...place("chair","seminarSeat",cx,cy,.493,depth,.787,west+angle),
        inset,cloth:fabric[tone],position:id,estimate:unseen.includes(j),colourEstimate:tone!==pads[j],
        pullOut:Math.max(.015,.464-pull-inset)});
    }
  });
  // IMG_1462 56.97 and 140.15. One unstacked grey chair against
  // the wall, then nested seats with raised cushions. Both are stored.
  out.push({...place("box","nestedSeats",25.042,6.113,.575,.555,.787,halfTurn+.063),stack:1,cloth:fabric.S},
    {...place("box","nestedSeats",25.063,3.708,.563,1.214,.787,halfTurn),stack:5,estimate:true});
  return out;
}

// Only replace the original five-by-six set. If a user has moved or
// removed one of its pieces, keep their edited group intact.
function originalRows(items){
  const found=new Map();
  for(const it of items){
    if(it.style!=="seminar" || it.coords?.length!==4)continue;
    const [x,y]=centerOf(it);
    const seat=it.kind==="chair";
    if(!seat && it.kind!=="table")continue;
    const i=Math.round((x-16.446-(seat ? .483 : 0))/1.7);
    const k=Math.round((y-1.896)/1.8);
    if(i<0 || k<0 || i>4 || k>5)continue;
    const dy=seat?(y<1.896+k*1.8?-.375:.375):0;
    if(Math.hypot(x-16.446-i*1.7-(seat ? .483 : 0),y-1.896-k*1.8-dy)>.033)continue;
    const key=[i,k,dy].join("/");
    if(found.has(key) || it.z0 || it.z1!==(seat ? .82 : .72))return null;
    found.set(key,it);
  }
  return found.size===90 ? new Set(found.values()) : null;
}

// There are two narrow boards next to the pier on the evening walk,
// three earlier in IMG_1063. Use the former consistently for the room.
// The larger boards are reversible on a different, straight-foot frame.
const board=(style,x,y,width,depth,height,yaw)=>({
  ...place("wboard",style,x,y,width,depth,height,yaw),width
});
function teachingEquipment(items){
  const survey=[[21.99,12.73],[21.35,13.02],[19.52,13.39],[14.44,6.4]];
  const found=new Set();
  for(const [u,v] of survey){
    const matches=items.filter(i=>{
      if(i.kind!=="wboard" || i.style || i.z1!==1.95)return false;
      const [x,y]=centerOf(i);
      return Math.hypot(x-u,y-v)<.023;
    });
    if(matches.length!==1)return items;
    found.add(matches[0]);
  }
  return [
    ...items.filter(i=>!found.has(i)),
    place("white","lectureConsole",15.174,7.979,1.132,.681,1.039,west),
    place("white","lectureConsole",15.174,1.087,1.132,.681,1.039,west),
    board("turnBoard",15.679,2.759,1.734,.563,1.752,west+.023),
    board("turnBoard",25.084,2.197,1.774,.563,1.752,-west-.023),
    board("turnBoard",25.12,11.259,1.887,.563,1.762,-west+.015),
    board("panelPier",21.281,13.562,.824,.476,1.504,halfTurn+.008),
    {...board("panelPier",19.686,13.549,.806,.476,1.501,halfTurn-.021),notice:true},
    place("white","sunflowerPier",20.224,13.594,.232,.508,2.73,halfTurn)
  ];
}

// Keep an edited beam or device together with the rest of its group.
// The light model in the scene export uses the same visible emitters.
function ceilingGroup(items){
  const old=new Set();
  function find(x,y,kind,z0,z1){
    const hit=items.filter(i=>{
      if(i.kind!==kind || i.style || i.z0!==z0 || i.z1!==z1 || i.coords?.length!==4)return false;
      const [a,b]=centerOf(i);
      return Math.hypot(x-a,y-b)<.026;
    });
    if(hit.length===1)old.add(hit[0]);
  }
  for(let j=0;j<7;j++){
    const y=.742+2.035*j;
    find(19.795,y,"white",2.87,3.2);
    for(const x of [15.445,24.145])find(x,y,"dlight",2.84,2.87);
  }
  for(const b of [3.994,9.496]){
    find(19.89,b,"steel",2.71,3.2);
    find(19.89,b,"box",2.56,2.72);
    find(19.735,b-.098,"box",2.59,2.68);
  }
  return old.size===27?old:null;
}

// The low transom is above two floor-to-ceiling glazed openings. The two
// spaces between them in the plan are the same pier, not an extra desk bay.
function workshopWalls(walls){
  const [first,left,right]=walls[0]?.wins || [];
  if(!left || !right || walls[0].kind!=="ext" ||
    left.join()!=="14.2,20,0.3,2.9" || right.join()!=="20.6,25.8,0.3,2.9")return null;
  return [{...walls[0],wins:[first,[14.171,20.214,.027,2.533],[20.99,25.16,.027,2.533]]},...walls.slice(1)];
}

export function workshopPlan(f){
  if(!f.wellStair || f.id!=="taki-int-b2" || f.workshop)return f;
  const old=originalRows(f.items);
  if(!old)return f;
  // Rectifying the 1462 floor at 80.4–97.3, 117.2–135.8 and 155–163 s
  // gives ~2.22 m across twelve boards. Keep the grille in the board,
  // including on the opposite side of the entrance to the workshop.
  const grid=f.grid?.[0]===82.56 && f.grid[1]===.18 ? [83.371,.1855] : f.grid;
  const items=teachingEquipment(f.items.filter(it=>!old.has(it)));
  const ceiling=ceilingGroup(items),walls=workshopWalls(f.walls || []);
  const kept=ceiling ? items.filter(i=>!ceiling.has(i)) : items;
  return {...f,grid,workshop:true,workshopCeiling:!!ceiling,workshopGlazing:!!walls,
    walls:walls || f.walls,items:[...kept,...desks()]};
}
