// MapLibre の独自レイヤー（WebGL）で、手で足した構造物（壁・橋など）と、橋の上を通るルート、電車、夜の街灯を描く。
// 形は campus3dMesh.js。地形と同じ「海抜の標高(m)」で置くので、地面や建物とのかぶり方（奥行き）も正しくなる
import { MERC_SCALE, ORIGIN, worldOf } from "./campus3dMesh.js";
import { SIGN_PRINTS, SURFACE_PRINT_IMAGES } from "./campus3dFeatures.js";
import { campusSignPixels } from "./campus3dSignArt.js";
import { SOUTH_INK, storeInkPixels } from "./campus3dSouthStorePrints.js";
import { CAFE_INK, cafeInkPixels } from "./campus3dSouthStoreIndoorInk.js";
import { STORE_PAVING } from "./campus3dSouthStoreGround.js";
import { GATE_ATLAS } from "./campus3dGatePlan.js";
import { JUNCTION_INK } from "./campus3dJunctionInk.js";
import { NORTH_NOTICE } from "./campus3dJunctionNorth.js";
import { POINT_A_PAPER } from "./campus3dPointAPaper.js";
import { junctionOrigin, nearStationView } from "./campus3dJunctionPlan.js";
import { PLAZA_ATLAS, HALL_ATLAS, HALL_DISPLAY } from "./campus3dTakiPrints.js";
import { plazaPaperPixels } from "./campus3dTakiPrintArt.js";
import { TERRACE_WOOD } from "./campus3dTakiFinishes.js";
import { createBookRenderer } from "./campus3dBookLayer.js";
import { createMarketRenderer, prepareMarketProgram } from "./campus3dMarketLayer.js";
import { compile, linkProgram } from "./campus3dPrograms.js";
import { railRenderer } from "./campus3dRailRenderer.js";
export { compile };
import { createCoupeRenderer } from "./campus3dCoupeRenderer.js";
import { TSUBAME_ATLAS } from "./campus3dTsubameMenu.js";
import { tsubameMenuPixels } from "./campus3dTsubameMenuArt.js";
import { ceilingLightPixels, createFloorTexture, insideLightPlan, signPrintPixels, uploadFloorTexture } from "./campus3dFloorMaterials.js";
import { SHOP_FLOOR } from "./campus3dTokyuIllumination.js";
import { CONCOURSE_GLSL } from "./campus3dConcourse.js";
import { plazaLighting, ROOM_LIGHT, ROOM_FLOOR } from "./campus3dTakiLightMap.js";
import { FS_LIFT_METAL, LIFT_EYE, LIFT_METAL_VERTEX } from "./campus3dLibraryLiftFinish.js";
import { LECTURE_PANE } from "./campus3dSouthLectureMaterials.js";
import { FS_ENTRY_DOOR } from "./campus3dLibraryFilm.js";
import { CIRCLE_VERTEX } from "./campus3dSouthCircleGlass.js";
import { NINE_WEST, HOUSE_SOUTH } from "./campus3dIshikawadaiSouthGlass.js";
import { COURT_RAY, SIX_NORTH, TWO_EAST, EIGHT_NORTH } from "./campus3dIshikawadaiGlazing.js";
import { ONE_RAY } from "./campus3dIshikawadaiOneMaterials.js";
import { THREE_RAY, THREE_PANE } from "./campus3dIshikawadaiThreeMaterials.js";
import { LIBRARY_GRID } from "./campus3dLibraryMaterials.js";
import { libraryLighting, READING_FIELD, READING_FLOOR } from "./campus3dLibraryLightMap.js";
import { diningLighting, DINING_FLOOR } from "./campus3dTsubameMaterials.js";
import { glazingBuffer } from "./campus3dTsubameReflection.js";
import { shopBuffer, shopReflections } from "./campus3dSouthStoreReflection.js";
import { mirrorBuffer, readingMirror } from "./campus3dLibraryMirror.js";
import { JACKETS, jacketPixels } from "./campus3dLibraryJackets.js";
import { CATALOGUE, cataloguePixels } from "./campus3dLibraryCatalogue.js";
import { deckStampPixels, pavingStampName } from "./campus3dPavingTiles.js";
import { interiorPalette } from "./campus3dInterior.js";
import { chunkTriangles, chunkRanges, frustumOf } from "./campus3dChunks.js";
import { sunFrame, clockHands } from "./campus3dSun.js";
import { worldClock } from "./campus3dClock.js";
import { signalTimer } from "./campus3dSignalCycle.js";
import { firstSouthPass, southRuns, southPass, SOUTH_SALES } from "./campus3dSouthPass.js";
import { surfaceRuns, renderRuns, outdoorRuns, familiesNearStop, libraryPass, ISHIKAWADAI, SOUTH_STORE } from "./campus3dSurfaceRuns.js";
import { previewProgram, roomPrograms } from "./campus3dPublicRooms.js";
import { seatMotion, setPanUniforms } from "./campus3dSeatPan.js";
import { eveningLight, fixtureLights, glowAtlas } from "./campus3dNight.js";
import { createShadowMap } from "./campus3dShadowMap.js";
import { PAVER_GLSL, PATIO_PREVIEW, pavingSampler } from "./campus3dPaverShade.js";
import { baseSurfaceProgram, surfaceProgram } from "./campus3dSunMaterials.js";

export const EXTRAS_LAYER_ID = "cb-extras";
const GLASS_ALPHA = 0.3; // ガラスの手すりの板の濃さ
const SCREEN_ALPHA = 0.85; // 穴あきの金属板の濃さ（穴から向こうが透ける）
const HAZE_ALPHA = 0.12; // 金網の柵の網の面の濃さ（針金が遠くで見えなくなっても網の濃さが残る）
const VEIL_ALPHA = 0.55; // 詳細モードの建物の中の白い格子の手すりの濃さ

const FS_SOLID = `
precision mediump float;
varying vec4 v_color;
void main() { gl_FragColor = v_color; }`;
const VS_FLOOR = `
attribute vec3 a_pos;
attribute vec2 a_uv;
attribute vec4 a_color;
uniform mat4 u_matrix;
varying highp vec2 v_uv;
varying highp vec3 v_floorPos;
varying lowp vec4 v_highlight;
void main() {
  gl_Position = u_matrix * vec4(a_pos, 1.0);
  v_uv = a_uv;
  v_floorPos = a_pos;
  v_highlight = a_color;
}`;
const BASE_FLOOR = `
precision highp float;
uniform sampler2D u_finish;
uniform bool u_stamp;
uniform sampler2D u_ceilingLights;
uniform vec3 u_lightMap;
uniform vec3 u_lampHeights;
uniform vec3 u_eye;
uniform float u_floorZ;
varying highp vec2 v_uv;
varying highp vec3 v_floorPos;
varying lowp vec4 v_highlight;
${SHOP_FLOOR}
${PATIO_PREVIEW}
void main() {
  vec4 t=texture2D(u_finish,v_uv);
  vec3 color=u_stamp ? t.rgb+v_highlight.rgb*(1.-t.a) : mix(t.rgb,v_highlight.rgb,v_highlight.a);
  if(u_stamp && v_highlight.a>230.5/255. && v_highlight.a<235.5/255.)
    color=patioPreview(color,v_floorPos,t.a,v_highlight.a);
  if (u_tokyu>.5) {
    // The contact field is ready with the shop even on a cold shader cache.
    vec2 p=v_floorPos.xy+(v_floorPos.xy-u_eye.xy)*u_lampHeights.x/max(.1,u_eye.z-u_floorZ);
    vec2 uv=(p-u_lightMap.xy)*u_lightMap.z;
    float lamp=all(greaterThanEqual(uv,vec2(0.))) && all(lessThanEqual(uv,vec2(1.))) ? texture2D(u_ceilingLights,uv).r : 0.;
    color=shopFloor(color,v_floorPos,lamp);
  }
  gl_FragColor=vec4(color,1.);
}`;
const FS_FLOOR = `
precision highp float;
uniform sampler2D u_finish;
uniform bool u_stamp;
uniform sampler2D u_ceilingLights;
uniform vec3 u_lightMap;
uniform vec3 u_lampHeights;
uniform vec3 u_eye;
uniform float u_floorZ;
uniform float u_sheen;
uniform bool u_storeTile;
uniform vec4 u_storeRect;
varying highp vec2 v_uv;
varying highp vec3 v_floorPos;
varying lowp vec4 v_highlight;
${CONCOURSE_GLSL}
${PAVER_GLSL}
${STORE_PAVING}
#ifndef STATION_FLOOR
${TERRACE_WOOD}
${ROOM_LIGHT}
${ROOM_FLOOR}
${LIBRARY_GRID}
${READING_FIELD}
${READING_FLOOR}
#ifdef LIBRARY_FLOOR
${DINING_FLOOR}
#endif
#endif
${SHOP_FLOOR}
float reflected(float height, vec3 channel) {
  if (height <= 0.0) return 0.0;
  vec2 p = v_floorPos.xy + (v_floorPos.xy-u_eye.xy)*height/max(.1,u_eye.z-u_floorZ);
  vec2 uv = (p-u_lightMap.xy)*u_lightMap.z;
  if (any(lessThan(uv,vec2(0.0))) || any(greaterThan(uv,vec2(1.0)))) return 0.0;
  return dot(texture2D(u_ceilingLights,uv).rgb,channel);
}
void main() {
  if (u_hall>0.) {
    vec4 body=texture2D(u_finish,v_uv*.125);
    vec3 hallColor=concourse(v_uv,body);
    gl_FragColor=vec4(mix(hallColor,v_highlight.rgb,v_highlight.a),1.);
    return;
  }
  vec4 texel = texture2D(u_finish, v_uv);
  vec3 color = u_stamp ? texel.rgb + v_highlight.rgb * (1.0 - texel.a) : mix(texel.rgb, v_highlight.rgb, v_highlight.a);
  vec3 pigment=color;
  if(u_stamp) {
    // The surveyed frontage has its own diagonal joints, aligned to
    // South 4. Keep the original clay tone and the shared shade map.
#ifndef STATION_FLOOR
    bool storePavers=v_highlight.a>.04 && v_highlight.a<.96 && southPavingAt(v_floorPos);
    if(storePavers)pigment=v_highlight.rgb;
#endif
    color=shadePavers(pigment,v_floorPos,texel.a,v_highlight.a);
    if(abs(v_highlight.a-.05)<.004 || abs(v_highlight.a-.15)<.004)
      color=stepPaving(color,pigment,v_floorPos,texel.a,v_highlight.a>.1);
#ifndef STATION_FLOOR
    else if(storePavers)
      color=shopPaving(color,pigment,v_floorPos,floor(v_highlight.a*10.+.5));
#endif
  }
#ifndef STATION_FLOOR
  if(u_plazaFinish>=6.) color=terraceWood(color,v_floorPos,v_uv,texel.rgb,u_plazaFinish==7.);
  else if(u_plazaFinish>0.) color=plazaFloor(color,v_floorPos,texel);
#endif
  float gloss=u_sheen;
#ifdef LIBRARY_FLOOR
  if(u_readingFinish>0.)color=readingFloor(color,v_floorPos,v_uv,gloss);
  if(u_cafeFinish>0.)color=w5Floor(color,v_floorPos,pigment);
#endif
  if (gloss > 0.0 && abs(v_floorPos.z - u_floorZ) < 0.025) {
    float light = reflected(u_lampHeights.x,vec3(1,0,0)) + reflected(u_lampHeights.y,vec3(0,1,0)) + reflected(u_lampHeights.z,vec3(0,0,1));
    if (u_tokyu > .5) color = shopFloor(color,v_floorPos,light);
#ifndef STATION_FLOOR
    else if(u_storeTile){
      vec4 fittings=vec4(0.);
#ifdef LIBRARY_FLOOR
      if(u_storeRect.z>0.){
        vec2 xy=(gl_FragCoord.xy-u_storeRect.xy)*u_storeRect.zw*vec2(1.,.5);
        vec2 dx=vec2(.0024,.0017);
        fittings=(texture2D(u_reflection,xy)*2.+texture2D(u_reflection,xy+dx)
          + texture2D(u_reflection,xy-dx))*.25;
      }
#endif
      color=storeTile(color,v_floorPos,v_uv,min(light,1.)*(1.-v_highlight.a),fittings);
    }
#endif
    else color += vec3(1.0, 0.98, 0.92) * min(light,1.0) * gloss * (1.0 - v_highlight.a);
  }
  gl_FragColor = vec4(color, 1.0);
}`;
// 行列 M（描く座標 → クリップ座標）から、カメラの位置（クリップの x・y・w が 0 になる点）
export function cameraOf(M) {
  const r = [0, 1, 3].map((i) => [M[i], M[4 + i], M[8 + i], -M[12 + i]]);
  const det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  const D = det(r[0], r[1], r[2]);
  if (Math.abs(D) < 1e-20) return null;
  const col = (k) => r.map((q) => { const x = q.slice(0, 3); x[k] = q[3]; return x; });
  return [0, 1, 2].map((k) => { const [a, b, c] = col(k); return det(a, b, c) / D; });
}
// 橋の上のルート：画面上で決まった太さ（u_half）の帯
const VS_RIBBON = `
attribute vec3 a_pos;
attribute vec2 a_off;
uniform mat4 u_matrix;
uniform float u_half;
void main() { gl_Position = u_matrix * vec4(a_pos.xy + a_off * u_half, a_pos.z, 1.0); }`;
const FS_RIBBON = `
precision mediump float;
uniform vec4 u_color;
void main() { gl_FragColor = u_color; }`;
// 光のにじみ（足し算で重ねる）：画面に向く丸（a_bill の角を u_right・u_up へ。画面で a_bill.w px より小さくしない。
// a_bill.z m だけカメラへ寄せる）と、地面に置く四角（a_bill が 0）。明るさの形は a_uv.z：0 丸（芯と、まわりのにじみ）、
// 1 前照灯の帯（x 横 -1〜1、y 前へ 0〜1）、2 窓あかりの帯（x 車体から外へ 0〜1、y 車両に沿って 0〜1）
const VS_GLOW = `
attribute vec3 a_pos;
attribute vec4 a_bill;
attribute vec3 a_uv;
attribute vec3 a_color;
uniform mat4 u_matrix;
uniform vec3 u_right;
uniform vec3 u_up;
uniform vec3 u_tocam;
uniform float u_mpp;
uniform float u_gain;
varying vec3 v_uv;
varying vec3 v_color;
void main() {
  vec2 b = a_bill.xy;
  float r = max(abs(b.x), abs(b.y));
  if (r > 0.0) b *= max(r, a_bill.w * u_mpp) / r;
  gl_Position = u_matrix * vec4(a_pos + u_right * b.x + u_up * b.y + u_tocam * a_bill.z, 1.0);
  v_uv = a_uv;
  v_color = a_color * u_gain;
}`;
const FS_GLOW = `
precision mediump float;
varying vec3 v_uv;
varying vec3 v_color;
void main() {
  float f;
  if (v_uv.z < 0.5) {
    float d2 = dot(v_uv.xy, v_uv.xy);
    f = (exp(-d2 * 12.0) * 0.7 + exp(-d2 * 3.2) * 0.3) * (1.0 - smoothstep(0.7, 1.0, sqrt(d2)));
  } else if (v_uv.z < 1.5) {
    float t = 1.0 - clamp(v_uv.y, 0.0, 1.0);
    f = t * t * exp(-3.0 * v_uv.x * v_uv.x) * smoothstep(0.0, 0.06, v_uv.y);
  } else {
    float t = 1.0 - clamp(v_uv.x, 0.0, 1.0);
    f = t * t * smoothstep(0.0, 0.1, v_uv.y) * (1.0 - smoothstep(0.9, 1.0, v_uv.y));
  }
  gl_FragColor = vec4(v_color * f, 0.0);
}`;
// 街灯の柱と灯具：光の当て方は VS_SOLID と同じ。色のアルファが 0.5 の面（灯具）は、昼は灰色、夜（u_glow）は灯具の色で光る
const VS_LAMP = `
attribute vec3 a_pos;
attribute vec3 a_normal;
attribute vec4 a_color;
uniform mat4 u_matrix;
uniform vec3 u_lightpos;
uniform float u_lightintensity;
uniform vec3 u_lightcolor;
uniform float u_glow;
varying vec4 v_color;
void main() {
  gl_Position = u_matrix * vec4(a_pos, 1.0);
  bool lamp = a_color.a < 0.75;
  vec4 color = lamp ? vec4(0.78, 0.8, 0.82, 1.0) : a_color;
  float colorvalue = color.r * 0.2126 + color.g * 0.7152 + color.b * 0.0722;
  color += vec4(0.03, 0.03, 0.03, 1.0);
  float directional = clamp(dot(a_normal, u_lightpos), 0.0, 1.0);
  directional = mix(1.0 - u_lightintensity, max(1.0 - colorvalue + u_lightintensity, 1.0), directional);
  vec3 lit = clamp(color.rgb * directional * u_lightcolor, mix(vec3(0.0), vec3(0.3), 1.0 - u_lightcolor), vec3(1.0));
  if (lamp) lit = mix(lit, a_color.rgb, u_glow);
  v_color = vec4(lit, 1.0);
}`;


