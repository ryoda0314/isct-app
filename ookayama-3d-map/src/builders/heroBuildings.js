/**
 * Architectural Museum Hero Building Generators (v2 Polished)
 * Procedurally crafts iconic Science Tokyo Ookayama Campus landmarks with:
 *  - Proper multi-material boxes (facades ONLY on vertical walls, dedicated roofs on top!)
 *  - Tagged foundation plinths so Underground X-Ray mode cleanly exposes subterranean structures
 *  - Faithful architectural massing for Honkan, Centennial Hall, Library "Cheesecake",
 *    Kengo Kuma's Taki Plaza, Yoshiro Taniguchi's 70th Auditorium, EEI Solar Envelope, etc.
 */
import * as THREE from 'three';

function makeBox(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/**
 * Architectural Box with Wall Facade on 4 Vertical Sides and Clean Roof Slab on Top/Bottom
 */
function makeWallBox(w, h, d, wallMat, roofMat, x = 0, y = 0, z = 0) {
  const materials = [wallMat, wallMat, roofMat, roofMat, wallMat, wallMat];
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), materials);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function makeFoundation(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = makeBox(w, h, d, mat, x, y, z);
  m.userData.isFoundation = true;
  return m;
}

function addRooftopEquipment(group, w, d, topY, matMetal, matDark) {
  const pH = 0.65;
  const pT = 0.45;
  group.add(makeBox(w, pH, pT, matMetal, 0, topY + pH / 2, d / 2 - pT / 2));
  group.add(makeBox(w, pH, pT, matMetal, 0, topY + pH / 2, -d / 2 + pT / 2));
  group.add(makeBox(pT, pH, d - pT * 2, matMetal, w / 2 - pT / 2, topY + pH / 2, 0));
  group.add(makeBox(pT, pH, d - pT * 2, matMetal, -w / 2 + pT / 2, topY + pH / 2, 0));

  const phW = Math.min(w * 0.24, 9);
  const phD = Math.min(d * 0.32, 6);
  group.add(makeBox(phW, 2.3, phD, matMetal, -w * 0.18, topY + 1.15, 0));
  group.add(makeBox(3.4, 1.3, 2.2, matDark, w * 0.16, topY + 0.65, -d * 0.12));
  group.add(makeBox(2.6, 1.1, 2.0, matDark, w * 0.28, topY + 0.55, d * 0.14));
}

function makeScaledFacadeMat(baseMat, w, h) {
  const m = baseMat.clone();
  const repX = Math.max(1, Math.round(w / 14));
  const repY = Math.max(1, Math.round(h / 12));
  if (m.map) {
    m.map = m.map.clone();
    m.map.repeat.set(repX, repY);
    m.map.needsUpdate = true;
  }
  if (m.emissiveMap) {
    m.emissiveMap = m.emissiveMap.clone();
    m.emissiveMap.repeat.set(repX, repY);
    m.emissiveMap.needsUpdate = true;
  }
  if (m.bumpMap) {
    m.bumpMap = m.bumpMap.clone();
    m.bumpMap.repeat.set(repX, repY);
    m.bumpMap.needsUpdate = true;
  }
  m.userData = { ...baseMat.userData };
  return m;
}

/**
 * 1. MAIN BUILDING (本館 / 1934 / Registered Tangible Cultural Property)
 */
