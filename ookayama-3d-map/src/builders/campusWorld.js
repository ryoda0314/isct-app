/**
 * Full Ookayama Campus 3D World Builder
 * Constructs:
 *  - High-resolution 220x220 topographic terrain mesh with road/plaza/turf/track vertex coloring
 *  - All 48 detailed campus buildings + surrounding 180+ urban context blocks
 *  - Underground X-Ray Architectural Layer (Taki Plaza B1/B2, Library B1/B2 stacks,
 *    Underground Connection Tunnel, Tokyu Ookayama Station B2F 2-island 4-track platforms & Meguro Tunnel!)
 *  - Tokyu Oimachi Line viaduct/trench railway + animated 5-car 6020/9000-series trains
 *  - Artificial Turf Sports Ground (with night floodlights), Tennis Courts, Main Wood Deck
 *  - 520+ Seasonal Instanced Trees (Sakura Cherry Blossom Avenue, Golden Ginkgo, Evergreens)
 *  - 2,200 GPU Seasonal Particles (Sakura petals, autumn ginkgo leaves, winter snow)
 *  - 85 Nocturnal Campus Streetlamps + 110 Animated Walking Students
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  BUILDINGS,
  DISTRICTS,
  RAILWAYS,
  WALK_NODES,
  WALK_EDGES,
  WORLD_BOUNDS,
  getTerrainY,
  generateContextBlocks,
} from '../data/campusData.js';
import { createTerrainMaterial } from '../shaders/terrainShader.js';
import { buildCampusBuildingMesh } from './heroBuildings.js';

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function pointToSegmentDist(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const c1 = vx * wx + vz * wz;
  if (c1 <= 0) return Math.hypot(px - ax, pz - az);
  const c2 = vx * vx + vz * vz;
  if (c2 <= c1) return Math.hypot(px - bx, pz - bz);
  const t = c1 / c2;
  return Math.hypot(px - (ax + t * vx), pz - (az + t * vz));
}

export function createBuildingMaterialPalette(texLib) {
  const makeFacade = (key, roughness = 0.72, metalness = 0.08, emColor = 0xffdfa8) => {
    const set = texLib.facades[key];
    const m = new THREE.MeshStandardMaterial({
      map: set.map,
      bumpMap: set.bumpMap,
      bumpScale: 0.25,
      emissive: new THREE.Color(emColor),
      emissiveMap: set.emissiveMap,
      emissiveIntensity: 0.0,
      roughness,
      metalness,
    });
    m.userData.isBuildingWindow = true;
    return m;
  };

  const warmInteriorGlass = new THREE.MeshStandardMaterial({
    color: 0x45637d,
    emissive: new THREE.Color(0xffdfa3),
    emissiveIntensity: 0.15,
    roughness: 0.18,
    metalness: 0.35,
  });
  warmInteriorGlass.userData.isNightGlow = true;

  const cyanAccentGlow = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 0.65,
    roughness: 0.2,
  });

  return {
    historic_tile: makeFacade('historic_tile', 0.84, 0.04, 0xffd594),
    modern_glass: makeFacade('modern_glass', 0.26, 0.35, 0xd8eeff),
    concrete_mid: makeFacade('concrete_mid', 0.86, 0.05, 0xffe4b5),
    campus_cream: makeFacade('campus_cream', 0.76, 0.06, 0xffe6b8),
    solar_tech: makeFacade('solar_tech', 0.22, 0.62, 0x7cd8ff),
    wood_landscape: makeFacade('wood_landscape', 0.68, 0.1, 0xffdfa2),
    station_modern: makeFacade('station_modern', 0.38, 0.22, 0xebf8ff),

    izuStone: new THREE.MeshStandardMaterial({ color: 0xd4cbb8, roughness: 0.85, metalness: 0.04 }),
    whiteConcrete: new THREE.MeshStandardMaterial({ color: 0xe6e8eb, roughness: 0.74, metalness: 0.06 }),
    concreteDark: new THREE.MeshStandardMaterial({ color: 0x7c828a, roughness: 0.9, metalness: 0.05 }),
    roofWarm: new THREE.MeshStandardMaterial({ color: 0x9b9284, roughness: 0.88 }),
    roofCool: new THREE.MeshStandardMaterial({ color: 0x87909a, roughness: 0.82 }),
    copperPatina: new THREE.MeshStandardMaterial({ color: 0x5c8578, roughness: 0.48, metalness: 0.45 }),
    shinoharaAlum: new THREE.MeshStandardMaterial({ color: 0xc8d0d8, roughness: 0.34, metalness: 0.58 }),
    stainlessCylinder: new THREE.MeshStandardMaterial({ color: 0xd8e0e8, roughness: 0.22, metalness: 0.82 }),
    louverAluminum: new THREE.MeshStandardMaterial({ color: 0xbac4ce, roughness: 0.36, metalness: 0.62 }),
    metalDark: new THREE.MeshStandardMaterial({ color: 0x3b444f, roughness: 0.55, metalness: 0.5 }),
    darkGlaze: new THREE.MeshStandardMaterial({
      color: 0x1e3044,
      roughness: 0.15,
      metalness: 0.55,
      emissive: new THREE.Color(0xcce6ff),
      emissiveIntensity: 0.0,
    }),
    cheesecakeGlass: new THREE.MeshPhysicalMaterial({
      color: 0x9ec9e6,
      transparent: true,
      opacity: 0.62,
      roughness: 0.12,
      metalness: 0.18,
      transmission: 0.15,
      side: THREE.DoubleSide,
    }),
    warmInteriorGlass,
    warmInteriorSlab: new THREE.MeshStandardMaterial({ color: 0xe5d8c2, roughness: 0.72 }),
    solarPanel: new THREE.MeshStandardMaterial({
      map: texLib.facades.solar_tech.map,
      color: 0x264b80,
      roughness: 0.18,
      metalness: 0.72,
    }),
    woodDeck: new THREE.MeshStandardMaterial({
      map: texLib.woodDeck,
      roughness: 0.78,
      metalness: 0.04,
    }),
    timberAccent: new THREE.MeshStandardMaterial({ color: 0xa67647, roughness: 0.76 }),
    greenRoof: new THREE.MeshStandardMaterial({ color: 0x5d8d4a, roughness: 0.9 }),
    tokyuRed: new THREE.MeshStandardMaterial({ color: 0xd91c34, roughness: 0.35 }),
    oimachiOrange: new THREE.MeshStandardMaterial({ color: 0xf18c22, roughness: 0.35 }),
    scienceBlue: new THREE.MeshStandardMaterial({ color: 0x0b3a6e, roughness: 0.4, metalness: 0.2 }),
    cyanAccentGlow,
  };
}

/**
 * Builds the 220x220 High-Resolution Campus Terrain Mesh
 */