// 光の色（"#rrggbb"。なければ白）を [r, g, b] に
const lightRgb = (hex) => {
  if (typeof hex !== "string" || !/^#[0-9a-f]{6}/i.test(hex)) return [1, 1, 1];
  const n = parseInt(hex.slice(1, 7), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
// 光（スタイルの light と同じ値）を、シェーダーに渡す形に。時刻の見え方で差し替える（setLight）
const lightState = (light) => ({ pos: lightVector(light.position), intensity: light.intensity, color: lightRgb(light.color) });

// Sky azimuth is clockwise from north. Mesh normals use east/south/up,
// so a light due north has negative Y; polar is measured from the zenith.
export function lightVector([r, azimuthal, polar]) {
  const az = ((azimuthal - 90) * Math.PI) / 180;
  const po = (polar * Math.PI) / 180;
  return [r * Math.cos(az) * Math.sin(po), r * Math.sin(az) * Math.sin(po), r * Math.cos(po)];
}

// MapLibre の行列（x, y はワールドの px、z は標高 m）に、こちらの座標（中心からの差 × MERC_SCALE）を合わせる。
// 大きな数どうしの引き算を float64 で済ませてから float32 にする
export function matrixFor(m, worldSize, exaggeration) {
  const sx = worldSize / MERC_SCALE;
  const tx = ORIGIN[0] * worldSize;
  const ty = ORIGIN[1] * worldSize;
  const out = new Float32Array(16);
  for (let r = 0; r < 4; r++) {
    out[r] = m[r] * sx;
    out[4 + r] = m[4 + r] * sx;
    out[8 + r] = m[8 + r] * exaggeration;
    out[12 + r] = m[r] * tx + m[4 + r] * ty + m[12 + r];
  }
  return out;
}

// 描く座標で東・北へ 1m のベクトル
export const PER_M = (() => {
  const o = worldOf([0, 0]);
  const e = worldOf([1, 0]);
  const n = worldOf([0, 1]);
  return { e: [e[0] - o[0], e[1] - o[1]], n: [n[0] - o[0], n[1] - o[1]] };
})();
// いまのカメラでの、画面の右・上（光のにじみの丸を画面に向ける）とカメラへの向き（どれも描く座標で 1m ぶん）と、画面のまん中の 1px が何 m か
function glowBasis(map) {
  const th = (map.getBearing() * Math.PI) / 180;
  const ph = (map.getPitch() * Math.PI) / 180;
  const w = (east, north) => [east * PER_M.e[0] + north * PER_M.n[0], east * PER_M.e[1] + north * PER_M.n[1]];
  const r = w(Math.cos(th), -Math.sin(th)); // 画面の右
  const f = w(Math.sin(th), Math.cos(th)); // 画面の上（地面の上で奥へ）
  const cp = Math.cos(ph);
  const sp = Math.sin(ph);
  return {
    right: [r[0], r[1], 0],
    up: [f[0] * cp, f[1] * cp, sp],
    tocam: [-f[0] * sp, -f[1] * sp, cp],
    mpp: (40075016.686 * Math.cos((map.getCenter().lat * Math.PI) / 180)) / map.transform.worldSize,
  };
}

// バッファに入れた配列の型を覚えておき、つなぐときにその型で読む（2026-11-17）：Mesh は法線を Int8・色を Uint8 に詰めることがある
// （campus3dMesh の setMeshPacking。スマホのメモリを半分に）。詰めた値は 0〜1・−1〜1 に直して読む（normalized）。小数の配列は今までどおり
const noteType = (gl, buf, data) => {
  buf.cbType = data instanceof Int8Array ? gl.BYTE : data instanceof Uint8Array || data instanceof Uint8ClampedArray ? gl.UNSIGNED_BYTE : gl.FLOAT;
};
const pointAttr = (gl, a, size, buf) => {
  const t = buf?.cbType || gl.FLOAT;
  gl.vertexAttribPointer(a, size, t, t !== gl.FLOAT, 0, 0);
};
const GLOW_KEYS = [["pos", "a_pos", 3], ["bill", "a_bill", 4], ["uv", "a_uv", 3], ["col", "a_color", 3]];
const SOLID_KEYS = [["pos", "a_pos", 3], ["nrm", "a_normal", 3], ["col", "a_color", 4]];
// 三角形のデータ（GlowMesh・Mesh の結果）を GL のバッファへ。usage は STATIC_DRAW か DYNAMIC_DRAW
function uploadTo(gl, data, keys, out = {}, usage = gl.STATIC_DRAW) {
  out.count = data.count;
  for (const [k] of keys) {
    out[k] ||= gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, out[k]);
    gl.bufferData(gl.ARRAY_BUFFER, data[k], usage);
    noteType(gl, out[k], data[k]);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, null);
  return out;
}
const freeBufs = (gl, b, keys) => b && keys.forEach(([k]) => b[k] && gl.deleteBuffer(b[k]));
// バッファ b を prog の属性につないで描く
function drawBufs(gl, prog, b, keys) {
  const on = [];
  for (const [k, name, size] of keys) {
    const a = prog.att(name);
    if (a < 0) continue;
    gl.bindBuffer(gl.ARRAY_BUFFER, b[k]);
    gl.enableVertexAttribArray(a);
    pointAttr(gl, a, size, b[k]);
    on.push(a);
  }
  gl.drawArrays(gl.TRIANGLES, 0, b.count);
  on.forEach((a) => gl.disableVertexAttribArray(a));
}
// 光のにじみを足し算で描く。奥行きは見るだけ（建物・車体・地面の陰には隠れ、ほかのにじみは隠さない）
function drawGlow(gl, prog, b, M, basis, gain) {
  gl.useProgram(prog.p);
  gl.uniformMatrix4fv(prog.loc("u_matrix"), false, M);
  gl.uniform3fv(prog.loc("u_right"), basis.right);
  gl.uniform3fv(prog.loc("u_up"), basis.up);
  gl.uniform3fv(prog.loc("u_tocam"), basis.tocam);
  gl.uniform1f(prog.loc("u_mpp"), basis.mpp);
  gl.uniform1f(prog.loc("u_gain"), gain);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.depthMask(false);
  gl.depthFunc(gl.LEQUAL);
  drawBufs(gl, prog, b, GLOW_KEYS);
  gl.depthMask(true);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
}

/**
 * @param light  { position: [r, 方位, 仰角], intensity, color }（スタイルの light と同じ値。setLight で差し替える）
 * @param route  { width: (zoom) => px, casing: (zoom) => px, color, casingColor }
 */
// lite（スマホ）：床の素材の絵は 1 辺 LITE_FLOOR_TEX px まで（2026-11-28 ユーザー「ずっと動かしてると落ちる」：印刷物・献立の絵は
// 2048 px で 1 枚 22 MB だった）
const LITE_FLOOR_TEX = 1024;
// 絵（{ size, data }：1 辺 size の正方形の RGBA）を 1 辺 max px に縮める（大きいときだけ）
function shrinkPixels(px, max) {
  if (!px || !(px.size > max) || typeof document === "undefined") return px;
  const a = document.createElement("canvas");
  a.width = a.height = px.size;
  a.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(px.data.buffer, px.data.byteOffset, px.data.length), px.size, px.size), 0, 0);
  const b = document.createElement("canvas");
  b.width = b.height = max;
  const c = b.getContext("2d");
  c.imageSmoothingQuality = "high";
  c.drawImage(a, 0, 0, max, max);
  return { size: max, data: c.getImageData(0, 0, max, max).data };
}

