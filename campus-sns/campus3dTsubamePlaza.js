// W5 south stepped square. The coordinate frame is the one used by
// the two-storey hall. Absolute levels include the thin wearing course.
// See docs/ookayama-3d/tsubame-terrace.md for the observations and
// the limits of the fit at the uphill end and along the service road.
import { northAsphalt } from "./campus3dTsubameRoad.js";
import { coord, east, plan } from "./campus3dTsubameGrid.js";
import { cageSeats, cautionSign, plazaGuard, streetPlanting } from "./campus3dTsubameGabion.js";

const head=28.564,wall=-11.404;
const rise=.14877,lowerRise=.15082;
const path=p=>p.map(([x,y])=>coord(x,y));
const line=(p,q,f)=>p.map((v,i)=>v+(q[i]-v)*f);
const atZ=(p,z)=>[p[0],p[1],z];
const rowsOf=f=>f.coords.map((p,i)=>[...plan(p),f.grade[i]]);

function plate(id,p,finish=0,strip=false){
  // Finish 1,2 = straight and diagonal header bricks. 3,4 = landings.
  return {id:"w5-plaza-"+id,type:"surface",kind:"brick",
    name:finish===1||finish===2?"西5号館 南広場の段床":"西5号館 南広場のれんが舗装",
    ...(finish?{w5Stone:finish}:{paving:"arcadeBrick",pavingBearing:162.5}),
    coords:path(p),grade:p.map(v=>v[2]),groundBlend:.28,...(strip?{sections:true}:{})};
}

// Each line runs from the retaining wall out to the sloping walk.
// The two corners on the right change alignment at level 5. Keeping
// the same offset all the way down erased the small triangular landing
// immediately behind F (the pale paving in 310.067 and 355.033).
const ends=[
  44.2,42.627,41.103,39.662,37.587,35.277,33.583,31.735,29.504,27.279,25.06,23.355,21.359,
  19.352,17.361,15.278,13.246,11.198,9.097,7.3,5.553,4.8,4.346,3.968,3.544
];
// Tie the reverse walk back to C and D. Without these shared corners
// the entire downhill end sits about 0.4 m too far west.
// The front corner of the stair and the W5-104 door also
// constrain the scale of the plate and the diagonal in 291–308 s.
const diagonal=v=>-1.055+Math.SQRT2*.99522*v;
const onWall=v=>[diagonal(v)-wall,wall];
export function plazaNose(i){
  if(i<13){
    const v=-3.03-.355*i,k=(i<5?2.957:.638)-.355*i;
    const back=-12.403-.30472*i,front=-13.781-.30472*i;
    const z=head-rise*Math.max(i,0);
    const points=[onWall(v),[diagonal(v)-back,back],[diagonal(k)-back,back],
      [diagonal(k)-front,front],[i<0?44.173:ends[i],front]];
    return points.map(p=>atZ(p,z));
  }
  // Two distinct six-riser flights are visible from the west gallery.
  // The diagonal nose spacing is 0.345 m, varying to 0.354 m at the foot.
  const upper=i<19,d=i-(upper?13:19);
  const v=upper?-8.517-.356*d:-11.683-.365*d;
  const y=upper?-19.267-.30370*d:-21.866-.25650*d;
  const z=(upper?26.5664:25.5558)-d*lowerRise;
  return [onWall(v),[diagonal(v)-y,y],[ends[i],y]].map(q=>atZ(q,z));
}

function steps(add){
  const contours=ends.map((_,i)=>plazaNose(i));
  let last=plazaNose(-1);
  for(let i=0;i<contours.length;i++){
    const p=contours[i],z=p[0][2];
    const landing=i===13 || i===19;
    const back=last.map(q=>atZ(q,landing?last[0][2]-rise:z));
    // A shorter step ends square to the line of travel. At the very
    // first one the closer continues to the shop apron.
    if(i>0)back.at(-1)[0]=p.at(-1)[0];
    const band=(k,finish)=>add(plate(i+"-"+k,[back[k],back[k+1],p[k+1],p[k]],finish));
    band(0,landing?4:2);
    if(i<13){
      band(1,1);
      band(2,i===5?3:2);
      band(3,1);
    }else if(i===13){
      add(plate("first-landing",[...back.slice(1),p[2],p[1]],3));
    }else {
      band(1,landing?3:1);
    }
    last=p;
  }
  return contours;
}

