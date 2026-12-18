// The corridor seen during IMG_1462 37–47 s is separated from
// the garden by a white wall. It is a continuous wall on plan_ab_b2.
// Locate the polygon before changing its wall treatment. Its footprint
// stays common to the curtain wall, the gravel, the slab and B1 above.
import { toLngLat } from "./campusCoordinates.js";
import { plazaXY } from "./campus3dTakiSpace.js";
import { centerOf, footprint, place } from "./campus3dTakiLayout.js";

// IMG_1462 04.13 to 37.53. Front and back corners of the continuous
// seat. The long edge goes round both columns. The cut at each free
// end is parallel to the garden's east wall. Intersecting views of
// the end grain give a top about 0.40 m high, about 0.59 m deep.
const front=[[25.535,25.524],[19.729,23.688],[19.837,36.99],[25.52,40.545]];
const back=[[25.535,26.137],[20.317,24.488],[20.428,36.667],[25.52,39.831]];
const ll=([a,b])=>toLngLat(plazaXY(a,b));

// Joint fit to the cream tops and the separate circular black bases.
// Walk clockwise from the kitchen. The student desk end has three
// tables, not just the two visible from the hall at 29.2 s. At 30.33,
// 32.2 and 36.33 s we can follow all three bases from different angles.
const tops=[
  [[24.618,24.891],[22.791,24.273],[20.955,23.747]],
  [[19.472,25.038],[19.375,27.262],[19.537,29.364],
    [19.475,31.541],[19.391,33.747],[19.399,35.847]],
  [[20.511,37.834],[22.284,39.011],[24.072,40.002]]
];
// Ten independent wheeled dividers. The two at the mitres face
// diagonally. No frame separates the last two round tables.
const boards=[
  [23.736,24.454,106.5],[21.785,23.858,104.1],[19.498,23.336,50],
  [19.338,26.004,-1.4],[19.347,28.368,.7],[19.367,30.608,1.9],
  [19.375,32.767,-1.3],[19.386,34.879,1.2],[19.39,37.226,-34],
  [21.421,38.51,-55.3]
];

function seats(){
  const items=[];
  let position=0;
  tops.forEach((row,i)=>{
    const a=front[i],b=front[i+1];
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const u=Math.cos(angle),v=Math.sin(angle);
    const writingSeats=row.map(([x,y])=>{
      const dist=(x-a[0])*(-v)+(y-a[1])*u;
      const offset=dist+.262;
      // Image-derived centres are projected onto the seat. A person
      // faces the table, never a neighbouring post or divider.
      return {coords:footprint(x+offset*v,y-offset*u,1.124,.524,angle),table:ll([x,y])};
    });
    items.push({kind:"layered",style:"gardenBench",z0:0,z1:.4,
      coords:[back[i],back[i+1],b,a].map(ll),section:i,writingSeats,
      name:"ドライガーデン沿いの重ね板ベンチ"});
    for(const [x,y] of row){
      const coords=Array.from({length:20},(_,j)=>{
        const t=j*Math.PI/10;
        return ll([x+.227*Math.cos(t),y+.227*Math.sin(t)]);
      });
      items.push({kind:"table",style:"gardenTable",name:"丸い一人用テーブル",
        coords,z0:0,z1:.622,position:++position});
    }
  });
  boards.forEach(([x,y,deg],i)=>{
    items.push({...place("wboard","gardenScreen",x,y,.77,.59,1.812,deg*Math.PI/180),
      clear:true,name:"キャスター付きの透明ボード",position:i+1});
  });
  return items;
}

// Keep custom editor layouts intact. Require the original two short
// benches, five tables, five screens and the old overlapping counter.
const oldGroup=[
  [20.32,28.09],[20.31,33.51],[19.77,26.97],[19.77,29.05],[19.75,31.75],
  [19.76,33.28],[19.76,34.90],[19.57,28.02],[19.57,29.91],[19.55,32.49],
  [19.56,34.11],[19.56,35.69],[24,40.37],[18.68,38.85],[19.57,38.85]
];
function oldGarden(items){
  return oldGroup.every(([x,y],i)=>{
    const q=items[3+i];
    if(!q || q.z0 || q.style)return false;
    const [kind,height]=i<2?["layered",.4]:i<7?["table",.68]:
      i<12?["wboard",1.9]:i===12?["counter",1.05]:["dark",1.4];
    if(q.kind!==kind || q.z1!==height || q.coords.length!==(kind==="table"?12:4) ||
      (kind==="wboard" && !q.clear))return false;
    const [a,b]=centerOf(q);
    return Math.hypot(a-x,b-y)<.024;
  });
}

