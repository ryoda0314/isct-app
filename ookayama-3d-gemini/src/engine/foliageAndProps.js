/**
 * Seasonal Campus Foliage (Sakura Promenade, Ginkgo Avenues, Evergreens),
 * Campus Street Lamps with Night Glow, Main Gate Monument & Main Bldg Wood Deck
 */
import * as THREE from 'three';

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function pointInPoly(x, z, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], zi = ring[i][1];
    const xj = ring[j][0], zj = ring[j][1];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-12) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

export class FoliageAndPropsSystem {
  constructor(scene, terrain, campusData, materials) {
    this.scene = scene;
    this.terrain = terrain;
    this.campusData = campusData;
    this.materials = materials;

    this.treesGroup = new THREE.Group();
    this.treesGroup.name = 'campus-trees';
    scene.add(this.treesGroup);

    this.propsGroup = new THREE.Group();
    this.propsGroup.name = 'campus-props';
    scene.add(this.propsGroup);

    this.lampGlowMats = [];
    this.nightLights = [];
    this.treeCanopies = { sakura: null, ginkgo: null, evergreen: null };

    this.buildWoodDeckAndMainGate();
    this.buildTrees();
    this.buildStreetLamps();
    this.setSeason('spring');
  }

  isOccupiedByBuildingOrSport(x, z, pad = 2.5) {
    for (const b of this.campusData.buildings) {
      if (Math.hypot(x - b.cx, z - b.cz) > 95) continue;
      if (pointInPoly(x, z, b.polygon)) return true;
      // Extra margin check to keep trees clear of walls
      for (const [px, pz] of b.polygon) {
        if (Math.hypot(x - px, z - pz) < pad) return true;
      }
    }
    for (const g of this.campusData.grounds) {
      if (g.kind === 'track' || g.kind === 'pitch' || g.kind === 'tennis' || g.kind === 'pool') {
        if (pointInPoly(x, z, g.polygon)) return true;
      }
    }
    return false;
  }

  isInsideCampus(x, z) {
    return this.campusData.uniBoundary.some((r) => pointInPoly(x, z, r));
  }

