import { textCells } from "./campus3dSignText.js";

// Main building, level B1, between the two stairs below the front hall.
// IMG_1381.MOV 658.50–710.18 s. See estimate-basement.py for the fit.
// s points east, t north. The centre of the floor has elevation 30.60 m.
const a=Math.cos(7.7*Math.PI/180),b=Math.sin(7.7*Math.PI/180);
const xy=(s,t)=>[a*s+b*t,-b*s+a*t];
const st=([x,y])=>[a*x-b*y,b*x+a*y];
const piers=[[32.081,33.120],[35.608,36.648],[39.133,40.147],[42.656,43.661]];
const N=5.426,S=1.198,band=1.745,ceiling=2.49;
const court={x:37.917,y:-4.742,width:1.955,top:2.558,head:1.944};
// A small angle remains between the held leaf and the west reveal.
// 142.86 & 691.58. Use the conservative end of the measured range.
const swung=(u,v)=>{
  const sine=.104,cosine=Math.sqrt(1-sine*sine);
  return [court.x-court.width*.5+.047+cosine*u-sine*v,
    court.y+sine*u+cosine*v];
};
const rows=[4.556,1.844],stations=[31.768,37.839,43.909];

// Optional extensions at the landings. Only replace the specific traced
// strokes; an edited doorway keeps the author's geometry on that side.
function stairHalls({f,match,locate,plain,block,marked,ll,add}){
  const extra=[];
  const stair=(x,y,X,Y)=>f.stairs?.some(r=>r.kind==="stone" && r.steps===14 && r.rise===2 &&
    r.width===2.03 && match(r.coords[0],x,y) && match(r.coords[1],X,Y));
  const single=(p,left,right,hinge)=>{
    const w=locate(...p),d=w?.doors;
    if(!w || w.wins || d?.length!==1 || d[0].length!==(hinge?3:2))return;
    if(d[0][0]===left && d[0][1]===right && d[0][2]===hinge)return w;
  };
  const wall=(x,y,X,Y,t,props={})=>extra.push({kind:"wall",t,
    coords:[ll(x,y),ll(X,Y)],lowerSkin:true,...props});
  const lower=(name,size,hinge)=>({lowerName:name,hardware:"honkanBasementDoor",
    doorHeight:2.078,doors:[[0,size,hinge]]});
  const a=single([49.542,1.19,49.537,3.596],1.32,2.2);
  const b=single([49.684,-1.344,49.682,3.605,.24],3.85,4.73,"left");
  const opening=single([54.022,5.546,54.048,4.408,.2],0,1.17,"left");
  const lip=locate(54.628,4.441,54.319,4.433,.22);
  const tip=locate(54.679,4.135,54.68,4.325,.10);
  const foot=locate(54.768,3.945,54.761,4.068,.15);
  const side=single([49.876,3.385,51.022,3.417,.2],0,1.18,"left");
  const store=single([48.34,10.757,47.195,10.714,.2],0,1.18,"right");
  const pilaster=locate(47.405,11.19,46.683,11.193,.94);
  const core=locate(51.722,5.941,51.72,9.736,.22);
  const cheek=locate(47.411,3.242,46.855,3.234,.92);
  const east=!!(a && b && opening && plain(lip) && plain(tip) && plain(foot) && side && store && plain(cheek) && plain(core) && plain(pilaster) &&
    stair(52.834,7.379,52.838,10.995) && stair(50.218,10.988,50.212,7.382));
  if(east){
    // 704.20 and 705.52: the east return inside the recess is blank.
    // Two coincident door strokes had connected this wall to the side
    // passage. The lift stays shut. The fire door is folded to the wall.
    block.add(a);
    block.add(opening);
    // Short transverse strokes at the old hinge. Closing the plan
    // outline here leaves a 13 cm strip for the camera at 711.33 s.
    block.add(lip);
    block.add(tip);
    // End of the hinge curve on the outer leaf at 711.33, just 12 cm.
    // Left upright this catches the shoulder on the south walking line.
    block.add(foot);
    marked.set(b,{doors:[],coords:[b.coords[0],ll(49.585,3.576)]});
    marked.set(cheek,{coords:[ll(47.218,3.105),ll(46.856,3.105)]});
    marked.set(pilaster,{coords:[ll(47.186,11.19),pilaster.coords[1]]});
    marked.set(side,{...lower("B31",1.118,"left"),coords:[ll(49.879,2.989),ll(50.997,2.989)]});
    marked.set(store,{...lower("B37",.987,"right"),coords:[ll(48.211,10.77),ll(47.224,10.77)]});
    // 708.15 to 710.18: the thin return cuts across the view before
    // the polished sloping guard. Keep the resulting stair width.
    marked.set(core,{t:.105,coords:[ll(51.522,6.209),ll(51.538,9.736)]});
    wall(51.391,5.449,51.391,6.267,.064);
    wall(51.39,6.241,51.51,6.241,.071);
    add("lift",47.343,1.191,49.467,1.353,0,2.431);
    add("lift side",47.109,1.304,47.342,3.417,0,2.431);
    add("side jamb",49.768,2.964,49.876,3.605,0,2.085);
    add("side return",51.001,2.979,51.092,3.448,0,2.085);
    add("east sign wall",53.718,5.529,54.009,6.274,.006,2.87);
    add("east fold",53.956,5.347,54.899,5.448,0,2.061);
    add("outer jamb",53.914,3.672,54.277,3.908,0,2.061);
    add("outer fold",54.25,3.844,54.896,3.91,0,2.061);
    add("lockers",46.734,6.732,47.177,7.774,0,1.807);
    add("cart",46.734,8.092,47.273,9.176,.065,.981);
    add("rack",51.009,9.39,51.537,10.103,.069,1.201);
    // Below the return landing. 707.11 & 708.15 show the closed
    // sliding leaf and its track. The motion is inferred from that track.
    wall(51.646,10.705,49.133,10.705,.11,{h:2.213,doorHeight:1.846,
      auto:true,motif:"honkanB1Slide",doors:[[1.235,2.277]]});
    wall(47.229,10.726,46.626,10.726,.136);
    wall(51.655,9.731,51.655,10.746,.149,{h:2.21});
  }
  const twin=single([28.526,6.264,27.37,6.231,.2],0,1.19,"right");
  const duplicate=single([26.878,6.22,28.025,6.252,.2],0,1.18);
  const inner=locate(26.684,6.239,26.678,11.623,.17);
  const edge=locate(21.857,5.463,21.853,5.966,.22);
  const middle=locate(24.052,5.917,24.05,9.712,.22);
  const west=!!(twin && duplicate && plain(inner) && plain(edge) && plain(middle) &&
    stair(22.953,7.358,22.957,10.975) && stair(25.587,10.972,25.583,7.355));
  if(west){
    // The plan has a pair of leaves. Their two arcs became overlapping
    // individual doors. There is a second facing pair at 661.81 s.
    block.add(duplicate);
    marked.set(edge,{coords:[ll(21.858,5.812),edge.coords[1]]});
    // The solid stone rail is in front of the painted partition, not
    // centred on it. Leave its sloping top clear of the plaster skin.
    marked.set(middle,{coords:[ll(24.258,5.883),ll(24.259,9.713)],t:.126});
    add("west short return",24.175,5.818,24.282,5.901,.003,2.48);
    add("west north fold",21.019,5.486,21.832,5.605,0,2.142);
    add("west south fold",21.017,3.652,22.297,3.785,0,2.142);
    add("west latch",22.298,3.607,23.573,3.739,0,2.142);
    add("notice reveal",23.636,3.602,23.889,3.74,0,2.46);
    marked.set(twin,{...lower("B39B return",1.529,"right"),coords:[ll(28.501,6.208),ll(26.972,6.208)]});
    // The corner, cover and latch stay in the same order at 661.62,
    // 661.81 and 661.96. The outer edges of the side pair are more
    // than a metre apart although the two panels can look like one.
    marked.set(inner,{hardware:"honkanB1Cabinet",lowerName:"west return",split:.5,
      coords:[ll(26.78,6.204),ll(26.78,11.623)],doorHeight:1.834,doors:[[1.426,2.828,"left"]]});
    wall(26.7,6.206,26.972,6.206,.184);
    wall(28.501,6.206,29.12,6.206,.184);
    add("west pier",28.59,5.39,29.122,6.126,.004,2.482);
    wall(26.774,10.814,24.087,10.814,.151,{h:2.212,hardware:"honkanBasementDoor",
      lowerName:"B39",doorHeight:1.847,doors:[[.418,1.51,"left"]]});
  }
  return {east,west,extra};
}

