// Build instanced foliage independently of the much larger building job.
// Only the buffers outlive this worker. The host keeps its own elevation tiles.
import { dem } from "./campusDem.js";
import { buildVeg } from "./campus3dVeg.js";
import { indexWood } from "./campus3dIndex.js";
import { avenueTrees, townTrees } from "./campus3dTown.js";
import { nearbyPlants } from "./campus3dPlantInput.js";
import { toXY } from "./campusCoordinates.js";

function send(result, first, more = false) {
  indexWood(result.solid);
  const buffers = [result.solid.buf, result.shoots.buf];
  if (result.solid.index) buffers.push(result.solid.index.buffer);
  if (result.solid.grass) buffers.push(result.solid.grass.planes.buffer);
  for (const group of result.shoots.groups) {
    if (group.spheres) buffers.push(group.spheres.buffer);
  }
  self.postMessage({ result, first, more }, buffers);
}

self.onmessage = ({ data }) => {
  try {
    const { features, tiles, slopes, selectedId } = data;
    for (const [k, a] of tiles) dem.tiles.set(k, a);
    dem.setBurns(slopes);
    const all = features.concat(avenueTrees());
    const near = nearbyPlants(all, data.focus, toXY, data.walk);
    const ground = ll => dem.groundAt(ll);
    // Use the same ground, masks and seeds for both batches. Transfer the
    // foreground before building the city, without copying or remeshing it.
    if (near) send(buildVeg(all,ground,{selectedId, include:f=>near.has(f)}), true);
    // Editors replace a complete scene atomically. On a cold start the
    // foreground is already visible, so stream distant cells as they finish.
    send(buildVeg(all,ground,{
      selectedId, groves:townTrees(), include:near && (f=>!near.has(f)),
      onChunk:near && (result=>send(result,false,true)),
    }), false);
  } catch (error) {
    self.postMessage({ error: String(error?.message || error) });
  }
};
