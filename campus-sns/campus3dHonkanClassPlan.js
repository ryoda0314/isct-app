// IMG_1381.MOV 428.20..437.90, 444.65, 447.90. The silver window
// counter has red chairs, the high counter is on the opposite wall.
// s and t follow the editor's 7.7-degree floor grid in metres.
import { diningBay, diningPitch } from "./campus3dHonkanLoggia.js";
const c = Math.cos(7.7*Math.PI/180), d = Math.sin(7.7*Math.PI/180);
const local = ([x,y]) => [x*c-y*d, x*d+y*c];
const original = new Set(["stool","chair","table"]);

// The original opaque glass hid both the steelwork and the street. The three
// northern arches each have six panes across (IMG_1381 at 432.45 s).
export function honkanDiningWindow(f) {
  if (!f.panels?.some(p=>p.kind==="glass")) return f;
  const panels=f.panels.map(p=>p.kind==="glass"?{...p,kind:"clear",diningPane:!!f.loggiaBay}:p);
  if (f.loggiaBay || !/^hon-v-warch-[789]$/.test(f.id) || f.members?.length!==5) return {...f,panels};
  const [,,,cross,low]=f.members;
  const [a,b]=cross.coords, spring=cross.zs[0], sill=f.members[0].zs[0];
  const posts=[-2,-1,0,1,2].map(i=>{
    const p=a.map((x,j)=>x+(b[j]-x)*(.5+i/6));
    const top=spring+1.83*Math.sqrt(1-(i/3)**2)-.03;
    return {...f.members[0],coords:[p,p],zs:[sill,top],size:i===0?.061:.04};
  });
  return {...f,panels,members:[...posts,cross,{...low,size:.049}]};
}

function place(items,toLngLat) {
  const point = (s,t) => toLngLat([c*s+d*t, -d*s+c*t]);
  return function add(kind,style,s,t,w,depth,z1,yaw=0,color,extra) {
    const u=Math.cos(yaw), v=Math.sin(yaw);
    const coords=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
      point(s+(w*a*u-depth*b*v)/2, t+(w*a*v+depth*b*u)/2));
    items.push({kind,style,coords,z0:0,z1,color,...extra});
  };
}

