// Fixtures along the main deck. The dimensions used for instancing are the
// footprint at walking height. A lamp's shade overhangs its post.
const zinc = "#929997", steel = "#4a4845", ivory = "#eae9e1";
function saucer(m) {
  const n = m.detail ? 18 : 10;
  m.turned(0,0,[[0,.079],[.035,.079],[.052,.074],[2.526,.071],[2.535,.071]],"#595653",n);
  m.turned(0,0,[[2.53,.072],[2.541,.072],[2.544,.064]],steel,n);
  // Three separate bent rods under an open disc (S__47104078, IMG_0494).
  // Leave the daytime reflector in shade. The night layer lights it from below.
  for(let i=0;i<3;i++){
    const t=.27+i*2*Math.PI/3;
    const point=(r,z)=>[r*Math.cos(t),r*Math.sin(t),z];
    m.tube([point(.056,2.532),point(.057,2.563),point(.067,2.584),
      point(.18,2.748),point(.187,2.77),point(.187,2.803)],.0058,"#342f2b",m.detail?5:3);
    if(m.detail)m.turned(...point(.187,0).slice(0,2),[[2.777,.009],[2.803,.013]],"#2e2925",7);
  }
  m.turned(0,0,[[2.793,.241],[2.81,.255],[2.819,.254],[2.844,.134],[2.858,.024]],steel,n);
  m.turned(0,0,[[2.789,.216],[2.796,.235]],"#ada99f",n);
  m.turned(0,0,[[2.783,.061],[2.792,.085]],"#777268",n);
  m.turned(0,0,[[2.803,.255],[2.813,.257]],"#8e8a82",n);
}

function lectern(m) {
  m.tube([[0,-.081,0],[0,-.081,.81],[0,-.064,.852],[0,.013,.91]],.025,zinc);
  const plate=(x,y,z,w,d,h,c)=>{
    const ring=r=>m.rect(x,y,z+r,w,d).map(([a,b,k])=>[a,b,k+b*.48]);
    m.loft([ring(0),ring(h)],c);
  };
  plate(0,0,.902,.45,.283,.026,"#777871");
  plate(0,0,.928,.444,.277,.006,ivory);
  if (!m.detail) return;
  // Silhouette and rules only. The caption cannot be read in the sources.
  plate(-.094,.092,.934,.19,.014,.002,"#777978");
  for(let i=0;i<6;i++) plate(i===5?-.049:0,.05-i*.028,.934,
    i===5?.277:.375,.006,.002,"#b9bab4");
}

// IMG_0727 33.733–39.38. Two plaques on one sloping stone, read
// from the west path. Both faces follow the same plane as the pedestal.
function milestone(m) {
  const z=.755, slope=.197, brass="#b99d67", edge="#736049";
  const ring=(x,y,w,d,h)=>m.rect(x,y,z+h,w,d).map(([u,v,k])=>[u,v,k+slope*v]);
  const bed=(w,d,h)=>m.rect(0,0,h,w,d);
  m.loft([bed(.90,.88,-.148),bed(.90,.88,.071),bed(.875,.855,.089)],"cutGranite:#c8c4bc");
  m.loft([bed(.695,.714,.086),bed(.695,.714,.106),bed(.704,.722,.112),
    ring(0,0,.704,.722,-.006),ring(0,0,.692,.710,0)],
    ["#757373","#a3a0a2","polishedGranite:#b1afb9","polishedGranite:#c4c0c1"]);
  m.loft([ring(0,.092,.535,.398,.001),ring(0,.092,.535,.398,.008),
    ring(0,.092,.49,.355,.014)], [edge,brass]);
  m.face(ring(0,.092,.474,.34,.0142),"#3e3b39");
  m.loft([ring(0,-.227,.524,.166,.001),ring(0,-.227,.524,.166,.005)], [ivory]);
  if(!m.detail)return;
  // Rotate glyph outlines onto the slope. Keep the unreadable print as
  // line lengths, without guessing words or baking camera images.
  const face=Object.create(m), ny=-slope/Math.hypot(1,slope);
  face.vertex=([x,,v],_,mat)=>m.vertex([x,v,z+.016+slope*v],[0,ny,1/Math.hypot(1,slope)],mat);
  const gold="#e0c18a";
  face.text("IEEE MILESTONE",0,0,.233,.186,.018,gold,0);
  face.text("Single-Mode Semiconductor Laser for Long-Wavelength Optical Fiber",0,0,.20,.385,.011,gold,0);
  face.text("Communication, 1978-1983",0,0,.181,.18,.011,gold,0);
  const line=(x,y,w,h,u,c)=>m.face(ring(x,y,w,h,u),c);
  for(const [i,w] of [.409,.423,.417,.433,.416,.403,.286].entries()){
    const y=.15-.021*i;
    for(let j=0;j<6;j++)
      line(-.216+w*(j+.5)/6,y,w/6-.005,.007,.016,gold);
  }
  face.text("October 2025",.006,0,-.004,.104,.011,gold,0);
  face.text("IEEE",.176,0,-.034,.096,.028,gold,0);
  for(const [i,w] of [.341,.144,.38,.422,.403,.278,0,.426,.405,.384,.322].entries())
    if(w)line(i<2 ? 0 : -.215+w/2,-.16-.013*i,w,.004,.006,"#9c9284");
}

