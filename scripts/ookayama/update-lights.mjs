// The library forecourt. Three disc tops are visible in 09LD4656 (36.8–37.0 m).
// Fit their row to the existing paving, use the entrance photographs for the west pair
// and the short bollards. Keep the tactile strip and the aisle clear.
import { toLngLat } from "../../campus-sns/campus3dFeatures.js";
import { updateGroup } from "./update-group.mjs";

const records = [];
const ll = (x, y) => toLngLat([x, y]).map(v => +v.toFixed(7));
function post(x, y, i, lamp) {
  const pt = (angle, r) => ll(x + r * Math.cos(angle), y + r * Math.sin(angle));
  const ring = r => Array.from({ length: lamp ? 12 : 8 }, (_, j) => pt(2 * Math.PI * j / (lamp ? 12 : 8), r));
  const disc = (r, z, kind, thickness) => {
    const coords = ring(r);
    return { coords, kind, zs: coords.map(() => z), thickness };
  };
  const f = {
    id: "oky-light-lib-" + (lamp ? "disc-" : "post-") + (i + 1),
    type: "building", name: lamp ? "附属図書館前の円盤形の照明" : "附属図書館前の丸い車止め",
    coords: ring(lamp ? .078 : .051), height: lamp ? 2.64 : .74, groundRef: ll(x, y),
    material: "charcoal",
    panels: lamp ? [disc(.105, 2.65, "white", .038), disc(.313, 2.93, "white", .038), disc(.34, 2.97, "dark", .043)]
      : [disc(.052, .75, "steel", .012)],
  };
  if (lamp) f.members = [0, 1, 2].map(j => {
    const a = j * 2 * Math.PI / 3;
    return { coords: [pt(a, .06), pt(a, .249)], zs: [2.61, 2.92], size: .03, kind: "dark" };
  });
  records.push(f);
}

[[64.29,149.55], [66.44,164.74], [57.89,180.78], [53.12,150.63], [55.09,165.96]]
  .forEach(([x,y], i) => post(x, y, i, true));
[[45.56,152.89], [46.49,151.41], [47.67,150.56], [49.28,150.01], [51.22,149.8],
  [53.32,149.59], [55.6,149.34], [58.21,149.04], [62.39,148.6]]
  .forEach(([x,y], i) => post(x, y, i, false));
// The 2026 deck view (IMG_0493) shows just the weathered bars, in contrast
// to the bright paint at completion. Keep the warning tile clear of them.
records.push({ id: "oky-light-lib-crossing", type: "crosswalk", name: "図書館前の薄くなった横断歩道",
  coords: [ll(59.37,142.63), ll(59.95,147.17)], width: 10.05, finish: "weathered" });
records.push({ id: "oky-light-lib-warning", type: "marking", name: "図書館前の点状ブロック",
  coords: [ll(59.36,149.53), ll(60.39,149.39)], kind: "tactileWarning", finish: "sand" });
updateGroup("oky-light-", records);
