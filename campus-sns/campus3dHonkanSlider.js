// The two glass partitions between the Honkan foyer and its 1F cross
// passage. IMG_1380.MOV 124.91 and 127.50-129.09. IMG_1381.MOV
// 884.34-886.39. The west opening is visible at 142.60 and 143.80.
// The fixed panes are part of the floor. Do not draw them a second time.
export function hallSlider(solid,glass,point,beam,normal,l,r,z,Z){
  const steel=[.649,.619,.544,8/255],bronze=[.261,.231,.192,8/255];
  const gasket=[.165,.154,.141,8/255],letter=[.118,.374,.539,8/255],paper=[.938,.933,.831,8/255];
  const amber=[.741,.386,.079,8/255];
  const first=l<.15;
  beam(l,r,z,z+.072,0,.041,steel);
  beam(l,r,z+.007,z+.014,0,.044,bronze);
  beam(l,r,z+.061,z+.073,0,.044,[.824,.792,.701,8/255]);
  beam(l,r,Z-.045,Z,0,.047,steel);
  for(const u of [l+.01,r-.01]){
    beam(u-.01,u+.01,z+.073,Z-.043,0,.027,steel);
    const k=first?-1:1;
    if((u<l+.023)!==first)
      beam(u-.005,u+.005,z+.069,Z-.033,k*.003,.035,gasket);
  }
  const a=point(l+.019,0),b=point(r-.019,0);
  glass.quad([[a,z+.071],[b,z+.071],[b,Z-.038],[a,Z-.038]],[...normal,0],[1,0,1,7/255]);
  // Small blue arrow and a triangular caution sticker travel with the
  // leaf. Their blank borders remain visible from the opposite side.
  const x=first?r-.126:l+.126;
  const mark=first?l+.068:r-.068;
  beam(mark-.021,mark+.021,z+.564,z+.636,-.008,.003,paper);
  beam(mark-.014,mark+.014,z+.588,z+.616,-.011,.003,steel);
  for(const sign of [-1,1]){
    const dir=normal.map(q=>q*sign);
    const N=[...dir,0];
    const tri=(u,w,h,k,t,c)=>{
      solid.quad([[point(x-u,sign*t),z+h],[point(x+u,sign*t),z+h],
                  [point(x+w,sign*t),z+k],[point(x-w,sign*t),z+k]],N,c);
    };
    tri(.073,.01,1.269,1.394,.009,paper);
    tri(.009,.012,1.317,1.397,.011,letter);
    tri(.012,.012,1.276,1.293,.011,letter);
    for(const j of [-1,1]){
      const u=x+j*.044;
      beam(u-.011,u+.011,z+1.294,z+1.322,sign*.011,.002,amber);
    }
    beam(x-.079,x+.079,z+1.189,z+1.239,sign*.009,.002,letter);
    beam(x-.074,x+.074,z+1.193,z+1.235,sign*.011,.002,paper);
    const S=first?-1:1;
    solid.quad([[-.034,-.006],[.03,-.006],[.03,.006],[-.034,.006]].map(([d,h])=>
      [point(x+d*S,sign*.014),z+1.212+h]),N,letter);
    solid.quad([[.014,-.021],[.048,-.002],[.048,.002],[.014,.021]].map(([d,h])=>
      [point(x+d*S,sign*.014),z+1.212+h]),N,letter);
  }
}

// Interior dimensions are measured from the centre of the foyer.
// IMG_1380.MOV 123.50, 124.03, 124.91, 125.68, 143.80, 144.08.
// IMG_1381.MOV 883.10, 883.64, 884.34. Full return, two fixed lights,
// two sliding leaves. The inner corner must clear the moving rail.
const layout=s=>s>0?{corner:5.261,mid:7.032,half:.843}:{corner:5.105,mid:6.851,half:.839};