function buildHonkan(b, mats, texLib) {
  const g = new THREE.Group();
  const h = b.height; // 17.5m
  const mainW = b.w;  // 94m
  const frontD = 18;
  const wingD = 26;

  const tileFront = makeScaledFacadeMat(mats.historic_tile, mainW, h);
  const tileWing = makeScaledFacadeMat(mats.historic_tile, 20, h);
  const stoneMat = mats.izuStone;
  const roofMat = mats.roofWarm;

  g.add(makeFoundation(mainW + 2, 10, b.d + 2, stoneMat, 0, -5, 4));

  // Main front bar + E-shaped rear wings with clean historic roofs (NO windows on roofs!)
  g.add(makeWallBox(mainW, h, frontD, tileFront, roofMat, 0, h / 2, -10));
  g.add(makeBox(mainW + 0.9, 0.85, frontD + 0.9, stoneMat, 0, h + 0.42, -10));

  g.add(makeWallBox(18, h - 0.5, wingD, tileWing, roofMat, -mainW / 2 + 9, (h - 0.5) / 2, 10));
  g.add(makeBox(18.6, 0.7, wingD + 0.6, stoneMat, -mainW / 2 + 9, h - 0.15, 10));

  g.add(makeWallBox(18, h - 0.5, wingD, tileWing, roofMat, mainW / 2 - 9, (h - 0.5) / 2, 10));
  g.add(makeBox(18.6, 0.7, wingD + 0.6, stoneMat, mainW / 2 - 9, h - 0.15, 10));

  g.add(makeWallBox(22, h, wingD - 4, tileWing, roofMat, 0, h / 2, 8));
  g.add(makeBox(22.6, 0.7, wingD - 3.4, stoneMat, 0, h + 0.35, 8));

  // Central projecting ceremonial pavilion (North face)
  g.add(makeWallBox(24, h + 2.0, 6.5, tileWing, roofMat, 0, (h + 2.0) / 2, -20.5));
  g.add(makeBox(24.8, 0.85, 7.2, stoneMat, 0, h + 2.35, -20.5));

  // Izu-stone entrance porch with rhythmic arches & ceremonial steps facing Promenade (-Z)
  g.add(makeBox(18, 5.4, 5.8, stoneMat, 0, 2.7, -25.4));
  for (let i = -2; i <= 2; i++) {
    g.add(makeBox(1.25, 5.4, 1.25, stoneMat, i * 3.6, 2.7, -28.0));
  }
  for (let s = 0; s < 4; s++) {
    g.add(makeBox(17 + s * 1.5, 0.45, 1.15, stoneMat, 0, 0.22 + (3 - s) * 0.35, -28.6 - s * 0.95));
  }

  // ICONIC CENTRAL CLOCK TOWER (tall, noble Art-Deco silhouette crowned with copper patina)
  const towerY = h + 2.0;
  const towerBaseH = 11.8;
  const towerMat = makeScaledFacadeMat(mats.historic_tile, 12, towerBaseH);
  g.add(makeWallBox(12.2, towerBaseH, 12.2, towerMat, roofMat, 0, towerY + towerBaseH / 2, -16));
  g.add(makeBox(13.2, 0.95, 13.2, stoneMat, 0, towerY + towerBaseH + 0.45, -16));
  g.add(makeBox(9.2, 3.8, 9.2, stoneMat, 0, towerY + towerBaseH + 2.7, -16));

  const crownGeo = new THREE.ConeGeometry(6.0, 3.4, 4);
  crownGeo.rotateY(Math.PI / 4);
  const crown = new THREE.Mesh(crownGeo, mats.copperPatina);
  crown.position.set(0, towerY + towerBaseH + 6.3, -16);
  crown.castShadow = true;
  g.add(crown);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.28, 4.2, 8), mats.copperPatina);
  spire.position.set(0, towerY + towerBaseH + 9.6, -16);
  g.add(spire);

  // 4 Illuminated Clock Faces
  const clockMat = new THREE.MeshStandardMaterial({
    map: texLib.clockFace,
    emissive: new THREE.Color(0xfff0cc),
    emissiveMap: texLib.clockFace,
    emissiveIntensity: 0.35,
    roughness: 0.35,
  });
  clockMat.userData.isNightGlow = true;
  const clockGeo = new THREE.CircleGeometry(2.35, 28);
  const clockOffsets = [
    [0, towerY + 7.8, -16 - 6.18, 0, Math.PI, 0],
    [0, towerY + 7.8, -16 + 6.18, 0, 0, 0],
    [6.18, towerY + 7.8, -16, 0, Math.PI / 2, 0],
    [-6.18, towerY + 7.8, -16, 0, -Math.PI / 2, 0],
  ];
  for (const [cx, cy, cz, rx, ry, rz] of clockOffsets) {
    const face = new THREE.Mesh(clockGeo, clockMat);
    face.position.set(cx, cy, cz);
    face.rotation.set(rx, ry, rz);
    g.add(face);
  }

  return g;
}

/**
 * 2. CENTENNIAL HALL (百年記念館 / 1987 / Kazuo Shinohara)
 */
