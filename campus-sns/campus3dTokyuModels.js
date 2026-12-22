import { MarketModel } from "./campus3dMarketGeometry.js";
import { marketProductModel } from "./campus3dMarketProducts.js";
import { contactPatch } from "./campus3dTokyuMaterials.js";
import { toXY } from "./campusCoordinates.js";
import { STORE_BEARING, storeXY } from "./campus3dTokyuFrame.js";
import { frontModels } from "./campus3dTokyuFront.js";
import { parkingModels } from "./campus3dTokyuParking.js";
import { detailModels } from "./campus3dTokyuDetails.js";
import { produceModels } from "./campus3dTokyuProduce.js";

// Model builders work in metres. The renderer shares a unit mesh per type,
// preserving metric coordinates for material shading and its own frustum bounds.
const models = { ...frontModels, ...parkingModels, ...detailModels, ...produceModels };
export const isStoreInterior = key => {
  const name = key.split("/")[1];
  return Object.hasOwn(detailModels, name) || Object.hasOwn(produceModels, name);
};
export function tokyuModel(key, detail) {
  const [, name, period] = key.split("/");
  if (name === "tilt")
    return Object.hasOwn(produceModels, period)
      ? tokyuModel("tokyu/" + period, detail)
      : marketProductModel(period,detail);
  const { size, draw, center = [0, 0, 0] } = models[name];
  const m = new MarketModel(detail);
  draw(m, period === "night");
  if (detail && Object.hasOwn(produceModels, name) && size.every(x=>x===1)) contactPatch(m);
  for (let i = 0; i < m.v.length; i += 10) {
    for (let j = 0; j < 3; j++) {
      m.v[i + j] = (m.v[i + j] - center[j]) / size[j];
      m.v[i + j + 3] *= size[j];
    }
  }
  return m.finish();
}

const angle = (360 - STORE_BEARING) * Math.PI / 180;
const part = {
  "ts-entry-canopy": "canopy", "ts-col-s": "column", "ts-col-n": "column",
  "ts-photo": "photobooth", "ts-bin": "recycling", "ts-table": "stand", "ts-leaflets": "rack",
  "tsf-pay": "machine", "tsf-pay-roof": "shelter", "tsf-bench": "bench", "tsf-fore-lamp": "lamp"
};
const signs = { "ts-pole-sign":"pylon", "tsf-banner":"banner" };

export function addTokyuExterior(stock, f, groundAt, night) {
  const key = f.id;
  const name = part[key] || signs[key] ||
    (key.startsWith("tsf-channels-") ? "channels" : key.startsWith("tsf-carstop-") ? "stop" : null);
  const facade = key === "ts-store-e", roof = key === "ts-store-rear" || key === "ts-store";
  if (!facade && !roof && !name) return false;
  const ground = f.elev ?? groundAt(f.groundRef || f.coords[0]);
  if (!Number.isFinite(ground)) return false;
  const add = (kind, p, z, yaw, scale = models[kind].size) => {
    const obj = models[kind];
    const light = (obj.light || 1.11) * (night ? obj.night || .54 : 1);
    stock.add("tokyu/" + kind + (night && obj.nightVariant ? "/night" : ""), p, ground + z,
      yaw, scale, ["#acafb1", "#87243e"], light);
  };
  if (facade) {
    // The earlier 13 m frontage has its own operable entrance and
    // header on the zero line. The recessed kit belongs to the later
    // layout. Drawing it here put another door inside the checkout.
    if(!f.junctionStore)add("front", storeXY(2.60, 7.04), 0, angle);
    add("flank", storeXY(6.81, 0), 0, angle - Math.PI / 2);
    add("return", storeXY(6.815, 15.61), 0, angle + Math.atan2(8.43, 3.06));
    add("shortRoof", storeXY(6.815, 8.57), 3.79, angle);
    return false;
  }
  if (roof) {
    if (key === "ts-store") {
      for (let i = 0; i < 8; i++) {
        const u = 11.03 + 8.48 * (i + .5);
        add("longRoof", storeXY(u, 8.57), 3.72, angle);
        add("streetWall", storeXY(u, 0), 0, angle - Math.PI / 2);
      }
    } else {
      add("plant", storeXY(84.38, 8.57), 3.72, angle);
    }
    return false;
  }
  if (signs[key]) {
    add(name, toXY(f.coords[0]), name === "pylon" ? 0 : f.z, (180 - f.bearing) * Math.PI / 180);
  } else {
    if (key === "ts-col-s") add("apron", storeXY(1.24,7.10), 0, angle);
    const [a,b,c,d] = f.coords.map(toXY), z = f.base || 0;
    add(name, [(a[0]+c[0])/2,(a[1]+c[1])/2], z, Math.atan2(b[1]-a[1],b[0]-a[0]),
      [Math.hypot(b[0]-a[0],b[1]-a[1]), Math.hypot(d[0]-a[0],d[1]-a[1]), f.height-z]);
  }
  return true;
}

