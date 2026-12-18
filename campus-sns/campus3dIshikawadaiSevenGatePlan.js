// Ishikawadai service gate, opposite the west lobby of ELSI-1.
// Coordinates are in the sevenXY frame. The two thresholds differ by
// 6.85 degrees. The opening is east of the zebra crossing, not on it.
// IMG_0729 50.94, 51.18, 51.35, 52.28, 52.74, 53.36
// IMG_1139 22.49, 23.24, 24.62, 25.96, 26.97, 28.46, 31.35.
const angle=6.85*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
export const gateST=(u,v)=>[6.594+c*u+s*v,28.579-s*u+c*v];
export const gatePitch=.816,gateDepth=.515;
export const gatePosts=[...[-2,-1,0,1,2].map(i=>[i*gatePitch,0]),
  ...[-1.5,-.5,.5,1.5].map(i=>[i*gatePitch,-gateDepth])];
export const gateWalls={
  "ig-wall-w":[-4.98,-2.533,.607,1.383,2.046],
  "ig-pillar-e":[2.502,2.991,-.318,1.372,2.013],
  "ig-mapwall":[-7.532,-5.055,.848,1.263,2.196]
};
// Inclined interpretation boards beside three separate stone groups.
// Dimensions and azimuths are estimates. The small type is unreadable.
export const exhibits=[
  [3.138,26.237,30.329,.82,.468,57],
  [2.202,22.134,30.363,.773,.429,43],
  [1.751,16.475,30.398,.609,.423,42]
];
export const gateSigns={
  "ig-standsign":[6.923,26.613,30.333,.408,.259,1.199,2.5],
  "ig-yellow-stand":[6.276,26.389,30.334,.761,.435,.69,2.8]
};
// Top and toe of the retaining edge. The west service lane stays
// over a metre above the public lane near the plant room.
export const verge=[
  [-1.791,30.596,30.43,30.292],[-2.702,27,30.28,29.938],
  [-3.034,23.42,30.318,29.681],[-3.78,17.184,30.37,29.441],
  [-4.468,12.25,30.405,29.27],[-5.637,6.67,30.199,29.104],
  [-6.397,3.03,30.086,28.994],[-8.604,1.463,30.013,28.951]
];
const guard={
  "ig-wall-w":1560160117,"ig-mapwall":-1099688209,"ig-pillar-e":-1755316044,
  "ig-sign":-1362835879,"ig-map":486298660,"ig-directory":1142985239,
  "ig-fence-w":-685416140,"ig-fence-e":-938986000,
  "ig-bollards":[1187052911,-1253445447],"ig-standsign":1757695558,
  "ig-yellow-stand":[-1069621646,-1171971544],
  "ig-tree-9":1726561283,"ig-tree-10":-64117060,
  "film-ig-manhole":[-1110428351,501610817],
  "sg-crossing-s-walk":[926534842,1812082276],
  "sg-crossing-s-gutter":[-236286905,408921713],
  "sg-road-formation":-103360328
};
export function gateApproach(list,key,ll,rect,changes,added,ref,cut) {
  if(!cut)return;
  const originals=new Map();
  for(const f of list){
    if(Object.hasOwn(guard,f.host) || /^(elsi-gate-|elsi-specimen-)/.test(f.id))return;
    if(Object.hasOwn(guard,f.id))originals.set(f.id,f);
  }
  for(const [id,v] of Object.entries(guard)){
    const f=originals.get(id);
    if(!f || !(Array.isArray(v)?v:[v]).includes(key(f)))return;
  }
  const get=id=>originals.get(id);
  const set=(id,obj)=>changes.set(get(id),{...get(id),...obj});
  const P=(u,v)=>ll(...gateST(u,v));
  const span=(a,b,d,e)=>[P(a,d),P(b,d),P(b,e),P(a,e)];
  const solid=(id,name,coords,height)=>({id,name,type:"building",coords,
    height,seven:"gate",groundRef:ref});

  // Share the apron triangulation exactly. The bridge over the underpass
  // is separate. A DEM sample in its eastern half is on the lower road.
  const apron=cut[0],walk=get("sg-crossing-s-walk"),gutter=get("sg-crossing-s-gutter");
  const width=[-2.664,2.24,6.51,9.364];
  const seam=width.map(x=>ll(x,30.427-.017*x));
  // The stripe, gutter and curb do not run parallel to the terrace.
  // Resolve their angle from the 21.47–23.24 s sequence (IMG_1139).
  // Keep the north crosswalk and the tunnel slab fixed.
  const carriage=list.find(f=>f.id==="sg-crossing-carriage");
  const paint=list.find(f=>f.id==="sg-carriage-edge-s2");
  const edgeFit=carriage && key(carriage)===-730319398 && paint && key(paint)===-1769908647 &&
    !list.some(f=>f.host===carriage.id || f.host===paint.id);
  const street=(x,r=0)=>ll(x,(edgeFit && x>1.38?33.434-.108*x:33.147-.017*x)+r);
  const bridgeZ=[30.42,30.438,30.485,30.514];
  const approach=width.map(x=>ll(x,29.566-.017*x));
  const heights=[30.313,30.366,30.413,30.483];
  set(walk.id,{coords:apron.coords.slice(0,4).concat(approach.slice().reverse()),
    grade:apron.grade.slice(0,4).concat(heights.slice().reverse()),sections:true});
  // The top of the road deck above the tunnel is 7 cm higher at
  // the east jamb. Ease the transition on both sides of the seam.
  added.push({...walk,id:"elsi-gate-sill",name:"東門柱と公道上面の取り合い",
    coords:approach.concat(seam.slice().reverse()),sections:true,
    grade:heights.concat(bridgeZ.slice().reverse())});
  const ends=edgeFit?[-2.664,1.125,1.756,2.24,6.51,9.364]:width;
  const seamZ=a=>a<2.24?bridgeZ[0]+(bridgeZ[1]-bridgeZ[0])*(a-width[0])/(2.24-width[0]):
    bridgeZ[width.indexOf(a)];
  added.push({...walk,id:"elsi-gate-pavement",name:"石川台通用門前の横断歩道から門柱への歩道",
    coords:ends.map(x=>ll(x,30.427-.017*x)).concat(ends.map(a=>street(a)).reverse()),sections:true,
    grade:ends.map(seamZ).concat(ends.map(()=>30.455))});
  if(edgeFit){
    const across=ends.map(x=>street(x,.392));
    const strip=[gutter.coords[0],...ends.map(x=>street(x)),...across.slice().reverse(),gutter.coords[3]];
    set(gutter.id,{coords:strip,grade:strip.map(()=>30.46),sections:true});
    // A pavingHost clips paint to the upper deck only. Do not assign
    // a ground grade over the centre of the underpass.
    changes.set(carriage,{...carriage,coords:[carriage.coords[0],...across,...carriage.coords.slice(1)]});
    const stripe=x=>ll(x,34.738-.087*x);
    changes.set(paint,{...paint,coords:[stripe(1.133),stripe(4.061)],width:.143});
    const mark=(id,name,coords,width)=>added.push({...paint,id:"elsi-gate-"+id,name,coords,width});
    mark("elbow","通用門正面 白線の曲がり",[stripe(5.222),stripe(7.429)],.137);
    mark("bar","通用門正面 車道を横切る短い白線",[stripe(5.227),ll(5.362,36.113)],.144);
    mark("line","石川台通路の上の公道の外側線",[stripe(7.463),ll(9.998,33.845),paint.coords[1]],.084);
  }else set(gutter.id,{coords:[gutter.coords[0],street(9.364),ll(9.365,33.375),gutter.coords[3]]});
  // The public lane drops past the higher lane on the west side
  // of the entrance. Tie its north end into the existing street deck.
  const edge=[
    [-6.68,-2.664,33.19,30.455,30.455],[-6.69,-2.664,30.82,30.33,30.434],
    [-8.69,-2.763,29.238,30.06,30.241],[-9.26,-2.942,27.03,29.848,29.957],
    [-10.067,-3.297,24.1,29.726,29.749],[-10.52,-3.869,19.07,29.515,29.565],
    [-11.206,-4.457,14.25,29.347,29.371],[-11.764,-5.065,10.25,29.191,29.209],
    [-12.274,-5.757,6.979,29.108,29.155],[-12.63,-6.445,4.22,28.991,29.063],
    [-12.909,-8.724,1.488,28.925,28.981],[-12.93,-8.968,.217,28.906,28.946]
  ];
  added.push({...walk,id:"elsi-gate-alley",name:"石川台通用門西側の公道",sections:true,
    coords:edge.map(([a,,t])=>ll(a,t)).concat(edge.map(([,b,t])=>ll(b,t)).reverse()),
    grade:edge.map(q=>q[3]).concat(edge.map(q=>q[4]).reverse())});
  // Bolt sockets and both door tracks sit on the finished asphalt.
  const posts=get("ig-bollards");
  set(posts.id,{coords:gatePosts.map(([u,v])=>P(u,v)),height:.692,thickness:.116,
    gateZ:[30.327,30.326,30.327,30.33,30.334,30.328,30.33,30.33,30.331]});
  for(const [id,[a,b,d,e,h]] of Object.entries(gateWalls)){
    changes.set(get(id),solid(id,get(id).name,span(a,b,d,e),h));
  }
  // The return follows the retaining edge south, leaving the lower
  // public alley on the west open (0729 43.40 and 43.97).
  set("ig-fence-w",{coords:verge.map(([x,t])=>ll(x,t)),railZ:verge.map(q=>q[2]+.081)});
  // The front rail stands on the bridge *above* the tunnel mouth.
  // Looking up the terrain at its midpoint would put bars in the tunnel.
  const east=get("ig-fence-e"),corner=ll(16.534,30.923);
  added.push({...east,id:"elsi-gate-rail",coords:[P(2.946,1.336),
    ll(9.742,30.359),ll(14.252,30.368),corner],groundRef:ll(4.37,31.242),rim:true});
  set(east.id,{coords:[corner,east.coords.at(-1)]});
  // Upper corners and the four sides of each panel from 0729
  // 43.40, 43.97, 44.77 and 45.99. Share the adjoining walls' datum.
  const board=(id,u,v,z,width,height)=>set(id,{coords:[P(u,v)],bearing:13.573,
    elev:30.33,z,width,height,gateBoard:true,rules:[],lines:[]});
  board("ig-sign",-3.466,1.407,1.053,.945,.756);
  board("ig-map",-5.811,1.304,.695,1.431,1.406);
  board("ig-directory",-6.995,1.304,.695,.933,1.406);
  for(const [id,[x,t,,w,d,h]] of Object.entries(gateSigns)){
    changes.set(get(id),solid(id,get(id).name,rect(x-w/2,x+w/2,t-d/2,t+d/2),h));
  }
  // Both covers are in the same frame in IMG_1139 28.46 and IMG_0729 53.36.
  const lid=get("film-ig-manhole");
  added.push({...lid,id:"elsi-gate-grate",name:"門前の排水溝",roadInset:"grate",
    coords:span(-4.961,2.165,1.513,1.714)});
  added.push({...lid,id:"elsi-gate-tracks",name:"引戸の戸車溝と敷居",roadInset:"gateTracks",
    coords:span(-2.538,2.509,.482,1.219)});
  const cover=(x,t,r)=>rect(x-r,x+r,t-r,t+r);
  set(lid.id,{coords:cover(4.793,24.808,.327)});
  added.push({...lid,id:"elsi-gate-cover",coords:cover(5.624,22.229,.313)});
  set("ig-tree-9",{coords:[ll(1.396,26.784)],crown:8.765,trunkDiameter:.416,fallDelay:14});
  set("ig-tree-10",{coords:[ll(.79,16.938)],crown:6.22,trunkDiameter:.343,fallDelay:11});
  added.push({...get("ig-tree-10"),id:"elsi-gate-central",coords:[ll(.985,21.789)],height:7.629,crown:6.16,trunkDiameter:.326,fallDelay:15},
    ...[[1.711,32.707,.158,4.081,2.37],[-2.466,31.458,.111,3.718,1.927]].map(([x,t,trunkDiameter,height,crown],j)=>({
      id:"elsi-gate-road-tree"+(j?"-w":""),type:"tree",kind:"broad",name:"通用門脇の街路樹",
      coords:[ll(x,t)],trunkDiameter,height,crown,fallDelay:16,gateTree:true})));
  // Three compact areas of ground cover, open between the stones.
  const shrub=(key,height,points)=>added.push({type:"surface",kind:"shrubs",height,
    id:"elsi-gate-shrub-"+key,name:"石川台7号館の下草",coords:points.map(([x,t])=>ll(x,t))});
  shrub("north",.442,[[-.96,26.739],[.334,25.584],[2.416,25.273],[3.531,26.13],
    [3.898,27.743],[3.476,29.352],[-1.469,29.724]]);
  shrub("middle",.387,[[-.165,20.626],[1.364,20.08],[2.883,21.51],[2.748,22.85],
    [1.109,23.777],[-.236,23.786]]);
  shrub("south",.354,[[-.45,15.228],[1.311,14.965],[2.14,16.117],[1.901,17.385],
    [.677,17.95],[-.535,17.42]]);
  shrub("fence",1.177,[[-3.567,14.575],[-3.019,14.5],[-1.818,20.717],[-.968,27.811],
    [-.296,29.872],[-1.847,29.748],[-2.988,23.18]]);
  added.push(solid("elsi-gate-bank","7号館西側の擁壁と木立",rect(-8.609,-.509,1.457,30.595),11.991));
  added.push({...solid("elsi-gate-utilities","石川台通用門前の電柱と道路標識",
    rect(-10.816,18.042,-.233,39.827),11.492),edgeFit});
  // The hedge starts beyond the leaf of the rail in IMG_0729 45.99.
  shrub("bridge",.793,[[13.014,30.623],[17.811,30.607],[17.968,31.319],[13.174,31.205]]);
  for(const [i,[x,t]] of exhibits.entries()){
    added.push(solid("elsi-specimen-"+i,"石川台7号館前の石と解説板",rect(x-1.276,x+.587,t-.819,t+.724),.895));
  }
}