export function createExtrasLayer({ light, route, exaggeration = 1, skyColors, lite = false, signFeatures, previewRooms, outdoorStart=false, occupiedPan, signalOffset }) {
  const movePan=seatMotion();
  let shadows=null, sun=null, spill=null, night=[0,0], bulbs=[];
  let surfaceVAO = null;
  let season=[1,0,0],courtLitter=0;
  let woodWet=0,woodSnow=0,cloudDark=0;
  let minute=Math.floor(Date.now()/60000), hands=clockHands(minute*60000);
  const junction=worldOf(junctionOrigin);
  const signals=signalTimer(()=>map?.triggerRepaint());
  let map = null;
  let gl = null;
  let multi=null;
  const materialPrograms=[];
  const pendingPrograms=[];
  const firstRoom=previewProgram(previewRooms);
  const firstSouth=firstSouthPass(previewRooms);
  const openAir=outdoorStart || firstSouth!=null;
  const crossingStart=outdoorStart && (previewRooms==="stationSignal" || previewRooms==="signalWest");
  // Keep the ground shading, railway concourse and Tokyu shop at full
  // detail. Link specialised room floors when leaving the station area.
  let stationFloor=false;
  const floorJob=()=>linkProgram(gl,VS_FLOOR,(stationFloor?"#define STATION_FLOOR\n":
    gl.RG8?"#define LIBRARY_FLOOR\n":"")+FS_FLOOR);
  let baseProgram=null, pendingFloor=null, pollId=0;
  let dining=null;
  let storeMirror=null;
  function pollMaterials(){
    if(!pollId)pollId=setTimeout(()=>{
      pollId=0;
      map?.triggerRepaint();
    },80);
  }
  function prepareSurface(family){
    if(!materialPrograms[family] && !pendingPrograms[family]){
      pendingPrograms[family]=surfaceProgram(gl,linkProgram,!!shadows,true,family);
    }
  }
  // Query COMPLETION_STATUS_KHR once per family, never once per draw
  // range. LINK_STATUS can stall input for seconds on a cold GPU cache.
  function resolveMaterials(){
    let waiting=false,swapped=false;
    if(pendingFloor) {
      if(pendingFloor.ready()){
        const next=pendingFloor.finish();
        pendingFloor=null;
        if(floorProg)gl.deleteProgram(floorProg.p);
        floorProg=next;
        swapped=true;
      } else waiting=true;
    }
    for(let i=0;i<pendingPrograms.length;i++){
      const job=pendingPrograms[i];
      if(!job)continue;
      // A driver's first draw can still be expensive after linking.
      // On an outdoor start, spread the switch from base lighting over
      // multiple frames. Without parallel linking there is no fallback.
      if(openAir && baseProgram && swapped){waiting=true;break;}
      if(!job.ready()){waiting=true;continue;}
      materialPrograms[i]=job.finish();
      pendingPrograms[i]=null;
      swapped=true;
    }
    if(waiting)pollMaterials();
  }
  let ribbon = null;
  let floorProg = null;
  let paving=null, paverPages=null, paverGain=0, plaza=null, library=null, mirror=null;
  let books = null, hasBooks = false;
  let market = null, hasMarket = false;
  let pendingMarket = null;
  const marketProgram=(g,v,f)=>{
    const job=pendingMarket;
    pendingMarket=null;
    return job ? job.finish() : compile(g,v,f);
  };
  const floorTextures = new Map();
  let lightPlans = [], activeLightPlan = null, reflectionTexture = null;
  const readyStamps = new Map();
  const failedStamps = new Set();
  const buf = { mesh: null, floors: null, thin: null, glass: null, screen: null, haze: null, veil: null, cull: null, portal: null, under: null, rib: null };
  // 建物の中だけの形（スマホ。2026-11-26）：近くの建物が変わったら、これだけを差しかえる（全体の形 buf はそのまま）。
  // 同じ順の段（不透明 → 半透明）で全体の形のすぐあとに描くので、全体の形に中まで入れたときと同じ見え方
  const bufIn = { mesh: null, floors: null, thin: null, glass: null, screen: null, haze: null, veil: null, cull: null };
  let inside = null, insideSet = false;
  let booksIn = null, hasBooksIn = false;
  let marketIn = null, hasMarketIn = false;
  let lightPlansIn = [];
  // 升目ごとに並べかえて、見えている升目だけ描く（campus3dChunks）。drawLimits は小さい三角形・建物の中を描く距離（m）
  let drawLimits = { mid: Infinity, small: Infinity, inside: Infinity };
  const KXY = Math.hypot(PER_M.e[0], PER_M.e[1]);
  const withChunks = (d, inter, reflect=false) => {
    const t0 = performance.now();
    const ch = d.chunks !== undefined ? d.chunks : typeof window !== "undefined" && window.__cbNoChunks ? null : chunkTriangles(d, [["pos", 3], ["nrm", 3], ["col", 4]], { kxy: KXY, interior: inter || null });
    if (ch && typeof window !== "undefined") (window.__cbChunkLog ||= []).push({ tris: d.count / 3, cells: ch.n, stats: ch.stats, ms: Math.round(performance.now() - t0) });
    const b = upload(d, ["pos", "nrm", "col"], reflect);
    b.ch = ch;
    if(crossingStart && baseProgram)b.localMaterials=familiesNearStop(ch,b.runs,junction,142*KXY);
    b.ranges = [];
    return b;
  };
  let mesh = null;
  let rib = null;
  let lt = lightState(light);

  const upload = (data, keys, reflect=false) => {
    const out={count:data.count};
    if(keys.includes("nrm")){
      out.all=[0,data.count];
      out.runs=data.runs===undefined ? surfaceRuns(data) : data.runs;
      if(reflect && data.col && out.runs)out.mirror=mirrorBuffer(gl,data,out.runs,lite);
      if(reflect && data.col && out.runs)out.glazing=glazingBuffer(gl,data,out.runs,lite);
      if(reflect && data.col && out.runs)out.shop=shopBuffer(gl,data,out.runs,lite,PER_M);
      if(openAir && baseProgram)out.runs=outdoorRuns(data,out.runs);
      // Keep the original ranges for all reflections. Only the final
      // visible pass needs the short programs on parallel drivers.
      if(baseProgram)out.runs=southRuns(data,out.runs,KXY,SOUTH_STORE);
      if(!(openAir && baseProgram) && out.runs){
        for(const family of new Set(out.runs.families)){
          if(!baseProgram || !southPass(family))prepareSurface(family);
        }
      }
    }
    if (data.index) {
      out.index = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, out.index);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.index, gl.STATIC_DRAW);
    }
    keys.forEach((k) => {
      out[k] = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, out[k]);
      gl.bufferData(gl.ARRAY_BUFFER, data[k], gl.STATIC_DRAW);
      noteType(gl, out[k], data[k]);
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    return out;
  };
  const free = (b, keys) => {
    if (!b) return;
    if (b.index) gl.deleteBuffer(b.index);
    if (b.mirror) gl.deleteBuffer(b.mirror.buffer);
    if (b.glazing) gl.deleteBuffer(b.glazing.buffer);
    if (b.shop) gl.deleteBuffer(b.shop.buffer);
    keys.forEach((k) => b[k] && gl.deleteBuffer(b[k]));
  };
  const freeInside = () => {
    if (!gl) return;
    free(bufIn.floors, ["pos", "uv", "col"]);
    for (const k of ["mesh", "thin", "glass", "screen", "haze", "veil", "cull"]) free(bufIn[k], ["pos", "nrm", "col"]);
    for (const k of Object.keys(bufIn)) bufIn[k] = null;
  };
  // 床の素材の絵（finish ごとに 1 枚。全体の形と建物の中の形で同じものを使う）
  const floorTexturesFor = (batches) => {
    gl.activeTexture(gl.TEXTURE0);
    for (const { finish } of batches) {
      if (floorTextures.has(finish) && !failedStamps.delete(finish)) continue;
      const plazaArt = finish===PLAZA_ATLAS || finish===HALL_ATLAS || finish===HALL_DISPLAY;
      const drawn = SIGN_PRINTS.has(finish) || finish===GATE_ATLAS || finish===JUNCTION_INK || finish===NORTH_NOTICE || finish===POINT_A_PAPER || finish===CATALOGUE || finish===JACKETS || plazaArt || finish===SOUTH_INK || finish===CAFE_INK;
      const print = SURFACE_PRINT_IMAGES[finish];
      const isMenu = finish === TSUBAME_ATLAS;
      const paving = pavingStampName(finish);
      if (drawn || isMenu || print || paving || finish === "terraceBoards") {
        const initial = drawn || isMenu || print ? [239, 237, 229, 255] : finish === "terraceBoards" ? [167, 166, 164, 255] : [0, 0, 0, 0];
        const texture = floorTextures.get(finish) || uploadFloorTexture(gl, 1, new Uint8Array(initial));
        floorTextures.set(finish, texture);
        const pixelsReady = finish===JACKETS ? jacketPixels(lite) : finish===CATALOGUE ? cataloguePixels(lite) : plazaArt ? plazaPaperPixels(lite,finish) :
          finish===SOUTH_INK ? storeInkPixels(lite) : finish===CAFE_INK ? cafeInkPixels(lite) :
          drawn ? campusSignPixels(finish,signFeatures?.(),lite) :
          isMenu ? tsubameMenuPixels() : print ? signPrintPixels(print) : deckStampPixels(paving || finish);
        pixelsReady.then(pixels => {
          if (floorTextures.get(finish) !== texture) return;
          // 縮めるのは印刷物・献立（色はそのまま）だけ。模様の絵（deckStampPixels）は自分でアルファを掛けてあるので、canvas に通すと透けた画素の色が変わる
          readyStamps.set(finish, lite && (isMenu || print) ? shrinkPixels(pixels, LITE_FLOOR_TEX) : pixels);
          map?.triggerRepaint();
        }).catch(() => {
          if (floorTextures.get(finish) === texture) failedStamps.add(finish);
        });
      } else {
        floorTextures.set(finish, createFloorTexture(gl, finish, interiorPalette));
      }
    }
    gl.bindTexture(gl.TEXTURE_2D, null);
  };
  // 全体の形にも建物の中の形にも使っていない床の素材の絵を返す（2026-11-28：スマホは建物の中を入れかえるので、通った建物の素材の絵が
  // たまり、歩いて 5 分で 48 枚・90 MB になっていた）。また要るようになったら floorTexturesFor が作り直す
  const pruneFloorTextures = () => {
    const used = new Set();
    for (const b of [buf.floors, bufIn.floors]) for (const { finish } of b?.batches || []) used.add(finish);
    for (const [finish, texture] of floorTextures) {
      if (used.has(finish)) continue;
      gl.deleteTexture(texture);
      floorTextures.delete(finish);
      readyStamps.delete(finish);
      failedStamps.delete(finish);
    }
  };
  const bindAttr = (prog, name, b, size) => {
    const a = prog.att(name);
    if (a < 0) return -1;
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.enableVertexAttribArray(a);
    pointAttr(gl, a, size, b);
    return a;
  };
  // 掘らない地下の階へのガラスの面（mesh.portal。campus3dMesh の addCovered）：形を描く前に、その面が見えている画素（いままでに描いた
  // 地形・地図の建物より手前）だけ奥行きを最も遠くにする。地形は掘らない地下の階の上で掘っていないので、ガラスのすぐ向こうに地形の斜面が
  // あり、地上から見るとガラスの奥が灰色にふさがって見えた（附属図書館の入口の自動ドア）。ガラスより手前の地形・形はそのまま前に描かれる。
  // ステンシルは MapLibre がタイルの切り抜きに使うので、使ったあと次の層に描き直させる（currentStencilSource）
  const punchPortals = (b, M, planes) => {
    // Only punch cells intersecting the frustum. Distance culling could
    // close a window, so leave even small, far triangles in visible cells.
    const ranges=b.ch ? chunkRanges(b.ch,planes,null,KXY,null,b.ranges) : b.all;
    if(!ranges.length)return;
    // Stencil only. With zero offset this is a position-only transform.
    // The sun and lamp samplers in the material pass have not been bound
    // on the first frame and cannot share their default texture unit.
    const solid=ribbon;
    gl.useProgram(solid.p);
    gl.uniform1f(solid.loc("u_half"),0);
    gl.uniformMatrix4fv(solid.loc("u_matrix"), false, M);
    const a = bindAttr(solid, "a_pos", b.pos, 3);
    // MapLibre sets the 3D depth mode immediately before custom render.
    // A driver readback here forces a wait for the preceding terrain pass.
    const range = map.painter?.context?.depthRange?.get?.() ?? gl.getParameter(gl.DEPTH_RANGE);
    gl.enable(gl.STENCIL_TEST);
    gl.stencilMask(0xff);
    gl.clearStencil(0);
    gl.clear(gl.STENCIL_BUFFER_BIT);
    gl.colorMask(false, false, false, false);
    // 1. ガラスの面がいまの奥行きより手前の画素に 1
    gl.depthMask(false);
    gl.depthFunc(gl.LEQUAL);
    gl.stencilFunc(gl.ALWAYS, 1, 0xff);
    gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
    for(let i=0;i<ranges.length;i+=2)gl.drawArrays(gl.TRIANGLES,ranges[i],ranges[i+1]);
    // 2. その画素の奥行きを最も遠く（1）に
    gl.depthMask(true);
    gl.depthFunc(gl.ALWAYS);
    gl.depthRange(1, 1);
    gl.stencilFunc(gl.EQUAL, 1, 0xff);
    gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
    for(let i=0;i<ranges.length;i+=2)gl.drawArrays(gl.TRIANGLES,ranges[i],ranges[i+1]);
    gl.depthRange(range[0], range[1]);
    gl.depthFunc(gl.LEQUAL);
    gl.colorMask(true, true, true, true);
    gl.disable(gl.STENCIL_TEST);
    if (a >= 0) gl.disableVertexAttribArray(a);
    if (map.painter) map.painter.currentStencilSource = undefined;
  };

  const layer = {
    id: EXTRAS_LAYER_ID,
    type: "custom",
    renderingMode: "3d",
    onAdd(m, g) {
      map = m;
      gl = g;
      surfaceVAO = gl.createVertexArray();
      shadows = createShadowMap(gl,compile,lite,KXY,Math.hypot(...PER_M.n));
      spill = glowAtlas(gl,lite);
      paving = pavingSampler(gl);
      plaza = plazaLighting(gl,PER_M,lite,()=>map?.triggerRepaint());
      library = libraryLighting(gl,PER_M,lite,()=>map?.triggerRepaint());
      dining = diningLighting(gl,PER_M,lite,()=>map?.triggerRepaint(),bindAttr);
      storeMirror = shopReflections(gl,PER_M,bindAttr);
      mirror = readingMirror(gl,lite,bindAttr);
      multi=gl.getExtension("WEBGL_multi_draw");
      const parallel=gl.getExtension("KHR_parallel_shader_compile");
      if(parallel){
        baseProgram=baseSurfaceProgram(gl,compile);
        floorProg=compile(gl,VS_FLOOR,BASE_FLOOR);
      }
      const routeJob=linkProgram(gl,VS_RIBBON,FS_RIBBON);
      // Submit the selected room before the larger campus materials.
      // On an outdoor start the mesh also contains distant interiors.
      // Let the culled, visible draw ranges request their materials.
      if(parallel && firstRoom!=null)prepareSurface(firstRoom);
      if(parallel && firstSouth!=null)prepareSurface(firstSouth);
      stationFloor=!!(parallel && crossingStart);
      pendingFloor=floorJob();
      prepareSurface(0);
      ribbon=routeJob.finish();
      pendingMarket=prepareMarketProgram(gl);
    },
    get materialsPending(){return !!pendingFloor || pendingPrograms.some(Boolean);},
    get previewReady(){return firstRoom==null?undefined:!!materialPrograms[firstRoom];},
    onRemove() {
      signals.clear();
      if (surfaceVAO) gl.deleteVertexArray(surfaceVAO);
      surfaceVAO = null;
      shadows?.remove();
      spill?.remove();
      paving?.remove();
      plaza?.remove();
      plaza=null;
      library?.remove();
      library=null;
      dining?.remove();
      dining=null;
      storeMirror?.remove();
      storeMirror=null;
      mirror?.remove();
      mirror=null;
      paving=null;
      spill=null;
      pendingMarket?.cancel();
      pendingMarket=null;
      shadows=null;
      freeInside();
      booksIn?.remove();
      booksIn = null;
      hasBooksIn = false;
      marketIn?.remove();
      marketIn = null;
      hasMarketIn = false;
      free(buf.mesh, ["pos", "nrm", "col"]);
      free(buf.floors, ["pos", "uv", "col"]);
      free(buf.thin, ["pos", "nrm", "col"]);
      free(buf.glass, ["pos", "nrm", "col"]);
      free(buf.screen, ["pos", "nrm", "col"]);
      free(buf.haze, ["pos", "nrm", "col"]);
      free(buf.veil, ["pos", "nrm", "col"]);
      free(buf.cull, ["pos", "nrm", "col"]);
      free(buf.portal, ["pos", "nrm", "col"]);
      free(buf.under, ["pos", "nrm", "col"]);
      free(buf.rib, ["pos", "off"]);
      buf.veil = null;
      buf.cull = null;
      buf.portal = null;
      buf.under = null;
      buf.mesh = null;
      buf.floors = null;
      buf.thin = null;
      buf.glass = null;
      buf.screen = null;
      buf.haze = null;
      buf.rib = null;
      if (gl) {
        clearTimeout(pollId);
        pollId=0;
        pendingFloor?.cancel();
        pendingFloor=null;
        if(baseProgram)gl.deleteProgram(baseProgram.p);
        baseProgram=null;
        for(const job of pendingPrograms)job?.cancel();
        for(const program of materialPrograms)if(program)gl.deleteProgram(program.p);
        pendingPrograms.length=materialPrograms.length=0;
        multi=null;
        if (ribbon) gl.deleteProgram(ribbon.p);
        if (floorProg) gl.deleteProgram(floorProg.p);
        floorProg=null;
        market?.remove();
        market = null; hasMarket = false;
        books?.remove();
        books = null;
        hasBooks = false;
        for (const texture of floorTextures.values()) gl.deleteTexture(texture);
        if (reflectionTexture) gl.deleteTexture(reflectionTexture);
        reflectionTexture = activeLightPlan = null;
        lightPlans = [];
        floorTextures.clear();
        readyStamps.clear();
        failedStamps.clear();
      }
      map = null;
    },
    render(g, args) {
      // Element array bindings belong to a VAO. Keep them isolated from
      // MapLibre's terrain and from the instanced layers.
      const binding=map.painter?.context?.bindVertexArray;
      const previousVAO = binding?.get ? binding.get() : gl.getParameter(gl.VERTEX_ARRAY_BINDING);
      gl.bindVertexArray(surfaceVAO);
      try { layer.drawScene(args); }
      finally { gl.bindVertexArray(previousVAO); }
    },
    drawScene(args) {
      const floorsChanged = Boolean(mesh || insideSet);
      if (mesh) {
        shadows?.invalidate();
        free(buf.mesh, ["pos", "nrm", "col"]);
        free(buf.floors, ["pos", "uv", "col"]);
        free(buf.thin, ["pos", "nrm", "col"]);
        free(buf.glass, ["pos", "nrm", "col"]);
        free(buf.screen, ["pos", "nrm", "col"]);
        free(buf.haze, ["pos", "nrm", "col"]);
        free(buf.veil, ["pos", "nrm", "col"]);
        free(buf.cull, ["pos", "nrm", "col"]);
        free(buf.portal, ["pos", "nrm", "col"]);
        free(buf.under, ["pos", "nrm", "col"]);
        buf.veil = mesh.veil?.count ? withChunks(mesh.veil, mesh.interior?.veil) : null;
        buf.cull = mesh.cull?.count ? withChunks(mesh.cull, mesh.interior?.cull) : null;
        buf.portal = mesh.portal?.count ? withChunks(mesh.portal, null) : null;
        buf.under = mesh.under?.count ? upload(mesh.under, ["pos", "nrm", "col"]) : null;
        buf.mesh = mesh.count ? withChunks(mesh, mesh.interior?.m, true) : null;
        buf.floors = mesh.floors?.count ? upload(mesh.floors, ["pos", "uv", "col"]) : null;
        lightPlans = mesh.lightPlans || [];
        hasBooks = Boolean(mesh.bookRacks?.length);
        if (hasBooks && !books) books = createBookRenderer(gl, compile);
        books?.set(mesh.bookRacks);
        hasMarket = Boolean(mesh.marketStock?.chunks.length);
        if (hasMarket && !market) market = createMarketRenderer(gl,marketProgram);
        market?.set(mesh.marketStock);
        if (buf.floors) {
          buf.floors.batches = mesh.floors.batches;
          floorTexturesFor(buf.floors.batches);
        }
        buf.thin = mesh.thin?.count ? withChunks(mesh.thin, mesh.interior?.thin) : null;
        buf.glass = mesh.glass?.count ? withChunks(mesh.glass, mesh.interior?.glass) : null;
        buf.screen = mesh.screen?.count ? withChunks(mesh.screen, mesh.interior?.screen) : null;
        buf.haze = mesh.haze?.count ? withChunks(mesh.haze, mesh.interior?.haze) : null;
        mesh = null;
      }
      // 室内の頂点共有後は並べ替えない。Worker が範囲を添えた場合だけ視錐台を使う。
      if (insideSet) {
        freeInside();
        const d = inside;
        inside = null;
        insideSet = false;
        if (d) {
          const keys = ["pos", "nrm", "col"];
          const send=(part,reflect=false)=>!part?.count ? null :
            part.chunks ? withChunks(part,null,reflect) : upload(part,keys,reflect);
          bufIn.mesh = send(d,true);
          bufIn.floors = d.floors?.count ? upload(d.floors, ["pos", "uv", "col"]) : null;
          if (bufIn.floors) {
            bufIn.floors.batches = d.floors.batches;
            floorTexturesFor(bufIn.floors.batches);
          }
          for (const k of ["thin", "glass", "screen", "haze", "veil", "cull"]) bufIn[k]=send(d[k]);
          lightPlansIn = d.lightPlans || [];
          hasBooksIn = Boolean(d.bookRacks?.length);
          if (hasBooksIn && !booksIn) booksIn = createBookRenderer(gl, compile);
          booksIn?.set(d.bookRacks || []);
          hasMarketIn = Boolean(d.marketStock?.chunks.length);
          if (hasMarketIn && !marketIn) marketIn = createMarketRenderer(gl, marketProgram);
          marketIn?.set(d.marketStock); // 品物のない中に変わったら、前の品物のバッファを返す
        } else {
          lightPlansIn = [];
          hasBooksIn = false;
          booksIn?.set([]);
          hasMarketIn = false;
          marketIn?.set(null);
        }
      }
      if (floorsChanged) pruneFloorTextures();
      if (rib) {
        free(buf.rib, ["pos", "off"]);
        buf.rib = rib.count ? upload(rib, ["pos", "off"]) : null;
        rib = null;
      }
      const ws = map.transform.worldSize;
      const M = matrixFor(args.modelViewProjectionMatrix, ws, exaggeration);
      // いま描いた行列（描く座標 → クリップ座標）：目印（campus3dDebug.js）が 3D の点を画面へ・画面の点を光線へ直すのに使う
      layer.matrix = M;
      for (const [finish, { size, data }] of readyStamps) uploadFloorTexture(gl, size, data, floorTextures.get(finish));
      readyStamps.clear();
      const anyIn = bufIn.mesh || bufIn.floors || bufIn.glass || bufIn.veil || bufIn.cull || hasBooksIn || hasMarketIn;
      resolveMaterials();
      if (!buf.mesh && !buf.floors && !buf.thin && !buf.glass && !buf.screen && !buf.haze && !buf.veil && !buf.cull && !buf.rib && !buf.under && !anyIn) return;
      const enabled = [];
      // 天井の明かりの映り込み：全体の形（PC は全部の建物）と建物の中の形（スマホの近くの建物）の両方から
      const plans = lightPlansIn.length ? lightPlans.concat(lightPlansIn) : lightPlans;

      // 形（壁・段・橋）。手すり（thin）は奥行きを書かずに描く：段や壁には隠れるが、あとで描くルートの線を支柱で途切れさせない。
      // 穴あきの金属板（screen）・金網の網の面（haze）・ガラスの手すりの板（glass）は最後に半透明で重ねる（奥行きは書かない）
      // 詳細モードの殻（cull）は形と同じく奥行きを書く（中からは裏の面になって描かれない）。白い格子の手すり（veil）は半透明
      const cam = cameraOf(M);
      const clock=worldClock();
      const crossingDistance=cam?Math.hypot(cam[0]-junction[0],cam[1]-junction[1])/KXY:Infinity;
      const nearJunction=cam && crossingDistance<155 &&
        cam[2]>29 && cam[2]<92 && !globalThis.document?.hidden;
      // The walk launch sweeps over the entire campus for a few frames.
      // Keep distant rooms in base lighting while near the crossing. Never
      // skip geometry, restrict other starts or unload completed materials.
      const atCrossing=crossingStart && nearStationView(crossingDistance,cam?.[2],map);
      if(stationFloor && cam && !atCrossing && !pendingFloor){
        stationFloor=false;
        pendingFloor=floorJob();
        pollMaterials();
      }
      const signalTime=clock.time+(clock.speed===1 && signalOffset ? signalOffset() : 0);
      const phase=signals.update(signalTime,nearJunction?clock.speed:0);
      const motion=movePan(occupiedPan?.(),performance.now());
      if(motion?.moving)map.triggerRepaint();
      const planes = frustumOf(M);
      const lim = (typeof window !== "undefined" && window.__cbLimits) || drawLimits;
      if (buf.mesh) shadows?.update(sun,[buf.mesh,buf.cull,buf.thin]);
      if (buf.portal && map.terrain) punchPortals(buf.portal, M, planes);
      plaza.update(cam,floorTextures.has("takiConcrete"));
      library.update(cam,floorTextures.has("studdedRubber") || floorTextures.has("rubber"));
      const plan = cam && plans.find(p => insideLightPlan(p,cam));
      mirror.update(plan,M,buf.mesh,bufIn.mesh,1-night[0],cam,[books,booksIn],library);
      const supper=buf.floors?.batches.some(b=>b.supperSurvey) || bufIn.floors?.batches.some(b=>b.supperSurvey);
      dining.update(cam,floorTextures.has("speckle"),plan?.reading,M,planes,buf.mesh,bufIn.mesh,supper,sun,minute);
      storeMirror.update(plan,M,planes,buf.mesh,bufIn.mesh);
      // 天井のない平地の床（mesh.under）：地形を外しているとき（地面の下を歩くとき）だけ。ふだんは地形が床
      // 建物の中だけの形（bufIn）は、それぞれの段で全体の形のすぐあと（全体の形に中まで入れたときと同じ順）
      [[map.terrain ? null : buf.under, true, 1], [buf.floors, true, 1], [bufIn.floors, true, 1], [buf.mesh, true, 1], [bufIn.mesh, true, 1],
        [cam ? buf.cull : null, true, 1, true], [cam ? bufIn.cull : null, true, 1, true], [hasBooks ? books : null, true, 1], [hasBooksIn ? booksIn : null, true, 1],
        [hasMarket ? market : null, true, 1], [hasMarketIn ? marketIn : null, true, 1], [buf.thin, false, 1], [bufIn.thin, false, 1],
        [buf.screen, false, SCREEN_ALPHA], [bufIn.screen, false, SCREEN_ALPHA], [buf.veil, false, VEIL_ALPHA], [bufIn.veil, false, VEIL_ALPHA],
        [buf.haze, false, HAZE_ALPHA], [bufIn.haze, false, HAZE_ALPHA], [buf.glass, false, GLASS_ALPHA], [bufIn.glass, false, GLASS_ALPHA]].forEach(([b, writeDepth, alpha, culled]) => {
        if (!b) return;
        if (b === books || b === booksIn) { b.draw(M, cam, library, 1-night[0]); return; }
        if (b === market || b === marketIn) { b.draw(M, cam, skyColors?.()); return; }
        if (b === buf.floors || b === bufIn.floors) {
          gl.useProgram(floorProg.p);
          gl.uniformMatrix4fv(floorProg.loc("u_matrix"), false, M);
          gl.uniform1i(floorProg.loc("u_finish"), 0);
          spill.bind(floorProg,bulbs,night);
          plaza.bind(floorProg,night,true);
          library.bind(floorProg,true);
          mirror.bind(floorProg);
          if(gl.RG8)dining.bind(floorProg,true);
          storeMirror.bind(floorProg,true);
          paving.bind(floorProg,paverPages,paverGain,1/PER_M.e[0],1/PER_M.n[1]);
          gl.uniform3f(floorProg.loc("u_paverSun"),-(sun?.dx || 0),-(sun?.dy || 0),sun?.strength || 0);
          gl.uniform1f(floorProg.loc("u_courtAutumn"),courtLitter);
          gl.uniform3f(floorProg.loc("u_woodWeather"),woodWet,woodSnow,cloudDark);
          gl.uniform1f(floorProg.loc("u_patioWet"),woodWet);
          gl.uniform1i(floorProg.loc("u_ceilingLights"), plan ? 1 : 0);
          if(cam)gl.uniform3fv(floorProg.loc("u_eye"),cam);
          if (plan) {
            gl.activeTexture(gl.TEXTURE1);
            if (activeLightPlan !== plan) {
              const pixels = ceilingLightPixels(plan);
              reflectionTexture = uploadFloorTexture(gl, pixels.width, pixels.data, reflectionTexture || gl.createTexture());
              activeLightPlan = plan;
            }
            gl.bindTexture(gl.TEXTURE_2D, reflectionTexture);
            gl.uniform3f(floorProg.loc("u_lightMap"), plan.x, plan.y, 1/plan.span);
            gl.uniform3fv(floorProg.loc("u_lampHeights"),plan.heights);
            gl.uniform1f(floorProg.loc("u_floorZ"), plan.z);
          }
          gl.activeTexture(gl.TEXTURE0);
          gl.depthMask(true);
          const attrs = [bindAttr(floorProg, "a_pos", b.pos, 3), bindAttr(floorProg, "a_uv", b.uv, 2), bindAttr(floorProg, "a_color", b.col, 4)];
          for (const { finish, first, count } of b.batches) {
            gl.uniform1i(floorProg.loc("u_storeTile"),finish==="cvs" && plan?.store ? 1 : 0);
            gl.uniform1f(floorProg.loc("u_tokyu"),plan?.market ?
              (finish==="marketPlanks"?1:finish==="marketVinyl"?2:0) : 0);
            const sheen = finish === "cvs" ? 0.48 : finish === "rubber" ? 0.34 : finish === "studdedRubber" ? 0.24
              : finish === "marketVinyl" ? 0.24 : finish === "marketPlanks" ? 0.10 : 0;
            const hall=finish==="stationHallTile"?1:finish==="stationHallCeiling"?2:
              finish==="stationPlatformTile"?3:finish==="stationPlatformCeiling"?4:0;
            gl.uniform1f(floorProg.loc("u_hall"),hall);
            if(gl.RG8)gl.uniform1f(floorProg.loc("u_cafeFinish"),finish==="paving/campusAsphalt"?4:finish==="paving/arcadeBrick"?3:finish==="speckle"?1:
              finish==="terraceBoards" || finish==="terraceGrooves" || finish==="navy" || finish==="tile" ? 2:0);
            if(gl.RG8)gl.uniform1f(floorProg.loc("u_readingFinish"),finish==="studdedRubber"?3:finish==="herring"?2:(finish==="rubber" || finish==="libraryCarpet")?1:0);
            const plazaFinish=finish==="takiConcrete"?1:finish==="paleoak"?2:finish==="pine"?3:
              finish==="darkgravel"?5:finish==="takiRoofDeck"?6:finish==="lightDeck"?7:
              (finish===PLAZA_ATLAS || finish===HALL_ATLAS)?4:0;
            gl.uniform1f(floorProg.loc("u_plazaFinish"),plazaFinish);
            const sameHall=hall>0 && (hall>=3)===!!plan?.platform;
            gl.uniform1f(floorProg.loc("u_sheen"),plan?.hall ? (sameHall ? plan.unit : 0) : plan ? sheen : 0);
            gl.uniform1i(floorProg.loc("u_stamp"), pavingStampName(finish) ? 1 : 0);
            gl.bindTexture(gl.TEXTURE_2D, floorTextures.get(finish));
            gl.drawArrays(gl.TRIANGLES, first, count);
          }
          attrs.forEach((a) => gl.disableVertexAttribArray(a));
          gl.bindTexture(gl.TEXTURE_2D, null);
          if (plan && !plan.reading) {
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, null);
            gl.activeTexture(gl.TEXTURE0);
          }
          return;
        }
        // Do not join across culled chunks on an outdoor start. A few
        // hidden triangles can request a whole distant interior shader.
        const r=b.ch?chunkRanges(b.ch,planes,cam,KXY,lim,b.ranges,openAir && multi?0:3000):b.all;
        if(!r.length)return;
        if (alpha < 1) {
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        }
        gl.depthMask(writeDepth);
        if (b.index) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.index);
        renderRuns(gl,multi,b,r,!writeDepth || alpha<1,(family)=>{
          enabled.forEach((a) => a>=0 && gl.disableVertexAttribArray(a));
          enabled.length=0;
          if((openAir || southPass(family)) && baseProgram && !materialPrograms[family] && !pendingPrograms[family] &&
            (!atCrossing || !b.localMaterials || b.localMaterials.has(family))){
            prepareSurface(family);
            pollMaterials();
          }
          const prog=materialPrograms[family] || baseProgram;
          gl.useProgram(prog.p);
          gl.uniform3fv(prog.loc("u_season"),season);
          if(family===0)gl.uniform3f(prog.loc("u_signal"),phase[1],phase[2],phase[3]);
          gl.uniform4fv(prog.loc("u_hands"),hands);
          gl.uniform1f(prog.loc("u_wave"),performance.now()*.00091);
          if(family===0 || family===3 || family===ISHIKAWADAI)shadows?.bind(prog,sun);
          if(family===0 || family===7 || family===ISHIKAWADAI)gl.uniform3f(prog.loc("u_paverSun"),-(sun?.dx || 0),-(sun?.dy || 0),sun?.strength || 0);
          spill?.bind(prog,bulbs,night);
          if(family>=1 && family<=4)plaza.bind(prog,night);
          if(libraryPass(family)){library.bind(prog,false,plan);mirror.bindWall(prog);}
          if(family===7)dining.bind(prog);
          if(family===SOUTH_STORE||family===SOUTH_SALES)storeMirror.bind(prog);
          if(family===roomPrograms.hall && prog!==baseProgram)setPanUniforms(gl,prog,motion);
          gl.uniformMatrix4fv(prog.loc("u_matrix"),false,M);
          gl.uniform3fv(prog.loc("u_lightpos"),lt.pos);
          gl.uniform1f(prog.loc("u_lightintensity"),lt.intensity);
          gl.uniform3fv(prog.loc("u_lightcolor"),lt.color);
          gl.uniform1f(prog.loc("u_alpha"),alpha);
          if(cam)gl.uniform4f(prog.loc("u_metalEye"),cam[0],cam[1],cam[2],1/KXY);
          if(culled)gl.uniform3fv(prog.loc("u_cam"),cam);
          gl.uniform1f(prog.loc("u_kxy"),culled?1/KXY:0);
          enabled.push(bindAttr(prog,"a_pos",b.pos,3),bindAttr(prog,"a_normal",b.nrm,3),bindAttr(prog,"a_color",b.col,4));
        });
        gl.depthMask(true);
        enabled.forEach((a) => a >= 0 && gl.disableVertexAttribArray(a));
        enabled.length = 0;
      });

      shadows?.unbind();
      spill?.unbind();
      paving?.unbind();
      plaza.unbind();
      if(plan?.reading){
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D,null);
        gl.activeTexture(gl.TEXTURE0);
      }
      library.unbind();
      mirror.unbind();
      dining.unbind();
      storeMirror.unbind();
      if (buf.rib) {
        const z = map.getZoom();
        const perPx = MERC_SCALE / ws; // 1px がこちらの座標でいくつか
        gl.useProgram(ribbon.p);
        gl.uniformMatrix4fv(ribbon.loc("u_matrix"), false, M);
        enabled.push(bindAttr(ribbon, "a_pos", buf.rib.pos, 3), bindAttr(ribbon, "a_off", buf.rib.off, 2));
        const draw = (px, color) => {
          gl.uniform1f(ribbon.loc("u_half"), (px / 2) * perPx);
          gl.uniform4fv(ribbon.loc("u_color"), color);
          gl.drawArrays(gl.TRIANGLES, 0, buf.rib.count);
        };
        // 建物などの陰に入ったところは、半透明で透けて見せる
        gl.depthMask(false);
        gl.depthFunc(gl.GREATER);
        draw(route.width(z), route.color.map((v) => v * 0.45));
        // 手前に見えるところ：白い縁 → 青。どちらも奥行きは書かない（坂や階段で線が上り下りすると、つなぎ目で次の区間の縁が
        // 手前になり、青を隠して点線のように途切れるため。建物・段・地面には今までどおり隠れる）
        gl.depthFunc(gl.LEQUAL);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(-1, -4);
        draw(route.casing(z), route.casingColor);
        gl.polygonOffset(-2, -8);
        draw(route.width(z), route.color);
        gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.depthMask(true);
        enabled.forEach((a) => a >= 0 && gl.disableVertexAttribArray(a));
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
    },
  };
  // 形を差し替える（GL への転送は次に描くとき）
  layer.setFixtures = (lamps,ground) => {
    bulbs=fixtureLights(lamps,ground);
    map?.triggerRepaint();
  };
  layer.setPaverShade = (atlas,opacity) => {
    paverPages=atlas;
    paverGain=opacity;
    map?.triggerRepaint();
  };
  layer.setSun = (env) => {
    night=eveningLight(env);
    const {wet=0,snowCover=0,dark=0}=env.weather||{};
    if(woodWet!==wet || woodSnow!==snowCover || cloudDark!==dark){
      woodWet=wet;woodSnow=snowCover;cloudDark=dark;
      map?.triggerRepaint();
    }
    const nextMinute = Math.floor(Number(env.date)/60000);
    if(Number.isFinite(nextMinute) && nextMinute!==minute){
      minute=nextMinute;
      hands=clockHands(minute*60000);
      map?.triggerRepaint();
    }
    // The early yellow litter in the east court comes from cherry
    // trees. Zelkova have a later cycle and may still be entirely green.
    const cherry=env.plants?.cherry;
    courtLitter=cherry ? Math.max(cherry.litter||0,(cherry.autumn||0)*cherry.leaf*.848) : 0;
    const crown=env.plants?.zelkova;
    if(crown) season=[crown.leaf,crown.young||0,crown.autumn||0];
    const next=sunFrame(env);
    if (next.key!==sun?.key || next.strength!==sun?.strength) {
      sun=next;
      map?.triggerRepaint();
    }
  };
  layer.setMesh = (m) => {
    mesh = m;
    map?.triggerRepaint();
  };
  // 建物の中だけの形（buildMesh の onlyInside）を差し替える。null で消す（GL への転送は次に描くとき）
  layer.setInside = (m) => {
    inside = m;
    insideSet = true;
    map?.triggerRepaint();
  };
  layer.setDrawLimits = (l) => {
    drawLimits = { ...drawLimits, ...l };
    map?.triggerRepaint();
  };
  layer.setRibbons = (r) => {
    rib = r;
    map?.triggerRepaint();
  };
  // 光を差し替える（時刻の見え方）
  layer.setLight = (l) => {
    lt = lightState(l);
    map?.triggerRepaint();
  };
  return layer;
}

