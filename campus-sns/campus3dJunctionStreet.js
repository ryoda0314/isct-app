// 大岡山駅前の路面。座標は campusCoordinates の東・北 m。
// Reference shots and fitted paint centres are listed in 駅前交差点.md.
// The existing editing geometry is never written back from this display pass.
import { toXY, toLngLat } from "./campusCoordinates.js";
import { cornerGlazing, westApproach } from "./campus3dJunctionWest.js";
import { storeApproach } from "./campus3dJunctionStore.js";
import { bankLane, southRoad, southStop, southCorner } from "./campus3dJunctionSouth.js";

const rad = Math.PI / 180;
const near = (coord,x,y) => {
  const p=toXY(coord);
  return Math.hypot(p[0]-x,p[1]-y)<.012;
};
const matches=(f,old)=>f.coords?.length===old.length/2 &&
  f.coords.every((p,i)=>near(p,old[2*i],old[2*i+1]));
const ll=line=>line.map(toLngLat);

// These overlays have to meet both the terrain and the surveyed surface
// of the plaza. Coordinates from S__47104021–23, local east and north.
export const plazaSigns=[[169.44,272.74],[169.57,265.48]];
const cs=Math.cos(.134),sn=Math.sin(.134);
const rect=([x,y],w,h)=>[[-w,-h],[w,-h],[w,h],[-w,h]].map(([a,b])=>
  [x+a*cs+b*sn,y-a*sn+b*cs]);
export const plazaBed=(p,r)=>rect(p,r,r);
const brick={light:"#a16e50",dark:"#4e3325"},soil={light:"#564937",dark:"#26221b"};
export const plazaWell=[[.674,brick],[.628,soil]];
export function forecourtInlays(g,clip,lay,tone,stem){
  if(!clip)return;
  const paint=(ring,finish,tint,lift,uv)=>{
    for(const piece of g.pieces){
      const area=clip.intersection([ring],[piece.ring]);
      if(area.length)lay({f:g.f,finish:"paving/"+finish,color:tone(tint),uv},
        area,p=>piece.at(p)+lift);
    }
  };
  const trunk=toXY(stem.coords[0]);
  for(const [j,[r,tint]] of plazaWell.entries())
    paint(plazaBed(trunk,r),j?"rootBed":"walkBond",tint,.009+.007*j,
      ([x,y])=>[(x-trunk[0])/(j?.86:2.448),(trunk[1]-y)/(j?.86:2.448)]);
  plazaSigns.forEach(([x,y],i)=>{
    paint(rect([x,y],.23,.299),"stationNotice",{light:"#878783",dark:"#434542"},.009,
      ([a,b])=>[(i+.5-((a-x)*cs-(b-y)*sn)/.46)/2,.5+((a-x)*sn+(b-y)*cs)/.598]);
  });
}

const circleCuts = {
  w:[[143.38,254.65,.51]],
  e:[[164.46,254.04,.453],[163.46,258.55,.433]],
  s:[[157.96,245.76,.403]],
  n:[]
};

// First stripe centre, angle from east, number, spacing, centre-line offset,
// original editor line. The outer stripes are short at the radiused kerbs.
const crossings={
  cmviylc24l1tn:["w",143.139,250.530,102.596,8,.908,.19,[143.249,250.159,141.674,256.982]],
  cmviylrkb2oy7:["e",164.913,252.450,98.258,10,.901,.21,[164.880,252.555,163.794,260.311]],
  cmviylkb8st9r:["n",146.060,264.494,21.119,8,.908,.603,[145.810,264.427,153.150,267.201]],
  cmviyl2yvlnhc:["s",152.678,243.016,15.634,9,.904,.151,[152.788,243.058,160.346,245.155]]
};
function crossing(f,record) {
  const [side,x,y,angle,n,pitch,offset,old]=record;
  if(f.width!==5 || f.finish || !matches(f,old))return f;
  const u=Math.cos(angle*rad),v=Math.sin(angle*rad);
  const p=t=>[x+t*u-offset*v,y+t*v+offset*u];
  return {...f,coords:ll([p(-pitch/2),p((n-.5)*pitch)]),width:5.28,
    stripePitch:pitch,finish:"junction",junctionCrossing:side};
}

