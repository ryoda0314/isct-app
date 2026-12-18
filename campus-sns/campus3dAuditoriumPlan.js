// 70周年記念講堂。基準は既存平面のホール南東隅、s は玄関へ、t は車寄せへ。
// 元の編集用レコードは保持。舞台、反射壁、側柱、後部の間仕切りは元の位置を利用。
export function hallFrame(f,toXY) {
  const rear=f.id==="k70-int-hall-rear";
  const [a,b]=f.coords.slice(0,2).map(toXY), L=Math.hypot(a[0]-b[0],a[1]-b[1]);
  const u=[(a[0]-b[0])/L,(a[1]-b[1])/L], v=[-u[1],u[0]];
  const xy=(s,t)=>{
    const x=s-(rear?1.4:-11),y=t-110.595;
    return [a[0]+u[0]*x+v[0]*y,a[1]+u[1]*x+v[1]*y];
  };
  return {xy,u,v,rear};
}

// Manual p.9, k70-31.jpeg. Six rows of six lamps, then four
// at the stage. Distances are a two-axis fit to the five pier pairs
// and the side walls, rounded to the precision of the floor plan.
export const auditoriumLighting={
  rear:-1.28, pitch:3.425, middle:120.55, across:3.38,
  banks:[6,6,6,6,6,6,4],
};

// Upper edges in 43967_..._900.jpg and 2018-01_clip_image003.jpg.
// Five bright patches are visible on the smaller image. They do not
// identify the number or the type of lamps hidden in the cove.
export const stageReflector={
  middle:120.46, start:-22.36, knee:-23.16, front:-24.22, end:-28.87,
  shoulder:7.07, half:5.42, tail:5.19, top:9.21, bottom:8.23, crown:7.70,
  wash:-24.79, pitch:1.91,
};

// The barrel roof is a separate solid over the ground-floor shell.
// Its flat underside would mask the upper part of the timber ceiling.
// Only the stock four-cornered vault gets this cut, only in room mode.
export function auditoriumOpening(f,features,toXY,pointInRing) {
  if(f.id!=="k70-vault" || !f.arch || f.coords.length!==4 || !(f.base>0))return null;
  const front=features.find(it=>it.id==="k70-int-hall" && it.hallPlan && !it.cut);
  if(!front)return null;
  const {xy}=hallFrame(front,toXY);
  const ring=f.coords.map(toXY);
  const corners=[xy(-23.2,110.77),xy(1.3,110.77),xy(1.3,130.35),xy(-23.2,130.35)];
  return corners.every(p=>pointInRing(p[0],p[1],ring))?corners:null;
}

// Cloakroom, manual p.31. See estimate-cloakroom.py for both cameras.
// The boxes use one plane for walking and for their raised front panels.
export const cloakLayout={
  shelves:[.89,1.371,1.852,2.333],
  uprights:[4.672,5.644,6.714],
  ticket:[[5.542,130.398],[5.836,130.463],[5.885,130.256],[5.591,130.191]],
  cases:[
    ["intercom",7.049,131.726,132.231,1.119,1.777,"#d5cdb7"],
    ["switchboard",7.031,131.137,131.675,1.141,1.876,"#cdbf9e"],
    ["panel",7.039,130.605,131.101,1.435,2.119,"#cbc9be"]
  ]
};

// The plate on p.7 is oriented with south at the top. There is a
// continuous band of floor between the sashes and the auditorium wall.
// Use the shell datum, not the rounded end points of short partitions.
export function lobbyFrame(body,toXY) {
  const [a,b]=body.coords.slice(0,2).map(toXY);
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const u=[(b[0]-a[0])/length,(b[1]-a[1])/length],v=[-u[1],u[0]];
  const xy=(s,t)=>[a[0]+u[0]*(s+32.8)+v[0]*(t-110.5),
                   a[1]+u[1]*(s+32.8)+v[1]*(t-110.5)];
  const st=p=>[(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1]-32.8,
               (p[0]-a[0])*v[0]+(p[1]-a[1])*v[1]+110.5];
  return {xy,st,u,v,length};
}

