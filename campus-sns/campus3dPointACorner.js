// The glass corner behind the station signal. The north and west returns
// are seen together in S__47054853, 47104025/27/28 and 47104034/35.
// 09LD4656: roof T.P.42.7–43.2, rail ~43.9, red tower ~49.65.
// Keep all the editor records and their text. Only the measured assembly
// gets the shorter parapet and the relocated lights, fascia and awning.
import { toLngLat, toXY } from "./campusCoordinates.js";
import { wallFrame } from "./campus3dEnvelope.js";
import { objectFrame } from "./campus3dJoinery.js";
import { shopPaper } from "./campus3dPointAPaper.js";

const shell=[[163.513,239.297],[163.749,242.53],[163.37,242.56],[163.657,246.43],
  [164.395,247.083],[173.469,248.946],[175.18,238.72]];
const cap=[[163.02,239.33],[163.594,247.265],[173.388,249.277],[175.18,238.72]];
const tower=[[165.47,246.66],[168.55,247.29],[169.18,244.22],[166.10,243.59]];
const face=(m,p,i,z)=>wallFrame(m,p[i],p[(i+1)%p.length],-1,z);
const before={
  "mc-point-a":[80946596,10.6],"mc-point-a-top":[1726620900,12,10.6],
  "mc-tower":[1810730349,18.5,11.8],"mc-bay-n":[339741193,13.2]
};
const signLocations={
  // Existing anchor, bottom, new wall, side, offset along wall, depth and bottom.
  "mc-tower-plate":[2891512317,12.25,tower,0,1.572,.038,10.18],
  "mc-tower-sign":[1180372902,13.8,tower,0,1.572,.042,11.747],
  "mc-point-letters-n":[1050083926,10.93,cap,1,2.105,.034,9.197],
  "mc-point-letters-w":[3904566122,10.98,cap,0,1.964,.037,9.258],
  "mc-sign":[434431427,3.61,shell,4,3.239,.12,2.876],
  "mc-sign-m":[3958841451,3.02,shell,2,2.702,.16,2.649],
  "mc-sign-delivery":[60123343,1.25,shell,2,2.56,.088,1.08],
  "mc-roof-kashi":[2517118933,12.12,cap,1,5.998,-.187,10.12]
};

const westFrame={
  "mc-frame-w-l":[934443899,7.24,3.26],"mc-frame-w-r":[2993209155,7.24,3.26],
  "mc-frame-w-t":[3011719130,7.05,6.92],"mc-frame-w-b":[3011719130,3.58,3.45],
  "mc-frame-w-m":[2740978775,6.92,3.58]
};
function bareFrame(parts,key){
  // S__47104031, 32, 34, 35 and 47054853. Only the north return
  // carries a printed sign. Preserve a later edit to either insert.
  const plate=parts.get("mc-frame-w-plate");
  return plate?.z===3.6 && plate.bearing===274.2 && plate.width===1.2 && plate.height===3.3 &&
    key(plate.coords)===233672911 && plate.face==="#9f2630" &&
    plate.texts?.map(t=>t.t).join("")==="大岡山センタへ三井のリハウス" &&
    Object.entries(westFrame).every(([id,[shape,h,b]])=>{
      const f=parts.get(id);
      return f?.material==="terracotta" && key(f.coords)===shape && f.height===h && f.base===b;
    });
}
function shiftFrame(f){
  const coords=f.coords.map(p=>{
    const [x,y]=toXY(p),delta=.48+(y-240.55)*.544;
    return toLngLat([x+.073*delta,y+delta]);
  });
  return {...f,coords};
}