function dismount(m) {
  const red="#bd3833", ink="#282e33";
  // Heavy portable foot with two rollers, white sleeve, folded white sign.
  m.turned(0,0,[[0,.192,.166],[.103,.192,.166],[.139,.181,.157]],"#74746e",12);
  m.turned(0,0,[[.139,.139,.121],[.144,.132,.11]],"#494d46");
  m.box(.139,.01,.009,.164,.25,.109,"#74746e");
  if(m.detail) for(const y of [-.081,.081])
    m.tube([[.21,y-.022,.04],[.21,y+.022,.04]],.041,"#4b4337");
  m.turned(0,0,[[.115,.042],[.317,.042]],"#dfdcd1");
  m.turned(0,0,[[.308,.029],[1.161,.029]],zinc);
  m.box(0,-.035,.746,.31,.019,.437,ivory);
  m.box(0,-.046,.756,.295,.005,.417,red);
  m.box(0,-.05,.781,.258,.005,.366,ivory);
  const tube=(p,r,c)=>m.tube(p.map(([x,z])=>[x,-.058,z]),r,c,5);
  for(const k of [-1,1]) {
    tube([[k*.126,.965-k*.174],[k*.072,.965-k*.101]],.012,red);
    tube(Array.from({length:17},(_,i)=>[k*.073+.043*Math.cos(i*Math.PI/8),
      .947+.052*Math.sin(i*Math.PI/8)]),.006,ink);
  }
  tube([[-.073,.947],[-.035,1.048],[-.013,1.048]],.006,ink);
  tube([[.073,.947],[.016,.947],[.045,1.023]],.006,ink);
  tube([[-.05,1.007],[.037,1.007]],.005,ink);
  tube([[.036,1.023],[.067,1.023]],.007,ink);
}

function posting(m,pattern) {
  // Separate run of framed cases along the verge, including the unoccupied
  // sections. The glazing and the sheets are on different planes.
  const w=1.56, h=1.096;
  m.box(0,0,.777,w-.032,.082,h,"#7f8986");
  m.box(0,-.044,.791,w-.057,.016,h-.03,"#d1dbd8");
  for(const z of [.754,1.856]) m.box(0,-.007,z,w,.152,.049,"#b5bcb5");
  for(const x of [-.756,.756]) {
    m.box(x,0,-.12,.045,.083,2.025,"#9da5a1");
    m.box(x,-.04,.777,.045,.069,h,"#aeb6b0");
    m.box(x,0,-.021,.087,.16,.046,"#707977");
  }
  m.box(0,-.058,.792,.011,.012,h-.038,"#a0aba8");
  const inks=["#69889b","#8ba49b","#ce9c68","#546e78","#a29a93","#c6b570","#bd8272"];
  const patternBits=[0,0xf7,0x31,0xb8,0x6c,0xf5][pattern];
  for(let i=0;i<8;i++) {
    if (!(patternBits & 1<<i)) continue;
    const x=(i%4-1.5)*.356, z=i<4?1.344:.901;
    const k=i+pattern*2;
    m.box(x,-.057,z,.314,.009,.404,k%5===1?"#e1decb":ivory);
    m.box(x,-.064,z+.304,.27,.004,.078,inks[k%7]);
    if (m.detail) {
      m.box(x-.072,-.065,z+.147,.114,.004,.126,inks[(k+3)%7]);
      for(let j=0;j<4;j++) m.box(x,-.064,z+.025+j*.024,
        .266-.017*((j+pattern)%3),.004,.009,"#999d98");
    }
  }
  m.windowPane(-.729,.729,.792,1.855,-.072,"#c5d3d1");
}

// The lettering on this movable marker is not readable in either view.
function branchMarker(m) {
  m.box(0,0,.025,.345,.296,.05,"#42423e");
  const span=z=>.165-.104*z;
  const shell=(lo,hi,pad,color)=>m.turned(0,0,[[lo,span(lo)+pad,.86*span(lo)+pad],
    [hi,span(hi)+pad,.86*span(hi)+pad]],color,8);
  shell(.045,1.149,0,"#edece4");
  shell(1.148,1.18,-.007,"#dadbd5");
  for(const z of [.128,.243,.347,.49,.574,.793]) shell(z,z+.013,.002,"#b5b7b5");
  for(const sign of [-1,1]){
    m.box(0,sign*.053,1.093,.062,.012,.063,"#ad4642");
    m.box(0,sign*.099,.521,.068,.015,.026,"#a68e3e");
  }
}
function redMarker(m) {
  m.turned(0,0,[[0,.103],[.016,.103],[.024,.086]],"#44383b",9);
  const band=(lo,hi,c)=>{
    const r=z=>.069-z*.093;
    m.turned(0,0,[[lo,r(lo)],[hi,r(hi)]],c,9);
  };
  band(.019,.285,"#d13147");
  band(.285,.338,"#eadedc");
  band(.338,.48,"#d43749");
}