function buildCentennialHall(b, mats) {
  const g = new THREE.Group();
  const alumMat = mats.shinoharaAlum;
  const steelMat = mats.stainlessCylinder;
  const glassMat = mats.darkGlaze;

  g.add(makeFoundation(36, 8, 24, mats.concreteDark, 0, -4, 0));

  g.add(makeBox(32, 11.5, 16, alumMat, -1.5, 5.75, 1.5));
  g.add(makeBox(15, 14.2, 13, alumMat, 9.5, 7.1, -3.5));
  g.add(makeBox(13, 13.0, 12, alumMat, -10.5, 6.5, -2.5));

  g.add(makeWallBox(32.3, 2.2, 16.3, glassMat, alumMat, -1.5, 4.0, 1.5));
  g.add(makeWallBox(32.3, 1.8, 16.3, glassMat, alumMat, -1.5, 8.8, 1.5));
  g.add(makeWallBox(15.3, 2.5, 13.3, glassMat, alumMat, 9.5, 11.2, -3.5));
  g.add(makeBox(5.5, 16.0, 6.5, mats.concreteDark, -2.5, 8.0, -7.8));

  // Signature 11m-diameter stainless-steel half-cylinder slicing diagonally through 4F
  const cylRadius = 5.4;
  const cylLen = 38.0;
  const halfCylGeo = new THREE.CylinderGeometry(cylRadius, cylRadius, cylLen, 36, 1, false, 0, Math.PI);
  halfCylGeo.rotateZ(Math.PI / 2);
  halfCylGeo.rotateX(Math.PI);
  const halfCyl = new THREE.Mesh(halfCylGeo, steelMat);
  halfCyl.position.set(1.0, 16.2, -0.5);
  halfCyl.rotation.y = 0.28;
  halfCyl.castShadow = true;
  halfCyl.receiveShadow = true;
  g.add(halfCyl);

  const capDeck = makeBox(cylLen + 0.4, 0.55, cylRadius * 2 + 0.2, alumMat, 1.0, 16.45, -0.5);
  capDeck.rotation.y = 0.28;
  g.add(capDeck);

  const endCapGeo = new THREE.CircleGeometry(cylRadius - 0.35, 28, Math.PI, Math.PI);
  const cylGroup = new THREE.Group();
  cylGroup.position.set(1.0, 16.2, -0.5);
  cylGroup.rotation.y = 0.28;

  const endL = new THREE.Mesh(endCapGeo, mats.warmInteriorGlass);
  endL.position.set(-cylLen / 2 - 0.08, 0, 0);
  endL.rotation.y = -Math.PI / 2;
  const endR = new THREE.Mesh(endCapGeo, mats.warmInteriorGlass);
  endR.position.set(cylLen / 2 + 0.08, 0, 0);
  endR.rotation.y = Math.PI / 2;
  cylGroup.add(endL, endR);

  for (let i = -3; i <= 3; i++) {
    const ringGeo = new THREE.TorusGeometry(cylRadius + 0.08, 0.12, 8, 28, Math.PI);
    ringGeo.rotateY(Math.PI / 2);
    ringGeo.rotateX(Math.PI);
    const ring = new THREE.Mesh(ringGeo, mats.metalDark);
    ring.position.set(i * 5.2, 0, 0);
    cylGroup.add(ring);
  }
  g.add(cylGroup);

  return g;
}

/**
 * 3. INSTITUTE LIBRARY "CHEESECAKE" (附属図書館 / 2011 / Koichi Yasuda)
 */
function buildLibraryCheesecake(b, mats) {
  const g = new THREE.Group();
  const h = b.height;

  g.add(makeFoundation(42, 6, 40, mats.concreteDark, 0, -3, 0));

  const triShape = new THREE.Shape();
  triShape.moveTo(-18, -14);
  triShape.lineTo(19, -4);
  triShape.lineTo(-10, 18);
  triShape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(triShape, { depth: h, bevelEnabled: false });
  extrudeGeo.rotateX(-Math.PI / 2);
  const glassEnvelope = new THREE.Mesh(extrudeGeo, mats.cheesecakeGlass);
  glassEnvelope.castShadow = true;
  glassEnvelope.receiveShadow = true;
  g.add(glassEnvelope);

  const innerShape = new THREE.Shape();
  innerShape.moveTo(-15.5, -11.8);
  innerShape.lineTo(15.5, -3.5);
  innerShape.lineTo(-8.8, 15.2);
  innerShape.closePath();
  const slabGeo = new THREE.ExtrudeGeometry(innerShape, { depth: 0.45, bevelEnabled: false });
  slabGeo.rotateX(-Math.PI / 2);

  for (let f = 0; f < 3; f++) {
    const fy = f * 4.2 + 0.3;
    const slab = new THREE.Mesh(slabGeo, mats.warmInteriorSlab);
    slab.position.y = fy;
    g.add(slab);
    g.add(makeBox(11, 0.18, 9, mats.warmInteriorGlass, -4, fy + 3.6, 0));
  }

  const roofCapGeo = new THREE.ExtrudeGeometry(triShape, { depth: 0.75, bevelEnabled: false });
  roofCapGeo.rotateX(-Math.PI / 2);
  const roofCap = new THREE.Mesh(roofCapGeo, mats.shinoharaAlum);
  roofCap.position.y = h;
  roofCap.castShadow = true;
  g.add(roofCap);

  for (let row = 0; row < 3; row++) {
    const pv = makeBox(15 - row * 3.5, 0.25, 3.2, mats.solarPanel, -4 - row * 1.5, h + 1.1, -4 + row * 4.5);
    pv.rotation.x = 0.22;
    g.add(pv);
  }

  const verts = [
    new THREE.Vector3(-18, 0, 14),
    new THREE.Vector3(19, 0, 4),
    new THREE.Vector3(-10, 0, -18),
  ];
  for (let e = 0; e < 3; e++) {
    const pA = verts[e];
    const pB = verts[(e + 1) % 3];
    const edgeVec = pB.clone().sub(pA);
    const edgeLen = edgeVec.length();
    const edgeAngle = Math.atan2(edgeVec.x, edgeVec.z);

    const louverCount = Math.floor(edgeLen / 2.2);
    for (let i = 1; i < louverCount; i++) {
      const t = i / louverCount;
      const px = THREE.MathUtils.lerp(pA.x, pB.x, t);
      const pz = THREE.MathUtils.lerp(pA.z, pB.z, t);
      const fin = makeBox(0.22, h - 0.6, 0.9, mats.louverAluminum, px, h / 2, pz);
      fin.rotation.y = edgeAngle;
      g.add(fin);
    }

    for (let v = 0; v < 3; v++) {
      const bA = pA.clone().lerp(pB, v / 3);
      const bM = pA.clone().lerp(pB, (v + 0.5) / 3);
      const bB = pA.clone().lerp(pB, (v + 1) / 3);
      bA.y = h;
      bM.y = 0;
      bB.y = h;
      for (const [s, en] of [[bA, bM], [bM, bB]]) {
        const len = s.distanceTo(en);
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, len, 6), mats.louverAluminum);
        strut.position.copy(s).add(en).multiplyScalar(0.5);
        strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), en.clone().sub(s).normalize());
        g.add(strut);
      }
    }
  }

  for (let step = 0; step < 5; step++) {
    const sw = 12 - step * 1.4;
    const sh = 1.0 + step * 0.7;
    g.add(makeBox(sw, 0.5, 4.2, mats.greenRoof, 14 - step * 1.2, sh, 6 + step * 1.2));
  }

  return g;
}