// The two red step-through bicycles have front baskets. A third, slim
// frame rests against the white return. Use the instanced street stock.
function parkedCycles(parts,extra){
  // Wheel centres from 30 + 35 and the front basket in 33. The first
  // front wheel stands in the little pocket beyond the wall's bevel.
  const poses=[[163.211,246.544,1.524,1.70,1.018],[163.126,244.814,1.456,1.657,1.012],
    [163.312,240.686,1.327,1.648,1.027]];
  poses.forEach(([x,y,a,size,height],i)=>{
    const id="mc-cycle-"+i;
    if(parts.has(id))return;
    const cs=Math.cos(a),sn=Math.sin(a);
    const p=(s,t)=>toLngLat([x+s*cs-t*sn,y+s*sn+t*cs]);
    const l=size*.5,r=i===2?.208:.253;
    extra.push({id,type:"building",name:i===2?"壁際の自転車":"配達用の自転車",
      streetFixture:i===2?"southCross":"southMini",cycleColor:i===2?"#9d2937":"#ef2342",
      pointBasket:i<2,
      coords:[p(-l,-r),p(l,-r),p(l,r),p(-l,r)],groundRef:p(0,0),height});
  });
}

// S__47104030/33. The two black wire baskets carry small circular
// red plates tilted with the front rim. Leave the other bikes unchanged.
export function deliveryPlate(m,ground,origin,angle,width,height){
  const b=objectFrame(m,ground,origin,angle);
  const ax=width/1.76,az=height/1.04;
  const p=(s,t)=>[(.725+s+.21*t)*ax,0,(.84+t)*az];
  const red=[.893,.072,.128,.5],black=[.105,.112,.126,1];
  b.tube(p(-.006,0),p(.012,0),.069,black,red,16);
  b.tube(p(-.01,-.089),p(.012,-.089),.018,black,white,7);
  for(const y of [-.076,.076]){
    b.tube([.701*ax,y,.733*az],[.749*ax,y,.979*az],.0038,black,null,4);
  }
}

function surveyedWindow(w,i){
  if(i>=12)return ["glass","glassdoor","dark","dark","dark","glass","door"][i-12]===w.kind;
  return w.kind===(i%2?"glass":"dark") && !w.recess;
}

// North stair bay seen straight on in 47587331 and from below in
// 47104028. Both upper lights clear the red frame and the parapet.
function stairBay(f){
  const wall=face(null,f.coords.map(toXY),0,0);
  const dims=[[1.056,2.784,.013,2.698,.156],[1.202,2.006,7.39,8.96,.137],
    [1.792,2.297,10.572,11.255,.115]];
  return {...f,height:11.992,pointATile:true,joints:[1.788,1.012],
    windows:f.windows.map((w,i)=>{
      const [a,b,bottom,top,recess]=dims[i];
      return {...w,bottom,top,recess,coords:[a,b].map(s=>toLngLat(wall.at(s,0)))};
    })};
}