// IMG_0727.MOV at 91.267, 94.000, 94.333 and 94.443 s. The black side
// and the two slim posts are visible from the walk. Use the street model's
// letter outlines for the inscription, with no image of the notice.
function lawnNotice(m) {
  const ink="#302e29", paper="#f4f3ec", green="#97c86b";
  for(const x of [-.425,.425]){
    m.box(x,0,0,.046,.05,.734,ink);
    m.box(x,0,0,.063,.067,.036,"#4a443c");
  }
  m.box(0,0,.700,.904,.048,.492,ink);
  m.box(0,-.026,.706,.892,.005,.476,paper);
  m.box(0,-.030,1.049,.892,.004,.134,green);
  if(!m.detail)return;
  m.text("QUIET PLEASE",0,-.0333,1.114,.45,.049,paper,0);
  m.text("TEACHING AND LEARNING IN PROGRESS",0,-.0333,1.064,.72,.024,paper,0);
  for(const [row,width,z] of [
    ["No Picnicking.",.241,.998],
    ["The Institute is not liable for any loss",.717,.939],
    ["or damage caused to unauthorized",.662,.884],
    ["persons on campus.",.352,.831],
  ])m.text(row,-.411+width/2,-.0301,z,width,.031,ink,0);
  m.text("Institute of SCIENCE TOKYO",.231,-.0301,.728,.38,.022,ink,0);
}

const cases=Array.from({length:6},(_,i)=>["deckPosting"+i,[[1.56,.152,1.905],m=>posting(m,i)]]);
// IMG_1382 246.433, 257.100. A shallow rebate below the domed cap
// and a worn band at ground level, each modelled on the same axis.
function lanePost(m){
  const n=m.detail?18:10;
  m.turned(0,0,[[-.066,.146],[.021,.149],[.06,.148]],"#9f9a90",n);
  m.turned(0,0,[[.03,.148],[.051,.152],[.278,.154],[.292,.151]],"stucco:#e2ded0",n);
  m.turned(0,0,[[.29,.151],[.301,.145],[.311,.146]],"#807c76",n);
  m.turned(0,0,[[.306,.153],[.317,.155],[.35,.145],[.383,.119],
    [.41,.079],[.422,.045],[.425,.002]],"stucco:#ede8dc",n);
}

function lanePicket(m){
  const n=m.detail?20:10;
  m.turned(0,0,[[-.055,.081],[.005,.081],[.037,.079]],"#93989b",n);
  m.turned(0,0,[[.012,.077],[.032,.077],[.625,.076],[.645,.074]],"#f2f3f0",n);
  m.turned(0,0,[[.64,.075],[.653,.076],[.667,.075]],"#656669",n);
  m.turned(0,0,[[.665,.088],[.685,.088],[.698,.083],[.771,.074],
    [.81,.064],[.833,.048],[.849,.023],[.85,.001]],"#f9f9f5",n);
  if(m.detail)for(let i=0;i<8;i++){
    const t=i*Math.PI/4;
    m.tube([[.692,.082],[.772,.074],[.806,.065],[.827,.053]].map(([z,r])=>
      [r*Math.cos(t),r*Math.sin(t),z]),.0055,"#e1e1da",5);
  }
}

function laneLamp(m){
  const n=m.detail?14:8;
  m.turned(0,0,[[-.105,.106],[.065,.106],[.145,.096]],"#6e604b",n);
  m.turned(0,0,[[.111,.088],[.176,.088],[1.61,.082],[4.846,.053]],"#c6a278",n);
  m.turned(0,0,[[4.814,.064],[4.899,.064]],"#544a3e",n);
  m.box(.066,0,4.887,1.066,.224,.069,"#3e3933");
  m.box(.066,0,4.955,1.088,.263,.055,"#5b5346");
  for(const side of [-1,1]){
    const c=.066+side*.301;
    m.box(c,0,4.86,.361,.169,.029,"#bcb8a8");
    if(m.detail)for(const d of [-.09,.09])m.box(c,d,4.845,.374,.016,.044,"#423e37");
  }
  if(m.detail) {
    m.box(.081,0,.733,.019,.076,.299,"#b38f64");
    for(const z of [.78,.975])m.box(.092,0,z,.004,.009,.011,steel);
  }
}

export const promenadeFixtures={
  laneLamp:[[.174,.174,5.01],laneLamp],
  lanePicket:[[.173,.173,.85],lanePicket],
  lanePost:[[.31,.31,.425],lanePost],
  deckWingPlaque:[[.90,.88,.84],milestone],
  deckLawnNotice:[[.904,.05,1.192],lawnNotice],
  deckRedMarker:[[.206,.206,.48],redMarker],
  deckSaucer:[[.15,.15,2.858],saucer],
  deckLectern:[[.45,.283,1.002],lectern],
  deckDismount:[[.41,.332,1.183],dismount],
  deckBranchMarker:[[.345,.296,1.18],branchMarker],
  ...Object.fromEntries(cases),
};
