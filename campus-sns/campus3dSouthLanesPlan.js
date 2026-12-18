// Ground plane of the two service lanes between S1 and S8. The two
// approach views s7v1-4 and s8view1 constrain the westward sightline.
// Returns in 09LD4665/4666 fix the ends of planted strips and cycle rows.
// Individual bike positions, canopy radii and unmeasured colours are estimates.
// Distances on the South 4 frame; never bake photographs into the surfaces.
export function southLanes(groups,changes,added,ll,bounds,rect){
  const live=name=>changes.get(groups.get(name+"-main"))?.southDistrict===name;
  let owner;
  const add=(k,part)=>{
    const id=owner+"-lane-"+k;
    if(!groups.has(id))added.push({id,...part});
  };
  // No grade on a finish. Preserve the existing road elevation, thresholds,
  // storm falls and stairs. Paint the bedding in a lower layer than shrubs.
  const finish=(id,a,b,c,d,paving,light,dark="#464240",kind="redbrick")=>{
    add(id,{type:"surface",name:"南地区の舗装",coords:bounds(a,b,c,d),kind,
      paving,pavingBearing:97.7,storePaving:{light,dark}});
  };
  const path=(id,a,b,c,d,tone)=>finish(id,a,b,c,d,"walkBond",tone);
  const strip=(id,a,b,c,d)=>finish(id,a,b,c,d,"apronConcrete","#afa99a","#545456","walk");
  const solid=(id,x,t,len,w,h,angle=0,flags={})=>add(id,{
    type:"building",height:h,coords:rect(x,t,len,w,angle),groundRef:ll(x,t),...flags
  });
  const detail=(id,kind,x,t,l,w,h,angle=0)=>solid(id,x,t,l,w,h,angle,{
    precinctPart:true,southLane:{kind,x,t,l,w,h,angle},
    ...(kind==="lantern"?{laneHead:ll(x-.415*Math.sin(angle),t+.415*Math.cos(angle))}:{})
  });
  // Follow the hard edge with the curb itself. A body can step on its
  // lip but not pass through a shoulder-high hedge.
  const bed=(id,h,points)=>{
    const coords=points.map(p=>ll(...p));
    add(id,{type:"surface",name:"南地区の低木",kind:"shrubs",courtShrubs:true,coords,height:h});
    add(id+"-lip",{type:"wall",kind:"concrete",name:"植え込み縁石",
      coords:coords.concat([coords[0]]),height:.123,thickness:.105});
    if(h>.591)add(id+"-body",{type:"building",precinctPart:true,
      coords,height:h,groundRef:coords[0]});
  };
  const tree=(id,x,t,height,crown)=>add(id,{
    type:"tree",name:"南地区の広葉樹",kind:"broad",height,crown,coords:[ll(x,t)]
  });
  const hatch=(id,x,t,r=.297)=>detail(id,"lid",x,t,r*2,r*2,.012);
  const lamp=(id,x,t,h,angle=0)=>detail(id,"lantern",x,t,.147,.158,h,angle);
  const rail=(id,x,t,len,angle=0)=>detail(id,"rail",x,t,len,.064,1.008,angle);

  if(live("s8")){
    owner="s8";
    // DSCN1999 & DSCN2000, looking through the screen. A narrow tongue of
    // asphalt remains clear in front of the two leaves at t=-185.46.
    bed("nw",.687,[[-14.53,-174.72],[-8.67,-174.75],[-8.55,-182.77],
      [-8.86,-183.866],[-13.03,-183.97],[-14.01,-183.26],[-14.648,-180.14]]);
    tree("west",-12.244,-178.785,5.912,5.943);
    bed("sw",.766,[[-8.51,-186.914],[-7.083,-189.443],[-6.166,-190.315],[-6.103,-192.056],
      [-12.417,-192.275],[-13.255,-191.768],[-13.502,-187.421],[-12.778,-186.996]]);
    strip("threshold",-8.973,-7.895,-186.853,-183.94);
    bed("front",.774,[[29.466,-170.894],[43.815,-170.912],[43.78,-169.82],
      [43.244,-169.401],[30.113,-169.381],[29.449,-169.75]]);
    lamp("lamp",41.385,-169.709,3.915);
    strip("sill",3.36,19.7,-171.05,-170.662);
    strip("sill-e",28.378,29.389,-171.06,-170.25);
    strip("gully",29.38,44.222,-169.345,-169.117);
    hatch("water",35.893,-168.22,.293);
    hatch("access",40.796,-168.463,.173);
    hatch("drain",17.163,-167.418,.27);
  }
  if(live("s7")){
    owner="s7";
    bed("porch",.402,[[-21.58,-165.933],[-6.198,-165.933],[-6.384,-166.433],
      [-7.535,-166.681],[-21.35,-166.555]]);
    lamp("west-light",-21.028,-166.497,3.673,Math.PI);
    strip("lip",3.544,13.765,-166.056,-165.735);
    path("airlock",-5.991,3.625,-167.576,-165.731,"#a4897a");
    hatch("court",-7.913,-167.68,.251);
    bed("tree-bed",.647,[[-22.023,-142.493],[-18.797,-142.486],[-18.933,-140.15],
      [-19.58,-139.783],[-21.77,-139.859]]);
    tree("north",-19.364,-141.147,8.609,6.924);
    // Rectangular, open-ended rows in the 0.8–1.1 m height slice.
    // The point cloud constrains these runs, not their exact hardware.
    for(const [i,a,b] of [[0,-17.502,-9.401],[1,2.358,11.483]]){
      const k="bay-"+i;
      strip(k,a-.14,b+.14,-142.579,-139.549);
      rail(k+"-head",(a+b)/2,-139.741,b-a);
      for(const [j,x] of [a,b].entries())rail(k+"-end-"+j,x,-141.043,2.604,Math.PI/2);
    }
    hatch("north-hatch",-4.493,-139.241,.305);
  }
  if(live("se4")){
    owner="se4";
    // Low platform behind the handlebars. Greenery stops before the
    // grey service doors at both ends. Keep the centre drain passable.
    bed("south",.974,[[24.168,-160.669],[36.443,-160.661],
      [36.42,-161.433],[24.333,-161.39]]);
    detail("plinth","plinth",30.215,-161.444,12.196,.248,.296);
    const bikes=[
      [24.592,-162.39,1.694,"#322e30"],[25.6,-162.411,1.634,"#878989"],
      [26.819,-162.458,1.529,"#585b60",true],[27.729,-162.401,1.681,"#334873"],
      [28.59,-162.409,-1.51,"#78797c"],[29.448,-162.473,1.621,"#55575b"],
      [30.708,-162.455,1.772,"#323940",true],[31.63,-162.432,1.735,"#342a31"],
      [32.516,-162.412,1.578,"#85877c"],[33.541,-162.519,1.862,"#594953"],
      [34.547,-162.44,-1.51,"#333a3e",true],[35.548,-162.436,1.678,"#7d887f"]
    ];
    for(const [i,[x,t,a,cycleColor,sport]] of bikes.entries()){
      solid("bike-"+i,x,t,i===4?1.588:1.728,.519,sport?1.012:1.04,a,
        {streetFixture:sport?"southCross":"southCity",cycleColor});
    }
    strip("rack",24.147,36.415,-163.432,-161.356);
    hatch("cover",21.976,-164.473,.271);
    strip("drain",36.485,37.1,-163.471,-160.233);
    bed("tree",.707,[[39.782,-160.694],[41.21,-160.671],[44.746,-160.428],[45.538,-158.015],
      [48.275,-157.921],[48.592,-161.779],[47.444,-163.966],[41.127,-164.235],
      [40.213,-163.943],[39.732,-163.44]]);
    tree("corner",42.41,-162.11,6.486,5.57);
    tree("east",46.747,-160.031,9.311,6.297);
    bed("north",.844,[[16.961,-143.617],[38.574,-143.61],[38.669,-141.621],
      [32.551,-141.596],[24.562,-142.074],[17.34,-142.199]]);
    bed("return",.668,[[39.19,-143.406],[39.237,-141.483],[39.915,-140.533],
      [42.982,-140.162],[45.568,-141.336],[46.944,-143.255],[47.796,-146.87],
      [46.133,-147.118],[44.858,-143.495]]);
    strip("foot",15.255,23.91,-161.049,-160.229);
    strip("service",37.189,39.551,-161.345,-160.188);
  }
  if(live("se4")&&live("s8")){
    path("shared",13.829,48.887,-171.031,-160.192,"#938a81");
    strip("kerb",13.79,14.136,-170.623,-165.71);
  }
  if(live("s8")&&live("s7")){
    owner="s8";
    path("bridge",-8.491,13.838,-171.043,-165.793,"#987e74");
  }
  if(live("s1")){
    owner="s1";
    path("brick",-31.12,27.962,-136.769,-134.618,"#a47f6d");
    path("east",42.582,48.465,-136.782,-134.614,"#a47f6d");
    strip("channel",-31.19,34.403,-137.029,-136.761);
    strip("toe",34.407,42.54,-137.601,-137.328);
    strip("east-lip",42.508,48.489,-137.027,-136.771);
    hatch("hatch",24.294,-139.159);
  }
  if(live("s7")){
    owner="s7";
    // The repeated V2 photo is one observation. The tower, terrace and
    // the three shorter brackets are independently visible in the cloud.
    detail("tower","tower",-37.486,-150.332,4.61,4.61,28.85,.465);
    path("west-pavers",-26.929,-21.825,-165.74,-142.66,"#975f51");
    strip("wall-foot",-22.236,-21.826,-165.74,-159.362);
    strip("west-drain",-27.088,-26.915,-166.184,-142.7);
    bed("west-corner",.62,[[-25.91,-165.626],[-22.127,-165.6],[-22.068,-163.094],
      [-25.634,-163.177],[-26.006,-163.45]]);
    tree("west-end",-24.311,-164.127,3.847,2.571);
  }
  if(live("s8")){
    owner="s8";
    // Existing grass polygons rd-s-g-w2/w3 define the west road edge.
    // Keep the orange parking boxes clear of tree trunks.
    for(const [i,[x,y,h,w]] of [
      [-31.481,-171.774,11.712,6.618],[-28.091,-177.662,13.226,8.17],
      [-28.843,-185.317,10.984,7.96],[-29.367,-193.348,12.44,6.332],
      [-14.27,-216.27,14.395,9.318],[-11.225,-222.961,11.356,7.728],
      [-7.748,-230.247,9.837,6.88]
    ].entries())tree("road-"+i,x,y,h,w);
    bed("screen",.868,[[-32.436,-180.58],[-25.718,-180.149],[-24.822,-183.72],
      [-26.331,-188.21],[-29.937,-188.546],[-32.951,-183.958]]);
    strip("backsill",-5.701,43.924,-192.65,-192.298);
    strip("channel",-5.783,43.815,-193.39,-193.217);
    hatch("pass",17.293,-194.372,.218);
    lamp("service-light",-5.257,-192.565,3.814,Math.PI);
    detail("grating","intake",-2.86,-192.716,3.264,.61,1.286);
  }
  if(live("se1")){
    owner="se1";
    // Service lane ends at the white tank. The yellow marked driveway
    // between the two staircases remains open, as does the west bend.
    finish("grass",-2.317,2.128,-214.99,-205.881,"groundcover","#847d4b","#3b3729","green");
    bed("edge",.423,[[-3.382,-209.758],[-2.322,-211.857],[.296,-214.824],[1.843,-214.924],
      [1.809,-214.026],[.772,-213.82],[-1.44,-211.858],[-2.992,-209.017]]);
    for(const [i,[x,t,h,w]] of [[-3.266,-204.886,3.264,2.494],[-1.353,-209.9,3.284,2.436],
      [.531,-212.735,3.193,2.269],[-4.787,-199.49,5.799,3.09]].entries())
      tree("trim-"+i,x,t,h,w);
    detail("warning","warning",-1.877,-207.857,.567,.14,1.671,-1.149);
    strip("front",4.437,17.348,-216.689,-215.515);
    strip("threshold",4.317,17.364,-216.935,-216.791);
    hatch("lid",10.16,-218.343,.283);
  }
  if(live("s9")){
    owner="s9";
    strip("sill",24.058,29.921,-216.114,-215.555);
    strip("sill-r",42.47,46.37,-216.387,-215.558);
    strip("return",46.643,47.203,-215.542,-197.517);
    hatch("walk",34.453,-218.463,.274);
    hatch("apron",46.597,-219.461,.299);
    hatch("elbow",48.656,-209.141,.195);
  }
}
