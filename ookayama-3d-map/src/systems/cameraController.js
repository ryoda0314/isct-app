/**
 * Multi-Mode 3D Camera Controller
 * 1. Orbit Explore Mode (Smooth cubic fly-to animations + OrbitControls + keyboard pan)
 * 2. First-Person Campus Walk Mode (Terrain-hugging elevation walk with WASD + mouse look)
 * 3. Cinematic 9-Chapter Architectural Tour Mode (Smooth drone orbit & transitions)
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  BUILDINGS,
  TOUR_STOPS,
  WORLD_BOUNDS,
  getTerrainY,
  getRealElevation,
} from '../data/campusData.js';

export function createCameraController(camera, domElement, callbacks = {}) {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minDistance = 24;
  controls.maxDistance = 680;
  controls.screenSpacePanning = false;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.95;

  // Initial Hero Vista overlooking Main Gate, Taki Plaza, Cheesecake Library, Cherry Blossoms & Honkan!
  camera.position.set(275, 165, -260);
  controls.target.set(62, 20, -58);
  controls.update();

  let mode = 'orbit'; // 'orbit' | 'walk' | 'tour'

  // Smooth fly-to animation state
  let flyAnim = null;

  // Keyboard state
  const keys = new Set();
  window.addEventListener('keydown', (e) => {
    if (document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  // First-Person Walk State (starts at Main Gate facing Honkan through Cherry Blossom Promenade!)
  const walkState = {
    x: 176,
    z: -194,
    yaw: Math.atan2(96 - 176, 18 - -194), // Facing SW toward Honkan Clock Tower!
    pitch: -0.02,
    eyeHeight: 1.75,
    dragging: false,
    lastX: 0,
    lastY: 0,
  };

  domElement.addEventListener('pointerdown', (e) => {
    if (mode === 'walk' && e.button === 0) {
      walkState.dragging = true;
      walkState.lastX = e.clientX;
      walkState.lastY = e.clientY;
    }
    if (mode === 'orbit') {
      flyAnim = null;
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (mode === 'walk' && walkState.dragging) {
      const dx = e.clientX - walkState.lastX;
      const dy = e.clientY - walkState.lastY;
      walkState.lastX = e.clientX;
      walkState.lastY = e.clientY;
      walkState.yaw -= dx * 0.0045;
      walkState.pitch = Math.max(-0.55, Math.min(0.65, walkState.pitch - dy * 0.0038));
    }
  });

  window.addEventListener('pointerup', () => {
    walkState.dragging = false;
  });

  // Cinematic Tour State
  const tourState = {
    active: false,
    stopIndex: 0,
    elapsedInStop: 0,
    stopDuration: 9.5,
  };

  function flyTo(posArr, targetArr, duration = 1.25) {
    if (mode !== 'orbit') setMode('orbit');
    flyAnim = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(...posArr),
      startTarget: controls.target.clone(),
      endTarget: new THREE.Vector3(...targetArr),
      elapsed: 0,
      duration,
    };
  }

  function focusBuilding(b) {
    const gy = getTerrainY(b.x, b.z);
    const radius = Math.max(b.w, b.d, b.height) * 1.45 + 32;
    const angle = 0.72;
    const target = [b.x, gy + b.height * 0.45, b.z];
    const pos = [
      b.x + Math.cos(angle) * radius,
      gy + Math.max(24, b.height * 0.95 + 18),
      b.z - Math.sin(angle) * radius,
    ];
    flyTo(pos, target, 1.15);
  }

  function startWalkAt(x, z, lookAtX = 96, lookAtZ = 18) {
    walkState.x = x;
    walkState.z = z;
    walkState.yaw = Math.atan2(lookAtX - x, lookAtZ - z);
    walkState.pitch = 0.01;
    setMode('walk');
  }

  function setMode(newMode) {
    mode = newMode;
    flyAnim = null;
    controls.enabled = mode === 'orbit';
    tourState.active = mode === 'tour';

    if (mode === 'tour') {
      tourState.stopIndex = 0;
      tourState.elapsedInStop = 0;
      applyTourStop(0);
    }
    if (callbacks.onModeChange) callbacks.onModeChange(mode);
  }

  function applyTourStop(idx) {
    const stop = TOUR_STOPS[idx];
    if (!stop) return;
    flyAnim = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(...stop.pos),
      startTarget: controls.target.clone(),
      endTarget: new THREE.Vector3(...stop.target),
      elapsed: 0,
      duration: 2.2,
    };
    if (callbacks.onTourStopChange) callbacks.onTourStopChange(stop, idx, TOUR_STOPS.length);
  }

  function nextTourStop(delta = 1) {
    if (mode !== 'tour') return;
    tourState.stopIndex = (tourState.stopIndex + delta + TOUR_STOPS.length) % TOUR_STOPS.length;
    tourState.elapsedInStop = 0;
    applyTourStop(tourState.stopIndex);
  }

  function findNearestBuilding(x, z) {
    let best = null;
    let bestD = Infinity;
    for (const b of BUILDINGS) {
      const d = Math.hypot(b.x - x, b.z - z);
      if (d < bestD) {
        bestD = d;
        best = b;
      }
    }
    return { building: best, dist: Math.round(bestD) };
  }

  function update(dt) {
    // 1. Handle Fly-To Interpolation
    if (flyAnim) {
      flyAnim.elapsed += dt;
      const rawT = Math.min(1, flyAnim.elapsed / flyAnim.duration);
      const t = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
      camera.position.lerpVectors(flyAnim.startPos, flyAnim.endPos, t);
      controls.target.lerpVectors(flyAnim.startTarget, flyAnim.endTarget, t);
      camera.lookAt(controls.target);
      if (rawT >= 1) flyAnim = null;
    }

    // 2. Orbit Mode keyboard smooth pan / rotate
    if (mode === 'orbit') {
      const panSpeed = 110 * dt;
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

      const move = new THREE.Vector3();
      if (keys.has('KeyW') || keys.has('ArrowUp')) move.addScaledVector(forward, panSpeed);
      if (keys.has('KeyS') || keys.has('ArrowDown')) move.addScaledVector(forward, -panSpeed);
      if (keys.has('KeyD') || keys.has('ArrowRight')) move.addScaledVector(right, panSpeed);
      if (keys.has('KeyA') || keys.has('ArrowLeft')) move.addScaledVector(right, -panSpeed);

      if (move.lengthSq() > 0) {
        flyAnim = null;
        camera.position.add(move);
        controls.target.add(move);
      }
      controls.update();
    }

    // 3. First-Person Campus Walk Mode
    if (mode === 'walk') {
      const speed = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 26 : 12) * dt;
      const fwdX = Math.sin(walkState.yaw);
      const fwdZ = Math.cos(walkState.yaw);
      const rightX = -fwdZ;
      const rightZ = fwdX;

      if (keys.has('KeyW') || keys.has('ArrowUp')) {
        walkState.x += fwdX * speed;
        walkState.z += fwdZ * speed;
      }
      if (keys.has('KeyS') || keys.has('ArrowDown')) {
        walkState.x -= fwdX * speed;
        walkState.z -= fwdZ * speed;
      }
      if (keys.has('KeyD')) {
        walkState.x -= rightX * speed;
        walkState.z -= rightZ * speed;
      }
      if (keys.has('KeyA')) {
        walkState.x += rightX * speed;
        walkState.z += rightZ * speed;
      }
      if (keys.has('KeyQ') || keys.has('ArrowLeft')) walkState.yaw += 1.5 * dt;
      if (keys.has('KeyE') || keys.has('ArrowRight')) walkState.yaw -= 1.5 * dt;

      // Clamp to campus walkable bounds
      walkState.x = Math.max(WORLD_BOUNDS.minX + 30, Math.min(WORLD_BOUNDS.maxX - 30, walkState.x));
      walkState.z = Math.max(WORLD_BOUNDS.minZ + 30, Math.min(WORLD_BOUNDS.maxZ - 30, walkState.z));

      const groundY = getTerrainY(walkState.x, walkState.z);
      camera.position.set(walkState.x, groundY + walkState.eyeHeight, walkState.z);

      const lookX = walkState.x + Math.sin(walkState.yaw) * Math.cos(walkState.pitch) * 20;
      const lookY = groundY + walkState.eyeHeight + Math.sin(walkState.pitch) * 20;
      const lookZ = walkState.z + Math.cos(walkState.yaw) * Math.cos(walkState.pitch) * 20;
      controls.target.set(lookX, lookY, lookZ);
      camera.lookAt(controls.target);

      if (callbacks.onWalkTelemetry) {
        const nearest = findNearestBuilding(walkState.x, walkState.z);
        callbacks.onWalkTelemetry({
          elevationM: getRealElevation(walkState.x, walkState.z),
          headingDeg: (((walkState.yaw * 180) / Math.PI) % 360 + 360) % 360,
          nearest,
        });
      }
    }

    // 4. Cinematic Architectural Tour Mode
    if (mode === 'tour' && tourState.active) {
      tourState.elapsedInStop += dt;
      if (!flyAnim) {
        // Gentle cinematic drone orbit around stop target
        const offset = camera.position.clone().sub(controls.target);
        offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.085);
        camera.position.copy(controls.target).add(offset);
        camera.lookAt(controls.target);
      }
      if (tourState.elapsedInStop >= tourState.stopDuration) {
        nextTourStop(1);
      }
    }
  }

  return {
    controls,
    getMode: () => mode,
    setMode,
    flyTo,
    focusBuilding,
    startWalkAt,
    nextTourStop,
    update,
  };
}