// IMG_0727.MOV 23.612, 25.578, 27.547 s. The third double door opens
// onto the tactile strip. Shift its cut in the exterior, the leaves and
// their walkable openings as a unit. Do not overwrite edited records.
function eastEntrance(features,body,walls,near,ll){
  const wall=walls.find(w=>w.hardware==="bronzeDiagonal" && w.doorFinish==="glass");
  const outer=features.find(q=>q.id==="k70-east-wall");
  const pier=features.find(q=>q.id==="k70-east-pier");
  const band=features.find(q=>q.id==="k70-east-band");
  const glass=band?.windows?.[0],brick=body.panels;
  const original=[[13.76,15.84],[15.91,17.98],[18.06,20.14]];
  const openings=body.windows?.filter(w=>w.leafFloor==="k70-int-1f");
  const originalPanel=(p,kind,s,l,r,z,Z)=>p?.kind===kind && p.coords.length===4 &&
    p.coords.every((v,i)=>near(v,s,i===0||i===3?l:r) && p.zs[i]===(i<2?z:Z));
  const block=(f,l,r)=>f?.height===5.77 && f.coords.length===4 &&
    f.coords.every((v,i)=>near(v,i===0||i===3?7.5:9,i<2?l:r));
  if(wall?.doors?.length!==3 || wall.t!==.3 || wall.transomTop!==2.42 ||
    !near(wall.coords[0],7.35,110.6) || !near(wall.coords[1],7.35,134.05) ||
    openings?.length!==3 || !original.every(([a,b],i)=>{
      const [l,r,dir]=wall.doors[i],w=openings[i];
      return l===a && r===b && dir==="right" && w.kind==="glassdoor" && w.panes===2 &&
        w.bottom===.05 && w.top===2.47 && near(w.coords[0],7.5,110.6+a) && near(w.coords[1],7.5,110.6+b);
    }) ||
    !originalPanel(brick?.[1],"faceBrick",7.55,130.80,133.60,-2,2.45) ||
    !originalPanel(brick[2],"faceBrick",7.55,122.90,124.30,-2,2.45) ||
    !originalPanel(brick[3],"dark",7.62,131.80,132.79,1.02,1.54) ||
    !originalPanel(brick[4],"steel",7.65,131.86,132.75,1.08,1.48) ||
    !originalPanel(brick[5],"dark",7.67,131.98,132.61,1.21,1.23) ||
    !originalPanel(brick[6],"dark",7.67,131.98,132.61,1.30,1.32) ||
    !block(outer,108.60,122.90) || !block(pier,133.60,134.30) || !block(band,122.90,133.60) ||
    !originalPanel(outer.panels?.[0],"boardForm",9.02,108.6,122.9,-1.15,5.77) ||
    !originalPanel(pier.panels?.[0],"boardForm",9.02,133.6,134.3,-1.15,5.77) ||
    band.base!==2.6 || glass?.frame!=="bronzeSash" || glass.panes!==18 ||
    glass.bottom!==2.85 || glass.top!==5.45 || glass.rows?.[0]!==4.35 ||
    !near(glass.coords[0],9,123) || !near(glass.coords[1],9,133.5))return;
  const doors=wall.doors.map(([a,b,d])=>[a-.92,b-.92,d]);
  walls[walls.indexOf(wall)]={...wall,doors};
  const windows=body.windows.map(w=>{
    const i=openings.indexOf(w);
    return i<0?w:{...w,coords:doors[i].slice(0,2).map(t=>ll(7.496,110.603+t))};
  });
  // Recessed masonry, plaque and two-tone notice. No text inferred.
  const rect=(s,a,b)=>[ll(s,a),ll(s,b),ll(s,b),ll(s,a)];
  const panels=brick.slice();
  panels[1]={...brick[1],coords:rect(7.555,129.875,133.60)};
  panels[2]={...brick[2],coords:rect(7.555,122.90,123.382)};
  for(const [i,s,a,b] of [[3,7.62,130.88,131.87],[4,7.65,130.94,131.83],
      [5,7.67,131.06,131.69],[6,7.67,131.06,131.69]])
    panels[i]={...brick[i],coords:rect(s,a,b),zs:brick[i].zs.map(h=>h-.24)};
  for(const [kind,s,h,H] of [["white",7.623,1.30,1.604],["red",7.639,1.46,1.593]])
    panels.push({kind,coords:rect(s,129.91,130.46),zs:[h,h,H,H],thickness:.018});
  const front=7.78,a=123.10,b=133.515;
  const face=(l,r)=>[ll(7.495,l),ll(front,l),ll(front,r),ll(7.495,r)];
  const jamb=(q,l,r)=>({...q,coords:face(l,r),panels:q.panels.map((p,i)=>i?p:
    {...p,coords:rect(front+.024,l,r)})});
  const transom={...glass,coords:[ll(front,a),ll(front,b)],bottom:2.70,top:5.70,rows:[4.245],hallClerestory:true};
  const parts=new Map([[body,{...body,panels,windows}],
    [outer,jamb(outer,108.60,122.90)],[pier,jamb(pier,133.60,134.30)],
    [band,{...band,coords:face(122.90,133.60),windows:[transom,...band.windows.slice(1)]}]]);
  const strip=features.find(q=>q.id==="k70-tactile");
  if(strip?.kind==="tactile" && strip.finish==="ochre" && strip.coords.length===2 &&
    near(strip.coords[0],7.79,128.10) && near(strip.coords[1],37.28,128.10))
    parts.set(strip,{...strip,finish:"stone"});
  return {parts,inside:{a,b,lower:transom.bottom-.05,mid:transom.rows[0]-.05,top:transom.top-.05,
    left:110.603+doors[0][0],right:110.603+doors[2][1]}};
}

