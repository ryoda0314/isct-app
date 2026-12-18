/**
 * Unified 3-Mode Camera Controller
 * 1. Orbit Mode: Smooth damped aerial inspection + cinematic flyTo transitions
 * 2. First-Person Walk Mode: Terrain-hugging WASD stroll + mouse look + auto-walk along A* route
 * 3. Architectural Tour Mode: Curated 9-stop drone cinematography around campus landmarks
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export const ARCHITECTURAL_TOUR = [
  {
    id: 'ookayama-station',
    titleJa: '大岡山駅・正門ゲートウェイ',
    titleEn: 'Ookayama Station & Main Gate',
    descJa: '東急目黒線・大井町線が地下で交差するキャンパスの玄関口。駅上病院である東急病院の目の前に正門が開き、右手に蔵前会館・百年記念館が迎えます。',
    descEn: 'Gateway where Tokyu Meguro and Oimachi Lines intersect underground beneath Tokyu Hospital, opening directly to the Main Gate.',
    offset: [115, 78, -95],
  },
  {
    id: 'centennial-hall',
    titleJa: '百年記念館（篠原一男・1987）',
    titleEn: 'Centennial Hall (Kazuo Shinohara, 1987)',
    descJa: 'ポストモダン建築の金字塔。アルミパネルの幾何学ボリューム最上部を、直径11mのステンレス製ハーフシリンダーが斜めに突き抜ける圧倒的な造形。',
    descEn: 'Icon of Japanese postmodernism featuring an 11m stainless-steel half-cylinder piercing diagonally across geometric aluminum volumes.',
    offset: [72, 42, -55],
  },
  {
    id: 'taki-plaza',
    titleJa: 'Hisao & Hiroko Taki Plaza（隈研吾・2020）',
    titleEn: 'Hisao & Hiroko Taki Plaza (Kengo Kuma, 2020)',
    descJa: '本館時計塔への眺望を遮らないよう地下2層へ沈め、地上は扇状にせり上がる「緑の丘」と繊細な木ルーバーで地形と溶け合う国際交流拠点。',
    descEn: 'Terraced green hill and timber-louvered student hub designed by Kengo Kuma, preserving the ceremonial sightline to the Main Building.',
    offset: [75, 40, -52],
  },
  {
    id: 'library',
    titleJa: '附属図書館「チーズケーキ」（安田幸一・2011）',
    titleEn: 'Institute Library "Cheesecake" (Koichi Yasuda, 2011)',
    descJa: '鋭角な三角形ガラス学習棟とV字型鉄骨ブレースが輝く名建築。広大な蔵書空間は地下2層に広がり、地下透視モードでTaki Plazaとの地下連絡通路も確認できます。',
    descEn: 'Triangular glazed learning wing braced by V-shaped steel trusses atop two vast underground reading floors linked to Taki Plaza.',
    offset: [65, 38, -55],
  },
  {
    id: 'main-building',
    titleJa: '本館 ＆ 桜並木ウッドデッキ（1934・登録有形文化財）',
    titleEn: 'Main Building & Sakura Promenade (1934)',
    descJa: 'スクラッチタイルと伊豆石ポーチ、中央の時計塔が威風堂々と佇む東京科学大学の象徴。春には本館前プロムナードとウッドデッキが満開の桜に包まれます。',
    descEn: 'Registered Tangible Cultural Property featuring scratch-tile walls and a live clock tower framing the famous sakura promenade.',
    offset: [48, 48, -118],
  },
  {
    id: 'auditorium',
    titleJa: '70周年記念講堂（谷口吉郎・1955・登録有形文化財）',
    titleEn: '70th Anniversary Auditorium (Yoshiro Taniguchi, 1955)',
    descJa: '本館正面軸線上に正対する昭和モダニズムの傑作。薄く伸びる水平の庇と緩やかなヴォールト屋根が端正な陰影を描きます。',
    descEn: 'Mid-century modernist jewel aligned opposite the Main Building with slender horizontal eaves and a gentle vaulted auditorium roof.',
    offset: [62, 36, -58],
  },
  {
    id: 'west-8e',
    titleJa: '大岡山西地区斜面・西8号館ツインタワー',
    titleEn: 'Ookayama West Slope & W8 Twin Towers',
    descJa: '本館高台（約35m）からグラウンド谷底（約20m）へ一気に下る大岡山特有の急斜面。空中ブリッジで結ばれた10階建て西8号館E/W棟がそびえます。',
    descEn: 'Dramatic 15-meter topographic drop from the Main Building plateau down to the athletic valley, anchored by the 10-story W8 twin towers.',
    offset: [-115, 76, 65],
  },
  {
    id: 'eei-building',
    titleJa: '環境エネルギーイノベーション棟 / EEI棟（2012）',
    titleEn: 'EEI Building — Solar Envelope Tower (2012)',
    descJa: '約4,500枚の太陽電池パネルが建物全体を包む「ソーラーエンベロープ」で電力を自給する最先端サステナブル建築。北側を東急大井町線が駆け抜けます。',
    descEn: 'Cutting-edge sustainable research tower enveloped in 4,500 photovoltaic panels alongside the elevated Tokyu Oimachi Line.',
    offset: [-92, 56, -78],
  },
  {
    id: 'elsi-1',
    titleJa: '石川台地区・地球生命研究所 ELSI-1',
    titleEn: 'Ishikawadai Area & ELSI-1',
    descJa: '南側の谷を越えた緑豊かな石川台の丘に佇む世界トップレベル研究拠点（WPI-ELSI）。地球と生命の起源を探究する国際研究の最前線です。',
    descEn: 'World Premier International Research Center (WPI-ELSI) perched on the lush southern Ishikawadai ridge.',
    offset: [95, 58, 72],
  },
];

export class CameraController {
  constructor(camera, domElement, terrain, buildingSystem) {
    this.camera = camera;
    this.domElement = domElement;
    this.terrain = terrain;
    this.buildingSystem = buildingSystem;

    this.mode = 'orbit'; // 'orbit' | 'walk' | 'tour'
    this.controls = new OrbitControls(camera, domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.maxPolarAngle = Math.PI * 0.482;
    this.controls.minDistance = 22;
    this.controls.maxDistance = 980;
    this.controls.screenSpacePanning = false;

    // Hero initial establishing view overlooking Main Bldg, Taki Plaza, Library, Centennial Hall & Sakura Promenade
    this.defaultPos = new THREE.Vector3(245, 175, -245);
    this.defaultTarget = new THREE.Vector3(45, 24, -60);
    this.camera.position.copy(this.defaultPos);
    this.controls.target.copy(this.defaultTarget);
    this.controls.update();

    // Smooth flyTo tween state
    this.tween = null;

    // Walk mode state
    this.walkPos = new THREE.Vector3(148, 25, -185);
    this.walkYaw = 2.45; // Looking toward Main Bldg from Main Gate!
    this.walkPitch = -0.04;
    this.walkKeys = new Set();
    this.walkDragging = false;
    this.lastPointer = { x: 0, y: 0 };
    this.routeWalk = null; // { curve, t, totalDist }

    // Tour state
    this.tourIndex = 0;
    this.tourTimer = 0;
    this.tourPaused = false;
    this.tourDuration = 9.5;
    this.onTourStepChange = null;

    this.bindWalkEvents();
  }

  bindWalkEvents() {
    window.addEventListener('keydown', (e) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'SELECT') return;
      this.walkKeys.add(e.code);
      if (e.code === 'Escape' && this.mode !== 'orbit') {
        this.onRequestMode?.('orbit');
      }
    });
    window.addEventListener('keyup', (e) => {
      this.walkKeys.delete(e.code);
    });

    this.domElement.addEventListener('pointerdown', (e) => {
      if (this.mode === 'walk') {
        this.walkDragging = true;
        this.lastPointer = { x: e.clientX, y: e.clientY };
      } else if (this.tween) {
        this.tween = null; // User manual orbit cancels active flyTo gracefully
      }
    });
    window.addEventListener('pointermove', (e) => {
      if (this.mode === 'walk' && this.walkDragging) {
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.lastPointer = { x: e.clientX, y: e.clientY };
        this.walkYaw -= dx * 0.0042;
        this.walkPitch = THREE.MathUtils.clamp(this.walkPitch - dy * 0.0036, -0.75, 0.85);
      }
    });
    window.addEventListener('pointerup', () => {
      this.walkDragging = false;
    });
  }

  flyTo(pos, target, duration = 1.25) {
    this.tween = {
      startPos: this.camera.position.clone(),
      endPos: pos.clone(),
      startTarget: this.controls.target.clone(),
      endTarget: target.clone(),
      elapsed: 0,
      duration,
    };
  }

  resetView() {
    this.setMode('orbit');
    this.flyTo(this.defaultPos, this.defaultTarget, 1.3);
  }

  focusBuilding(id, customOffset = null) {
    const entry = this.buildingSystem.getEntry(id);
    if (!entry) return;
    const b = entry.data;
    const baseY = b.groundElev - this.terrain.baseElevation;
    const target = new THREE.Vector3(b.cx, baseY + b.height * 0.45, b.cz);
    const off = customOffset
      ? new THREE.Vector3(...customOffset)
      : new THREE.Vector3(
          Math.max(58, Math.sqrt(b.areaSqm) * 1.45),
          Math.max(42, b.height * 1.65 + 22),
          -Math.max(58, Math.sqrt(b.areaSqm) * 1.45)
        );
    const pos = target.clone().add(off);
    this.flyTo(pos, target, 1.2);
  }

  focusDistrict(area) {
    const views = {
      all: { pos: this.defaultPos, target: this.defaultTarget },
      east: { pos: new THREE.Vector3(240, 145, -180), target: new THREE.Vector3(85, 25, -80) },
      west: { pos: new THREE.Vector3(-210, 145, -20), target: new THREE.Vector3(-45, 20, -45) },
      south: { pos: new THREE.Vector3(210, 145, 290), target: new THREE.Vector3(60, 22, 195) },
      north: { pos: new THREE.Vector3(-120, 150, -390), target: new THREE.Vector3(-135, 20, -195) },
      midorigaoka: { pos: new THREE.Vector3(-510, 140, -440), target: new THREE.Vector3(-355, 22, -335) },
      ishikawadai: { pos: new THREE.Vector3(285, 130, 465), target: new THREE.Vector3(120, 22, 395) },
    };
    const v = views[area] || views.all;
    this.flyTo(v.pos, v.target, 1.25);
  }

  setMode(mode, walkStart = null) {
    this.mode = mode;
    this.tween = null;
    this.routeWalk = null;

    if (mode === 'orbit') {
      this.controls.enabled = true;
      // Lift slightly if exiting ground walk mode
      const gy = this.terrain.sampleY(this.camera.position.x, this.camera.position.z);
      if (this.camera.position.y < gy + 24) {
        const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
        const target = this.camera.position.clone().addScaledVector(fwd, 45);
        target.y = this.terrain.sampleY(target.x, target.z) + 5;
        this.flyTo(
          this.camera.position.clone().add(new THREE.Vector3(0, 58, 0)).addScaledVector(fwd, -40),
          target,
          1.0
        );
      }
    } else if (mode === 'walk') {
      this.controls.enabled = false;
      if (walkStart) {
        this.walkPos.set(walkStart.x, this.terrain.sampleY(walkStart.x, walkStart.z) + 1.75, walkStart.z);
        if (walkStart.yaw !== undefined) this.walkYaw = walkStart.yaw;
      } else {
        // Default scenic walk starting right inside Main Gate facing Main Building & Taki Plaza!
        this.walkPos.set(144, this.terrain.sampleY(144, -178) + 1.75, -178);
        this.walkYaw = 2.65;
        this.walkPitch = 0.02;
      }
    } else if (mode === 'tour') {
      this.controls.enabled = false;
      this.tourPaused = false;
      this.tourIndex = 0;
      this.goToTourStep(0);
    }
  }

  startWalkAlongRoute(route) {
    if (!route) return;
    this.setMode('walk');
    this.routeWalk = { curve: route.curve, t: 0, totalDist: Math.max(10, route.totalDist) };
  }

  goToTourStep(idx) {
    this.tourIndex = (idx + ARCHITECTURAL_TOUR.length) % ARCHITECTURAL_TOUR.length;
    this.tourTimer = 0;
    const stop = ARCHITECTURAL_TOUR[this.tourIndex];
    const entry = this.buildingSystem.getEntry(stop.id);
    if (entry) {
      const b = entry.data;
      const baseY = b.groundElev - this.terrain.baseElevation;
      const target = new THREE.Vector3(b.cx, baseY + b.height * 0.42, b.cz);
      const pos = target.clone().add(new THREE.Vector3(...stop.offset));
      this.flyTo(pos, target, 1.8);
    }
    this.onTourStepChange?.(this.tourIndex, stop);
  }

  toggleTourPause() {
    this.tourPaused = !this.tourPaused;
    return this.tourPaused;
  }

  update(dt) {
    if (this.tween) {
      this.tween.elapsed += dt;
      const rawT = Math.min(1, this.tween.elapsed / this.tween.duration);
      // Smooth quintic ease-in-out
      const t = rawT < 0.5 ? 16 * rawT ** 5 : 1 - Math.pow(-2 * rawT + 2, 5) / 2;
      this.camera.position.lerpVectors(this.tween.startPos, this.tween.endPos, t);
      this.controls.target.lerpVectors(this.tween.startTarget, this.tween.endTarget, t);
      if (this.mode === 'tour') {
        this.camera.lookAt(this.controls.target);
      }
      if (rawT >= 1) this.tween = null;
    }

    if (this.mode === 'orbit') {
      this.controls.update();
      // Keep camera safely above real terrain slope
      const minCamY = this.terrain.sampleY(this.camera.position.x, this.camera.position.z) + 4.5;
      if (this.camera.position.y < minCamY) this.camera.position.y = minCamY;
      // Keep target within campus map region
      this.controls.target.x = THREE.MathUtils.clamp(this.controls.target.x, -490, 440);
      this.controls.target.z = THREE.MathUtils.clamp(this.controls.target.z, -440, 450);
    } else if (this.mode === 'walk') {
      if (this.routeWalk) {
        const speedMps = 7.5; // Brisk guided tour stroll along A* route
        this.routeWalk.t += (speedMps / this.routeWalk.totalDist) * dt;
        if (this.routeWalk.t >= 0.995) {
          this.routeWalk = null;
        } else {
          const cur = this.routeWalk.curve.getPointAt(this.routeWalk.t);
          const ahead = this.routeWalk.curve.getPointAt(Math.min(0.999, this.routeWalk.t + 0.015));
          this.walkPos.set(cur.x, this.terrain.sampleY(cur.x, cur.z) + 1.85, cur.z);
          this.walkYaw = Math.atan2(-(ahead.x - cur.x), -(ahead.z - cur.z));
          this.walkPitch = THREE.MathUtils.clamp((ahead.y - cur.y) * 0.08 + 0.04, -0.3, 0.35);
        }
      } else {
        const speed = (this.walkKeys.has('ShiftLeft') || this.walkKeys.has('ShiftRight')) ? 18.0 : 8.5;
        const fwd = new THREE.Vector3(-Math.sin(this.walkYaw), 0, -Math.cos(this.walkYaw));
        const right = new THREE.Vector3(Math.cos(this.walkYaw), 0, -Math.sin(this.walkYaw));
        const move = new THREE.Vector3();
        if (this.walkKeys.has('KeyW') || this.walkKeys.has('ArrowUp')) move.add(fwd);
        if (this.walkKeys.has('KeyS') || this.walkKeys.has('ArrowDown')) move.sub(fwd);
        if (this.walkKeys.has('KeyD') || this.walkKeys.has('ArrowRight')) move.add(right);
        if (this.walkKeys.has('KeyA') || this.walkKeys.has('ArrowLeft')) move.sub(right);
        if (move.lengthSq() > 0) {
          move.normalize().multiplyScalar(speed * dt);
          this.walkPos.x = THREE.MathUtils.clamp(this.walkPos.x + move.x, -510, 460);
          this.walkPos.z = THREE.MathUtils.clamp(this.walkPos.z + move.z, -460, 470);
        }
        const targetY = this.terrain.sampleY(this.walkPos.x, this.walkPos.z) + 1.78;
        this.walkPos.y = THREE.MathUtils.lerp(this.walkPos.y, targetY, Math.min(1, dt * 12));
      }

      this.camera.position.copy(this.walkPos);
      const euler = new THREE.Euler(this.walkPitch, this.walkYaw, 0, 'YXZ');
      this.camera.quaternion.setFromEuler(euler);
    } else if (this.mode === 'tour') {
      if (!this.tween) {
        // Gentle cinematic slow drone orbit around the active landmark
        const pivot = this.controls.target;
        const rel = this.camera.position.clone().sub(pivot);
        const orbitAngle = (this.tourPaused ? 0 : 0.14) * dt;
        rel.applyAxisAngle(new THREE.Vector3(0, 1, 0), orbitAngle);
        this.camera.position.copy(pivot).add(rel);
        this.camera.lookAt(pivot);

        if (!this.tourPaused) {
          this.tourTimer += dt;
          if (this.tourTimer >= this.tourDuration) {
            this.goToTourStep(this.tourIndex + 1);
          }
        }
      }
    }
  }
}