function buildTerrain(scene) {
  const width = WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX;
  const depth = WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ;
  const cx = (WORLD_BOUNDS.minX + WORLD_BOUNDS.maxX) / 2;
  const cz = (WORLD_BOUNDS.minZ + WORLD_BOUNDS.maxZ) / 2;

  const segX = 210;
  const segZ = 210;
  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  // Pre-build walkway segments for crisp paved path painting
  const nodeMap = new Map(WALK_NODES.map((n) => [n.id, n]));
  const pathSegs = WALK_EDGES.map(([a, b, acc, type]) => ({
    a: nodeMap.get(a),
    b: nodeMap.get(b),
    type,
  })).filter((s) => s.a && s.b);

  const railSegs = [];
  for (let i = 0; i < RAILWAYS.oimachi.length - 1; i++) {
    railSegs.push({ a: RAILWAYS.oimachi[i], b: RAILWAYS.oimachi[i + 1] });
  }

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const colLawn = new THREE.Color(0x5f8c4d);
  const colPlaza = new THREE.Color(0xcfd4d9);
  const colPromenade = new THREE.Color(0xd9cfc0);
  const colRoad = new THREE.Color(0x636b73);
  const colRailBed = new THREE.Color(0x5b5752);
  const colUrban = new THREE.Color(0x9ca4ac);
  const colGroundPad = new THREE.Color(0x4b6a48);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const wx = pos.getX(i) + cx;
    const wz = pos.getZ(i) + cz;
    const wy = getTerrainY(wx, wz);
    pos.setXYZ(i, wx, wy, wz);

    // Determine campus boundary vs surrounding urban area
    const inMainCampus =
      wx > -245 && wx < 228 && wz > -265 && wz < 252;
    const inMidorigaoka =
      wx > -340 && wx < -85 && wz > -325 && wz < -135;
    const inIshikawadai =
      wx > -385 && wx < -185 && wz > 75 && wz < 258;
    const isCampus = inMainCampus || inMidorigaoka || inIshikawadai;

    tmp.copy(isCampus ? colLawn : colUrban);

    // Main Building & Cherry Blossom Central Plaza (stone paving + lawn)
    if (wx > 60 && wx < 165 && wz > -185 && wz < -15) {
      tmp.lerp(colPlaza, 0.35);
    }

    // Sports Ground & Tennis zone pad
    if (wx > -255 && wx < -112 && wz > -108 && wz < 8) {
      tmp.copy(colGroundPad);
    }

    // Surrounding Perimeter Arterial Roads (Ookayama Station Ave & Campus Ring)
    const distStationAve = pointToSegmentDist(wx, wz, 224, -340, 218, 320);
    if (distStationAve < 8.5) {
      tmp.copy(colRoad);
    }

    // Oimachi Railway corridor gravel bed (where above ground)
    for (const seg of railSegs) {
      const dr = pointToSegmentDist(wx, wz, seg.a.x, seg.a.z, seg.b.x, seg.b.z);
      if (dr < 7.5 && wx < 120) {
        tmp.copy(colRailBed);
        break;
      }
    }

    // Campus Promenade & Walkways painted directly onto terrain
    for (const seg of pathSegs) {
      const halfW = seg.type === 'promenade' ? 6.2 : seg.type === 'road' ? 4.2 : 3.2;
      const d = pointToSegmentDist(wx, wz, seg.a.x, seg.a.z, seg.b.x, seg.b.z);
      if (d < halfW) {
        const blend = 1 - Math.max(0, (d - halfW * 0.55) / (halfW * 0.45));
        tmp.lerp(seg.type === 'promenade' ? colPromenade : colPlaza, blend * 0.92);
      }
    }

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const terrainMat = createTerrainMaterial();
  const terrainMesh = new THREE.Mesh(geo, terrainMat);
  terrainMesh.receiveShadow = true;
  terrainMesh.name = 'campus-terrain';
  scene.add(terrainMesh);

  // Add subtle earthen skirt wall around world perimeter for clean architectural model presentation
  const skirtMat = new THREE.MeshStandardMaterial({ color: 0x263140, roughness: 0.95 });
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(width, 20, depth), skirtMat);
  basePlate.position.set(cx, -13.5, cz);
  scene.add(basePlate);

  return { mesh: terrainMesh, material: terrainMat };
}

/**
 * Sports Ground (Artificial Turf Soccer/Rugby + Floodlights), Tennis Courts & Main Wood Deck
 */