// S__47104037/42 and IMG_1549 189.073..199.923. Preserve the short
// stubs next to the radius and the square unpainted cut round a round lid.
export function junctionBands(bars,side) {
  const out=[];
  bars.forEach(([a,b,,d],i)=>{
    const length=Math.hypot(a[0]-b[0],a[1]-b[1]);
    const u=(b[0]-a[0])/length,v=(b[1]-a[1])/length;
    let left=0,right=length;
    if(side==="w"){
      // IMG_1549, 199.923 and 201.892 s. The new white stops about
      // 0.5 m short of the old boundary. Only the first stripe is a stub.
      right-=.305;
      if(i===0)left=right-1.29;
    }
    if(side==="e" && i===0)right=1.69;
    if(side==="n" && i===0)left=1.62;
    if(side==="s" && i===7)right=3.33;
    if(side==="s" && i===8)right=.84;
    let intervals=[[left,right]];
    for(const [x,y,r] of circleCuts[side]){
      const dx=x-(a[0]+d[0])/2,dy=y-(a[1]+d[1])/2;
      const at=dx*u+dy*v;
      if(Math.abs(dx*v-dy*u)>r+.226 || at+r<left || at-r>right)continue;
      intervals=intervals.flatMap(([l,h])=>[
        [l,Math.min(h,at-r-.045)],[Math.max(l,at+r+.045),h]
      ]);
    }
    const shift=(p,t)=>[p[0]+t*u,p[1]+t*v];
    for(const [l,h] of intervals)if(h-l>.076)out.push([shift(a,l),shift(a,h),shift(d,h),shift(d,l)]);
  });
  return out;
}

// Clockwise around the carriageway. Third coordinate is the kerb reveal.
// Lowered approaches blend into the upstands carrying the rail posts.
// The outer ends join the earlier streets on their original centre lines.
const corners={
  nw:[[131.4,254.77,.102],[137.91,256.84,.09],[138.95,257.09,.028],
    [140.9,257.51,.024],[142.15,257.92,.024],[143.19,258.53,.035],
    [143.48,259.22,.131],[143.71,259.52,.137],[144.26,260.29,.139],
    [144.72,261.18,.141],[144.91,261.62,.144],[145.55,262.68,.031],[145.48,264.01,.022],
    [144.69,266.18,.024],[143.91,268.33,.03],[143.49,269.73,.088],
    [143.42,270.47,.101],[143.53,271.43,.103],[145.22,277.4,.093]],
  ne:[[152.03,277.4,.095],[152.07,270.85,.082],[152.39,269.44,.024],
    [153.02,267.72,.022],[153.74,266.02,.022],[154.45,264.97,.052],
    [155.42,263.99,.125],[156.56,263.11,.132],[157.77,262.50,.138],
    [159.18,261.95,.129],[160.6,261.72,.089],[161.26,261.71,.024],
    [163.83,262.09,.024],[166.39,262.46,.03],[167.37,262.6,.108],[176,265.05,.103]],
  se:[[176,254.75,.12],[168.02,252.8,.116],[167.16,252.64,.036],
    [165.1,252.29,.02],[163.52,251.93,.025],[162.79,251.58,.026],
    [161.79,250.71,.081],[160.92,249.45,.082],[160.28,248.03,.071],
    [159.82,246.47,.022],[159.59,245.23,.022],[159.53,243.67,.021],
    [159.75,242.04,.03],[160.18,238.15,.108],[160.5,233,.119]],
  sw:[[152.42,233,.086],[152.17,238.86,.078],[151.85,240.2,.024],
    [151.52,242.3,.024],[151.36,244.22,.026],[151.04,245.39,.118],
    [150.34,246.62,.133],[149.43,247.76,.146],[148.29,248.78,.145],
    [146.93,249.58,.132],[145.72,250.01,.032],[144.32,250.19,.021],
    [142.76,250.12,.023],[140.60,249.75,.023],[139.63,249.55,.1],[131.4,247.03,.10]]
};
const limits={
  nw:[[139.27,277.4],[139.9,269.03],[140.52,265.72],[131.4,262.68]],
  ne:[[175.91,266.63],[163.03,264.14],[158.01,264.58],[155.17,266.11],[152.24,270.2],[152.21,277.4]],
  se:[[164.64,233],[164.22,243.88],[166.27,247.06],[173.42,248.48],[176,248.95]],
  sw:[[131.4,243.04],[145.04,240.53],[149.9,237.95],[150.61,233]]
};

// The curb bows west between the signal and the directory. Raised
// clusters in 09LD4656 at (151.45,274.27), (150.89,275.87),
// (151.03,277.63) also identify the staggered planters on this bend.
const stationArc=[
  [151.964,282.48,.084],[150.956,280.053,.096],[150.479,278.65,.104],
  [150.356,277.4,.103],[150.291,275.92,.101],[150.732,274.279,.108],
  [151.551,272.615,.101],[151.926,271.451,.089]
];
const originalSquare=f=>f?.paving==="stationSetts" && f.coords.length>=7 && f.grade?.length>=7 &&
  f.grade[5]===33.42 && f.grade[6]===33.79 && near(f.coords[5],152.001,269.997) &&
  near(f.coords[6],152.064,284.953);