// Two separate projecting signs appear almost edge-on behind the
// street lamp in 47104035 and face-on from the north in 28 and 32.
function archBlade(body,parts,extra){
  const e=face(null,shell,0,0);
  for(const s of [-1,1]){
    const id="mc-blade-"+(s>0?"n":"s");
    if(parts.has(id))continue;
    extra.push({id,type:"sign",name:"POINT A 西側の袖看板",width:.645,height:.645,
      z:4.218,bearing:s>0?4.2:184.2,coords:[toLngLat(e.at(.318+s*.066,1.083))],
      assemblyRef:body.groundRef,style:"white",face:"#c71528",thickness:.066,
      logo:[.087,.123,.391,"mcd"],lines:[],rules:[],legs:0,tilt:0,lit:true});
  }
}
export function pointAPlan(features,key){
  const body=features.find(f=>f.id==="mc-point-a");
  if(!body || body.pointACorner || body.windows?.length!==19 || body.panels?.length!==2 ||
      body.carves?.length || !body.windows.every(surveyedWindow) ||
      key(body.panels.flatMap(t=>[...t.coords,t.zs]))!==3153008367 ||
      key(body.windows.flatMap(w=>[...w.coords,[w.top,w.bottom,w.panes??1]]))!==4189935236)return features;
  const parts=new Map(features.filter(f=>f.id?.startsWith("mc-")).map(f=>[f.id,f]));
  for(const [id,[shape,h,base]] of Object.entries(before)){
    const f=parts.get(id);
    if(f?.type!=="building" || key(f.coords)!==shape || f.height!==h || f.base!==base)return features;
  }
  const rail=parts.get("mc-point-a-top").members,stairs=parts.get("mc-bay-n").windows;
  if(!rail || key(rail.flatMap(t=>[...t.coords,t.zs]))!==1200751621 ||
     !stairs || stairs.some((w,i)=>w.recess || w.kind!==["door","dark","dark"][i]) ||
     key(stairs.flatMap(w=>[...w.coords,[w.top,w.bottom,w.panes??1]]))!==4249886742)return features;
  for(const [id,[shape,z]] of Object.entries(signLocations)){
    const f=parts.get(id);
    if(f?.type!=="sign" || key(f.coords)!==shape || f.z!==z ||
        f.bearing!==(id.endsWith("-w") || id==="mc-sign-m" || id==="mc-sign-delivery"?274.2:348.4))return features;
  }
  const lip=face(null,shell,4,0);
  const hood=(x,y)=>toLngLat(lip.at(x,y));
  const anchors=[[hood(.287,.025),hood(.287,1.57),hood(5.756,1.57),hood(5.756,.025)],
    [hood(.287,1.57),hood(5.756,1.57),hood(5.756,1.57),hood(.287,1.57)]];
  const bare=bareFrame(parts,key),extra=[];
  parkedCycles(parts,extra);
  archBlade(body,parts,extra);
  const result=features.map(f=>{
    if(bare && f.id==="mc-frame-w-plate")return null;
    if(bare && westFrame[f.id])return shiftFrame(f);
    if(f===body)return {...f,coords:shell.map(toLngLat),pointACorner:true,height:9.042,
      panels:f.panels.map((p,i)=>({...p,coords:anchors[i],zs:i?[2.534,2.534,2.34,2.34]:[2.992,2.534,2.534,2.992]}))};
    if(f.id==="mc-point-a-top")return {...f,base:9.042,height:10.012,coords:cap.map(toLngLat),
      pointATile:true,joints:[1.328,1.093],members:undefined};
    if(f.id==="mc-tower")return {...f,base:9.987,height:16.51,coords:tower.map(toLngLat)};
    if(f.id==="mc-bay-n")return stairBay(f);
    const spec=signLocations[f.id];
    if(!spec)return f;
    const [,,ring,side,s,d,z]=spec;
    const p=face(null,ring,side,0).at(s,d);
    const sign={...f,coords:[toLngLat(p)],z,assemblyRef:body.groundRef};
    if(f.id==="mc-tower-sign" || f.id==="mc-tower-plate"){
      const id=f.id+"-west";
      if(!parts.has(id))extra.push({...sign,id,bearing:258.4,coords:[toLngLat(face(null,tower,3,0).at(s,d))]});
    }
    if(f.id==="mc-sign-m" && f.logo?.[3]==="mcd")
      return {...sign,logo:[.372,.022,.978,"mcd"],relief:"pointArch",lit:true};
    if(f.id==="mc-sign-delivery" && f.logo?.[3]==="mcd" && f.face==="#da1f26")
      return {...sign,logo:[.311,.479,.278,"mcd"],pointDelivery:true,lit:true};
    if(f.id.startsWith("mc-point-letters-") && f.texts?.[0]?.t==="POINT  A")
      return {...sign,relief:"pointLetters",texts:f.texts.map(t=>({...t,c:"#fffcf1",b:650})),lit:true};
    if(f.id==="mc-sign" && f.face==="#212428")return {...sign,relief:"pointLetters",lit:true};
    return sign;
  });
  return result.filter(Boolean).concat(extra);
}