export function alignScreen(walls,panes,local,ll,clear,s){
  const midX=37.876,toX=x=>midX+s*x;
  const {corner,mid,half}=layout(s);
  // A fine line square on the plan had been extruded as four walls.
  // Only replace this precise stock assembly and its matching return.
  const parts=s>0?[
    [43.546,8.720,43.309,8.722,.15],[43.413,8.557,43.414,8.825,.15],
    [43.473,8.587,43.478,8.823,.1],[43.355,8.582,43.349,8.828,.1]
  ]:[
    [32.460,8.710,32.222,8.712,.15],[32.354,8.550,32.354,8.819,.15],
    [32.414,8.581,32.418,8.817,.1],[32.296,8.576,32.290,8.822,.1]
  ];
  function match(w,l,b,r,t,thickness){
    if(w.t!==thickness || w.coords.length!==2 || w.doors?.length || w.wins?.length)return false;
    const [[x,y],[X,Y]]=w.coords.map(local);
    return Math.hypot(x-l,y-b,X-r,Y-t)<.012;
  }
  const posts=parts.map(q=>walls.find(w=>w.kind==="bstone" && !w.z0 && !w.h && match(w,...q)));
  const pane=(x,y,u,v)=>walls.find(w=>w.kind==="glass" && w.foyerPane &&
    w.z0===.03 && w.h===2.78 && match(w,toX(x),y,toX(u),v,.045));
  const side=pane(4.78,6.443,4.78,8.703),inner=pane(4.78,8.703,5.8,8.703);
  const outer=pane(7.30,8.703,8.34,8.703),end=pane(8.34,8.703,9.40,8.703);
  if(!side || ![inner,outer,end].every(w=>panes.includes(w)) || !posts.every(Boolean))return false;
  const x=toX(mid),u=toX(corner);
  const replace=[...posts,side,inner,outer,end];
  if(!clear(x-half-.04,8.556,x+half+.04,8.786,replace) ||
     !clear(u-.049,6.528,u+.049,8.74,replace))return false;
  const put=(w,a,b,c,d)=>{walls[walls.indexOf(w)]={...w,
    coords:[ll(toX(a),b),ll(toX(c),d)]}};
  put(side,corner,6.443,corner,8.703);
  put(inner,corner,8.703,mid-half,8.703);
  put(outer,mid+half,8.703,9.40,8.703);
  for(const w of [...posts,end])walls.splice(walls.indexOf(w),1);
  fitSide(walls,local,ll,clear,s);
  return true;
}

