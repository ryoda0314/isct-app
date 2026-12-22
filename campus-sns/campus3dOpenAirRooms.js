// Limit only the extra furniture and room meshes requested by an outdoor
// tour. Walls, door openings, collision, routing and seat picking still
// use the complete set of floors. An empty Set is a valid exterior view.
import { TOURS, WALK_VIEWS, overviewForStop, ringDistance } from "./campus3dScenery.js";

const outdoor = new Map(TOURS.filter(t => ["campus","sakura","gate","pond","green","west"].includes(t.id))
  .map(t => [t.id,t]));
// The station crossings are walking stops. A link opens the station's
// overview first, but loading then follows the stop's own starting point.
for(const stop of WALK_VIEWS){
  if(!stop?.openAir || stop.floor)continue;
  const parent=overviewForStop(stop);
  if(parent?.air)outdoor.set(stop.id,{...parent,...stop});
}
const distance = (p,q) => Math.hypot(p[0]-q[0],p[1]-q[1]);

export const isOpenAirTour = id => outdoor.has(id);

export function openAirInteriors(rings, point, walker, preview, current) {
  const tour = outdoor.get(walker ? walker.scenicStop : preview?.id);
  if (!tour || !Number.isFinite(point?.[0]) || !Number.isFinite(point?.[1])) return null;
  const { walk, air, portrait } = tour;
  if (walker) {
    // Return to the normal building loader on entry or a departure from
    // the walk. In particular never limit a floor request or a flight.
    if (walker.interiorStop || walker.host || walker.fly || walker.noclip ||
        walker.veh?.ride || walker.auto || distance(point,walk)>90) return null;
  } else if (preview.floor || ![air,portrait].some(at => at && distance(point,at)<3)) {
    return null;
  }
  const next = new Set();
  // Look at both ends of the transition, especially the station at
  // the gate. Keep already loaded rooms through a reversal on the path.
  for (const [id, floors] of rings) {
    const radius = current?.has(id) ? 75 : 19;
    if (floors.some(r => ringDistance(r,point)<radius ||
        (!walker && ringDistance(r,walk)<radius))) next.add(id);
  }
  return next;
}