const dark=[.132,.125,.134,1], steel=[.334,.304,.27,.625], paint=[.185,.175,.168,1];
const seal=[.146,.151,.159,1], fas=[.192,.187,.203,1], white=[.89,.878,.854,1];
const tile=[.994,.986,.954,1],red=[.865,.068,.135,1];
const warm=[1,.826,.548,.5], maple=[.702,.53,.367,.5],charcoal=[.161,.115,.088,.5];
const bronze=[.27,.188,.145,.5],seat=[.416,.213,.124,.5];
const shade=[.264,.193,.15,.5],trim=[.821,.743,.663,.5];
const glow=[1,.86,.605,.5];

// The corner light grazes the fluted shell. Bake the local soft light
// into the vertices rather than adding individual dynamic point lights.
function column(g,H){
  g.turn(165.001,245.865,[[0,.248],[.093,.248,bronze],[.11,.236,trim]],16);
  const p=(a,z)=>g.pt([165.001+.236*Math.cos(a),245.865+.236*Math.sin(a),z]);
  const colour=(a,z)=>{
    const fall=.51+.21*z/H+.132*Math.sin(a-.8)+.039*Math.cos(4*a);
    return [Math.min(.994,1.2*fall),fall,.654*fall,.5];
  };
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
    const h=H-.091;
    g.m.quadColors([p(a,.109),p(b,.109),p(b,h),p(a,h)],
      [Math.cos((a+b)/2),Math.sin((a+b)/2),0],
      [colour(a,0),colour(b,0),colour(b,h),colour(a,h)]);
  }
  g.turn(165.001,245.865,[[H-.107,.237],[H-.076,.242,maple],[H,.248,trim]],16,bronze);
}

function seating(m,g0,front,level){
  const g=objectFrame(m,g0+level,[0,0]);
  const H=2.348;
  // One wraparound column per storey, seen from both streets. The
  // counter, seat spacing and the back wall behind it are estimates.
  column(g,H);
  for(const [id,start,stop,count] of [[2,.19,3.71,4],[4,.96,5.77,6]]){
    const e=front(id);
    e.band(start,stop,.65,.725,-.593,-.049,maple);
    e.band(start,stop,.037,.653,-.218,-.091,[.572,.487,.394,.5]);
    e.face(start,stop,.217,.647,-.089,[.443,.344,.27,.5],[.819,.714,.55,.5]);
    e.band(start,stop,.651,.684,-.089,-.016,trim,false);
    for(let j=0;j<count;j++){
      const s=start+(stop-start)*(j+.5)/count;
      e.band(s-.191,s+.191,.451,.512,-1.005,-.633,seat);
      e.band(s-.194,s+.194,.483,.858,-1.042,-.988,bronze);
      e.band(s-.017,s+.017,.015,.458,-.841,-.789,steel);
    }
    for(let i=0;i<2;i++)e.band(start+.09,stop-.09,H-.029,H-.015,-.62-i*.95,-.634-i*.95,bronze);
  }
  // The ceiling lights are discs in individual dark mounting rings.
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){
    const x=164.32+i*1.168,y=242.61+j*1.107+i*.18;
    if(Math.hypot(x-165.001,y-245.865)<.37)continue;
    g.tube([x,y,H],[x,y,H-.039],.092,bronze,bronze,8);
    g.tube([x,y,H-.038],[x,y,H-.048],.071,glow,[1,.971,.818,.5],8);
  }
  for(const x of [165.01,168.34]){
    g.box(x-.361,x+.361,243.8,244.52,H-.043,H,trim);
    g.box(x-.311,x+.311,243.85,244.47,H-.046,H-.044,shade);
    g.box(x-.222,x+.222,243.94,244.38,H-.05,H-.046,trim);
  }
  // Back partitions, timber strips and a second line of tables.
  const c=front(4);
  c.band(-.54,6.45,0,H,-5.11,-5.018,shade);
  for(let i=0;i<10;i++)c.band(.069+i*.584,.116+i*.584,0,H,-5.016,-4.946,bronze);
  c.band(1.25,5.04,1.92,1.983,-5,-4.83,warm);
  for(const s of [.276,1.22,4.692,5.645]){
    c.band(s,s+.517,.75,1.547,-4.983,-4.861,charcoal);
    c.face(s+.026,s+.491,.782,1.49,-4.859,[.564,.256,.124,.5],maple);
    c.face(s+.052,s+.262,.951,1.283,-4.854,trim);
  }
  for(const x of [166.544,168.361]){
    g.box(x-.39,x+.39,243.491,244.211,.692,.737,maple);
    g.box(x-.062,x+.062,243.788,243.91,.01,.692,charcoal);
    for(const d of [-1,1]){
      const y=243.851+d*.548;
      g.box(x-.233,x+.233,y-.203,y+.203,.429,.478,seat);
      g.box(x-.226,x+.226,y+d*.202-.026,y+d*.202+.026,.473,.912,bronze);
      g.box(x-.056,x+.056,y-.043,y+.043,.011,.431,steel);
    }
  }
}

