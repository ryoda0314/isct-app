/**
 * Architectural Museum Procedural 3D Building Generator
 * - Builds 14 custom-sculpted Hero Landmark Architectures atop real OSM footprints
 *   (Main Building w/ Live Clock Tower, Centennial Hall w/ 11m Half-Cylinder,
 *    Kengo Kuma's Taki Plaza Green Hill, Koichi Yasuda's "Cheesecake" Library,
 *    Yoshiro Taniguchi's 70th Auditorium, EEI Solar Envelope Tower, W8 Skybridge,
 *    Ookayama Station & Tokyu Hospital, Kuramae Hall, W1, W5, W9, ELSI-1)
 * - Builds all 115 real campus buildings with foundation skirts, floor-scaled PBR
 *   facades, parapets, and rooftop mechanical units
 * - Merges 4,116 surrounding urban context buildings into a single ultra-fast draw call
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const AREA_COLORS = {
  east: '#38bdf8',
  west: '#a78bfa',
  south: '#fb923c',
  north: '#34d399',
  midorigaoka: '#f472b6',
  ishikawadai: '#facc15',
  station: '#f87171',
};

export const AREA_LABELS = {
  ja: {
    east: '大岡山東地区',
    west: '大岡山西地区',
    south: '大岡山南地区',
    north: '大岡山北地区',
    midorigaoka: '緑が丘地区',
    ishikawadai: '石川台地区',
    station: '駅・ゲートウェイ',
  },
  en: {
    east: 'Ookayama East',
    west: 'Ookayama West',
    south: 'Ookayama South',
    north: 'Ookayama North',
    midorigaoka: 'Midorigaoka',
    ishikawadai: 'Ishikawadai',
    station: 'Station Gateway',
  },
};

function makePolygonShape(ring, holes = []) {
  // PlaneGeometry/Shape uses (x, y) -> after rotateX(-PI/2), y becomes -z!
  // So map world (x, z) -> shape (x, -z)
  const shape = new THREE.Shape();
  shape.moveTo(ring[0][0], -ring[0][1]);
  for (let i = 1; i < ring.length; i++) {
    shape.lineTo(ring[i][0], -ring[i][1]);
  }
  shape.closePath();

  for (const h of holes) {
    if (h.length < 3) continue;
    const path = new THREE.Path();
    path.moveTo(h[0][0], -h[0][1]);
    for (let i = 1; i < h.length; i++) {
      path.lineTo(h[i][0], -h[i][1]);
    }
    path.closePath();
    shape.holes.push(path);
  }
  return shape;
}

function polygonPerimeter(ring) {
  let p = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    p += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  return p;
}

function polygonBounds(ring) {
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const [x, z] of ring) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return { minX, maxX, minZ, maxZ, w: maxX - minX, d: maxZ - minZ };
}

/** Dominant edge angle of polygon (radians in XZ plane) */
function dominantAngle(ring) {
  let longest = 0, angle = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len > longest) {
      longest = len;
      angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    }
  }
  return angle;
}

/** Build extruded geometry with clean world-metric UVs on side walls */
function buildFootprintPrism(ring, holes, bottomY, height) {
  const shape = makePolygonShape(ring, holes);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 1,
  });
  // Extrude goes along +Z in shape space; rotateX(-PI/2) sends +Z -> +Y and shape +Y -> -Z!
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bottomY, 0);

  // Normalize side UVs into metric repeat (0..1 per facade repeat unit)
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  const totalPerim = Math.max(20, polygonPerimeter(ring));

  for (let i = 0; i < pos.count; i++) {
    const ny = Math.abs(norm.getY(i));
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    if (ny > 0.75) {
      // Roof / bottom cap
      uv.setXY(i, px * 0.04, pz * 0.04);
    } else {
      // Side walls: pick horizontal coordinate orthogonal to normal
      const nx = Math.abs(norm.getX(i));
      const hCoord = nx > 0.5 ? pz : px;
      const u = hCoord / totalPerim;
      const v = (py - bottomY) / Math.max(height, 1);
      uv.setXY(i, u, v);
    }
  }
  uv.needsUpdate = true;
  return geo;
}

export class BuildingSystem {
  constructor(scene, terrain, materials, campusData, contextBuildings) {
    this.scene = scene;
    this.terrain = terrain;
    this.materials = materials;
    this.campusData = campusData;
    this.contextBuildings = contextBuildings;

    this.campusGroup = new THREE.Group();
    this.campusGroup.name = 'campus-buildings';
    scene.add(this.campusGroup);

    this.buildingEntries = new Map(); // id -> { data, group, meshes, origMats, outlineMesh }
    this.pickableMeshes = [];
    this.clockHands = []; // Live animated Main Building clock tower hands!
    this.districtMode = false;
    this.activeDistrict = 'all';
    this.selectedId = null;
    this.hoveredId = null;

    this.buildCampusBuildings();
    this.buildWest8Skybridge();
    this.buildContextUrbanMass();
  }

