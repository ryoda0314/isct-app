import { CAMPUS_CENTER } from "./hooks/useLocationSharing.js";

// ── 平面の座標（キャンパスの中心からの東・北 m）──
const DEG = Math.PI / 180;
const LNG0 = CAMPUS_CENTER.lng;
const LAT0 = CAMPUS_CENTER.lat;
const KX = 111320 * Math.cos(LAT0 * DEG);
const KY = 110950;
export const toXY = ([lng, lat]) => [(lng - LNG0) * KX, (lat - LAT0) * KY];
export const toLngLat = ([x, y]) => [LNG0 + x / KX, LAT0 + y / KY];
// toLngLat と同じ計算を 1 つずつ（配列を作らない。campus3dMesh の Mesh.vert が頂点ごとに使う）
export const lngOfX = (x) => LNG0 + x / KX;
export const latOfY = (y) => LAT0 + y / KY;