function buildGroundAmenities(scene, mats, texLib) {
  const group = new THREE.Group();

  // 1. Artificial Turf Sports Ground at (-182, -52), elevation flat at 22.8m
  const gndY = getTerrainY(-182, -52) + 0.14;
  const turfGeo = new THREE.PlaneGeometry(122, 78);
  turfGeo.rotateX(-Math.PI / 2);
  const turfMat = new THREE.MeshStandardMaterial({
    map: texLib.sportsTurf,
    roughness: 0.88,
  });
  const turfMesh = new THREE.Mesh(turfGeo, turfMat);
  turfMesh.position.set(-182, gndY, -52);
  turfMesh.rotation.y = -0.22;
  turfMesh.receiveShadow = true;
  group.add(turfMesh);

  // 4 Sports Ground Night Floodlight Towers
  const floodLights = [];
  const poleMat = mats.metalDark;
  const lampHeadMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xfff6e0),
    emissiveIntensity: 0.2,
  });
  lampHeadMat.userData.isNightGlow = true;

  const towerLocal = [
    [-64, -40],
    [64, -40],
    [-64, 40],
    [64, 40],
  ];
  const cosR = Math.cos(-0.22);
  const sinR = Math.sin(-0.22);
  for (const [lx, lz] of towerLocal) {
    const wx = -182 + lx * cosR - lz * sinR;
    const wz = -52 + lx * sinR + lz * cosR;
    const wy = getTerrainY(wx, wz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.45, 22, 8), poleMat);
    pole.position.set(wx, wy + 11, wz);
    pole.castShadow = true;
    group.add(pole);
    const head = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.4, 0.8), lampHeadMat);
    head.position.set(wx, wy + 22, wz);
    head.lookAt(-182, gndY, -52);
    group.add(head);
    floodLights.push(head);
  }

  // 2. Tennis Courts (West edge near West Gate)
  const tcY = getTerrainY(-218, 22) + 0.16;
  const tcMat = new THREE.MeshStandardMaterial({ color: 0x2f6c78, roughness: 0.85 });
  const tcPad = new THREE.Mesh(new THREE.BoxGeometry(38, 0.3, 24), tcMat);
  tcPad.position.set(-218, tcY, 22);
  tcPad.rotation.y = -0.22;
  tcPad.receiveShadow = true;
  group.add(tcPad);

  // 3. Famous Ookayama Main Wood Deck Plaza (in front of Honkan & Cherry Blossom Lawn)
  const deckY = getTerrainY(118, -82) + 0.25;
  const woodDeck = new THREE.Mesh(new THREE.BoxGeometry(32, 0.5, 42), mats.woodDeck);
  woodDeck.position.set(118, deckY, -82);
  woodDeck.rotation.y = -0.22;
  woodDeck.receiveShadow = true;
  group.add(woodDeck);

  // Circular commemorative stone plaza right before Honkan
  const circleY = getTerrainY(98, -26) + 0.16;
  const plazaRing = new THREE.Mesh(
    new THREE.CylinderGeometry(14, 14.4, 0.25, 36),
    mats.izuStone
  );
  plazaRing.position.set(98, circleY, -26);
  plazaRing.receiveShadow = true;
  group.add(plazaRing);

  scene.add(group);
  return { group, floodLights, turfMesh, turfMat, tcPad, tcMat };
}

/**
 * UNDERGROUND X-RAY ARCHITECTURAL LAYER
 * Exposes Science Tokyo's famous hidden subterranean architecture:
 *  - Taki Plaza B1F–B2F sunken exchange floors
 *  - Institute Library B1F–B2F vast book-stack halls (with rows of glowing bookshelves!)
 *  - Direct Underground Tunnel linking Taki Plaza <-> Institute Library
 *  - Tokyu Ookayama Station B2F 2-Island 4-Track Subway Platforms + Meguro Line Tunnel!
 */
function buildUndergroundXRayLayer(scene) {
  const group = new THREE.Group();
  group.visible = false;

  const boxMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const wireMat = new THREE.LineBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.9,
  });
  const warmSubMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });
  const railGlowMat = new THREE.MeshBasicMaterial({
    color: 0xf43f5e,
    transparent: true,
    opacity: 0.78,
  });

  function addXRayVolume(w, h, d, x, y, z, rotY = 0, mat = boxMat) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), wireMat);
    mesh.add(edges);
    group.add(mesh);
    return mesh;
  }

  // 1. Taki Plaza B1F & B2F Subterranean Hub
  const tpGround = getTerrainY(132, -158);
  addXRayVolume(44, 4.2, 32, 132, tpGround - 2.6, -158, -0.24);
  addXRayVolume(42, 4.4, 30, 132, tpGround - 7.4, -158, -0.24, warmSubMat);

  // 2. Institute Library B1F & B2F Vast Underground Reading Hall & Book Stacks
  const libGround = getTerrainY(84, -138);
  addXRayVolume(44, 4.5, 42, 84, libGround - 2.8, -138, -0.24);
  addXRayVolume(48, 4.8, 44, 84, libGround - 7.8, -138, -0.24, warmSubMat);
  // Rows of glowing underground book stacks inside Library B2F!
  for (let row = -3; row <= 3; row++) {
    addXRayVolume(32, 2.4, 1.2, 84, libGround - 8.2, -138 + row * 4.8, -0.24, warmSubMat);
  }

  // 3. Direct Underground Connector Tunnel (Taki Plaza B1/B2 <-> Library B1/B2)
  const midX = (132 + 84) / 2;
  const midZ = (-158 + -138) / 2;
  const tunnelLen = Math.hypot(132 - 84, -158 + 138);
  const tunnelAngle = Math.atan2(132 - 84, -158 + 138);
  addXRayVolume(7.5, 4.2, tunnelLen, midX, tpGround - 5.2, midZ, tunnelAngle, warmSubMat);

  // 4. Tokyu Ookayama Station B2F Underground Island Platforms (2 Islands, 4 Tracks!)
  const staY = getTerrainY(248, -244) - 9.5;
  addXRayVolume(110, 6.2, 32, 248, staY, -244, -0.22);
  // Two island platforms
  addXRayVolume(96, 1.4, 6.5, 248, staY - 2.0, -244 - 6.5, -0.22, warmSubMat);
  addXRayVolume(96, 1.4, 6.5, 248, staY - 2.0, -244 + 6.5, -0.22, warmSubMat);

  // 5. Meguro Line Underground Subway Tunnel Tube
  const meguroPts = RAILWAYS.meguro.map(
    (p) => new THREE.Vector3(p.x, getTerrainY(p.x, p.z) + p.yOffset, p.z)
  );
  const meguroCurve = new THREE.CatmullRomCurve3(meguroPts);
  const meguroTube = new THREE.Mesh(
    new THREE.TubeGeometry(meguroCurve, 64, 3.2, 10, false),
    railGlowMat
  );
  group.add(meguroTube);

  scene.add(group);
  return group;
}

