// 南2号館東側。a は柵の旧北端から並木に沿って北向き、o は車道側 (m)。
// IMG_1138.MOV 15.752, 16.735, 19.540, 26.210–30.434 / IMG_1392.MOV 8.867, 11.823。
// 09LD4666 の地表リターンで高さと勾配を補完。見通せない区間は推定値を含む。
import { toLngLat, toXY } from "./campusCoordinates.js";
import { storeLL } from "./campus3dSouthStorePlan.js";

const s = Math.sin(7.7 * Math.PI / 180), c = Math.cos(7.7 * Math.PI / 180);
export const avenueXY = (a, o) => [80.01 + a*s + o*c, -184.37 + a*c - o*s];
const coord = (a, o) => toLngLat(avenueXY(a, o));
const along = ([x,y]) => (x - 80.01)*s + (y + 184.37)*c;
const at = (p,a,o) => {
  if (!p) return false;
  const [x,y] = toXY(p), [u,v] = avenueXY(a,o);
  return Math.hypot(x-u,y-v) < .035;
};
export const railStations = [
  // Short end bay, from the side and the reverse views at 26.210–30.434 s.
  -32.88, -32.10, -29.97, -27.86, -25.81, -23.94, -21.91, -19.93,
  -18.74, -16.72, -14.62, -12.79, -11.34, -9.28, -7.28, -5.28,
  // The last post reaches just past the eighth tread. The cap crosses
  // the foreground in IMG_1392.MOV at 12.467–13.200 s.
  -3.32, -1.40, .73, 2.50,
];
const upper = a => a < -30 ? 31.538 : 31.775 + a * .0079;
export const upperWalkHeight = xy => upper(along(xy));

// The return view in IMG_1138, 29.630–30.434, shows the road edge
// at o ≈ 3.1–3.2 m. There is little metal behind the root flare.
export function avenueBed([a,o], ground) {
  const mid = (1.408+3.078)/2, hx = mid-1.408, hy = .731, radius = .183;
  const left=.86-mid, right=3.16-mid, hl=a < -24 ? 1.225 : 1.30;
  const point = (x,y,z) => [
    avenueXY(a+y,mid+x), ground + upper(a+y)-upper(a) + .005*(o-mid-x) + z,
  ];
  const inside = (x,y,pad=0) => Math.hypot(
    Math.max(0,Math.abs(x)-hx+radius), Math.max(0,Math.abs(y)-hy+radius)
  ) <= radius-pad;
  return { mid,left,right,hl,hx,hy,radius,point,inside };
}

// Keep the original terrain paint around the lip. The brickwork over the
// retaining wall must have its own surface: a DEM texel spans both levels.
function ribbon(f, id, rows, height) {
  const vertices = rows.map(([a,l]) => [a,l]).concat(rows.map(([a,,r]) => [a,r]).reverse());
  return { ...f, id, sections:true, groundBlend:0,
    coords:vertices.map(([a,o]) => coord(a,o)), grade:vertices.map(([a,o]) => height(a,o)) };
}
const centers = { "s4av-ginkgo-11":[-27.15,2.57], "s4av-ginkgo-19":[-17.75,2.57],
  "s4av-ginkgo-18":[-6.55,2.61], "s4av-ginkgo-17":[-1.25,2.36] };
const opposite = { "s4av-ginkgo-27":[-20.12,8.51], "s4av-ginkgo-28":[-28.72,8.91],
  "s4av-ginkgo-29":[-38.71,8.51] };

// IMG_1138, 15.752, 16.735, 19.540 looking south, 29.133–30.434
// looking north. The rectangular grille in the original survey projects
// onto plain bricks. One round cover lies below it on the workshop side.
function rampCover(out) {
  const corners=[[-29.05,-.03],[-28.20,-.03],[-28.20,.24],[-29.05,.24]];
  const i=out.findIndex(f=>f.id==="ginkgo-drain-4" && f.roadInset==="grate" &&
    f.coords.length===4 && f.coords.every((p,k)=>at(p,...corners[k])));
  if(i<0)return;
  const a=-24.055,o=-2.052,r=.29;
  const [x,y]=avenueXY(a,o);
  if(out.some(f=>f.id==="avenue-ramp-cover" || (f.roadInset &&
    f.coords?.some(ll=>{
      const [u,v]=toXY(ll);
      return Math.hypot(u-x,v-y)<.48;
    }))))return;
  out[i]={id:"avenue-ramp-cover",type:"surface",kind:"slab",name:"工房前の斜路の丸ふた",
    coords:[coord(a-r,o-r),coord(a-r,o+r),coord(a+r,o+r),coord(a+r,o-r)],
    roadInset:"workshopCover",channelLift:-.012};
}

