import { southCrib } from "./campus3dSouthCrib.js";

// Looking uphill in IMG_1382.MOV 178.867, 181.933, 182.867, 198.267,
// then back in 200.067, 202.067. The old trees stand in two recesses.
// [south, north, depth of toe, depth at northern end, modules].
const bays=[
  [33.62,37.45,77.155,77.162,2],
  [37.45,45.15,78.952,78.984,3],
  [45.15,48.91,77.081,77.106,2],
  [48.91,57.15,78.786,77.644,4],
];
const depth=([x,y,l,r],a)=>l+(r-l)*(a-x)/(y-x);

export function westCrib({ll,at,get,fixture,patch,place},wall,pad,blocks) {
  const ref=ll(40.25,-79.47);
  if(lowerLane({get,at,ll,patch,place}))southCrib({get,at,ll,patch,place,fixture});
  for(const [i,a,o] of [[1,22.17,-82.73],[2,33.48,-82.61]])
    place(fixture("deck-bank-light-"+i,"西1号館前の階段下の街路灯","laneBowl",a,o,.128,.128,4.27,0));
  // Recess the backing, otherwise the slab occludes the open shelves.
  const rect=(a,b,d,e)=>[ll(a,-e),ll(a,-d),ll(b,-d),ll(b,-e)];
  patch(wall,{coords:rect(33.635,57.146,75.701,75.902),height:4.076,
    groundRef:ref,cuts:undefined,step:undefined});
  patch(pad,{coords:rect(33.626,57.15,75.82,77.73),
    grade:[23.877,23.883,23.899,23.882],groundBlend:.19});
  let index=0;
  const moduleDepth=1.916;
  for(const [j,bay] of bays.entries()){
    const [lo,hi,,,n]=bay;
    for(let i=0;i<n;i++){
      const l=lo+i*(hi-lo)/n,r=lo+(i+1)*(hi-lo)/n;
      const toe=a=>j===3 ? depth(bay,a)-.326*Math.sin(Math.PI*(a-lo)/(hi-lo)) : depth(bay,a);
      const d=toe(l),e=toe(r);
      const shape=blocks[index++];
      const kind=j===1 && i===2 ? "laneShelfEnd" : j%2 ? "laneShelf" : "laneShelfBack";
      const back=j%2 ? moduleDepth : 1.502;
      // Two top corners and the two at the toe describe the footprint
      // of the module. These are also the boundaries used by walking.
      patch(shape,{height:4.104,groundRef:ref,streetFixture:kind,
        coords:[ll(l,back-d),ll(r,back-e),ll(r,-e),ll(l,-d)]});
    }
  }
  for(const [i,a,d] of [[1,37.45,78.98],[2,45.15,78.99],[3,48.91,78.86]]){
    const f=fixture("deck-bank-wall-"+i,"段状擁壁の石張りの端部",
      "laneWing",a,-d+1.366,.246,2.732,4.096,0);
    place({...f,groundRef:ref});
  }

  // Relocate the existing pockets to the open side of the treads.
  // The camera resolves clusters, not individual plants.
  for(let i=8;i<=33;i++){
    const f=get("film-crib-plant-"+i);
    if(f?.streetFixture!=="cribPlants" || f.coords.length!==4 ||
      !at(f.groundRef,47.864,-78.401))continue;
    const central=i<29, bay=bays[central?1:3];
    const row=central ? 1+(i*7)%5 : 1+i%3;
    const a=central ? 38.036+((i*31)%23)*.268 : 50+(i-29)*1.21;
    const d=depth(bay,a)-.238*row-.139-(central?0:.326*Math.sin(Math.PI*(a-bay[0])/(bay[1]-bay[0])));
    const z=.128+.566*row;
    const plant=fixture(f.id,f.name,"cribPlants",a,-d,.863,.362,z+.291,0);
    const size=(central ? 1 : .65)*(.54+((i*13)%11)*.075);
    patch(f,{...plant,base:z,groundRef:ref,cribCanopy:size});
  }
}