// Upgrade the visible survey only. Leave the saved features intact.
// Move the two frames, the walkable shell and the lighting together.
export function lowerHallPlan(features,toXY,toLngLat){
  const f=features.find(q=>q.id==="hon-int-b1");
  if(!f || f.lowerHall || f.host!=="hon-block-24" || f.finish!=="stone2" ||
     f.z!==-3.28 || !f.walls || !f.items || !f.rooms || f.ceiling?.z!==3.4)return features;
  const loc=p=>st(toXY(p)),ll=(x,y)=>toLngLat(xy(x,y));
  const match=(p,x,y,e=.013)=>{
    const [s,t]=loc(p);
    return Math.hypot(s-x,t-y)<e;
  };
  const locate=(x,y,X,Y,t=.15)=>f.walls.find(w=>w.kind==="wall" && w.coords.length===2 && w.t===t &&
    !w.hardware && !w.auto && w.h==null && w.z0==null && !w.doorFinish &&
    match(w.coords[0],x,y) && match(w.coords[1],X,Y));
  const marked=new Map(),block=new Set();
  const pane=(w,count)=>w && !w.doors && w.wins?.length===count &&
    w.wins.every(q=>q.length===4 && q[2]===1 && q[3]===2.3);
  const plain=w=>w && !w.wins && !w.doors;
  const clear=(x,y,X,Y)=>f.walls.every(w=>{
    if(w.kind!=="wall" && w.kind!=="glass" && w.kind!=="rail")return true;
    const path=w.coords.map(loc);
    return path.slice(1).every(([s,t],i)=>{
      const [u,v]=path[i];
      return Math.min(s,u)>X || Math.max(s,u)<x || Math.min(t,v)>Y || Math.max(t,v)<y;
    });
  });
  const wide=locate(39.148,-4.615,39.151,1.173);
  const returnWall=locate(36.637,-4.619,36.638,1.181);
  const east=locate(46.671,-5.065,46.665,3.69,.39);
  const west=locate(29.091,-5.079,29.086,3.675,.44);
  if(!plain(east) || !west || !pane(wide,2) || !plain(returnWall) ||
     !clear(36.972,-5.943,38.868,1.063) || !clear(29.425,2.15,46.363,5.17))return features;
  marked.set(east,{});
  marked.set(west,{});
  for(const p of [[28.867,3.466,28.265,3.463,.19],[26.226,3.479,21.843,3.334,.19],
    [28.873,3.624,28.362,3.622,.12]]){
    const w=locate(...p);
    if(plain(w))marked.set(w,{});
  }
  const doors=[
    [31.632,6.057,29.678,6.117,1.95,"right",5.761,"B39B"],
    [46.112,5.955,44.06,5.935,2.05,"right",5.761,"B38"],
    [42.433,.811,41.418,.819,1.04,"left",.889,"B32"],
    [28.268,3.374,26.226,3.344,2.04,"left",3.394,"B35"]
  ];
  for(const [x,y,X,Y,L,hinge,t,label] of doors){
    const wall=locate(x,y,X,Y,.20),r=wall?.doors;
    if(!wall || wall.wins || r?.length!==1 || r[0].length!==3 ||
       r[0][0]!==0 || r[0][1]!==L || r[0][2]!==hinge)return features;
    // The leaves are recessed behind their frames. The hinge and
    // moving collision segment use the same centreline.
    const d=t+(t>5?.106:-.106);
    marked.set(wall,{coords:[ll(x,d),ll(X,d)],lowerName:label,hardware:"honkanBasementDoor",
      doorHeight:2.078,doors:[[0,x-X,hinge]]});
  }
  const fronts=[
    [[33.123,5.43,32.081,5.435],[33.121,1.187,32.081,1.18]],
    [[36.647,5.436,35.606,5.441],[36.622,1.167,35.608,1.165]],
    [[40.145,5.439,39.132,5.436],[40.148,1.163,39.161,1.164]],
    [[43.67,5.445,42.656,5.443],[43.669,1.191,42.656,1.188]]
  ];
  for(const [i,pair] of fronts.entries())for(const [j,line] of pair.entries()){
    const w=locate(...line);
    if(!plain(w))return features;
    const [l,r]=piers[i],t=j?S-.074:N+.074;
    marked.set(w,{coords:[ll(r,t),ll(l,t)],lowerPier:true});
  }
  // 672.65 and 694.30: the north wall has small, high vents. The
  // glazed-looking strokes on the plan do not extend to the skirting.
  const lights=[
    [42.68,5.804,41.905,5.8],[40.918,5.801,40.123,5.805],
    [39.156,5.798,38.379,5.805],[37.392,5.806,36.616,5.802],
    [35.63,5.803,34.854,5.798],[33.867,5.799,33.092,5.795],
    [41.929,5.96,40.896,5.966],[38.404,5.954,37.371,5.96],
    [34.878,5.958,33.847,5.953],[34.935,.671,33.895,.664]
  ];
  for(const p of lights){
    const w=locate(...p);
    if(!pane(w,1))return features;
    marked.set(w,{wins:[]});
  }
  // The short strokes on the washroom plan are fixtures behind the
  // entrance. IMG_1381 at 699.37 shows a clear approach to the door.
  for(const p of [[46.162,1.808,45.942,1.812],[45.867,1.622,45.456,1.623,.29],
    [46.246,.509,46.245,1.864],[45.247,.531,45.245,1.158],[45.336,1.159,45.338,1.349,.1]]){
    const w=locate(...p);
    if(!plain(w))return features;
    block.add(w);
  }
  marked.set(wide,{wins:[],coords:[ll(39.151,-4.785),ll(39.151,1.174)]});
  marked.set(returnWall,{coords:[ll(36.641,-4.785),ll(36.641,1.174)]});
  const shell=features.find(q=>q.id==="hon-tower-podium");
  const opening=shell?.windows?.find(w=>w.kind==="glassdoor" && w.panes===2 &&
    w.bottom===-3.28 && w.top===-.98 && w.coords.length===2 &&
    match(w.coords[0],36.95,-6.29) && match(w.coords[1],38.95,-6.3));
  const ext=f.walls.find(w=>w.kind==="ext" && w.t===.20 && w.coords.length===10 &&
    match(w.coords[3],27.803,-6.295) && match(w.coords[4],47.997,-6.296) &&
    w.doors?.some(r=>r.length===2 && r[0]===65.27 && r[1]===67.27));
  if(!opening || !ext)return features;
  const rect=(x,y,X,Y)=>[ll(x,y),ll(X,y),ll(X,Y),ll(x,Y)];
  const items=f.items.slice();
  const add=(part,x,y,X,Y,z0,z1)=>items.push({kind:"box",lowerPart:part,coords:rect(x,y,X,Y),z0,z1});
  const ends=stairHalls({f,match,locate,plain,block,marked,ll,add});
  const walls=[];
  for(const w of f.walls){
    if(block.has(w))continue;
    const mark=marked.get(w);
    if(mark)walls.push({...w,...mark,lowerSkin:true});
    else if(w.kind==="wall" && w.coords.length===2 && !w.doors && !w.h &&
      w.coords.every(p=>{
        const [x,y]=loc(p);
        return x>29.297 && x<46.285 && y>.04 && y<6.201;
      }))walls.push({...w,lowerSkin:true});
    else walls.push(w);
  }
  walls.push(...ends.extra);
  add("fire",46.135,2.663,46.471,3.441,.187,1.531);
  add("pipe",46.183,2.014,46.313,2.144,0,ceiling);
  add("cover",45.021,.704,46.382,.886,0,2.732);
  add("map",38.949,1.232,39.235,1.423,0,1.273);
  add("red",36.659,5.336,36.966,5.733,0,.584);
  if(ends.west)add("riser",28.36,5.638,28.592,6.105,.012,.736);
  else add("riser",28.88,5.69,29.063,6.177,0,.677);
  add("return",29.763,.834,31.65,1.775,0,2.684);
  // Stationary glass return and one outward leaf held open. The
  // mat follows the open (west) half, including from the courtyard.
  const {x,y,width,head}=court,l=x-width/2,r=x+width/2;
  add("left jamb",36.578,y-.062,l+.037,y+.04,0,2.558);
  add("right jamb",r-.037,y-.062,39.212,y+.04,0,2.558);
  add("fixed",x-.025,y-.037,r+.003,y+.037,.014,head);
  items.push({kind:"box",lowerPart:"open",z0:.014,z1:head,
    coords:[[-.036,-.964],[.036,-.964],[.036,0],[-.036,0]].map(p=>ll(...swung(...p)))});
  // The short reveals are solid up to the original outside opening.
  add("west reveal",36.705,-6.17,l-.008,y,0,2.66);
  add("east reveal",r+.008,-6.17,39.117,y,0,2.66);
  const eastLobby=ends.east?[[47.15,3.48],[47.15,1.22],[49.589,1.22],[49.589,3.48]]:[];
  const eastBay=ends.east?[[51.585,6.174],[51.585,10.777],[46.625,10.777],[46.625,6.174]]:[];
  const westBay=ends.west?[[26.784,6.174],[26.784,10.814],[24.066,10.814],[24.066,6.174]]:[];
  const room={finish:"honkanLowerStone",name:"本館地下中央ホール",at:ll(37.8,3.15),
    coords:[[21.713,3.342],[29.15,3.342],[29.15,.617],[36.65,.617],[36.65,-6.209],
      [39.193,-6.209],[39.193,.617],[46.7,.617],[46.7,3.48],...eastLobby,[54.11,3.48],[54.11,6.174],
      ...eastBay,...westBay,[21.713,6.174]].map(p=>ll(...p))};
  // The window view is bounded by the retaining wall of the lightwell.
  // It is a separate editable feature. Never rebuild an absent well.
  function well(name,s,t,x,y){
    const id="hon-dry-front-"+name;
    const floor=features.find(v=>v.id===id),rim=features.find(v=>v.id===id+"-wall");
    return !!(floor?.type==="terrace" && floor.elev===29.65 && floor.coords.length===4 &&
      rim?.type==="building" && rim.coords.length===8 && rim.height===.1 &&
      match(floor.coords[1],x,t,.025) && match(floor.coords[2],x,y,.025) &&
      match(rim.coords[3],x+.02,y+.02,.036) && match(rim.coords[2],s,y+.02,.036));
  }
  const lowerWells={east:ends.east && well("e",54.817,6.288,91.349,9.366),
    west:ends.west && well("w",-11.82,6.24,20.968,9.297)};
  return features.map(v=>v===f?{...f,walls,items,rooms:[...f.rooms,room],lowerHall:true,lowerWells,
    lowerEast:ends.east,lowerWest:ends.west}:
    v===shell?{...shell,windows:shell.windows.map(w=>w===opening?{...w,kind:"opening",top:-.638}:w)}:v);
}

