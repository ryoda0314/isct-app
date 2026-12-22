import { toXY } from "./campusCoordinates.js";
import { objectFrame } from "./campus3dJoinery.js";
import { junctionPrint } from "./campus3dJunctionInk.js";
import { westFitting } from "./campus3dJunctionWest.js";

const brown=[.238,.163,.141,1],black=[.118,.105,.105,1],lid=[.318,.25,.216,1];
const dark=[.137,.152,.165,1],rim=[.364,.366,.39,1],steel=[.608,.627,.628,1];
const reflect=[.92,.68,.17,1], white=[.89,.865,.804,1], base=[.824,.763,.638,1];
const bronze=[.277,.188,.148,1], oak=[.35,.28,.256,1];
const angle=([x,y],[p,q])=>Math.atan2(q-y,p-x);

// S__47104038: three rails independently bolted on each span. Set each
// post down to the ground under it, including on the station-side slope.
function guard(m,f,pts,z){
  const n=pts.length;
  const lift=f.junctionRail==="se" || f.junctionRail==="station" ? .022 : .107;
  const H=f.height+lift;
  for(let i=0;i<n;i++){
    const phi=angle(pts[Math.max(0,i-1)],pts[Math.min(i+1,n-1)]);
    const g=objectFrame(m,z[i],pts[i],phi);
    g.turn(0,0,[[-.08,.069],[lift+.044,.069,black],[lift+.061,.063,brown],
      [H-.071,.063,brown],[H-.045,.064,reflect],[H-.017,.064,brown],[H,.051,lid]],8,lid);
    if(!i)continue;
    const a=pts[i-1],b=pts[i];
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const w=objectFrame(m,z[i-1],a,angle(a,b));
    const k=(z[i]-z[i-1])/L;
    for(const h of [lift+.14,lift+.44,H-.121]){
      const at=x=>[x,0,h+x*k];
      w.tube(at(.083),at(L-.083),.023,brown,null,7);
      for(const d of [0,L-.126]){
        w.tube(at(d+.036),at(d+.095),.033,black,null,6);
        w.tube(at(d+.089),at(d+.112),.031,lid,null,6);
      }
    }
  }
}

function hoop(m,[a,b],z){
  const L=Math.hypot(a[0]-b[0],a[1]-b[1]),g=objectFrame(m,z[0],a,angle(a,b));
  const k=(z[1]-z[0])/L;
  const at=(x,h)=>[x,0,h+k*x];
  for(const s of [1,-1]){
    const x=s<0?L:0;
    g.tube(at(x,-.117),at(x,.546),.032,steel,null,9);
    g.tube(at(x,0),at(x,.056),.046,rim,steel,9);
    let prev=at(x,.546);
    for(let i=1;i<=5;i++){
      const t=i*Math.PI/10,q=at(x+s*.115*(1-Math.cos(t)),.546+.115*Math.sin(t));
      g.tube(prev,q,.032,steel,null,9);
      prev=q;
    }
  }
  g.tube(at(.115,.661),at(L-.115,.661),.032,steel,null,9);
}

function stand(g,finishes,night) {
  // Off-white weighted plastic base, sand line, individual metal trims.
  g.box(-.206,.206,-.166,.166,-.019,.195,base);
  g.box(-.214,.214,-.172,.172,.012,.049,oak);
  g.box(-.195,.195,-.133,.133,.196,.297,base);
  g.box(-.205,.205,-.081,.081,.294,1.115,base);
  g.box(-.187,.187,-.079,.079,1.113,1.134,white);
  for(const x of [-.185,.185])g.box(x-.014,x+.014,-.087,.087,.312,1.1,white);
  for(const side of [g,g.at(0,0,0,Math.PI)]){
    side.box(-.178,.178,-.088,-.08,.31,1.097,lid);
    junctionPrint(finishes,side,"parking",0,-.091,.714,.341,.747,night);
    side.box(-.19,.19,-.138,-.127,.218,.237,white);
    for(const x of [-.14,.14])side.box(x-.021,x+.021,-.17,-.16,.067,.081,oak);
  }
}