// West wall, clear in IMG_1380.MOV at 143.80/144.08. There is one
// flush white leaf here, distinct from the door two metres behind it.
// East, the same door from both sides at 124.91 and 883.10. Only
// change the head on the auto-generated stair landing return.
function fitSide(walls,local,ll,clear,s){
  const east=s>0;
  function stock(x,y,X,Y,t,door=false,stair=false) {
    return walls.find(w=>{
      if(w.kind!=="wall" || w.t!==t || w.coords.length!==2 ||
        (stair ? w.wins?.length!==1 || !w.wins[0].every((v,i)=>v===[2.59,5.02,1,2.3][i]) : w.wins?.length) ||
        (!door && w.doors?.length))return false;
      const [[a,b],[c,d]]=w.coords.map(local);
      return Math.hypot(a-x,b-y,c-X,d-Y)<.015;
    });
  }
  const jamb=east?stock(48.014,8.709,47.265,8.708,.24):stock(28.508,8.691,27.704,8.694,.24);
  const turn=east?stock(47.395,8.423,47.4,8.592,.22):stock(28.373,8.404,28.369,8.572,.22);
  const mark=(w,p={})=>{
    if(w)walls[walls.indexOf(w)]={...w,stairLining:true,screenLining:true,...p};
  };
  if(!jamb)return;
  const back=east?stock(47.594,10.869,48.508,10.869,.16,true):
                  stock(27.471,10.689,28.622,10.688,.2,true);
  const opening=back?.doors?.[0];
  if(back && !back.hardware && !back.doorFinish && back.doors?.length===1 &&
     opening.length===3 && opening[0]===0 && opening[1]===(east?.91:1.18) && opening[2]==="left"){
    mark(back,{hardware:east?"honkanSideEast":"honkanSideWest",doorFinish:"timber",
      doors:[[0,opening[1],east?"right":"left"]]});
  }
  mark(jamb);
  mark(turn);
  mark(east?stock(47.387,11.188,46.684,11.182,.94):stock(29.054,11.206,28.36,11.201,.87));
  if(east){
    const service=stock(48.017,8.712,49.037,8.712,.14,true);
    if(service?.hardware==="honkanStairDoor" && service.doorHeight==null)mark(service,{doorHeight:1.983});
    const backing=stock(48.987,8.538,48.990,10.744,.15,true);
    const inner=stock(48.895,8.682,48.931,9.829,.2,true);
    const jog=stock(47.418,10.419,47.416,11.651,.15);
    const tip=stock(47.513,10.186,47.518,10.422,.12);
    const wall=stock(49.187,8.543,49.178,13.613,.15,false,true);
    // Flush stone face and blind wall in 125.68. The two offset
    // jambs were connected to an old side opening, now backed by the
    // continuous stair wall. Keep the active door on the south face.
    const cut=(w,a,b)=>w?.doors?.length===1 && w.doors[0].length===2 &&
      w.doors[0][0]===a && w.doors[0][1]===b;
    if(wall && cut(inner,0,1.18) && cut(backing,.19,1.06) && service?.hardware==="honkanStairDoor"){
      mark(backing,{doors:[],screenBay:true});
      // The opening and the short jamb share one flush north face.
      const index=walls.findIndex(w=>w.coords===jamb.coords);
      if(index>=0)walls[index]={...walls[index],t:.14};
      walls.splice(walls.indexOf(inner),1);
      if(jog && tip){
        mark(jog,{coords:[ll(47.418,10.728),jog.coords[1]]});
        walls.splice(walls.indexOf(tip),1);
      }
    }
    mark(stock(48.974,10.73,48.507,10.735,.15));
    return;
  }
  const end=stock(26.695,8.524,26.690,10.718,.19);
  if(!end || !clear(26.817,8.606,27.686,8.768))return;
  walls.push({kind:"wall",t:.14,hardware:"honkanWestService",stairLining:true,
    screenLining:true,doorHeight:1.983,coords:[ll(26.693,8.694),ll(27.704,8.694)],
    doors:[[.104,.954,"left"]]});
}

// Timber leaves on the foyer side of the two service bays.
// Five recessed rails, on the east the bright lever is to the left.
// The west notices are visible behind the directory at 144.08.
export function hallTimber(beam,l,r,z,Z,west){
  const edge=[.132,.103,.078,8/255],brown=[.254,.207,.157,8/255];
  const high=[.346,.281,.207,8/255],metal=[.821,.702,.431,8/255];
  const paper=[.951,.921,.831,8/255];
  beam(l,r,z,Z,0,.046,brown);
  for(const side of [-1,1]){
    const face=(a,b,h,k,c,d=0)=>beam(a,b,z+h,z+k,side*(.024+d),.003,c);
    for(let j=0;j<5;j++){
      const h=.377+j*.364;
      face(l+.022,r-.023,h,h+.019,edge);
      face(l+.022,r-.023,h+.018,h+.024,high);
    }
    for(const u of [l+.016,r-.021])face(u-.008,u+.008,.005,Z-z-.026,edge);
    const latch=r-.088;
    beam(latch-.039,latch+.039,z+.928,z+1.131,side*.03,.014,metal);
    beam(latch-.019,latch+.019,z+.984,z+1.019,side*.056,.072,metal);
    beam(latch-.128,latch+.009,z+.988,z+1.014,side*.086,.027,metal);
    if(west && side===-1){
      const x=(l+r)*.5;
      face(x-.118,x+.115,1.38,1.667,paper,.003);
      face(x-.105,x+.098,1.596,1.622,brown,.006);
      face(x+.155,x+.322,1.626,1.863,paper,.003);
      for(let k=0;k<4;k++)face(x-.102,x+.088-.013*k,1.439+.027*k,1.444+.027*k,high,.006);
    }
  }
}