/**
 * 4. HISAO & HIROKO TAKI PLAZA (2020 / Kengo Kuma)
 * Clean wood-louver walls on vertical faces ONLY + sculpted terraced wood deck & lush green hill roof!
 */
function buildTakiPlaza(b, mats) {
  const g = new THREE.Group();

  g.add(makeFoundation(48, 8, 36, mats.concreteDark, 0, -4, 0));

  // Core enclosed volume with louver/glass walls & clean roof deck (no glowing top!)
  const coreMat = makeScaledFacadeMat(mats.wood_landscape, 42, 6.2);
  g.add(makeWallBox(42, 5.8, 28, coreMat, mats.woodDeck, -1, 2.9, 0));

  // Iconic Kengo Kuma Fan-Shaped Cantilevered Wood Deck & Green Hill Terraces
  const numSteps = 9;
  for (let i = 0; i < numSteps; i++) {
    const t = i / (numSteps - 1);
    const stepY = 1.2 + t * 7.8;
    const stepW = 46 - t * 13;
    const stepD = 4.9;
    const stepZ = -13.5 + t * 23.5;
    const fanRot = (t - 0.5) * 0.14;

    const deck = makeBox(stepW, 0.65, stepD, mats.woodDeck, -t * 3, stepY, stepZ);
    deck.rotation.y = fanRot;
    g.add(deck);

    // Rich green planted terrace beds integrated into every other step
    const grass = makeBox(stepW - 2.6, 0.38, stepD * 0.48, mats.greenRoof, -t * 3, stepY + 0.45, stepZ + 0.75);
    grass.rotation.y = fanRot;
    g.add(grass);
  }

  // Cedar timber louvers framing the glazed student entry
  for (let x = -18; x <= 18; x += 1.5) {
    g.add(makeBox(0.22, 5.8, 0.55, mats.timberAccent, x, 2.9, -14.4));
  }

  g.add(makeWallBox(16, 4.0, 2.2, mats.warmInteriorGlass, mats.woodDeck, 8, 2.0, -13.5));
  g.add(makeBox(12, 0.6, 8, mats.woodDeck, 14, 0.3, -17.5));

  return g;
}

/**
 * 5. 70TH ANNIVERSARY AUDITORIUM (70周年記念講堂 / 1955 / Yoshiro Taniguchi)
 */