// The north edge of the Tokyo survey follows
// the grade break underneath the surface courses. Several rows of
// brick and the tip of the lawn continue over the first road strip.
const roadTurn=[
  [43.56,-15.898],[42.18,-16.363],[41.17,-16.58],[38.79,-16.638],
  [36.39,-16.831],[33.98,-17.089],[31.56,-17.476],[29.14,-17.934],
  [26.72,-18.693],[24.35,-19.504],[21.97,-20.614],[19.60,-21.655],
  [17.23,-22.547],[14.86,-23.439],[12.58,-24.137],[10.30,-24.51],[8.03,-24.774],
  [5.75,-24.71],[3.62,-24.671],[1.48,-24.423],[-.56,-24.13],[-1.58,-23.849],
  [-2.55,-23.48],[-3.53,-22.96],[-4.50,-22.382],[-5.455,-21.79]
];
function intersection(rows,x){
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i];
    if(x>=b[0]-.00001)return line(a,b,Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0]))));
  }
  return rows.at(-1);
}
function turnEdge(road){
  const rows=rowsOf(road);
  // At the east end the kerb first approaches the stairs, then
  // curves away. 2,126 matches in 281–307 s constrain its upper grade.
  for(let i=5;i<=40;i++){
    const p=rows[i],x=p[0];
    if(i>=9)p[1]=intersection(roadTurn,x)[1];
    const fit=28.55+.076*(x-41.38)+.03*(p[1]+17.10)-.385;
    const mix=Math.max(0,Math.min(1,(x-16)/10,(52.8-x)/8));
    p[2]+=mix*(fit-p[2]);
  }
  return rows;
}

// IMG_1375 268.000–281.600. The crossfall reverses just beyond
// the crossing. Fit the valley to the paving points and the painted
// ends. Change both sides of each shared section, up to the CR2 apron.
function serviceGrade(rows,byId,parts){
  const line=byId.get("w9-g-nroad"),gutter=byId.get("w9-north-gutter-1");
  const court=byId.get("w9-north-court-road");
  const first=[1.24,.704,.493,.379,.173,.075,-.017,-.123];
  for(let i=0;i<first.length;i++)rows[i][2]=28.55+first[i];
  if(line?.grade?.length!==82 || gutter?.grade?.length!==82)return;
  const a=rowsOf(line),b=rowsOf(gutter);
  function match(p,q,profile){
    for(let i=0;i<profile.length;i++){
      const u=p[p.length-1-i],v=q[i];
      if(Math.hypot(u[0]-v[0],u[1]-v[1])<.014)u[2]=v[2]=28.55+profile[i];
    }
  }
  match(rows,a,[1.077,.697,.493,.447,.248,.002,-.14,-.127]);
  match(a,b,[.972,.765,.622,.52,.348,.196,.032]);
  if(court?.grade?.length===72){
    const c=rowsOf(court);
    match(b,c,[1.291,1.114,.917,.819,.528,.308,.09]);
    parts.set(court.id,{...court,grade:c.map(p=>p[2])});
  }
  parts.set(line.id,{...line,paving:"campusAsphalt",grade:a.map(p=>p[2])});
  parts.set(gutter.id,{...gutter,grade:b.map(p=>p[2])});
}