// IMG_1380 124.91 and 125.68, looking from the foyer towards the
// service bay. Controls and non-legible labels remain schematic.
function serviceFittings(G,trim){
  const {T}=G;
  const bronze=T("#817350"),paper=T("#f2f0e5"),rim=T("#524c3d");
  const green=T("#9eed94"),stone=T("#bcb39e"),white=T("#f3efdc");
  trim(11.012,11.037,-2.74,2.05,.302,.441,stone);
  trim(11.007,11.035,-2.74,2.05,.431,.448,bronze);
  trim(11.004,11.044,-2.17,.047,.304,.362,rim);
  trim(11.003,11.034,-2.063,.041,1.314,1.339,bronze);
  trim(10.98,11.039,-2.075,.079,1.317,1.331,bronze);
  trim(11.004,11.043,-1.157,.077,.451,.58,bronze);
  trim(10.998,11.021,-1.149,.061,.47,.564,paper);
  for(const t of [-1.136,-1.112])trim(10.994,11.013,t,.009,.493,.535,rim);
  // Card reader, label sheet and flush white jamb.
  trim(10.023,10.112,-2.739,.053,1.427,1.625,rim);
  trim(10.028,10.106,-2.689,.019,1.46,1.61,bronze);
  trim(10.043,10.087,-2.674,.012,1.497,1.589,green);
  trim(9.648,9.949,-2.683,.019,1.421,1.862,paper);
  for(let i=0;i<5;i++)trim(9.671+i%2*.024,9.924,-2.662,.004,1.449+i*.059,1.463+i*.059,bronze);
  trim(9.73,9.852,-2.66,.004,1.807,1.824,rim);
  trim(9.379,10.199,-2.674,.015,.303,.39,stone);
  trim(10.16,10.24,-2.766,.041,.303,2.291,white);
  trim(10.24,11.091,-2.765,.075,2.266,2.304,white);
  trim(10.242,11.095,-2.697,.01,2.263,2.277,bronze);
  // Short warm-grey skirting wrapping the outer wall.
  trim(8.496,9.646,-.863,.074,.304,.386,stone);
  trim(8.511,9.615,-.845,.066,2.792,2.861,bronze);
}

// Lower ceiling is flush to the head here. Lamp pairs straddle the
// sensors, not the centre of each 1F bay. 123.50 and 124.03 agree to
// within 130 mm at this assumed soffit height. West spacing inferred.
function screenCeiling(G,s,trim,corner,x){
  const {m,P,T,cut}=G;
  if(cut<3.11)return;
  const plaster=T("#ede8db"),cream=T("#e4ded0"),dark=T("#242622");
  const steel=T("#857e6f"),shine=T("#fcf1d6"),opal=T("#fffdf5");
  trim(corner-.05,11.254,-5.425,4.632,3.109,3.236,plaster);
  trim(corner-.061,corner+.047,-5.416,4.63,3.111,3.779,cream);
  trim(corner-.05,11.21,-.918,.146,3.11,3.756,cream);
  trim(8.46,11.13,-.954,.11,3.11,3.947,plaster);
  trim(corner-.05,11.253,-5.422,.057,3.11,3.67,cream);
  // Sensor housing, flanged bezel and recessed emitter. Swept profiles
  // stay round even when the camera looks vertically up at the track.
  const fixture=(u,y,profile)=>{
    const v=(i,[r,h])=>P(s*u+r*Math.cos(i*Math.PI/8),y+r*Math.sin(i*Math.PI/8),h);
    let rim=profile[0];
    for(const band of profile.slice(1)){
      for(let i=0;i<16;i++)m.quad([v(i,rim),v(i,band),v(i+1,band),v(i+1,rim)],null,band[2]);
      rim=band;
    }
    for(let i=1;i<15;i+=2)m.quad([v(0,rim),v(i+2,rim),v(i+1,rim),v(i,rim)],[0,0,-1],rim[3]);
  };
  for(const [u,t] of [[x,-1.561],[x,-4.204],[9.793,-1.423],[9.788,-3.77]]){
    fixture(u,t,[[.103,3.111],[.103,3.091,steel],[.083,3.089,shine],[.075,3.102,opal,opal]]);
  }
  for(const t of [-2.548,-3.137]){
    fixture(x,t,[[.092,3.11],[.094,3.092,steel],[.081,3.069,dark],[.054,3.056,dark,dark]]);
    const led=s*x;
    G.box(led-.009,t-.018,.018,.027,3.052,3.057,T("#78d69d"));
  }
  for(const u of [x-.846,x+.846]){
    trim(u-.246,u+.246,-3.524,.515,3.099,3.113,T("#aca598"));
    trim(u-.241,u+.241,-3.519,.505,3.096,3.111,plaster);
  }
}