function buildAuditorium70(b, mats) {
  const g = new THREE.Group();
  const w = b.w;
  const d = b.d;
  const bodyH = 10.6;

  g.add(makeFoundation(w + 2, 10, d + 2, mats.concreteDark, 0, -5, 0));

  const wallMat = makeScaledFacadeMat(mats.historic_tile, w, bodyH);
  g.add(makeWallBox(w - 5, bodyH, d - 3, wallMat, mats.roofCool, -2, bodyH / 2, 0));

  // Graceful Taniguchi barrel-vault roof clearly crowning the entire auditorium hall
  const vaultGeo = new THREE.CylinderGeometry(d * 0.52, d * 0.52, w - 3.5, 32, 1, false, -Math.PI * 0.38, Math.PI * 0.76);
  vaultGeo.rotateZ(Math.PI / 2);
  vaultGeo.scale(1, 0.36, 1);
  const vault = new THREE.Mesh(vaultGeo, mats.roofCool);
  vault.position.set(-2, bodyH - 0.6, 0);
  vault.castShadow = true;
  vault.receiveShadow = true;
  g.add(vault);

  // Razor-thin projecting horizontal concrete eave & slender modernist columns facing East Plaza
  g.add(makeBox(12.0, 0.55, d + 2.8, mats.whiteConcrete, w / 2 - 1.2, 6.0, 0));
  for (let i = -3; i <= 3; i++) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 6.0, 12), mats.whiteConcrete);
    col.position.set(w / 2 + 3.0, 3.0, i * 4.2);
    col.castShadow = true;
    g.add(col);
  }
  g.add(makeWallBox(1.4, 5.6, d - 5, mats.warmInteriorGlass, mats.whiteConcrete, w / 2 - 4.5, 2.8, 0));

  // Sculpted sawtooth terracotta fins
  for (let i = -3; i <= 3; i++) {
    const finN = makeBox(2.8, bodyH - 1.8, 1.4, mats.izuStone, -2 + i * 4.8, bodyH / 2, -d / 2 + 1.4);
    finN.rotation.y = 0.35;
    g.add(finN);
    const finS = makeBox(2.8, bodyH - 1.8, 1.4, mats.izuStone, -2 + i * 4.8, bodyH / 2, d / 2 - 1.4);
    finS.rotation.y = -0.35;
    g.add(finS);
  }

  for (let s = 0; s < 3; s++) {
    g.add(makeBox(1.4, 0.35, d - 4, mats.izuStone, w / 2 + 4.6 + s * 1.1, 0.18 + (2 - s) * 0.25, 0));
  }

  return g;
}

/**
 * 6. EEI BUILDING / NORTH BLDG. 3 (環境エネルギーイノベーション棟 / 2012)
 */
function buildEEIBuilding(b, mats) {
  const g = new THREE.Group();
  const w = b.w;
  const d = b.d;
  const h = b.height;

  g.add(makeFoundation(w + 2, 10, d + 2, mats.concreteDark, 0, -5, 0));

  const solarMat = makeScaledFacadeMat(mats.solar_tech, w, h);
  g.add(makeWallBox(w, h, d, solarMat, mats.metalDark, 0, h / 2, 0));

  for (let fl = 1; fl <= 6; fl++) {
    const fy = fl * 4.0;
    const bandS = makeBox(w + 1.2, 1.4, 0.85, mats.solarPanel, 0, fy, d / 2 + 0.45);
    bandS.rotation.x = -0.32;
    g.add(bandS);
    g.add(makeBox(w + 1.2, 1.1, 0.6, mats.louverAluminum, 0, fy, -d / 2 - 0.35));
  }

  for (let x = -w / 2; x <= w / 2; x += 6.0) {
    g.add(makeBox(0.35, h + 1.2, d + 1.6, mats.louverAluminum, x, h / 2 + 0.4, 0));
  }

  for (let r = 0; r < 4; r++) {
    const array = makeBox(w - 2, 0.35, 4.8, mats.solarPanel, 0, h + 1.8, -d / 2 + 3.8 + r * 5.6);
    array.rotation.x = 0.28;
    g.add(array);
  }

  g.add(makeBox(w + 0.6, 0.35, d + 0.6, mats.cyanAccentGlow, 0, h + 0.2, 0));
  return g;
}

/**
 * 7. WEST BLDG. 5 (西5号館 / つばめテラス)
 */
function buildWest5(b, mats) {
  const g = new THREE.Group();
  const w = b.w;
  const d = b.d;
  const h = b.height;

  g.add(makeFoundation(w + 2, 12, d + 2, mats.concreteDark, 0, -6, 0));

  const glassMat = makeScaledFacadeMat(mats.modern_glass, w, h);
  g.add(makeWallBox(w, h - 2, d, glassMat, mats.roofCool, 0, (h - 2) / 2, 0));

  // Warm 2F Tsubame Terrace glazed perimeter ribbon (walls only!)
  g.add(makeWallBox(w + 0.6, 4.0, d + 0.6, mats.warmInteriorGlass, mats.roofCool, 0, 6.2, 0));

  const roofGeo = new THREE.CylinderGeometry(d * 0.56, d * 0.56, w + 2.5, 24, 1, false, -Math.PI * 0.38, Math.PI * 0.76);
  roofGeo.rotateZ(Math.PI / 2);
  roofGeo.scale(1, 0.36, 1);
  const roof = new THREE.Mesh(roofGeo, mats.shinoharaAlum);
  roof.position.set(0, h - 3.6, 0);
  roof.castShadow = true;
  g.add(roof);

  for (let s = 0; s < 5; s++) {
    g.add(makeBox(14, 0.55, 1.3, mats.whiteConcrete, 6, 0.5 + s * 0.55, d / 2 + 1.2 + (4 - s) * 1.1));
  }

  g.add(makeWallBox(18, 3.4, 5.0, mats.cheesecakeGlass, mats.shinoharaAlum, -w / 2 - 7, 7.2, 0));
  g.add(makeBox(18, 0.5, 5.6, mats.shinoharaAlum, -w / 2 - 7, 9.1, 0));
  g.add(makeBox(18, 0.5, 5.6, mats.concreteDark, -w / 2 - 7, 5.3, 0));
  return g;
}