// ── 電車（campus3dTrains.js）。形は毎フレーム作り直す ──
export const TRAINS_LAYER_ID = "cb-trains";
// 建物と同じ光。u_alpha で薄くする（色はあらかじめ透明度を掛けた形で出す）
const VS_TRAIN = `
attribute vec3 a_pos;
attribute vec3 a_normal;
attribute vec4 a_color;
uniform mat4 u_matrix;
uniform vec3 u_lightpos;
uniform float u_lightintensity;
uniform vec3 u_lightcolor;
uniform float u_alpha;
varying vec4 v_color;
#ifdef CAR_METAL
${LIFT_EYE}
#endif
#ifdef ENTRY_DOOR
uniform vec4 u_entranceEye;
uniform float u_entryDay;
varying vec4 v_entrance;
${THREE_RAY}
${ONE_RAY}
${COURT_RAY}
${LIBRARY_GRID}
#endif
void main() {
  gl_Position = u_matrix * vec4(a_pos, 1.0);
  vec4 color = a_color;
  float colorvalue = color.r * 0.2126 + color.g * 0.7152 + color.b * 0.0722;
  color += vec4(0.03, 0.03, 0.03, 1.0);
  float directional = clamp(dot(a_normal, u_lightpos), 0.0, 1.0);
  directional = mix(1.0 - u_lightintensity, max(1.0 - colorvalue + u_lightintensity, 1.0), directional);
  // 窓あかり（色のアルファを 0.5 にした面）は光を受けず、そのままの明るさ
  vec3 lit = a_color.a < 0.75 ? a_color.rgb : clamp(color.rgb * directional * u_lightcolor, mix(vec3(0.0), vec3(0.3), 1.0 - u_lightcolor), vec3(1.0));
  v_color = vec4(lit * u_alpha, u_alpha);
#ifdef ENTRY_DOOR
  v_entrance=vec4(0.);
  float entryDay=u_entryDay<0.?smoothstep(.29,.832,u_lightcolor.r):u_entryDay;
  float tag=floor(a_color.a*255.+.5);
  ${CIRCLE_VERTEX}
  // South 5 entrance 2. Match the fixed panes in LECTURE_VERTEX,
  // including while both leaves are retracting behind the jambs.
  if(tag==${Math.round(LECTURE_PANE*255)}.){
    vec2 scale=vec2(1.,-.9966762)*u_entranceEye.w;
    vec2 north=vec2(.133506,.991048);
    vec2 plane=a_pos.xy*scale-vec2(64.188946,-266.402045);
    vec2 ray=(a_pos.xy-u_entranceEye.xy)*scale;
    float dz=a_pos.z-u_entranceEye.z;
    v_entrance=vec4(dot(plane,north),a_pos.z-31.05,dot(ray,north),dz);
    v_color=vec4(dot(-ray,vec2(north.y,-north.x)),entryDay,.0,-9.);
  }
  if(tag==8.){
    v_color.rgb*=mix(vec3(.706,.624,.498),vec3(.91,.904,.892),entryDay);
  }
  // Automatic pairs each side of the Honkan foyer. Preserve the view
  // vector as they move past the fixed panes of the screen.
  if(tag==7. && a_color.r>.99 && a_color.b>.99){
    vec2 sc=vec2(1.,-.9966762)*u_entranceEye.w;
    mat2 axes=mat2(.99097644,.13403617,-.13403617,.99097644);
    v_entrance=vec4(axes*(a_pos.xy*sc),a_pos.z,entryDay);
    v_color=vec4(axes*(u_entranceEye.xy*sc),u_entranceEye.z,-7.);
  }
  // Ground-floor automatic door in the library. Pack the same
  // coordinates used by the fixed panes into the two varyings.
  if(tag==4. && a_color.r>.99 && a_color.b>.99){
    vec2 scale=vec2(1.,-.9966762)*u_entranceEye.w;
    v_entrance=vec4(libStack(vec3(a_pos.xy*scale,a_pos.z)),entryDay);
    v_color=vec4(libStack(vec3(u_entranceEye.xy*scale,u_entranceEye.z)),-6.);
  }
  if(${[SIX_NORTH,TWO_EAST,EIGHT_NORTH,NINE_WEST,HOUSE_SOUTH].map(c=>`tag==${Math.round(c*255)}.`).join(" || ")}){
    vec3 eye=vec3((u_entranceEye.xy-a_pos.xy)*u_entranceEye.w,u_entranceEye.z-a_pos.z);
    float depth;
    v_entrance=courtRay(tag,vec3(a_pos.xy*u_entranceEye.w,a_pos.z),eye,a_normal,depth);
    v_color=vec4(depth,entryDay,tag,-5.);
  }
  if(abs(a_color.a*255.-168.5)<.75){
    vec3 eye=vec3((u_entranceEye.xy-a_pos.xy)*u_entranceEye.w,u_entranceEye.z-a_pos.z);
    float depth;
    v_entrance=oneRay(oneFrame(vec3(a_pos.xy*u_entranceEye.w,a_pos.z)),eye,a_normal,depth);
    v_color=vec4(depth,entryDay,0.,a_color.a*255.>168.5?-4.:-3.);
  }
  if(abs(a_color.a*255.-${Math.round(THREE_PANE*255)}.)<.25) {
    vec3 eye=vec3((u_entranceEye.xy-a_pos.xy)*u_entranceEye.w,u_entranceEye.z-a_pos.z);
    v_entrance=threeRay(vec3(a_pos.xy*u_entranceEye.w,a_pos.z),eye);
    v_color=vec4(threeDistance(eye),entryDay,0.,-2.);
  }
  if(abs(a_color.a*255.-3.)<.25 && a_color.b>.99)
    v_color=vec4(a_color.rg*2.55,.0,-1.);
#endif
#ifdef CAR_METAL
${LIFT_METAL_VERTEX}
#endif
}`;