// P and box use the entrance floor. The finished passage is 300 mm
// higher. Keep position and travel on the same axis as roomDoorBlocked.
export function addHallScreen(G,s,doors,service){
  const {P,T,m,box,cut}=G;
  if(cut<=.31)return;
  const sill=T("#8f8878"),steel=T("#b8b19f"),shine=T("#e1dccc"),shadow=T("#393731");
  const ox=T("#5c5141"),paper=T("#eee9df"),ink=T("#363537");
  const trim=(l,r,y,t,z,Z,c)=>box(s>0?l:-r,y,r-l,t,z,Z,c);
  const normal=[.13403617422,.99097643968];
  const {mid:centre,half,corner}=layout(s);
  const left=centre-half,right=centre+half;
  screenCeiling(G,s,trim,corner,centre);
  if(s>0 && service)serviceFittings(G,trim);
  trim(corner-.029,corner+.029,-5.091,2.315,.31,.39,steel);
  trim(corner-.031,corner+.031,-5.091,2.316,3.095,3.16,sill);
  trim(corner-.041,corner+.041,-2.839,.082,.313,3.201,steel);
  trim(corner-.042,corner-.033,-2.84,.084,.314,3.195,shine);
  for(const [l,r] of [[corner,left],[right,9.40]]){
    trim(l,r,-2.838,.076,.307,.386,steel);
    trim(l,r,-2.839,.078,.31,.325,shadow);
    trim(l,r,-2.84,.08,.376,.39,shine);
  }
  for(const x of [left,right,9.4]){
    trim(x-.022,x+.022,-2.831,.063,.39,3.113,steel);
    trim(x-.022,x-.014,-2.833,.066,.39,3.113,shine);
    trim(x+.015,x+.023,-2.833,.066,.39,3.113,sill);
  }
  // The operators sit within the ceiling, with two tracks at its lip.
  trim(corner,9.4,-2.866,.105,3.093,3.217,sill);
  trim(corner,9.4,-2.899,.062,3.091,3.116,shadow);
  trim(corner,9.4,-2.912,.015,3.093,3.202,steel);
  trim(corner,9.4,-2.913,.018,3.095,3.106,shine);
  trim(left,right,-2.902,.063,.302,.308,ox);
  trim(left,right,-2.888,.035,.308,.312,steel);
  trim(centre-.048,centre+.048,-2.903,.055,3.071,3.103,ink);

  const mid=s*centre,off=-.075;
  const [a,z0]=P(mid-half,-2.8,.315),[b,z1]=P(mid+half,-2.8,Math.min(3.095,cut));
  if(doors && z1-z0>1.41){
    doors.push({kind:"bi",motif:"honkanScreen",a,b,n:normal,off,z0,z1,width:half*2});
  }else if(z1>z0){
    // Static mesh exports and low section cuts still show the pair.
    for(const u of [-half,0]){
      box(mid+u,-2.89,half,.043,.315,.387,steel);
      for(const l of [u,u+half-.021])box(mid+l,-2.882,.021,.026,.387,3.095,steel);
      box(mid+u,-2.892,half,.046,3.047,3.095,steel);
      const pane=(v,h)=>P(mid+u+v,-2.875,Math.min(cut,h));
      if(cut>.387)G.glassy.quad([pane(.021,.387),pane(half-.021,.387),pane(half-.021,3.047),pane(.021,3.047)],
        [...normal,0],[.56,.60,.55,79/255]);
    }
  }

  // Paper faces on the fixed lights. The backs are intentionally
  // blank in the view from the passage. No captured text or graphics.
  const blue=T("#59668f"),red=T("#9d2d31"),cream=T("#fee68b");
  const label=(x,y,l,r,z,Z,c,d=0)=>trim(x+l,x+r,y+d,.002,z,Z,c);
  if(s>0){
    const nx=right+.18;
    const tag=(...a)=>label(nx,-2.774,...a);
    tag(-.151,.151,1.973,2.401,paper);
    tag(-.148,.148,1.981,2.041,blue,.003);
    tag(-.112,.097,2.349,2.365,red,.003);
    tag(-.134,.107,2.317,2.336,red,.003);
    if(cut>2.315){
      const face=(points,c)=>m.quad(points.map(([x,z])=>P(nx+x,-2.765,2.186+z)),[...normal,0],c);
      for(let i=0;i<20;i++){
        const at=(j,r)=>[r*Math.cos(j*Math.PI/10),r*Math.sin(j*Math.PI/10)];
        face([at(i,.102),at(i+1,.102),at(i+1,.085),at(i,.085)],red);
      }
      tag(-.021,.018,2.219,2.251,ink,.003);
      tag(-.027,.026,2.124,2.208,ink,.003);
      face([[-.067,.062],[-.057,.073],[.069,-.062],[.056,-.072]],red);
    }
    for(const x of [.094-.227,.098]){
      tag(x,x+.223,1.635,1.958,paper);
      for(let j=0;j<4;j++){
        const z=1.659+j*.072;
        tag(x+.013,x+.205,z,z+.064,cream,.003);
        tag(x+.013,x+.038,z,z+.062,ink,.006);
        tag(x+.05,x+.194-j*.009,z+.036,z+.047,ox,.006);
      }
    }
    tag(-.041,.119,1.486,1.562,paper);
    tag(-.036,.106,1.501,1.548,blue,.003);
    // Small plan and notice on the inside fixed glass.
    label(left-.393,-2.774,-.192,.193,1.601,1.914,T("#e8dcdb"));
    label(left-.393,-2.774,.197,.457,1.615,1.867,paper);
    for(const j of [-1,1]){
      const x=left-.392+j*.12;
      label(x,-2.771,-.016,.016,1.648,1.861,T("#afa2a4"));
      label(x,-2.771,-.035,.031,1.727,1.765,T("#afa2a4"));
    }
  }else{
    // West viewed from the directory. The notices are in a different
    // position and face the other way. The exit light is on the head.
    for(const j of [0,1]){
      const x=right+.178+.301*j;
      label(x,-2.833,-.144,.144,1.701,2.011,paper);
      for(let i=0;i<5;i++)label(x,-2.837,-.116,.116-i*.017,1.72+i*.035,1.728+i*.035,sill);
    }
    trim(centre-.153,centre+.153,-2.969,.171,2.991,3.246,shadow);
    trim(centre-.146,centre+.146,-2.975,.009,3.003,3.232,T("#efffff"));
    trim(centre-.103,centre+.105,-2.98,.006,3.017,3.211,T("#67c6a5"));
    trim(centre-.042,centre+.044,-2.985,.006,3.019,3.177,paper);
  }
  for(const u of [left-.059,right+.056]){
    label(u,-2.833,-.026,.026,.879,.951,paper);
    label(u,-2.833,-.019,.019,.901,.93,sill,-.003);
  }
}