function notice(g,finishes,night){
  // Edge-on in S__47104037. A thin sheet on two flat steel strips,
  // not a deep illuminated sign case. Leave the NW signal in view.
  for(const x of [-.152,.152])g.box(x-.018,x+.018,-.022,-.005,-.065,1.907,black);
  g.box(-.181,.181,-.031,-.022,.442,1.914,white);
  junctionPrint(finishes,g,"detour",0,-.034,1.179,.349,1.439,night);
  for(const x of [-.18,.17]){
    g.box(x,x+.01,-.035,-.019,.442,1.916,rim);
    for(let i=0;i<=4;i++){
      const z=.461+i*.357,s=x<0?-.157:.157;
      g.tube([s,-.033,z],[s,-.037,z],.008,steel,oak,7);
    }
  }
}

// Three separate poster cases at the plaza. Letter-sized inserts stay
// schematic: the films do not resolve the small print (S__47104023).
function cases(m,[a,b],z){
  const L=Math.hypot(a[0]-b[0],a[1]-b[1]),pitch=L/3;
  const blue=[.083,.162,.311,1],grey=[.543,.532,.512,1];
  for(let i=0;i<3;i++){
    const t=(i+.5)/3;
    const p=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
    const g=objectFrame(m,z[0]+t*(z[1]-z[0]),p,angle(a,b)+Math.PI);
    const w=pitch*.478;
    for(const s of [-1,1]){
      g.box(w*s-.012,w*s+.012,-.024,.022,-.061,1.962,black);
      g.box(w*s-.017,w*s+.017,-.043,.016,.171,.211,rim);
    }
    g.box(-w,w,-.033,.033,.297,1.945,brown);
    g.plane(.015-w,w-.015,-.036,.326,1.919,white);
    g.plane(.024-w,w-.024,-.038,1.742,1.903,blue);
    g.plane(.068-w,w-.068,-.041,1.789,1.845,white);
    for(let j=0;j<9;j++){
      const h=.39+j*.141;
      g.plane(.044-w,w-.054,-.038,h,h+.009,grey);
      g.plane(.043-w,w*(j%3===0?.62:.85),-.038,h+.042,h+.067,j%4===1?blue:grey);
    }
  }
}

// Road lamp, distinct from the signal cable riser. The fixed light in
// campus3dLamps uses these same footing and beam-end coordinates.
function streetLight(m,f,ground,night){
  const p=toXY(f.groundRef),q=toXY(f.laneHead);
  const g=objectFrame(m,ground,p,angle(p,q)),L=Math.hypot(q[0]-p[0],q[1]-p[1]),H=f.height;
  g.turn(0,0,[[-.092,.091],[.072,.091,brown],[.118,.083,lid],[2.643,.083,bronze],
    [2.672,.069,lid],[H-.11,.049,bronze],[H-.061,.055,lid],[H,.051,bronze]],12,lid);
  g.box(-.116,-.075,-.05,.05,.26,1.07,brown);
  g.box(-.102,-.077,-.043,.048,3.616,3.729,steel);
  g.box(-.121,-.089,-.052,.04,3.597,3.682,black);
  g.tube([0,0,2.304],[0,0,2.32],.087,lid,null,10);
  g.tube([0,0,H-.257],[.244,0,H-.112],.044,brown,null,8);
  g.tube([.027,0,H-.114],[L-.073,0,H-.091],.043,brown,null,8);
  g.box(L-.304,L+.285,-.135,.135,H-.155,H-.088,dark);
  g.box(L-.243,L+.169,-.107,.107,H-.088,H-.042,rim);
  g.box(L-.243,L+.244,-.118,.118,H-.187,H-.146,black);
  const c=night>.4?[1,.91,.74,.5]:[.721,.735,.709,1];
  g.box(L-.201,L+.201,-.098,.098,H-.201,H-.183,c);
}

