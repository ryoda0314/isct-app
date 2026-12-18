// Returning from a path narrows the map to the previous footprint. An
// oblique camera ray can strike an intervening roof many metres above it.
// Keep only numeric coordinates during that map view, never a world/mesh.
export function rememberFooting(w, map) {
  if (!w.onGround || w.fly || w.seat || w.veh?.ride || w.underTerrain) return null;
  return {
    x:w.x, y:w.y, z:w.z,
    yaw:map.getBearing(), pitch:map.getPitch(), zoom:map.getZoom(),
  };
}

export function sameFooting(last, world, map, x, y) {
  if (!last || Math.hypot(last.x-x,last.y-y)>.12 ||
      Math.abs(map.getPitch()-last.pitch)>.2 || Math.abs(map.getZoom()-last.zoom)>.02 ||
      Math.cos((map.getBearing()-last.yaw)*Math.PI/180)<.99999) return null;
  const floor=world.floorBelow(last.x,last.y,last.z+.06);
  if (!Number.isFinite(floor?.z) || Math.abs(floor.z-last.z)>.06 ||
      world.blocked(last.x,last.y,floor.z)) return null;
  return [last.x,last.y,floor.z];
}