function frontage(contours,road){
  const outer=road.slice(8,41),noses=contours.map(p=>p.at(-1));
  const inner=[],edge=[];
  const pair=(p,x=p[0])=>{inner.push(p);edge.push(intersection(outer,x));};
  // The change of pitch at either long landing has three vertices
  // with the same x. Tie the short side to the preceding kerb section
  // to avoid a zero-area face and two competing heights on the seam.
  for(let i=0;i<19;i++){
    const a=noses[i],b=noses[i+1];
    pair(a);
    if(i===12 || i===18){
      pair([b[0],a[1],a[2]-rise],a[0]);
      pair(b,a[0]);
      for(const [x] of outer)if(x<a[0] && x>b[0])pair(b,x);
    }else{
      const c=[b[0],a[1],b[2]];
      // The first riser dies out by the crossing. A short level
      // return lets the shop apron run into the head of the steps.
      const d=i===0?[43.635,a[1],a[2]-.009]:a;
      for(const [x] of outer)if(x<a[0] && x>d[0])pair(line(a,d,(a[0]-x)/(a[0]-d[0])));
      if(i===0)pair(d);
      for(const [x] of outer)if(x<d[0] && x>b[0])pair(line(d,c,(d[0]-x)/(d[0]-b[0])));
      pair(c);
    }
  }
  // Keep the measured narrow steps on one side and the surveyed road
  // on the other. A straight interpolation line within the brickwork
  // keeps the last 151 mm drop local to the stair, reaching the lower
  // landing at the same level as westCorner. It is not a visible joint.
  const bottom=noses.slice(19),toe=bottom.at(-1);
  const tie=p=>line(p,intersection(outer,p[0]),.39);
  const start=tie(bottom[0]),end=tie(atZ(toe,toe[2]-lowerRise));
  const mid=x=>line(start,end,(x-start[0])/(end[0]-start[0]));
  const apron=[],join=[];
  const side=(p,x=p[0])=>{apron.push(p);join.push(mid(x));};
  pair(bottom[0]);
  for(let i=0;i<bottom.length;i++){
    const a=bottom[i],b=bottom[i+1];
    pair(mid(a[0]));
    if(!b){side(atZ(a,a[2]-lowerRise));break;}
    for(const [x] of outer)if(x<a[0] && x>b[0])pair(mid(x));
    side(a);
    const c=[b[0],a[1],b[2]];
    if(b===toe){
      side(c,a[0]);
      side(atZ(b,b[2]-lowerRise),a[0]);
    }else side(c);
  }
  return [plate("walk",[...inner,...edge.reverse()],3,true),
    plate("foot",[...apron,...join.reverse()],3,true)];
}

function highWalk(original,parts){
  const lip=plazaNose(-1);
  // Add a surveyed wearing surface over the rim. The building and
  // its ground reference at (40,-11) stay on the level 28.55 terrace.
  const pad=[[43.562,-11.901],[43.562,-6.91],[42.6,-6.91],[42.6,-4.8],[-30.5,-4.8],
    [-30.5,-5.076],[-25.863,-6.296],[-22.265,-9.291],[-21.935,-9.429],[-21.935,wall],
    [5.47,wall],[7.636,-11.231],[15.64,-11.231],[17.114,-11.951]];
  parts.set("w5-g-1f",{...original,coords:path(pad)});
  const paving=plate("high",[[-21.935,wall],...lip,[43.562,-6.962],[39.086,-6.962],
      [39.086,-5.5],[36.477,-5.5],[36.477,-6.962],[25.96,-6.962],[25.96,-7.015],
      [19.096,-7.015],[19.096,-9.2],[-21.935,-9.2]].map(p=>atZ(p,original.elev)));
  // Do not lift the origin of all four floors with the brick finish.
  parts.set("w5-pave-1f",{...paving,id:"w5-pave-1f",w5Wear:head-original.elev});
}

