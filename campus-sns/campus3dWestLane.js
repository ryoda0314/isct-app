// From the front steps of West 1 to the 70th Anniversary Auditorium.
// IMG_1382.MOV 237.327–257.1, reverse views in IMG_0727.MOV 92.477.
// Metres in the same promenade frame as the upper lawn.
import { toLngLat, toXY } from "./campusCoordinates.js";
import { westShoulder } from "./campus3dWestGrade.js";
import { westStair } from "./campus3dWestStair.js";
import { westFan } from "./campus3dWestFan.js";

// Centre lines at the underside of the rounded caps. A straight part
// behind the lawn and a short curve where the road meets the crossing.
// The first and last anchors are visible in 238.433 and 263.633.
const posts=[
  [31.75,-68.60],[33.68,-68.60],[35.63,-68.62],[37.55,-68.63],
  [39.44,-68.64],[41.41,-68.65],[43.31,-68.66],[45.23,-68.67],
  [47.12,-68.67],[49.08,-68.68],[50.95,-68.69],[52.82,-68.69],
  [54.68,-68.69],[56.72,-68.68],[58.66,-68.66],[60.79,-68.61],
  [62.79,-68.59],[64.83,-68.58],[66.71,-68.66],[68.69,-69.09],
  [70.59,-69.69],[72.48,-70.32]
];
const oldPosts=[
  [32.034,-68.172],[35.433,-68.379],[38.844,-68.578],[42.243,-68.785],
  [45.653,-68.993],[49.053,-69.191],[52.463,-69.399],[55.863,-69.597],
  [59.273,-69.805],[62.673,-70.003],[66.072,-70.209],[69.483,-70.408]
];