/**
 * Tokyu Oimachi Line 3D Viaduct/Tracks + Animated 5-Car Orange-Stripe Trains
 */
function buildTokyuRailwayAndTrains(scene, mats) {
  const group = new THREE.Group();

  const rawPts = RAILWAYS.oimachi.map((p) => {
    const gy = getTerrainY(p.x, p.z);
    return new THREE.Vector3(p.x, gy + p.yOffset, p.z);
  });
  const curve = new THREE.CatmullRomCurve3(rawPts);

  // Build twin track rails + concrete viaduct where elevated
  const samples = 110;
  const trackPoints = curve.getPoints(samples);
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < trackPoints.length - 1; i++) {
    const p0 = trackPoints[i];
    const p1 = trackPoints[i + 1];
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    const groundY = getTerrainY(mid.x, mid.z);

    // Only build surface viaduct/rails when above or near ground
    if (mid.y < groundY - 2.6) continue;

    const segDir = p1.clone().sub(p0);
    const len = segDir.length();
    const angle = Math.atan2(segDir.x, segDir.z);

    // Viaduct concrete deck
    const deck = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.85, len + 0.5), mats.concreteDark);
    deck.position.set(mid.x, mid.y - 0.5, mid.z);
    deck.rotation.y = angle;
    deck.castShadow = true;
    deck.receiveShadow = true;
    group.add(deck);

    // Support piers every ~18m when elevated
    if (i % 3 === 0 && mid.y - groundY > 1.4) {
      const pierH = mid.y - groundY + 1.5;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(4.4, pierH, 1.8), mats.whiteConcrete);
      pier.position.set(mid.x, groundY + pierH / 2 - 1.2, mid.z);
      pier.rotation.y = angle;
      pier.castShadow = true;
      group.add(pier);
    }

    // Steel rails
    const right = new THREE.Vector3().crossVectors(segDir.clone().normalize(), up).normalize();
    for (const trackOffset of [-2.0, 2.0]) {
      const railPos = mid.clone().addScaledVector(right, trackOffset);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.18, len + 0.2), mats.metalDark);
      rail.position.set(railPos.x, mid.y + 0.05, railPos.z);
      rail.rotation.y = angle;
      group.add(rail);
    }
  }

  // Tunnel Portal where Oimachi Line emerges west of Ookayama Station
  const portalPt = curve.getPoint(0.32);
  const portalArch = new THREE.Mesh(new THREE.BoxGeometry(11.5, 6.2, 4.5), mats.concreteDark);
  portalArch.position.set(portalPt.x, portalPt.y + 2.2, portalPt.z);
  portalArch.rotation.y = -0.22;
  group.add(portalArch);

  // Build 2 animated 5-Car Tokyu Oimachi Line Trains (6020 / 9000 series iconic orange stripe!)
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xdce4ec, roughness: 0.28, metalness: 0.65 });
  const stripeMat = mats.oimachiOrange;
  const winMat = mats.warmInteriorGlass;

  function createTrainSet() {
    const cars = [];
    for (let c = 0; c < 5; c++) {
      const car = new THREE.Group();
      const shell = new THREE.Mesh(new THREE.BoxGeometry(2.75, 3.2, 13.5), bodyMat);
      shell.position.y = 1.9;
      shell.castShadow = true;
      car.add(shell);

      // Iconic Oimachi Line Orange Stripe
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.55, 13.55), stripeMat);
      stripe.position.y = 1.65;
      car.add(stripe);

      // Illuminated side passenger windows
      const win = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.95, 11.4), winMat);
      win.position.y = 2.45;
      car.add(win);

      group.add(car);
      cars.push(car);
    }
    return cars;
  }

  const trains = [
    { cars: createTrainSet(), dir: 1, t: 0.25, trackOffset: -2.0, pauseTimer: 0, lastStopIdx: -1 },
    { cars: createTrainSet(), dir: -1, t: 0.78, trackOffset: 2.0, pauseTimer: 0, lastStopIdx: -1 },
  ];

  // Station normalized curve parameters (Ookayama ~0.18, Midorigaoka ~0.82)
  const stationTs = [0.18, 0.82];

  function updateTrains(dt, visible, xrayMode) {
    group.visible = true;
    for (const tr of trains) {
      if (!visible) {
        tr.cars.forEach((c) => (c.visible = false));
        continue;
      }
      if (tr.pauseTimer > 0) {
        tr.pauseTimer -= dt;
      } else {
        tr.t += tr.dir * dt * 0.048;
        if (tr.t > 0.99) {
          tr.t = 0.01;
          tr.lastStopIdx = -1;
        } else if (tr.t < 0.01) {
          tr.t = 0.99;
          tr.lastStopIdx = -1;
        }
        // Brief station stop at Midorigaoka & Ookayama
        stationTs.forEach((st, idx) => {
          if (Math.abs(tr.t - st) < 0.008 && tr.lastStopIdx !== idx) {
            tr.pauseTimer = 2.4;
            tr.lastStopIdx = idx;
          }
        });
      }

      const carSpacing = 0.0175;
      tr.cars.forEach((car, ci) => {
        const ct = Math.max(0.001, Math.min(0.999, tr.t - tr.dir * ci * carSpacing));
        const pos = curve.getPointAt(ct);
        const tan = curve.getTangentAt(ct);
        const right = new THREE.Vector3().crossVectors(tan, up).normalize();
        const worldPos = pos.clone().addScaledVector(right, tr.trackOffset);

        const groundY = getTerrainY(worldPos.x, worldPos.z);
        // Hide underground cars unless X-Ray mode is active!
        car.visible = xrayMode || worldPos.y > groundY - 2.4;

        car.position.copy(worldPos);
        const lookPt = worldPos.clone().addScaledVector(tan, tr.dir);
        car.lookAt(lookPt);
      });
    }
  }

  scene.add(group);
  return { group, updateTrains };
}

