// Shared by the worker snapshot and the synchronous foliage builder. A
// paving surface with planting above it participates in both layers.
export function planted(f) {
  if(f.libraryBank)return false;
  if(f.lawnSeat || f.turfJoints || f.streetFixture==="deckWingPlaque" || f.westLawn?.frame ||
      f.laneGuard || f.lanePlanter || f.bankLitter || f.cribCanopy)return true;
  return f.type === "tree" && f.height>0 ||
    f.type === "surface" && (f.kind === "shrubs" || !!f.plazaGarden || !!f.i1RaisedBed) ||
    f.type === "wall" && f.kind === "hedge" && !f.wellBorder && !f.libraryPlanting ||
    f.type === "building" && !!f.boards?.some(b=>b.kind==="green");
}

// Keep a long hedge in one batch even if its first vertex is a block
// away. Walls are open polylines. Beds and planted roofs have an inside.
function distance2([x,y], points, closed) {
  let inside=false, best=(points[0][0]-x)**2+(points[0][1]-y)**2;
  for (let i=closed?0:1, j=closed?points.length-1:0; i<points.length; j=i++) {
    const [ax,ay]=points[j], [bx,by]=points[i], dx=bx-ax, dy=by-ay;
    if (closed && (ay>y)!==(by>y) && x<ax+(y-ay)*dx/dy) inside=!inside;
    const t=Math.min(1,Math.max(0,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy || 1)));
    best=Math.min(best,(x-ax-dx*t)**2+(y-ay-dy*t)**2);
  }
  return inside?0:best;
}

// Priority changes only the order of transfer. Some walks start over
// 80 m from their aerial centre. Include the approach without doubling
// the 50-feature foreground budget or skipping any distant vegetation.
const point=p=>Array.isArray(p) && p.length===2 && p.every(Number.isFinite);
export function nearbyPlants(features, focus, toXY, walk) {
  if (!point(focus)) return null;
  const approach=point(walk);
  const local = [];
  let total = 0;
  for (const f of features) {
    if (!planted(f) || !f.coords?.length) continue;
    total++;
    const points=f.type==="tree"?[toXY(f.coords[0])]:f.coords.map(toXY);
    const closed=points.length>2 && f.type!=="wall";
    const centre=distance2(focus,points,closed);
    const landing=approach ? distance2(walk,points,closed) : Infinity;
    if (centre < 76**2 || landing < 32**2) local.push({ f, d:Math.min(centre,landing) });
  }
  if (!local.length || total < 32 || total === local.length) return null;
  local.sort((a,b)=>a.d-b.d);
  return new Set(local.slice(0,50).map(item=>item.f));
}
