// West 9. Local metric axes from west-building-9/measurements m-001.
// The original slabs, openings, glazing and projector booth stay in
// place. Seats, raked floor and sightlines share one set of polar axes.
import { toLngLat,toXY } from "./campusCoordinates.js";

export const nineOrigin=[-75,100],nineAngle=-7.7*Math.PI/180;
const c=Math.cos(nineAngle),s=Math.sin(nineAngle);
export const nineXY=(u,v)=>[nineOrigin[0]+u*c-v*s,nineOrigin[1]+u*s+v*c];
const point=(u,v)=>toLngLat(nineXY(u,v));
function near(ll,u,v){
  if(!ll)return false;
  const [x,y]=toXY(ll),[a,b]=nineXY(u,v);
  return Math.hypot(x-a,y-b)<.055;
}

// hall1-05.jpg, A through J. Each row records the number and angle
// of the centre of each continuous bank. The entrance takes the place
// of block A on the drawing's left. The last two columns mirror the
// radial aisles, not the wider centre gap of the old approximation.
const layout=[
  [0,6,5, 0,13.93,39.61],
  [6,6,6, 37.8,12.63,38.29],
  [7,6,7, 36.73,11.48,37.15],
  [8,7,8, 35.83,11.66,36.32],
  [9,7,9, 35.24,10.73,35.35],
  [9,8,9, 33.55,10.99,33.67],
  [8,8,8, 31.32,10.31,31.34],
  [7,9,7, 29.17,10.35,29.16],
  [6,9,6, 27.26,9.69,27.26],
  [5,10,5, 25.7,9.93,25.73]
];
export const hallCentre=[35.65,35.711];
const [cx,cy]=hallCentre,focus=24.476,first=8.914,going=1.008;
const along=(r,a)=>[cx+r*Math.sin(a),focus+r*Math.cos(a)];
const row=j=>first+j*going;
const rise=j=>j*.2;

function fixedSeats(){
  const seats=[];
  layout.forEach(([left,n,right,beta,delta,alpha],j)=>{
    const r=row(j),z0=rise(j),da=.494/r;
    const w=(r-.258)*Math.sin(da/2)-.003;
    let number=1;
    for(const [count,angle] of [[right,alpha],[n,delta],[n,-delta],[left,-beta]]){
      for(let k=0;k<count;k++){
        const a=angle*Math.PI/180+(.5*(count-1)-k)*da;
        const [x,y]=along(r,a),u=Math.cos(a),v=Math.sin(a);
        const p=(l,b)=>point(x-u*l+v*b,y+v*l+u*b);
        seats.push({kind:"lounge",z0,z1:z0+.982,color:"#af4453",color2:"#ac6840",
          coords:[p(-w,.257),p(w,.257),p(w,-.257),p(-w,-.257)],
          hallNine:String.fromCharCode(65+j)+number++,aisleEnd:k===count-1});
      }
    }
  });
  return seats;
}

// Intersect the concentric steps with the eccentric circular wall.
// Each inner arc coincides exactly with the lower row's outer arc.
// Keep a clear front aisle for the two exits flanking the stage.
const radius=11.208,offset=cy-focus,apron=29.865-focus;
const wall=a=>offset*Math.cos(a)+Math.sqrt(Math.max(0,radius*radius-(offset*Math.sin(a))**2));
function terraces(){
  const platforms=[];
  for(let i=1;i<layout.length;i++){
    const low=row(i)-going/2,high=i===layout.length-1?Infinity:row(i)+going/2;
    const inner=a=>Math.max(low,apron/Math.cos(a));
    // The west leaf opens onto the unstepped return of the foyer.
    // End the rake 1.2 m short of the wall there. Keep a tangent
    // from that opening back to the main pair, west of row B.
    const jamb=a=>(9.28-.45*(31.6-focus))/Math.max(.001,-Math.sin(a)-.45*Math.cos(a));
    const outer=a=>Math.min(high,wall(a),jamb(a));
    function limit(side){
      let x=0,y=1.32;
      for(let k=0;k<24;k++){
        const a=side*(x+y)*.5;
        if(inner(a)<outer(a))x=Math.abs(a);else y=Math.abs(a);
      }
      return side*x;
    }
    const left=limit(-1),right=limit(1),points=[left,right];
    const inside=a=>a>left+.0001 && a<right-.0001;
    for(let k=-30;k<=30;k++)if(inside(k*.043))points.push(k*.043);
    // Include both break points where a boundary meets the wall
    // or the return to the side doors, even between angular samples.
    for(const r of [low,high]){
      if(!Number.isFinite(r))continue;
      for(const a of [Math.acos(apron/r),Math.acos((r*r+offset*offset-radius*radius)/(2*r*offset))]){
        if(inside(a))points.push(a);
        if(inside(-a))points.push(-a);
      }
      const a=-Math.atan(.45)-Math.asin(jamb(-Math.PI/2)/(r*Math.hypot(1,.45)));
      if(inside(a))points.push(a);
    }
    points.sort((a,b)=>a-b);
    const ring=points.filter((a,j)=>!j || a-points[j-1]>.00006);
    for(let k=0;k<ring.length-1;k+=9){
      const angles=ring.slice(k,k+10);
      const front=angles.map(a=>point(...along(inner(a),a)));
      const back=angles.filter(a=>outer(a)-inner(a)>.0002).reverse().map(a=>point(...along(outer(a),a)));
      if(front.length+back.length<3)continue;
      platforms.push({kind:"platform",coords:[...front,...back],z0:0,z1:rise(i),
        color:"#a49a8d",nineStep:i,frontEdges:front.length-1});
    }
  }
  return platforms;
}