/**
 * 8. WEST BLDG. 8 (E/W 10-Story Twin Towers)
 */
function buildWest8(b, mats) {
  const g = new THREE.Group();
  const w = b.w;
  const d = b.d;
  const h = b.height;

  g.add(makeFoundation(w + 2, 14, d + 2, mats.concreteDark, 0, -7, 0));
  const mat = makeScaledFacadeMat(mats.modern_glass, w, h);
  g.add(makeWallBox(w, h, d, mat, mats.roofCool, 0, h / 2, 0));

  for (let z = -d / 2 + 3; z <= d / 2 - 3; z += 6) {
    g.add(makeBox(w + 0.7, h, 0.55, mats.whiteConcrete, 0, h / 2, z));
  }
  addRooftopEquipment(g, w, d, h, mats.shinoharaAlum, mats.metalDark);

  if (b.id === 'west-8e') {
    for (const by of [12, 24]) {
      g.add(makeWallBox(14, 3.4, 4.8, mats.cheesecakeGlass, mats.whiteConcrete, -w / 2 - 6, by, 0));
      g.add(makeBox(14, 0.5, 5.2, mats.whiteConcrete, -w / 2 - 6, by + 1.9, 0));
      g.add(makeBox(14, 0.5, 5.2, mats.concreteDark, -w / 2 - 6, by - 1.9, 0));
    }
  }
  return g;
}

/**
 * 9. WEST BLDG. 9 (Digital Multi-Purpose Hall & Curved Glass Atrium)
 */
function buildWest9(b, mats) {
  const g = new THREE.Group();
  const w = b.w;
  const d = b.d;
  const h = b.height;

  g.add(makeFoundation(w + 2, 14, d + 2, mats.concreteDark, 0, -7, 0));
  const mainMat = makeScaledFacadeMat(mats.modern_glass, w, h);
  g.add(makeWallBox(w, h, d - 6, mainMat, mats.roofCool, 0, h / 2, -2));

  const atrGeo = new THREE.CylinderGeometry(11, 11, h * 0.72, 24, 1, false, -Math.PI / 2, Math.PI);
  const atr = new THREE.Mesh(atrGeo, mats.cheesecakeGlass);
  atr.position.set(6, h * 0.36, d / 2 - 4);
  atr.castShadow = true;
  g.add(atr);

  g.add(makeBox(18, 9.5, 10, mats.shinoharaAlum, -12, 4.75, d / 2 - 1));
  addRooftopEquipment(g, w, d - 6, h, mats.shinoharaAlum, mats.metalDark);
  return g;
}

/**
 * 10. KURAMAE HALL (東工大蔵前会館 TTF)
 */
function buildKuramaeHall(b, mats) {
  const g = new THREE.Group();
  const w = b.w;
  const d = b.d;
  const h = b.height;

  g.add(makeFoundation(w + 2, 8, d + 2, mats.concreteDark, 0, -4, 0));
  const upperMat = makeScaledFacadeMat(mats.campus_cream, w, h - 5);
  g.add(makeWallBox(w, h - 5, d, upperMat, mats.roofCool, 0, 5 + (h - 5) / 2, 0));

  g.add(makeWallBox(w - 8, 5.2, d - 6, mats.warmInteriorGlass, mats.whiteConcrete, 0, 2.6, 0));
  for (let x = -w / 2 + 3; x <= w / 2 - 3; x += 6.5) {
    const colF = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 5.2, 12), mats.whiteConcrete);
    colF.position.set(x, 2.6, d / 2 - 1.2);
    colF.castShadow = true;
    g.add(colF);
  }
  addRooftopEquipment(g, w, d, h, mats.whiteConcrete, mats.metalDark);
  return g;
}

/**
 * 11. OOKAYAMA STATION & TOKYU HOSPITAL (2007 / Koichi Yasuda)
 */
function buildOokayamaStation(b, mats) {
  const g = new THREE.Group();
  const w = b.w;
  const d = b.d;
  const h = b.height;

  g.add(makeFoundation(w + 4, 6, d + 4, mats.concreteDark, 0, -3, 0));

  g.add(makeWallBox(w, 6.2, d, mats.warmInteriorGlass, mats.whiteConcrete, 0, 3.1, 0));
  g.add(makeBox(w + 5, 0.8, 7, mats.shinoharaAlum, 0, 6.4, d / 2 + 3.0));
  g.add(makeBox(w + 5.2, 0.9, 0.4, mats.tokyuRed, 0, 6.5, d / 2 + 6.5));

  const hospMat = makeScaledFacadeMat(mats.station_modern, w - 8, h - 6);
  g.add(makeWallBox(w - 8, h - 6, d - 6, hospMat, mats.whiteConcrete, 0, 6 + (h - 6) / 2, -1));

  g.add(makeBox(w - 11, 0.6, d - 9, mats.greenRoof, 0, h + 0.3, -1));
  g.add(makeBox(w - 6, 0.5, 4.5, mats.greenRoof, 0, 12.2, d / 2 - 1.5));
  g.add(makeBox(14, 3.2, 8, mats.whiteConcrete, -12, h + 1.6, -2));
  return g;
}