/**
 * @param frame  ({ zoom, bounds }) => { surface, tunnel, glow, count }（いまの車両の形。surface は地上、tunnel はトンネルの中、
 *               glow は前照灯・尾灯・窓あかりのにじみ（GlowMesh）、count は走っている列車の数）
 */
export function createTrainsLayer({ light, exaggeration = 1, frame }) {
  let map = null;
  let gl = null;
  let prog = null;
  let glowProg = null;
  const glowBuf = {};
  let timer = 0;
  let xray = true; // トンネルの中の列車を地面ごしに透かして見せる（目の高さで歩くときは見せない）
  let rail=null;
  const bufs = {};
  let lastFrame = null; // 前に送った形。frame() が同じものを返したら送り直さない（スマホで歩くあいだは 1 秒に 20 回まで作る）
  let lt = lightState(light);
  const put = (key, data) => {
    if (!bufs[key]) bufs[key] = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bufs[key]);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    noteType(gl, bufs[key], data);
  };
  const bind = (key, name, size) => {
    const a = prog.att(name);
    if (a < 0) return -1;
    gl.bindBuffer(gl.ARRAY_BUFFER, bufs[key]);
    gl.enableVertexAttribArray(a);
    pointAttr(gl, a, size, bufs[key]);
    return a;
  };
  // 地図が止まっていても動かし続ける：走っている列車があれば 1 秒に 20 回、なければ 2 秒ごとに描き直す
  const later = (ms) => {
    if (timer) return;
    timer = setTimeout(() => {
      timer = 0;
      map?.triggerRepaint();
    }, ms);
  };
  return {
    id: TRAINS_LAYER_ID,
    type: "custom",
    renderingMode: "3d",
    // 光を差し替える（時刻の見え方）
    setLight(l) {
      lt = lightState(l);
      map?.triggerRepaint();
    },
    setXray(v) {
      xray = v;
      map?.triggerRepaint();
    },
    onAdd(m, g) {
      map = m;
      gl = g;
      prog = compile(gl, VS_TRAIN, FS_SOLID);
      try { rail=railRenderer(gl); } catch(err) { console.warn("[3D map] train detail:",err.message); }
      glowProg = compile(gl, VS_GLOW, FS_GLOW);
    },
    onRemove() {
      clearTimeout(timer);
      timer = 0;
      if (gl) {
        Object.values(bufs).forEach((b) => gl.deleteBuffer(b));
        rail?.dispose();
        rail=null;
        freeBufs(gl, glowBuf, GLOW_KEYS);
        if (prog) gl.deleteProgram(prog.p);
        if (glowProg) gl.deleteProgram(glowProg.p);
      }
      map = null;
    },
    render(g, args) {
      const b = map.getBounds();
      const M = matrixFor(args.modelViewProjectionMatrix, map.transform.worldSize, exaggeration);
      const eye=rail ? cameraOf(M) : null;
      const f = frame({ zoom: map.getZoom(), bounds: [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()],eye,xray });
      later(f?.count ? 50 : 2000);
      if (!f || (!f.surface.count && !f.tunnel.count && !f.vehicles?.length)) return;
      gl.useProgram(prog.p);
      gl.uniformMatrix4fv(prog.loc("u_matrix"), false, M);
      gl.uniform3fv(prog.loc("u_lightpos"), lt.pos);
      gl.uniform1f(prog.loc("u_lightintensity"), lt.intensity);
      gl.uniform3fv(prog.loc("u_lightcolor"), lt.color);
      const draw = (mesh, key, alpha) => {
        const on = [bind(key + "p", "a_pos", 3), bind(key + "n", "a_normal", 3), bind(key + "c", "a_color", 4)];
        gl.uniform1f(prog.loc("u_alpha"), alpha);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
        on.forEach((a) => a >= 0 && gl.disableVertexAttribArray(a));
      };
      const fresh = f !== lastFrame;
      lastFrame = f;
      if (fresh) {
        ["surface", "tunnel", "locator"].forEach((k) => {
          const mesh = f[k];
          if (!mesh?.count) return;
          put(k + "p", mesh.pos);
          put(k + "n", mesh.nrm);
          put(k + "c", mesh.col);
        });
      }
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      if (f.surface.count) draw(f.surface, "surface", 1);
      if (xray && f.locator?.count) {
        gl.depthMask(false);
        gl.depthFunc(gl.GREATER);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        draw(f.locator, "locator", 0.38);
        gl.depthFunc(gl.LEQUAL);
        gl.depthMask(true);
      }
      if (f.tunnel.count) draw(f.tunnel, "tunnel", 1);
      rail?.draw(f.vehicles,M,eye,lt,f.cabs);
      // 前照灯・尾灯のにじみと、線路に落ちる光（足し算）
      if (f.glow?.count) drawGlow(gl, glowProg, fresh ? uploadTo(gl, f.glow, GLOW_KEYS, glowBuf, gl.DYNAMIC_DRAW) : glowBuf, M, glowBasis(map), 1);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
    },
  };
}

