// Source-specific modifications to the teaching rooms of the west
// blocks. Aligned to the room polygons, so a later move in the editor
// moves the furniture, lights and teaching wall together.
import { toXY,toLngLat } from "./campusCoordinates.js";
import { lectureTheatre } from "./campus3dWestTheatre.js";

const ids=/^(?:w2-4f-floor|w3-[2357]f|w8e-[13]f|wl1-[234]f-room|wl2-[1-4]f)$/;
// [number of chairs on the plan, ceiling projectors]. The equipment
// table in each of the 20 plans is independent of the seat drawing.
const equipment={
  "W2-401":[255,2],"W2-402":[108,2],
  "W3-201":[102,1],"W3-205":[35,0],"W3-207":[101,1],"W3-301":[102,1],
  "W3-305":[35,0],"W3-501":[102,1],"W3-707":[72,1],
  "W8E-101":[160,2],"W8E-306":[39,1],"W8E-307":[78,2],"W8E-308":[61,1],
  "WL1-201":[269,1],"WL1-301":[245,3],"WL1-401":[269,1],
  "WL2-101":[108,1],"WL2-201":[143,1],"WL2-301":[143,1],"WL2-401":[143,1]
};
function direction(name){
  if(name==="W3-207" || name.startsWith("WL1"))return 7.8;
  if(name==="W2-401" || name.startsWith("W3"))return -172.2;
  return name==="W8E-101"?97.78:-82.20;
}
function roomInfo(f,r,name){
  const bearing=direction(name),a=bearing*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  const local=([x,y])=>[c*x-s*y,s*x+c*y];
  const points=r.coords.map(q=>local(toXY(q))),xx=points.map(p=>p[0]),yy=points.map(p=>p[1]);
  const x0=Math.min(...xx),x1=Math.max(...xx),y0=Math.min(...yy),y1=Math.max(...yy);
  const x=(x0+x1)*.5,y=y1;
  const [chairs,projectors]=equipment[name];
  return {name,chairs,projectors,bearing,origin:[c*x+s*y,c*y-s*x],
    width:x1-x0,depth:y1-y0,height:f.ceiling?.z || f.height,
    moving:/^(W2-402|W3-[23]05|W3-707|W8E-30[678])$/.test(name),
    stepped:name.startsWith("WL1"),timber:name.startsWith("W8E-3")};
}
function survey(room){
  const [ox,oy]=room.origin,a=room.bearing*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  const at=(x,d)=>toLngLat([ox+c*x-s*d,oy-s*x-c*d]);
  const local=([x,y])=>[(x-ox)*c-(y-oy)*s,-(x-ox)*s-(y-oy)*c];
  const rect=(x,d,w,h)=>[at(x-w/2,d+h/2),at(x+w/2,d+h/2),at(x+w/2,d-h/2),at(x-w/2,d-h/2)];
  const inside=xy=>{
    const [x,d]=local(xy);
    return Math.abs(x)<room.width/2+.018 && d>-.048 && d<room.depth+.008;
  };
  return {at,local,rect,inside,room};
}
function centre(it){
  const pts=it.coords.map(toXY),n=pts.length;
  return pts.reduce(([x,y],[a,b])=>[x+a/n,y+b/n],[0,0]);
}

// The aisle beside the west doors has short desks. The survey used
// eleven four-seaters instead of the 14 staggered ends on w2-401.pdf.
function w2Side(f,grid){
  const {inside,rect,local}=grid;
  const row=it=>{
    if(!["table","chair"].includes(it.kind))return false;
    const c=centre(it),[x,y]=local(c);
    return inside(c)&&x<-3.8&&y>2.8;
  };
  const edge=f.items.filter(row);
  if(edge.filter(q=>q.kind==="chair").length!==44 ||
    edge.filter(q=>q.kind==="table").length!==11)return f;
  const desk=edge.find(i=>i.kind==="table"),chair=edge.find(i=>i.kind==="chair");
  const items=f.items.filter(it=>!row(it));
  [4,4,4,3,2,2,2,2,2,4,4,4,4,4].forEach((count,j)=>{
    const d=3.18+.85*j+(j>=7?1:0),w=.601*count;
    items.push({...desk,coords:rect(-3.85-w/2,d,w,.44)});
    for(let k=0;k<count;k++)items.push({...chair,coords:rect(-4.15-.601*k,d+.509,.444,.439)});
  });
  return {...f,items};
}

// w3-207.pdf: one eleven-plus-two block, one full bank and
// a ten-row bank beside the two entrances (35 + 36 + 30).
function w3End(f,grid){
  const {inside,rect,local}=grid;
  const group=f.items.filter(it=>it.kind==="chair" && inside(centre(it)));
  if(group.length!==108||!f.walls?.[7]?.doors?.some(d=>d[0]===6.86))return f;
  const walls=f.walls.map((w,i)=>i!==7?w:{...w,doors:w.doors.map(d=>d[0]===6.86?[10.85,11.85]:d)});
  const items=[];
  for(const it of f.items){
    if(it.kind==="chair"||it.kind==="table"){
      const p=centre(it),[x,d]=local(p);
      if(inside(p)){
        if(x<-2 && d>10.83)continue;
        if(x>1.1 && d>11.79){
          if(it.kind==="table"){
            items.push({...it,coords:rect(1.662,d,1.204,.45)});
            continue;
          }
          if(x>2.25)continue;
        }
      }
    }
    items.push(it);
  }
  return {...f,walls,items};
}