  registerBuilding(data, group) {
    const meshes = [];
    const origColors = new Map();
    group.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.userData.buildingId = data.id;
        meshes.push(obj);
        this.pickableMeshes.push(obj);
        if (Array.isArray(obj.material)) {
          origColors.set(obj.uuid, obj.material.map((m) => m.color ? m.color.clone() : null));
        } else if (obj.material?.color) {
          origColors.set(obj.uuid, obj.material.color.clone());
        }
      }
    });

    // Subtle selection / hover edge highlight wireframe
    const topY = (data.groundElev - this.terrain.baseElevation) + data.height;
    const baseY = (data.minGroundElev - this.terrain.baseElevation) - 1.5;
    const hlGeo = buildFootprintPrism(data.polygon, [], baseY, topY - baseY + 0.35);
    const edges = new THREE.EdgesGeometry(hlGeo, 24);
    const lineMat = new THREE.LineBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.0,
    });
    const outline = new THREE.LineSegments(edges, lineMat);
    outline.visible = false;
    group.add(outline);
    hlGeo.dispose();

    this.campusGroup.add(group);
    this.buildingEntries.set(data.id, {
      data,
      group,
      meshes,
      origColors,
      outline,
      topY,
    });
  }

  buildCampusBuildings() {
    for (const b of this.campusData.buildings) {
      const group = new THREE.Group();
      group.name = b.id;

      const groundY = b.groundElev - this.terrain.baseElevation;
      const minY = b.minGroundElev - this.terrain.baseElevation;
      // Foundation skirt extending 4.5m below lowest terrain point so sloped buildings sit firmly
      const skirtBase = minY - 4.5;
      const totalH = (groundY + b.height) - skirtBase;

      if (b.heroType === 'main-building') {
        this.sculptMainBuilding(group, b, skirtBase, groundY, totalH);
      } else if (b.heroType === 'centennial-hall') {
        this.sculptCentennialHall(group, b, skirtBase, groundY, totalH);
      } else if (b.heroType === 'taki-plaza') {
        this.sculptTakiPlaza(group, b, skirtBase, groundY);
      } else if (b.heroType === 'library') {
        this.sculptLibraryCheesecake(group, b, skirtBase, groundY);
      } else if (b.heroType === 'auditorium') {
        this.sculptAuditorium70(group, b, skirtBase, groundY, totalH);
      } else if (b.heroType === 'eei-building') {
        this.sculptEEIBuilding(group, b, skirtBase, groundY, totalH);
      } else if (b.heroType === 'ookayama-station') {
        this.sculptOokayamaStation(group, b, skirtBase, groundY, totalH);
      } else if (b.heroType === 'kuramae-hall') {
        this.sculptKuramaeHall(group, b, skirtBase, groundY, totalH);
      } else if (b.heroType === 'west-8') {
        this.sculptWest8Tower(group, b, skirtBase, groundY, totalH);
      } else if (b.heroType === 'west-9') {
        this.sculptWest9(group, b, skirtBase, groundY, totalH);
      } else if (b.heroType === 'west-1') {
        this.sculptWest1Heritage(group, b, skirtBase, groundY, totalH);
      } else if (b.heroType === 'west-5') {
        this.sculptWest5Tsubame(group, b, skirtBase, groundY, totalH);
      } else if (b.heroType === 'elsi-1') {
        this.sculptElsi1(group, b, skirtBase, groundY, totalH);
      } else {
        this.buildStandardBuilding(group, b, skirtBase, groundY, totalH);
      }

      this.registerBuilding(b, group);
    }
  }

  // ---------- Standard Campus Building with Parapet & Rooftop Mechanical Details ----------
  buildStandardBuilding(group, b, skirtBase, groundY, totalH) {
    const perim = polygonPerimeter(b.polygon);
    const wallMat = this.materials.createScaledFacade(b.facadeStyle, perim, totalH, Math.max(b.levels, totalH / 3.8));
    const roofMat = b.heritage ? this.materials.roofMaterials.heritage : this.materials.roofMaterials.default;

    const geo = buildFootprintPrism(b.polygon, b.holes, skirtBase, totalH);
    const mesh = new THREE.Mesh(geo, [roofMat, wallMat]);
    group.add(mesh);

    // Crisp architectural parapet & rooftop penthouse/HVAC on medium/large buildings
    if (b.areaSqm > 220) {
      const topY = skirtBase + totalH;
      const bounds = polygonBounds(b.polygon);
      const pw = Math.min(bounds.w * 0.28, 12);
      const pd = Math.min(bounds.d * 0.28, 9);
      const ph = 2.2 + ((b.osmId % 5) * 0.35);
      const pent = new THREE.Mesh(
        new THREE.BoxGeometry(pw, ph, pd),
        new THREE.MeshStandardMaterial({ color: '#8f98a2', roughness: 0.82 })
      );
      pent.position.set(b.cx, topY + ph * 0.5, b.cz);
      pent.rotation.y = -dominantAngle(b.polygon);
      group.add(pent);

      // Rooftop HVAC chiller boxes
      const hvacMat = new THREE.MeshStandardMaterial({ color: '#b4bcc6', roughness: 0.65, metalness: 0.3 });
      for (let k = -1; k <= 1; k += 2) {
        const unit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.3, 1.8), hvacMat);
        unit.position.set(b.cx + k * (pw * 0.55 + 2.2), topY + 0.65, b.cz);
        group.add(unit);
      }
    }
  }

  // ---------- 1. Main Building (1934 Registered Cultural Property + Live Clock Tower) ----------
  sculptMainBuilding(group, b, skirtBase, groundY, totalH) {
    const perim = polygonPerimeter(b.polygon);
    const wallMat = this.materials.createScaledFacade('heritage-tile', perim, totalH, 4.5);
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#cfc5b4', roughness: 0.78, metalness: 0.05 });
    const darkStoneMat = new THREE.MeshStandardMaterial({ color: '#9c9282', roughness: 0.84 });
    const roofMat = this.materials.roofMaterials.heritage;

    // Main 27-vertex + 5-courtyard body
    const bodyGeo = buildFootprintPrism(b.polygon, b.holes, skirtBase, totalH);
    group.add(new THREE.Mesh(bodyGeo, [roofMat, wallMat]));

    // Stone cornice & parapet band crowning the entire footprint
    const topY = skirtBase + totalH;
    const corniceGeo = buildFootprintPrism(b.polygon, b.holes, topY - 0.5, 1.15);
    group.add(new THREE.Mesh(corniceGeo, [roofMat, stoneMat]));

    // Exact Main Building front central bay from audited 27-pt OSM footprint:
    // North protruding facade runs from (51.6, 8.8) to (83.7, 13.2) -> angle +0.136 rad (+7.8°)
    const frontAngle = 0.136;
    const frontX = 66.9;
    const frontZ = 16.5;

    // Central Heritage Clock Tower Assembly
    const towerGroup = new THREE.Group();
    towerGroup.position.set(frontX, topY, frontZ);
    towerGroup.rotation.y = -frontAngle;

    // Lower tower pedestal
    const towerBase = new THREE.Mesh(new THREE.BoxGeometry(15.5, 5.5, 13.5), wallMat);
    towerBase.position.y = 2.75;
    towerGroup.add(towerBase);

    // Stone stringcourse cornice
    const band1 = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.85, 14.6), stoneMat);
    band1.position.y = 5.6;
    towerGroup.add(band1);

    // Iconic Clock Chamber Shaft
    const clockShaft = new THREE.Mesh(new THREE.BoxGeometry(11.6, 9.2, 11.6), wallMat);
    clockShaft.position.y = 10.2;
    towerGroup.add(clockShaft);

    // Corner pilasters on clock tower
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(1.5, 9.4, 1.5), stoneMat);
        pil.position.set(sx * 5.6, 10.2, sz * 5.6);
        towerGroup.add(pil);
      }
    }

    // Stepped Art-Deco / Romanesque Crown
    const crown1 = new THREE.Mesh(new THREE.BoxGeometry(12.6, 1.0, 12.6), stoneMat);
    crown1.position.y = 15.1;
    towerGroup.add(crown1);
    const crown2 = new THREE.Mesh(new THREE.BoxGeometry(9.2, 2.4, 9.2), darkStoneMat);
    crown2.position.y = 16.8;
    towerGroup.add(crown2);
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.3, 4.5, 8), stoneMat);
    finial.position.y = 20.0;
    towerGroup.add(finial);

    // 4 Illuminated Live Clock Faces (hands animate with Time Slider!)
    const faceMat = new THREE.MeshStandardMaterial({
      color: '#f8f5ec',
      emissive: '#ffe9b8',
      emissiveIntensity: 0.4,
      roughness: 0.35,
    });
    this.materials.emissiveMaterials.push(faceMat);
    const rimMat = new THREE.MeshStandardMaterial({ color: '#3b332a', roughness: 0.4, metalness: 0.5 });
    const handMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.3 });

    const faceDirs = [
      { pos: [0, 10.6, -5.92], rotY: Math.PI },
      { pos: [0, 10.6, 5.92], rotY: 0 },
      { pos: [5.92, 10.6, 0], rotY: Math.PI / 2 },
      { pos: [-5.92, 10.6, 0], rotY: -Math.PI / 2 },
    ];
    for (const fd of faceDirs) {
      const fGroup = new THREE.Group();
      fGroup.position.set(...fd.pos);
      fGroup.rotation.y = fd.rotY;

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.22, 28), rimMat);
      rim.rotation.x = Math.PI / 2;
      fGroup.add(rim);

      const dial = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.28, 28), faceMat);
      dial.rotation.x = Math.PI / 2;
      fGroup.add(dial);

      // Hour & Minute pivots
      const hPivot = new THREE.Group();
      hPivot.position.z = 0.2;
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.19, 1.15, 0.08), handMat);
      hBar.position.y = 0.45;
      hPivot.add(hBar);
      fGroup.add(hPivot);

      const mPivot = new THREE.Group();
      mPivot.position.z = 0.24;
      const mBar = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.65, 0.08), handMat);
      mBar.position.y = 0.68;
      mPivot.add(mBar);
      fGroup.add(mPivot);

      this.clockHands.push({ hour: hPivot, minute: mPivot });
      towerGroup.add(fGroup);
    }
    group.add(towerGroup);

    // Ceremonial Izu-Stone Entrance Portico with Triple Arches facing the Sakura Promenade
    const portico = new THREE.Group();
    portico.position.set(67.6, groundY, 10.6);
    portico.rotation.y = -frontAngle;
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(17.5, 1.4, 6.4), stoneMat);
    porchRoof.position.set(0, 6.4, -2.8);
    portico.add(porchRoof);
    for (const px of [-7.2, -2.4, 2.4, 7.2]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.15, 6.4, 1.15), stoneMat);
      col.position.set(px, 3.2, -5.2);
      portico.add(col);
    }
    const steps = new THREE.Mesh(new THREE.BoxGeometry(16, 1.1, 3.4), darkStoneMat);
    steps.position.set(0, 0.55, -6.6);
    portico.add(steps);
    group.add(portico);
  }

  // ---------- 2. Centennial Hall (1987 Kazuo Shinohara — Iconic 11m Half-Cylinder) ----------
  sculptCentennialHall(group, b, skirtBase, groundY, totalH) {
    const perim = polygonPerimeter(b.polygon);
    const metalMat = this.materials.createScaledFacade('shinohara-metal', perim, totalH * 0.72, 3.5);
    const stainlessMat = new THREE.MeshStandardMaterial({
      color: '#cfd7e0',
      roughness: 0.24,
      metalness: 0.80,
    });
    const darkGlassMat = new THREE.MeshStandardMaterial({
      color: '#182b40',
      emissive: '#ffcf86',
      emissiveIntensity: 0.0,
      roughness: 0.14,
      metalness: 0.35,
    });
    this.materials.emissiveMaterials.push(darkGlassMat);

    // Lower geometric postmodern podium & stepped aluminum volumes
    const baseH = totalH * 0.65;
    const baseGeo = buildFootprintPrism(b.polygon, [], skirtBase, baseH);
    group.add(new THREE.Mesh(baseGeo, [this.materials.roofMaterials.metal, metalMat]));

    // Diagonal colliding geometric block & Half-Cylinder aligned along true SW-NE 45° axis
    // Audited OSM footprint thrusts from SW (131,-186) to NE (162,-217) facing Ookayama Station!
    const topBaseY = skirtBase + baseH;
    const cylGroup = new THREE.Group();
    cylGroup.position.set(145.5, topBaseY + 1.1, -201.5);
    cylGroup.rotation.y = Math.PI * 0.25; // Exact +45° SW-to-NE piercing axis

    // Secondary black-framed vertical stair core
    const stairTower = new THREE.Mesh(new THREE.BoxGeometry(8.5, 9.2, 7.8), metalMat);
    stairTower.position.set(-10.5, 1.4, 3.2);
    cylGroup.add(stairTower);

    // Iconic 11m-diameter Stainless-Steel Half-Cylinder ("Gundam" upper restaurant & gallery tube)
    const cylRadius = 5.6;
    const cylLen = 45.0;
    const halfCylGeo = new THREE.CylinderGeometry(
      cylRadius, cylRadius, cylLen, 36, 1, false, 0, Math.PI
    );
    halfCylGeo.rotateZ(Math.PI / 2);
    halfCylGeo.rotateX(-Math.PI / 2); // Flat top deck, curved metallic belly bulging downward
    const halfCyl = new THREE.Mesh(halfCylGeo, stainlessMat);
    halfCyl.position.set(0, cylRadius + 0.8, 0);
    cylGroup.add(halfCyl);

    // Flat metallic deck roof capping the inverted half-cylinder
    const flatRoof = new THREE.Mesh(
      new THREE.BoxGeometry(cylLen + 0.4, 0.7, cylRadius * 2 + 0.4),
      stainlessMat
    );
    flatRoof.position.set(0, cylRadius + 1.15, 0);
    cylGroup.add(flatRoof);

    // Glazed semicircular end-caps (Restaurant Tsunobue vista toward Ookayama Station & Campus)
    for (const side of [-1, 1]) {
      const capGeo = new THREE.CircleGeometry(cylRadius - 0.35, 28, Math.PI, Math.PI);
      const cap = new THREE.Mesh(capGeo, darkGlassMat);
      cap.position.set(side * (cylLen * 0.5 + 0.08), cylRadius + 0.8, 0);
      cap.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      cylGroup.add(cap);
    }

    // Exterior steel structural rib rings wrapping the half-cylinder
    const ribMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.4, metalness: 0.7 });
    for (let x = -cylLen * 0.43; x <= cylLen * 0.43; x += 4.4) {
      const ribGeo = new THREE.TorusGeometry(cylRadius + 0.12, 0.16, 8, 24, Math.PI);
      ribGeo.rotateY(Math.PI / 2);
      ribGeo.rotateX(Math.PI);
      const rib = new THREE.Mesh(ribGeo, ribMat);
      rib.position.set(x, cylRadius + 0.8, 0);
      cylGroup.add(rib);
    }

    group.add(cylGroup);
  }

  // ---------- 3. Hisao & Hiroko Taki Plaza (2020 Kengo Kuma — Terraced Green Hill & Wood Louvers) ----------
  sculptTakiPlaza(group, b, skirtBase, groundY) {
    const perim = polygonPerimeter(b.polygon);
    const woodMat = this.materials.createScaledFacade('kuma-wood', perim, 9.8, 2.6);
    const deckMat = this.materials.roofMaterials.wood;
    const greenMat = this.materials.roofMaterials.green;
    const concreteMat = new THREE.MeshStandardMaterial({ color: '#cbd2d9', roughness: 0.82 });

    // Lower partially sunken perimeter volume
    const lowerH = (groundY + 4.4) - skirtBase;
    const baseGeo = buildFootprintPrism(b.polygon, [], skirtBase, lowerH);
    group.add(new THREE.Mesh(baseGeo, [deckMat, woodMat]));

    // Kengo Kuma's Fan-Shaped Terraced "Green Hill" stepped roofs & cantilevered timber decks
    // Rising gently from Main Bldg side toward East/Station side so clock tower vista stays open
    const bounds = polygonBounds(b.polygon);
    const steps = 6;
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const shrink = 1.0 - t * 0.48;
      // Offset toward northeast corner to create the signature ascending green slope
      const offX = t * bounds.w * 0.16;
      const offZ = -t * bounds.d * 0.14;
      const steppedRing = b.polygon.map(([px, pz]) => [
        b.cx + (px - b.cx) * shrink + offX,
        b.cz + (pz - b.cz) * shrink + offZ,
      ]);
      const slabY = groundY + 4.2 + i * 0.92;
      const slabGeo = buildFootprintPrism(steppedRing, [], slabY, 0.96);
      const isGreenBand = i % 2 === 1;
      group.add(new THREE.Mesh(slabGeo, [isGreenBand ? greenMat : deckMat, woodMat]));

      // Cantilevered slender white RC edge fascia under each terrace
      const fasciaGeo = buildFootprintPrism(steppedRing, [], slabY - 0.15, 0.22);
      group.add(new THREE.Mesh(fasciaGeo, [concreteMat, concreteMat]));
    }

    // Perimeter vertical timber louver fins for unmistakable Kengo Kuma crispness
    const finMat = new THREE.MeshStandardMaterial({ color: '#b48352', roughness: 0.72 });
    const ring = b.polygon;
    for (let i = 0; i < ring.length; i++) {
      const p1 = ring[i];
      const p2 = ring[(i + 1) % ring.length];
      const segLen = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      const count = Math.floor(segLen / 1.4);
      const ang = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]);
      for (let k = 1; k < count; k++) {
        const u = k / count;
        const fx = p1[0] + (p2[0] - p1[0]) * u;
        const fz = p1[1] + (p2[1] - p1[1]) * u;
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.6, 0.48), finMat);
        fin.position.set(fx, groundY + 2.3, fz);
        fin.rotation.y = -ang;
        group.add(fin);
      }
    }
  }

  // ---------- 4. Institute Library "Cheesecake" (2011 Koichi Yasuda — Triangular Glazed Wedge + V-Columns) ----------
  sculptLibraryCheesecake(group, b, skirtBase, groundY) {
    const h = 12.6;
    const totalH = (groundY + h) - skirtBase;

    // Luminous inner reading-room core (glows warmly at night through the glass facade!)
    const coreRing = b.polygon.map(([px, pz]) => [
      b.cx + (px - b.cx) * 0.82,
      b.cz + (pz - b.cz) * 0.82,
    ]);
    const coreMat = new THREE.MeshStandardMaterial({
      color: '#e5dcc8',
      emissive: '#ffd58a',
      emissiveIntensity: 0.0,
      roughness: 0.65,
    });
    this.materials.emissiveMaterials.push(coreMat);
    const coreGeo = buildFootprintPrism(coreRing, [], groundY + 0.4, h - 1.4);
    group.add(new THREE.Mesh(coreGeo, coreMat));

    // Translucent Low-E Glass Outer Wedge with Vertical PV Louvers
    const glassMat = new THREE.MeshStandardMaterial({
      color: '#9ec4df',
      map: this.materials.getFacade('glass-louver').map,
      emissiveMap: this.materials.getFacade('glass-louver').emissiveMap,
      emissive: new THREE.Color('#ffe2ad'),
      emissiveIntensity: 0.0,
      roughness: 0.16,
      metalness: 0.35,
      transparent: true,
      opacity: 0.78,
    });
    this.materials.emissiveMaterials.push(glassMat);

    // Podium foundation + Glass upper body
    const podiumH = (groundY + 1.2) - skirtBase;
    const podiumMat = new THREE.MeshStandardMaterial({ color: '#9ea8b2', roughness: 0.84 });
    group.add(new THREE.Mesh(buildFootprintPrism(b.polygon, [], skirtBase, podiumH), podiumMat));

    const bodyGeo = buildFootprintPrism(b.polygon, [], groundY + 1.0, h - 1.0);
    group.add(new THREE.Mesh(bodyGeo, [this.materials.roofMaterials.green, glassMat]));

    // Signature Green Roof + Solar Strip Cap
    const roofRim = buildFootprintPrism(b.polygon, [], groundY + h - 0.55, 0.85);
    group.add(new THREE.Mesh(roofRim, [this.materials.roofMaterials.green, new THREE.MeshStandardMaterial({ color: '#dce4ec', roughness: 0.4, metalness: 0.3 })]));

    // Signature Structural V-Shaped Steel Braces & Diagonal Trusses along all 3 triangle faces!
    const steelMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.35, metalness: 0.65 });
    const ring = b.polygon;
    for (let i = 0; i < ring.length; i++) {
      const p1 = ring[i];
      const p2 = ring[(i + 1) % ring.length];
      const segLen = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      const bays = Math.max(3, Math.round(segLen / 7.5));
      for (let k = 0; k < bays; k++) {
        const u0 = k / bays;
        const uMid = (k + 0.5) / bays;
        const u1 = (k + 1) / bays;
        const x0 = p1[0] + (p2[0] - p1[0]) * u0;
        const z0 = p1[1] + (p2[1] - p1[1]) * u0;
        const xm = p1[0] + (p2[0] - p1[0]) * uMid;
        const zm = p1[1] + (p2[1] - p1[1]) * uMid;
        const x1 = p1[0] + (p2[0] - p1[0]) * u1;
        const z1 = p1[1] + (p2[1] - p1[1]) * u1;

        const addStrut = (ax, ay, az, bx, by, bz) => {
          const vA = new THREE.Vector3(ax, ay, az);
          const vB = new THREE.Vector3(bx, by, bz);
          const len = vA.distanceTo(vB);
          const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, len, 6), steelMat);
          strut.position.copy(vA).add(vB).multiplyScalar(0.5);
          strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vB.clone().sub(vA).normalize());
          group.add(strut);
        };
        // V-brace touching bottom apex at mid-bay and rising to top corners
        addStrut(xm, groundY + 0.8, zm, x0, groundY + h - 0.4, z0);
        addStrut(xm, groundY + 0.8, zm, x1, groundY + h - 0.4, z1);
      }
    }
  }

  // ---------- 5. 70th Anniversary Auditorium (1955 Yoshiro Taniguchi — Vault Roof & Thin Cantilever Eaves) ----------
  sculptAuditorium70(group, b, skirtBase, groundY, totalH) {
    const perim = polygonPerimeter(b.polygon);
    const wallMat = this.materials.createScaledFacade('midcentury-modern', perim, totalH * 0.82, 2.5);
    const terracottaMat = new THREE.MeshStandardMaterial({ color: '#b57452', roughness: 0.78 });
    const eavesMat = new THREE.MeshStandardMaterial({ color: '#e6e2d8', roughness: 0.65 });
    const vaultMat = new THREE.MeshStandardMaterial({ color: '#8f99a3', roughness: 0.5, metalness: 0.35 });

    // Main hall block
    const mainH = totalH * 0.78;
    group.add(new THREE.Mesh(buildFootprintPrism(b.polygon, [], skirtBase, mainH), [eavesMat, wallMat]));

    // Thin modernist projecting roof eave slab
    const topY = skirtBase + mainH;
    const eaveRing = b.polygon.map(([px, pz]) => [
      b.cx + (px - b.cx) * 1.08,
      b.cz + (pz - b.cz) * 1.08,
    ]);
    group.add(new THREE.Mesh(buildFootprintPrism(eaveRing, [], topY - 0.2, 0.7), eavesMat));

    // Gentle arched barrel-vault auditorium roof crowning the center
    const bounds = polygonBounds(b.polygon);
    const ang = dominantAngle(b.polygon);
    const vLen = Math.max(bounds.w, bounds.d) * 0.82;
    const vRad = Math.min(bounds.w, bounds.d) * 0.38;
    const vaultGeo = new THREE.CylinderGeometry(vRad, vRad, vLen, 28, 1, false, 0, Math.PI);
    vaultGeo.rotateZ(Math.PI / 2);
    vaultGeo.rotateX(Math.PI / 2);
    vaultGeo.scale(1, 0.28, 1); // Low elegant modernist shallow arch
    const vault = new THREE.Mesh(vaultGeo, vaultMat);
    vault.position.set(b.cx, topY + 0.45, b.cz);
    vault.rotation.y = -ang;
    group.add(vault);

    // Decorative terracotta acoustic facade panel accent
    const terra = new THREE.Mesh(new THREE.BoxGeometry(vLen * 0.55, 5.2, 0.9), terracottaMat);
    terra.position.set(b.cx, groundY + 5.8, b.cz + bounds.d * 0.42);
    terra.rotation.y = -ang;
    group.add(terra);
  }

  // ---------- 6. EEI Building / North 3 (2012 — 4,500-Panel "Solar Envelope") ----------
  sculptEEIBuilding(group, b, skirtBase, groundY, totalH) {
    const perim = polygonPerimeter(b.polygon);
    const solarWallMat = this.materials.createScaledFacade('solar-envelope', perim, totalH, 7);
    const solarRoofMat = this.materials.roofMaterials.solar;
    const frameMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.38, metalness: 0.72 });

    // Core 7-story tower wrapped in PV panels
    group.add(new THREE.Mesh(buildFootprintPrism(b.polygon, [], skirtBase, totalH), [solarRoofMat, solarWallMat]));

    // 3D Angled Horizontal Solar Louver Bands wrapping every floor (signature EEI exoskeleton)
    const topY = skirtBase + totalH;
    for (let fl = 1; fl <= 7; fl++) {
      const fy = groundY + fl * 4.05;
      const bandRing = b.polygon.map(([px, pz]) => [
        b.cx + (px - b.cx) * 1.045,
        b.cz + (pz - b.cz) * 1.045,
      ]);
      const bandGeo = buildFootprintPrism(bandRing, [], fy, 0.45);
      group.add(new THREE.Mesh(bandGeo, [solarRoofMat, frameMat]));
    }

    // Elevated Sloped Photovoltaic Roof Canopy (Solar Crown)
    const bounds = polygonBounds(b.polygon);
    const ang = dominantAngle(b.polygon);
    const canopyW = Math.max(bounds.w, bounds.d) * 0.96;
    const canopyD = Math.min(bounds.w, bounds.d) * 0.94;
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(canopyW, 0.45, canopyD), solarRoofMat);
    canopy.position.set(b.cx, topY + 2.4, b.cz);
    canopy.rotation.y = -ang;
    canopy.rotation.x = 0.14; // Tilted toward south Tokyo sun!
    group.add(canopy);

    // Steel canopy support struts
    for (const sx of [-0.4, 0, 0.4]) {
      for (const sz of [-0.35, 0.35]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.8, 8), frameMat);
        const rx = sx * canopyW * Math.cos(-ang) - sz * canopyD * Math.sin(-ang);
        const rz = sx * canopyW * Math.sin(-ang) + sz * canopyD * Math.cos(-ang);
        post.position.set(b.cx + rx, topY + 1.2, b.cz + rz);
        group.add(post);
      }
    }
  }

  // ---------- 7. Ookayama Station & Tokyu Hospital (Station-Top Hospital + Rooftop Garden) ----------
  sculptOokayamaStation(group, b, skirtBase, groundY, totalH) {
    const perim = polygonPerimeter(b.polygon);
    const mat = this.materials.createScaledFacade('station-hospital', perim, totalH, 6);
    const greenRoof = this.materials.roofMaterials.green;
    const canopyMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.35, metalness: 0.45 });

    // Main complex building
    group.add(new THREE.Mesh(buildFootprintPrism(b.polygon, [], skirtBase, totalH), [greenRoof, mat]));

    // Rooftop garden border & penthouse clinic wing
    const topY = skirtBase + totalH;
    const capRing = b.polygon.map(([px, pz]) => [b.cx + (px - b.cx) * 0.65, b.cz + (pz - b.cz) * 0.65]);
    group.add(new THREE.Mesh(buildFootprintPrism(capRing, [], topY, 3.2), [this.materials.roofMaterials.default, mat]));

    // Welcoming Entrance Canopy toward Main Gate
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(24, 0.65, 9), canopyMat);
    canopy.position.set(b.cx - 18, groundY + 4.8, b.cz + 18);
    canopy.rotation.y = 0.42;
    group.add(canopy);

    // Subtle Tokyu Station red-orange accent sign band
    const signMat = new THREE.MeshStandardMaterial({
      color: '#dc2626',
      emissive: '#ef4444',
      emissiveIntensity: 0.45,
      roughness: 0.3,
    });
    this.materials.emissiveMaterials.push(signMat);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(14, 1.1, 0.4), signMat);
    sign.position.set(b.cx - 19, groundY + 5.6, b.cz + 21);
    sign.rotation.y = 0.42;
    group.add(sign);
  }

  // ---------- 8. Kuramae Hall (Science Tokyo Front) ----------
  sculptKuramaeHall(group, b, skirtBase, groundY, totalH) {
    const perim = polygonPerimeter(b.polygon);
    const stoneMat = this.materials.createScaledFacade('modern-stone', perim, totalH, 4);
    const glassMat = this.materials.createScaledFacade('modern-glass', perim, totalH, 4);
    group.add(new THREE.Mesh(buildFootprintPrism(b.polygon, [], skirtBase, totalH), [this.materials.roofMaterials.default, stoneMat]));

    // Projecting glass foyer facing Ookayama station
    const topY = skirtBase + totalH;
    const cornice = buildFootprintPrism(
      b.polygon.map(([px, pz]) => [b.cx + (px - b.cx) * 1.06, b.cz + (pz - b.cz) * 1.06]),
      [], topY - 0.3, 0.9
    );
    group.add(new THREE.Mesh(cornice, new THREE.MeshStandardMaterial({ color: '#dde3ea', roughness: 0.5 })));

    const foyer = new THREE.Mesh(new THREE.BoxGeometry(16, 10, 6), glassMat);
    foyer.position.set(b.cx + 9, groundY + 5.2, b.cz - 8);
    foyer.rotation.y = -dominantAngle(b.polygon);
    group.add(foyer);
  }

  // ---------- 9. West 8 Twin Towers (10-Story High-Rise Computing Complex) ----------
  sculptWest8Tower(group, b, skirtBase, groundY, totalH) {
    const perim = polygonPerimeter(b.polygon);
    const mat = this.materials.createScaledFacade('highrise-tech', perim, totalH, 10);
    group.add(new THREE.Mesh(buildFootprintPrism(b.polygon, [], skirtBase, totalH), [this.materials.roofMaterials.default, mat]));

    const topY = skirtBase + totalH;
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(13, 3.8, 11),
      new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.6, metalness: 0.35 })
    );
    crown.position.set(b.cx, topY + 1.9, b.cz);
    group.add(crown);

    // Rooftop comms antenna & red aviation beacon
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.2, 6.5, 6),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.7 })
    );
    mast.position.set(b.cx + 3, topY + 6.8, b.cz);
    group.add(mast);

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 10, 10),
      new THREE.MeshBasicMaterial({ color: '#ff3b30' })
    );
    beacon.position.set(b.cx + 3, topY + 10.1, b.cz);
    group.add(beacon);
  }

  /** Build the signature elevated glass skybridge linking West 8E and West 8W */
  buildWest8Skybridge() {
    const e = this.buildingEntries.get('west-8e');
    const w = this.buildingEntries.get('west-8w');
    if (!e || !w) return;
    const yBase = ((e.data.groundElev + w.data.groundElev) * 0.5) - this.terrain.baseElevation;
    const bridgeMat = new THREE.MeshStandardMaterial({
      color: '#93c5fd',
      emissive: '#ffe6b0',
      emissiveIntensity: 0.0,
      roughness: 0.18,
      metalness: 0.4,
      transparent: true,
      opacity: 0.85,
    });
    this.materials.emissiveMaterials.push(bridgeMat);
    // Exact audited seam between W8W (maxX=-82.8) and W8E (minX=-80.5) around Z=8
    for (const floorY of [14.0, 26.0]) {
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(9.5, 3.8, 7.2), bridgeMat);
      bridge.position.set(-81.6, yBase + floorY, 8.2);
      bridge.rotation.y = -0.136;
      bridge.castShadow = true;
      this.campusGroup.add(bridge);
    }
  }

  // ---------- 10. West 9 (Digital Multi-Purpose Hall + Glass Atrium) ----------
  sculptWest9(group, b, skirtBase, groundY, totalH) {
    const perim = polygonPerimeter(b.polygon);
    const mat = this.materials.createScaledFacade('modern-glass', perim, totalH, 7);
    group.add(new THREE.Mesh(buildFootprintPrism(b.polygon, [], skirtBase, totalH), [this.materials.roofMaterials.default, mat]));

    const topY = skirtBase + totalH;
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(20, 2.8, 12),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.4, metalness: 0.5 })
    );
    frame.position.set(b.cx, topY + 1.4, b.cz);
    frame.rotation.y = -dominantAngle(b.polygon);
    group.add(frame);
  }

  // ---------- 11. West 1 (1931 Registered Cultural Property + Historic Roof Tower) ----------
  sculptWest1Heritage(group, b, skirtBase, groundY, totalH) {
    const perim = polygonPerimeter(b.polygon);
    const mat = this.materials.createScaledFacade('heritage-tile', perim, totalH, 3);
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#cfc4b2', roughness: 0.8 });
    group.add(new THREE.Mesh(buildFootprintPrism(b.polygon, [], skirtBase, totalH), [this.materials.roofMaterials.heritage, mat]));

    const topY = skirtBase + totalH;
    const tower = new THREE.Mesh(new THREE.BoxGeometry(7.5, 4.8, 7.5), mat);
    tower.position.set(b.cx, topY + 2.4, b.cz);
    group.add(tower);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.7, 8.2), stoneMat);
    cap.position.set(b.cx, topY + 5.0, b.cz);
    group.add(cap);
  }

  // ---------- 12. West 5 (Tsubame Terrace Cafeteria) ----------
  sculptWest5Tsubame(group, b, skirtBase, groundY, totalH) {
    const perim = polygonPerimeter(b.polygon);
    const mat = this.materials.createScaledFacade('modern-glass', perim, totalH, 4);
    group.add(new THREE.Mesh(buildFootprintPrism(b.polygon, [], skirtBase, totalH), [this.materials.roofMaterials.default, mat]));

    // Cantilevered Wood Dining Terrace Deck
    const deck = new THREE.Mesh(new THREE.BoxGeometry(22, 0.7, 7), this.materials.roofMaterials.wood);
    deck.position.set(b.cx + 5, groundY + 4.2, b.cz + 10);
    deck.rotation.y = -dominantAngle(b.polygon);
    group.add(deck);
  }

  // ---------- 13. ELSI-1 (Earth-Life Science Institute, Ishikawadai Bldg. 7) ----------
  sculptElsi1(group, b, skirtBase, groundY, totalH) {
    const perim = polygonPerimeter(b.polygon);
    const mat = this.materials.createScaledFacade('modern-glass', perim, totalH, 3.5);
    const woodMat = this.materials.createScaledFacade('kuma-wood', perim * 0.5, totalH * 0.5, 2);
    group.add(new THREE.Mesh(buildFootprintPrism(b.polygon, [], skirtBase, totalH), [this.materials.roofMaterials.green, mat]));

    const topY = skirtBase + totalH;
    const skylight = new THREE.Mesh(
      new THREE.BoxGeometry(12, 2.2, 8),
      new THREE.MeshStandardMaterial({ color: '#bae6fd', emissive: '#fde68a', emissiveIntensity: 0.0, roughness: 0.2, metalness: 0.4 })
    );
    this.materials.emissiveMaterials.push(skylight.material);
    skylight.position.set(b.cx, topY + 1.1, b.cz);
    skylight.rotation.y = -dominantAngle(b.polygon);
    group.add(skylight);

    const accent = new THREE.Mesh(new THREE.BoxGeometry(10, 6.5, 1.2), woodMat);
    accent.position.set(b.cx, groundY + 5.0, b.cz - 8);
    group.add(accent);
  }

  // ---------- Merged Surrounding Urban Context (4,116 Real Neighborhood Buildings in 1 Draw Call!) ----------
  buildContextUrbanMass() {
    const geos = [];
    for (const cb of this.contextBuildings) {
      if (!cb.p || cb.p.length < 3) continue;
      const baseY = cb.e - this.terrain.baseElevation - 2.0;
      const h = cb.h + 2.0;
      const shape = makePolygonShape(cb.p);
      const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 1 });
      g.rotateX(-Math.PI / 2);
      g.translate(0, baseY, 0);
      // Remove UV & groups so mergeGeometries merges cleanly into a single draw call
      const nonIndexed = g.index ? g.toNonIndexed() : g;
      nonIndexed.deleteAttribute('uv');
      nonIndexed.clearGroups();
      geos.push(nonIndexed);
      if (nonIndexed !== g) g.dispose();
    }

    if (!geos.length) return;
    const merged = mergeGeometries(geos, false);
    for (const g of geos) g.dispose();

    const contextMat = new THREE.MeshStandardMaterial({
      color: '#cfd6de',
      roughness: 0.88,
      metalness: 0.04,
      transparent: true,
      opacity: 0.86,
    });
    this.contextMesh = new THREE.Mesh(merged, contextMat);
    this.contextMesh.receiveShadow = true;
    this.contextMesh.castShadow = true;
    this.contextMesh.name = 'urban-context';
    this.scene.add(this.contextMesh);
  }

  /** Sync Main Building live clock hands with current simulation hour */
  updateClock(hour) {
    const hAngle = -((hour % 12) / 12) * Math.PI * 2;
    const mAngle = -((hour % 1) * Math.PI * 2);
    for (const c of this.clockHands) {
      c.hour.rotation.z = hAngle;
      c.minute.rotation.z = mAngle;
    }
  }

  setHovered(id) {
    if (this.hoveredId === id) return;
    this.hoveredId = id;
    this.refreshHighlights();
  }

  setSelected(id) {
    this.selectedId = id;
    this.refreshHighlights();
  }

  setDistrictColorMode(enabled) {
    this.districtMode = enabled;
    this.applyAppearance();
  }

  setActiveDistrict(area) {
    this.activeDistrict = area;
    this.applyAppearance();
  }

  applyAppearance() {
    for (const [id, entry] of this.buildingEntries) {
      const areaColor = new THREE.Color(AREA_COLORS[entry.data.area] || '#94a3b8');
      const isFocused = this.activeDistrict === 'all' || entry.data.area === this.activeDistrict;

      for (const mesh of entry.meshes) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        const origs = entry.origColors.get(mesh.uuid) || [];
        mats.forEach((m, idx) => {
          if (!m || !m.color) return;
          const orig = Array.isArray(origs) ? origs[idx] : origs;
          if (!orig) return;
          if (this.districtMode) {
            m.color.copy(areaColor).lerp(orig, 0.25);
          } else if (!isFocused) {
            m.color.copy(orig).multiplyScalar(0.45);
          } else {
            m.color.copy(orig);
          }
        });
      }
    }
    this.refreshHighlights();
  }

  refreshHighlights() {
    for (const [id, entry] of this.buildingEntries) {
      const isSel = id === this.selectedId;
      const isHov = id === this.hoveredId;
      entry.outline.visible = isSel || isHov;
      if (isSel) {
        entry.outline.material.color.set('#38bdf8');
        entry.outline.material.opacity = 1.0;
      } else if (isHov) {
        entry.outline.material.color.set('#f472b6');
        entry.outline.material.opacity = 0.85;
      }
    }
  }

  getEntry(id) {
    return this.buildingEntries.get(id) || null;
  }

  getAllBuildings() {
    return this.campusData.buildings;
  }
}