function worksRail(m,[a,b],z,first,rope){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const g=objectFrame(m,z[0],a,angle(a,b));
  const green=rope?white:[.039,.427,.247,1],deep=rope?steel:[.028,.294,.202,1];
  const clasp=[.752,.484,.137,1];
  for(const [x,h] of [[0,0],[L,z[1]-z[0]]]){
    if(!first && x===0)continue;
    const frame=g.at(x,0,h);
    if(rope){
      for(const dx of [-.051,.051])for(const s of [-1,1]){
        frame.tube([dx,s*.257,-.034],[dx,-s*.034,.922],.022,white,steel,7);
        for(const height of [.209,.831]){
          const y=s*(.253-.298*height);
          frame.tube([dx-.034,y,height],[dx+.034,y,height],.038,clasp,base,6);
        }
      }
      frame.tube([-.076,0,.838],[.076,0,.838],.039,clasp,clasp,7);
      continue;
    }
    for(const s of [-1,1]){
      const front=s*.23;
      frame.box(-.054,.054,front-.031,front+.031,-.01,.07,deep);
      for(const side of [-.03,.03]){
        const p=(y,h)=>[side,y*s,h];
        frame.face(p(.186,.015),p(.262,.015),p(.038,.873),p(-.034,.871),
          [side>0?1:-1,0,0],green);
      }
      frame.tube([0,front,.047],[0,0,.862],.035,green,null,5);
    }
    for(const h of [.185,.412,.704]){
      const w=(.87-h)*.259;
      frame.box(-.027,.027,-w,w,h-.036,h+.031,green);
    }
    frame.box(-.042,.042,-.052,.052,.782,.881,deep);
  }
  const k=(z[1]-z[0])/L;
  if(rope){
    const pt=u=>[L*u,.036,.853+k*L*u-.079*Math.sin(u*Math.PI)];
    for(let j=0;j<9;j++)g.tube(pt(j/9),pt((j+1)/9),.014,[.694,.083,.117,1],null,5);
  }
  for(const [y,h] of (rope?[[0,.853],[-.191,.211]]:[[0,.884],[.184,.276]])){
    const p=x=>[x,y,h+k*x];
    g.tube(p(-.073),p(L+.073),.023,steel,null,8);
    g.tube(p(-.014),p(-.091),.031,rim,reflect,8);
    g.tube(p(L+.014),p(L+.091),.031,rim,reflect,8);
  }
}

function cone(g,blue,finishes,night){
  const c=blue?[.028,.346,.701,1]:[.803,.038,.105,1];
  g.box(-.178,.178,-.178,.178,.005,.036,dark);
  g.box(-.151,.151,-.151,.151,.036,.052,c);
  g.turn(0,0,[[.047,.142],[.074,.126,c],[.651,.024,c],[.669,.018,c]],10,c);
  if(blue){
    // The yellow strip follows the taper. Keep the small black type on
    // its own surface, above the cone and clear of its foot.
    const h=g.at(0,-.108,.301);
    const normal=h.world([0,-.985,.174]);
    h.face([-.036,-.029,-.164],[.036,-.029,-.164],[.036,.029,.164],[-.036,.029,.164],
      [0,-.985,.174],reflect);
    const card={...h,pt:([x,y,z])=>h.pt([x,y+z*.177,z]),world:()=>normal};
    junctionPrint(finishes,card,"cone",0,-.003,0,.063,.315,night);
  }
}

// S__47104023. The pair of stakes, crosspiece and tied tag are inside
// the square tree well. Both posts abut the trunk above the root flare.
function treeBrace(g){
  const wood=[.263,.219,.154,1],tie=[.484,.413,.278,1],cut=[.412,.342,.246,1];
  for(const x of [-.274,.274]){
    g.tube([x,.071,-.104],[x,.084,1.149],.043,wood,cut,7);
    for(const h of [.924,.967,1.021])
      g.tube([x,.084,h],[x,.084,h+.017],.049,tie,null,7);
  }
  g.tube([-.39,.158,.973],[.39,.158,.973],.041,wood,cut,7);
  g.tube([.319,.158,.928],[.328,.185,.782],.004,steel,null,4);
  const a=g.at(.301,.192,.741,2.987);
  a.box(-.071,.071,-.007,.008,-.047,.047,[.067,.213,.152,1]);
  a.plane(-.054,.054,-.01,-.004,.007,[.762,.779,.614,1]);
}