const originalRail=f=>f?.stationRail && f.thickness===.06 && matches(f,[152.48,271.65,152.462,285.63]);
const oldRoads={
  rmvizaiz9ltkr:[10,164.337,257.803],rmvizb1wdkoxa:[8,156.571,244.112],
  rmvizcdpzkzpw:[7.5,142.452,253.598],rmvizcp3cykdf:[7,149.548,265.903]
};
// The 2023 plan still distinguishes the old edge paint. It has almost
// disappeared at the east crossing in 47104026/28. Avoid joining it to
// the stripes to form a large white comb.
const roadLines={
  "x-side-e":["wide",[160.997,260.999,162.002,251.202],[[160.493,260.831],[161.844,251.535]],.164,true],
  "x-side-w":["wide",[144.498,258.602,146.597,250.004],[[144.126,258.432],[145.981,250.307]],.17,true],
  "x-stop-e":["stop",[170.121,258.746,170.863,253.898],[[169.82,259.11],[170.70,253.38]],.407],
  "x-stop-w":["stop",[138.017,252.766,137.32,255.795],[[137.027,253.005],[136.31,255.915]],.368],
  "x-stop-n":["stop",[146.751,271.251,151.25,272.748],[[146.56,271.64],[150.65,273.18]],.39],
  "x-stop-s":["stop",[153.648,237.755,156.553,238.653],[[153.57,238.15],[156.3,239.02]],.35]
};
function pavement(add,offsetLine,south,byId) {
  const layer=(id,name,ring,paving,angle,color,attrs)=>add({id:"x-"+id,type:"surface",kind:"walk",name,
    coords:ll(ring),paving,pavingBearing:angle,junctionTint:color && {light:color[0],dark:color[1]},...attrs});
  const apron={
    nw:["walkBond",71.9,["#878481","#424044"]],ne:["stationSetts",97.7,null],
    se:["walkBond",101.3,["#867d76","#363235"]],sw:["walkBond",75.6,["#746f71","#414044"]]
  };
  const pavementRing=[];
  for(const [name,original] of Object.entries(corners)){
    const bend=name==="ne" && originalSquare(byId.get("stn-plaza")) && byId.get("x-ped-north")?.junctionMast;
    const line=south && name==="sw"?southCorner.concat(original.slice(3)):
      bend?stationArc.concat(original.slice(1)):original;
    const foot=line.map(([x,y])=>[x,y]);
    const outside=bend?limits.ne.concat([[152.19,282.48]]):limits[name];
    pavementRing.push(...foot.slice(bend?3:0));
    const first=south && name==="sw"?southCorner.length-1:0;
    if(first){
      // IMG_0720 32.682–34.215. Asphalt runs right up to the first
      // signal, with the red cord delimiting the paved forecourt.
      const edge=[149.967,238.835];
      layer("campus-margin","信号手前の舗装",foot.slice(0,first+1).concat([edge,[150.287,234.895],outside.at(-1)]),
        "asphalt",undefined,["#777572","#39393b"],{junctionApron:true});
      layer("corner-sw","大岡山駅前の歩道",foot.slice(first).concat(outside.slice(0,2),[edge]),
        ...apron[name],{junctionApron:true});
    }else layer("corner-"+name,"大岡山駅前の歩道",foot.concat(outside),...apron[name],{junctionApron:true});
    if(bend){
      // Keep the existing graded plaza triangles intact. Meet their
      // western edge with the same linear rise on the curved return.
      const edge=foot.slice(0,stationArc.length);
      for(const y of [271.451,282.48])edge.push([152.001+.063*(y-269.997)/14.956,y]);
      layer("station-arc","車寄せに沿う広場の縁",edge,...apron.ne,
        {grade:edge.map(([,y])=>33.42+.37*(y-269.997)/14.956)});
    }
    const inner=offsetLine(foot,.363);
    if(first)offsetLine(foot,.452).slice(0,first).forEach((p,i)=>{inner[i]=p;});
    add({id:"x-kerb-"+name,type:"surface",kind:"slab",name:"大岡山駅前の切り下げ縁石",coords:ll([...foot,...inner.reverse()]),
      roadInset:"junctionKerb",kerbRise:line.map(p=>p[2]),paleStones:first,gateGrates:name==="sw"});
  }
  layer("carriage","大岡山駅前交差点の車道",pavementRing,"asphalt",undefined,null,{junctionCarriage:true});
  // IMG_1549 199.923 / 201.892 / 202.860 and S__47104042. The
  // pale concrete apron is outside the grate, separate from the paint.
  const arc=corners.sw.slice(8,15).map(([x,y])=>[x,y]);
  layer("gutter","正門側の側溝",arc.concat(offsetLine(arc,-.392).reverse()),
    "granite",76,["#cbc9c8","#636162"]);
  const plaza=byId.get("ent-plaza");
  if(plaza?.paving==="gateAshlar" && plaza.pavingBearing===161 && plaza.coords.length===25 &&
     near(plaza.coords[12],151.901,244.6) && near(plaza.coords[14],138.596,250.303)){
    // Continue the same courses over the street-side path up to the
    // joint between the steel posts, the patch and the guide strip.
    const edge=[[135.04,247.538],[140.932,247.899],[142.377,247.884],[146.75,241.51]];
    layer("gate-return","正門広場の石畳",[[132.22,243.83],[132.64,246.85],...edge,
      [148.793,239.72],[145.04,240.53]],"gateAshlar",161,null,
      {junctionTint:{light:"#d9d7d2",dark:"#525252",ground:"paleStone"}});
    layer("gate-joint","広場の縁石",edge.concat(offsetLine(edge,.113).reverse()),
      "granite",161,["#d9d9d8","#646464"]);
    layer("edge-patch","正門前の補修舗装",[[140.57,249.33],[140.932,247.899],[142.377,247.884],
      [143.13,246.79],[143.37,247.27],[142.855,248.974],[142.75,249.24],[142.165,249.61]],
      "asphalt",72,["#434248","#28272a"]);
  }
  const cover=(id,x,y,r)=>add({id:"x-cover-"+id,name:"大岡山駅前の鋳鉄蓋",type:"surface",kind:"slab",
    roadInset:"ironCover",coords:ll([[x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r]])});
  for(const [side,list] of Object.entries(circleCuts))list.forEach((p,i)=>cover(side+i,...p));
  cover("stop",135.91,253.35,.324);
  // At the bottom of 47104042, read west to east: a small cast lid,
  // the rectangular access frame behind the lamp, and a circular one
  // with the paving retained. 1549 199.923–202.860 shows the opposite side.
  cover("gate",137.798,248.456,.201);
  const frame=(id,kind,x,y,w,h)=>{
    const angle=14.4*rad,c=Math.cos(angle),s=Math.sin(angle);
    add({id:"x-cover-gate-"+id,name:"正門脇の点検口",type:"surface",kind:"slab",roadInset:kind,
      coords:ll([[-w,-h],[w,-h],[w,h],[-w,h]].map(([a,b])=>[x+a*c-b*s,y+a*s+b*c]))});
  };
  frame("rect","paverHatch",138.69,248.606,.48,.306);
  frame("ring","ringHatch",139.885,248.174,.333,.333);
  cover("east",162.96,251.65,.244);
  cover("turn",153.17,246.84,.353);
  // Separate from the round lids in the road. The square hatch and
  // brass edging are visible in IMG_1549 at 186.120 and 187.105.
  if(byId.get("x-ped-north")?.junctionMast){
    const p=[153.478,273.176],r=.348;
    add({id:"x-cover-north",name:"駅前広場の点検口",type:"surface",kind:"slab",
      roadInset:"plazaHatch",coords:ll(rect(p,r,r))});
  }
}