// Solid interior joinery. The stock partitions remain the backs
// of the piers, with their original material in the rooms behind.
export function addLowerHall({m,glassy},f,z,T,cutTop) {
  const cap=cutTop-z;
  if(!f.lowerHall || cap<.01)return;
  const paint=k=>[...T(k).slice(0,3),78/255];
  const white=paint("#efece6"),linen=paint("#dcd8d0"),steel=paint("#a8a49a");
  const dark=paint("#332e30"),shadow=paint("#67635e"),edge=paint("#989684");
  const granite=paint("#bcb5a7"),panel=paint("#d2d0c5"),ink=paint("#312b29");
  const paper=paint("#fcfbf5"),red=paint("#a43722"),grey=paint("#8e9091");
  const up=[0,0,1],west=[-a,b,0];
  const P=(x,y,h)=>[xy(x,y),z+Math.min(h,cap)];
  function box(x,y,X,Y,h,H,c){
    if(cap<=h || H<=h || X-x<1e-6 || Y-y<1e-6)return;
    const l=z+h,r=z+Math.min(cap,H);
    m.prism([xy(x,Y),xy(X,Y)],[xy(x,y),xy(X,y)],[l,l],[r,r],
      {top:c,bottom:c,side:c},{bottom:true});
  }
  function round(x,y,h,H,r,c,n=12){
    if(cap<=h)return;
    const ring=(k,w)=>P(x+r*Math.cos(2*Math.PI*k/n),y+r*Math.sin(2*Math.PI*k/n),w);
    for(let k=0;k<n;k++){
      m.quad([ring(k,h),ring(k+1,h),ring(k+1,H),ring(k,H)],null,c);
      for(const p of [ring(k,H),ring(k+1,H),P(x,y,H)])m.vert(...p,up,c);
    }
  }
  // x/y are the centre of an upright strip facing along y.
  const face=(x,y,w,d,h,H,c)=>box(x-w/2,y-d/2,x+w/2,y+d/2,h,H,c);
  const strip=(x,y,X,Y,c=white)=>{
    box(x,y,X,Y,.02,ceiling+.062,c);
    box(x-.002,y-.004,X+.002,Y+.004,0,.204,granite);
    box(x-.004,y-.006,X+.004,Y+.006,band-.038,band+.038,dark);
    box(x-.004,y-.007,X+.004,Y+.007,band-.041,band-.034,ink);
  };
  const grille=(x,y,s,w,h,H,n)=>{
    face(x,y,w+.028,.023,h-.014,H+.014,grey);
    face(x,y+s*.013,w,.017,h,H,shadow);
    for(let i=0;i<n;i++){
      const v=h+(i+.32)*(H-h)/n;
      face(x,y+s*.026,w-.011,.016,v,v+.009,dark);
      face(x,y+s*.036,w-.011,.009,v+.009,v+.014,steel);
    }
  };
  // The triangular gussets touch the soffit. The change of width
  // is particularly clear on the reverse view at 694.30.
  function pier(l,r,t,wall,sign){
    const A=Math.min(wall,t),B=Math.max(wall,t);
    box(l,A,r,B,.03,ceiling+.035,white);
    box(l-.006,A-.005,r+.006,B+.005,0,.204,granite);
    box(l-.011,A-.009,r+.011,B+.009,band-.038,band+.038,dark);
    if(cap<2.121)return;
    for(const side of [-1,1]){
      const x=side>0?r:l,v=t-sign*.024;
      const pt=(s,h,y)=>P(x+side*s,y,h);
      const end=Math.min(ceiling+.012,cap),w=.201*(end-2.112)/.39;
      const low=.012;
      for(const [d,c] of [[wall,linen],[v,white]])
        m.quad([pt(0,2.112,d),pt(low,2.112,d),pt(w,end,d),pt(0,end,d)],null,c);
      m.quad([pt(low,2.112,wall),pt(low,2.112,v),pt(w,end,v),pt(w,end,wall)],null,linen);
    }
    // The inclined front of the capital meets a flat tongue of plaster.
    for(const x of [l+.115,r-.115]){
      const tongue=(h,s,d)=>P(x+s,t+sign*d,h);
      const q=Math.min(ceiling,cap),depth=(q-2.12)*.354;
      m.quad([tongue(2.12,-.052,.014),tongue(2.12,.052,.014),
        tongue(q,.096,depth),tongue(q,-.096,depth)],null,white);
      for(const sign of [-1,1])m.quad([
        tongue(2.12,sign*.052,-.04),tongue(2.12,sign*.052,.014),
        tongue(q,sign*.096,depth),tongue(q,sign*.096,-.04)],null,linen);
    }
  }
  for(const [i,[l,r]] of piers.entries()){
    pier(l,r,N,5.76,-1);
    pier(i===2?39.076:l,i===1?36.716:r,S,.852,1);
    if(i<3){
      // Three high vents. Behind the southern one the room wall begins
      // a little further back. Keep the opening into the court clear.
      const end=piers[i+1][0],x=(r+end)/2;
      strip(r,5.719,end,5.776);
      grille(x,5.706,-1,.231,1.975,2.216,4);
      if(i===0){
        strip(r,.799,end,.914);
        grille(x,.932,1,1.019,1.736,2.345,14);
        for(const y of [x-.464,x+.464,x])face(y,.958,.014,.014,1.731,2.346,edge);
      }
    }
  }
  // Side returns to the opening, including the silver notice on the
  // freestanding post. Do not add windows here (678.50 and 680.50).
  strip(36.599,-4.782,36.716,S);
  strip(39.076,-4.782,39.199,S);
  strip(29.745,.823,31.659,1.791);
  strip(31.645,.807,32.083,.911);
  strip(40.141,.807,41.413,.912);
  strip(42.428,.807,42.664,.912);
  strip(43.655,.807,45.075,.912);
  strip(46.003,.764,46.511,.906);
  strip(46.458,.876,46.514,3.681);
  strip(29.31,3.648,29.377,3.715);
  strip(29.29,5.738,29.691,6.125);
  strip(31.614,5.726,32.089,5.861);
  strip(43.654,5.726,44.065,5.861);
  strip(46.093,5.726,46.686,6.168);
  // Reference projection places the sign slightly in front of the corner.
  round(39.02,1.384,.002,.021,.141,grey,20);
  round(39.02,1.384,.022,1.096,.016,steel);
  const signPoint=(l,h,d)=>P(39.02+.38*l-.925*d,1.384+.925*l+.38*d,h);
  const label=(l,r,h,H,d,c)=>m.quad([signPoint(l,h,d),signPoint(r,h,d),
    signPoint(r,H,d),signPoint(l,H,d)],null,c);
  if(cap>1.25){
    for(const side of [-1,1]){
      label(-.159,.159,.932,1.258,side*.013,paper);
      label(-.143,.143,1.082,1.192,side*.016,paint("#365883"));
      label(-.142,.142,1.036,1.062,side*.017,paint("#d0b259"));
      for(let j=0;j<9;j++)label(-.119+.027*j,-.104+.027*j,1.12,1.145,side*.018,linen);
    }
    for(const v of [-.159,.159])m.quad([signPoint(v,.932,-.013),signPoint(v,1.258,-.013),
      signPoint(v,1.258,.013),signPoint(v,.932,.013)],null,edge);
  }
  // Recessed double doors and two single ones. The moving leaves
  // in the plan carry their own panels and fittings, including the
  // narrower height of the upper inset.
  function surround(l,r,y,k){
    const A=Math.min(y,y-.21*k),B=Math.max(y,y-.21*k);
    for(const x of [l,r]){
      box(x-.042,A,x+.042,B,0,2.136,steel);
      face(x,y,.039,.04,.014,2.125,panel);
      for(const z of [.165,1.721])face(x,y+k*.026,.022,.012,z,z+.091,edge);
    }
    box(l-.04,A,r+.04,B,2.056,2.136,steel);
    face((l+r)/2,y,r-l+.067,.044,2.095,2.129,linen);
    box(l,A,r,B,2.136,ceiling+.03,white);
    face((l+r)/2,y-k*.076,r-l-.07,.078,2.049,2.077,shadow);
    grille((l+r)/2,y+k*.018,k,.189,2.225,2.442,5);
  }
  for(const [l,r,t,k] of [[29.678,31.632,5.761,-1],[44.06,46.112,5.761,-1],
    [41.418,42.433,.889,1],[26.226,28.268,3.394,1],[45.071,46.003,.897,1]])surround(l,r,t,k);
  // Closed service leaf behind the circular floor cover at 699.37.
  face(45.537,.86,.93,.072,0,2.082,panel);
  for(const h of [.138,1.438,1.924])face(45.537,.903,.74,.02,h,h+.023,steel);
  for(const x of [45.17,45.901])face(x,.903,.021,.021,.148,1.947,steel);
  face(45.176,.953,.164,.076,.956,.979,edge);
  for(const [x,W,h,H] of [[44.465,.624,1.321,2.132],[44.72,1.209,2.155,2.452]]){
    face(x,1.002,W,.21,h,H,steel);
    face(x,1.112,W-.033,.032,h+.022,H-.02,panel);
    face(x,1.137,.012,.035,h+.052,H-.053,shadow);
    for(const d of [-.028,.028])face(x+d,1.154,.019,.012,H-.14,H-.06,dark);
  }

  // Fire hose cabinet, pipe work and access cover at the east return.
  box(46.135,2.663,46.468,3.441,.187,1.531,panel);
  box(46.124,2.678,46.14,3.426,.198,1.516,paper);
  const eastStrip=(x,t,w,h,H,c)=>box(x-.009,t-w*.5,x,t+w*.5,h,H,c);
  eastStrip(46.123,3.052,.74,1.179,1.191,edge);
  eastStrip(46.123,3.37,.035,.623,.754,shadow);
  const button=(x,y,h,r,c)=>{
    for(let i=0;i<20;i++){
      const p=k=>P(x,y+r*Math.cos(k*Math.PI/10),h+r*Math.sin(k*Math.PI/10));
      for(const v of [P(x,y,h),p(i+1),p(i)])m.vert(...v,west,c);
    }
  };
  if(cap>1.53){
    button(46.11,3.052,1.417,.053,red);
    button(46.107,3.052,1.417,.023,paint("#ffb36b"));
    button(46.11,3.052,1.277,.073,red);
    button(46.105,3.052,1.277,.029,ink);
    for(const t of [2.95,3.052,3.154]){
      eastStrip(46.121,t,.048,.944,.95,red);
      eastStrip(46.119,t,.006,.921,.968,red);
    }
  }
  for(const [x,y,r,c] of [[46.25,2.083,.064,grey],[46.276,2.426,.034,panel],
    [46.292,2.785,.024,steel],[46.285,3.468,.021,linen]]){
    round(x,y,0,ceiling+.014,r,c);
    for(const h of [.078,.877,2.032])round(x,y,h,h+.037,r+.008,steel);
  }
  box(46.238,2.412,46.305,2.688,1.006,1.049,linen);
  round(44.197,1.688,.004,.009,.338,grey,40);
  round(44.197,1.688,.009,.014,.325,dark,40);
  for(let j=-10;j<=10;j++){
    const y=1.688+j*.028,d=Math.sqrt(.305**2-(j*.028)**2);
    box(44.197-d,y-.004,44.197+d,y+.004,.014,.016,shadow);
  }
  // Fire extinguisher visible looking back from the courtyard.
  box(36.659,5.4,36.966,5.715,.027,.591,red);
  box(36.703,5.387,36.922,5.412,.097,.5,ink);
  round(36.815,5.389,.104,.412,.067,red);
  face(36.813,5.319,.061,.008,.222,.302,linen);
  round(36.815,5.388,.415,.462,.033,grey);
  box(36.726,5.309,36.89,5.418,.452,.471,grey);
  // Solid tube between points in the same local axes as the casings.
  const tube=(p,q,r,c,n=8)=>{
    if(Math.max(p[2],q[2])+r>cap)return;
    const [x,y,h]=q.map((v,k)=>v-p[k]),D=Math.hypot(x,y),L=Math.hypot(D,h);
    if(L<1e-6)return;
    const u=D>.00001?x/D:1,v=D>.00001?y/D:0;
    const at=(Q,i)=>{
      const w=r*Math.cos(i*2*Math.PI/n),z=r*Math.sin(i*2*Math.PI/n);
      return P(Q[0]-w*v-z*u*h/L,Q[1]+w*u-z*v*h/L,Q[2]+z*D/L);
    };
    for(let i=0;i<n;i++){
      m.quad([at(p,i),at(p,i+1),at(q,i+1),at(q,i)],null,c);
      if(i>0 && i<n-1){
        const dir=[(x*a+y*b)/L,(y*a-x*b)/L,h/L];
        for(const e of [at(q,0),at(q,i),at(q,i+1)])m.vert(...e,dir,c);
        for(const e of [at(p,0),at(p,i+1),at(p,i)])m.vert(...e,dir.map(j=>-j),c);
      }
    }
  };
  const g={hasWest:f.lowerWest,P,box,face,round,tube,paint,cap,m,glassy,white,linen,steel,dark,shadow,edge,granite,panel,ink,paper,red,grey};
  courtyardGate(g);
  basementDirectory(g);
  if(f.lowerWest)westReturn(g,!Number.isFinite(cutTop));
  if(f.lowerEast){
    liftLobby(g,!Number.isFinite(cutTop));
    serviceBay(g,!Number.isFinite(cutTop));
  }
  if(!Number.isFinite(cutTop))basementLights(g,f);
}

