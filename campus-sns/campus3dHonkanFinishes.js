// The four main floors have around eighty inlaid finishes each. A
// sequential difference of the entire remainder on every pass kept
// clipping the jagged outlines of all previous rooms again and again.
// Partition the visible part of each room by the higher-priority rooms
// that can overlap it, then cut the background just once.
import {toXY} from "./campusCoordinates.js";

function extent(ring){
  let l=Infinity,b=Infinity,r=-Infinity,t=-Infinity;
  for(const [x,y] of ring){
    l=Math.min(l,x);b=Math.min(b,y);r=Math.max(r,x);t=Math.max(t,y);
  }
  return [l,b,r,t];
}

const overlaps=(a,b)=>a[0]<b[2] && a[1]<b[3] && a[2]>b[0] && a[3]>b[1];

function surface(polygons){
  let value=0;
  for(const poly of polygons)for(const [i,ring] of poly.entries()){
    let area=0;
    for(let j=0,k=ring.length-1;j<ring.length;k=j++)
      area+=ring[k][0]*ring[j][1]-ring[k][1]*ring[j][0];
    value+=(i?-1:1)*Math.abs(area)*.5;
  }
  return value;
}

// Use the original sequential overlay for simple floors, walkable
// coverings above openings, or an unsuccessful polygon operation.
export function honkanFinishes(f,solid,clip){
  if(f.host!=="hon-block-24" || !solid.length || !(f.rooms?.length>=32) ||
     f.rooms.some(r=>r.over))return null;
  const stack=[],prior=[],regions=[];
  // Cut the winding B1 corridor first. Several room returns end on
  // that same line. A single union can drop the vertices at the T even
  // though its area is unchanged. Retain the shared ring for all rooms.
  const surfaceBefore=surface(solid);
  for(const shape of f.honkanGallery?.areas||[]){
    if(f.honkanGallery.level!==-1){
      stack.push({shape,finish:"honkanGallery",grid:f.grid});
      continue;
    }
    const area=clip("intersection",solid,shape);
    if(!area)return null;
    if(!area.length)continue;
    solid=clip("difference",solid,shape);
    if(!solid)return null;
    regions.push({area,finish:"honkanGallery",grid:f.grid});
  }
  for(let i=f.rooms.length-1;i>=0;i--){
    const room=f.rooms[i];
    if(!room.finish || (room.finish===f.finish && !room.grid))continue;
    stack.push({shape:[room.coords.map(toXY)],finish:room.finish,grid:room.grid||f.grid});
  }
  for(const {shape,finish,grid} of stack){
    const outer=shape[0];
    if(!outer?.length || !Number.isFinite(outer[0]?.[0]))return null;
    const box=extent(outer);
    const area=clip("intersection",solid,shape);
    if(!area)return null;
    if(!area.length)continue;
    const cover=prior.filter(p=>overlaps(p.box,box)).map(p=>p.shape);
    const visible=cover.length?clip("difference",area,...cover):area;
    if(!visible)return null;
    if(!visible.length)continue;
    regions.push({area:visible,finish,grid});
    prior.push({shape,box});
  }
  if(!prior.length)return null;
  const base=clip("difference",solid,...prior.map(p=>p.shape));
  if(!base)return null;
  if(base.length)regions.push({area:base,finish:f.finish,grid:f.grid});
  // A clipped hole or a duplicate patch must not silently remove floor.
  const total=regions.reduce((sum,r)=>sum+surface(r.area),0);
  return Math.abs(total-surfaceBefore)<1e-6 ? regions : null;
}