// S__47104028, 29 and 33. The sheet hangs just off the wall, with
// two thin tension cables below the hem and a projecting lamp above.
function lightbox(n,finishes){
  const alloy=[.643,.595,.517,.625];
  for(const x of [.212,1.159]){
    n.band(x-.004,x+.004,.148,2.058,.079,.086,seal);
    for(const z of [.226,.464])n.band(x-.014,x+.014,z,z+.028,.039,.099,paint);
    n.band(x-.012,x+.012,1.994,2.069,.081,.105,alloy);
  }
  n.band(.181,1.191,.545,2.029,.077,.092,white);
  shopPaper(finishes,n,"poster",.185,1.187,.548,2.026,.095);
  n.band(.176,1.195,.527,.551,.067,.102,alloy);
  n.band(.147,1.226,2.042,2.154,.038,.207,alloy);
  n.band(.165,1.209,2.04,2.148,.205,.216,[.642,.181,.178,.625]);
  n.band(.172,1.203,2.036,2.048,.118,.197,glow);
}

function shopEntry(front,glass,finishes){
  const n=front(4),w=front(2),corner=front(3);
  // A dark return on the chamfer. The west service window is recessed
  // with horizontal privacy bands across the lower part (47104035).
  corner.band(0,corner.length,-.21,2.63,-.079,.048,dark);
  // Painted panels pick up the pavement, then the red canopy overhead.
  // Keep the scored reveals behind the lit edges of the corner.
  // The fourth component selects a shader, so it cannot be interpolated
  // between different materials along the wall.
  const lower=[.253,.249,.242,1], upper=[.526,.513,.525,1], cap=[.311,.305,.323,1];
  corner.face(.007,corner.length-.005,.056,2.23,.05,lower,upper);
  corner.face(.007,corner.length-.005,2.244,2.534,.05,upper,cap);
  for(const s of [.105,corner.length-.104]){
    corner.face(s,s+.007,.057,2.232,.055,dark);
    corner.face(s+.007,s+.014,.057,2.232,.055,upper);
  }
  for(const [l,r] of [[0,.23],[2.04,w.length]])w.band(l,r,-.231,2.592,-.134,.042,seal);
  w.face(2.047,w.length,.058,2.223,.044,lower,upper);
  w.face(2.047,w.length,2.238,2.529,.044,upper,cap);
  w.band(.23,2.04,-.24,.774,-.096,.051,dark);
  w.band(.23,2.04,2.15,2.617,-.096,.051,dark);
  w.band(.176,2.087,.752,.795,-.167,.096,steel);
  w.band(.19,2.09,.8,2.17,-1.471,-1.394,shade);
  w.band(.242,1.988,1.857,1.914,-1.204,-1.096,glow);
  for(const x of [.233,2.008])w.band(x-.043,x+.027,.756,2.166,-.321,.073,dark);
  w.band(1.06,1.107,.786,2.166,-.148,.018,seal);
  w.band(.252,.292,.763,2.127,.012,.083,steel);
  w.face(.261,1.048,.858,2.117,-.518,shade,[.869,.673,.449,.5]);
  glass(2).face(.27,1.983,.81,2.15,-.069,[.35,.421,.448,.86]);
  w.face(1.115,1.981,.805,1.624,-.076,[.444,.517,.536,.5],[.621,.693,.686,.5]);
  for(let i=0;i<6;i++)w.face(1.11,1.98,.823+i*.09,.847+i*.09,-.051,[.69,.698,.676,.5]);
  w.band(2.12,3.845,.066,.599,.042,.074,[.608,.579,.551,.625]);
  w.face(2.129,3.836,.101,.596,.076,[.619,.582,.546,.625],[.882,.841,.818,.625]);
  for(const x of [2.106,2.794,3.746])w.face(x,x+.009,.629,2.224,.047,paint);
  w.band(.512,.59,2.56,2.622,.031,.18,white);
  w.band(.458,.661,2.508,2.562,.151,.238,steel);
  // The drain runs behind the kerb. The corner of the kerb is square
  // outside the chamfer, leaving a recess for the front wheel (30, 33).
  const stone=[.501,.433,.359,1],drain=[.244,.227,.222,1];
  for(const [e,a,b,d] of [[w,.35,w.length+.955,.647],[n,-1.247,1.151,.596]]){
    e.band(a,b,-.169,.174,d,d+.089,stone);
    e.band(a,b,.168,.186,d,d+.09,[.6,.541,.462,1]);
    e.band(a,b,-.128,.082,d-.134,d-.017,drain);
    const count=Math.ceil((b-a)/.069);
    for(let j=0;j<count;j++){
      const s=a+(b-a)*j/count;
      e.band(s,s+.015,.081,.086,d-.134,d-.017,steel,false);
    }
  }
  n.band(1.143,1.213,-.149,.184,.048,.686,stone);
  n.band(0,1.36,-.17,2.917,-.15,.042,dark);
  n.band(4.982,5.986,-.17,2.951,-.162,.057,dark);
  n.band(1.34,5.005,2.254,2.938,-.14,.044,paint);
  n.band(1.14,5.083,-.113,.026,-.519,.235,steel);
  for(const x of [1.35,2.167,3.062,4.008,4.985])n.band(x-.031,x+.031,.019,2.284,-.197,.05,dark);
  const satin=[.69,.633,.573,.625];
  for(const x of [2.985,3.139]){
    for(const h of [.693,1.436])n.band(x-.025,x+.025,h,h+.045,-.076,.104,satin);
    n.band(x-.021,x+.021,.667,1.512,.092,.14,satin);
    n.face(x-.018,x-.009,.677,1.499,.142,white);
  }
  const panes=glass(4);
  for(const [l,r] of [[1.403,2.14],[2.192,3.029],[3.096,3.962],[4.046,4.932]]){
    panes.face(l,r,.029,2.24,-.069,[.412,.407,.389,.86],[.644,.709,.719,.86]);
    n.band(l,r,.038,.08,-.091,.002,steel);
    n.band(l,r,.085,.094,-.066,.004,satin);
  }
  for(const s of [1.39,2.152,3.079,3.981,4.942]){
    n.band(s-.019,s+.011,.018,2.249,-.04,.052,steel);
    n.band(s-.026,s+.02,2.176,2.252,-.078,.082,bronze);
  }
  // Recessed shop threshold and the narrow return just inside the door.
  n.band(1.215,5.034,-.156,.032,.121,.546,[.617,.501,.451,1]);
  for(let j=0;j<25;j++){
    const s=1.235+j*.153;
    n.face(s,s+.007,-.133,.036,.549,shade);
    n.band(s,s+.006,.032,.036,.126,.544,shade,false);
  }
  n.band(4.933,4.987,.016,2.423,-2.49,-.064,bronze);
  n.band(4.918,4.986,.21,1.953,-1.387,-.528,charcoal);
  n.band(1.385,1.407,.01,2.428,-2.44,-.117,shade);
  n.band(1.418,4.928,2.145,2.217,-.154,.044,seal);
  shopPaper(finishes,n,"door",1.536,1.946,1.318,1.557,.017);
  shopPaper(finishes,n,"hours",1.539,1.951,1.581,1.717,.017);
  lightbox(n,finishes);
  // The red folding awning has an underside, a valance and two stays.
  n.band(.255,5.783,2.914,3.002,.031,.169,white);
  n.lip(.28,5.761,2.526,2.994,1.553,.092,red);
  n.band(.279,5.763,2.369,2.547,1.523,1.575,red);
  n.band(.277,5.762,2.355,2.375,1.517,1.581,[.46,.048,.079,1]);
  for(const s of [.286,5.737]){
    n.band(s-.04,s+.04,2.847,3.02,.032,.251,white);
    n.band(s-.013,s+.013,2.391,2.565,1.498,1.584,satin);
    n.lip(s-.022,s+.022,2.527,2.989,1.555,.137,white);
  }
  for(const s of [.494,3.27,5.568]){
    n.band(s-.066,s+.066,2.524,2.793,.058,.156,seal);
    n.lip(s-.034,s+.034,2.539,2.724,.872,.134,satin);
    n.band(s-.047,s+.047,2.481,2.587,.811,.923,satin);
    n.band(s-.019,s+.019,2.494,2.551,.892,1.538,satin);
    n.band(s-.011,s+.011,2.468,2.491,.88,1.514,[.59,.098,.112,.625]);
  }
  // Service counter, warm menu boxes and an inset door lobby.
  n.band(.91,5.414,0,2.552,-3.42,-3.312,[.143,.081,.056,.5]);
  n.band(.87,5.325,.023,.896,-2.849,-2.473,[.057,.044,.041,.5]);
  n.band(.906,5.372,.807,.953,-2.869,-2.36,[.841,.645,.457,.5]);
  n.band(1.098,5.232,.825,.853,-2.379,-2.351,glow);
  n.band(1.431,4.88,.02,.046,-2.511,-.088,[.327,.276,.239,.5]);
  n.band(1.473,4.859,.046,.056,-1.184,-.114,[.127,.115,.101,.5]);
  for(let j=0;j<6;j++){
    const s=1.158+.647*j;
    n.band(s,s+.276,1.151,1.617,-3.307,-3.12,j%2===0?shade:steel);
    n.face(s+.049,s+.248,1.294,1.52,-3.112,j%3===0?warm:charcoal);
  }
  for(const x of [1.438,2.692,4.241]){
    n.band(x-.049,x+.049,.95,1.166,-2.676,-2.604,bronze);
    n.band(x-.211,x+.211,1.079,1.322,-2.698,-2.59,seal);
    n.face(x-.186,x+.186,1.102,1.297,-2.586,[.167,.299,.364,.5]);
  }
  for(let j=0;j<4;j++){
    const x=1.115+j*1.021;
    n.band(x,x+.953,1.664,2.139,-3.21,-3.018,dark);
    shopPaper(finishes,n,"menu"+j,x+.046,x+.907,1.696,2.104,-3.011);
  }
  for(let i=0;i<5;i++)n.band(1.42+i*.826,1.588+i*.826,2.224,2.25,-.961,-.782,glow);
}