// Lettering is built from planar geometry. No frames from the movie
// or scans of the map are required at run time.
function print(g,s,t,h,size,text,colour,k=1){
  const glyph=textCells(text,size);
  if(!glyph || g.cap<h+size)return;
  for(const [u,v,w,l] of glyph.rects){
    const x=s+(glyph.w*.5-u)*k;
    g.m.quad([g.P(x,t,h+v),g.P(x-k*w,t,h+v),
      g.P(x-k*w,t,h+v+l),g.P(x,t,h+v+l)],[k*b,k*a,0],colour);
  }
}

function courtyardGate(g){
  const {box,P,face,m,glassy,cap,paint,steel,white,ink,grey,edge,granite,shadow,linen,dark}=g;
  const {x,y,width,head,top}=court,l=x-width/2,r=x+width/2;
  const nickel=paint("#979286"),chrome=paint("#d8d5c8"),jamb=paint("#928579");
  const glass=(a,b,c,d,h,H,C)=>{
    if(cap>h)glassy.quad([P(a,b,h),P(c,d,h),P(c,d,H),P(a,b,H)],null,C);
  };
  for(const [L,R] of [[36.578,l],[r,39.212]]){
    box(L,y-.118,R,y+.025,0,top+.174,white);
    box(L,y-.113,R,y+.038,0,.203,granite);
    box(L,y-.12,R,y+.031,band-.039,band+.037,dark);
    // Dressed stone lining in front of the newer steel frame.
    box(L,-6.235,R,y-.074,.009,top+.179,jamb);
    for(let i=1;i<7;i++)box(L-.003,-6.235,R+.003,y-.071,i*.411-.003,i*.411+.003,granite);
  }
  box(l,-6.241,r,y-.081,top,top+.218,jamb);
  for(const s of [l,r]){
    face(s,y,.076,.116,.005,top+.02,shadow);
    face(s,y+.063,.058,.013,.018,top-.006,nickel);
    face(s-.017,y+.07,.008,.004,.021,top-.008,chrome);
  }
  for(const [h,H] of [[head,head+.084],[top-.056,top+.023]]){
    face(x,y,width,.105,h,H,nickel);
    face(x,y+.058,width-.005,.011,h,h+.014,shadow);
    face(x,y+.065,width-.005,.008,H-.004,H+.003,chrome);
  }
  const clear=[.707,.737,.71,78/255],milk=[.916,.91,.859,78/255];
  for(const k of [-1,1]){
    const s=x+k*.027;
    face(s,y,.044,.085,head,top,steel);
    face(s+k*.019,y+.045,.006,.007,head,top,edge);
    face(x+k*.471,y,.873,.072,head+.084,head+.111,shadow);
    glass(s,y,s+k*.92,y,head+.11,top-.056,clear);
  }
  // X=37.92 is the meeting stile. Only the leaf on the east is closed.
  const q=x+.019,end=r-.057;
  for(const s of [q,end]){
    face(s,y,.075,.072,.023,head,nickel);
    face(s-.03,y+.038,.007,.006,.027,head,chrome);
  }
  for(const [h,H] of [[.024,.112],[.893,.964],[head-.105,head]]){
    box(q,y-.035,end,y+.035,h,H,steel);
    box(q,y+.035,end,y+.038,h,h+.007,shadow);
  }
  glass(q,y,end,y,.115,.893,milk);
  glass(q,y,end,y,.964,head-.102,clear);
  // The turned leaf has its own complete frame, including the pull and
  // the closer. Its collision segment follows the same axis in plan.
  const leaf=(u,v,h)=>P(...swung(u,v),h);
  const stile=(u0,u1,v0,v1,h,H,c)=>{
    if(cap<=h)return;
    const l=leaf(u0,v0,h)[1],t=leaf(u0,v0,H)[1];
    const pos=(u,v)=>xy(...swung(u,v));
    m.prism([pos(u0,v1),pos(u1,v1)],[pos(u0,v0),pos(u1,v0)],
      [l,l],[t,t],{top:c,side:c,bottom:c},{bottom:true});
  };
  for(const t of [-.934,-.033])stile(-.036,.036,t-.03,t+.03,.018,head,nickel);
  for(const [h,H] of [[.024,.109],[.9,.965],[head-.102,head]])
    stile(-.036,.036,-.934,-.033,h,H,nickel);
  const A=swung(0,-.934),B=swung(0,-.033);
  glass(...A,...B,.108,.90,milk);
  glass(...A,...B,.965,head-.108,clear);
  stile(-.029,.028,-.965,-.959,.052,head-.042,chrome);
  for(const k of [-1,1]){
    const d=k*.069;
    stile(d-.018,d+.019,-.902,-.869,.868,1.087,chrome);
    for(const h of [.89,1.058])stile(Math.min(0,d),Math.max(0,d),-.898,-.873,h,h+.012,edge);
    face(x+.467,y+k*.019,.309,.012,1.273,1.496,linen);
    print(g,x+.467,y+k*.027,1.321,.098,"閉切",ink,k);
    face(q+.033,y+k*.066,.142,.052,.832,1.04,steel);
    if(cap>1.1)for(const d of [-1,1]){
      const p=(w,h)=>P(q+.033+w+d*(h-.938)*.63,y+k*.095,h);
      m.quad([p(-.016,.851),p(.016,.851),p(.016,1.023),p(-.016,1.023)],null,edge);
    }
  }
  face(x-.487,y,.957,.13,0,.013,grey);
  box(l+.099,y-.979,l+.249,y-.862,0,.041,chrome);
  for(const k of [-1,1]){
    const y0=y+k*.047;
    box(x-.338,y0-.012,x+.088,y0+.012,head+.123,head+.151,steel);
    if(cap>head+.42)for(const j of [-1,1]){
      const arm=t=>P(x+j*t,y0,head+.326+1.21*t);
      const end=t=>P(x+j*t+.018,y0,head+.326+1.21*t);
      m.quad([arm(-.131),arm(.128),end(.128),end(-.131)],null,grey);
    }
  }
  const mat=paint("#514d47"),rib=paint("#635c52");
  face(37.471,-3.872,.903,1.585,.002,.012,mat);
  // The plate is wider than the inside mat. It runs from the
  // exterior grade change right up to the fixed threshold.
  face(37.845,-5.524,1.435,1.384,.002,.019,rib);
  if(cap>.025)for(let i=0;i<44;i++){
    const s=37.037+i*.02;
    m.quad([P(s,-4.66,.0128),P(s+.006,-4.66,.0128),P(s+.006,-3.089,.0128),
      P(s,-3.089,.0128)],null,rib);
    const s0=37.131+i*.0324;
    m.quad([P(s0,-6.208,.0198),P(s0+.011,-6.208,.0198),P(s0+.011,-4.841,.0198),
      P(s0,-4.841,.0198)],null,mat);
  }
}