// Visible lengths are from the image, not constant crossing widths.
const warnings={
  w1:[[144.588,249.704,142.253,249.16],[142.47,249.469],17.6,1.50],
  w2:[[140.334,257.437,142.669,257.981],[140.64,258.14],14,1.50],
  n1:[[145.529,263.04,144.688,265.293],[144.26,265.39],110,1.50],
  n2:[[153.431,268.588,154.273,266.347],[153.67,267.78],111.1,1.20],
  e1:[[166.174,251.979,163.794,251.646],[164.63,251.52],11.3,1.50],
  e2:[[162.5,260.888,164.871,261.221],[163.94,262.7],8.3,1.50],
  s1:[[152.39,241.705,151.747,244.012],[150.93,242.01],97.7,1.20],
  s2:[[160.753,246.509,161.396,244.19],[160.202,244.92],83.2,1.50]
};
function tactile(f,record) {
  const [old,[x,y],a,L]=record;
  if(f.kind!=="tactile" || f.finish || f.width || !matches(f,old))return f;
  return {...f,kind:"tactileWarning",width:.30,finish:"sand",
    coords:ll([-.5,.5].map(t=>[x+t*L*Math.cos(a*rad),y+t*L*Math.sin(a*rad)]))};
}
const rails={
  // Three caps in S__47104038. Check the two short spans from
  // the reverse angle in S__47054853 and across the road in 37/42.
  nw:[[143.601,258.003,144.896,260.30,146.10,262.397],[[143.494,259.645],[144.051,260.423],[144.495,261.293]]],
  // One long span (the temporary banner in IMG_0719 at 55.567 s)
  // then two shorter spans. Fit the four caps in 21–23, two right
  // beside the camera in 26 and the edge-on standing notice in 37.
  ne:[[155.196,265.703,157.603,264.205,160.4,262.596],
    [[154.956,265.706],[156.963,263.476],[158.556,262.794],[160.431,262.533]]],
  sw:[[146.597,248.706,149.104,247.596,150.697,245.799,151.304,244.90],[[146.61,249.18],[147.86,248.51],[149.02,247.61],[149.88,246.55],[150.63,245.35]]]
};
// A rail is a sequence of post centres. Gaps between separate hoops
// stay open. Bollards are individual round obstacles, not a solid wall.
function furniture(add,byId) {
  const wall=(key,name,kind,coords,height,thickness,detail)=>add({
    id:"x-"+key,name,type:"wall",kind,coords:ll(coords),height,thickness,...detail
  });
  const post=(id,title,points,h,w,part,angle)=>wall(id,title,"bollards",points,h,w,
    {junctionPart:part,heading:angle});
  for(const side of Object.keys(rails)){
    const source=byId.get("x-rail-"+side);
    if(!source || !matches(source,rails[side][0]) || source.kind!=="rail" ||
      source.height!==.8 || source.thickness!==.06)continue;
    const [x,y,b]=({nw:[143.926,260.809,120],ne:[157.62,263.522,30],sw:[147.22,248.57,33]})[side];
    const scale=side==="nw"?1.095:1;
    post("stand-"+side,"駐輪禁止と点字ブロックの案内",[[x,y]],1.134*scale,.428*scale,"stand",b);
    if(side!=="nw")post("notice-"+side,"露店・屋台等の出店禁止の立て札",
      side==="ne"?[[156.929,263.78]]:[[148.94,247.34]],1.916,.364,"notice",side==="ne"?31.22:b);
  }
  if(byId.get("x-ped-west")?.junctionMast){
    const along=d=>[137.873-.954*d,257.285-.30*d];
    for(let i=0;i<4;i++)wall("hoop-"+i,"東急ストア前のステンレス車止め","rail",
      [along(i*1.236),along(i*1.236+.961)],.693,.064,{junctionPart:"hoop"});
  }
  if(byId.get("x-sig-sw")?.junctionMast){
    // Six caps, including the one hidden behind the lamp in 47104037.
    // Joint fit with 47104042 and three frames of IMG_1549 (199–203 s).
    post("gate-pins","正門脇の細い車止め",
      Array.from({length:6},(_,i)=>[140.679-i*1.212,247.686]),.759,.085,"pin");
    const p=[139.231,247.988];
    add({id:"x-gate-mast",type:"building",name:"正門横の道路照明",material:"rust",
      height:7.064,groundRef:toLngLat(p),laneHead:toLngLat([138.84,249.63]),
      coords:ll([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[p[0]+a*.086,p[1]+b*.086])),
      junctionPart:"lamp"});
  }
  if(byId.get("x-ped-east")?.junctionMast){
    wall("rail-se","駅前商店側のガードパイプ","rail",
      [[168.34,252.29],[170.16,252.73],[171.98,253.16],[173.8,253.59]],.89,.115,{junctionRail:"se"});
    post("shop-pin","角の車止め",[[162.31,250.18]],.764,.095,"pin");
    post("east-lantern","商店街の街路灯",[[169.835,251.607]],5.482,.151,"lantern",14.13);
    post("shop-board","商店側の柵に取り付けた案内",[[169.42,252.53]],1.104,.13,"backboard",165);
  }
  if(byId.get("x-sig-se")?.junctionMast){
    // S__47104034/35, S__47587336. The greens are separate A frames
    // and not a second permanent brown rail. Leave gaps between runs.
    post("south-lantern","商店街の街路灯",[[160.503,240.634]],6.316,.151,"lantern",353.99);
    post("school","幅員減少・学校の警戒標識",[[160.61,240.01]],3.383,.071,"warning",212);
    // S__47104034 and S__47587336/37. The red pole is separate from
    // the lantern behind it. The reflective disc projects to the west.
    post("hydrant","商店街入口の消火栓標識",[[161.17,229.29]],4.785,.083,"hydrant",4.2);
    if(byId.get("ok-mizuho")?.bankSurvey)
      post("bank-lantern","銀行前の街路灯",[[160.085,223.784]],6.185,.151,"lantern",2.89);
    post("conical-blue","商店前のカラーコーン",[[159.71,238.63],[159.76,238.07],[159.8,237.51]],.687,.358,"cone",274);
    post("conical-red","歩道のカラーコーン",[[161.05,239.59]],.674,.337,"redCone",274);
    for(const [i,a,b] of [[0,[159.48,241.23],[159.67,239.20]],
      [1,[160.03,235.69],[160.21,233.37]],[2,[160.27,232.92],[160.45,230.58]]])
      wall("green-"+i,"商店前の移動柵","rail",[a,b],.914,.354,{junctionPart:"greenRail"});
  }
  if(byId.get("x-sig-ne")?.junctionMast){
    wall("rail-station","駅前広場と車道の間のガードパイプ","rail",
      [[167.42,263.06],[169.40,263.55],[171.38,264.03],[173.35,264.52]],.873,.113,{junctionRail:"station"});
    wall("case-station","駅前広場の掲示板3面","rail",
      [[167.57,263.26],[169.72,263.79]],1.97,.106,{junctionPart:"cases"});
    const tree=byId.get("stn-tree-2");
    if(tree?.type==="tree" && matches(tree,[166.971,267.50])){
      post("plaza-cone","中央の植桝脇のカラーコーン",[[166.41,267.49]],.723,.356,"redCone",19);
      post("tree-card","植桝の小さな案内板",[[167.398,267.902]],.994,.294,"treeCard",26);
    }
  }
  const fence=byId.get("stn-plaza-fence");
  if(originalRail(fence)){
    // The two accessible bay signs and the seven individual pins are
    // visible in S__47104020 and IMG_1549 179.23. Leave an open aisle.
    post("accessible","乗降場所の案内",[[152.097,282.33],[152.385,292.76]],1.988,.082,"accessible",88);
    post("forecourt-pins","車寄せの車止め",
      [282.52,284.22,285.88,287.55,289.18,290.82,292.48].map(y=>[152.445,y]),.816,.101,"pin");
  }
}