/**
 * 520+ Seasonal Instanced Trees (Sakura Cherry Blossoms, Golden Ginkgo, Evergreens)
 */
function buildSeasonalTrees(scene) {
  const rand = seededRand(202611);
  const sakuraList = [];
  const ginkgoList = [];
  const evergreenList = [];

  // Helper: check if position collides with any building footprint
  const isClearOfBuildings = (x, z, pad = 4.5) => {
    for (const b of BUILDINGS) {
      if (Math.hypot(x - b.x, z - b.z) < Math.max(b.w, b.d) * 0.56 + pad) return false;
    }
    // Keep Sports Ground turf clear
    if (x > -246 && x < -118 && z > -94 && z < -10) return false;
    return true;
  };

  // 1. FAMOUS OOKAYAMA CHERRY BLOSSOM AVENUE (本館前プロムナード・桜並木!)
  // Double rows lining the central promenade from Taki Plaza to Honkan
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const cx = THREE.MathUtils.lerp(128, 98, t);
    const cz = THREE.MathUtils.lerp(-134, -18, t);
    sakuraList.push({ x: cx - 14 + (rand() - 0.5) * 2.5, z: cz + (rand() - 0.5) * 2, s: 1.05 + rand() * 0.45 });
    sakuraList.push({ x: cx + 16 + (rand() - 0.5) * 2.5, z: cz + (rand() - 0.5) * 2, s: 1.05 + rand() * 0.45 });
  }
  // Additional Sakura groves around Main Gate, Centennial Hall, Wood Deck, Library, West Slope, Midorigaoka
  const sakuraClusters = [
    [168, -196, 18, 12],
    [108, -110, 26, 16],
    [66, -120, 22, 12],
    [142, -32, 24, 14],
    [-112, -144, 34, 14],
    [-260, -182, 28, 12],
    [122, 224, 36, 14],
  ];
  for (const [cx, cz, rad, count] of sakuraClusters) {
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = rand() * rad;
      const x = cx + Math.cos(a) * r;
      const z = cz + Math.sin(a) * r;
      if (isClearOfBuildings(x, z, 3.2)) {
        sakuraList.push({ x, z, s: 0.85 + rand() * 0.55 });
      }
    }
  }

  // 2. GOLDEN GINKGO AVENUE (正門〜南地区〜石川台イチョウ並木!)
  for (let i = 0; i < 20; i++) {
    const t = i / 19;
    const x = THREE.MathUtils.lerp(65, -245, t);
    const z = THREE.MathUtils.lerp(62, 132, t);
    if (isClearOfBuildings(x, z - 8, 2.8)) ginkgoList.push({ x, z: z - 8, s: 1.0 + rand() * 0.4 });
    if (isClearOfBuildings(x, z + 8, 2.8)) ginkgoList.push({ x, z: z + 8, s: 1.0 + rand() * 0.4 });
  }
  // Additional Ginkgo trees across North, South, and Ishikawadai
  for (let i = 0; i < 95; i++) {
    const x = -355 + rand() * 570;
    const z = -290 + rand() * 530;
    if (isClearOfBuildings(x, z, 4.2)) {
      ginkgoList.push({ x, z, s: 0.85 + rand() * 0.5 });
    }
  }

  // 3. EVERGREEN & ZELKOVA CAMPUS CANOPY (Slopes, perimeter hills, green pockets)
  for (let i = 0; i < 310; i++) {
    const x = -395 + rand() * 645;
    const z = -335 + rand() * 615;
    if (isClearOfBuildings(x, z, 4.5)) {
      evergreenList.push({ x, z, s: 0.8 + rand() * 0.7 });
    }
  }

  // Shared Trunk + Multi-Cluster Organic Foliage Geometry (fluffy sakura clouds!)
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.4, 3.6, 7);
  trunkGeo.translate(0, 1.8, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4636, roughness: 0.95 });

  function makeOrganicClusterCrown() {
    const parts = [
      [0, 4.9, 0, 2.35],
      [1.45, 4.35, 0.75, 1.75],
      [-1.35, 4.45, 0.85, 1.8],
      [0.35, 4.3, -1.35, 1.7],
      [-0.8, 5.4, -0.7, 1.55],
    ].map(([cx, cy, cz, r]) => {
      const s = new THREE.SphereGeometry(r, 9, 7);
      s.scale(1.06, 0.86, 1.06);
      s.translate(cx, cy, cz);
      return s;
    });
    const merged = mergeGeometries(parts, false);
    merged.computeVertexNormals();
    return merged;
  }

  function makeGinkgoCrown() {
    const parts = [
      new THREE.ConeGeometry(2.3, 4.6, 8).translate(0, 4.4, 0),
      new THREE.ConeGeometry(1.75, 4.0, 8).translate(0, 6.2, 0),
    ];
    const merged = mergeGeometries(parts, false);
    merged.computeVertexNormals();
    return merged;
  }

  const crownGeo = makeOrganicClusterCrown();
  const ginkgoCrownGeo = makeGinkgoCrown();

  const makeForestGroup = (list, geo, colorHex) => {
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, list.length);
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      roughness: 0.82,
      flatShading: false,
    });
    const crowns = new THREE.InstancedMesh(geo, mat, list.length);
    trunks.castShadow = true;
    crowns.castShadow = true;
    crowns.receiveShadow = true;

    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    list.forEach((t, idx) => {
      const ty = getTerrainY(t.x, t.z);
      dummy.position.set(t.x, ty - 0.15, t.z);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(t.s, t.s, t.s);
      dummy.updateMatrix();
      trunks.setMatrixAt(idx, dummy.matrix);
      crowns.setMatrixAt(idx, dummy.matrix);
      // Slight natural hue variation per tree
      col.setHex(colorHex).offsetHSL((rand() - 0.5) * 0.03, (rand() - 0.5) * 0.08, (rand() - 0.5) * 0.08);
      crowns.setColorAt(idx, col);
    });
    trunks.instanceMatrix.needsUpdate = true;
    crowns.instanceMatrix.needsUpdate = true;
    if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
    scene.add(trunks, crowns);
    return { trunks, crowns, mat, list };
  };

  const sakura = makeForestGroup(sakuraList, crownGeo, 0xffbfd4);
  const ginkgo = makeForestGroup(ginkgoList, ginkgoCrownGeo, 0x6ea046);
  const evergreen = makeForestGroup(evergreenList, crownGeo, 0x3f6e3c);

  const SEASON_PALETTES = {
    spring: { sakura: 0xffc6d9, ginkgo: 0x73aa4a, evergreen: 0x3d733e },
    summer: { sakura: 0x457d3e, ginkgo: 0x4b873b, evergreen: 0x2d5e31 },
    autumn: { sakura: 0xc95a38, ginkgo: 0xf4c424, evergreen: 0x3b6338 },
    winter: { sakura: 0xb6bec7, ginkgo: 0x9aa4b0, evergreen: 0x4e665c },
  };

  function setSeason(season, clayMode = false) {
    if (clayMode) {
      sakura.mat.color.setHex(0xd8dde3);
      ginkgo.mat.color.setHex(0xcbd2da);
      evergreen.mat.color.setHex(0xc0c8d0);
      [sakura, ginkgo, evergreen].forEach((f) => {
        f.crowns.instanceColor = null;
        f.mat.needsUpdate = true;
      });
      return;
    }
    const pal = SEASON_PALETTES[season] || SEASON_PALETTES.spring;
    const applyCol = (forest, hex) => {
      forest.mat.color.setHex(0xffffff);
      const r = seededRand(hex);
      const c = new THREE.Color();
      const arr = new Float32Array(forest.list.length * 3);
      for (let i = 0; i < forest.list.length; i++) {
        c.setHex(hex).offsetHSL((r() - 0.5) * 0.025, (r() - 0.5) * 0.08, (r() - 0.5) * 0.09);
        arr[i * 3] = c.r;
        arr[i * 3 + 1] = c.g;
        arr[i * 3 + 2] = c.b;
      }
      forest.crowns.instanceColor = new THREE.InstancedBufferAttribute(arr, 3);
      forest.crowns.instanceColor.needsUpdate = true;
      forest.mat.needsUpdate = true;
    };
    applyCol(sakura, pal.sakura);
    applyCol(ginkgo, pal.ginkgo);
    applyCol(evergreen, pal.evergreen);
  }

  return { sakura, ginkgo, evergreen, setSeason };
}

