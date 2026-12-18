// Taki Plaza B2, loose furniture. A snapshot of IMG_1462. These are
// estimates on the structural grid. In IMG_0723 the tables are moved.
// A–Y are our observation IDs. M turned out to be the writing tablet
// on the chair near R. See the seat survey for views and uncertainties.
import { centerOf, footprint, place } from "./campus3dTakiLayout.js";

const deg=Math.PI/180;
const square=.985;
// Each table has a centre and a yaw in degrees. Chair tuples give
// side (0 = south, then counterclockwise), shift along that side,
// distance from table centre, turn from inward, colour and uncertainty.
// P cool grey, W off-white, S pale blue-green, R brick red. Lowercase
// denotes an obscured colour. B/C are two different rolling chairs.
const groups=[
  ["A",9.48,17.56,-14,
    [[0,-0.11,0.64,-2,"P"],[1,-0.04,0.58,-1,"R"],[2,-0.01,0.58,8,"P"],[3,-0.12,0.62,-7,"p",1]]],
  ["B",11.94,17.95,-10.9,
    [[0,0.07,0.69,-4,"P"],[1,0.23,0.55,6,"S"],[2,0.02,0.62,-15,"R"],[3,0.13,0.68,8,"P"]]],
  ["C",15.79,17.97,-35,
    [[0,-0.02,0.49,-2,"S"],[1,-0.02,0.58,-2,"R"],[2,0.01,0.55,0,"R"],[3,-0.08,0.55,0,"P"]]],
  ["D",8.80,19.39,1.9,
    [[0,0.05,0.45,-21,"S"],[1,0.05,0.66,4,"p",1],[2,0.19,0.75,18,"p",1],[3,0.08,0.72,2,"W"]]],
  ["E",13.48,19.61,-7.1,
    [[0,-0.06,0.81,0,"S"],[1,-0.12,0.68,-1,"S"],[2,0.02,0.66,1,"p",1],[3,-0.02,0.65,-3,"R"],[1,0.54,0.96,18,"B"]]],
  ["F",7.33,21.85,38.9,
    [[0,0.14,0.77,-3,"S"],[1,0.07,0.58,4,"P"],[2,0.06,0.73,1,"P"],[3,-0.1,0.67,2,"S"],[3,0.6,0.68,11,"P"]]],
  ["G",10.44,21.40,-18.2,
    [[0,-0.05,0.69,4,"S"],[2,-0.02,0.65,8,"S"],[3,-0.33,0.86,-11,"R"]]],
  ["H",16.53,21.71,42,
    [[0,0.01,0.56,-8,"R"],[1,0.05,0.57,6,"P"],[2,-0.01,0.55,-6,"P"],[3,0.11,0.68,14,"S"]]],
  ["I",6.72,25.45,-29.9,
    [[0,-0.07,0.75,3,"s"],[1,0.04,0.56,5,"S"],[2,-0.01,0.54,-10,"P"],[3,0.05,0.72,-16,"p"]]],
  ["J",8.66,25.83,28.3,
    [[0,0.12,0.53,-5,"W"],[1,-0.02,0.57,-9,"P"],[2,-0.02,0.49,-15,"S"],[3,-0.03,0.61,15,"P"]]],
  ["K",10.14,24.98,-7.6,
    [[0,0.12,0.62,19,"W"],[2,0.04,0.52,10,"R"],[3,0.01,0.52,12,"S"]]],
  ["L",12.55,25.47,19.7,
    [[0,-0.01,0.57,-6,"W"],[1,0.14,0.58,-2,"R"],[2,0,0.48,-1,"P"],[3,0,0.52,-12,"S"]]],
  ["N",7.66,28.29,38.4,
    [[0,0.07,0.47,1,"S"],[1,0.06,0.56,2,"P"],[2,-0.05,0.66,9,"S"],[3,-0.04,0.58,-3,"S"]]],
  ["O",10.19,27.78,-14.2,
    [[0,0,0.51,-1,"S"],[1,-0.05,0.52,-5,"S"],[2,0.06,0.56,7,"R"],[3,0.14,0.71,4,"P"]]],
  ["P",12.38,27.58,-50.7,
    [[0,-0.06,0.57,6,"S"],[1,0.06,0.55,-2,"P",1],[2,0.04,0.7,3,"R"],[3,0.06,0.55,6,"R"]]],
  ["Q",14.22,28.42,35.2,
    [[0,-0.05,0.57,-3,"W"],[1,0.23,0.72,0,"W"],[2,-0.11,0.6,-1,"P"],[3,-0.04,0.51,-5,"S"]]],
  ["R",16.45,27.19,7.5,
    [[0,-0.16,0.71,-3,"p",1],[1,0.06,0.72,1,"W"],[2,-0.06,0.63,5,"R"],[3,-0.02,0.63,5,"S"],[0,0.6,0.99,21,"C"],[3,-0.79,0.77,-3,"S"]]],
  ["S",10.31,30.49,-23.5,
    [[0,0,0.49,10,"W"],[1,0.02,0.54,-13,"R"],[2,0,0.63,3,"S"],[3,-0.25,0.56,-10,"P"]]],
  ["T",12.07,31.86,-20.5,
    [[0,0.07,0.47,7,"W"],[1,0.06,0.59,2,"P"],[2,-0.05,0.61,-4,"P"],[3,-0.08,0.53,-3,"P"]]],
  ["U",16.63,30.04,0.3,
    [[0,-0.13,0.75,-2,"P"],[1,-0.26,0.61,-5,"R"],[2,-0.13,0.47,-18,"W"],[3,0.07,0.58,3,"P"]]],
  ["V",8.70,15.58,6.8,
    [[0,-0.01,0.6,0,"S"],[1,-0.03,0.54,4,"W"],[2,-0.04,0.52,-13,"S"],[3,0.01,0.56,0,"P"]]],
  ["W",6.46,14.87,4.6,
    [[0,-0.09,0.62,7,"R"],[1,-0.03,0.64,2,"W"],[2,-0.17,0.72,6,"R"],[3,-0.01,0.53,-1,"s",1]]],
  ["X",12.75,21.23,-2.1,
    [[0,-0.31,1,-80,"R"],[1,0.09,0.53,-5,"P"],[2,0,0.58,-6,"P"],[3,-0.06,0.52,-3,"S"]]],
  ["Y",16.05,24.82,38.6,
    [[0,0,0.56,1,"P"],[1,0.09,0.59,-2,"R"],[2,-0.03,0.69,-1,"R"],[3,0.1,0.54,1,"S"]]]
];

