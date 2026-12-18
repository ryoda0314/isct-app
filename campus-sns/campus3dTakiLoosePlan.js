// Loose furniture on the passage between the garden and the workshop.
import { toLngLat, toXY } from "./campusCoordinates.js";
import { plazaAB, plazaXY } from "./campus3dTakiSpace.js";
import { centerOf, place } from "./campus3dTakiLayout.js";

// IMG_1462 127.63 through 133.77. Fit all four crosses independently,
// sharing a diameter and height. The central pair is closer together.
// The observer passes on the event-hall side of this row.
const stands=[[18.55,21.353,48.51],[18.495,19.187,43.63],
  [18.482,17.704,47.72],[18.475,15.986,43.61]];
function highTable([x,y,deg],i){
  const coords=Array.from({length:20},(_,j)=>{
    const t=Math.PI*j/10;
    return toLngLat(plazaXY(x+.437*Math.cos(t),y+.437*Math.sin(t)));
  });
  return {kind:"table",style:"highCross",coords,z0:0,z1:.985,yaw:deg*Math.PI/180,
    position:i+1,name:"立ち机"};
}
function one(items,kind,n,x,y,h){
  const q=items.filter(t=>t.kind===kind && !t.style && t.coords.length===n && !t.z0 &&
    t.z1===h && Math.hypot(...centerOf(t).map((p,i)=>p-(i?y:x)))<.013);
  return q.length===1?q[0]:null;
}
function oldPlatform(items,x,y,w,d){
  const q=one(items,"tatamibox",4,x,y,.36);
  if(!q)return null;
  const [a,b,c]=q.coords.map(t=>plazaAB(toXY(t)));
  if(Math.abs(b[0]-a[0]-w)>.013 || Math.abs(c[1]-b[1]-d)>.013 ||
      Math.abs(b[1]-a[1])>.013 || Math.abs(c[0]-b[0])>.013)return null;
  return q;
}

export function loosePlan(f){
  if(f.id!=="taki-int-b2" || !f.wellStair || f.passageTables)return f;
  const table=one(f.items,"table",16,18,16.275,1);
  if(!table || !table.coords.every(p=>{
    const [a,b]=plazaAB(toXY(p));
    return Math.abs(Math.hypot(a-18,b-16.275)-.402)<.017;
  }))return f;
  const items=f.items.flatMap(q=>q===table?stands.map(highTable):[q]);
  // 1063 at 10.80 gives the grain, the offset bevels and the kickboard.
  // 1462 at 00.53, 52.27–54.73 fixes all four pairs of outside corners.
  const a=oldPlatform(items,23.6,18,1.80,1.50);
  const b=oldPlatform(items,23.35,19.80,1.90,1.60);
  if(a && b){
    for(const [item,x,y,yaw] of [[a,23.308,16.95,-.01],[b,23.516,19.37,.002]]){
      items[items.indexOf(item)]={...place("tatamibox","hallMat",x,y,1.746,1.808,.285,yaw),
        name:"畳の小上がり"};
    }
  }
  return {...f,items,passageTables:true};
}

// Front of the north cart at 119.23–120.80, south at 1.50,
// 126.4–126.87, rear at 85.43 and 92.23. The wheelbase is narrower
// than the television above. Preserve that step in pedestrian collision.
export function eventDisplays(f){
  if(!f.hallSeats || f.displayCarts)return f;
  const items=f.items.slice();
  for(const [pole,b,tag] of [[22.5,22.45,false],[31.7,31.719,true]]){
    const post=one(f.items,"white",4,13.8,pole,3.425);
    if(!post || post.coords.some(p=>{
      const [x,y]=plazaAB(toXY(p));
      return Math.abs(Math.abs(x-13.8)-.25)>.012 || Math.abs(Math.abs(y-pole)-.25)>.012;
    }))continue;
    if(!tag && !post.style && !post.color)items[items.indexOf(post)]={...post,style:"flowerPier"};
    const lo=tag?1.093:1.074,top=tag?1.93:1.892;
    const width=tag?1.493:1.461;
    items.push(
      {...place("dark","eventStand",14.452,b,1.014,.78,lo,Math.PI/2),tag},
      {...place("dark","eventTV",14.434,b,width,.057,top,Math.PI/2,lo),tag,width}
    );
  }
  return {...f,items,displayCarts:true};
}

// 1462 64.17 and 133.90 are wide shots with the workshop corner
// visible. The close-ups at 65–70 s use a longer focal length. Jointly
// solve the two sets using the feet, front rail, lid and screen corners.
// 1063 27.73 shows the single stool pulled out and the fallboard up.
export function pianoPlan(f){
  if(f.id!=="taki-int-b2" || !f.wellStair || f.upright)return f;
  const original=[
    ["piano",13.25,14.2,1.25,0,1.5,.60],["table",13.25,14.92,.5,0,.76,.35],
    ["dark",14.55,14.12,.12,0,.9,.45],["dark",14.55,14.12,1.2,.12,.2,.15],
    ["screen",14.55,14.12,2.5,1,.84,.06]
  ];
  const old=original.map(([kind,a,b,h,z0,w,d])=>{
    const matches=f.items.filter(q=>{
      if(q.kind!==kind || q.style || q.coords.length!==4 || q.z1!==h || q.z0!==z0)return false;
      const [x,y]=centerOf(q);
      if(Math.hypot(x-a,y-b)>.016)return false;
      return q.coords.every(p=>{
        const [u,v]=plazaAB(toXY(p));
        return Math.abs(Math.abs(u-x)-w*.5)<.015 && Math.abs(Math.abs(v-y)-d*.5)<.015;
      });
    });
    return matches.length===1?matches[0]:null;
  });
  if(old.some(q=>!q))return f;
  const wall=f.walls.find(q=>{
    if(q.kind!=="wall" || q.coords.length!==2 || q.hardware || q.doors?.length!==3)return false;
    return q.doors.every(([a,b,s],i)=>s==null && a===[2.5,7.4,10.5][i] && b===[3.5,8.7,11.5][i]) &&
      q.coords.every((p,i)=>{
        const [x,y]=plazaAB(toXY(p));
        return Math.hypot(x-14*i,y-13.70)<.025;
      });
  });
  if(!wall)return f;
  // There is solid plaster behind the piano. The frontal view at
  // 0723 476.62 shows a pair of unequal leaves and an air return.
  const walls=f.walls.map(q=>q===wall?{...q,hardware:"plazaService",split:.627,
    doors:[[7.39,8.68,"right"]]}:q);
  const keep=f.items.filter(q=>!old.includes(q));
  keep.push(
    place("piano","hallPiano",11.193,14.10,1.535,.562,1.192,Math.PI),
    {...place("stool","pianoBench",11.205,14.419,.594,.352,.482,Math.PI),
      name:"ピアノ椅子",pullOut:.283},
    place("dark","pianoDisplay",12.739,14.14,.72,.704,1.849,Math.PI),
    place("box","pianoWall",11.37,13.781,5.193,.035,1.671,Math.PI),
    place("box","hallVent",5.17,13.791,1.114,.035,2.809,Math.PI),
    place("box","wellExit",8.032,13.819,.228,.071,2.598,Math.PI,2.414)
  );
  return {...f,walls,items:keep,upright:true};
}