/**
 * GPU Seasonal Particle System (2,200 Sakura Petals / Autumn Ginkgo Leaves / Winter Snow)
 */
function buildSeasonalParticles(scene, texLib) {
  const count = 2200;
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const rand = seededRand(7741);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = -280 + rand() * 540;
    positions[i * 3 + 1] = 8 + rand() * 75;
    positions[i * 3 + 2] = -260 + rand() * 480;
    phases[i] = rand() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    map: texLib.particles.spring,
    size: 2.2,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    alphaTest: 0.05,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  let currentSeason = 'spring';

  function setSeason(season) {
    currentSeason = season;
    mat.map = texLib.particles[season] || texLib.particles.spring;
    mat.size = season === 'spring' ? 2.1 : season === 'autumn' ? 2.4 : season === 'winter' ? 1.7 : 1.0;
    mat.opacity = season === 'summer' ? 0.25 : 0.88;
    mat.needsUpdate = true;
  }

  function update(dt, elapsed, enabled, clayMode) {
    points.visible = enabled && !clayMode;
    if (!points.visible) return;
    const posAttr = geo.attributes.position;
    const fallSpeed = currentSeason === 'winter' ? 5.2 : currentSeason === 'spring' ? 3.2 : currentSeason === 'autumn' ? 4.4 : 0.8;
    const windX = currentSeason === 'spring' ? 4.5 : currentSeason === 'autumn' ? 3.8 : 1.8;

    for (let i = 0; i < count; i++) {
      let x = posAttr.getX(i);
      let y = posAttr.getY(i);
      let z = posAttr.getZ(i);
      const ph = phases[i];

      x += (windX + Math.sin(elapsed * 1.4 + ph) * 2.2) * dt;
      y -= fallSpeed * dt;
      z += Math.cos(elapsed * 1.1 + ph) * 1.8 * dt;

      if (y < 2 || x > 280) {
        x = -280 + ((ph * 173.1) % 520);
        y = 65 + (ph * 11.7) % 24;
        z = -260 + ((ph * 97.3) % 480);
      }
      posAttr.setXYZ(i, x, y, z);
    }
    posAttr.needsUpdate = true;
  }

  return { points, setSeason, update };
}

/**
 * Campus Streetlamps + Animated Walking Students along the Walkgraph
 */