export function southWalk(features) {
  const terrace = features.find(f => f.id === "s2-walk");
  if (terrace?.elev !== 30.55 || !at(terrace.coords?.[5],-23.01,-.03) ||
      !at(terrace.coords[6],-.01,-.04)) return features;
  const walk = features.find(f => f.id === "s4av-shop-walk");
  if (walk?.paving !== "walkBond" || !at(walk.coords?.[4],2.61,-.05) ||
      !at(walk.coords[5],-34.08,-.05) || features.some(f=>f.id==="avenue-brick-lip")) return features;
  const out = features.map(f => {
    if (f.id === "s2-fence" && f.style === "tubular" && f.coords.length === 3 &&
        at(f.coords[0],-33.98,-.01) && at(f.coords[2],0,0) && f.height === 1.04)
      return { ...f, coords:railStations.map(a => coord(a,-.10)), height:1.18, avenueRail:true };
    if (f.id === "s2-steps-n" && !f.steps && f.width === 2.24 && f.coords.length === 2 &&
        at(f.coords[0],-.08,-1.18) && at(f.coords[1],2.38,-1.17))
      return { ...f, steps:[8], walkTreads:true, avenueSteps:true, apronWall:true };
    if (f.id === "s2-ramp" && f.width === 2.24 && f.coords.length === 2 &&
        at(f.coords[0],-22.89,-1.18) && at(f.coords[1],-34.48,-1.17) && !f.fixedHeights)
      return { ...f, coords:[coord(-23.32,-1.18),coord(-32.98,-1.18)],
        fixedHeights:[30.55,31.538], apronWall:true };
    const pit = centers[f.id];
    if (pit && f.kind === "ginkgo" && f.grate?.[0] === 2.35 && at(f.coords?.[0], ...pit))
      return { ...f, avenueGrate:pit };
    const row=opposite[f.id];
    if(row && f.kind==="ginkgo" && f.height>16 && at(f.coords?.[0],...row))
      return { ...f, oppositeGinkgo:true };
    return f;
  });
  out.push(ribbon(walk,"avenue-brick-lip",[
    [-33.4,-.053,2.70],[-32.54,-.053,4.03],[-30,-.053,4.04],
    [-16,-.053,4.08],[0,-.053,4.13],[2.60,-.053,4.14],
  ],(a,o) => upper(a) - .005*o));
  const ramp = out.find(f=>f.id==="s2-ramp" && f.apronWall);
  const lower = features.find(f=>f.id==="s2-walk-paint" && f.paving==="apronConcrete");
  if (ramp && lower) {
    const [low,high] = ramp.fixedHeights;
    // Carry the same material over the change in slope. Switching to
    // the terrain paint right at the bottom left a hard stripe of shade.
    out.push(ribbon(lower,"avenue-workshop-incline",[
      [-32.98,-2.99,-.053],[-23.32,-2.99,-.053],[-20.44,-2.99,-.053],
    ],a => low + (high-low)*Math.max(0,-23.32-a)/9.66));
    rampCover(out);
    // Lower only the coarse display DEM behind the vertical retaining face.
    // Including this in groundBlend would also lower feet on the upper path.
    const shoulder = ribbon(lower,"avenue-retaining-subgrade",[
      [-32.98,-.052,1.1],[-23.32,-.052,1.1],[-.08,-.052,1.1],[2.37,-.052,1.1],
    ],a => low + (a<0 ? Math.max(0,-23.32-a)*(high-low)/9.66 : (a+.08)*.5));
    delete shoulder.groundBlend;
    out.push({...shoulder, terrainOnly:true});
  }
  if (out.some(f=>f.avenueSteps)) {
    out.push(ribbon(walk,"avenue-stair-head",[
      [2.37,-2.30,-.053],[2.60,-2.30,-.053],[3.30,-2.30,-.053],
    ],(a,o)=>31.782+.008*(a-2.37)-.001*o));
  }
  return out;
}