export function westLane(out,point,fixture) {
  const ix=new Map(out.map((f,i)=>[f.id,i]));
  const get=id=>out[ix.get(id)];
  const at=(ll,a,o)=>{
    if(!ll)return false;
    const [x,y]=toXY(ll),[u,v]=point(a,o);
    return Math.hypot(x-u,y-v)<.025;
  };
  const exit=get("w1st-exit");
  if(exit?.type!=="stairs" || exit.width!==.85 || !at(exit.coords[0],29.647,-75.608)
    || !at(exit.coords.at(-1),27.34,-75.599))return;

  // These walkable floors already have the right heights. Using the
  // guide line above the nosings added a phantom riser on both landings.
  for(const name of ["s1","s2","su","n1","n2","nu","top","exit"]){
    const f=get("w1st-"+name);
    if(f?.type==="stairs" && f.material==="checker" && f.walkTreads==null)
      out[ix.get(f.id)]={...f,walkTreads:true,westChecks:true};
  }
  const lane=get("survey-hall-west-lane"),verge=get("rd-h-west-verge");
  if(!lane?.terrainOnly || !lane.sections || !at(lane.coords[0],26.388,-76.088) ||
    !at(verge?.coords[1],29.862,-68.566))return;
  const ll=(a,o)=>toLngLat(point(a,o));
  westShoulder((key,inner,outer)=>{
    const id="deck-lower-grade-"+key;
    if(ix.has(id))return;
    const rows=inner.concat(outer.reverse());
    out.push({id,type:"surface",kind:"road",name:"西1号館前の車道と芝生の境の地盤",
      coords:rows.map(([a,d])=>ll(a,-d)),grade:rows.map(q=>28+.01*q[2]),
      terrainOnly:true,sections:true,groundBlend:.44});
  });
  const patch=(f,values)=>{ out[ix.get(f.id)]={...f,...values}; };
  const place=f=>{ if(!ix.has(f.id))out.push(f); };
  westStair({get,at,ll,place,patch,fixture});
  westFan({get,at,ll,patch,place});

  // The surveyed lower road reaches under the raised granite apron.
  // Give the apron itself the elevation of its terrace, so that the
  // walking surface at the first step agrees with the visible paving.
  const tile=get("w1st-pave"),apron=get("w1st-g-apron");
  if(apron?.elev===23.92 && tile?.kind==="tile" && !tile.grade && !tile.paving &&
      tile.coords.length===4 && at(tile.coords[0],23.172,-82.714) &&
      at(tile.coords[2],33.786,-79.198))
    patch(tile,{grade:tile.coords.map(()=>apron.elev),paving:"stoneCourse",pavingBearing:7.9});

  // North of the first crossing there are five distinct stems on the
  // lawn side. Keep the original three tree IDs and species. A sixth
  // tree, south of the crossing, is also visible from the upper path.
  const trunk=(id,a,o,height,crown,trunkDiameter,laneTree,original)=>{
    const f=get(id);
    const shape={coords:[ll(a,o)],height,crown,trunkDiameter,laneTree};
    if(original){
      const [x,y,h,w,kind]=original;
      if(f?.kind===kind && f.type==="tree" && f.height===h && f.crown===w &&
         !f.trunkDiameter && f.coords.length===1 && at(f.coords[0],x,y))
        patch(f,shape);
    }else{
      const [x,y]=point(a,o);
      if(out.some(t=>{
        if(t.type!=="tree")return false;
        const [u,v]=toXY(t.coords[0]);
        return Math.hypot(x-u,y-v)<1.25;
      }))return;
      place({id,type:"tree",name:"西の車道に面した芝生の木",kind:"broad",...shape});
    }
  };
  trunk("rd-h-lawn-tree-3",23.07,-64.89,6.18,9.7,.49,"south",[24.363,-65.975,6.2,6.7,"broad"]);
  trunk("rd-h-lawn-tree-2",34.37,-64.91,6.98,10.5,.60,"crossing",[35.392,-66.491,7.3,8.8,"cherry"]);
  trunk("rd-h-lawn-tree-1",65.98,-64.78,9.03,11.2,.72,"arch",[66.784,-65.803,9.3,9.1,"cherry"]);
  trunk("deck-lane-east-1",53.77,-65.23,6.62,10.7,.50,"lamp");
  trunk("deck-lane-east-2",60.19,-64.90,8.80,10.5,.57,"middle");
  trunk("deck-lane-east-4",73.18,-64.84,6.86,8.8,.40,"end");
  // The trunks grow from the lower soil bed, not at the level of
  // the rail. The apparent stems above it are forks of these two.
  trunk("w9-tree-10",35.75,-78.285,10.61,11.7,.979,"crook",[51.29,-80.11,7.3,3.5,"broad"]);
  trunk("w9-tree-11",46.83,-78.256,10.15,11.3,.928,"split",[47.91,-75.492,7.8,4.5,"broad"]);
  trunk("w1st-cherry-s",21.195,-78.977,9.61,10.9,.878,"lean",[22.287,-77.712,7.5,9,"cherry"]);

  // Locate the poles using the bases at 244.633–247.633 and
  // 257.100–263.633. The luminaire dimensions are estimates.
  for(const [i,a,o] of [[1,49.26,-66.35],[2,72.99,-67.78]])
    place(fixture("deck-lane-lamp-"+i,"西の車道の街灯","laneLamp",a,o,.174,.174,5.01));
  for(const [i,a,o] of [[1,29.80,-74.99],[2,27.19,-74.98]]){
    const f=get("w1st-bollard-"+i);
    if(f?.height===.85 && f.material==="stone" && f.coords.length===8 && at(f.groundRef,a,o))
      patch(f,fixture(f.id,f.name,"lanePicket",a,o,.173,.173,.85));
  }

  const road=get("rd-wr-road-n");
  const original=oldPosts.map((_,i)=>get("rd-h-road-bollard-"+(i+7)));
  // Spare the unobserved row south of the steps and any hand edits.
  if(road?.coords.length===10 && verge.coords.length===10 &&
     at(road.coords[2],29.862,-68.566) && at(road.coords[3],70.61,-71.003) &&
     at(verge.coords[2],70.612,-70.994) && at(verge.coords[7],70.731,-69.65) &&
     oldPosts.every(([a,o],i)=>{
       const f=original[i];
       return f?.height===.43 && f.material==="stone" && f.dome?.half===.17 &&
         f.coords.length===8 && at(f.groundRef,a,o) && at(f.dome.coords?.[0],a,o) &&
         f.coords.every(p=>{
           const [x,y]=toXY(p),[u,v]=point(a,o);
           return Math.abs(Math.hypot(x-u,y-v)-.17)<.021;
         });
     })) {
    const shoulder=[0,3,7,12,15,17,18,19,20,21].map(i=>posts[i]);
    const street=shoulder.map(([a,o])=>ll(a,o-.244));
    const grass=shoulder.map(([a,o])=>ll(a,o+1.065));
    const v=verge.coords,r=road.coords;
    const outer=[...street,v[3]];
    patch(road,{coords:[...r.slice(0,3),...outer,...r.slice(4)],
      wornLane:road.paving==="campusAsphalt"});
    patch(verge,{paving:"walkBond",pavingBearing:7.9,laneStrip:true,
      coords:[v[0],v[1],...outer,...v.slice(4,7),...grass.reverse(),v[8],v[9]]});
    const existing=new Map(original.map((f,i)=>[Math.round(i*21/11),f]));
    posts.forEach(([a,o],i)=>{
      const old=existing.get(i);
      const id=old?.id??"deck-lane-post-"+i;
      const post=fixture(id,"西の車道の芝生側の丸い車止め","lanePost",a,o,.31,.31,.425,0);
      post.westLanePost=i+1;
      if(old)out[ix.get(id)]=post;
      else place(post);
    });
  }
  // Low planting at the ends of the east row. Separate the open
  // spaces beneath the trees from the clipped shrubs by the lamps.
  const beds=[
    [65.95,-63.92,1.0,.61,.61],[68.09,-63.59,.71,.46,.51],
    [70.51,-66.76,1.09,.70,.87],[72.17,-66.47,.88,.66,.71],
    [73.87,-68.03,1.25,1.06,1.02],[74.58,-66.84,1.31,.83,.91]
  ];
  for(const [i,[a,o,w,d,height]] of beds.entries())
    place({id:"deck-lane-bush-"+i,type:"surface",kind:"shrubs",laneBed:"clump",height,
      name:"芝生の木の下の低木",coords:Array.from({length:9},(_,j)=>{
        const t=j*2*Math.PI/9;
        return ll(a+w*Math.cos(t),o+d*Math.sin(t));
      })});
  const mark=(id,a,o,b,p,start,end,width)=>{
    const f=get(id);
    if(!f || f.coords.length!==2 || !at(f.coords[0],a,o) || !at(f.coords[1],b,p))return;
    if(f.kind==="stop" && f.width==null || f.type==="crosswalk" && f.width===width)
      patch(f,{coords:[ll(...start),ll(...end)]});
  };
  mark("rd-wr-stop0",32.378,-72.232,32.554,-70.237,[31.675,-72.015],[31.693,-69.205]);
  mark("rd-wr-stop3",67.797,-76.744,68.632,-73.635,[67.57,-76.28],[68.312,-73.37]);
  mark("rd-wr-x1",29.182,-74.52,29.159,-68.468,[28.48,-75.024],[28.50,-68.74],2.2);
  // 263.633 shows seven bars, fanning slightly with the bend.
  mark("rd-wr-x2",73.66,-78.17,74.54,-71.823,[73.61,-78.016],[74.973,-71.852],7);

  const rail=get("w9-rail-se");
  if(rail?.kind==="rail" && rail.height===1.1 && rail.coords.length===2 &&
      at(rail.coords[0],62.18,-76.943) && at(rail.coords[1],62.196,-73.847)){
    // Approximate the one post hidden by the tree, near a = 51.5.
    // The last four turn along the edge of the stair in 257–263 s.
    const centres=[
      [30.38,-75.37],[33.53,-75.40],[36.53,-75.39],[39.41,-75.36],
      [42.48,-75.33],[45.5,-75.32],[48.57,-75.32],[51.54,-75.30],
      [54.5,-75.26],[57.55,-75.21],[60.52,-75.16],
      [63.61,-75.71],[66.52,-76.68],[68.12,-77.31]
    ];
    patch(rail,{name:"西1号館から西9号館東階段に沿う三段の防護柵",
      height:.898,bars:3,thickness:.174,laneGuard:true,
      coords:centres.map(([a,o])=>ll(a,o))});
    for(const [id,a,o,h] of [["w9-hedge-bank-n",34.096,-75.75,.436],
      ["w1st-hedge-n",29.746,-75.457,.145]]){
      const bed=get(id);
      if(bed?.kind==="hedge" && bed.height===.9 && at(bed.coords[0],a,o))
        patch(bed,{height:h,thickness:.396,laneBed:h>.2?"bank":"stair"});
    }
    const bed=get("w1st-planter-n");
    if(bed?.height===.2 && bed.material==="concrete" && bed.coords.length===4 &&
        at(bed.groundRef,31.895,-74.741) && at(bed.coords[0],29.640,-75.735))
      patch(bed,{lanePlanter:true});
  }
  for(const [i,a,o,w,d,rot] of [[1,60.13,-74.774,.573,.283,-.08],
    [2,69.056,-77.086,.303,.298,-.35]]){
    const u=Math.cos(rot),v=Math.sin(rot);
    place({id:"deck-lane-drain-"+i,type:"surface",kind:"slab",roadInset:"grate",channelLift:i===1?.038:0,
      name:"西9号館東の側溝の格子",coords:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>
        ll(a+.5*(s*w*u-t*d*v),o+.5*(s*w*v+t*d*u)))});
  }
  place({id:"deck-lane-hatch",name:"西の車道の三連点検蓋",type:"surface",kind:"slab",
    roadInset:"laneHatch",coords:[[41.684,-73.913],[44.033,-73.869],
      [44.012,-72.764],[41.663,-72.808]].map(([a,o])=>ll(a,o))});
}