function buildLivingCampus(scene, mats) {
  // 1. 85 Streetlamps along walkways
  const nodeMap = new Map(WALK_NODES.map((n) => [n.id, n]));
  const lampPositions = [];
  WALK_EDGES.forEach(([aId, bId], idx) => {
    if (idx % 2 !== 0) return;
    const a = nodeMap.get(aId);
    const b = nodeMap.get(bId);
    if (!a || !b) return;
    const mx = (a.x + b.x) / 2 + 2.8;
    const mz = (a.z + b.z) / 2 + 2.2;
    lampPositions.push([mx, getTerrainY(mx, mz), mz]);
  });

  const poleGeo = new THREE.CylinderGeometry(0.1, 0.14, 4.6, 6);
  poleGeo.translate(0, 2.3, 0);
  const bulbGeo = new THREE.SphereGeometry(0.38, 8, 8);
  bulbGeo.translate(0, 4.7, 0);

  const poles = new THREE.InstancedMesh(poleGeo, mats.metalDark, lampPositions.length);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff0cc,
    emissive: new THREE.Color(0xffcf7a),
    emissiveIntensity: 0.0,
    roughness: 0.2,
  });
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, lampPositions.length);
  const dummy = new THREE.Object3D();
  lampPositions.forEach(([x, y, z], i) => {
    dummy.position.set(x, y, z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poles.setMatrixAt(i, dummy.matrix);
    bulbs.setMatrixAt(i, dummy.matrix);
  });
  scene.add(poles, bulbs);

  // 2. 110 Animated Students Walking Along Campus Paths
  const studentCount = 110;
  const studentGeo = new THREE.CapsuleGeometry(0.32, 1.0, 4, 6);
  studentGeo.translate(0, 0.9, 0);
  const studentMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 });
  const studentsMesh = new THREE.InstancedMesh(studentGeo, studentMat, studentCount);
  studentsMesh.castShadow = true;

  const validEdges = WALK_EDGES.map(([a, b]) => [nodeMap.get(a), nodeMap.get(b)]).filter(
    ([a, b]) => a && b
  );
  const rand = seededRand(9921);
  const palette = [0x1e3a8a, 0x0f766e, 0xb91c1c, 0x334155, 0x6d28d9, 0xd97706, 0x2563eb, 0x475569];
  const agents = [];
  const col = new THREE.Color();

  for (let i = 0; i < studentCount; i++) {
    const edgeIdx = Math.floor(rand() * validEdges.length);
    agents.push({
      edgeIdx,
      t: rand(),
      dir: rand() > 0.5 ? 1 : -1,
      speed: 0.04 + rand() * 0.05,
      laneOffset: (rand() - 0.5) * 2.4,
      bobPhase: rand() * Math.PI * 2,
    });
    col.setHex(palette[Math.floor(rand() * palette.length)]);
    studentsMesh.setColorAt(i, col);
  }
  if (studentsMesh.instanceColor) studentsMesh.instanceColor.needsUpdate = true;
  scene.add(studentsMesh);

  function updateLiving(dt, elapsed, nightFactor, visible) {
    bulbMat.emissiveIntensity = THREE.MathUtils.lerp(0.05, 3.2, nightFactor);
    studentsMesh.visible = visible;
    if (!visible) return;

    for (let i = 0; i < studentCount; i++) {
      const ag = agents[i];
      ag.t += ag.dir * ag.speed * dt;
      if (ag.t > 1) {
        ag.t = 1;
        ag.dir = -1;
      } else if (ag.t < 0) {
        ag.t = 0;
        ag.dir = 1;
      }
      const [a, b] = validEdges[ag.edgeIdx];
      const x = THREE.MathUtils.lerp(a.x, b.x, ag.t) + ag.laneOffset;
      const z = THREE.MathUtils.lerp(a.z, b.z, ag.t);
      const y = getTerrainY(x, z) + Math.abs(Math.sin(elapsed * 6.5 + ag.bobPhase)) * 0.14;
      dummy.position.set(x, y, z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      studentsMesh.setMatrixAt(i, dummy.matrix);
    }
    studentsMesh.instanceMatrix.needsUpdate = true;
  }

  return { poles, bulbs, bulbMat, studentsMesh, updateLiving };
}

/**
 * Surrounding Urban Context Massing (Ookayama shopping district & Meguro/Ota blocks)
 */