// S__47104027/28, 34/35, S__47587337. The two cages hang from the
// same scroll. Share both centres with the light sources at night.
export function lanternHeads(f){
  const near=f.height-1.155;
  return [[.306,near],[.767,near+(f.id==="x-east-lantern"?.099:.357)]];
}
function lantern(g,night,f){
  const heads=lanternHeads(f),[[,lo],[,hi]]=heads,peak=f.height;
  g.turn(0,0,[[-.104,.083],[.066,.091,black],[.097,.086,brown],[1.61,.073,bronze],
    [1.657,.072,brown],[1.722,.05,lid],[peak-.31,.047,brown],[peak-.282,.036,black],
    [peak-.224,.041,lid]],10,brown);
  for(let j=0;j<5;j++){
    const a=2*Math.PI*j/5,b=[.075*Math.cos(a),.075*Math.sin(a),peak-.124];
    g.tube([0,0,peak-.239],b,.009,bronze,null,4);
    g.tube(b,[0,0,peak-.026],.009,bronze,null,4);
  }
  g.tube([0,0,peak-.054],[0,0,peak],.021,black,bronze,6);
  // Cross braces into the tall curved end support. The finial on the
  // main post and the smaller scroll do not carry any light source.
  const curve=[[.306,lo+.251],[.306,hi+.356],[.407,hi+.619],[.539,hi+.771],
    [.711,hi+.86],[.842,hi+.842],[.943,hi+.749],[.986,hi+.597],
    [.957,hi+.464],[.897,hi+.401],[.767,hi+.366],[.306,hi+.36]];
  for(let j=1;j<curve.length;j++){
    const p=([x,h])=>[x,0,h];
    g.tube(p(curve[j-1]),p(curve[j]),.023,black,null,7);
  }
  for(const h of [hi+.301,hi+.55])g.tube([.019,0,h-.102],[.396,0,h+.061],.019,brown,null,6);
  if(f.id==="x-east-lantern"){
    // The small dark pennant is legible as a shape only in 27 and 28.
    g.tube([0,0,2.944],[.328,0,2.944],.011,steel,steel,5);
    const navy=[.093,.121,.165,1];
    g.face([.043,0,2.926],[.023,-.048,2.283],[.286,.017,2.207],[.316,0,2.926],[0,-1,0],navy);
    g.face([.316,0,2.926],[.286,.017,2.207],[.023,-.048,2.283],[.043,0,2.926],[0,1,0],navy);
  }
  for(const [r,z] of heads){
    const lamp=g.at(r,0,z);
    lamp.tube([0,0,.23],[0,0,.378],.024,black,null,7);
    lamp.box(-.176,.176,-.176,.176,.181,.227,rim);
    lamp.box(-.104,.104,-.104,.104,.219,.264,dark);
    // 27/28 show the east pair glowing under overcast skies. The
    // south and bank lanterns in 34/35 and 47587337 are unlit by day.
    const bulb=night>.22?[1,.866,.614,.5]:f.id==="x-east-lantern"?[.973,.931,.798,.5]:[.682,.713,.72,1];
    lamp.turn(0,0,[[-.126,.081],[-.085,.111,bulb],[.052,.107,bulb],[.108,.076,bulb],
      [.158,.067,steel],[.186,.06,rim]],9,white);
    for(const z of [-.174,-.103,.105,.171]){
      for(const x of [-.159,.159]){
        lamp.tube([x,-.159,z],[x,.159,z],.008,steel,null,5);
        lamp.tube([-.159,x,z],[.159,x,z],.008,steel,null,5);
      }
    }
    for(const x of [-.161,.161])for(const y of [-.161,.161])
      lamp.tube([x,y,-.178],[x,y,.196],.009,steel,null,5);
  }
}