// ── 自動ドアの板（campus3dDoors.js）。形は毎フレーム作り直す ──
export const DOORS_LAYER_ID = "cb-doors";
export const LIFT_LAYER_ID = "cb-lift"; // エレベーターのかご・扉（campus3dLift の liftMeshes を createDoorsLayer で）
/**
 * @param frame  () => { solid, glass }、その配列、または null。各組は独立して更新する。
 */
export function createDoorsLayer({ id = DOORS_LAYER_ID, light, exaggeration = 1, frame, environment }) {
  let map = null;
  let gl = null;
  let prog = null;
  let entryFilm = null, pollFilm = 0;
  const bufs = {};
  // 前に送った配列（key ごと）。同じ配列なら送り直さない（2026-11-17）：frame() は形が変わったときだけ新しい Mesh.result() を返し、
  // 変わらないフレームは同じものを返す。毎フレーム送っていて、エレベーター（31 万頂点）で 1 フレーム 12 MB、発車標で 6 MB だった。
  // 配列の中身を書きかえて使い回す形を渡すときは、新しい配列にすること
  const sent = {};
  let batchCount = 0;
  let lt = lightState(light);
  const put = (key, data) => {
    if (!bufs[key]) bufs[key] = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bufs[key]);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    noteType(gl, bufs[key], data);
  };
  const bind = (key, name, size) => {
    const a = prog.att(name);
    if (a < 0) return -1;
    gl.bindBuffer(gl.ARRAY_BUFFER, bufs[key]);
    gl.enableVertexAttribArray(a);
    pointAttr(gl, a, size, bufs[key]);
    return a;
  };
  return {
    id, // 自動ドア（cb-doors）と同じ描き方で、エレベーターのかご・扉（LIFT_LAYER_ID）も
    type: "custom",
    renderingMode: "3d",
    setLight(l) {
      lt = lightState(l);
      map?.triggerRepaint();
    },
    onAdd(m, g) {
      map = m;
      gl = g;
      if(id===DOORS_LAYER_ID || id===LIFT_LAYER_ID){
        const v=gl.RG8?"#version 300 es\n#define attribute in\n#define varying out\n":"";
        const f=gl.RG8?"#version 300 es\n#define varying in\n#define DERIVATIVES\nout highp vec4 outColor;\n":"";
        const lift=id===LIFT_LAYER_ID;
        const shader=lift?FS_LIFT_METAL:FS_ENTRY_DOOR;
        const mode=lift?"#define CAR_METAL\n":"#define ENTRY_DOOR\n";
        const vs=v+mode+VS_TRAIN, fs=f+(gl.RG8?shader.replaceAll("gl_FragColor","outColor"):shader);
        if(!lift && gl.getExtension?.("KHR_parallel_shader_compile")){
          // Cold-linking the glass synchronously here blocked the first
          // outdoor frame. Draw the same moving leaves with their vertex
          // colours until the driver's full reflection program is ready.
          prog=compile(gl,VS_TRAIN,FS_SOLID);
          entryFilm=linkProgram(gl,vs,fs);
        }else prog=compile(gl,vs,fs);
      }else prog=compile(gl,VS_TRAIN,FS_SOLID);
    },
    onRemove() {
      clearTimeout(pollFilm);
      pollFilm=0;
      entryFilm?.cancel();
      entryFilm=null;
      if (gl) {
        Object.values(bufs).forEach((b) => gl.deleteBuffer(b));
        Object.keys(bufs).forEach((k) => delete bufs[k]);
        Object.keys(sent).forEach((k) => delete sent[k]);
        if (prog) gl.deleteProgram(prog.p);
        prog=null;
      }
      map = null;
    },
    render(g, args) {
      const f = frame();
      const batches = f ? (Array.isArray(f) ? f : [f]) : [];
      for (let i = batches.length; i < batchCount; i++) {
        for (const kind of ["s", "g"]) {
          const key = kind + i;
          delete sent[key];
          for (const attr of ["p", "n", "c"]) {
            if (bufs[key + attr]) gl.deleteBuffer(bufs[key + attr]);
            delete bufs[key + attr];
          }
        }
      }
      batchCount = batches.length;
      if (!batches.some(batch => batch.solid.count || batch.glass.count)) return;
      if(entryFilm){
        if(entryFilm.ready()){
          const job=entryFilm;
          entryFilm=null;
          try{
            const next=job.finish();
            gl.deleteProgram(prog.p);
            prog=next;
          }catch(err){console.warn("[3D map] entry glass:",err?.message || err);}
        }else if(!pollFilm){
          pollFilm=setTimeout(()=>{pollFilm=0;map?.triggerRepaint();},80);
        }
      }
      const M = matrixFor(args.modelViewProjectionMatrix, map.transform.worldSize, exaggeration);
      gl.useProgram(prog.p);
      if(id===LIFT_LAYER_ID)gl.uniform3fv(prog.loc("u_liftEye"),cameraOf(M)||[0,0,0]);
      if(id===DOORS_LAYER_ID){
        const eye=cameraOf(M);
        // Match the fixed sidelights in the building pass. The red
        // channel of the map light stays bright even after sunset.
        const env=environment?.();
        gl.uniform1f(prog.loc("u_entryDay"),env?.sun?1-eveningLight(env)[0]:-1);
        if(eye)gl.uniform4f(prog.loc("u_entranceEye"),eye[0],eye[1],eye[2],1/Math.hypot(...PER_M.e));
      }
      gl.uniformMatrix4fv(prog.loc("u_matrix"), false, M);
      gl.uniform3fv(prog.loc("u_lightpos"), lt.pos);
      gl.uniform1f(prog.loc("u_lightintensity"), lt.intensity);
      gl.uniform3fv(prog.loc("u_lightcolor"), lt.color);
      const draw = (mesh, key, alpha) => {
        if (sent[key] !== mesh.pos) {
          put(key + "p", mesh.pos);
          put(key + "n", mesh.nrm);
          put(key + "c", mesh.col);
          sent[key] = mesh.pos;
        }
        const on = [bind(key + "p", "a_pos", 3), bind(key + "n", "a_normal", 3), bind(key + "c", "a_color", 4)];
        gl.uniform1f(prog.loc("u_alpha"), alpha);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
        on.forEach((a) => a >= 0 && gl.disableVertexAttribArray(a));
      };
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      for (const [i, batch] of batches.entries()) if (batch.solid.count) draw(batch.solid, "s" + i, 1);
      // ガラスは半透明で重ねる（奥行きは書かない。建物のガラスと同じ濃さ）
      if (batches.some(batch => batch.glass.count)) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        for (const [i, batch] of batches.entries()) if (batch.glass.count) draw(batch.glass, "g" + i, GLASS_ALPHA);
        gl.depthMask(true);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
    },
  };
}