export function lobbyPlan(features,toXY,toLngLat,foldedScreenBays) {
  const f=features.find(q=>q.id==="k70-int-1f");
  if(!f || f.lobby || f.coords?.length!==6 || !f.walls || !f.items)return features;
  const body=features.find(q=>q.id==="k70-body");
  const screen=features.find(q=>q.id==="k70-screen-s")?.panels?.find(q=>q.kind==="foldedSash");
  if(!body || !screen?.bays)return features;
  const {xy,st,length}=lobbyFrame(body,toXY);
  const near=(p,s,t)=>{
    const [x,y]=st(toXY(p));
    return Math.hypot(x-s,y-t)<.04;
  };
  const south=f.walls.find(w=>w.kind==="ext" && near(w.coords[0],1.4,110.6) && near(w.coords[1],7.35,110.6));
  if(!south || south.doors || south.wins || Math.abs(length-40.3)>.06 ||
     !near(screen.coords[0],-25.6,108.6) || !near(screen.coords[1],7.5,108.6))return features;
  const ll=(s,t)=>toLngLat(xy(s,t));
  const bays=foldedScreenBays(screen);
  const walls=f.walls.filter(w=>w!==south).map(w=>
    !w.hardware && w.doorFinish==="timber" && w.doors?.length===3 && near(w.coords[0],1.4,130.6)
      ? {...w,hardware:"auditoriumOak"} : w);
  // The outer blades themselves participate in walkWorld when the shell
  // is visible. Also provide the same folded line with the roof cut away.
  const zigzag=bays.flatMap(([a,b])=>[toLngLat(a),toLngLat(b)]);
  zigzag.push(toLngLat(bays[bays.length-1][2]));
  walls.push({kind:"glass",lobbySash:true,t:.09,coords:zigzag},
    {kind:"wall",t:.14,coords:[ll(-25.55,108.62),ll(-25.55,110.48),ll(1.4,110.48),ll(1.4,110.6)]},
    {kind:"wall",t:.30,coords:[ll(7.35,108.6),ll(7.35,110.6)]});
  const coords=[ll(-25.6,108.6),ll(7.35,108.6),...f.coords.slice(1),f.coords[0],ll(-25.6,110.6)];
  const rooms=[...(f.rooms||[]),{name:"南側の窓廊下",finish:"speckle",at:ll(-7.02,109.73),
    coords:[ll(-25.6,108.6),ll(7.35,108.6),ll(7.35,110.6),ll(-25.6,110.6)]}];
  // Three freestanding piers on the east side in the p.7 plan. The
  // northern jamb at the cloakroom is already in the masonry model.
  const piers=[112.4,116.2,120,123.8].map(t=>f.items.find(it=>it.kind==="white" &&
    it.color==="#e9e6de" && near(it.coords[0],4.8,t-.2)));
  let items=f.items;
  if(piers.every(Boolean)){
    items=items.filter(it=>!piers.includes(it));
    for(const [t,w] of [[110.67,.44],[118.56,.33],[122.64,.37]]){
      items.push({...piers[0],lobbyPier:true,coords:[ll(4.78,t-w),ll(5.22,t-w),ll(5.22,t+w),ll(4.78,t+w)]});
    }
  }
  // The three upper rails visible at the south end require a high
  // reveal there. Stop the suspended ceiling short of both windows.
  // The existing five pendants remain attached to its underside.
  items=items.map(it=>it.kind==="soffit" && near(it.coords[0],1.42,110.68)
    ? {...it,coords:[ll(1.42,112.76),ll(5.72,112.76),ll(5.72,133.98),ll(1.42,133.98)]}:it);
  // Only replace the old blockout of the cloakroom furniture. Its
  // counter, wall, service entrance and all other furniture stay put.
  // Rounded corner coordinates are in the building frame, not the
  // original WGS84. Match every corner and both heights, not just the
  // colour or an arbitrary point inside the room. Edits are authoritative.
  const stock=(kind,color,z,Z,points)=>items.find(it=>it.kind===kind && it.color===color &&
    it.z0===z && it.z1===Z && it.coords.length===4 && it.coords.every((ll,j)=>{
      const [a,b]=st(toXY(ll)),[x,y]=points[j];
      return Math.hypot(a-x,b-y)<.004;
    }));
  const horizontal=[[4.683,132.915],[6.127,132.908],[6.134,133.122],[4.683,133.116]];
  const face=[[6.242,132.801],[6.424,132.803],[6.421,132.825],[6.239,132.823]];
  const existing=[
    ...[[1.12,1.18],[1.70,1.76],[2.18,2.24]].map(([z,Z])=>stock("wood","#92704b",z,Z,horizontal)),
    stock("wood","#8b6846",.95,2.2,[[4.719,132.919],[4.783,132.917],[4.787,133.018],[4.723,133.021]]),
    stock("wood","#8b6846",.95,2.2,[[5.796,132.92],[5.87,132.918],[5.865,133.019],[5.801,133.021]]),
    stock("wood","#8b6846",.95,2.2,[[6.098,132.916],[6.152,132.923],[6.155,133.035],[6.1,133.039]]),
    stock("box","#aaa99e",1.27,2.03,[[6.312,132.956],[6.896,132.957],[6.901,133.125],[6.306,133.134]]),
    stock("dark","#403c37",1.62,1.85,[[6.397,132.934],[6.699,132.93],[6.696,132.952],[6.405,132.946]]),
    stock("wood","#946641",2.13,2.18,[[4.675,132.902],[6.146,132.9],[6.152,133.125],[4.683,133.116]]),
    stock("white","#c4bcad",1.22,1.75,[[6.176,132.814],[6.487,132.812],[6.494,132.958],[6.183,132.961]]),
    ...[[1.3,1.34],[1.39,1.44],[1.49,1.53],[1.58,1.62]].map(([z,Z])=>stock("dark","#4c4339",z,Z,face))
  ];
  const jamb=walls.findIndex(w=>w.kind==="rbrick" && w.t===.17 && w.h===2.22 &&
    w.coords.length===2 && near(w.coords[0],6.929,130.285) && near(w.coords[1],7.14,130.28));
  const cloakroom=jamb>=0 && existing.every(Boolean) && !!stock("dark","#45423a",.88,.94,
    [[4.549,130.12],[7.007,130.116],[7,130.575],[4.553,130.568]]);
  let ticket=false;
  if(cloakroom){
    // Preserve a moved sheet and its pattern together.
    const sheet=stock("white","#dcd1b5",.94,.95,[[5.639,130.234],[5.977,130.235],[5.98,130.414],[5.642,130.413]]);
    const pattern=stock("dark","#62594b",.95,.96,[[5.699,130.264],[5.919,130.26],[5.917,130.339],[5.698,130.342]]);
    ticket=!!(sheet && pattern);
    items=items.filter(it=>!existing.includes(it) && !(ticket && (it===sheet || it===pattern)));
    // The right return screens the side of the cabinets from the glass
    // entry. Only the inner face is visible through the service hatch.
    // From behind the counter (121), the line of sight to the paper
    // clears the end of the stone. Keep the exposed brick face in place.
    walls[jamb]={...walls[jamb],t:.122,coords:[ll(6.923,130.261),ll(7.148,130.261)]};
    walls.push({kind:"wall",t:.069,h:2.725,coords:[ll(7.16,130.316),ll(7.16,133.083)]});
    const add=(part,kind,a,b,l,r,z0,z1,color)=>items.push({
      part,kind,z0,z1,color,coords:[ll(a,l),ll(b,l),ll(b,r),ll(a,r)]});
    // Manual p.31, figs. 120 and 121. Three tiers in two bays. The
    // three metal enclosures return around the corner, towards the desk.
    for(const h of cloakLayout.shelves)
      add("cloakShelf","wood",4.655,6.731,132.742,132.96,h,h+.034,"#98582c");
    for(const x of cloakLayout.uprights)
      add("cloakUpright","wood",x-.017,x+.017,132.742,132.97,.891,2.365,"#7c4321");
    for(const [id,x,t,T,z,h,c] of cloakLayout.cases)
      add(id,"box",x,7.137,t,T,z,h,c);
    add("cloakHead","box",4.62,6.863,130.181,130.512,2.093,2.22,"#393333");
  }
  const entry=eastEntrance(features,body,walls,near,ll);
  const shell=entry?.parts.get(body) || body;
  const lobby={...f,walls,rooms,items,coords,lobby:{screen,cloakroom,ticket,entrance:entry?.inside},aboveTerrace:"k70-g-s"};
  const portal={kind:"opening",coords:[ll(1.40,110.50),ll(7.356,110.50)],bottom:0,top:5.58};
  return features.map(q=>{
    if(q===f)return lobby;
    if(q===body)return {...shell,windows:[...(shell.windows||[]),portal]};
    if(entry?.parts.has(q))return entry.parts.get(q);
    // The dark north exit in DSC06057 is part of the cross passage at
    // B1 level, below the first-floor gallery. Keep its actual opening.
    if(q.id!=="k70-int-b1" || !q.walls)return q;
    return {...q,walls:q.walls.map(w=>
      !w.hardware && !w.doorFinish && !w.auto && near(w.coords[0],-21.71,130.6) &&
      w.doors?.length===1 && w.doors[0].length===2 && w.doors[0][0]===9 && w.doors[0][1]===10.6
        ? {...w,doors:[[9,10.6,"left"]],doorFinish:"timber",hardware:"auditoriumOak"} : w)};
  });
}