/**
 * 12. MIDORIGAOKA STATION
 */
function buildMidorigaokaStation(b, mats) {
  const g = new THREE.Group();
  const w = b.w;
  const d = b.d;

  for (let x = -w / 2 + 6; x <= w / 2 - 6; x += 13) {
    g.add(makeBox(2.2, 6.5, d - 4, mats.concreteDark, x, 3.25, 0));
  }
  g.add(makeBox(w + 6, 1.1, d, mats.whiteConcrete, 0, 6.5, 0));
  g.add(makeBox(w, 1.1, 3.4, mats.izuStone, 0, 7.6, d / 2 - 1.9));
  g.add(makeBox(w, 1.1, 3.4, mats.izuStone, 0, 7.6, -d / 2 + 1.9));

  g.add(makeBox(w - 4, 0.45, 4.2, mats.shinoharaAlum, 0, 10.6, d / 2 - 1.8));
  g.add(makeBox(w - 4, 0.45, 4.2, mats.shinoharaAlum, 0, 10.6, -d / 2 + 1.8));
  g.add(makeBox(w - 8, 0.25, 0.5, mats.warmInteriorGlass, 0, 10.2, d / 2 - 1.8));
  g.add(makeBox(w - 8, 0.25, 0.5, mats.warmInteriorGlass, 0, 10.2, -d / 2 + 1.8));

  g.add(makeBox(18, 0.7, 0.35, mats.oimachiOrange, 0, 9.8, d / 2 + 0.35));
  g.add(makeWallBox(14, 5.2, 10, mats.warmInteriorGlass, mats.whiteConcrete, 10, 2.6, 0));
  return g;
}

/**
 * 13. ELSI-1 (石川台7号館 / 2015)
 */
function buildELSI(b, mats) {
  const g = new THREE.Group();
  const w = b.w;
  const d = b.d;
  const h = b.height;

  g.add(makeFoundation(w + 2, 10, d + 2, mats.concreteDark, 0, -5, 0));
  const timberMat = makeScaledFacadeMat(mats.wood_landscape, w, h);
  g.add(makeWallBox(w, h, d, timberMat, mats.roofWarm, 0, h / 2, 0));
  g.add(makeWallBox(14, h - 1.5, d + 0.8, mats.warmInteriorGlass, mats.roofWarm, 0, h / 2, 0));

  g.add(makeBox(w + 3.5, 0.65, d + 3.5, mats.timberAccent, 0, h + 0.3, 0));
  g.add(makeBox(w + 2.5, 0.45, d + 2.5, mats.whiteConcrete, 0, 4.4, 0));
  return g;
}

/**
 * 14. MAIN GATE (大岡山キャンパス正門)
 */
function buildMainGate(b, mats) {
  const g = new THREE.Group();
  g.add(makeBox(2.4, 3.8, 2.4, mats.izuStone, -8.5, 1.9, 0));
  g.add(makeBox(2.4, 3.8, 2.4, mats.izuStone, 8.5, 1.9, 0));
  g.add(makeBox(4.8, 1.8, 0.7, mats.scienceBlue, -12.2, 1.1, 0.8));
  g.add(makeBox(4.4, 0.35, 0.78, mats.cyanAccentGlow, -12.2, 1.7, 0.8));
  g.add(makeBox(4.4, 3.2, 3.6, mats.whiteConcrete, 12.2, 1.6, -1.2));
  g.add(makeBox(5.2, 0.35, 4.4, mats.metalDark, 12.2, 3.3, -1.2));
  return g;
}

function buildGym(b, mats) {
  const g = new THREE.Group();
  g.add(makeFoundation(b.w + 2, 10, b.d + 2, mats.concreteDark, 0, -5, 0));
  const m = makeScaledFacadeMat(mats.concrete_mid, b.w, b.height - 2);
  g.add(makeWallBox(b.w, b.height - 2, b.d, m, mats.roofCool, 0, (b.height - 2) / 2, 0));
  const arch = new THREE.CylinderGeometry(b.d * 0.56, b.d * 0.56, b.w + 1, 20, 1, false, -Math.PI * 0.35, Math.PI * 0.7);
  arch.rotateZ(Math.PI / 2);
  arch.scale(1, 0.28, 1);
  const roof = new THREE.Mesh(arch, mats.roofCool);
  roof.position.set(0, b.height - 3.6, 0);
  roof.castShadow = true;
  g.add(roof);
  return g;
}