function perimeter(f){
  if(!oldGarden(f.items))return f;
  const items=f.items.slice();
  // IMG_1462 26.90, 28.57, 30.30 s. The counter is flush with the
  // office wall, clear of the bench. The pair of black machines
  // is west of this passage, not in front of the seat.
  items.splice(3,15,...seats(),
    {...place("counter","gardenerDesk",23.145,43.57,4.603,.702,1.136),
      name:"TPG学生窓口"},
    place("box","wellExit",25.18,44.216,.228,.071,2.84,-Math.PI*.5,2.663),
    // The round wheels and the two independent flag bases are
    // visible at 30.30 and 31.60, and by day in 0723 at 501.69.
    place("wboard","gardenerBoard",26.871,41.674,1.501,.489,1.836,-1.506),
    {...place("white","gardenerFlag",27.206,42.625,.373,.373,2.297,-1.187),art:"sapling"},
    {...place("white","gardenerFlag",27.246,40.692,.373,.373,2.208,-1.333),art:"foliage"},
    place("woodsign","gardenerRack",26.855,43.555,.85,.567,1.222,-.923),
    place("wood","gardenerScreen",27.19,45.221,1.875,.193,1.801,-Math.PI*.5),
    {...place("white","gardenerScreen",27.063,47.728,1.686,.50,1.786,-Math.PI*.5),cupboard:true},
    // IMG_1462, 109.40–111.87. Two tilted displays with a lower
    // caster cabinet in the interval, in front of the return grille.
    ...[0,1].map(j=>({...place("dark","hallMachine",16.524-j*.019,
      39.431+1.431*j,.537,.58,1.332,Math.PI*.5),position:j})),
    place("dark","hallCart",16.495,40.114,.537,.506,.804,Math.PI*.5));
  // The double leaf beside the Gardener counter is visible as the
  // camera turns at 108.03 and 114.00. The inner service return is
  // screened by a floor-to-ceiling air grille.
  const office=f.walls.find(w=>w.kind==="wall" && w.coords.length===4 &&
    !w.hardware && w.doors?.length===1 && w.doors[0].length===2 &&
    w.doors[0][0]===6.5 && w.doors[0][1]===7.7 &&
    w.coords.every((p,i)=>{
      const [a,b]=centerOf({coords:[p]});
      const [x,y]=[[16,48.64],[16,43.2],[20.8,43.2],[20.8,51.6]][i];
      return Math.hypot(a-x,b-y)<.025;
    }));
  if(!office)return {...f,items,gardenSeating:true};
  items.push(place("white","hallGrille",16.057,41.041,4.259,.214,3.231,Math.PI*.5));
  const walls=f.walls.map(w=>w!==office?w:{...w,hardware:"plazaService",doors:[[6.736,8.453,"left"]]});
  // The short cross wall and the isolated post are shown behind
  // the counter on plan_ab_b2. No seats have been inferred here.
  if(!walls.some(w=>w.coords?.some(p=>Math.abs(centerOf({coords:[p]})[1]-50.225)<.3))){
    walls.push({kind:"wall",hardware:"plazaService",doors:[[5.351,6.338,"right"]],
      coords:[[20.799,50.225],[27.59,50.225]].map(ll)});
    items.push(place("white","",23.642,48.661,.602,.607,3.263));
  }
  return {...f,items,walls,gardenSeating:true,gardenerDoors:true};
}

const expected=[[21.324,25.778],[25.876,27.301],[25.854,39.172],
  [25.513,39.20],[20.949,36.29],[21.324,25.778]];
function gardenOutline(wall){
  return wall.kind==="curtain" && wall.coords?.length===6 && !wall.doors && !wall.wins &&
    !wall.z0 && !wall.h && wall.coords.every((p,i)=>{
      const [x,y]=centerOf({coords:[p]});
      return Math.hypot(x-expected[i][0],y-expected[i][1])<.021;
    });
}

export function gardenPlan(f){
  if(!f.wellStair || f.id!=="taki-int-b2" || f.dryGarden)return f;
  const wall=f.walls.find(gardenOutline);
  if(!wall)return f;
  const walls=f.walls.map(w=>w===wall ? {...w,garden:true} : w);
  return perimeter({...f,walls,dryGarden:true});
}