function setting([id,a,b,rotation,seats]){
  const yaw=rotation*deg;
  const top={...place("table","hallSquare",a,b,square,square,.708,yaw),position:id};
  const chairs=seats.map(([side,shift,dist,turn,type,partial],i)=>{
    const axis=yaw+side*Math.PI/2,angle=axis+turn*deg;
    const x=a+Math.cos(axis)*shift+Math.sin(axis)*dist;
    const y=b+Math.sin(axis)*shift-Math.cos(axis)*dist;
    const position=id+"-"+(i+1),estimate=!!partial;
    if(type==="C" || type==="B")return {
      ...place("chair","hallCaster",x,y,.556,.586,.751,angle),
      position,estimate,tablet:type==="C",pullOut:.015
    };
    // Keep the entire visible back selectable. For walking the shoulder
    // radius (300 mm) is excessive at shin height. Offset the solid
    // inside the seat so the body still clears the rim by 180–220 mm.
    // IMG_1462 91.63 and 153.37 pass between I and the column, and B/E.
    const width=.461,back=.252,cos=Math.cos(turn*deg);
    const edge=square/2+.005+Math.abs(Math.sin(turn*deg))*width/2;
    const depth=Math.min(.479,back+(dist-edge)/cos);
    const inset=back-depth*.5;
    const cx=x+Math.sin(angle)*inset,cy=y-Math.cos(angle)*inset;
    return {...place("chair","hallChair",cx,cy,width,depth,.773,angle),
      position,estimate,inset,tone:type.toUpperCase(),colourEstimate:type!==type.toUpperCase(),
      legRing:footprint(x,y,.247,.284,angle),
      pullOut:Math.max(.012,(.695-dist)/cos-inset)};
  });
  return [top,...chairs];
}

// Replace the editor's original sixteen identical five-piece sets as a
// unit. A moved, removed, recoloured or resized item leaves the edited
// layout alone. Other tables, including the piano bench, are independent.
const original=[
  [3.2,16],[3.2,19],[3.2,22],[6,24.2],[10.2,16],[10.2,19],[10.2,22.4],[10.2,25.6],
  [16.8,16.2],[16.8,19.2],[16.8,22.5],[16.8,25.8],[10.2,28.8],[16.8,29],[16.6,33],[3.2,25.2]
];
const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
function matches(item,x,y,k){
  if(!item || item.style || item.z0 || item.coords?.length!==4)return false;
  if(item.kind!==(k?"chair":"table") || item.z1!==(k ? .82:.72))return false;
  const tone=[null,"#c9cacb","#ebebe8","#b8463a","#c9cacb"][k];
  if((item.color || null)!==tone || (k && item.color2!=="#9a9ea2"))return false;
  const s=k<3?-1:1;
  const dx=k ? .35*(k%2?-1:1):0,dy=k ? .72*s:0;
  const w=k ? .23*s:.7,d=k?-.23*s:.4;
  return item.coords.every((p,i)=>{
    const [u,v]=centerOf({coords:[p]});
    return Math.hypot(u-x-dx-w*corners[i][0],v-y-dy-d*corners[i][1])<.014;
  });
}
export function eventPlan(f){
  if(f.id!=="taki-int-b2" || !f.wellStair || f.hallSeats)return f;
  const start=f.items.findIndex(it=>matches(it,...original[0],0));
  if(start<0)return f;
  for(const [i,[x,y]] of original.entries()){
    for(let k=0;k<5;k++)if(!matches(f.items[start+5*i+k],x,y,k))return f;
  }
  const items=f.items.slice();
  items.splice(start,original.length*5,...groups.flatMap(setting));
  return {...f,hallSeats:true,items};
}