// Roof and tree returns are in T.P., not absolute object heights.
// The three stems stay in their original wells, concentric with both seats.
const plazaTrees={
  "stn-tree-1":[166.518,274.546,7.04,6.14,.36,0],
  "stn-tree-2":[166.971,267.500,6.67,5.89,.373,1],
  "stn-tree-3":[172.483,269.009,8.02,5.71,.362,2]
};

// The pots and their plants are separate editor objects. Move each
// original pair together only if its two surveyed outlines are intact.
const northPots=[
  [153.34,273.004,153.91,273.203,153.512,274.335,152.942,274.135],
  [153.34,275.334,153.901,275.533,153.503,276.665,152.942,276.465],
  [153.331,277.663,153.901,277.863,153.503,278.995,152.942,278.795]
];
const potPlants=[
  [153.367,273.07,153.847,273.237,153.476,274.268,153.005,274.102],
  [153.367,275.4,153.838,275.567,153.476,276.598,153.005,276.432],
  [153.367,277.73,153.838,277.896,153.476,278.928,153.005,278.762]
];
function stationPots(byId){
  const replacements=new Map();
  if(!originalSquare(byId.get("stn-plaza")) || !byId.get("x-ped-north")?.junctionMast)
    return replacements;
  // Short dimension runs across the footway. Use both the base
  // corners and the white discs visible in IMG_1549 179.243–183.182.
  const row=[[151.511,274.246,20.1],[150.943,275.833,17.1],[151.088,277.567,-8.9]];
  for(const [i,[x,y,angle]] of row.entries()){
    const box=byId.get("stn-planter-"+(i+1)),leaf=byId.get(box?.id+"-green");
    if(box?.stationPot!=="case" || leaf?.stationPot!=="plants" ||
       !matches(box,northPots[i]) || !matches(leaf,potPlants[i]))continue;
    const c=Math.cos(angle*rad),s=Math.sin(angle*rad);
    for(const f of [box,leaf]){
      const w=f===box ? .235 : .207,h=f===box ? .488 : .465;
      replacements.set(f,{...f,junctionPot:true,coords:ll([[-w,-h],[w,-h],[w,h],[-w,h]]
        .map(([a,b])=>[x+a*c-b*s,y+a*s+b*c]))});
    }
  }
  return replacements;
}