// Campus equipment sheets M-B101, M-B104, M-B107, p. 1. The small
// rooms face away from their respective storage partitions. Each desk
// is 1950 × 450 mm and seats three, with 650 mm between desks.
function lecture(f,toLngLat) {
  if(f.items.filter(it=>it.style==="plywood").length!==186 ||
     f.items.filter(it=>it.style==="seminar").length!==93) return f;
  const trim=new Set(["#b2bab5","#c3c6be","#9ba39e","#ededda","#d6ba81","#dec997","#53585a"]);
  // The deck over the colonnade is lower than the teaching rooms. Do
  // not change the courtyard soffit or an editor-adjusted ceiling.
  const lift=f.height===3.25 && f.ceiling?.z===3.2 &&
    f.items.filter(i=>i.kind==="dlight").length===52;
  const lid=lift?4.18:f.ceiling?.z??3.20;
  const items=f.items.filter(it=>!["table","woodchair","wood","chalk"].includes(it.kind) && !trim.has(it.color) &&
    !(lift && (it.kind==="dlight" || it.kind==="grey" && it.color==="#757b77" && it.z0>3.1)))
    .map(it=>lift && it.kind==="cassette"?{...it,z0:lid-.08,z1:lid-.005}:
      it.kind==="dlight"?{...it,style:"honkanPendant",z0:lid-.401,z1:lid-.007}:it);
  const add=place(items,toLngLat);
  const center=37.93;
  // Same reference marks as estimate-lecture.py. Board sizes and
  // fittings below are estimates from image 17 of each room PDF.
  for(const [room,front,back,rows,offset,width,shift] of [
    [107,-51.925,-44.10,4,2.24,5.40,.025],
    [104,-41.077,-29.93,8,1.84,5.22,-.122],
    [101,-19.24,-27.08,4,2.24,5.40,.096]
  ]) {
    const dir=Math.sign(back-front), angle=dir>0?0:Math.PI;
    const line=dx=>center+dx*dir;
    const at=dy=>front+dy*dir;
    for(let row=0;row<rows;row++) for(let column=0;column<4;column++) {
      const x=line((column-1.5)*2.6), y=at(offset+.225+row*1.05);
      add("table","honkanDesk",x,y,1.95,.45,.72,angle);
      for(let j=-1;j<=1;j++){
        const color=(row+column+j)%2?"#859d96":"#bac1c3";
        add("woodchair","honkanPly",x+j*.60,y+dir*.462,.46,.444,.851,angle+Math.PI,color,{pullOut:.055});
      }
    }
    for(const rear of [false,true]){
      const wall=rear?back:front;
      const facing=rear?-dir:dir;
      add("box","honkanBoard",center,wall+facing*.086,10.65,.158,lid-.006,
        angle+(rear?Math.PI:0),null,{rear,width,room,shift:rear?0:shift});
    }
    const hall=room===104;
    add("box","honkanRostrum",line(hall?-2.13:.066),at(hall?.81:1.21),.711,.493,1.063,angle);
    // The perforated instructor's chair is tucked behind the lectern.
    // It is a fixture, outside the 48/96/48 student capacities.
    if(!hall)add("box","honkanFaculty",line(-.085),at(.639),.554,.556,1.108,angle);
    add("box","honkanAV",line(4.257),at(.539),.856,.593,1.164,angle);
    add("box","honkanScreen",line(hall?2.032:1.767),at(hall?.937:1.17),2.916,.127,lid-.007,angle+.185,null,
      {z0:Math.min(lid-.55,hall?2.831:2.896)});
    add("box","honkanProjector",line(hall?1.423:1.62),at(hall?3.81:4.214),.406,.35,lid-.009,angle,null,
      {z0:Math.min(lid-.51,hall?2.794:2.886)});
    for(let i=0;i<4;i++){
      const dx=(i-1.5)*(hall?1.512:1.664);
      const middle=room===107?.532:hall?.181:-.10;
      add("light","honkanBlackboardLamp",line(dx+middle),at(.78),hall?1.328:1.46,.084,lid-.008,angle,null,
        {z0:Math.min(lid-.44,hall?3.207:room===107?3.414:3.46)});
    }
    if(!lift)continue;
    // 104: three receding rows visible between the two fans. 107:
    // the first two pendants flank the four continuous blackboard lights.
    // The spacing beyond the photographed area repeats by inference.
    for(let row=0;row<(hall?8:6);row++)for(let col=0;col<8;col++){
      if(!hall && !row && col>0 && col<7)continue;
      const x=line((3.5-col)*(hall?1.054:1.066)+(hall?.158:.067));
      const y=at(hall?1.161+1.281*row:1.109+1.102*row);
      add("dlight","honkanPendant",x,y,.14,.14,lid-.006,angle,null,{room,row,col,z0:hall?3.422:3.371});
    }
    if(hall)for(const x of [-2.96,3.266])
      add("box","honkanFan",line(x),at(3.314),1.326,1.326,lid-.013,angle+(x<0?.69:.27),null,{z0:3.182});
  }
  const ceiling=lift?{height:lid+f.slab+.02,ceiling:{...f.ceiling,z:lid}}:{};
  return {...f,...ceiling,items,classPlan:true};
}