  buildWoodDeckAndMainGate() {
    // 1. Iconic Main Building Front Wood Deck Terrace + Benches (aligned to Main Bldg 7.8° axis)
    const deckX = 61, deckZ = -27;
    const deckY = this.terrain.sampleY(deckX, deckZ);
    const deckGroup = new THREE.Group();
    deckGroup.position.set(deckX, deckY + 0.35, deckZ);
    deckGroup.rotation.y = -0.136;

    const deckPlank = new THREE.Mesh(
      new THREE.BoxGeometry(34, 0.75, 24),
      this.materials.roofMaterials.wood
    );
    deckPlank.receiveShadow = true;
    deckPlank.castShadow = true;
    deckGroup.add(deckPlank);

    // Timber seating tiers on wood deck facing Main Building clock tower
    const benchMat = new THREE.MeshStandardMaterial({ color: '#c49664', roughness: 0.78 });
    for (let i = -2; i <= 2; i++) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.55, 1.1), benchMat);
      bench.position.set(i * 6.2, 0.65, -8.5);
      bench.castShadow = true;
      deckGroup.add(bench);
    }
    this.propsGroup.add(deckGroup);

    // 2. Science Tokyo Main Gate Monument (正門)
    const gatePoi = this.campusData.pois.find((p) => p.id === 'poi-main-gate');
    if (gatePoi) {
      const gy = this.terrain.sampleY(gatePoi.x, gatePoi.z);
      const gateGroup = new THREE.Group();
      gateGroup.position.set(gatePoi.x, gy, gatePoi.z);
      gateGroup.rotation.y = 0.42;

      const granite = new THREE.MeshStandardMaterial({ color: '#d6d2c9', roughness: 0.65, metalness: 0.08 });
      const darkBronze = new THREE.MeshStandardMaterial({ color: '#2b333d', roughness: 0.4, metalness: 0.7 });

      for (const side of [-1, 1]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 4.0, 1.6), granite);
        pillar.position.set(side * 6.4, 2.0, 0);
        pillar.castShadow = true;
        gateGroup.add(pillar);

        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.35, 1.9), darkBronze);
        cap.position.set(side * 6.4, 4.15, 0);
        gateGroup.add(cap);
      }

      // Science Tokyo illuminated signage plaque
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.4, 0.3), darkBronze);
      plaque.position.set(-9.6, 1.5, 0.2);
      gateGroup.add(plaque);
      const glowStrip = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.22, 0.35),
        new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 0.9 })
      );
      glowStrip.position.set(-9.6, 1.85, 0.2);
      gateGroup.add(glowStrip);

      this.propsGroup.add(gateGroup);
    }
  }

  buildTrees() {
    const rand = seededRand(2026);
    const sakuraPos = [];
    const ginkgoPos = [];
    const evergreenPos = [];

    // 1. Real OSM Tree Rows (Sakura & Ginkgo)
    for (const row of this.campusData.treeRows) {
      for (let i = 0; i < row.pts.length - 1; i++) {
        const [x1, z1] = row.pts[i];
        const [x2, z2] = row.pts[i + 1];
        const dist = Math.hypot(x2 - x1, z2 - z1);
        const steps = Math.max(1, Math.floor(dist / 7.5));
        for (let k = 0; k <= steps; k++) {
          const u = k / steps;
          const x = x1 + (x2 - x1) * u + (rand() - 0.5) * 1.4;
          const z = z1 + (z2 - z1) * u + (rand() - 0.5) * 1.4;
          if (x < -560 || x > 520 || z < -500 || z > 500) continue;
          if (this.isOccupiedByBuildingOrSport(x, z, 2.0)) continue;
          const item = { x, z, s: 0.92 + rand() * 0.42, rot: rand() * Math.PI * 2 };
          if (row.species === 'sakura') sakuraPos.push(item);
          else ginkgoPos.push(item);
        }
      }
    }

    // 2. Famous Main Building Sakura Promenade (桜並木 flanking the lawn & wood deck!)
    const sakuraLines = [
      // Main Building front twin sakura avenues
      [[102, -138], [86, -92], [74, -46], [62, -4]],
      [[66, -130], [50, -86], [34, -42], [20, 4]],
      // Main Gate to Taki Plaza / Centennial Hall sakura grove
      [[150, -182], [130, -162], [112, -146]],
      // Around 70th Auditorium & West slope edge
      [[12, -124], [6, -92], [4, -64]],
    ];
    for (const line of sakuraLines) {
      for (let i = 0; i < line.length - 1; i++) {
        const [x1, z1] = line[i];
        const [x2, z2] = line[i + 1];
        const n = Math.max(2, Math.floor(Math.hypot(x2 - x1, z2 - z1) / 8.5));
        for (let k = 0; k < n; k++) {
          const u = k / n;
          const x = x1 + (x2 - x1) * u + (rand() - 0.5) * 2.2;
          const z = z1 + (z2 - z1) * u + (rand() - 0.5) * 2.2;
          if (!this.isOccupiedByBuildingOrSport(x, z, 2.2)) {
            sakuraPos.push({ x, z, s: 1.05 + rand() * 0.38, rot: rand() * Math.PI * 2 });
          }
        }
      }
    }

    // 3. Ishikawadai Ginkgo Avenue & Campus Woodland Scattering
    const ginkgoLines = [
      [[90, 120], [104, 195], [118, 270], [130, 320]],
      [[72, 128], [86, 200], [100, 275], [110, 326]],
      [[-30, -170], [-105, -185], [-185, -195], [-260, -210]],
      [[-310, -260], [-345, -315], [-380, -370]],
    ];
    for (const line of ginkgoLines) {
      for (let i = 0; i < line.length - 1; i++) {
        const [x1, z1] = line[i];
        const [x2, z2] = line[i + 1];
        const n = Math.max(2, Math.floor(Math.hypot(x2 - x1, z2 - z1) / 10));
        for (let k = 0; k < n; k++) {
          const u = k / n;
          const x = x1 + (x2 - x1) * u + (rand() - 0.5) * 2.0;
          const z = z1 + (z2 - z1) * u + (rand() - 0.5) * 2.0;
          if (!this.isOccupiedByBuildingOrSport(x, z, 2.4)) {
            ginkgoPos.push({ x, z, s: 1.0 + rand() * 0.4, rot: rand() * Math.PI * 2 });
          }
        }
      }
    }

    // 4. Natural Green Campus Canopy Fill (respecting buildings, pitches, roads)
    for (let attempt = 0; attempt < 2600 && (evergreenPos.length + ginkgoPos.length) < 480; attempt++) {
      const x = -460 + rand() * 760;
      const z = -440 + rand() * 900;
      if (!this.isInsideCampus(x, z)) continue;
      if (this.isOccupiedByBuildingOrSport(x, z, 3.8)) continue;
      // Keep central Main Bldg lawn clear so clock tower sightline shines
      if (x > 22 && x < 85 && z > -80 && z < 0) continue;

      const r = rand();
      const item = { x, z, s: 0.78 + rand() * 0.58, rot: rand() * Math.PI * 2 };
      if (r < 0.14) sakuraPos.push(item);
      else if (r < 0.52) ginkgoPos.push(item);
      else evergreenPos.push(item);
    }

    // Build shared instanced trunk + layered organic crown meshes
    const allTrees = [...sakuraPos, ...ginkgoPos, ...evergreenPos];
    const trunkGeo = new THREE.CylinderGeometry(0.22, 0.36, 3.6, 6);
    trunkGeo.translate(0, 1.8, 0);
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#5c4636', roughness: 0.92 });
    const trunkMesh = new THREE.InstancedMesh(trunkGeo, trunkMat, allTrees.length);
    trunkMesh.castShadow = true;
    trunkMesh.receiveShadow = true;

    const dummy = new THREE.Object3D();
    allTrees.forEach((t, i) => {
      const y = this.terrain.sampleY(t.x, t.z);
      dummy.position.set(t.x, y - 0.15, t.z);
      dummy.rotation.set(0, t.rot, 0);
      dummy.scale.set(t.s, t.s, t.s);
      dummy.updateMatrix();
      trunkMesh.setMatrixAt(i, dummy.matrix);
    });
    trunkMesh.instanceMatrix.needsUpdate = true;
    this.treesGroup.add(trunkMesh);

    const buildCanopySpecies = (list, geoType, baseColor, key) => {
      const geo =
        geoType === 'sakura'
          ? new THREE.DodecahedronGeometry(3.2, 1)
          : geoType === 'ginkgo'
            ? new THREE.IcosahedronGeometry(2.7, 1)
            : new THREE.ConeGeometry(2.5, 6.2, 7);

      if (geoType === 'sakura') {
        geo.scale(1.18, 0.76, 1.18);
        geo.translate(0, 4.8, 0);
      } else if (geoType === 'ginkgo') {
        geo.scale(0.88, 1.25, 0.88);
        geo.translate(0, 5.4, 0);
      } else {
        geo.translate(0, 5.4, 0);
      }

      const mat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.84,
        metalness: 0.02,
      });
      const mesh = new THREE.InstancedMesh(geo, mat, list.length);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const c = new THREE.Color(baseColor);
      list.forEach((t, i) => {
        const y = this.terrain.sampleY(t.x, t.z);
        dummy.position.set(t.x, y - 0.1, t.z);
        dummy.rotation.set((rand() - 0.5) * 0.14, t.rot, (rand() - 0.5) * 0.14);
        dummy.scale.set(t.s, t.s, t.s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        mesh.setColorAt(i, c);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      this.treesGroup.add(mesh);
      this.treeCanopies[key] = { mesh, list };
    };

    buildCanopySpecies(sakuraPos, 'sakura', '#ffc2dd', 'sakura');
    buildCanopySpecies(ginkgoPos, 'ginkgo', '#639e4b', 'ginkgo');
    buildCanopySpecies(evergreenPos, 'evergreen', '#2d5c3a', 'evergreen');
  }

  setSeason(season) {
    const palettes = {
      spring: {
        sakura: ['#ffb7d8', '#ffd4e9', '#ff9ec9', '#fff0f7'],
        ginkgo: ['#62a84c', '#74b858', '#529442'],
        evergreen: ['#2e5e3a', '#264f31', '#386b44'],
      },
      summer: {
        sakura: ['#3a7d44', '#488f50', '#2e6b38'],
        ginkgo: ['#2f7a3e', '#3e8c49', '#276934'],
        evergreen: ['#1f4f2c', '#255c33', '#1b4526'],
      },
      autumn: {
        sakura: ['#d96432', '#c84b28', '#e6843c', '#b53f24'],
        ginkgo: ['#f7c631', '#f2a91d', '#ffe052', '#e89b14'],
        evergreen: ['#2a5234', '#23472c', '#335c3b'],
      },
      winter: {
        sakura: ['#c5d1de', '#dbe6f2', '#9fb0c2'],
        ginkgo: ['#b8c4d1', '#ced9e6', '#98a6b5'],
        evergreen: ['#274a38', '#335744', '#8ba89c'],
      },
    };

    const pal = palettes[season] || palettes.spring;
    const tmp = new THREE.Color();
    for (const [key, entry] of Object.entries(this.treeCanopies)) {
      if (!entry) continue;
      const colors = pal[key];
      const { mesh, list } = entry;
      for (let i = 0; i < list.length; i++) {
        tmp.set(colors[i % colors.length]);
        const jitter = ((i * 37) % 11 - 5) * 0.015;
        tmp.offsetHSL(0, 0, jitter);
        mesh.setColorAt(i, tmp);
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }

  buildStreetLamps() {
    // Place warm architectural street lamps along main campus walkways
    const lampCoords = [];
    const stepStride = 16;
    const nodes = this.campusData.walkGraph.nodes;
    for (let i = 0; i < nodes.length; i += stepStride) {
      const [x, z] = nodes[i];
      if (!this.isInsideCampus(x, z)) continue;
      if (lampCoords.some((p) => Math.hypot(p[0] - x, p[1] - z) < 26)) continue;
      lampCoords.push([x, z]);
      if (lampCoords.length >= 88) break;
    }

    const poleGeo = new THREE.CylinderGeometry(0.08, 0.13, 4.8, 6);
    poleGeo.translate(0, 2.4, 0);
    const poleMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.45, metalness: 0.7 });
    const poleMesh = new THREE.InstancedMesh(poleGeo, poleMat, lampCoords.length);

    const bulbGeo = new THREE.SphereGeometry(0.32, 8, 8);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: '#fff4d6',
      emissive: '#ffbe6b',
      emissiveIntensity: 0.0,
      roughness: 0.2,
    });
    this.lampGlowMats.push(bulbMat);
    const bulbMesh = new THREE.InstancedMesh(bulbGeo, bulbMat, lampCoords.length);

    const dummy = new THREE.Object3D();
    lampCoords.forEach(([x, z], i) => {
      const y = this.terrain.sampleY(x, z);
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      poleMesh.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, y + 4.9, z);
      dummy.updateMatrix();
      bulbMesh.setMatrixAt(i, dummy.matrix);
    });
    poleMesh.instanceMatrix.needsUpdate = true;
    bulbMesh.instanceMatrix.needsUpdate = true;
    this.propsGroup.add(poleMesh, bulbMesh);

    // Warm Hero Accent PointLights that softly illuminate landmarks at night
    const accentSpots = [
      { pos: [50, -32], color: '#ffca80', dist: 145, peak: 55 },    // Main Bldg Sakura Lawn
      { pos: [135, -135], color: '#ffbf70', dist: 120, peak: 48 },  // Taki Plaza
      { pos: [74, -156], color: '#ffe1a6', dist: 110, peak: 46 },   // Cheesecake Library
      { pos: [145, -201], color: '#93c5fd', dist: 110, peak: 40 },  // Centennial Hall
      { pos: [215, -265], color: '#ffd999', dist: 140, peak: 50 },  // Ookayama Station Square
      { pos: [-220, -148], color: '#60a5fa', dist: 120, peak: 42 }, // EEI Building
    ];
    for (const sp of accentSpots) {
      const y = this.terrain.sampleY(sp.pos[0], sp.pos[1]) + 16;
      const light = new THREE.PointLight(sp.color, 0, sp.dist, 1.4);
      light.position.set(sp.pos[0], y, sp.pos[1]);
      light.userData.peak = sp.peak;
      this.scene.add(light);
      this.nightLights.push(light);
    }
  }

  setNightFactor(nightFactor) {
    const glow = Math.pow(nightFactor, 1.2) * 3.8;
    for (const m of this.lampGlowMats) m.emissiveIntensity = glow;
    for (const l of this.nightLights) {
      l.intensity = l.userData.peak * Math.pow(nightFactor, 1.3);
    }
  }

  setTreesVisible(visible) {
    this.treesGroup.visible = visible;
  }
}
