// MapLibre GL 5.24.0 (vendored). At eye height 31–40 terrain tiles are
// common. With only 30 slots a fixed view can evict *every* cached tile
// on every frame. Keep MapLibre's colour textures, LRU and invalidation.
// The scratch DEPTH_STENCIL is cleared before each tile and never sampled
// by the terrain pass. All FBOs of one pool can share that renderbuffer.
// At 1024²: at most 54 RGBA8 + 1 D24S8 (220 MiB), previously 30 pairs
// (240 MiB). The 512² mobile pool has the same ratio. Allocation stays lazy.
export function tuneTerrainPool(terrain, rtt, lite) {
  const old = rtt?.pool, ctx = old?._context, tm = terrain?.tileManager;
  if (!old || !ctx || !tm?.tileSize || typeof tm.freeRtt !== "function") return;
  const size = lite ? tm.tileSize : tm.tileSize * terrain.qualityFactor;
  const share = old._size === 30 && Array.isArray(old._objects) &&
    typeof old._createObject === "function" && typeof ctx.createRenderbuffer === "function" &&
    ctx.gl?.DEPTH_STENCIL != null && size > 0;
  if (!share && !(lite && terrain.qualityFactor !== 1)) return;
  // Only this pool sees the override. Leave the map context (picking,
  // depth reads, shadows and other framebuffers) and its prototype alone.
  const local = share ? Object.create(ctx) : ctx;
  if (share) {
    let scratch;
    local.createRenderbuffer = (format, w, h) => {
      if (format !== ctx.gl.DEPTH_STENCIL || w !== size || h !== size) {
        return ctx.createRenderbuffer(format, w, h);
      }
      return scratch ||= ctx.createRenderbuffer(format, w, h);
    };
  }
  const pool = new old.constructor(local, share ? 54 : 30, size);
  // Invalidate all tile references before retiring their textures. WebGL
  // allows sharing an attachment and ignores repeated deleteRenderbuffer.
  tm.freeRtt();
  old.destruct();
  if (lite) terrain.qualityFactor = 1;
  rtt.pool = pool;
}