// Shared by walk, seat and render paths. Keep the editor data intact and
// skip the replacement if a later revision changes the surveyed furniture.
export function honkanClassPlan(f, toXY, toLngLat) {
  if(f.id==="hon-lect-int" && f.items) return lecture(f,toLngLat);
  if (f.id!=="hon-int-b1" || f.diningPlan || !f.items) return f;
  const superseded = f.items.filter(it=>{
    if (!original.has(it.kind) && it.kind!=="box" && it.kind!=="grey") return false;
    const [s,t] = local(toXY(it.coords[0]));
    if (s >= -18.4 || t < -50.15 || t > -8.8) return false;
    if (original.has(it.kind)) return !it.style;
    return s < -30 && ((it.color==="#f1f0eb" && it.z0===.98) ||
      (it.color==="#c9cbcd" && it.z1===.98));
  });
  if (superseded.length!==33+112+16+24) return f;
  const skip = new Set(superseded);
  const items=f.items.filter(it=>{
    if(skip.has(it)) return false;
    const [s,t]=local(toXY(it.coords[0]));
    if(!it.style && s< -18.42 && s> -25.3 && t> -36 && t< -11.6){
      if(it.kind==="light" || it.kind==="mat" || it.kind==="counter")return false;
    }
    if(it.kind!=="light" && it.kind!=="screen") return true;
    if(it.kind==="screen") return !(s < -28 && t > -9.2 && t < -8.9);
    return !(it.z0===3.82 && s < -26.8 && s > -29.5 && t > -50 && t < -9);
  });
  const add=place(items,toLngLat);
  const west=Math.PI/2, east=-west, green="#7da69e", red="#ad685b";
  function chair(s,t,yaw,color=green,high=false) {
    add("chair",high?"highBack":"honkanDining",s,t,.438,.422,high?1.016:.793,yaw,
      high?"#e5cf9f":color,{pullOut:high?.16:.129});
  }
  // Five consecutive glazed openings with lettering. 4, 5 and 8 are
  // double leaves. At 428.20 s the counter runs across the labelled door.
  for(let n=5;n<=9;n++){
    add("woodsign","honkanPaneLabel",-30.686,diningBay(n),3.02,.005,3.04,east,null,
      {z0:1.02,arrow:n===6||n===7||n===9,turn:n===9,entry:n===5||n===8});
  }
  add("box","honkanDiningEnd",-28.065,-9.37,5.22,.154,3.90);
  // 425.22 s and 444.65 s, sightline through B66 to the 5th arch.
  // Keep this bay open. The serving station occupies the bay to its south.
  for (const [n,style] of [[6,"glazed"],[7,"arched"],[8,"glazed"],[9,"arched"]]) {
    add("box","honkanDiningSide",-25.64,diningBay(n),3.34,.17,3.90,west,null,{panel:style});
  }
  for(let bay=1;bay<=9;bay++){
    const t=diningBay(bay);
    if(bay>1)add("box","honkanLintel",-28.06,t-diningPitch/2,5.16,.541,3.901,0,null,{z0:3.425});
    for(const n of [-1,0,1]) add("light","honkanStrip",-28.06+n*1.51,t,1.24,.152,3.899,west,null,
      {z0:3.524,lit:n!==0});
  }
  // The 93 counter seats are official. Their distribution is a fit to
  // the visible runs, bounded by the drink machine and the open door.
  for(const [s,lo,hi,n,angle,high] of [
    [-30.401,-30.755,-9.744,36,west,false],
    [-25.947,-27.333,-9.828,30,east,true],
    [-24.532,-27.102,-12.634,27,west,true]
  ]){
    add("table","honkanCounter",s,(lo+hi)/2,hi-lo,high?.428:.418,high?1.002:.724,angle,null,
      high?{}:{cards:[5,6,7,8].map(i=>diningBay(i)+diningPitch/2-lo)});
    const x=s+(angle===east?-.308:high?.311:.302);
    if(high){
      for(let i=0;i<n;i++)chair(x,lo+(i+.5)*(hi-lo)/n,angle,red,true);
    }else{
      // 432.45 s. Chairs carry across the piers. Match the visible
      // row to the arch axes rather than gradually drifting away.
      const centers=[-30.46,-29.89,-29.32,-28.75,-28.18,-27.49];
      for(let bay=6;bay<=9;bay++){
        for(let i=0;i<6;i++)centers.push(diningBay(bay)+(i-2.5)*.528);
        centers.push(diningBay(bay)+diningPitch/2);
      }
      for(const t of [...centers,-10.769,-10.136])chair(x,t,angle,red);
    }
  }
  // Eleven pairs of tables (88 places). The two cross passages leave
  // room to turn at the open leaves and at the existing start point.
  for(const t of [-29.74,-27.51,-25.42,-23.16,-21.36,-19.56,-17.76,-15.96,-14.16,-12.36,-10.56]){
    for(const side of [-1,1]){
      const s=-28.16+side*.517;
      add("table","honkanTable",s,t,1.026,.727,.721,0,null,side>0?{cards:[.065]}:{});
      for (const sideY of [-1,1]) for (const offset of [-.255,.255])
        chair(s+offset,t+sideY*.512,sideY<0?0:Math.PI);
    }
  }
  // Inner dining room at 447.90 s. Rows of 4-seat tables interrupted by
  // the tiled arch and the two wooden screens. No seats in the kitchen.
  for(const s of [-22.60,-20.25]) for(const [start,count] of [[-26.531,3],[-22.224,3],[-17.766,4]]) {
    for (let j=0;j<count;j++) {
      const t=start+j*1.216;
      add("table","honkanTable",s,t,1.155,.745,.721,west);
      for (const side of [-1,1]) for (const off of [-.288,.288])
        chair(s+side*.522,t+off,side===1?west:east);
    }
  }
  diningFixtures(add,west);
  const walls=f.walls.map(w=>{
    if(w.doors?.length!==1 || w.doors[0][1]<2.02 || !w.doors[0][2])return w;
    const [s,t]=local(toXY(w.coords[0]));
    if(Math.abs(s+18.42)>.10 || t>=-15 || t<=-34.9)return w;
    return {...w,hardware:Math.abs(t+30.55)<.11?"diningEntrance":"diningEast"};
  });
  // Hinges face out. Use the common door animation and its collision
  // plane, including when the player walks in from the outdoor landing.
  const exit=t=>toLngLat([c*(-30.71)+d*t,d*30.71+c*t]);
  walls.push({coords:[exit(diningBay(4)-1.006),exit(diningBay(4)+1.006)],
    kind:"wall",t:.08,h:2.213,doors:[[0,2.012,"left"]],doorFinish:"glass",hardware:"diningExit"});
  return {...f,items,walls,diningPlan:true};
}