// ── 夜の街灯（campus3dLamps.js）：柱・腕・灯具と、灯具の光のにじみ。道に落ちる光の輪は地形に貼る画像（CampusMap3D）──
export const LIGHTS_LAYER_ID = "cb-lights";
const POLE_ZOOM = 18; // 柱はこれより寄ったときだけ描く（細いので、引くとちらつく）

export function createLightsLayer({ light, exaggeration = 1 }) {
  let map = null;
  let gl = null;
  let solid = null;
  let glowProg = null;
  let pending = null;
  const buf = { solid: null, glow: null };
  let glow = 0;
  let lt = lightState(light);
  const layer = {
    id: LIGHTS_LAYER_ID,
    type: "custom",
    renderingMode: "3d",
    onAdd(m, g) {
      map = m;
      gl = g;
      solid = compile(gl, VS_LAMP, FS_SOLID);
      glowProg = compile(gl, VS_GLOW, FS_GLOW);
    },
    onRemove() {
      if (gl) {
        freeBufs(gl, buf.solid, SOLID_KEYS);
        freeBufs(gl, buf.glow, GLOW_KEYS);
        if (solid) gl.deleteProgram(solid.p);
        if (glowProg) gl.deleteProgram(glowProg.p);
      }
      buf.solid = null;
      buf.glow = null;
      map = null;
    },
    render(g, args) {
      if (pending) {
        freeBufs(gl, buf.solid, SOLID_KEYS);
        freeBufs(gl, buf.glow, GLOW_KEYS);
        buf.solid = pending.solid.count ? uploadTo(gl, pending.solid, SOLID_KEYS) : null;
        buf.glow = pending.glow.count ? uploadTo(gl, pending.glow, GLOW_KEYS) : null;
        pending = null;
      }
      const poles = buf.solid && map.getZoom() >= POLE_ZOOM;
      const glows = buf.glow && glow > 0.01;
      if (!poles && !glows) return;
      const M = matrixFor(args.modelViewProjectionMatrix, map.transform.worldSize, exaggeration);
      if (poles) {
        gl.useProgram(solid.p);
        gl.uniformMatrix4fv(solid.loc("u_matrix"), false, M);
        gl.uniform3fv(solid.loc("u_lightpos"), lt.pos);
        gl.uniform1f(solid.loc("u_lightintensity"), lt.intensity);
        gl.uniform3fv(solid.loc("u_lightcolor"), lt.color);
        gl.uniform1f(solid.loc("u_glow"), glow);
        gl.depthFunc(gl.LEQUAL);
        gl.depthMask(true);
        drawBufs(gl, solid, buf.solid, SOLID_KEYS);
      }
      if (glows) drawGlow(gl, glowProg, buf.glow, M, glowBasis(map), glow);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
    },
  };
  // 街灯の形を差し替える（lampMesh の結果。GL への転送は次に描くとき）
  layer.setLamps = (m) => {
    pending = m;
    map?.triggerRepaint();
  };
  // 夜の明るさ（0〜1。campus3dSky.js の lookFor の lamp）
  layer.setGlow = (v) => {
    glow = v;
    map?.triggerRepaint();
  };
  layer.setLight = (l) => {
    lt = lightState(l);
    map?.triggerRepaint();
  };
  return layer;
}

