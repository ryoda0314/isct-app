/**
 * Institute of Science Tokyo — Ookayama Campus 3D Digital Twin
 * Main WebGL Orchestrator, Post-Processing (UnrealBloom + ACESFilmic),
 * Raycasting Inspector & Real-Time Simulation Loop
 */
import './styles/main.css';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import terrainData from './data/terrain-dem.json';
import campusData from './data/campus-data.json';
import contextBuildings from './data/context-buildings.json';

import { MaterialLibrary } from './engine/proceduralTextures.js';
import { AtmosphereSystem } from './engine/atmosphere.js';
import { TerrainSystem } from './engine/terrain.js';
import { BuildingSystem, AREA_LABELS } from './engine/buildings.js';
import { FoliageAndPropsSystem } from './engine/foliageAndProps.js';
import { LivingCampusSystem } from './engine/livingCampus.js';
import { SeasonalParticles } from './engine/particles.js';
import { NavigationSystem } from './engine/navigation.js';
import { CameraController } from './engine/cameraController.js';
import { RadarMinimap } from './ui/minimap.js';
import { HudController } from './ui/hudController.js';

class ScienceTokyo3DApp {
  constructor() {
    this.campusData = campusData;
    this.hour = 15.15;
    this.season = 'spring';
    this.timePlaying = false;
    this.xrayEnabled = false;
    this.xrayCurrent = 0;
    this.contoursEnabled = false;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2(-99, -99);
    this.pointerDownPos = { x: 0, y: 0 };

    this.init();
  }

  setProgress(pct, msg) {
    const bar = document.getElementById('loader-bar-fill');
    const st = document.getElementById('loader-status');
    if (bar) bar.style.width = `${pct}%`;
    if (st) st.textContent = msg;
  }

  async init() {
    const container = document.getElementById('canvas-container');
    this.setProgress(15, 'WebGL2 レンダラー＆大気散乱シェーダーを初期化中...');

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    container.appendChild(this.renderer.domElement);

    // Scene & Camera
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.8, 4500);

    // Post-processing Composer (UnrealBloom for glowing night labs, streetlamps & A* energy path)
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.22,  // subtle refined bloom strength
      0.45,  // radius
      0.86   // threshold (preserves crisp daylight architecture)
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    await this.nextFrame();
    this.setProgress(32, '国土地理院 5m 航空レーザー測量 DEM 地形を生成中...');
    this.materials = new MaterialLibrary();
    this.atmosphere = new AtmosphereSystem(this.scene);
    this.terrain = new TerrainSystem(this.scene, terrainData, campusData);

    await this.nextFrame();
    this.setProgress(54, '14大名建築 ＆ 全115棟・周辺4,116棟の3D建築群を造形中...');
    this.buildings = new BuildingSystem(this.scene, this.terrain, this.materials, campusData, contextBuildings);

    await this.nextFrame();
    this.setProgress(74, '本館前桜並木・四季パーティクル・東急大井町線を配置中...');
    this.foliage = new FoliageAndPropsSystem(this.scene, this.terrain, campusData, this.materials);
    this.living = new LivingCampusSystem(this.scene, this.terrain, campusData);
    this.particles = new SeasonalParticles(this.scene);

    await this.nextFrame();
    this.setProgress(90, 'A* 3D経路グラフ・地下透視モデル・UIを接続中...');
    this.nav = new NavigationSystem(this.scene, this.terrain, campusData);
    this.cameraCtrl = new CameraController(this.camera, this.renderer.domElement, this.terrain, this.buildings);
    this.hud = new HudController(this);
    this.minimap = new RadarMinimap(
      document.getElementById('minimap-canvas'),
      campusData,
      this.terrain,
      (wx, wz) => {
        const gy = this.terrain.sampleY(wx, wz);
        this.cameraCtrl.setMode('orbit');
        this.hud.syncModeButtons('orbit');
        this.cameraCtrl.flyTo(
          new THREE.Vector3(wx + 95, gy + 115, wz - 95),
          new THREE.Vector3(wx, gy + 10, wz),
          0.95
        );
      }
    );

    this.cameraCtrl.onTourStepChange = (idx, stop) => this.hud.updateTourCard(idx, stop);
    this.cameraCtrl.onRequestMode = (m) => this.hud.switchMode(m);

    this.setTimeOfDay(this.hour);
    this.setSeason(this.season);
    this.bindInteractionEvents();

    this.setProgress(100, '起動完了 — Science Tokyo Ookayama Campus');
    setTimeout(() => {
      document.getElementById('loading-screen')?.classList.add('fade-out');
    }, 260);

