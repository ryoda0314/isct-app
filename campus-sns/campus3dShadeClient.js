import { shadeRaster } from "./campus3dShadeRaster.js";
import { emptyPavingTile, tileImage, tileSnapshot } from "./campus3dPavingTiles.js";

// Limit the worker mailbox to four tiles, so a turn or teleport can
// cancel obsolete requests before the worker starts rasterising them.
// The local path uses the same projection if OffscreenCanvas or a worker
// is unavailable. It yields between batches rather than blocking a walk.
export function shadeTiles(ready) {
  let scene, frame, worker, local, timer, closed=false, serial=0;
  const pixels=typeof ImageBitmap!=="undefined" && typeof ImageData!=="undefined";
  const waiting=new Set(), active=new Map();
  const aborted=()=>new DOMException("Shade tile cancelled","AbortError");
  function page(version,atlas) {
    if(!closed && version===frame?.version)ready(atlas);
  }
  function settle(job, image) {
    if(job.signal?.aborted || closed)job.reject(aborted());
    else if(pixels)job.resolve(tileImage(image || new ImageData(1,1)));
    else (image ? tileSnapshot(image) : emptyPavingTile()).then(job.resolve,job.reject);
  }
  function drain() {
    const end=performance.now()+5;
    for(const job of waiting) {
      waiting.delete(job);
      if(job.signal?.aborted)job.reject(aborted());
      else {
        try { settle(job,local.tile(job.url,pixels)); }
        catch(error) { job.reject(error); }
      }
      if(performance.now()>=end)break;
    }
    timer=waiting.size ? setTimeout(drain,0) : null;
  }
  function pump() {
    if(closed || !waiting.size)return;
    if(!worker) {
      if(timer==null)timer=setTimeout(drain,0);
      return;
    }
    for(const job of waiting) {
      if(active.size>=4)break;
      waiting.delete(job);
      if(job.signal?.aborted){ job.reject(aborted()); continue; }
      job.frame=frame;
      active.set(job.id,job);
      worker.postMessage({id:job.id,url:job.url});
    }
  }
  function fallback() {
    if(local || closed)return;
    worker?.terminate();
    worker=null;
    local=shadeRaster(page);
    if(frame)local.setFrame(frame,scene);
    for(const job of active.values())waiting.add(job);
    active.clear();
    pump();
  }
  function message({data}) {
    if(!worker || closed)return;
    if(data.error){fallback();return;}
    if("atlas" in data){page(data.version,data.atlas);return;}
    const job=active.get(data.id);
    if(job) {
      active.delete(data.id);
      if(job.frame!==frame && !job.signal?.aborted)waiting.add(job);
      else settle(job,data.image);
    }
    pump();
  }
  if(pixels && typeof Worker!=="undefined" && typeof OffscreenCanvas!=="undefined") {
    try {
      worker=new Worker(new URL("./campus3dShadeWorker.js",import.meta.url),{type:"module"});
      worker.onmessage=message;
      worker.onmessageerror=fallback;
      worker.onerror=e=>{e.preventDefault?.(); fallback();};
    } catch { fallback(); }
  } else fallback();

  return {
    setFrame(value, snapshot) {
      const updated=snapshot!==scene;
      scene=snapshot;
      frame=value;
      if(worker) {
        try {worker.postMessage(value ? {frame,scene:updated ? scene : null} : {clear:true});}
        catch {fallback();}
      } else if(value)local.setFrame(frame,updated ? scene : null);
      else local.clear();
    },
    request(url,signal) {
      return new Promise((resolve,reject)=>{
        if(signal?.aborted || closed){reject(aborted());return;}
        waiting.add({id:++serial,url,signal,resolve,reject});
        pump();
      });
    },
    close() {
      closed=true;
      worker?.terminate();
      local?.clear();
      if(timer!=null)clearTimeout(timer);
      for(const job of active.values())job.reject(aborted());
      for(const job of waiting)job.reject(aborted());
      active.clear();waiting.clear();
      worker=local=scene=frame=null;
    }
  };
}
