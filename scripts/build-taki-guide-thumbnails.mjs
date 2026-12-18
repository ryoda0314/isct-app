// Run after build-taki-preview.mjs if the building geometry changes.
import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";
import * as THREE from "three";
import sharp from "sharp";
import { TAKI_GUIDE_STOPS } from "../campus-sns/takiPlazaGuide.js";
import { softwareRenderer, readPlazaGeometry } from "../campus-sns/takiPlazaPreview.js";
import { finePlaza } from "../campus-sns/takiPlazaDetails.js";

const map = new URL("../public/map-3d/", import.meta.url);
const output = new URL("taki-guide/", map);
await mkdir(output, { recursive: true });
const ply = gunzipSync(await readFile(new URL("taki-preview/plaza.ply.gz", map)));
const geometry = readPlazaGeometry(ply.buffer.slice(ply.byteOffset, ply.byteOffset + ply.byteLength));
const detail=gunzipSync(await readFile(new URL("taki-preview/details.bin",map)));
const mesh = new THREE.Mesh(finePlaza(geometry,detail.buffer.slice(detail.byteOffset,detail.byteOffset+detail.byteLength)));

const width = 320, height = 160, supersampling = 3;
let rgba;
const ctx = {
  createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  putImageData: pixels => { rgba = pixels.data; },
};
const canvas = { getContext: () => ctx };
const renderer = softwareRenderer(canvas);
renderer.resize(width, height, supersampling);

for (const { id, camera: pose, story } of TAKI_GUIDE_STOPS) {
  let camera;
  if (id === "overview") {
    const halfWidth = 55, halfHeight = halfWidth * height / width;
    camera = new THREE.OrthographicCamera(-halfWidth, halfWidth, halfHeight, -halfHeight, 0.1, 2000);
    const { yaw, tilt } = pose;
    const target = new THREE.Vector3(...pose.target);
    camera.position.set(Math.sin(yaw)*Math.cos(tilt), Math.sin(tilt), Math.cos(yaw)*Math.cos(tilt));
    camera.position.multiplyScalar(800).add(target);
    camera.lookAt(target);
  } else {
    const arrival = story.shots.at(-1);
    camera = new THREE.PerspectiveCamera(arrival.fov ?? 68, width / height, 0.05, 300);
    camera.position.fromArray(arrival.eye);
    camera.lookAt(new THREE.Vector3(...arrival.look));
  }
  camera.updateMatrixWorld();
  renderer.draw(mesh, camera, Infinity);
  await sharp(Buffer.from(rgba), {
    raw: { width: canvas.width, height: canvas.height, channels: 4 },
  }).flatten({ background: id === "overview" ? "#eeeee6" : "#d4e3e6" }).resize(width, height).webp({ quality: 90 })
    .toFile(fileURLToPath(new URL(id + ".webp", output)));
}