// IMG_1381 658.50, 659.48 and 662.89–668.68. The folded heading,
// colour key and location on the wall distinguish this directory.
// Individual room labels on the plan are deliberately not transcribed.
function basementDirectory(g){
  const {P,box,face,round,m,cap,paint,white,ink,granite,linen,panel,shadow,edge,paper,red,dark}=g;
  const navy=paint("#384879"),teal=paint("#509793"),green=paint("#558b4b");
  const gold=paint("#c8b92f"),slate=paint("#766d67"),alum=paint("#bdbba9");
  const stroke=(s,t,w,h,H,c)=>{
    if(cap>h)m.quad([P(s+w/2,t,h),P(s-w/2,t,h),P(s-w/2,t,H),P(s+w/2,t,H)],[b,a,0],c);
  };
  box(21.84,3.39,26.231,3.594,.004,2.501,white);
  box(21.85,3.532,26.23,3.607,0,.173,granite);
  const t=3.632;
  face(24.995,t-.031,2.413,.048,1.699,1.791,dark);
  face(25.942,t,.147,.016,1.716,1.771,paper);
  print(g,25.436,t,1.849,.188,"B 1 F",ink);
  print(g,26.116,t+.009,1.718,.052,"B35",paper);
  // The close-up at 663.85 distinguishes the green ground plan, a
  // smaller classroom diagram and a separate print above that one.
  // Draw the rooms as local linework. The fine print stays schematic.
  const x=24.515,U=25.331;
  face(x,t-.025,1.011,.019,.739,1.694,slate);
  face(x,t-.012,1.005,.019,.743,1.694,paper);
  stroke(x,t,.996,1.553,1.667,green);
  print(g,x,t+.002,1.558,.092,"本館地階案内",paper);
  print(g,x+.183,t+.002,1.438,.037,"大学院理工学研究科",ink);
  for(let i=0;i<3;i++){
    const h=1.381-i*.087;
    stroke(x+.283,t,.293,h,h+.062,[navy,teal,gold][i]);
    if(i>0)print(g,x+.283,t+.002,h+.009,.037,i===1?"講義室等":"生協",paper);
    for(let j=0;j<2;j++){
      const v=h+.016+j*.022;
      stroke(x+.027,t,.153-.011*i,v,v+.005,slate);
      stroke(x-.146,t,.127-.014*i,v,v+.005,slate);
      stroke(x-.286,t,.121-.018*j,v,v+.005,slate);
    }
  }
  // The flap over the first legend line projects out of the wall.
  if(cap>1.49){
    stroke(x+.208,t+.007,.464,1.365,1.437,panel);
    m.quad([P(x-.016,t+.009,1.367),P(x+.445,t+.008,1.381),
      P(x+.429,t+.063,1.455),P(x-.018,t+.029,1.423)],null,linen);
    m.quad([P(x-.018,t+.029,1.423),P(x+.429,t+.063,1.455),
      P(x+.435,t+.048,1.48),P(x-.005,t+.008,1.44)],null,granite);
  }
  function plan(x,h,w,H,style){
    const mark=(u,v,W,V,c,l=0)=>stroke(x-w*u,t+.002+l*.001,w*W,h+v*H,h+(v+V)*H,c);
    mark(0,.08,.914,.794,panel);
    for(const side of [-1,1]){
      mark(side*.221,.205,.326,.521,paper,1);
      for(let i=0;i<9;i++){
        const s=side*(.019+.049*i);
        mark(s,.089,.002,.114,slate,1);
        mark(s,.735,.002,.126,slate,1);
      }
      for(let i=0;i<7;i++)mark(side*.421,.149+.099*i,.067,.006,slate,1);
    }
    const fill=style===0?teal:navy;
    if(style===2){
      mark(-.41,.247,.016,.509,gold,2);
      mark(.372,.217,.034,.494,teal,2);
    }else{
      for(let i=0;i<3;i++)mark(0,.243+.151*i,.081,.138,fill,2);
      mark(-.259,.36,.105,.133,fill,2);
      if(!style){
        mark(.229,.387,.163,.102,gold,2);
        mark(.362,.294,.051,.247,gold,2);
      }else{
        for(const side of [-1,1]){
          mark(.319*side,.389,.075,.11,navy,2);
          mark(side*.302,.157,.006,.229,red,2);
          mark(side*.151,.157,.303,.009,red,3);
        }
        mark(0,.118,.008,.091,red,3);
      }
    }
    mark(0,.013,.025,.043,red,2);
    mark(-.482,.41,.016,.046,red,2);
    mark(-.482,.357,.016,.046,navy,2);
  }
  plan(x,.782,.899,.461,0);
  face(U,t-.014,.497,.023,1.279,1.677,paper);
  plan(U,1.301,.465,.387,2);
  face(U,t-.012,.403,.019,.741,1.272,paper);
  stroke(U,t,.34,1.209,1.237,navy);
  plan(U,.789,.367,.394,1);
  for(let i=0;i<6;i++)stroke(U+.134-i*.055,t+.001,.039,1.216,1.227,paper);
  box(28.231,3.396,28.89,3.698,.007,ceiling+.035,white);
  box(28.232,3.621,28.892,3.702,0,.181,granite);
  box(28.232,3.621,28.892,3.703,1.703,1.786,ink);
  // Preserve the original wall if the western bay has been edited.
  if(!g.hasWest){
    box(28.898,5.706,29.063,6.177,.043,.677,red);
    face(28.886,5.909,.031,.228,.278,.454,linen);
    box(28.883,5.691,29.104,6.172,0,.043,edge);
  }
  round(27.018,4.389,.004,.011,.078,shadow,16);
  round(27.018,4.389,.012,.014,.069,alum,16);
  // 710.18: the second B1F marking is on the outer stair wall.
  const printEast=(t0,h,size,s)=>{
    const glyph=textCells(s,size);
    if(!glyph || cap<h+size)return;
    for(const [u,v,w,l] of glyph.rects){
      const t=t0+glyph.w*.5-u;
      m.quad([P(53.712,t,h+v),P(53.712,t-w,h+v),
        P(53.712,t-w,h+v+l),P(53.712,t,h+v+l)],[-a,b,0],ink);
    }
  };
  box(53.723,5.509,54.01,6.444,.007,2.887,white);
  box(53.718,5.501,53.911,6.034,0,.197,granite);
  printEast(5.766,1.645,.181,"B 1 F");
  box(53.705,6.006,53.735,6.248,1.344,1.664,paper);
  box(53.699,6.012,53.715,6.242,1.636,1.655,navy);
  for(const y of [6.041,6.116,6.199])for(let i=0;i<6;i++){
    const h=1.361+i*.042;
    box(53.697,y-.021,53.705,y+.021,h,h+.017,i%2?alum:navy);
  }
  box(53.706,6.407,53.725,6.426,1.411,2.861,linen);
  box(53.692,6.364,53.724,6.501,1.331,1.432,panel);
  box(53.703,5.527,53.848,6.227,.009,.964,granite);
  box(53.699,5.516,53.817,6.236,.957,.982,panel);
}