// IMG_1138, 26.217 / 26.583 / 27.100 / 27.568 s. Fit the two feet of
// the nearest U against the railing, the wall corner and the iron cover.
// Leave later survey edits alone, including individually shifted cycles.
function cycleBay(out,turn,paint,section) {
  const matches=(id,points)=>out.find(f=>f.id===id && f.coords?.length===points.length &&
    f.coords.every((p,i)=>at(p,...points[i])));
  // The far edge is shared with the planted island at South 5. It can
  // move independently of the workshop. Only join the unchanged near
  // edge and never extend beyond the end of the parking area.
  const setts=out.find(f=>f.id==="film-s2-bike-setts");
  if(setts?.paving!=="walkBond" || setts.grade || setts.coords?.length!==4 ||
      !at(setts.coords[2],-35.99,-2.86) || !at(setts.coords[3],-35.75,-20.53) ||
      setts.coords.slice(0,2).some(ll=>along(toXY(ll))>turn[0][0]) ||
      paint.paving!=="apronConcrete" ||
      out.some(f=>f.id==="avenue-cycle-apron"))return;
  // The white strip narrows at the corner, rather than crossing the path.
  // Share the cut with the turn, including its changing crossfall.
  const rows=[-4.15,-3.97,-3.81,-3.594].map((cut,i)=>{
    const row=turn[i+3];
    row[1]=cut;
    return [row[0],-5.78,cut,[31.493,31.545,31.55,31.55][i],row[3]];
  });
  const t=.18/.42;
  rows.push([-33.22,-5.78,turn[6][1]*(1-t)+turn[7][1]*t,31.55,turn[6][3]*(1-t)+turn[7][3]*t]);
  const strip=section(paint,"avenue-cycle-apron","南2号館角の駐輪帯",rows);
  // The north edge terminates at the south wall. Do not let the
  // automatic 1.2 m terrace cap overlap this side of the cycle bay.
  strip.atWall=true;
  // Keep the shadow under the two feet on the same graded mesh. The
  // west edge matches the draped bicycle paving to within a few mm.
  const west=[31.438,31.471,31.491,rows[0][3]];
  const blocks=section(setts,"avenue-cycle-setts","駐輪場の通路側の敷石",
    turn.slice(0,4).map(([a,o,,z],i)=>[a,rows[0][1],o,west[i],z]));
  for(const f of [strip,blocks]) out.push(f,{...f,id:f.id+"-soil",terrainOnly:true});

  const hoop=matches("ave-south2-rack-0-tube",[[-37.25,-3.88],[-35.65,-3.88],[-35.65,-3.95],[-37.25,-3.95]]);
  const first=matches("ave-cycle-south2-1",[[-37.28,-4.22],[-35.52,-4.1],[-35.48,-4.65],[-37.24,-4.77]]);
  const next=matches("ave-cycle-south2-2",[[-37.13,-5.6],[-35.55,-4.83],[-35.31,-5.33],[-36.89,-6.1]]);
  if(hoop?.streetFixture==="cycleHoop" && hoop.height===.71 &&
      first?.streetFixture==="parkedCycle" && next?.streetFixture==="parkedCycle"){
    const place=(item,a,o,length,width,angle,height=item.height)=>{
      const u=Math.cos(angle),v=Math.sin(angle);
      const coords=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([x,y])=>
        coord(a+(u*x*length-v*y*width)/2,o+(v*x*length+u*y*width)/2));
      out[out.indexOf(item)]={...item,coords,height};
    };
    place(hoop,-35.45,-4.41,1.38,.066,0,.815);
    // Only the near wheel pair is clear. The next cycle's angle is an
    // estimate to leave both handlebars clear of the tube and one another.
    place(first,-35.02,-5.02,1.76,.55,.104);
    place(next,-36.22,-5.765,1.76,.55,.095);
  }
  const a=-34.61,o=-2.63,r=.41,id="avenue-cycle-cover";
  const [x,y]=avenueXY(a,o);
  if(!out.some(f=>f.id===id || f.roadInset && f.coords?.some(ll=>{
    const [u,v]=toXY(ll);
    return Math.hypot(u-x,v-y)<.79;
  })))out.push({id,type:"surface",kind:"slab",name:"駐輪場入口の角枠付き丸ふた",
    coords:[coord(a-r,o-r),coord(a-r,o+r),coord(a+r,o+r),coord(a+r,o-r)],
    roadInset:"cycleCover",channelLift:-.011});
}