// ── 乗り物（campus3dVehicles・campus3dVehicleMesh：自転車・車・ドローン。歩いて見るあいだだけ。2026-11-17）──
// 形は群ごと（campus3dVehicleMesh の vehicleFrameMeshes）：止めてある乗り物（park）は版が変わったときだけ GPU へ送る。動いているもの（move、ver: null）は毎フレーム送る
export const VEHICLES_LAYER_ID = "cb-vehicles";
const VS_VEHICLE = `
attribute vec3 a_pos, a_normal;
attribute vec4 a_color;
uniform mat4 u_matrix;
uniform vec4 u_eye;
varying vec3 v_normal, v_view;
varying vec4 v_paint;
void main(){
  gl_Position = u_matrix * vec4(a_pos,1.);
  v_normal = a_normal;
  v_view = vec3((u_eye.xy-a_pos.xy)*u_eye.w,u_eye.z-a_pos.z);
  v_paint = a_color;
}`;
const FS_VEHICLE = `
precision highp float;
varying vec3 v_normal,v_view;
varying vec4 v_paint;
uniform vec3 u_lightpos,u_lightcolor;
uniform float u_lightintensity,u_alpha;
void main(){
  vec3 n=normalize(v_normal), eye=normalize(v_view), sun=normalize(u_lightpos);
  float diffuse=max(0.,dot(n,sun));
  float level=mix(1.-u_lightintensity,1.10,diffuse);
  vec3 base=v_paint.rgb, lit=(base+.015)*level*u_lightcolor;
  float material=v_paint.a, opacity=u_alpha;
  if(material<.40){
    lit=base; opacity=material;
  } else if(material<.75){
    lit=base;
  } else if(material<.97){
    // Alpha tags distinguish machined alloy, clear-coated paint and glazing.
    vec3 reflection=reflect(-eye,n);
    float sky=smoothstep(-.23,.56,reflection.z);
    float fresnel=pow(1.-clamp(abs(dot(n,eye)),0.,1.),3.);
    float streak=exp(-8.*abs(reflection.z-.14));
    vec3 env=mix(vec3(.105,.126,.13),vec3(.49,.67,.83),sky)+vec3(.20)*streak;
    float spec=pow(max(0.,dot(reflection,sun)),material<.83?32.:68.);
    if(material>.90) lit=mix(base*.68,env,.46+.41*fresnel)*u_lightcolor;
    else lit+=env*(material<.83?.30:.085+.18*fresnel)*u_lightcolor;
    lit+=vec3(1.,.91,.78)*spec*(.18+.54*u_lightintensity)*u_lightcolor;
  }
  gl_FragColor=vec4(clamp(lit,0.,1.)*opacity,opacity);
}`;
const VEH_GLASS_ALPHA = 0.8; // 車の窓（濃い色のガラス。中の座席・運転する人がうっすら見える）
const VEH_SCREEN_ALPHA = 0.32; // 前かごの網・回っている羽根
/**
 * @param frame  () => { groups: [{ id, ver（null なら毎フレーム送る）, solid, glass, screen（Mesh の結果と同じ形）, glow（GlowMesh の結果） }] } か null。
 *               群のない { solid, glass, screen, glow } も受ける（毎フレーム送る）
 */
// id：同じ描き方で別の層を作るとき（バーチャルキャンパスのほかの人 cb-peers）。onMatrix(M, canvas)：描く前に、その回の行列を知らせる
// （名前の札を画面の位置へ置くため。形がない回は呼ばない）
export function createVehiclesLayer({ light, exaggeration = 1, frame, id = VEHICLES_LAYER_ID, onMatrix = null }) {
  let map = null;
  let gl = null;
  let prog = null;
  let glowProg = null;
  let coupe = null;
  const bufs = {};
  const sent = {}; // バッファの名前 → GPU にある形の版（同じ版なら送らない）
  const glowBufs = {}; // 群 → 光のにじみのバッファ
  let lt = lightState(light);
  const put = (key, data) => {
    if (!bufs[key]) bufs[key] = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bufs[key]);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    noteType(gl, bufs[key], data);
  };
  const bind = (key, name, size) => {
    const a = prog.att(name);
    if (a < 0) return -1;
    gl.bindBuffer(gl.ARRAY_BUFFER, bufs[key]);
    gl.enableVertexAttribArray(a);
    pointAttr(gl, a, size, bufs[key]);
    return a;
  };
  return {
    id,
    type: "custom",
    renderingMode: "3d",
    setLight(l) {
      lt = lightState(l);
      map?.triggerRepaint();
    },
    onAdd(m, g) {
      map = m;
      gl = g;
      prog = compile(gl, VS_VEHICLE, FS_VEHICLE);
      glowProg = compile(gl, VS_GLOW, FS_GLOW);
      coupe = createCoupeRenderer(gl,compile,()=>map?.triggerRepaint());
    },
    onRemove() {
      coupe?.dispose();coupe=null;
      if (gl) {
        Object.values(bufs).forEach((b) => gl.deleteBuffer(b));
        Object.values(glowBufs).forEach((b) => freeBufs(gl, b, GLOW_KEYS));
        if (prog) gl.deleteProgram(prog.p);
        if (glowProg) gl.deleteProgram(glowProg.p);
      }
      for (const o of [bufs, sent, glowBufs]) for (const k of Object.keys(o)) delete o[k]; // 次に足されたときは作り直して送る
      map = null;
    },
    render(g, args) {
      const detailedCar = coupe.ready;
      const f = frame(detailedCar);
      const groups =(f?.groups || (f ? [{ id: "all", ver: null, ...f }] : [])).filter((G) => G.solid.count || G.glass.count || G.screen.count || G.glow?.count || G.cars?.length);
      if (!groups.length) return;
      const M = matrixFor(args.modelViewProjectionMatrix, map.transform.worldSize, exaggeration);
      if (onMatrix) onMatrix(M, map.getCanvas());
      gl.useProgram(prog.p);
      const eye = cameraOf(M);
      if (eye) gl.uniform4f(prog.loc("u_eye"), eye[0], eye[1], eye[2], 1 / Math.hypot(...PER_M.e));
      gl.uniformMatrix4fv(prog.loc("u_matrix"), false, M);
      gl.uniform3fv(prog.loc("u_lightpos"), lt.pos);
      gl.uniform1f(prog.loc("u_lightintensity"), lt.intensity);
      gl.uniform3fv(prog.loc("u_lightcolor"), lt.color);
      const draw = (G, part, alpha) => {
        const mesh = G[part];
        if (!mesh?.count) return;
        const key = G.id + ":" + part;
        // 同じ版の形はもう GPU にある（止めてある乗り物）。ver が null の群（動いているもの）は毎フレーム送る
        if (G.ver == null || sent[key] !== G.ver) {
          put(key + "p", mesh.pos);
          put(key + "n", mesh.nrm);
          put(key + "c", mesh.col);
          sent[key] = G.ver;
        }
        const on = [bind(key + "p", "a_pos", 3), bind(key + "n", "a_normal", 3), bind(key + "c", "a_color", 4)];
        gl.uniform1f(prog.loc("u_alpha"), alpha);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
        on.forEach((a) => a >= 0 && gl.disableVertexAttribArray(a));
      };
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      for (const G of groups) draw(G, "solid", 1);
      const cars=groups.flatMap(G=>G.cars||[]);
      if(cars.length){
        if(detailedCar){coupe.draw(cars,M,eye,lt);gl.useProgram(prog.p);}
        else coupe.prepare();
      }
      // 網・回る羽根・窓は半透明で重ねる（奥行きは書かない）
      if (groups.some((G) => G.screen.count || G.glass.count)) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        for (const G of groups) draw(G, "screen", VEH_SCREEN_ALPHA);
        for (const G of groups) draw(G, "glass", VEH_GLASS_ALPHA);
        gl.depthMask(true);
      }
      // 前照灯・尾灯・ドローンの灯のにじみと、地面に落ちる光（足し算。灯は乗っているもの・ドローンだけ）
      for (const G of groups) if (G.glow?.count) drawGlow(gl, glowProg, uploadTo(gl, G.glow, GLOW_KEYS, (glowBufs[G.id] ||= {}), gl.DYNAMIC_DRAW), M, glowBasis(map), 1);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
    },
  };
}