// Pairs in the main part of the hall run east–west. In the passage
// leading to the court the ceiling narrows and the light turns 90°.
function basementLights(g,f){
  const {P,m,box,face,round,paint,white,paper,linen,edge,panel,shadow,ink,grey}=g;
  const lamp=[1,0,1,78/255],green=[0,1,0,78/255],z=ceiling;
  const plaster=paint("#e3e0d6");
  for(const [l,r,y,t] of [[29.103,46.562,.817,6.087],
    [21.607,24.125,3.334,6.083],[24.125,26.757,3.334,f.lowerWest?5.169:6.083],
    [26.757,29.103,3.334,6.083],[46.562,54.129,3.464,f.lowerEast?5.154:6.088],
    [37.158,38.626,-4.628,.817]])
    box(l,y,r,t,z,z+.112,plaster);
  // Two open slots. Cross pipes and drops are visible in the direction
  // of the hall. No backlit void into the rooms on the next floor.
  box(36.55,-4.89,39.21,.841,2.951,3.017,ink);
  for(const x of [37.157,38.627]){
    box(x-.019,-4.608,x+.019,.81,2.493,2.679,edge);
    box(x-.024,-4.608,x+.024,.81,2.486,2.503,panel);
  }
  for(const x of [36.877,37.016,38.812,38.98]){
    face(x,-2.104,.091,5.371,2.823,2.902,shadow);
    for(const y of [-4.121,-1.15,.415])face(x,y,.127,.051,2.792,2.958,grey);
  }
  for(const y of [-4.458,-3.331,-1.345,.653]){
    face(37.88,y,2.335,.071,2.683,2.778,shadow);
    for(const x of [37.206,38.569])face(x,y,.028,.028,z+.052,2.896,grey);
  }
  function light(x,y,rotate=false){
    const size=(w,d)=>rotate?[d,w]:[w,d];
    face(x,y,...size(1.276,.226),z-.004,z+.025,panel);
    face(x,y,...size(1.242,.201),z-.007,z-.003,white);
    face(x,y,...size(1.217,.172),z-.009,z-.006,lamp);
  }
  for(const x of stations)for(const y of rows)light(x,y);
  light(37.891,-2.157,true);
  light(25.461,4.563);
  light(49.735,4.534);
  for(const [x,y] of [[32.398,3.462],[37.884,3.034],[45.711,3.994],[44.545,5.247],[27.819,4.763]]){
    face(x,y,.641,.625,z-.004,z+.002,edge);
    face(x,y,.624,.609,z-.005,z-.003,plaster);
    face(x,y-.26,.056,.021,z-.012,z-.005,shadow);
  }
  for(const [x,y] of [[37.902,1.179],[39.278,3.767],[37.90,-3.656],[34.248,3.14]]){
    round(x,y,z-.025,z+.003,.056,white);
    round(x,y,z-.039,z-.022,.027,panel);
    round(x,y,z-.043,z-.036,.015,ink);
  }
  // Dome by the sign, including a dark optical core.
  round(37.956,1.175,z-.057,z-.024,.076,white,16);
  round(37.956,1.175,z-.074,z-.055,.048,shadow,16);
  round(37.956,1.175,z-.086,z-.072,.026,ink);
  for(const [x,y,angle] of [[37.86,3.694,true],[37.892,-4.167,false],[50.472,4.534,true]]){
    // From the west corridor a right arrow points to the southern
    // exit, mounted on a two-sided blade (IMG_1381 676.64).
    const q=(u,v,h)=>P(x+(angle?v:u),y+(angle?(x<40?-u:u):v),z+h);
    const part=(l,r,v,h,H,c)=>m.quad([q(l,v,h),q(r,v,h),q(r,v,H),q(l,v,H)],null,c);
    face(x,y,angle?.078:.18,angle?.18:.078,z-.185,z+.003,white);
    face(x,y,.201,.204,z-.034,z+.002,panel);
    for(const k of [-1,1]){
      const t=.041*k;
      part(-.077,.077,t,-.176,-.036,angle?lamp:green);
      if(angle){
        part(-.062,.044,t*1.02,-.115,-.093,green);
        for(const i of [-1,1])m.quad([q(-.021,t*1.02,-.106+i*.052),q(.01,t*1.02,-.106+i*.052),
          q(.065,t*1.02,-.106),q(.031,t*1.02,-.106)],null,green);
      }else{
        part(-.041,-.031,t*1.02,-.161,-.058,lamp);
        part(-.041,.032,t*1.02,-.067,-.058,lamp);
        part(-.008,.009,t*1.02,-.099,-.075,paper);
        part(-.018,.017,t*1.02,-.131,-.105,lamp);
        part(-.021,-.009,t*1.02,-.154,-.128,lamp);
        part(.009,.029,t*1.02,-.158,-.129,lamp);
      }
    }
  }
}

// Shape of the warm-lit recess as seen from the gallery. The lift and
// cabinet have no motion in the two passes, so the reveals are closed.
function liftLobby(g,full){
  const {box,face,round,paint,ink,steel,white,panel,paper,shadow,edge,granite,dark,linen,grey}=g;
  const shell=paint("#f5efdd"),rim=paint("#d4ceb4"),mint=paint("#d5ddc1");
  const frame=paint("#f1efd6"),nickel=paint("#aaa485");
  const x=48.406,y=1.255,h=2.09;
  box(47.11,1.284,47.342,3.416,.005,2.462,shell);
  box(49.465,1.303,49.494,3.603,.004,2.462,shell);
  box(49.455,1.381,49.482,3.483,.0,.201,rim);
  // Reveals and stone returns. The wall on the right cuts back to a
  // flush utility cupboard. The two leaves meet at the round latch.
  for(const side of [-1,1]){
    const X=x+side*.461,L=side<0?47.342:X,R=side<0?X:49.465;
    box(L,1.261,R,1.475,.005,2.46,shell);
    box(L,1.45,R,1.488,.003,.206,rim);
    box(X-.017,y-.037,X+.017,1.529,0,h+.047,frame);
    face(X,1.502,.026,.057,.008,h+.032,frame);
    const s=x+side*.232;
    face(s,y,.457,.068,.013,h,mint);
    face(s,y+.038,.455,.008,.012,.039,paint("#b5bb9e"));
    face(s,1.239,.464,.051,h-.014,h+.033,nickel);
    box(47.335,2.15+.264*side-.259,47.366,2.15+.264*side+.259,.013,1.997,white);
  }
  box(47.356,2.143,47.368,2.157,.013,1.997,edge);
  // Metal threshold and the dark parting line between the leaf edges.
  face(x,y-.009,.934,.044,.015,h,shadow);
  face(x,y+.097,.936,.242,.001,.012,nickel);
  for(const t of [1.32,1.346])face(x,t,.922,.009,.011,.014,shadow);
  box(47.875,1.264,48.935,1.472,h+.002,2.453,shell);
  face(x,1.384,.984,.268,h,h+.044,frame);
  box(47.342,1.606,47.355,2.698,.006,2.025,shadow);
  for(const t of [1.613,2.685]){
    box(47.344,t-.016,47.368,t+.016,.003,2.022,frame);
    for(const v of [.169,1.006,1.763])round(47.374,t,v,v+.102,.012,nickel,8);
  }
  box(47.341,2.697,47.357,3.416,.001,.201,rim);
  for(const v of [.937,1.034]){
    g.tube([47.365,2.113,v],[47.411,2.113,v],.03,nickel);
    g.tube([47.405,2.113,v],[47.419,2.113,v],.022,shadow);
  }
  // Indicator, two push buttons and the small notice left of them.
  const x0=48.999;
  face(x0,1.492,.09,.026,.864,1.599,nickel);
  face(x0,1.508,.077,.012,1.424,1.58,dark);
  face(x0,1.517,.033,.01,1.507,1.518,paint("#ffbd6d"));
  face(x0+.011,1.518,.009,.01,1.521,1.551,paint("#ef884a"));
  for(const v of [.956,1.238]){
    g.tube([x0,1.499,v],[x0,1.518,v],.025,edge,12);
    g.tube([x0,1.516,v],[x0,1.524,v],.018,ink,12);
    face(x0,1.526,.018,.005,v-.004,v+.004,linen);
  }
  face(x0,1.518,.04,.012,1.015,1.068,paint("#525783"));
  face(49.141,1.487,.167,.022,1.306,1.604,paper);
  face(49.141,1.501,.165,.01,1.51,1.594,paint("#3a507d"));
  for(let j=0;j<4;j++)face(49.143,1.502,.137-.013*(j%2),.014,1.34+.041*j,1.348+.041*j,grey);
  for(const [s,t] of [[47.19,3.576],[49.505,3.536]]){
    face(s,t,.086,.162,0,2.485,granite);
    face(s,t+.091,.106,.021,.002,2.481,steel);
  }
  box(47.123,3.417,47.343,3.461,.006,2.444,rim);
  box(47.113,3.551,47.204,3.639,.007,2.453,granite);
  box(47.155,3.473,49.527,3.642,.002,.009,granite);
  const {tube,red}=g,brown=paint("#655746");
  // The folded pair on the other side secures the east opening.
  for(const [t,k] of [[3.877,1],[5.377,-1]]){
    face(54.417,t,.963,.066,.015,2.062,white);
    face(54.425,t+k*.038,.194,.009,1.334,1.424,paper);
    face(54.425,t+k*.044,.188,.01,1.361,1.426,red);
    print(g,54.425,t+k*.05,1.369,.038,"防 火 戸",paper,k);
    for(const h of [.203,.934,1.731])round(53.971,t+.024*k,h,h+.186,.023,edge);
    tube([54.814,t,.951],[54.814,t+.054*k,.951],.031,brown,12);
  }
  box(53.961,3.716,54.242,3.856,.002,2.029,white);
  box(53.974,5.396,54.224,5.59,.009,2.034,white);
  box(54.003,3.809,54.842,5.478,2.039,2.415,panel);
  box(53.933,3.874,54.036,5.386,2.023,2.066,panel);
  // Side door to the left of the recess in IMG_1381 704.20.
  box(49.523,2.957,49.871,3.614,.009,2.544,white);
  box(51.002,2.982,51.11,3.631,.009,2.491,white);
  box(49.854,2.907,51.032,3.617,2.061,2.491,white);
  for(const s of [49.875,51.006])face(s,3.003,.064,.189,0,2.109,edge);
  face(50.441,3.011,1.177,.189,2.041,2.119,edge);
  box(50.999,3.601,54.027,3.629,.005,2.498,white);
  box(51.009,3.601,54.027,3.642,0,.199,granite);
  box(46.429,3.606,47.184,3.697,.012,2.489,white);
  box(46.441,3.664,47.19,3.704,.002,.216,granite);
  box(46.442,3.667,47.19,3.709,1.703,1.784,ink);
  const s=46.952;
  face(s,3.716,.235,.014,1.303,1.605,paper);
  face(s,3.724,.193,.009,1.554,1.577,grey);
  for(let i=0;i<5;i++)for(let j of [0,1])face(s-.077+j*.154,3.725,.026,.008,
    1.341+.04*i,1.374+.04*i,i===j?steel:panel);
  if(!full)return;
  box(47.222,1.163,49.566,3.634,2.427,2.525,shell);
  box(47.181,3.491,49.565,3.636,2.421,2.517,granite);
  g.tube([48.268,2.611,2.415],[48.268,2.611,2.432],.091,frame,24);
  g.tube([48.268,2.611,2.409],[48.268,2.611,2.421],.073,[1,0,1,78/255],24);
  // Frame of the folded doors, open from both sides.
  box(53.916,3.742,54.21,5.493,2.024,2.498,linen);
  box(53.703,3.637,54.017,5.529,2.117,2.513,white);
}