export function pointACorner(m,p,g0,look){
  const at=(i,z=0)=>face(m,p,i,g0+z);
  const glass=i=>face(look.glassy,p,i,g0);
  // North return 4 bays, the narrow bevel 1, west return 3.
  const fronts=[[2,at(2).length,[0,.18,.476,1]],[3,at(3).length,[0,1]],
    [4,5.924,[0,.206,.486,.738,1]]];
  for(const i of [0,1,5,6]){
    const e=at(i);
    e.face(0,e.length,-.493,9.042,0,tile);
    if(i===0){
      for(const z of [4.286,4.691])e.band(.296,.339,z,z+.042,.035,.791,steel);
      e.band(.261,.365,4.185,4.829,.029,.078,seal);
      e.band(2.075,3.181,.002,2.233,.002,.047,steel);
      e.face(2.126,3.14,.043,2.158,.051,[.514,.507,.487,.625]);
      e.band(2.221,2.266,.926,1.041,.044,.089,dark);
      e.face(2.276,3.021,1.716,1.931,.057,[.588,.167,.154,1]);
      e.face(2.307,2.991,1.79,1.859,.062,white);
      e.band(.211,1.268,.09,1.527,.012,.315,steel);
      for(const s of [.261,.757]){
        e.band(s,s+.452,.17,1.451,.312,.324,[.587,.598,.608,.625],false);
        e.band(s+.342,s+.369,.673,.798,.323,.355,steel);
      }
    }
    for(let j=1;j<=9;j++)e.face(0,e.length,j-.01,j+.007,.011,paint);
  }
  at(4).band(5.923,at(4).length,-.47,9.039,-.116,0,tile);
  const slab=(z,c,normal)=>m.polygon([p],g0+z,normal,c);
  for(const [bottom,top] of [[0,2.51],[3.696,6.044],[6.673,9.021]]){
    slab(bottom,bronze,[0,0,1]);
    slab(top,[.375,.272,.206,.5],[0,0,-1]);
    if(bottom)seating(m,g0,b=>at(b,bottom),bottom);
  }
  for(const [i,L,divisions] of fronts){
    const e=at(i);
    for(const [lo,hi] of [[2.542,3.841],[6.011,6.849]]){
      e.band(0,L,lo,hi,-.19,.082,fas);
      e.band(0,L,lo,lo+.055,.083,.096,dark);
      e.band(0,L,hi-.041,hi,.086,.101,dark);
      for(let k=1;k<Math.ceil(L/1.044);k++)e.face(k*1.032,k*1.032+.011,lo+.048,hi-.048,.085,dark);
    }
    for(const [lo,hi] of [[3.838,6.013],[6.846,9.04]]){
      for(const s of divisions){
        const x=L*s;
        e.band(x-.019,x+.019,lo,hi,-.047,.03,seal);
        e.band(x-.009,x+.008,lo,hi,.03,.036,steel);
      }
      e.band(0,L,lo,lo+.05,-.085,.031,dark);
      e.band(0,L,hi-.071,hi,-.063,.042,dark);
      glass(i).face(.006,L-.004,lo+.011,hi-.018,-.019,[.34,.352,.379,.86],[.607,.675,.722,.86]);
      if(i!==3){
        const s=i===2?.328:L-.324;
        for(let k=0;k<9;k++){
          const w=.113-k*.012;
          e.face(s-w,s+w,hi-.478-k*.021,hi-.455-k*.021,-.012,[.711,.066,.096,1]);
        }
      }
    }
  }
  shopEntry(at,glass,look.finishes);
  // Solid back to the upper rooms, keeping wall returns dark at grazing angles.
  for(const z of [3.698,6.674])at(2,z).band(-.16,4.551,0,2.342,-6.396,-6.334,bronze);
  for(const i of [0,1]){
    const e=face(m,cap,i,g0);
    const n=Math.round((e.length-.436)/.139);
    for(let j=0;j<=n;j++){
      const x=.211+j*(e.length-.436)/n,r=j%12===0?.022:.008;
      e.band(x-r,x+r,10.01,10.902,-.237,-.215,dark);
    }
    for(const h of [10.133,10.887])e.band(.151,e.length-.161,h,h+.045,-.247,-.193,steel);
    e.band(0,e.length,8.995,9.045,-.39,0,seal);
  }
  for(const i of [0,3]){
    const e=face(m,tower,i,g0);
    for(const [z,c] of [[11.579,[.956,.356,.126,1]],[11.662,[.895,.162,.135,1]]])
      e.band(.422,2.723,z,z+.081,.042,.05,c,false);
  }
}