// The former straight granite courses ran through the new walkway.
// The bevelled kerb now includes their outer face. Leave the editor
// originals, but draw the gratings and road line at the new toe.
const courses=[
  [176.013,266.424,163.025,263.895,162.989,264.094,175.977,266.624],
  [162.998,263.895,157.956,264.349,157.974,264.549,163.016,264.094],
  [157.92,264.361,154.96,265.869,155.051,266.047,158.011,264.538],
  [154.924,265.903,151.919,269.941,152.082,270.052,155.087,266.014]
];
const inlets=[
  [[163.559,264.039,164.12,263.861,164.029,263.595,163.468,263.773],163.773,261.906,8.4],
  [[157.676,264.527,158.237,264.349,158.155,264.072,157.585,264.25],158.347,262.083,-21.5],
  [[153.657,267.157,154.218,266.979,154.128,266.702,153.567,266.879],153.31,266.583,-67.2]
];
function plazaInset(f){
  if(f.id.startsWith("film-station-arc-") && f.roadInset==="graniteCourse"){
    const old=courses[Number(f.id.slice(17))-1];
    if(old && matches(f,old))return null;
  }
  if(f.id.startsWith("film-station-inlet-") && f.roadInset==="grate"){
    const spec=inlets[Number(f.id.slice(19))];
    if(!spec || !matches(f,spec[0]))return f;
    const [,x,y,a]=spec,cs=Math.cos(a*rad),sn=Math.sin(a*rad);
    const p=(u,v)=>[x+u*cs-v*sn,y+u*sn+v*cs];
    return {...f,coords:ll([p(-.293,.137),p(.293,.137),p(.293,-.137),p(-.293,-.137)])};
  }
  if(f.id==="film-station-side-line" && matches(f,[169.442,263.573,173.252,264.305,177.859,265.159]) &&
    f.finish==="faded" && f.width===.12)return {...f,coords:ll([[169.09,262.51],[173.34,263.63],[177.859,265.159]])};
  return f;
}