// IMG_1138 27.568 and 29.133–30.434 s. The detailed workshop windows
// sit 51 cm behind the survey outline. Finish the exposed top of the
// ramp wall up to the window line, without paving through the interior.
function fitWorkshopApron(features) {
  const face=features.find(f=>f.id==="s2-1f-east" && f.s2Workshop==="front");
  const apron=features.find(f=>f.id==="avenue-workshop-incline");
  if(!face || face.coords.length!==4 || apron?.coords.length!==6 ||
      !at(apron.coords[0],-32.98,-2.99) || !at(apron.coords[2],-20.44,-2.99))
    return features;
  const edge=Math.max(...face.coords.map(ll=>{
    const [x,y]=toXY(ll);
    return (x-80.01)*c-(y+184.37)*s;
  }));
  if(Math.abs(edge+3.50)>.04)return features;
  const coords=apron.coords.map((ll,i)=>i<3 ? coord(along(toXY(ll)),edge) : ll);
  const out=features.map(f=>f===apron?{...apron,coords}:f);
  const yard=features.find(f=>f.id==="workshop-lane-junction");
  const walk=features.find(f=>f.id==="s4av-shop-walk");
  const paint=features.find(f=>f.id==="s2-walk-paint");
  if(!at(yard?.coords?.[7],-34.1,-.03) || !at(yard.coords[8],-39.9,-.03) ||
      !at(paint?.coords?.[0],-34.45,-2.29) || walk?.paving!=="walkBond" ||
      features.some(f=>f.id==="avenue-workshop-turn"))return out;

  // IMG_1138 27.568 s. The concrete meets pavers across the slope at
  // a=-33.0. The old terrace cut continued through this opening. Match
  // the ramp and the end of the rail first, then the DEM at the stands.
  const turn=[
    // a, west, east, west elevation, east elevation
    [-39.76,-2.51,-.053,31.439,31.458],
    [-37.25,-2.71,-.053,31.465,31.454],
    [-35.99,-2.83,-.053,31.484,31.466],
    [-35.72,edge,-.053,31.491,31.469],
    [-34.54,edge,-.053,31.500,31.479],
    [-34.08,edge,-.053,31.514,31.488],
    [-33.40,edge,-.053,31.533,31.538],
    [-32.98,edge,-.053,apron.grade[0],apron.grade[5]],
  ];
  const section=(base,id,name,rows)=>({
    ...base,id,name,sections:true,groundBlend:0,
    coords:[...rows.map(([a,o])=>coord(a,o)),...rows.map(([a,,o])=>coord(a,o)).reverse()],
    grade:[...rows.map(r=>r[3]),...rows.map(r=>r[4]).reverse()],
  });
  cycleBay(out,turn,paint,section);
  const paving=section(walk,"avenue-workshop-turn","工房の坂と駐輪場をつなぐ通路",turn);
  out.push(paving);
  // The chamfer on the other side of the rail descends to the same
  // junction. Tie its west edge to the pavers to avoid a 58 mm lip.
  const lip=features.find(f=>f.id==="avenue-brick-lip");
  if(at(lip?.coords?.[0],-33.4,-.053) && at(lip.coords.at(-1),-33.4,2.7) &&
      at(walk.coords[6],-34.08,1.70)){
    const corner={...walk,id:"avenue-turn-chamfer",name:"イチョウ通り 南端の隅切り",
      sections:true,groundBlend:0,
      coords:[paving.coords[10],lip.coords[0],lip.coords.at(-1),walk.coords[6]],
      grade:[paving.grade[10],lip.grade[0],lip.grade.at(-1),31.453]};
    const join=section(yard,"avenue-turn-shoulder","工房前の交差部",[
      [-39.76,-.053,-.02,31.458,31.458],
      [-37.25,-.053,1.70,31.454,31.442],
      [-35.99,-.053,1.70,31.466,31.447],
      [-35.72,-.053,1.70,31.469,31.448],
      [-34.54,-.053,1.70,31.479,31.449],
      [-34.08,-.053,1.70,31.488,31.453],
    ]);
    join.coords[6]=corner.coords[3];
    out.push(corner,join);
    // The exposed end meets draped paving on three sides. Keep soil
    // within 35 mm of its edges, not a full terrain cut below the slabs.
    for(const f of [paving,corner,join])out.push({...f,id:f.id+"-soil",terrainOnly:true});
  }
  return out;
}