    this.clock = new THREE.Clock();
    this.telemetryAccum = 0;
    this.animate();
  }

  nextFrame() {
    return new Promise((resolve) => requestAnimationFrame(resolve));
  }

  bindInteractionEvents() {
    const dom = this.renderer.domElement;
    const tooltip = document.getElementById('hover-tooltip');

    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.composer.setSize(w, h);
    });

    dom.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    dom.addEventListener('pointermove', (e) => {
      if (this.cameraCtrl.mode === 'walk') {
        tooltip.classList.add('hidden');
        return;
      }
      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.buildings.pickableMeshes, false);
      if (hits.length > 0) {
        const bId = hits[0].object.userData.buildingId;
        const entry = this.buildings.getEntry(bId);
        if (entry) {
          this.buildings.setHovered(bId);
          dom.style.cursor = 'pointer';
          document.getElementById('tooltip-area').textContent = AREA_LABELS[this.hud.lang][entry.data.area] || entry.data.area;
          document.getElementById('tooltip-name').textContent = this.hud.lang === 'en' ? entry.data.nameEn : entry.data.name;
          document.getElementById('tooltip-sub').textContent =
            entry.data.nickname || `${entry.data.levels}F · ELV ${entry.data.groundElev.toFixed(1)}m`;
          tooltip.style.left = `${e.clientX}px`;
          tooltip.style.top = `${e.clientY}px`;
          tooltip.classList.remove('hidden');
          return;
        }
      }
      this.buildings.setHovered(null);
      dom.style.cursor = 'grab';
      tooltip.classList.add('hidden');
    });

    dom.addEventListener('pointerup', (e) => {
      if (this.cameraCtrl.mode === 'walk') return;
      const moved = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (moved > 5) return; // Ignore orbit drag

      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.buildings.pickableMeshes, false);
      if (hits.length > 0) {
        const bId = hits[0].object.userData.buildingId;
        if (bId) this.selectBuilding(bId, true);
      }
    });
  }

  selectBuilding(id, fly = true) {
    const entry = this.buildings.getEntry(id);
    if (!entry) return;
    this.buildings.setSelected(id);
    this.hud.showInspector(entry.data);
    if (fly) {
      this.hud.syncModeButtons('orbit');
      document.getElementById('walk-hud').classList.add('hidden');
      document.getElementById('tour-overlay').classList.add('hidden');
      this.cameraCtrl.setMode('orbit');
      this.cameraCtrl.focusBuilding(id);
    }
  }

  setTimeOfDay(hour) {
    this.hour = ((hour % 24) + 24) % 24;
    const { nightFactor, goldenFactor } = this.atmosphere.update(this.hour, this.season, this.clock?.elapsedTime || 0);
    this.materials.setNightGlow(nightFactor);
    this.foliage.setNightFactor(nightFactor);
    this.buildings.updateClock(this.hour);

    // Dynamic cinematic bloom & exposure tuning from daylight to glowing night campus
    this.bloomPass.strength = THREE.MathUtils.lerp(0.16, 0.62, nightFactor) + goldenFactor * 0.14;
    this.bloomPass.threshold = THREE.MathUtils.lerp(0.90, 0.56, nightFactor);
    this.renderer.toneMappingExposure = THREE.MathUtils.lerp(1.06, 1.24, nightFactor);

    this.hud.updateTimeDisplay(this.hour, this.atmosphere.getPhaseLabel(this.hour, this.hud.lang));
  }

  toggleTimePlay() {
    this.timePlaying = !this.timePlaying;
    return this.timePlaying;
  }

  setSeason(season) {
    this.season = season;
    this.terrain.setSeason(season);
    this.foliage.setSeason(season);
    this.particles.setSeason(season);
    this.setTimeOfDay(this.hour);
  }

  toggleXray() {
    this.xrayEnabled = !this.xrayEnabled;
    this.living.setXrayMode(this.xrayEnabled);
    if (this.xrayEnabled) {
      // Frame Taki Plaza, Library B1/B2 tunnel & Ookayama Station subterranean platforms!
      this.cameraCtrl.setMode('orbit');
      this.hud.syncModeButtons('orbit');
      this.cameraCtrl.flyTo(
        new THREE.Vector3(240, 118, -320),
        new THREE.Vector3(140, 16, -185),
        1.25
      );
    }
    return this.xrayEnabled;
  }

  toggleContours() {
    this.contoursEnabled = !this.contoursEnabled;
    this.terrain.setContours(this.contoursEnabled);
    return this.contoursEnabled;
  }

  animate = () => {
    requestAnimationFrame(this.animate);
    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;

    if (this.timePlaying) {
      this.setTimeOfDay(this.hour + dt * 0.85);
    } else {
      this.atmosphere.skyUniforms.uTime.value = elapsed;
    }

    // Smoothly interpolate underground X-Ray cutout transparency
    const targetXray = this.xrayEnabled ? 1.0 : 0.0;
    if (Math.abs(this.xrayCurrent - targetXray) > 0.001) {
      this.xrayCurrent = THREE.MathUtils.lerp(this.xrayCurrent, targetXray, Math.min(1, dt * 6));
      this.terrain.setXray(this.xrayCurrent);
    }

    this.cameraCtrl.update(dt);
    this.living.update(dt, elapsed);
    this.particles.update(elapsed);
    this.nav.update(elapsed);
    this.hud.updateProjectedLabels(this.camera);
    this.minimap.update(this.camera, this.buildings.selectedId, this.nav.currentRoute);

    this.telemetryAccum += dt;
    if (this.telemetryAccum > 0.12) {
      this.telemetryAccum = 0;
      this.hud.updateTelemetry(this.camera, this.cameraCtrl.mode);
    }

    this.composer.render();
  };
}

window.__scienceTokyoApp = new ScienceTokyo3DApp();
