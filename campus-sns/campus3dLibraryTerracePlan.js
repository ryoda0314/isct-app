// IMG_1077 841.30, 841.97, 842.47: the moving leaf spans 1.01 m
// at the end of the mat. The fixed screen continues behind the stair.
// Both the outer shell and the interior use the same jamb stations.
import { northAisle as A } from "./campus3dLibraryGrid.js";

export const terraceGate={left:-10.937,width:1.016,head:2.232,off:.061};
const {left,width,head}=terraceGate;

// In tile 09LD4656 the outer top returns lie ~1.2 m above the
// adjacent terrace, and the hood ~2.84 m up. Transfer those offsets
// to the existing walkable landing, preserving the ramp end levels.
// The brick end is seen on the LEFT, not across the exit (844.97 s).
const wingWalls=[
  ["lib-nw-wall-w1",1840978264,3.5,1.817],
  ["lib-nw-wall-w2",280045485,3.5,1.817,3155377098,1.,1.154],
  ["lib-nw-wall-e1",1772303666,3.9,1.86,942696726,1.4,1.212],
  ["lib-2f-wall-n",2474519750,3.4,1.86],
];

export function terraceWalls(features,original){
  const deck=features.find(f=>f.id==="lib-2f-terrace" && f.type==="terrace" &&
    f.elev===38.7 && original([f])===2010513694);
  if(!deck || deck.roofCourt)return features;
  const stage=features.find(f=>f.id==="lib-nw-landing");
  if(!stage || stage.elev!==38.08 || original([stage])!==766947713)return features;
  const patch=new Map();
  for(const [id,key,h,height,slope,low,next] of wingWalls){
    const f=features.find(q=>q.id===id);
    if(!f || f.type!=="building" || f.height!==h || f.base!=null || original([f])!==key ||
       !f.groundRef || original([{coords:[f.groundRef]}])!==2446962841)return features;
    const wall={...f,height};
    if(slope){
      const cut=f.cuts?.[0];
      if(f.cuts?.length!==1 || cut.low!==low || original([{coords:cut.slope}])!==slope)return features;
      wall.cuts=[{...cut,low:next}];
    }else if(f.cuts?.length)return features;
    if(id==="lib-nw-wall-w1"){
      // The west parapet turns back to the corner of the reading wing.
      wall.coords=[...f.coords.slice(0,3),A.coord([-13.813,24.294]),A.coord([-12.142,24.294]),
        A.coord([-12.142,24.071]),A.coord([-13.816,24.071]),f.coords[3]];
    }
    if(id==="lib-2f-wall-n") {
      wall.name="附属図書館 2階テラスから北西の通路へ入る袖壁";
      wall.coords=[[-12.318,26.837],[-12.318,29.134],[-12.012,29.139],[-12.012,26.837]].map(A.coord);
    }
    patch.set(f,wall);
  }
  const fence=features.find(f=>f.id==="lib-north-fence" && f.kind==="fence" && f.height===1.1 &&
    original([f])===1182320526);
  if(fence)patch.set(fence,{...fence,coords:[[-8.569,28.773],[-8.569,25.37]].map(A.coord).concat(fence.coords)});
  const path=features.find(q=>q.id==="lib-nw-passage" && q.type==="slope" &&
    q.width===2 && original([q])===3652290557);
  patch.set(deck,{...deck,roofCourt:true,westernSlope:!!path});
  return features.map(f=>patch.get(f)||f);
}

export function upperOpening(f,original) {
  const old=f.windows?.find(q=>q.kind==="opening" && q.top===7.2 &&
    q.bottom===4.8 && original([q])===3824038391);
  if(!old)return f;
  const [a,b]=old.coords.map(A.plan);
  const line=x=>A.coord([x,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])]);
  const opening={...old,libraryPortal:true,top:old.bottom+head,coords:[line(left),line(left+width)]};
  const canopies=f.canopies?.map(q=>q.depth===1.4 && q.thickness===.15 && q.z===7.45 &&
    original([q])===3373438757 ? {...q,z:7.636,depth:1.447,thickness:.132,
      coords:[line(-11.427),line(-8.553)],terraceHood:true}:q);
  return {...f,canopies,windows:f.windows.map(w=>w===old?opening:w)};
}

export function bookTerrace(f,original) {
  const panel=f.walls.find(w=>w.wingFrame && w.auto && w.doors?.length===1 &&
    w.doors[0].join()==="1.04,2.74" && original([w])===3772837065);
  if(!panel || f.bookTerrace)return f;
  const a=left-A.plan(panel.coords[0])[0];
  const walls=f.walls.map(w=>w===panel?{...panel,doors:[[a,a+width]],doorHeight:head,
    motif:"libraryTerrace",retractRight:terraceGate.off}:w);
  const items=f.items.map(q=>q.kind==="mat" && q.style==="studs" && original([q])===420077200 ?
    {...q,coords:A.rect(-9.661,23.068,.281,1.136)} : q);
  items.push(A.place("mat","terraceLoop",-10.466,23.281,1.305,1.964,.009),
    A.place("white","terraceFrame",-10.973,23.521,.311,.352,1.534,.082,.009),
    A.place("white","terraceRack",-9.027,21.849,.846,.342,.493,.009),
    A.place("white","studyFan",-8.778,20.346,.284,.243,.358,Math.PI/2+.414));
  // The car is recessed. The .34 m call plate and the diamond leaf
  // sit on the same datum as on 1F. Only the front return is new.
  const piers=[3419865238,2042433538,1603354100,3595241222,4162370421,409620200,1765844080,3694962905];
  const concrete=new Set(walls.filter(q=>q.kind==="conc" && q.h===2.55).map(q=>original([q])));
  const liftFace=piers.every(id=>concrete.has(id)) &&
    items.some(it=>it.kind==="lift" && it.hall===.34 && original([it])===3586213734);
  if(liftFace) {
    for(const [a,b] of [[-8.907,-8.569],[-5.996,-5.648]])walls.push({
      kind:"conc",t:.161,h:2.55,coords:[[a,19.767],[b,19.767]].map(A.coord)});
  }
  return {...f,walls,items,bookTerrace:true,liftFace};
}