// IMG_1392.MOV 12.467–13.200 s. Reprojecting the ellipse in six views
// gives a diameter of .70–.74 m. The rib pattern uses the campus iron
// cover detail, since the stamping is not legible from the footpath.
export function avenueLanding(features) {
  features=fitWorkshopApron(features);
  const floor = features.find(f=>f.id==="s2-north-entry-paving");
  if (floor?.storeContact!==.5 || floor.paving!=="walkBond" ||
      !features.some(f=>f.avenueSteps) || !features.some(f=>f.avenueRail)) return features;
  const a=5.236, o=-2.675, r=.362;
  const id="avenue-landing-cover";
  const [x,y]=avenueXY(a,o);
  for (const f of features) {
    if (f.id===id) return features;
    if (!f.roadInset) continue;
    if (f.coords?.some(ll=>{
      const [u,v]=toXY(ll);
      return Math.hypot(u-x,v-y)<.82;
    })) return features;
  }
  const coords=[coord(a-r,o-r),coord(a-r,o+r),coord(a+r,o+r),coord(a+r,o-r)];
  const cover={id,coords,type:"surface",kind:"slab",name:"南2号館東の丸ふた",
    roadInset:"ironCover",channelLift:-.012};
  const head=features.find(f=>f.id==="avenue-stair-head");
  const lip=features.find(f=>f.id==="avenue-brick-lip");
  if (head?.coords.length!==6 || floor.coords.length!==12 || lip?.coords.length!==12 ||
      !at(head.coords[0],2.37,-3.369) || !at(head.coords[3],3.3,-.053) ||
      !at(lip.coords[5],2.60,-.053) || features.some(f=>f.id==="avenue-landing-walk"))
    return features.concat(cover);
  // The last 15 cm of the landing meet the wider workshop stair.
  // Split at the two surveyed corners instead of laying a rectangle
  // through the north paving and leaving bare DEM between the paths.
  const seam=floor.coords[11],edge=lip.coords[5],last=lip.coords[6];
  const top={...head,storeContact:.5,coords:[
    head.coords[0],storeLL(101.974,-169.617),head.coords[5],edge,seam,floor.coords[10],
  ],grade:[31.782,31.782,31.782,lip.grade[5],floor.grade[11],floor.grade[10]]};
  // Copy the joints, bearing and light group up to the outside kerb.
  // The two interior heights interpolate the adjoining paving and DEM.
  const walk={...head,id:"avenue-landing-walk",name:"イチョウ通り 北の踊り場",
    storeContact:.5,groundBlend:.073,coords:[
      seam,edge,last,storeLL(108.246,-164.419),storeLL(103.939,-164.419),floor.coords[0],
    ],grade:[floor.grade[11],lip.grade[5],lip.grade[6],31.817,31.813,floor.grade[0]]};
  return features.map(f=>{
    if(f===head)return top;
    if(f.id==="s4av-ginkgo-17" && f.avenueGrate)return {...f,landingLitter:true};
    return f;
  }).concat(walk,cover);
}