function westCorner(road,contours,byId,parts,add){
  const bottom=contours.at(-1),z=bottom[0][2]-lowerRise;
  const p0=atZ(bottom[0],z),toe=atZ(bottom.at(-1),z);
  // IMG_1375 344.767, 345.867, 346.933: the stone border turns
  // just before the tall lamp. Align the long stair edge with each
  // break on the roadway so the triangulator won't cut off the tip.
  const cut=[-13.394,wall,24.452],corner=[-.793,-23.75,24.698];
  const border=intersection(road.slice(8,41),toe[0]),knee=atZ(bottom[1],z);
  const land=[0,.73,.815,.902,1].map(t=>line(p0,knee,t));
  const low=plate("low",[...land,toe,border,...road.slice(33,36),corner,cut],4,true);
  parts.set("w5-w9-plaza-landing",{...low,id:"w5-w9-plaza-landing"});
  // Hold the existing banks west of the return and join their last
  // cross-section with the sloped grass strip in IMG_1375 at 343.667.
  const lawn=byId.get("w9-north-outer-bank-1"),bank=byId.get("w9-north-outer-bank-2");
  const kerb=byId.get("w9-north-kerb-1");
  if(!lawn?.grade || !bank?.grade || !kerb?.grade || kerb.grade.length!==120)return;
  const trim=(f,n)=>{
    const coords=f.coords.slice(n,-n),grade=f.grade.slice(n,-n);
    parts.set(f.id,{...f,coords,grade});
  };
  const side=rowsOf(kerb),outer=rowsOf(lawn),inner=rowsOf(bank);
  trim(kerb,9);trim(lawn,26);trim(bank,26);
  // The 2023 edge ran underneath two of the three new trees.
  // Tie the upper edge of the neighbouring strip to the same vertices
  // as the kerb. Keep the opposite seam and the surveyed levels.
  const lane=byId.get("w9-north-lane-1");
  if(lane?.grade?.length===20){
    const p=rowsOf(lane),bankRows=side.slice(9,-9);
    const joins=[road[40][1],-21.182,-21.055,-20.117,-19.036,-17.974,-16.831,
      -16.713,-14.894];
    joins.forEach((t,i)=>{
      const a=p[i],kerbIn=bankRows.at(-1-i),kerbOut=bankRows[i];
      const dz=t-a[1];
      a[1]=t;kerbIn[1]=t;kerbOut[1]+=dz;
    });
    parts.set(lane.id,{...lane,coords:path(p)});
    parts.set(kerb.id,{...parts.get(kerb.id),coords:path(bankRows)});
  }
  // Pair the grass edges too. A free triangulation created a 16 cm
  // step across the 3 cm strip at the lamp. At the western boundary
  // both banks return to the original survey at station 26.
  const street=[...road.slice(35,41),...side.slice(9,27),outer[26]];
  const lower=[-21.935,wall,23.267],upper=[-21.935,-9.429,23.55];
  const fan=[0,0,.056,.112,.161,.204,.224];
  const run=([x,y])=>x-y;
  const first=run(street[0]),last=run(street[16]);
  const inside=street.map((p,i)=>{
    if(i<fan.length)return line(corner,cut,fan[i]);
    if(i<=16)return line(corner,cut,(first-run(p))/(first-last));
    if(i<=21)return line(cut,lower,(street[16][0]-p[0])/(street[16][0]-street[21][0]));
    if(i===22)return lower;
    return upper;
  });
  const patch=plate("grass",[...street,outer[26],inner[26],...inside.reverse()],0,true);
  parts.set("w5-w9-plaza-return",{...patch,id:"w5-w9-plaza-return",kind:"lawn",paving:"grass",
    name:"西5号館 南広場の植栽帯"});
  add(plate("edging",[corner,cut,[cut[0]+.157,wall,cut[2]+.017],
    [corner[0]+.104,corner[1]+.061,corner[2]+.016]],3));
}

function hallCrossing(old,parts,add){
  if(old?.type!=="crosswalk" || Math.abs(plan(old.coords[0])[0]-24.19)>.024)return;
  // IMG_1375 265.933, 266.033, 266.367, 266.800 and 286.167.
  // The earlier crossing was still on the temporary road aligned with
  // the construction site. The first stripe breaks at a drain. The
  // last one is cut short at the opposite curb, leaving seven rows.
  const stripe=(id,x1,x2,y,width=.407)=>({id,type:"marking",kind:"solid",name:old.name,
    finish:"faded",width,coords:path([[x1,y],[x2,y]])});
  parts.set(old.id,stripe(old.id,42.813,45.927,-16.179));
  add(stripe("w5-square-cross-0a",46.489,47.793,-16.179));
  for(let j=1;j<=6;j++){
    const t=-16.179-j*.867;
    add(stripe("w5-square-cross-"+j,j===6?46.516:42.813,47.793,t));
  }
  add({id:"w5-square-stop",type:"marking",kind:"solid",name:"西5号館前の停止線",
    finish:"faded",width:.303,coords:path([[41.797,-15.807],[41.797,-18.035]])});
  add({id:"w5-square-drain",type:"surface",name:"南広場 横断歩道脇の桝",kind:"slab",
    coords:path([[45.929,-15.946],[46.486,-15.946],[46.486,-16.414],[45.929,-16.414]]),
    roadInset:"slotDrain"});
  add({id:"w5-square-warning",type:"marking",kind:"tactileWarning",name:"横断歩道の点状ブロック",
    width:.6,finish:"sand",courtGuide:true,coords:path([[44.454,-15.011],[46.554,-15.011]])});
}