function buildUrbanContext(scene) {
  const blocks = generateContextBlocks();
  const geo = new THREE.BoxGeometry(1, 1, 1);
  geo.translate(0, 0.5, 0);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xdce2e8,
    roughness: 0.88,
    metalness: 0.04,
    transparent: true,
    opacity: 0.78,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, blocks.length);
  mesh.receiveShadow = true;

  const dummy = new THREE.Object3D();
  blocks.forEach((b, i) => {
    const y = getTerrainY(b.x, b.z) - 4;
    dummy.position.set(b.x, y, b.z);
    dummy.rotation.set(0, b.rot, 0);
    dummy.scale.set(b.w, b.h + 4, b.d);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  scene.add(mesh);
  return { mesh, mat };
}

/**
 * Master World Builder
 */
export function buildCampusWorld(scene, texLib) {
  const mats = createBuildingMaterialPalette(texLib);
  const terrain = buildTerrain(scene);
  const amenities = buildGroundAmenities(scene, mats, texLib);
  const xrayGroup = buildUndergroundXRayLayer(scene);
  const railway = buildTokyuRailwayAndTrains(scene, mats);
  const trees = buildSeasonalTrees(scene);
  const particles = buildSeasonalParticles(scene, texLib);
  const living = buildLivingCampus(scene, mats);
  const urbanContext = buildUrbanContext(scene);

  // Build All 48 Campus Buildings & Landmarks
  const buildingsGroup = new THREE.Group();
  const buildingRecords = new Map();
  const clickableMeshes = [];

  // Shared Architectural Clay Model Material + District Color Materials
  const clayMat = new THREE.MeshStandardMaterial({
    color: 0xf4f2ed,
    roughness: 0.78,
    metalness: 0.02,
  });
  const clayHeroMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0x2563eb),
    emissiveIntensity: 0.08,
    roughness: 0.55,
  });
  const districtMats = {};
  for (const [k, d] of Object.entries(DISTRICTS)) {
    districtMats[k] = new THREE.MeshStandardMaterial({
      color: new THREE.Color(d.color),
      roughness: 0.55,
      metalness: 0.1,
    });
  }
  const xrayGhostMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    roughness: 0.3,
  });
  const clayTurfMat = new THREE.MeshStandardMaterial({
    color: 0xd5dce0,
    roughness: 0.88,
  });

  for (const b of BUILDINGS) {
    const bGroup = buildCampusBuildingMesh(b, mats, texLib);
    const groundY = getTerrainY(b.x, b.z);
    bGroup.position.set(b.x, groundY, b.z);
    bGroup.rotation.y = b.rot;
    bGroup.userData.buildingId = b.id;

    // Store original materials per mesh for seamless Clay/District/Normal/X-Ray switching
    const childMeshes = [];
    bGroup.traverse((obj) => {
      if (obj.isMesh) {
        obj.userData.buildingId = b.id;
        obj.userData.origMaterial = obj.material;
        clickableMeshes.push(obj);
        childMeshes.push(obj);
      }
    });

    // Subtle ground-hugging double selection halo ring (depth-tested so it never clips awkwardly!)
    const haloRad = Math.max(b.w, b.d) * 0.58;
    const haloGeo = new THREE.RingGeometry(haloRad * 0.94, haloRad, 48);
    haloGeo.rotateX(-Math.PI / 2);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.y = 0.55;
    halo.visible = false;
    bGroup.add(halo);

    buildingsGroup.add(bGroup);
    buildingRecords.set(b.id, {
      data: b,
      group: bGroup,
      meshes: childMeshes,
      halo,
      groundY,
    });
  }
  scene.add(buildingsGroup);

  // Selection & Hover state management
  let hoveredId = null;
  let selectedId = null;

  function setHoveredBuilding(id) {
    if (hoveredId === id) return;
    if (hoveredId && hoveredId !== selectedId) {
      const prev = buildingRecords.get(hoveredId);
      if (prev) prev.halo.visible = false;
    }
    hoveredId = id;
    if (hoveredId) {
      const rec = buildingRecords.get(hoveredId);
      if (rec) {
        rec.halo.visible = true;
        rec.halo.material.color.setHex(hoveredId === selectedId ? 0xfbbf24 : 0x38bdf8);
      }
    }
  }

  function setSelectedBuilding(id) {
    if (selectedId) {
      const prev = buildingRecords.get(selectedId);
      if (prev) prev.halo.visible = false;
    }
    selectedId = id;
    if (selectedId) {
      const rec = buildingRecords.get(selectedId);
      if (rec) {
        rec.halo.visible = true;
        rec.halo.material.color.setHex(0xfbbf24);
      }
    }
  }

  /**
   * Apply Visual Mode: 'normal' | 'district' | 'clay'
   */
  let currentVisualMode = 'normal';
  let currentDistrictFilter = 'all';
  let lastXRayApplied = false;

  const XRAY_GHOST_BUILDINGS = new Set(['taki-plaza', 'library', 'ookayama-station']);

  function applyBuildingMaterials(visualMode, districtFilter = currentDistrictFilter, xrayMode = lastXRayApplied) {
    currentVisualMode = visualMode;
    currentDistrictFilter = districtFilter;
    lastXRayApplied = xrayMode;

    for (const rec of buildingRecords.values()) {
      const d = rec.data;
      const matchesFilter = districtFilter === 'all' || d.district === districtFilter;
      const isXRayTarget = xrayMode && XRAY_GHOST_BUILDINGS.has(d.id);

      for (const m of rec.meshes) {
        if (xrayMode && m.userData.isFoundation) {
          m.visible = false;
          continue;
        }
        if (isXRayTarget) {
          m.material = xrayGhostMat;
          m.visible = true;
          continue;
        }
        if (visualMode === 'clay') {
          m.material = d.heroType ? clayHeroMat : clayMat;
        } else if (visualMode === 'district') {
          m.material = districtMats[d.district] || mats.campus_cream;
        } else {
          m.material = m.userData.origMaterial;
        }
        m.visible = matchesFilter || visualMode === 'clay';
      }
      rec.group.scale.setScalar(matchesFilter ? 1.0 : 0.96);
    }

    // Match sports turf & tennis courts cleanly to Architectural Clay Model Mode
    amenities.turfMesh.material = visualMode === 'clay' ? clayTurfMat : amenities.turfMat;
    amenities.tcPad.material = visualMode === 'clay' ? clayTurfMat : amenities.tcMat;

    urbanContext.mat.color.setHex(visualMode === 'clay' ? 0xe5e7eb : 0xdce2e8);
    urbanContext.mat.opacity = visualMode === 'clay' ? 0.55 : 0.78;
    terrain.material.userData.uniforms.uClayMode.value = visualMode === 'clay' ? 1.0 : 0.0;
  }

  /**
   * Update night window lighting across all buildings (supports Array & Single materials!)
   */
  function updateLighting(nightFactor, sunsetFactor, xrayMode, elapsed) {
    if (xrayMode !== lastXRayApplied) {
      applyBuildingMaterials(currentVisualMode, currentDistrictFilter, xrayMode);
    }

    const windowGlow = THREE.MathUtils.lerp(0.0, 1.35, nightFactor) + sunsetFactor * 0.25;
    const accentGlow = THREE.MathUtils.lerp(0.12, 1.5, nightFactor) + sunsetFactor * 0.35;

    for (const rec of buildingRecords.values()) {
      for (const m of rec.meshes) {
        const orig = m.userData.origMaterial;
        if (!orig) continue;
        const list = Array.isArray(orig) ? orig : [orig];
        for (const mat of list) {
          if (mat.userData?.isBuildingWindow) {
            mat.emissiveIntensity = windowGlow;
          } else if (mat.userData?.isNightGlow) {
            mat.emissiveIntensity = accentGlow;
          }
        }
      }
    }
    mats.darkGlaze.emissiveIntensity = windowGlow * 0.55;
    mats.cheesecakeGlass.emissive = new THREE.Color(0xffdfa6);
    mats.cheesecakeGlass.emissiveIntensity = nightFactor * 0.42;

    if (selectedId) {
      const rec = buildingRecords.get(selectedId);
      if (rec) {
        const s = 1.0 + Math.sin(elapsed * 4.0) * 0.03;
        rec.halo.scale.set(s, s, 1);
      }
    }

    xrayGroup.visible = xrayMode;
    terrain.material.userData.uniforms.uXRayMode.value = xrayMode ? 1.0 : 0.0;
    terrain.material.depthWrite = !xrayMode;
    urbanContext.mesh.visible = !xrayMode;
  }

  return {
    terrain,
    buildingsGroup,
    buildingRecords,
    clickableMeshes,
    xrayGroup,
    railway,
    trees,
    particles,
    living,
    amenities,
    setHoveredBuilding,
    setSelectedBuilding,
    applyBuildingMaterials,
    updateLighting,
  };
}