// 写真で読める位置と、通路・後列の合計から補った席の区別は hall-observations.md。
// 取扱説明書 p.24 の A〜L、左右各2区画。後列は DSC06057 の背の稜線を数えた。
const wings=[3,4,5,6,6,6,6,7,7,7,7,4];
export const galleryBlocks=[[112.08,115.22],[116.44,119.64],[121.05,124.20],[125.51,128.64]];
export const galleryAisles=[[111.05,111.99],[115.32,116.35],[119.75,120.94],[124.30,125.41],[128.75,130.02]];
// DSC06057 and the p.7 plan put the first stair beside the lower north
// doorway, clear of its landing. Carry the 3 lowest risers on shorter
// goings (~28 cm, inferred) to meet the existing fourth riser. The
// other four flights and all seating platforms keep their alignment.
export function galleryRiser(j,lo) {
  const regular=-11+(j-1)*11.2/24;
  return lo===galleryAisles.at(-1)[0] && j<3 ? regular+.55*(3-j)/3 : regular;
}
// North reveal on the stage side, looking out from the lighting panel.
// Manual p.8 and p.24. Keep its solid backing clear of the top tread.
export const stageReveal={s:-25.858,t:126.644,depth:.125,width:.463,base:.945,top:3.37};
// p.24: both flights cut back into the bowed apron and converge toward
// the shell. The corner of the platform to the right of k70-28.jpeg is
// the inner side of this notch. Preserve the measured bow and carry it
// towards the chairs. The two top landings still meet the same walls.
const apronShift=.216;
const going=(1+apronShift)/4;
const stageFlights=[
  {s:-24.092+apronShift,inner:114.599,outer:113.431,slope:.276},
  {s:-24.090+apronShift,inner:126.30,outer:127.477,slope:-.273}
];
// In plan the outside of each nose is closer to the wings. Make
// the noses square to the direction of travel without moving either
// inside corner of the apron or pushing the outside through the wall.
function treadPoint(ll,flight,j,outside=false){
  const {s,inner,outer,slope}=flight;
  const width=outside?(outer-inner)/(1+slope*slope):0;
  return ll(s-going*j+slope*width,inner+going*j*slope+width);
}
const red="#9e2d41", riser="#94253a";
// The carpet in front of the white divider is continuous in
// DSC06057.jpg and the two views along the centre aisle. Each strip
// follows a pair of curved row edges. Its two triangles per bay have
// the same diagonal for the render, the walk mesh and each chair foot.
export function rakeBays(r,fn){
  const last=r.length-1;
  for(let i=0;i<r.length/2-1;i++) fn(r[i],r[last-i],r[last-i-1],r[i+1]);
}