function hydrantMarker(g,finishes,night){
  const paint=[.679,.088,.111,1],sign=[.749,.114,.173,1],cream=[.94,.871,.655,1];
  // The curved end returns over a double-sided disk. Only the post
  // reaches the paving, so the collision radius stays that of the tube.
  g.tube([0,0,-.096],[0,0,4.324],.0415,paint,null,10);
  for(const h of [.03,1.956,2.119,3.696,4.19])
    g.tube([0,0,h],[0,0,h+.05],.0435,h<.11?rim:steel,null,10);
  const arc=a=>[.413*(1-Math.cos(a)),0,4.324+.421*Math.sin(a)];
  for(let i=0;i<9;i++)g.tube(arc(i*Math.PI/18),arc((i+1)*Math.PI/18),.037,paint,null,8);
  g.tube([.412,0,4.745],[.557,0,4.745],.037,paint,paint,8);
  g.tube([.413,0,4.484],[.413,0,4.742],.023,steel,null,8);
  const center=g.at(.413,0,4.233);
  for(const h of [-.598,-.381])center.box(-.431,.35,-.014,.014,h-.019,h+.019,steel);
  center.box(-.382,.381,-.026,.026,-.737,-.345,white);
  for(const s of [center,center.at(0,0,0,Math.PI)]){
    for(const [r,b,c] of [[.316,.034,paint],[.286,.037,white],[.269,.04,sign]])
      s.tube([0,0,0],[0,-b,0],r,c,c,28);
    junctionPrint(finishes,s,"hydrant",0,-.044,-.012,.446,.181,night);
    s.box(-.367,.367,-.032,-.027,-.72,-.36,cream);
    for(const h of [-.438,-.643])s.box(-.31,.31,-.037,-.031,h,h+.038,[.276,.428,.267,1]);
    for(const x of [-.31,-.219,-.143,-.034,.111,.213])
      s.box(x,x+.052,-.037,-.031,-.581,-.469,x<0?paint:rim);
  }
}

function caution(g,finishes,night){
  const ink=[.088,.071,.062,1],yellow=[1,.657,.099,1];
  g.tube([0,0,-.089],[0,0,3.369],.036,white,steel,10);
  for(const z of [2.423,3.041]){
    const plate=g.at(0,0,z);
    const corner=(r,y)=>[[-r,y,0],[0,y,-r],[r,y,0],[0,y,r]];
    for(const [r,y,c] of [[.29,-.062,ink],[.271,-.066,yellow]])
      plate.face(...corner(r,y),[0,-1,0],c);
    const p=corner(.29,-.062),q=corner(.29,-.031);
    plate.face(...q,[0,1,0],steel);
    for(let i=0;i<4;i++)plate.face(p[i],p[(i+1)%4],q[(i+1)%4],q[i],[1,0,0],rim);
    const line=(x,z,u,h,r=.014)=>plate.tube([x,-.071,z],[u,-.071,h],r,ink,null,5);
    if(z>3)for(const s of [1,-1]){
      line(.087*s,-.131,.087*s,-.01);
      line(.087*s,-.01,.046*s,.053);
      line(.046*s,.053,.046*s,.157);
    }else for(const [x,h,size] of [[-.045,.117,1],[.064,.051,.69]]){
      plate.tube([x,-.066,h],[x,-.08,h],.034*size,ink,ink,8);
      line(x,h-.036,x-.018*size,h-.137*size,.031*size);
      line(x-.013,h-.124*size,x-.067*size,h-.226*size);
      line(x-.013,h-.124*size,x+.031*size,h-.222*size);
      line(x-.052,h-.092*size,x+.054,h-.119*size);
    }
  }
  g.box(-.214,.214,-.063,-.031,1.965,2.107,white);
  junctionPrint(finishes,g,"school",0,-.069,2.036,.417,.134,night);
}