// Short runs of slot drain along the kerb. The thin line in
// IMG_1375 288.300 and 295.967 runs beside the asphalt, below the
// pits. There is no second row through the top of the stairs.
function edgeDrain(rows,features,parts,add){
  const old=features.filter(f=>/^walkfilm-w5-inset-[0-4]$/.test(f.id)).sort((a,b)=>a.id.localeCompare(b.id));
  if(old.length!==5 || old.some(f=>f.roadInset!=="grate"))return;
  for(let i=8;i<19;i++){
    const [x,y]=rows[i],[a,b]=rows[i+1];
    const f=old[i-8];
    const g={id:f?.id??"w5-square-grating-"+i,type:"surface",kind:"slab",roadInset:"slotDrain",
      name:"南広場 車道際の連続排水溝",coords:path([[a,b+.008],[x,y+.008],[x,y+.096],[a,b+.096]])};
    if(f)parts.set(f.id,g);
    else add(g);
  }
}

// Take the lid slopes from the same triangles as the walking surface.
// The two 60 cm frames on the diagonal landing are filled with pavers.
// The smaller one, next to the grass border at 346.933, is cast iron.
function accessFrames(add,surfaces,preparePaving){
  function frame(surface,id,x,y,size,r,iron=false){
    const lid=preparePaving(surface);
    const c=Math.cos(r),s=Math.sin(r),t=size/2;
    const point=(u,v)=>[x+u*c-v*s,y+u*s+v*c];
    const ring=[point(-t,-t),point(t,-t),point(t,t),point(-t,t)];
    const z=ring.map(p=>lid.heightAt(...east(...p)));
    if(!z.every(Number.isFinite))return;
    add({id:"w5-square-cover-"+id,type:"surface",kind:"slab",
      name:iron?"南広場 植栽脇の点検蓋":"南広場 踊り場の舗装蓋",
      coords:path(ring),w5Cover:{x,y,r,t,z,iron}});
  }
  const landing=surfaces.find(f=>f.id==="w5-plaza-19-0");
  frame(landing,1,-2.51,-14.171,.632,-Math.PI/4);
  frame(landing,2,3.358,-20.034,.632,-Math.PI/4);
  frame(surfaces.find(f=>f.id==="w5-w9-plaza-landing"),3,-3.654,-19.994,.411,0,true);
}

// Windblown patches are on the lower, exposed side of the last
// brick in each course. Store only a short line for each batch.
// The vegetation layer distributes the leaves at the current season.
function leafRows(f,profiles,terrain){
  const patches=[];
  const [cx]=plan(f.coords[0]);
  const [first,end]=cx>36?[1,5]:cx>23?[5,11]:[11,13];
  if(cx>16)for(let i=first;i<end;i++){
    const x=profiles[i].at(-1)[0]+.032;
    const y=profiles[i-1].at(-1)[1]-.046;
    const len=Math.min(i===7||i===9?1.1:.49,ends[i-1]-x);
    patches.push([x,y,terrain(x,y)+.019,len,0,terrain(x+len,y)-terrain(x,y),.134]);
  }
  if(cx<9){
    // Leaf bed by K and L in the overhead view at 348.067.
    for(const [x,y,w] of [[-7.618,-12.653,1.97],[-5.662,-14.603,1.16],[0.193,-20.433,1.31]]){
      patches.push([x,y,24.669,w,-w,0,.176]);
    }
  }
  return patches;
}