// B1 at the foot of the east stairs (IMG_1381 707.11). The travel
// follows the visible overhead track. Reuse the single-door transform
// for the solid panel, its narrow dark light and both grips.
export function lowerSlide(beam,s0,s1,z,Z){
  const tag=78/255;
  const grey=[.732,.722,.657,tag],edge=[.606,.602,.553,tag],metal=[.488,.489,.463,tag];
  const ink=[.173,.16,.155,tag],paper=[.98,.973,.942,tag];
  beam(s0,s1,z+.016,Z,0,.038,grey);
  for(const side of [-1,1]){
    const plate=(d,w,h,H,c,offset=.022,thick=.007)=>
      beam(s1-d-w/2,s1-d+w/2,z+h,z+H,side*offset,thick,c);
    plate(.24,.206,1.01,1.628,edge);
    plate(.24,.178,1.035,1.609,ink,.026);
    plate(.24,.153,1.345,1.533,paper,.031);
    plate(.24,.109,1.466,1.485,edge,.035);
    plate(.244,.199,.213,.836,edge);
    for(let i=0;i<14;i++)plate(.244,.19,.224+i*.042,.25+i*.042,grey,.027);
    for(const h of [.848,1.181])plate(.068,.024,h,h+.022,metal,.048,.061);
    plate(.068,.026,.803,1.259,metal,.078,.026);
  }
  for(const [d,h,H,w,c] of [[.661,1.222,1.402,.278,paper],[.662,1.469,1.618,.113,paper],
    [.656,1.509,1.579,.035,ink],[.658,1.308,1.323,.122,edge],[.66,1.263,1.271,.198,edge]])
    beam(s1-d-w/2,s1-d+w/2,z+h,z+H,c===paper?.023:.028,.006,c);
}


// A pair of shallow lockers, mobile cabinet and an open trolley. Seen
// around opposite edges of the pier in 707.11 / 708.15. Contents behind
// the end panels, exact number of vents and the casters are estimates.
function serviceBay(g,full){
  const {box,face,round,tube,paint,panel,edge,steel,shadow,grey,linen,ink,paper,white,dark,granite}=g;
  const enamel=paint("#e8e6d6"),body=paint("#d4cda8"),rubber=paint("#443e32");
  box(46.726,6.732,47.146,7.774,.047,1.793,enamel);
  for(const y of [6.995,7.511]){
    box(47.146,y-.253,47.171,y+.253,.071,1.774,white);
    box(47.162,y+.152,47.187,y+.167,.73,.869,edge);
    box(47.17,y-.055,47.177,y+.055,1.723,1.746,steel);
    for(let i=0;i<5;i++){
      const h=i<2?1.644-i*.062:.133+(i-2)*.036;
      box(47.17,y-.174,47.182,y+.174,h,h+.021,edge);
      box(47.172,y-.174,47.186,y+.174,h+.016,h+.027,linen);
    }
  }
  box(46.742,6.753,47.145,7.752,.005,.069,grey);
  // Cabinet's edge is above the floor. Castors sit inside the corners.
  box(46.773,8.091,47.277,9.172,.139,.948,body);
  box(46.754,8.076,47.283,9.186,.918,.984,linen);
  box(47.274,8.095,47.282,9.152,.172,.231,shadow);
  box(46.832,8.062,47.155,8.098,.315,.348,shadow);
  box(46.788,8.043,47.197,8.092,.156,.184,steel);
  for(const x of [46.813,47.213])for(const y of [8.17,9.089]){
    round(x,y,.064,.147,.023,edge);
    tube([x,y-.026,.049],[x,y+.026,.049],.047,rubber,10);
  }
  for(const x of [46.857,46.895,46.97])
    tube([x,8.876,.972],[x-.054,8.78,1.419],.018,ink);
  round(46.951,8.481,.986,1.204,.099,paint("#5b8086"));
  round(46.951,8.481,1.205,1.225,.086,paint("#829895"));
  box(46.741,9.324,46.903,9.523,.01,.696,paint("#a6aa47"));
  // Small metal trolley with dark pads tucked against the stair wall.
  for(const x of [51.055,51.485]){
    for(const t of [9.434,10.056]){
      round(x,t,.042,1.166,.016,steel);
      tube([x-.021,t,.05],[x+.021,t,.05],.048,rubber,10);
    }
    tube([x,9.429,1.166],[x,10.056,1.166],.016,steel);
    tube([x,9.429,.872],[x,10.056,.872],.013,steel);
  }
  for(const h of [.101,.541,.843]){
    box(51.024,9.411,51.512,10.071,h,h+.028,shadow);
    box(51.047,9.421,51.482,10.051,h+.025,h+.052,rubber);
  }
  // End wall below the old flight. Keep the track 35 mm clear of the
  // folded leaf and the entire doorway clear of the landing platform.
  box(46.66,10.568,47.221,10.714,0,3.405,white);
  box(48.203,10.568,49.357,10.652,0,2.21,white);
  box(48.219,10.568,49.155,10.701,2.206,3.46,white);
  for(const [x,X] of [[46.677,47.209],[48.221,49.358],[50.419,51.548]]){
    box(x,10.543,X,10.592,.007,.211,granite);
    if(x<50.419)box(x,10.537,X,10.616,1.702,1.781,dark);
  }
  for(const x of [47.224,48.212]){
    face(x,10.683,.074,.249,0,2.124,steel);
    face(x,10.549,.031,.023,0,2.129,panel);
  }
  box(47.205,10.57,48.232,10.67,2.112,3.38,white);
  face(47.719,10.668,1.053,.254,2.074,2.129,steel);
  face(47.718,10.564,.196,.029,2.274,2.529,grey);
  for(let j=0;j<7;j++)face(47.718,10.545,.18,.023,2.276+j*.034,2.289+j*.034,steel);
  face(48.443,10.523,.164,.028,1.719,1.771,panel);
  print(g,48.445,10.504,1.723,.039,"B37",ink,-1);
  face(49.363,10.621,.063,.169,0,1.936,panel);
  face(51.441,10.621,.063,.169,0,1.936,panel);
  box(49.126,10.55,51.563,10.671,1.938,2.218,white);
  face(50.401,10.611,2.142,.147,1.842,1.987,panel);
  face(50.401,10.551,2.069,.091,1.831,1.846,shadow);
  box(50.433,10.649,51.55,10.688,.194,1.839,white);
  face(49.889,10.594,.051,.108,2.023,2.14,dark);
  tube([49.171,10.523,2.131],[49.899,10.523,2.131],.013,linen);
  // A plain partition beside the return, behind the sloped parapet.
  box(51.351,5.459,51.426,6.293,.002,3.409,white);
  box(51.36,6.186,51.574,6.295,.009,3.373,white);
  box(51.445,6.22,51.534,10.594,.005,3.394,white);
  box(51.433,6.229,51.552,10.594,.001,.196,granite);
  if(!full)return;
  const lamp=[1,0,1,78/255];
  // Taper of the soffit seen over the right-hand doorway comes from
  // honkanFlight. The pipes terminate on the beam before the landing.
  box(48.673,5.301,49.138,10.556,2.431,3.419,white);
  box(51.401,6.312,51.745,10.73,3.363,3.541,white);
  box(46.653,5.927,51.616,6.205,3.062,3.38,white);
  box(46.56,5.127,51.647,5.293,2.49,3.396,white);
  // IMG_1381 at 709.13 / 710.18. The underside steps back twice.
  // Its far edge meets the right wall near t=7.18, h=3.05. Keep
  // the beam and the whole reveal behind the first stair nosing.
  box(51.417,5.146,54.024,5.949,2.426,2.992,white);
  box(51.414,5.925,53.747,6.409,2.764,3.439,panel);
  box(51.426,6.389,53.765,7.182,3.049,3.479,white);
  box(46.669,5.161,49.176,10.637,3.37,3.407,panel);
  box(49.118,5.178,51.586,8.701,3.398,3.461,panel);
  box(46.683,10.123,49.06,10.719,2.982,3.386,white);
  for(const x of [47.861,48.338]){
    tube([x,5.262,2.825],[x,10.115,2.825],.028,linen);
    tube([x,10.115,2.825],[x,10.115,3.123],.028,linen);
    for(const y of [6.036,7.74,9.537]){
      box(x-.111,y-.023,x+.108,y+.026,2.781,2.801,white);
      tube([x,y-.028,2.825],[x,y+.034,2.825],.041,steel);
    }
  }
  for(const y of [7.066,9.262]){
    tube([47.377,y,2.743],[50.157,y,2.743],.012,linen);
    for(const x of [47.377,48.668,50.157]){
      const H=x>49 && y>9.?3.093:3.425;
      round(x,y,2.74,H,.008,grey,6);
      round(x,y,H-.015,H,.031,edge);
    }
  }
  for(const y of [7.467,8.328]){
    for(const s of [-1,1])tube([50.061,y,2.627],[50.061+.217*s,y,3.432],.006,shadow,6);
    round(50.061,y,2.611,2.674,.016,edge);
  }
  tube([50.061,6.098,2.645],[50.061,7.401,2.645],.023,white);
  face(50.061,7.892,.133,1.267,2.557,2.638,linen);
  face(50.061,7.892,.162,1.274,2.545,2.574,white);
  for(const x of [50.027,50.095]){
    tube([x,7.288,2.543],[x,8.502,2.543],.021,lamp);
    for(const y of [7.278,8.512])face(x,y,.048,.031,2.521,2.569,panel);
  }
}