function boardingSign(g){
  const blue=[.096,.251,.531,1];
  g.tube([0,0,-.072],[0,0,1.963],.039,white,base,9);
  g.box(-.241,.241,-.086,-.039,1.468,1.986,white);
  g.box(-.226,.226,-.091,-.086,1.482,1.972,blue);
  const bar=(x,y,a,b,r=.017)=>g.tube([x,-.099,y],[a,-.099,b],r,white,white,6);
  for(let j=0;j<13;j++){
    const a=.691+j*.392,b=a+.392;
    bar(-.048+.124*Math.cos(a),1.659+.119*Math.sin(a),
        -.048+.124*Math.cos(b),1.659+.119*Math.sin(b),.012);
  }
  g.tube([-.063,-.101,1.893],[-.063,-.109,1.893],.038,white,white,9);
  bar(-.067,1.846,-.04,1.695);bar(-.04,1.695,.051,1.695);
  bar(-.049,1.772,.047,1.772,.011);bar(.047,1.695,.122,1.578);bar(.122,1.578,.164,1.596,.013);
}

export function streetFitting(m,f,groundAt,finishes,night){
  const pts=f.coords.map(toXY),z=f.coords.map(ll=>groundAt(ll));
  if(!z.every(Number.isFinite))return;
  if(f.junctionPart==="utility" || f.junctionPart==="verge" || f.junctionPart==="marker")
    return westFitting(m,f.junctionPart,pts,z,finishes,night);
  if(f.junctionRail)return guard(m,f,pts,z);
  if(f.junctionPart==="lamp")return streetLight(m,f,groundAt(f.groundRef),night);
  if(f.junctionPart==="hoop")return hoop(m,pts,z);
  if(f.junctionPart==="cases")return cases(m,pts,z);
  if(f.junctionPart==="greenRail" || f.junctionPart==="ropeRail"){
    for(let i=1;i<pts.length;i++)worksRail(m,[pts[i-1],pts[i]],[z[i-1],z[i]],i===1,f.junctionPart==="ropeRail");
    return;
  }
  for(const [i,p] of pts.entries()){
    const g=objectFrame(m,z[i],p,Math.PI-(f.heading||0)*Math.PI/180,
      f.junctionPart==="stand"?f.height/1.134:1);
    if(f.junctionPart==="lantern")lantern(g,night,f);
    if(f.junctionPart==="warning")caution(g,finishes,night);
    if(f.junctionPart==="hydrant")hydrantMarker(g,finishes,night);
    if(f.junctionPart==="cone" || f.junctionPart==="redCone"){
      if(f.id==="x-plaza-cone"){
        g.box(-.178,.178,-.178,.178,-.069,.059,dark);
        cone(g.at(0,0,.054),false,finishes,night);
      }else cone(g,f.junctionPart==="cone",finishes,night);
    }
    if(f.junctionPart==="pin")g.turn(0,0,[[-.081,.051],[.064,.051,dark],
      [.079,.042,rim],[f.height-.059,.04,black],[f.height-.04,.041,reflect],
      [f.height-.014,.042,brown],[f.height,.031,lid]],10,black);
    if(f.junctionPart==="stand")stand(g,finishes,night);
    if(f.junctionPart==="notice")notice(g,finishes,night);
    if(f.junctionPart==="accessible")boardingSign(g);
    if(f.junctionPart==="treeCard"){
      treeBrace(objectFrame(m,z[i],[p[0]-.427,p[1]-.402],-.134));
      g.box(-.022,.022,-.017,.032,-.08,.997,brown);
      g.box(-.148,.148,-.047,-.012,.553,.991,dark);
      g.plane(-.135,.135,-.052,.564,.98,[.724,.859,.845,1]);
      for(let i=0;i<6;i++)g.plane(-.1,.097-(i%3)*.018,-.057,.615+.059*i,.629+.059*i,steel);
    }
    if(f.junctionPart==="backboard"){
      g.box(-.041,.041,-.042,.042,0,1.106,dark);
      g.box(-.189,.189,-.079,-.049,.334,1.061,white);
      junctionPrint(finishes,g,"parking",0,-.081,.697,.345,.697,night);
    }
  }
}