// B66, IMG_1381 from 425 to 451 seconds. Local +y faces the user for
// the serving fronts. Room boundaries, belts and trolleys are solids;
// tape and mats are flat. The inner counter starts after the two racks.
function diningFixtures(add,west) {
  const east=-west;
  function item(style,s,t,w,d,h,yaw=0,extra) {
    add(style==="Cladding"?"note":"box","b66"+style,s,t,w,d,h,yaw,null,extra);
  }
  function belt(s0,t0,s1,t1,n) {
    const ds=s1-s0,dt=t1-t0;
    item("Belt",(s0+s1)/2,(t0+t1)/2,Math.hypot(ds,dt),.072,.929,Math.atan2(dt,ds),{n});
  }
  // Two clear lanes around the dark centre post. The leaves are folded
  // back against the stonework, on the west face of the opening.
  item("Transom",-25.64,-29.50,3.34,.194,3.90,west,{z0:2.193});
  item("ExitSign",-30.154,-33.46,2.83,.049,2.969,east,{z0:2.161});
  item("Post",-25.641,-29.50,.066,.121,2.204,west);
  for(const sign of [-1,1]){
    item("Jamb",-25.64,-29.50+sign*1.351,.65,.192,2.204,west);
    item("Leaf",-25.862,-29.50+sign*1.537,1.009,.097,2.185,west,{sign});
    item("Cart",-25.231,-29.50+sign*1.144,.414,.546,1.113,east);
    item("Water",-25.008,-29.50+sign*1.626,.502,.585,1.676,east,{off:sign>0});
  }
  // West passage. Yellow line, drink machine and waste sorting are all
  // on the window side. The two counters run across the south end.
  item("Soda",-30.277,-31.426,1.193,.751,1.845,east);
  item("Recycle",-30.338,-32.461,.813,.623,1.005,east);
  item("Return",-29.434,-35.064,2.468,.762,3.894);
  item("Noodle",-26.871,-35.064,2.641,.762,3.894);
  item("Sort",-28.225,-33.898,1.326,.548,1.021,west);
  item("Easel",-28.282,-32.937,.607,.392,1.514,.18);
  belt(-25.978,-30.485,-26.312,-31.139,1);
  belt(-26.312,-31.139,-26.312,-33.966,3);
  belt(-26.312,-31.139,-27.785,-31.139,2);
  belt(-27.782,-31.139,-27.782,-32.449,2);
  belt(-27.026,-32.022,-27.026,-33.955,2);
  // East side, two tapes beside the longitudinal rows. The gap allows
  // access to the centre aisle when the room is in use.
  belt(-23.921,-27.419,-21.969,-27.419,2);
  belt(-20.883,-27.419,-19.600,-27.419,1);
  item("Easel",-20.016,-27.887,.583,.568,1.210,2.507,{hinged:true});
  item("Stand",-22.329,-27.896,.421,.442,1.524,-2.542);
  item("Apron",-25.104,-31.918,.832,.276,.873,east);
  // 449.92 and 450.37 s. Twelve visible seat rims to the left,
  // twelve back rails to the right, perpendicular to one another.
  item("Stack",-19.257,-27.297,.481,.669,1.222,0,{colors:"GGGGGGGGRRRR"});
  item("Stack",-18.986,-28.076,.481,.669,1.222,west,{colors:"GGGRRGGRRRRR",posts:true});
  item("Cladding",-18.998,-27.493,.688,.067,2.841,west,{notice:true});
  // Cash desk faces the dining room. Leave both hall doors and the
  // approach to the order counter clear.
  item("Till",-19.431,-31.073,1.722,.837,1.402);
  item("Tray",-23.077,-31.106,1.631,.612,.816);
  item("Counter",-21.288,-31.183,1.941,1.038,1.173);
  item("Service",-25.64,-33.515,3.34,.198,3.429,west);
  // Gabled lining, fluorescent strips, two timber screens and skirting.
  item("Ceiling",-21.81,-21.539,6.856,19.617,3.411,0,{z0:2.798});
  item("Cladding",-18.59,-21.59,19.681,.068,2.868,west);
  item("Cladding",-25.031,-24.493,5.713,.047,2.873,east,{gallery:true,z0:2.415});
  for(const s of [-22.60,-20.25])item("Screen",s,-18.766,.848,.164,2.979);
  for(const t of [-23.353,-18.78]){
    for(const s of [-24.924,-18.668])item("TilePier",s,t,.314,.351,2.87);
  }
  add("note","b66Paint",-24.477,-29.552,12.24,10.26,.019);
}