export function rakeSurface(r,[low,high]){
  const triangles=[];
  function face(a,b,c,h0,h1,h2){
    const u=b[0]-a[0],v=b[1]-a[1],p=c[0]-a[0],q=c[1]-a[1];
    const inv=1/(u*q-v*p);
    triangles.push({x:a[0],y:a[1],u:q*inv,v:-p*inv,p:-v*inv,q:u*inv,
      h0,du:h1-h0,dv:h2-h0});
  }
  rakeBays(r,(a,b,c,d)=>{
    face(a,b,c,low,high,high);
    face(a,c,d,low,high,low);
  });
  return (x,y)=>{
    let best=-Infinity,z=low;
    for(const f of triangles){
      const dx=x-f.x,dy=y-f.y;
      const u=dx*f.u+dy*f.v,v=dx*f.p+dy*f.q;
      const inside=Math.min(u,v,1-u-v);
      if(inside>best){
        best=inside;z=f.h0+u*f.du+v*f.dv;
        if(inside>=-1e-7)break;
      }
    }
    return Math.max(low,Math.min(high,z));
  };
}

export function auditoriumFloor(f,toXY,toLngLat) {
  if((f.id!=="k70-int-hall" && f.id!=="k70-int-hall-rear") || f.hallPlan) return f;
  const seat=f.items?.find(i=>i.style==="auditorium");
  if(!seat || !f.vault) return f;
  const {xy,rear,u}=hallFrame(f,toXY);
  const items=f.items.filter(it=>it.style!=="auditorium" && it.color!=="#825039" &&
    !(it.kind==="platform" && (it.color==="#b3262e" || it.color==="#d6b074")) &&
    !(it.kind==="wood" && !rear && it.z0>=6.2) && it.kind!=="glow");
  const ll=(s,t)=>toLngLat(xy(s,t));
  if(!rear){
    // In 2018-01_clip_image003.jpg the full lighting bar is just in
    // front of the last four house lights. A bar over the cross aisle
    // would run outside both edges of that view. Keep manual edits.
    const original=[[-11.25,112.76],[-11.25,128.32],[-11.58,128.32],[-11.58,112.76]];
    const at=items.findIndex(it=>it.style==="stageBatten" && it.coords.length===4 &&
      it.z0===7.06 && it.z1===8.58 && it.coords.every((q,i)=>{
        const a=xy(...original[i]),b=toXY(q);
        return Math.hypot(a[0]-b[0],a[1]-b[1])<.025;
      }));
    if(at>=0)items[at]={...items[at],z0:10.24,z1:11.60,houseRig:-19.10,
      coords:original.map(([s,t])=>ll(s-7.85,t))};
    // Side view DSC06057 and front 2018-01_clip_image003: the large
    // cabinets sit above the two projecting shelves. The dark returns
    // visible in the older reverse view are below the shelf line.
    for(const [index,it] of items.entries()){
      if(it.style!=="auditoriumSpeaker" || it.coords.length!==4 || it.z0!==3.78 || it.z1!==5.48)continue;
      const match=source=>it.coords.every((q,i)=>{
        const p=toXY(q),r=xy(...source[i]);
        return Math.hypot(p[0]-r[0],p[1]-r[1])<.025;
      });
      const north=[[-21.553,128.626],[-20.134,129.21],[-19.983,128.838],[-21.402,128.254]];
      const south=[[-20.128,111.756],[-21.548,112.258],[-21.416,112.634],[-19.997,112.132]];
      const sign=match(north)?1:match(south)?-1:0;
      if(!sign)continue;
      const s=-21.22, slope=sign===1?.414:.355;
      const t=120.55+sign*(9.70+(s+17.45)*slope-.073);
      const h=Math.hypot(1,slope);
      const pt=(x,y)=>ll(s+(sign*x+slope*y)/h,t+(slope*x-sign*y)/h);
      items[index]={...it,houseSpeaker:sign,z0:4.87,z1:7.39,
        coords:[pt(-.716,0),pt(.716,0),pt(.716,1.006),pt(-.716,1.006)]};
    }
    const front=items.findIndex(it=>it.kind==="platform" && it.color==="#c99965" &&
      it.coords.length===24 && it.z0===0 && it.z1===.95);
    if(front>=0){
      items[front]={...items[front],stageApron:true};
      // The lip and both walls locate the cuts. If these anchors were
      // edited leave their outlines intact.
      const near=(pt,s,t)=>Math.hypot(...toXY(pt).map((q,i)=>q-xy(s,t)[i]))<.037;
      const r=items[front].coords;
      const sides=items.filter(it=>it.style==="stageWing" && it.coords.length===4);
      if(near(r[1],-24.144,113.909) && near(r[3],-24.092,114.599) &&
         near(r.at(-3),-24.09,126.389) && near(r.at(-2),-24.153,127.052) &&
         sides.some(it=>near(it.coords[1],-24.238,127.545)) &&
         sides.some(it=>near(it.coords[0],-24.234,113.36))){
        // p.28 blockwork, 2018-01_clip_image003.jpg rows 73–75.
        // Retain the pitch of the blocks and move only the original
        // five scallops. The walls meet the canted edges of the hood.
        const shell=items.findIndex(it=>it.style==="acousticShell" && it.coords.length===4 &&
          near(it.coords[0],-31.12,114.96) && near(it.coords[1],-31.12,125.92) &&
          it.z0===.95 && it.z1===6.60);
        if(shell>=0)items[shell]={...items[shell],z1:stageReflector.crown+.06};
        if(shell>=0)for(const wall of sides){
          if(wall.z0===.95 && wall.z1===6.69 && (near(wall.coords[1],-31,115.24) ||
             near(wall.coords[0],-31,125.7))){
            items[items.indexOf(wall)]={...wall,z1:stageReflector.crown+.132,stageCheek:true};
          }
        }
        const [south,north]=stageFlights;
        const lip=r.slice(4,-3).map(q=>toLngLat(toXY(q).map((x,i)=>x+u[i]*apronShift)));
        items[front]={...items[front],recessedStairs:true,coords:[
          r[0],treadPoint(ll,south,4,true),treadPoint(ll,south,4),treadPoint(ll,south,0),
          ...lip,treadPoint(ll,north,0),treadPoint(ll,north,4),treadPoint(ll,north,4,true),r.at(-1)]};
        const {s,t,depth:d,width:w,base,top}=stageReveal;
        items.push({kind:"wood",color:"#784431",z0:base,z1:top,stagePost:true,
          coords:[ll(s,t),ll(s+d,t),ll(s+d,t+w),ll(s,t+w)]});
      }
    }
  }
  const base=(a,b,y,w,z)=>items.push({kind:"platform",galleryStep:true,z0:-1.1,z1:z,color:red,color2:riser,
    coords:[ll(a,y),ll(b,y),ll(b,w),ll(a,w)]});
  function row(s,t,width,count,z,angle,surface=null,rakeRow=null) {
    const c=Math.cos(angle),d=Math.sin(angle),pitch=width/count;
    for(let i=0;i<count;i++) {
      const x=(i+.5-count/2)*pitch;
      const pt=(j,k)=>ll(s+c*k+d*(j+x),t+d*k-c*(j+x));
      const w=pitch*.498;
      const coords=[pt(-w,.269),pt(w,.269),pt(w,-.269),pt(-w,-.269)];
      const it={...seat,rowIndex:i,rowSize:count,z0:z,z1:z+.92,
        color:rear?"#b96556":"#aa5648",color3:rear?"#ae7442":"#915032",coords};
      if(surface){
        // sitPose offsets the eye 8% of the depth towards the stage.
        const floor=surface(...toXY(pt(0,-.538*.08)));
        it.rakeRow=rakeRow;it.z0=floor;it.z1=floor+.92;
        it.soles=coords.map(q=>surface(...toXY(q))-floor);
      }
      items.push(it);
    }
  }
  if(rear) {
    // 蹴上げ約14cm。通路だけ半段を足し、段鼻・椅子の基準・歩行面を一致させる。
    const step=11.2/12;
    for(let j=0;j<12;j++) {
      const a=-11+j*step, z=3.45*(j+1)/12;
      const north=galleryAisles.at(-1)[0];
      base(a,j===11?1.4:a+step,110.75,j===0?north:130.35,z);
      if(j===0)base(galleryRiser(1,north),a+step,north,130.35,z);
      for(const [lo,hi] of galleryAisles) {
        // Carry the new bottom tread all the way to the north wall.
        const end=j===0 && lo===north ? 130.35:hi;
        base(galleryRiser(j*2,lo),galleryRiser(j*2+1,lo),lo,end,z-3.45/24);
      }
      if(j<11) for(const [a0,b0] of galleryBlocks) row(a+step*.61,(a0+b0)/2,b0-a0,7,z,0);
    }
  } else {
    // 横通路と舞台前を空け、座と同じゆるい弧に沿って左右を切り詰める。
    const bend=t=>.010*(t-120.35)**2;
    const edge=j=>{
      const s=-22.47+j*.815;
      const taper=Math.max(0,-s+.99-17.45);
      const lo=Math.max(110.75,110.75+taper*.353),hi=130.34-taper*.413;
      return Array.from({length:21},(_,k)=>{
        const t=lo+(hi-lo)*k/20;
        // End the first riser behind the feet of the stage stairs.
        // Extending its curve to both walls lifts the last turn onto
        // a stray 10 cm strip of the first seating row.
        const x=s-bend(t);
        return ll(j===0?Math.max(-22.78,x):x,t);
      });
    };
    const boundary=j=>.006+1.094*j/12+.126*Math.sin(j*Math.PI/12);
    for(let j=0;j<12;j++) {
      const coords=edge(j).concat(edge(j+1).reverse());
      const rake=[boundary(j),boundary(j+1)];
      const surface=rakeSurface(coords.map(toXY),rake);
      items.push({kind:"platform",coords,rake,z0:0,z1:rake[1],color:red,color2:riser});
      for(const sign of [-1,1]) {
        const n=wings[j]-(j===11 && sign<0?1:0);
        // Front crowns in images (1).jpg and the reverse view limit
        // the middle aisle to about two pitches, with seven per bank.
        for(const [count,dist] of [[7,.50],[n,4.98]]) {
          const width=count*(dist>4 ? .451 : .516), t=120.35+sign*(dist+width*.5);
          row(-22.04+j*.815-bend(t),t,width,count,rake[0],.020*(t-120.35),surface,j);
        }
      }
    }
    items.push({kind:"platform",crossAisle:true,coords:edge(12).concat([ll(-11,130.34),ll(-11,110.75)]),
      z0:0,z1:1.1,color:red,color2:riser});
    if(items.some(it=>it.recessedStairs)){
      for(const side of stageFlights)for(let j=0;j<4;j++){
        items.push({kind:"platform",stageTread:true,color:"#d6b074",color2:"#a98452",z0:0,z1:(j+1)*.19,
          coords:[treadPoint(ll,side,j),treadPoint(ll,side,j,true),
            treadPoint(ll,side,j+1,true),treadPoint(ll,side,j+1)]});
      }
    }else{
      // Existing stairs for a customised platform.
      for(const sign of [-1,1])for(let j=0;j<4;j++){
        const x=-23.055-.275*j,b=sign<0?113.42:127.48,a=b-sign*.92;
        items.push({kind:"platform",color:"#d6b074",color2:"#a98452",z0:0,z1:(j+1)*.19,
          coords:[ll(x,a),ll(x,b),ll(x-.275,b),ll(x-.275,a)]});
      }
    }
  }
  return {...f,items,hallPlan:true,vault:null};
}
