/**
 * Institute of Science Tokyo (東京科学大学) — Ookayama Campus 3D Digital Twin
 * Main WebGL Engine, IBL Environment, Post-Processing Bloom, Raycasting & Render Loop
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import { BUILDINGS } from './data/campusData.js';
import { createAtmosphericSky } from './shaders/skyShader.js';
import { createProceduralTextureLibrary } from './textures/proceduralTextures.js';
import { buildCampusWorld } from './builders/campusWorld.js';
import { createPathfinderSystem } from './systems/pathfinder.js';
import { createCameraController } from './systems/cameraController.js';
import { createHudController } from './ui/hudController.js';

const container = document.getElementById('canvas-container');
const loadingEl = document.getElementById('loading-overlay');

// 1. WebGL Renderer with Physically-Correct Lighting & ACES Filmic Tone Mapping
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
container.appendChild(renderer.domElement);

// 2. Scene & Subtle IBL Reflection Environment (makes stainless cylinder, glass & EEI solar panels shine!)
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
scene.environment = envRT.texture;
scene.environmentIntensity = 0.42;

const camera = new THREE.PerspectiveCamera(
  46,
  window.innerWidth / window.innerHeight,
  0.5,
  4500
);

// 3. Post-Processing Pipeline (RenderPass -> Dynamic UnrealBloom -> ACES OutputPass)
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.22, // strength (dynamically scaled higher at night & X-ray!)
  0.55, // radius
  0.86  // threshold
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// 4. Build Atmospheric Sky, Procedural PBR Textures, Full Campus World & Pathfinder
const sky = createAtmosphericSky(scene);
const texLib = createProceduralTextureLibrary();
const world = buildCampusWorld(scene, texLib);
const pathfinder = createPathfinderSystem(scene);

// Application Interactive State
const state = {
  hour: 10.4,            // Crisp late-morning spring sunlight on Main Bldg & Cherry Blossoms
  autoTime: false,
  season: 'spring',      // 'spring' | 'summer' | 'autumn' | 'winter'
  visualMode: 'normal',  // 'normal' | 'district' | 'clay'
  districtFilter: 'all',
  showContours: false,
  showHeatmap: false,
  xrayMode: false,
  showLabels: true,
  showLiving: true,
  showParticles: true,
};

let hud = null;

const cameraCtrl = createCameraController(camera, renderer.domElement, {
  onModeChange: (m) => hud && hud.onModeChange(m),
  onTourStopChange: (stop, idx, total) => hud && hud.onTourStopChange(stop, idx, total),
  onWalkTelemetry: (data) => hud && hud.onWalkTelemetry(data),
});

function syncEnvironmentState() {
  const seasonIdx = { spring: 0, summer: 1, autumn: 2, winter: 3 }[state.season] ?? 0;
  const u = world.terrain.material.userData.uniforms;
  u.uSeason.value = seasonIdx;
  u.uShowContours.value = state.showContours ? 1.0 : 0.0;
  u.uShowHeatmap.value = state.showHeatmap ? 1.0 : 0.0;
  u.uXRayMode.value = state.xrayMode ? 1.0 : 0.0;
  u.uClayMode.value = state.visualMode === 'clay' ? 1.0 : 0.0;

  world.trees.setSeason(state.season, state.visualMode === 'clay');
  world.particles.setSeason(state.season);
}

hud = createHudController({
  camera,
  cameraCtrl,
  world,
  pathfinder,
  renderer,
  state,
  onStateChange: syncEnvironmentState,
});

syncEnvironmentState();

// 5. Crisp Raycasting (Hover & Click Selection without firing during Orbit drag)
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };
let lastHoverId = null;

renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (cameraCtrl.getMode() === 'walk') return;
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(world.clickableMeshes, false);
  const hitId = hits.length > 0 ? hits[0].object.userData.buildingId : null;

  if (hitId !== lastHoverId) {
    lastHoverId = hitId;
    world.setHoveredBuilding(hitId);
    renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
  }
  const b = hitId ? BUILDINGS.find((x) => x.id === hitId) : null;
  hud.updateHoverTooltip(b, e.clientX, e.clientY);
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (cameraCtrl.getMode() !== 'orbit') return;
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 5) return;

  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(world.clickableMeshes, false);
  if (hits.length > 0) {
    const id = hits[0].object.userData.buildingId;
    const b = BUILDINGS.find((x) => x.id === id);
    if (b) {
      hud.showBuildingInspector(b);
      cameraCtrl.focusBuilding(b);
    }
  }
});

// 6. Responsive Resize Handling
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
});

// 7. Main High-FPS Animation Loop
const clock = new THREE.Clock();
let frameCount = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  if (state.autoTime) {
    state.hour = (state.hour + dt * 1.15) % 24;
  }

  const clayMode = state.visualMode === 'clay';
  const { solar, nightFactor, sunsetFactor } = sky.update(state.hour, state.season, elapsed, clayMode);

  // Tune IBL & Bloom dynamically for crisp daylight vs. luminous Tokyo nights & X-Ray blueprint
  scene.environmentIntensity = clayMode ? 0.55 : THREE.MathUtils.lerp(0.45, 0.16, nightFactor);
  bloomPass.strength = state.xrayMode
    ? 0.52
    : clayMode
    ? 0.06
    : THREE.MathUtils.lerp(0.16, 0.52, nightFactor) + sunsetFactor * 0.14;
  bloomPass.threshold = state.xrayMode ? 0.65 : THREE.MathUtils.lerp(0.92, 0.68, nightFactor);

  world.terrain.material.userData.uniforms.uTime.value = elapsed;
  world.updateLighting(nightFactor, sunsetFactor, state.xrayMode, elapsed);
  world.railway.updateTrains(dt, state.showLiving, state.xrayMode);
  world.living.updateLiving(dt, elapsed, nightFactor, state.showLiving);
  world.particles.update(dt, elapsed, state.showParticles, clayMode);
  pathfinder.update(elapsed);
  cameraCtrl.update(dt);

  composer.render();

  hud.updateLabels();
  if (frameCount % 2 === 0) {
    hud.updateMinimap();
    hud.updateSolarHUD(solar);
  }
  frameCount++;
}

// Expose automation/inspection handle for clean verification
window.__OOKAYAMA_APP__ = {
  state,
  syncEnvironmentState,
  world,
  cameraCtrl,
  pathfinder,
  hud,
  setView(pos, target) {
    cameraCtrl.setMode('orbit');
    camera.position.set(...pos);
    cameraCtrl.controls.target.set(...target);
    cameraCtrl.controls.update();
  },
  applyState(patch) {
    Object.assign(state, patch);
    if (patch.visualMode !== undefined || patch.districtFilter !== undefined || patch.xrayMode !== undefined) {
      world.applyBuildingMaterials(state.visualMode, state.districtFilter, state.xrayMode);
    }
    syncEnvironmentState();
    hud.syncControlsFromState();
  },
};

// Start loop & fade out splash cleanly
animate();
requestAnimationFrame(() => {
  loadingEl.classList.add('fade-out');
  setTimeout(() => loadingEl.remove(), 650);
});
