import { planted } from "./campus3dPlantInput.js";

// Keep the snapshot small. Include roofs above planting beds, and the path
// and water outlines that the woodland understory needs to avoid.
export function canopyInput(f) {
  return planted(f) ||
    (f.type === "terrace" && f.ceiling > 0 && !(f.side > 0)) ||
    f.id?.startsWith("oky-");
}

export function startCanopy(view, dem, slopes, selectedId, signal, priority = null) {
  if (typeof Worker === "undefined" || signal.aborted) return Promise.resolve(null);
  return new Promise(resolve => {
    let worker;
    const finish = (result, error) => {
      signal.removeEventListener("abort", cancel);
      worker?.terminate();
      if (error) console.warn("[3D map] foliage worker:", error);
      resolve(result);
    };
    const cancel = () => finish(null);
    try {
      worker = new Worker(new URL("./campus3dCanopyWorker.js", import.meta.url), { type: "module" });
      signal.addEventListener("abort", cancel, { once: true });
      worker.onmessage = ({ data }) => {
        if (signal.aborted) return;
        if (data.first || data.more) priority?.show(data.result);
        else finish(data.result, data.error);
      };
      worker.onerror = event => finish(null, event.message || "unavailable");
      worker.onmessageerror = () => finish(null, "unreadable response");
      worker.postMessage({
        features: view.filter(canopyInput), tiles: [...dem.tiles].filter(([, a]) => a),
        slopes, selectedId, focus:priority?.focus, walk:priority?.walk,
      });
    } catch (error) {
      finish(null, error?.message || error);
    }
  });
}