function buildSouth8(b, mats) {
  const g = new THREE.Group();
  g.add(makeFoundation(b.w + 2, 10, b.d + 2, mats.concreteDark, 0, -5, 0));
  const m = makeScaledFacadeMat(mats.modern_glass, b.w, b.height);
  g.add(makeWallBox(b.w, b.height, b.d, m, mats.roofCool, 0, b.height / 2, 0));
  g.add(makeWallBox(18, 3.4, 4.2, mats.cheesecakeGlass, mats.whiteConcrete, b.w / 2 + 8, 17.5, 0));
  g.add(makeBox(18, 0.5, 4.6, mats.whiteConcrete, b.w / 2 + 8, 19.4, 0));
  addRooftopEquipment(g, b.w, b.d, b.height, mats.shinoharaAlum, mats.metalDark);
  return g;
}

function buildMidori6(b, mats) {
  const g = new THREE.Group();
  g.add(makeFoundation(b.w + 2, 10, b.d + 2, mats.concreteDark, 0, -5, 0));
  const m = makeScaledFacadeMat(mats.modern_glass, b.w, b.height);
  g.add(makeWallBox(b.w, b.height, b.d, m, mats.roofCool, 0, b.height / 2, 0));
  for (let x = -b.w / 2 + 2; x <= b.w / 2 - 2; x += 2.6) {
    g.add(makeBox(0.28, b.height - 2, 0.7, mats.whiteConcrete, x, b.height / 2, b.d / 2 + 0.35));
  }
  g.add(makeWallBox(16, 4.8, 2.2, mats.warmInteriorGlass, mats.whiteConcrete, -6, 2.4, b.d / 2 + 0.8));
  addRooftopEquipment(g, b.w, b.d, b.height, mats.whiteConcrete, mats.metalDark);
  return g;
}

/**
 * Standard Procedural Building Generator (Vertical Facade Walls + Clean Rooftop Slab)
 */
export function buildStandardBuilding(b, mats) {
  const g = new THREE.Group();
  const w = b.w;
  const d = b.d;
  const h = b.height;
  const baseMat = mats[b.style] || mats.campus_cream;
  const facadeMat = makeScaledFacadeMat(baseMat, w, h);
  const roofMat = b.style === 'historic_tile' ? mats.roofWarm : mats.roofCool;

  g.add(makeFoundation(w + 0.8, 12, d + 0.8, mats.concreteDark, 0, -6, 0));

  if (b.footprint === 'L') {
    g.add(makeWallBox(w, h, d * 0.56, facadeMat, roofMat, 0, h / 2, -d * 0.22));
    g.add(makeWallBox(w * 0.44, h, d * 0.48, facadeMat, roofMat, -w * 0.28, h / 2, d * 0.26));
  } else if (b.footprint === 'U') {
    g.add(makeWallBox(w, h, d * 0.42, facadeMat, roofMat, 0, h / 2, -d * 0.29));
    g.add(makeWallBox(w * 0.28, h, d * 0.6, facadeMat, roofMat, -w * 0.36, h / 2, d * 0.2));
    g.add(makeWallBox(w * 0.28, h, d * 0.6, facadeMat, roofMat, w * 0.36, h / 2, d * 0.2));
  } else {
    g.add(makeWallBox(w, h, d, facadeMat, roofMat, 0, h / 2, 0));
  }

  addRooftopEquipment(g, w, d, h, mats.whiteConcrete, mats.metalDark);
  return g;
}

export function buildCampusBuildingMesh(b, mats, texLib) {
  switch (b.heroType) {
    case 'honkan':
      return buildHonkan(b, mats, texLib);
    case 'centennial':
      return buildCentennialHall(b, mats);
    case 'library':
      return buildLibraryCheesecake(b, mats);
    case 'taki_plaza':
      return buildTakiPlaza(b, mats);
    case 'auditorium':
      return buildAuditorium70(b, mats);
    case 'eei':
      return buildEEIBuilding(b, mats);
    case 'west5':
      return buildWest5(b, mats);
    case 'west8':
      return buildWest8(b, mats);
    case 'west9':
      return buildWest9(b, mats);
    case 'kuramae':
      return buildKuramaeHall(b, mats);
    case 'ookayama_station':
      return buildOokayamaStation(b, mats);
    case 'midorigaoka_station':
      return buildMidorigaokaStation(b, mats);
    case 'elsi':
      return buildELSI(b, mats);
    case 'main_gate':
      return buildMainGate(b, mats);
    case 'gym':
      return buildGym(b, mats);
    case 'south8':
      return buildSouth8(b, mats);
    case 'midori6':
      return buildMidori6(b, mats);
    default:
      return buildStandardBuilding(b, mats);
  }
}