function lowerLane({get,at,ll,patch,place}){
  const lane=get("film-west1-lower-lane");
  if(lane?.paving!=="campusAsphalt" || !lane.sections || lane.coords.length!==20 ||
    !at(lane.coords[2],28.75,-84.84) || !at(lane.coords[12],50.264,-78.025) ||
    !lane.grade || Math.abs(lane.grade[2]-23.864)>.0051 ||
    Math.abs(lane.grade[13]-23.635)>.0051)return;

  // The straight, visible lip of the road is 82.96–83.05 m west of
  // the deck in the 203.000, 205.733 and 211.000 s views. At the bend
  // (188.067 and 189.267) the paving continues towards the stairs.
  const edges=[[17,87.095,79.536,23.734,23.89],[21.89,87.275,83.06,23.765,23.82],
    [23.38,87.32,83.06,23.779,23.85],[28.75,87.212,83.034,23.774,23.842],
    [33.68,87.178,83.021,23.775,23.835],[37.64,87.079,83.004,23.736,23.836],
    [41.68,87.015,82.982,23.70,23.81],[45.75,86.941,82.963,23.676,23.796],
    [49.13,86.848,82.978,23.687,23.787],[50.24,86.82,83.31,23.685,23.772],
    [53.13,86.197,85.268,23.69,23.731],[55.015,86.362,85.481,23.635,23.682],
    [58.434,86.553,85.625,23.635,23.635]];
  const band=(source,props,outer,inner)=>{
    const pts=outer.concat(inner.slice().reverse());
    const values={...props,sections:true,coords:pts.map(([a,d])=>ll(a,-d)),grade:pts.map(p=>p[2])};
    if(source)patch(source,values);else place({type:"surface",...values});
  };
  const curb=edges.map(([a,,d,,z])=>[a,d,z]);
  const west=edges.map(([a,d,,z])=>[a,d,z]);
  band(lane,{groundBlend:.31},west,curb);
  porchVerge({band,at,ll,get,patch},west);
  const inner=curb.slice(1,10);
  band(null,{id:"deck-bank-kerb",name:"下の道の東の縁石",kind:"slab",paving:"apronConcrete",
    groundBlend:.095},inner.map(([a,d,z])=>[a,d,z+.102]),
    inner.map(([a,d,z])=>[a,d-.154,z+.105]));

  const verge=curb.slice(4,9);
  const earth=verge.map(([a,d,z])=>[a,d-.151,z+.097]);
  band(null,{id:"deck-bank-bed",name:"擁壁下の古木の根元",kind:"soil",paving:"rootBed",
    groundBlend:.23,bankLitter:true},earth,
    [[33.68,77.25,23.948],[37.64,77.25,23.891],[41.68,77.25,23.887],
      [45.75,77.25,23.936],[49.13,77.25,23.9]]);
  band(null,{id:"deck-bank-turn",name:"擁壁下から西9号館の階段への敷石",kind:"tile",paving:"walkBond",
    pavingBearing:7.9,groundBlend:.155},curb.slice(8).map(([a,d,z])=>[a,d,z+.047]),
    [[49.13,78.9,23.9],[50.24,78.71,23.86],[53.13,78.2,23.798],
      [55.015,77.91,23.75],[57.254,77.941,23.903]]);
  return true;
}

function porchVerge({band,at,ll,get,patch},west){
  // Facing the opposite direction in 165.533, 166.000, 203.000,
  // 205.733 and 207.533. There is an open stretch of paving between
  // the beds, in front of the arched doors of West 1.
  const bed=get("film-west1-tree-verge");
  const edging=[84.855,84.92,85.007,85.161,85.324,85.689];
  const stones=edging.map((_,i)=>get("film-west1-soil-kerb-"+i));
  if(bed?.paving!=="rootBed" || bed.coords.length!==10 || !at(bed.coords[1],24.561,-84.775) ||
    !stones.every((s,i)=>s?.roadInset==="graniteCourse" && !s.grade &&
      at(s.coords[0],[24.56,28.749,33.677,37.636,41.672,45.741][i],-edging[i])))return;
  const open=west.slice(2,5).concat([[34.942,87.149,23.761]]);
  band(null,{id:"deck-bank-west-entry",name:"西1号館玄関前の舗装",kind:"road",paving:"campusAsphalt",
    groundBlend:.178},open,open.map(([a])=>[a,90.13-.009*(a-23),23.649]));
  const south=west.slice(0,3);
  const north=[open.at(-1),...west.slice(5,10)];
  const soil=(source,pts,props)=>band(source,{...props,kind:"soil",paving:"rootBed",groundBlend:.19},
    pts.map(([a,d,z])=>[a,d+.089,z+.103]),pts.map(([a])=>[a,90.186-.011*(a-17),23.756]));
  soil(null,south,{id:"deck-bank-west-s",name:"西1号館玄関南側の土"});
  soil(bed,north,{});
  // Pale fork seen against the darker, taller trees on either side
  // of the porch. Keep the original survey height and species.
  const tree=get("w9-tree-3");
  if(tree?.kind==="broad" && tree.height===17.5 && tree.crown===6 &&
     at(tree.coords[0],23.275,-86.411))
    patch(tree,{coords:[ll(22.029,-89.206)],trunkDiameter:.359});
  // Keep the six stone strips off the entrance itself.
  const rims=[[south[0],south[2]],...north.slice(1).map((q,i)=>[north[i],q])];
  const strip=(f,a,b,d,e)=>{
    patch(f,{coords:[ll(a,-d-.08),ll(b,-e-.08),ll(b,-e+.08),ll(a,-d+.08)]});
  };
  rims.forEach(([[a,d],[b,e]],i)=>strip(stones[i],a,b,d,e));
  // Existing drains stay on the street side of the kerb. Putting a
  // grate in the soil in front of each stem leaves metal in the leaf bed.
  const old=[35.805,40.505,45.624,49.424];
  for(let i=0;i<old.length;i++){
    const grate=get("film-west1-bank-gully-"+i),toe=get("film-west1-bank-toe-"+i);
    if(grate?.roadInset!=="grate" || toe?.roadInset!=="graniteCourse" ||
      !at(grate.coords[0],old[i],-80.068-i*.071))continue;
    const a=[33.74,38.77,43.92,48.759][i],b=[38.74,43.89,48.729,49.719][i];
    const d=x=>83.076-.0037*(x-34)+.209*Math.max(0,x-49.13);
    strip(toe,a,b,d(a),d(b));
    patch(grate,{coords:[[a,d(a)+.389],[a+.56,d(a+.56)+.389],
      [a+.56,d(a+.56)+.092],[a,d(a)+.092]].map(([x,y])=>ll(x,-y))});
  }
}
