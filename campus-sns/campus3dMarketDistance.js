// Through the windows from the station crossing, hundreds of shelf
// facings project to only a few pixels each. Keep their instance records
// (position, size, yaw, colours and light) even at this distance.
import { MarketModel } from "./campus3dMarketGeometry.js";
import { storeUV } from "./campus3dTokyuFrame.js";

const forms = new Map();
for (const [shape, names] of Object.entries({
  bottle: ["petBottle", "teaBottle", "sauceBottle", "pump"],
  can: ["can", "jar", "yogurt", "iceTub"],
  carton: ["milkCarton", "juiceCarton", "cereal", "teaBox", "frozenBox"],
  pouch: ["snackBag", "pastaBag", "refill"]
})) for (const name of names) forms.set(name, "aisle/" + shape);

// Only ordinary closed packages and shelf-edge prices in this store.
// Preserve the original models for produce, trays, slanted displays,
// fixtures, signs, other shops and any nonstandard packages.
export function storePack(name, point) {
  const shape = forms.get(name) || (/^price\d+$/.test(name) ? "aisle/price" : null);
  if (!shape) return null;
  const [u,v] = storeUV(point);
  return u > 0 && u < 86 && v > 0 && v < 17.4 ? shape : null;
}

export function packMesh(key) {
  const m = new MarketModel(false);
  if (key === "aisle/bottle") {
    m.turned(0,0,[[.012,.466],[.74,.466],[.956,.228]],[1,2],5);
  } else if (key === "aisle/can") {
    m.turned(0,0,[[.018,.458],[.804,.458],[.973,.434]],[1,2],5);
  } else if (key === "aisle/price") {
    m.box(0,0,.015,.98,.63,.96,"#efe6c9");
  } else {
    const folded=key==="aisle/pouch";
    m.loft([m.rect(0,0,.018,.91,.855),m.rect(0,0,.714,.916,.852),
      m.rect(0,0,.982,.841,folded?.21:.81)], [1,2]);
  }
  return m.finish();
}

// Compute the pixel scale from the actual projection. A telephoto view
// of the crossing should still show the original labels. Measure at the
// nearest part of the cell to err on the side of retaining full geometry.
export function packScale(m, meter, width, height) {
  const norm = i => Math.hypot(m[i]*meter[0],m[i+4]*meter[1],m[i+8]);
  const w=norm(3);
  return .5*Math.max(width*Math.hypot(norm(0),w),height*Math.hypot(norm(1),w));
}

export function packLimit(m, cell, pixels) {
  if (!(pixels>0)) return 0;
  const p=cell.center, e=cell.extent;
  const depth=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15]
    -Math.abs(m[3])*e[0]-Math.abs(m[7])*e[1]-Math.abs(m[11])*e[2];
  return 6.5*Math.max(0,depth)/pixels;
}
