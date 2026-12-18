// Southern mouth of the Ishikawadai underpass in the coordinate system
// of ELSI-1. Coordinates trace the crowns in 09LD4676-lp. The centre
// of the sloping roadway remains the authored "ud-cut-s" alignment.
export const southLip=[
  [9.54,28.39],[10.34,26.717],[11.52,25.59],[12.28,24.70],[13.04,23.91],
  [14.56,22.78],[16.08,21.83],[17.6,21.01],[19.12,20.33],[20.64,19.72],
  [21.4,19.44],[22.16,19.28],[23.05,19.22],[34.045,19.203]
];
export const northLip=[
  [15.93,30.81],[16.07,30.21],[16.9,29.27],[19.33,27.47],
  [22.2,26.29],[25.69,26.114],[29.4,26.088],[34.20,26.021]
];
export const crest=31.562;

export function sevenCut(list,key,ll,changes,added,road){
  const targets=["ig-entry-apron","ud-cut-wall-s","ud-cut-wall-n","ud-cut-s","ud-tunnel"];
  const items=targets.map(id=>list.find(f=>f.id===id));
  const keys=[[-1785501869],[-972236211],[1065945786],[404097069,-1721530533],[1673210886]];
  if(!items.every((f,i)=>f && keys[i].includes(key(f))) ||
      list.some(f=>f.id?.startsWith("elsi-apron-") || targets.includes(f.host)))return false;
  const [apron,south,north,slope,tunnel]=items;
  // Keep the real roadway and its retaining prism. Give the buried
  // section the same concrete finish as the surveyed coping above it.
  changes.set(slope,{...slope,sevenLining:true});
  changes.set(tunnel,{...tunnel,sevenLining:true});
  const line=list.find(f=>f.id==="ud-line-s");
  if(line && key(line)===-878582681 && !list.some(f=>f.host===line.id)){
    changes.set(line,{...line,coords:[...line.coords.slice(0,6),ll(29.33,22.41),
      ll(31.47,22.56),ll(32.47,22.733),ll(34.025,23.149)]});
  }
  const wall=(f,profile,h)=>changes.set(f,{...f,crest:h,height:1.174,
    thickness:.386,coords:profile.map(([x,t])=>ll(x,t))});
  wall(south,southLip,crest);
  wall(north,northLip,31.542);
  // The high apron ended ~1.6 m short of the wall. A pocket of the
  // interpolated DEM remained between it and the cut, up to 0.55 m
  // lower than both the lane and the original paving.
  const outer=[
    [6.484,28.683,30.327],[9.354,28.458,30.339],
    ...southLip.slice(1).map(([x,t])=>[x-.041,t-.067,30.337+Math.min(.07,(x-10)*.003)]),
    [35.02,19.136,30.403],[35.02,18.237,30.41],[35.02,16.62,30.414],
    [35.02,14.53,30.449],[35.02,12.75,30.451],[35.02,11.715,30.448]
  ];
  changes.set(apron,{...apron,
    coords:[...apron.coords.slice(0,2),...outer.map(([x,t])=>ll(x,t)),apron.coords.at(-1)],
    grade:[...apron.grade.slice(0,2),...outer.map(q=>q[2]),apron.grade.at(-1)]
  });
  // Separate the approach into strips. Ear-clipping a single concave
  // outline made the grade change abruptly on two nearly flat edges.
  const strip=(id,rows)=>{
    const path=rows.map(([x,t,h])=>[x,t,h])
      .concat(rows.map(([x,,,u,k])=>[x,u,k]).reverse());
    added.push({...road,id:"elsi-apron-"+id,name:"石川台7号館前の擁壁の東端",
      coords:path.map(([x,t])=>ll(x,t)),grade:path.map(q=>q[2])});
  };
  strip("east",[[35.02,18.237,30.41,19.136,30.403],[37.72,18.237,30.404,19.136,30.402],
    [40.33,18.237,30.395,19.136,30.406],[42.4,18.237,30.414,19.136,30.401],
    [46.51,18.237,30.441,19.136,30.411],[48.34,18.237,30.441,19.136,30.418],
    [49.99,18.237,30.441,19.136,30.437]]);
  // Join the last 10 cm of the original 6.05 m carriageway at its
  // actual upper level. There must be no kerb at the centre line.
  strip("cut",[[32.374,19.284,30.329,25.256,30.325],
    [33.116,19.275,30.354,25.256,30.344],[34.004,19.136,30.407,25.256,30.363],
    [35.02,19.136,30.403,25.256,30.377],[37.72,19.136,30.402,25.256,30.411],
    [40.33,19.136,30.406,25.256,30.447]]);
  // Carry the asphalt past the old boundary at x=40.33. End the
  // crossfall against the gutter, then blend back to the parking wall.
  const forecourt=[
    [40.33,30.406,30.413,30.422],[42.4,30.401,30.385,30.439],
    [44.4,30.408,30.382,30.438],[46.51,30.411,30.389,30.438],
    [48.34,30.418,30.395,30.438],[49.99,30.437,30.437,30.438]
  ];
  strip("inlet",forecourt.map(([x,h,k])=>[x,19.136,h,20.245,k]));
  strip("outlet",forecourt.map(([x,,k,p])=>[x,20.245,k,21.49,p]));
  // The gratings need exactly the same height planes as Walk.
  return [changes.get(apron),...added.filter(f=>f.id.startsWith("elsi-apron-"))];
}