export function junctionStreet(features,offsetLine){
  if(!features.some(f=>f.type==="crosswalk" && crossings[f.id]))return features;
  const byId=new Map(features.map(f=>[f.id,f]));
  if(byId.has("x-carriage"))return features;
  const extras=[];
  const add=f=>{if(!byId.has(f.id))extras.push(f);};
  const survey=Object.entries(oldRoads).every(([key,[width,x,y]])=>{
    const f=byId.get(key);
    return f?.type==="road" && f.width===width && f.coords.length>1 &&
      near(f.coords[0],153.204,254.996) && near(f.coords[1],x,y);
  });
  const bankRoad=byId.get("rmvizb1wdkoxa");
  const south=survey && southRoad(bankRoad,matches);
  if(survey){
    pavement(add,offsetLine,south,byId);
    if(south)bankLane(add,offsetLine);
    furniture(add,byId);
    westApproach(add,byId,matches);
  }
  const store=survey && byId.has("ts-store-e")?storeApproach(add,byId,matches):null;
  const link=(id,coords,finish="sand")=>add({id:"x-tac-link-"+id,type:"marking",kind:"tactile",
    name:"大岡山駅前の誘導ブロック",finish,coords:ll(coords)});
  const end=(id,coords)=>add({id:"x-tac-end-"+id,type:"marking",kind:"tactileWarning",width:.3,
    name:"店舗前の点状ブロック",finish:"ochre",coords:ll(coords)});
  const pots=stationPots(byId);
  const result=features.map(f=>{
    const id=f.id;
    if(f.type==="crosswalk" && crossings[id]){
      const next=crossing(f,crossings[id]);
      // Traces of an earlier layout. These do not define new
      // crossings or influence routing. The cover cuts the old line.
      if(survey && next!==f){
        const trace=(label,points,width)=>add({id:"x-wear-"+label,type:"marking",kind:"wide",
          name:"塗り替え前の路面標示の跡",coords:ll(points),width,finish:"faded",wornEdge:true});
        if(next.junctionCrossing==="w"){
          trace("gate",[[144.327,250.601],[143.53,254.142]],.167);
          trace("store",[[143.297,255.168],[142.784,257.46]],.154);
        }
        if(next.junctionCrossing==="n"){
          trace("north",[[146.839,263.394],[153.053,266.014]],.171);
          trace("north-edge",[[146.708,262.04],[153.683,264.693]],.169);
        }
      }
      return next;
    }
    if(!survey)return f;
    if(id==="hyaku-corner")return cornerGlazing(f,matches);
    if(south && f===bankRoad)return {...f,junctionSouth:true};
    if(store?.has(f))return store.get(f);
    if(id?.startsWith("x-rail-") && f.kind==="rail" && f.height===.8 && f.thickness===.06){
      const side=id.slice(7),spec=rails[side];
      if(spec && matches(f,spec[0]))return {...f,junctionRail:side,coords:ll(spec[1]),
        height:side==="ne" ? .81 : .873,thickness:.114};
    }
    const crown=plazaTrees[id];
    if(crown && f.type==="tree" && matches(f,crown.slice(0,2)) && f.kind==="round" &&
       f.height===9 && f.crown===7.5 && !f.trunkDiameter && !f.species){
      return {...f,height:crown[2],crown:crown[3],trunkDiameter:crown[4],stationCrown:crown[5]};
    }
    if(id==="stn-plaza-fence" && originalRail(f) &&
       originalSquare(byId.get("stn-plaza")) && byId.get("x-ped-north")?.junctionMast)
      return {...f,junctionRail:"station",thickness:.114,
        coords:ll([[152.536,270.596],[151.746,272.528],[151.002,274.409],
          [150.516,276.137],[150.614,278.073],[151.069,279.974],[151.93,281.951]])};
    if(pots.has(f))return pots.get(f);
    if(id==="ent-evergreen2" && f.type==="tree" && f.kind==="round" && f.height===11 &&
       f.crown===9 && !f.trunkDiameter && !f.species && !f.forkHeight &&
       matches(f,[134.804,229.30]) && byId.get("gate-bed")?.kind==="green"){
      return {...f,coords:ll([[133.619,229.41]]),height:12.56,crown:7.44,trunkDiameter:.639,gateCamphor:true};
    }
    if(id==="stn-plaza-board" && f.stationBoard && f.bearing===70.7 && matches(f,[152.471,281.07]) &&
       originalSquare(byId.get("stn-plaza")) && byId.get("x-ped-north")?.junctionMast)
      return {...f,coords:ll([[151.392,279.375]])};
    if(f.stationLamp && f.height===5.39 && f.coords.length===4){
      // The light by the crossing has two arms. There is no third
      // shaft behind the map (1549 179.243 / 181.212). Preserve
      // the independent station model and any relocated fixture.
      if(id==="stn-plaza-light-2" && byId.get("x-sig-nw")?.junctionMast &&
         byId.get("stn-plaza-light-1")?.stationLamp &&
         near(byId.get("stn-plaza-light-1").coords[0],153.332,271.753) &&
         matches(f,[152.11,279.229,152.245,279.212,152.262,279.347,152.127,279.364]))return null;
      // The lamp behind the signal carries the parking plate. Keep the
      // one by the police box clear of the bright paving strip (47104020).
      let shift;
      if(id==="stn-plaza-light-1" && near(f.coords[0],153.332,271.753))shift=[-.924,.741];
      if(id==="stn-plaza-light-0" && near(f.coords[0],163.522,288.907))shift=[-.259,1.021];
      if(shift)return {...f,junctionPlate:id==="stn-plaza-light-1",
        height:id==="stn-plaza-light-1"?6.538:f.height,coords:f.coords.map(p=>{
        const [u,v]=toXY(p);return toLngLat([u+shift[0],v+shift[1]]);
      })};
    }
    if(id?.startsWith("film-station-"))return plazaInset(f);
    if(id?.startsWith("x-tac-") && warnings[id.slice(6)]){
      const next=tactile(f,warnings[id.slice(6)]);
      if(next!==f && id==="x-tac-e1"){
        link("east",[[164.63,251.52],[165.13,248.89]],"ochre");
        end("east",[[164.87,248.715],[165.451,248.835]]);
      }
      if(next!==f && id==="x-tac-s2"){
        // 21 reflective returns, 09LD4656. 15.5° from east, ending
        // between the delivery bicycle wheels in 47104030 and 35.
        link("shop",[[160.202,244.92],[162.35,245.517]],"ochre");
        end("shop",[[162.567,245.269],[162.407,245.846]]);
      }
      return next;
    }
    if(id==="tsf-tac" && matches(f,[147.557,258.802,136.768,291.044]) && f.kind==="tactile" && !f.finish){
      link("store",[[141.9,264.46],[144.26,265.39]]);
      return {...f,finish:"sand",coords:ll([[140.64,258.14],[139.68,261.54],[141.90,264.46],[141.74,267.97],
        [139.24,275.04],[138.51,278.18],[135.91,286.53],[136.768,291.044]])};
    }
    if(id==="ent-plaza-tactile" && f.kind==="tactile" && f.finish==="ochre" && !f.width &&
       f.coords.length>=2 && near(f.coords[0],144.597,249.704) && near(f.coords[1],138.243,225.584)){
      link("south",[[150.93,242.01],[147.24,241.08],[144.67,245.95],[142.565,249.337]]);
      return {...f,coords:[...ll([[147.24,241.08],[144.11,235.63]]),...f.coords.slice(1)]};
    }
    if(id==="stn1f-tac-1" && f.kind==="tactile" && f.finish==="sand" && !f.width &&
       matches(f,[186.584,292.142,170.383,286.473,153.431,268.588])){
      // Four straight high-return strips meet here, including the branch
      // to the drop-off lane. Preserve the existing indoor centreline.
      const fork=[162.504,271.841],knee=[160.53,284.266],entry=[160.85,287.867];
      link("station",[[163.94,262.70],fork]);
      link("dropoff",[entry,[156.31,286.38],[152.122,286.61]]);
      link("police",[entry,[161.12,290.89],[164.25,291.859]]);
      return {...f,coords:[...f.coords.slice(0,2),...ll([[169.34,289.52],[167.11,289.72],entry,knee,fork,[153.67,267.78]])]};
    }
    const line=roadLines[id];
    if(line && f.type==="marking" && f.kind===line[0] && !f.finish && !f.width && matches(f,line[1])){
      const stop=south && id==="x-stop-s";
      return {...f,coords:ll(stop?southStop:line[2]),width:stop?.304:line[3],finish:"faded",wornEdge:!!line[4]};
    }
    if(/^x-(guide-|diamond-)/.test(id) && !f.finish)return {...f,finish:"faded"};
    return f;
  });
  return result.filter(Boolean).concat(extras);
}