function auditorium(f){
  if(!near(f.walls?.[10]?.coords?.[0],43.12,27.3) || !near(f.items?.[166]?.coords?.[0],30.604,27.4) ||
     f.items.filter(t=>t.kind==="lounge").length!==280 || f.items[504]?.kind!=="platform")return f;
  const items=f.items.filter((t,i)=>!(i>168 && i<503 && (t.kind==="lounge" || t.kind==="platform")));
  // Preserve the control room floor but stop it just under the
  // top walk to avoid rendering two coincident carpets.
  const booth=items.indexOf(f.items[504]);
  items[booth]={...items[booth],z1:1.795};
  const stage=items.indexOf(f.items[166]);
  items[stage]={...items[stage],nineStage:true};
  const front=items.indexOf(f.items[167]);
  items[front]={...items[front],nineScreen:true};
  items.push(...terraces(),...fixedSeats());
  return {...f,items,nineHall:true};
}


// hall2-05.png, whose left side is the east end. Fit the 844 px
// long edge to s=.13..19.50 and the 457 px short edge to 10.37 m.
// Keep the loose conference furniture separate from the raked rows.
function fitting(kind,x,u,y,v,z0,z1,role,extra){
  return {kind,coords:[point(x,y),point(u,y),point(u,v),point(x,v)],z0,z1,nineFit:role,...extra};
}
function seminar(items){
  const desk=(x,y,front)=>{
    const dx=front?1:-1,s=x+dx*.641;
    const t=fitting("table",x-.316,x+.316,y-.794,y+.794,0,.734,"desk",{front});
    // The leading edge of each item is the rear, for sitPose as
    // well as for the steel frame under the modesty panel.
    if(!front)t.coords.reverse();
    items.push(t);
    for(const a of [y-.396,y+.396]){
      const seat=fitting("chair",s+dx*.223,s-dx*.223,a-.229,a+.229,0,.845,"seminar",{front});
      seat.coords=[seat.coords[0],seat.coords[3],seat.coords[2],seat.coords[1]];
      items.push(seat);
    }
  };
  for(let i=0;i<10;i++)for(const t of [-3.121,-.473,2.175])desk(15.534-1.361*i,t,false);
  for(const t of [-1.266,.32])desk(17.72,t,true);
  items.push(fitting("rack",16.09,19.263,-5.44,-4.676,0,1.112,"console"));
}

function foyer(f){
  if(!near(f.walls?.[24]?.coords?.[0],19.5,-5.773) ||
     !near(f.items?.[35]?.coords?.[0],.25,-3.5) || f.items[148]?.kind!=="red" ||
     f.items[151]?.kind!=="bench" || f.items[132]?.kind!=="table")return f;
  const walls=f.walls.slice(),rooms=f.rooms.slice();
  // hall1-01.jpg. Leaves swing into the foyer. Both leaves are
  // also present in the door layer that checks swept collisions.
  walls[10]={...walls[10],doorFinish:"timber",doors:walls[10].doors.map(d=>[...d,"right"])};
  // hall3-04.jpg resolves a continuous 13-bay wall to the door.
  // The storeroom also has doors in both short walls (38 and 39).
  walls[11]={...walls[11],doors:walls[11].doors.slice(0,1)};
  walls[24]={...walls[24],doors:[[7.97,9.77,"left"]]};
  walls[26]={...walls[26],doors:[[5.412,7.251,"left"]],wins:[[8.972,10.994,.92,2.64],[11.47,18.768,.92,2.64]]};
  // The counter faces north. The service opening has no glazing.
  walls[30]={...walls[30],wins:[[3.079,7.256,.946,2.616]],openCounter:true};
  // The former stone stripes ran under the banners. The straight
  // pair in hall3-03/04 is in front of the media wall, further east.
  for(const [j,y] of [[13,16.173],[14,18.583]]){
    rooms[j]={...rooms[j],coords:[point(23.947,y),point(46.814,y),point(46.814,y+.629),point(23.947,y+.629)]};
  }
  const items=f.items.filter((t,i)=>i!==23 && i!==24 && (i<35 || i>132) &&
    (i<134 || i>140) && (i<148 || i>157));
  seminar(items);
  // The standing end of the red partition is on the chamfer side,
  // with the atrium to its left, not across the middle of the hall.
  items.push(
    fitting("red",11.966,12.162,15.639,22.014,0,3.229,"display"),
    fitting("box",12.446,13.348,15.708,21.515,0,.866,"cord"),
    fitting("screen",12.921,13.764,20.362,22.638,0,2.198,"trolley"),
    fitting("white",23.182,24.05,22.667,23.576,0,3.235,"pillar"),
    fitting("counter",25.23,29.408,13.286,14.149,0,.946,"cloak"),
    fitting("rack",25.36,29.174,11.482,11.948,0,1.892,"cloakRack"),
    fitting("screen",38.671,41.35,23.155,23.46,.411,3.148,"video")
  );
  // Five steel frames, three individually dished maple slats each.
  for(let i=0;i<5;i++){
    const start=29.06+i*1.898;
    items.push(fitting("bench",start,start+1.866,22.897,23.418,0,.426,"maple",{start}));
  }
  return {...f,rooms,walls,items,nineFoyer:true};
}

export function westNineRooms(features){
  return features.map(f=>{
    if(f.id==="w9-2f" && !f.nineHall)return foyer(auditorium(f));
    if(f.id==="w9-hall-strip" && near(f.coords[2],47.10,29.30) && near(f.coords[3],19.85,29.30))
      return {...f,jointGap:{edge:2,from:2.096,to:20.785}};
    return f;
  });
}