// The west half of the corridor begins with a fire door folded against
// each wall, plus the adjacent flush service leaf on the south side.
// The small round cover on the axis is distinct from the large black
// access hatch at the foot of the stairs (658.50 / 661.81).
function westReturn(g,full){
  const {box,face,round,tube,paint,panel,edge,steel,shadow,grey,ink,linen,paper,white,dark,granite,red}=g;
  const enamel=paint("#f2ecdf"),brown=paint("#64584a");
  for(const [t,k,X] of [[3.755,1,22.304],[5.507,-1,21.834]]){
    const w=X-21.022,x=21.022+w*.5;
    face(x,t,w,.049,.014,2.141,enamel);
    box(21.018,t-.041,21.063,t+.041,.012,2.097,steel);
    for(const h of [.19,1.013,1.817])round(21.064,t+.022*k,h,h+.136,.023,shadow,8);
    face(x,t+k*.029,.182,.01,1.373,1.446,paper);
    face(x,t+k*.035,.174,.009,1.396,1.449,red);
    print(g,x,t+k*.041,1.4,.035,"防 火 戸",paper,k);
    for(const v of [1.38,1.387])face(x,t+k*.035,.127,.007,v,v+.0025,grey);
    const u=X-.083;
    tube([u,t,.951],[u,t+.039*k,.951],.031,brown,12);
    tube([u,t+.039*k,.951],[u,t+.047*k,.951],.018,steel,12);
  }
  face(22.958,3.693,1.273,.063,0,2.136,shadow);
  face(22.953,3.726,1.243,.023,.019,2.107,enamel);
  face(22.986,3.739,.179,.008,1.373,1.447,paper);
  face(22.986,3.743,.173,.006,1.395,1.446,red);
  print(g,22.986,3.748,1.4,.035,"防 火 戸",paper);
  for(const x of [22.361,22.901]){
    tube([x,3.735,.952],[x,3.763,.952],.029,brown,12);
    tube([x,3.763,.952],[x,3.774,.952],.016,steel,12);
  }
  // Projecting lip and jambs, continuation of the dark line in the
  // west corridor, and the thin steel strip inset in the floor.
  box(20.938,3.551,21.067,3.765,0,2.437,white);
  box(20.953,5.484,21.061,5.822,0,2.456,white);
  box(20.952,3.678,21.069,5.721,2.048,2.506,white);
  box(21.049,5.541,21.837,5.79,0,2.394,white);
  box(21.028,3.586,21.952,3.731,0,2.381,white);
  box(21.036,3.583,23.871,3.671,2.11,2.548,enamel);
  box(23.63,3.634,23.9,3.751,.004,2.541,white);
  face(23.739,4.749,.092,1.971,.004,.009,granite);
  face(22.294,4.519,.014,1.606,.004,.01,steel);
  round(22.304,4.349,.006,.012,.067,grey,12);
  round(22.304,4.349,.011,.015,.057,linen,12);
  // End wall. Keep the opening under the landing and the side door
  // free of obstacles. Extend the right skirting only to the recess.
  box(24.178,5.848,24.211,10.698,.004,3.494,white);
  box(24.174,6.174,24.247,10.756,3.492,3.708,white);
  box(24.175,7.39,24.248,10.752,3.706,4.463,white);
  box(24.185,5.824,24.272,5.934,.017,2.504,white);
  box(24.172,5.806,24.328,5.872,.002,.18,granite);
  box(24.151,5.816,24.243,5.854,.018,2.498,paper);
  box(26.69,6.146,26.78,7.608,0,2.947,white);
  box(26.68,9.059,26.742,10.699,.001,2.434,white);
  box(26.655,6.143,26.764,7.611,.001,.128,dark);
  box(26.653,9.048,26.768,10.711,.001,.128,dark);
  box(26.694,6.115,26.938,6.181,.003,2.474,white);
  box(26.684,6.108,26.953,6.157,.007,.136,dark);
  // Solid return beside the red box, visible in both pans towards
  // B39B. The yellowed base does not run across the exit.
  box(28.59,5.39,29.126,6.161,.003,2.509,white);
  box(28.581,5.384,29.128,6.154,.011,.198,granite);
  box(28.58,5.383,29.131,6.141,1.706,1.783,ink);
  box(28.367,5.651,28.603,6.101,.126,.724,red);
  box(28.352,5.645,28.603,6.109,.706,.736,paint("#9c4033"));
  box(28.362,5.65,28.601,6.105,.096,.149,paint("#782c22"));
  box(28.526,5.635,28.547,5.663,.365,.577,shadow);
  box(28.391,5.647,28.47,5.652,.183,.195,linen);
  // Brushed metal frame. The small black room label is illegible.
  for(const t of [7.615,9.047])box(26.657,t-.022,26.836,t+.022,0,1.859,edge);
  box(26.66,7.592,26.818,9.066,1.818,1.857,grey);
  box(26.676,7.294,26.713,7.547,1.722,1.812,ink);
  box(26.67,7.422,26.687,7.521,1.754,1.774,paper);
  box(26.681,7.453,26.697,7.546,1.633,1.706,edge);
  box(26.677,7.465,26.69,7.534,1.642,1.695,paper);
  for(const [x,X] of [[24.107,25.263],[26.358,26.69]]){
    box(x,10.655,X,10.75,.002,2.207,white);
    box(x,10.612,X,10.688,.004,.195,granite);
    box(x,10.641,X,10.702,1.699,1.788,dark);
  }
  for(const x of [25.259,26.36])face(x,10.697,.051,.228,.007,1.871,edge);
  face(25.81,10.693,1.153,.225,1.808,1.87,edge);
  // The cover and its square inset stay flush.
  const x=26.197,t=6.352;
  face(x,t,.766,.762,.003,.009,edge);
  round(x,t,.008,.016,.317,brown,36);
  round(x,t,.016,.019,.304,ink,36);
  for(let j=-11;j<12;j++){
    const r=j*.024,u=Math.sqrt(.292**2-r*r);
    face(x,t+r,u*2,.007,.019,.021,shadow);
  }
  if(!full)return;
  box(21.021,3.621,21.72,5.974,2.383,2.504,white);
  box(21.062,5.612,22.011,6.276,2.106,2.473,white);
  box(23.677,3.612,23.809,5.907,2.417,2.519,panel);
  // At 660.65 the white beam meets the wall above the dark stone
  // coping. The small surface conduit follows the lower arris.
  box(21.984,6.627,24.195,7.009,2.966,3.523,white);
  box(21.985,6.608,24.176,6.628,2.972,2.989,linen);
  box(24.165,5.128,24.242,8.292,2.766,3.392,white);
  box(24.202,6.123,24.316,10.734,3.408,4.241,white);
  box(24.122,5.162,26.712,5.329,2.491,3.374,white);
  box(24.185,5.138,26.826,8.798,3.337,3.444,white);
  box(24.185,6.441,26.741,10.664,3.319,3.367,panel);
  box(26.682,6.178,26.798,10.719,1.852,3.419,white);
  // Exposed supply and three short returns crossing under the landing.
  tube([24.209,10.596,2.629],[25.937,10.596,2.629],.026,panel);
  tube([25.937,10.596,2.629],[25.937,10.596,2.226],.026,panel);
  tube([25.937,10.596,2.226],[26.705,10.596,2.226],.026,panel);
  tube([25.635,5.179,2.858],[25.635,9.657,2.858],.032,white);
  for(const y of [6.4,8.316]){
    tube([24.843,y,2.781],[26.544,y,2.781],.012,steel);
    for(const x of [24.997,26.436])round(x,y,2.775,3.389,.012,shadow,7);
  }
}

// Narrow double steel door shown broadside at 661.81, with one round
// latch below the pull. A seam is visible despite the small clear width.
export function lowerUtility(beam,s0,s1,z,Z,hinge){
  const face=[.281,.275,.207,78/255],iron=[.183,.178,.155,78/255],shine=[.812,.783,.671,78/255];
  const start=hinge<=s0;
  const x=start?s1:s0,w=start?s0:s1;
  beam(s0,s1,z,Z,0,.038,face);
  beam(x-.003,x+.003,z,Z,0,.046,iron);
  for(const h of [.18,.884,1.717])
    beam(w-.013,w+.013,z+h,z+h+.098,0,.064,iron);
  if(!start)return;
  const u=x-.041;
  for(const h of [.957,1.049]){
    beam(u-.023,u+.023,z+h-.023,z+h+.023,0,.094,iron);
    for(const side of [-1,1])beam(u-.018,u+.018,z+h-.013,z+h+.012,.051*side,.014,shine);
  }
  beam(s0+.061,s1-.025,Z-.078,Z-.059,-.036,.024,iron);
}