// Apply to the original survey only. The editor records and routes
// outside this section keep their own coordinates.
export function steppedSquare(features,preparePaving){
  const byId=new Map(features.filter(f=>/^(w5-|w9-north-|w9-g-nroad$)/.test(f.id)).map(f=>[f.id,f]));
  const road=byId.get("w5-g-street"),high=byId.get("w5-g-1f");
  if(road?.grade?.length!==82 || !high || !byId.has("w5-g-step7") ||
    Math.abs(plan(road.coords[8])[0]-43.562)>.02 || high.elev!==28.55)return features;
  const parts=new Map(),more=[];
  const add=f=>more.push(f);
  for(let i=1;i<=7;i++)parts.set("w5-g-step"+i,null);
  parts.set("w5-pave-steps",null);
  const profiles=steps(add),rows=turnEdge(road);
  serviceGrade(rows,byId,parts);
  // Trunks seen through the end rail at 335.667–338.833 and looking
  // back down at the bank at 341.767–343.667. Keep the existing IDs.
  const trees=[[-12.15,-16.421,6.58,3.42],[-23.9,-9.391,6.68,2.847],[-33.53,-6.23,6.21,3.088]];
  for(let i=0;i<trees.length;i++){
    const id="film-w9-bank-tree-"+i,old=features.find(f=>f.id===id);
    const [x,y,height,crown]=trees[i];
    if(old)parts.set(id,{...old,coords:[coord(x,y)],height,crown,trunkDiameter:.129});
  }
  parts.set(road.id,{...road,paving:"campusAsphalt",coords:path(rows),grade:rows.map(p=>p[2])});
  highWalk(high,parts);
  hallCrossing(features.find(f=>f.id==="rd-wr-x4"),parts,add);
  edgeDrain(rows,features,parts,add);
  const [sidewalk,foot]=frontage(profiles,rows);
  add(sidewalk);
  add(foot);
  westCorner(rows,profiles,byId,parts,add);
  northAsphalt(features,rows,parts,add);
  accessFrames(add,[...more,parts.get("w5-w9-plaza-landing")],preparePaving);
  const bank=preparePaving(parts.get("w5-w9-plaza-return")||{});
  const pole=[-1.726,-23.665],datum=bank?.heightAt(...east(...pole));
  if(Number.isFinite(datum))add({id:"w5-square-bank-light",type:"wall",kind:"bollards",
    name:"南広場 植栽帯の照明柱",coords:path([pole]),w5Root:datum,
    w5Beacon:true,height:2.839,thickness:.129});
  for(let i=1;i<=5;i++){
    parts.set("w5-bench"+i,null);
    parts.set("w5-bench"+i+"-top",null);
  }
  // Sample the actual strip triangles, including across a grade break.
  const apron=[sidewalk,foot,parts.get(road.id),parts.get("w9-g-nroad")||byId.get("w9-g-nroad"),
    parts.get("w9-north-gutter-1")||byId.get("w9-north-gutter-1")].filter(Boolean).map(preparePaving).filter(Boolean);
  function terrain(x,y){
    const p=east(x,y);
    for(const surface of apron){
      const z=surface.heightAt(...p);
      if(z!=null)return z;
    }
    return intersection(rows.slice(8,41),x)[2];
  }
  add(cautionSign(terrain));
  for(const f of [...cageSeats(profiles),...plazaGuard(wall),...streetPlanting()]){
    if(f.w5Pit!=null || f.w5Post!=null){
      const [x,y]=plan(f.coords[0]);
      f.w5Root=terrain(x,y);
      if(f.w5Pit!=null){
        f.w5LeafRows=leafRows(f,profiles,terrain);
        const c=Math.cos(f.w5Pit),s=Math.sin(f.w5Pit);
        f.w5Corners=[[-.74,-.69],[.74,-.69],[.74,.69],[-.74,.69]].map(([u,v])=>
          terrain(x+c*u-s*v,y+s*u+c*v)-f.w5Root+.023);
      }
    }
    if(byId.has(f.id))parts.set(f.id,f);
    else add(f);
  }
  return features.map(f=>parts.has(f.id)?parts.get(f.id):f).filter(Boolean).concat(more);
}