// The north classroom has the glazing on the left when facing the
// board. Both the front and rear doors open on the corridor side.
// Rotate the old arrangement as a whole, including the ordered chair
// rings which define facing in collectSeats. Keep the two wall linings
// and their openings in register.
function turn306(f,g){
  const fixed=f.walls?.[7],lining=f.walls?.[31];
  if(fixed?.doors?.[0]?.[0]!==.6 || lining?.doors?.[0]?.[0]!==.52)return f;
  const {room,inside}=g;
  const [x,y]=toXY(g.at(0,room.depth/2));
  const rotate=ll=>{
    const [a,b]=toXY(ll);
    return toLngLat([2*x-a,2*y-b]);
  };
  const items=f.items.map(it=>{
    if(!it.coords?.length||!inside(centre(it)))return it;
    // Keep the 0.7 m aisle and the short last row at the corridor.
    const bank=(it.kind==="chair" || it.kind==="table") && g.local(centre(it))[1]>1.95;
    if(it.kind==="table" && !bank)return {...it,coords:g.rect(0,room.depth-1.15,1.201,.541)};
    const coords=bank?it.coords.map(ll=>{
      const [u,d]=g.local(toXY(ll));
      return rotate(g.at(u+.591,d));
    }):it.coords.map(rotate);
    return {...it,coords};
  });
  const walls=f.walls.map((w,i)=>{
    if(i===7)return {...w,doors:[w.doors[0],[5.84,6.84],...w.doors.slice(1)]};
    if(i===31)return {...w,doors:[w.doors[0],[5.76,6.76]]};
    return w;
  });
  const origin=toXY(g.at(0,room.depth));
  Object.assign(g,survey({...room,bearing:room.bearing+180,origin}));
  return {...f,items,walls};
}

// Keep the leading edge of the seat clear of its desk. Only the
// trailing edge was overhanging the next 100 mm riser in the survey.
function insetBack(it){
  const coords=it.coords.map((ll,i,r)=>{
    if(i>1)return ll;
    const [x,y]=toXY(ll),[a,b]=toXY(r[3-i]),k=.036/Math.hypot(a-x,b-y);
    return toLngLat([x+k*(a-x),y+k*(b-y)]);
  });
  return {...it,coords};
}

function display(f,g){
  const items=[...f.items,{kind:"dark",coords:g.rect(-1.85,.84,1.91,.59),
    z0:0,z1:2.09,westDisplay:true}];
  return {...f,items};
}

// Vertical clearances below the clipped 301 seating tiers. Apply the
// same profile to the acoustic boards and to their recessed lights.
function belowTheatre(it){
  const panel=it.kind==="white" && it.color==="#f3f2ee";
  if(!panel && it.kind!=="light")return it;
  const lower=h=>h<3?0:h>4.44 && h<4.8?.4:.2;
  const z0=it.z0-lower(it.z0);
  const z1=Math.max(z0+.04,it.z1-lower(it.z1));
  return {...it,z0,z1};
}

// On w8e-101.pdf: 3006 mm five-person benches with 600 mm between
// banks, 850 mm pitch, front desks at 2500 mm. The survey displaced
// all four banks 0.96 m to the right of the board and middle passage.
function centreBanks(f,g){
  const room=f.items.filter(t=>t.kind==="chair"&&g.inside(centre(t)));
  if(room.length!==160 || !room.every(t=>t.color==="#c99a62"))return f;
  const items=f.items.map(it=>{
    if(!["chair","table","dark"].includes(it.kind))return it;
    const p=centre(it),[x,d]=g.local(p);
    if(!g.inside(p))return it;
    if(d<2){
      if(it.kind==="table")return {...it,coords:g.rect(0,1.454,.622,.544),z1:1.044};
      if(it.kind==="dark")return {...it,coords:g.rect(-4.68,1.412,.791,.603),z1:1.105};
      return it;
    }
    const seat=it.kind==="chair",bank=Math.round((x+4.46)/3.61);
    const index=seat?Math.round((x+4.46-bank*3.61)/.601):0;
    const back=seat?.441:0,row=Math.round((d-2.7-back)/.85);
    const tx=(bank-1.5)*3.606+index*.6,td=2.7+row*.85+back;
    return {...it,coords:g.rect(tx,td,seat?.44:3.006,seat?.428:.4)};
  });
  // The four projecting side columns are dimensioned on the same
  // plan. Their outer backs disappear in the existing perimeter wall.
  for(const side of [-1,1])for(const d of [3.11,11.679]){
    items.push({kind:"white",z0:0,z1:3.6,color:"#dedad1",coords:g.rect(side*7.927,d,1.006,.864)});
  }
  return {...f,items};
}

function classrooms(f){
  if(!ids.test(f.id)||!f.rooms || !f.items ||f.westClasses)return f;
  const grids=[];
  for(const r of f.rooms){
    const name=r.name?.split(" ")[0];
    if(!equipment[name] || !r.coords?.length)continue;
    const grid=survey(roomInfo(f,r,name));
    grids.push(grid);
    if(name==="WL1-301")f=lectureTheatre(f,grid.at);
    if(name==="W2-401")f=w2Side(f,grid);
    if(name==="W3-207")f=w3End(f,grid);
    if(name==="W8E-306")f=turn306(f,grid);
    if(name==="W8E-101")f=centreBanks(f,grid);
    if(name==="W3-205" || name==="W3-305")f=display(f,grid);
  }
  if(!grids.length)return f;
  const items=f.items.map(it=>{
    if(!it.coords?.length || !["chair","lounge","table","white","dark","light","cassette","screen"].includes(it.kind))return it;
    const c=centre(it),g=grids.find(g=>g.inside(c));
    if(!g)return it;
    if(g.room.name==="WL1-201" && f.height===3)it=belowTheatre(it);
    if(g.room.stepped && it.kind==="chair" && it.coords.length===4)it=insetBack(it);
    return {...it,westRoom:g.room.name};
  });
  return {...f,items,westClasses:grids.map(g=>g.room)};
}
export const westTeachingRooms=features=>features.map(classrooms);
