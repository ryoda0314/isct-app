/**
 * Living Campus Simulation & Underground X-Ray Architectural Twin
 * - Real Tokyu Oimachi Line (orange livery) & Meguro Line (navy livery) animated trains
 *   following real OSM railway alignments with station dwell pauses
 * - Elevated viaduct rails & catenary masts between Midorigaoka & Ookayama
 * - Animated student pedestrians walking along the real OSM walk graph
 * - Underground X-Ray Architectural Model:
 *     * Taki Plaza B1F / B2F sunken atrium
 *     * Taki Plaza <-> Library B1F subterranean connecting corridor
 *     * Institute Library ("Cheesecake") B1F / B2F expansive reading hall & stacks
 *     * Tokyu Ookayama Station subterranean dual island platforms & rail tubes
 */
import * as THREE from 'three';

function buildRailCurve(pts, terrain, yOffset, forceElev = null) {
  const vecs = pts.map(([x, z]) => {
    const y = forceElev !== null ? forceElev : terrain.sampleY(x, z) + yOffset;
    return new THREE.Vector3(x, y, z);
  });
  return new THREE.CatmullRomCurve3(vecs);
}

export class LivingCampusSystem {
  constructor(scene, terrain, campusData) {
    this.scene = scene;
    this.terrain = terrain;
    this.campusData = campusData;

    this.railInfraGroup = new THREE.Group();
    this.railInfraGroup.name = 'tokyu-rail-infra';
    scene.add(this.railInfraGroup);

    this.lifeGroup = new THREE.Group();
    this.lifeGroup.name = 'living-campus';
    scene.add(this.lifeGroup);

    this.undergroundGroup = new THREE.Group();
    this.undergroundGroup.name = 'underground-xray';
    this.undergroundGroup.visible = false;
    scene.add(this.undergroundGroup);

    this.trains = [];
    this.pedestrians = [];
    this.xrayLevel = 0;

    this.buildRailwayTracksAndTrains();
    this.buildUndergroundXrayTwin();
    this.buildPedestrians();
  }

  buildRailwayTracksAndTrains() {
    const steelMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.35, metalness: 0.8 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: '#8c949e', roughness: 0.85 });
    const mastMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.5, metalness: 0.65 });

    // Render all surface & elevated bridge tracks from real OSM geometry
    for (const r of this.campusData.rails) {
      if (r.tunnel || r.pts.length < 2) continue;
      const elevate = r.bridge ? 3.2 : 0.45;
      const curve = buildRailCurve(r.pts, this.terrain, elevate);
      const len = curve.getLength();
      if (len < 3) continue;

      // Twin rails / viaduct deck
      const deckGeo = new THREE.TubeGeometry(curve, Math.max(8, Math.floor(len / 5)), r.bridge ? 2.1 : 1.1, 6, false);
      deckGeo.scale(1, 0.28, 1);
      const deck = new THREE.Mesh(deckGeo, r.bridge ? concreteMat : steelMat);
      deck.castShadow = r.bridge;
      deck.receiveShadow = true;
      this.railInfraGroup.add(deck);

      // Viaduct concrete piers & overhead catenary poles on bridge segments
      if (r.bridge && len > 18) {
        const pierCount = Math.max(2, Math.floor(len / 20));
        for (let i = 1; i < pierCount; i++) {
          const p = curve.getPointAt(i / pierCount);
          const groundY = this.terrain.sampleY(p.x, p.z);
          const ph = Math.max(2, p.y - groundY + 1.5);
          const pier = new THREE.Mesh(new THREE.BoxGeometry(1.8, ph, 1.8), concreteMat);
          pier.position.set(p.x, groundY + ph * 0.5 - 0.8, p.z);
          pier.castShadow = true;
          this.railInfraGroup.add(pier);

          const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 5.2, 6), mastMat);
          mast.position.set(p.x, p.y + 2.6, p.z);
          this.railInfraGroup.add(mast);
        }
      }
    }

    // Build smooth continuous real-alignment animation splines for Tokyu Oimachi & Meguro Lines!
    // Tokyu Oimachi Line: Midorigaoka Station (west) -> elevated across North/Midorigaoka -> dips underground into Ookayama Station (east)
    const oimachiPts = [
      [-550, -195],
      [-450, -172],
      [-378, -174], // Midorigaoka Station platform
      [-305, -188],
      [-225, -206],
      [-140, -226],
      [-55, -242],
      [35, -255],   // Portal entering underground
      [125, -268],
      [228, -280],  // Ookayama Station underground platform!
      [340, -296],
      [480, -318],
    ];
    const oimachiCurve = new THREE.CatmullRomCurve3(
      oimachiPts.map(([x, z]) => {
        const gy = this.terrain.sampleY(x, z);
        // Smooth transition from elevated viaduct (west) into subterranean station (east)
        let y = gy + 1.1;
        if (x < -120) y = Math.max(gy + 1.2, 17.0); // Elevated viaduct level across valley
        else if (x > 25) {
          const t = THREE.MathUtils.smoothstep(x, 25, 160);
          y = THREE.MathUtils.lerp(gy + 0.8, gy - 7.5, t);
        }
        return new THREE.Vector3(x, y, z);
      })
    );

    // Tokyu Meguro Line: runs NE-SW through Ookayama Station underground
    const meguroPts = [
      [310, -490],
      [272, -390],
      [238, -284], // Ookayama Station underground platform
      [196, -182],
      [148, -75],
      [108, 35],
      [70, 180],
      [35, 360],
    ];
    const meguroCurve = new THREE.CatmullRomCurve3(
      meguroPts.map(([x, z]) => {
        const gy = this.terrain.sampleY(x, z);
        const y = z < 40 ? gy - 8.2 : gy - 2.0;
        return new THREE.Vector3(x, y, z);
      })
    );

    // Spawn 2 Tokyu Oimachi Line trains (Eastbound & Westbound, iconic orange livery!)
    this.trains.push(this.createTokyuTrain(oimachiCurve, '#f97316', 1, 0.14, 0.036, 5));
    this.trains.push(this.createTokyuTrain(oimachiCurve, '#ea580c', -1, 0.68, 0.034, 5));
    // Spawn 1 Tokyu Meguro Line underground train (iconic navy blue livery, visible in X-Ray!)
    this.trains.push(this.createTokyuTrain(meguroCurve, '#1d4ed8', 1, 0.35, 0.042, 6, true));
  }

  createTokyuTrain(curve, stripeColor, dir, startT, speed, cars = 5, undergroundOnly = false) {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#dce4ec', roughness: 0.25, metalness: 0.72 });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: stripeColor,
      emissive: stripeColor,
      emissiveIntensity: 0.35,
      roughness: 0.35,
    });
    const winMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      emissive: '#ffe9b8',
      emissiveIntensity: 0.85,
      roughness: 0.15,
    });
    const headMat = new THREE.MeshBasicMaterial({ color: '#fff8d6' });
    const tailMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });

    const carMeshes = [];
    for (let i = 0; i < cars; i++) {
      const car = new THREE.Group();
      const shell = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.2, 15.2), bodyMat);
      shell.position.y = 1.8;
      shell.castShadow = !undergroundOnly;
      car.add(shell);

      // Iconic Tokyu horizontal color stripe
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.55, 15.25), stripeMat);
      stripe.position.y = 1.4;
      car.add(stripe);

      // Passenger window ribbon
      const win = new THREE.Mesh(new THREE.BoxGeometry(2.86, 1.0, 13.8), winMat);
      win.position.y = 2.3;
      car.add(win);

      // Roof HVAC pods
      const hvac = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.35, 6.0), new THREE.MeshStandardMaterial({ color: '#94a3b8' }));
      hvac.position.y = 3.55;
      car.add(hvac);

      if (i === 0) {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.35, 0.2), headMat);
        hl.position.set(0, 1.4, 7.65);
        car.add(hl);
      }
      if (i === cars - 1) {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.35, 0.2), tailMat);
        tl.position.set(0, 1.4, -7.65);
        car.add(tl);
      }

      group.add(car);
      carMeshes.push(car);
    }

    if (undergroundOnly) {
      this.undergroundGroup.add(group);
    } else {
      this.lifeGroup.add(group);
    }

    return {
      group,
      cars: carMeshes,
      curve,
      curveLen: curve.getLength(),
      dir,
      t: startT,
      speed,
      undergroundOnly,
    };
  }

  buildUndergroundXrayTwin() {
    // Glowing holographic subterranean volumes for X-Ray Mode!
    const wireBlue = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    const edgeBlue = new THREE.LineBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.92 });
    const warmSpace = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: '#f59e0b',
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.34,
    });
    const edgeWarm = new THREE.LineBasicMaterial({ color: '#fde68a', transparent: true, opacity: 0.92 });
    const railTubeMat = new THREE.MeshBasicMaterial({
      color: '#fb923c',
      transparent: true,
      opacity: 0.28,
      wireframe: true,
    });

    const addBoxVolume = (cx, y, cz, w, h, d, rotY, fillMat, edgeMat) => {
      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, fillMat);
      mesh.position.set(cx, y, cz);
      mesh.rotation.y = rotY;
      this.undergroundGroup.add(mesh);

      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
      edges.position.copy(mesh.position);
      edges.rotation.copy(mesh.rotation);
      this.undergroundGroup.add(edges);
    };

    // 1. Hisao & Hiroko Taki Plaza B1F & B2F Subterranean Event Hub
    const takiB = this.campusData.buildings.find((b) => b.id === 'taki-plaza');
    if (takiB) {
      const gy = takiB.groundElev - this.terrain.baseElevation;
      addBoxVolume(takiB.cx, gy - 3.6, takiB.cz, 42, 4.2, 30, 0.25, warmSpace, edgeWarm); // B1F
      addBoxVolume(takiB.cx, gy - 8.4, takiB.cz, 44, 4.4, 32, 0.25, warmSpace, edgeWarm); // B2F
    }

    // 2. Institute Library ("Cheesecake") Expansive B1F & B2F Reading Hall & Book Stacks
    const libB = this.campusData.buildings.find((b) => b.id === 'library');
    if (libB) {
      const gy = libB.groundElev - this.terrain.baseElevation;
      addBoxVolume(libB.cx, gy - 3.8, libB.cz, 58, 4.2, 44, 0.25, wireBlue, edgeBlue); // B1F
      addBoxVolume(libB.cx, gy - 8.6, libB.cz, 60, 4.4, 46, 0.25, wireBlue, edgeBlue); // B2F
      // Glowing rows of subterranean book stacks inside B1F/B2F!
      const stackMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.5 });
      for (let r = -3; r <= 3; r++) {
        const stack = new THREE.Mesh(new THREE.BoxGeometry(28, 2.6, 1.1), stackMat);
        stack.position.set(libB.cx, gy - 8.6, libB.cz + r * 4.8);
        stack.rotation.y = 0.25;
        this.undergroundGroup.add(stack);
      }
    }

    // 3. Direct Subterranean Connecting Passageway (B1F Corridor: Taki Plaza <-> Library)
    if (takiB && libB) {
      const p1 = new THREE.Vector3(takiB.cx, takiB.groundElev - this.terrain.baseElevation - 4.2, takiB.cz);
      const p2 = new THREE.Vector3(libB.cx, libB.groundElev - this.terrain.baseElevation - 4.2, libB.cz);
      const mid = p1.clone().add(p2).multiplyScalar(0.5);
      const dist = p1.distanceTo(p2);
      const ang = -Math.atan2(p2.z - p1.z, p2.x - p1.x);
      addBoxVolume(mid.x, mid.y, mid.z, dist * 0.72, 3.6, 8.5, ang, warmSpace, edgeWarm);
    }

    // 4. Tokyu Ookayama Station Subterranean Dual Island Platforms (2面4線) & Tunnel Tubes
    const staB = this.campusData.buildings.find((b) => b.id === 'ookayama-station');
    if (staB) {
      const gy = staB.groundElev - this.terrain.baseElevation;
      const platMat = new THREE.MeshStandardMaterial({
        color: '#34d399',
        emissive: '#10b981',
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.36,
      });
      const platEdge = new THREE.LineBasicMaterial({ color: '#6ee7b7', transparent: true, opacity: 0.95 });
      // Twin subterranean platforms beneath Tokyu Hospital
      addBoxVolume(staB.cx - 8, gy - 8.2, staB.cz + 6, 122, 4.4, 12, 0.24, platMat, platEdge);
      addBoxVolume(staB.cx - 4, gy - 8.2, staB.cz - 10, 122, 4.4, 12, 0.24, platMat, platEdge);
    }

    // 5. Render OSM subterranean railway tunnels as glowing wireframe tubes
    for (const r of this.campusData.rails) {
      if (!r.tunnel || r.pts.length < 2) continue;
      const curve = buildRailCurve(r.pts, this.terrain, -8.2);
      const len = curve.getLength();
      if (len < 4) continue;
      const tubeGeo = new THREE.TubeGeometry(curve, Math.max(8, Math.floor(len / 8)), 3.2, 8, false);
      const col = r.line === 'oimachi' ? '#fb923c' : '#60a5fa';
      const mat = railTubeMat.clone();
      mat.color.set(col);
      this.undergroundGroup.add(new THREE.Mesh(tubeGeo, mat));
    }
  }

  buildPedestrians() {
    // 110 animated students strolling across campus walkways
    const COUNT = 110;
    const nodes = this.campusData.walkGraph.nodes;
    const edges = this.campusData.walkGraph.edges;
    const adj = Array.from({ length: nodes.length }, () => []);
    for (const [a, b] of edges) {
      adj[a].push(b);
      adj[b].push(a);
    }

    // Prefer campus-interior nodes
    const validNodes = [];
    for (let i = 0; i < nodes.length; i++) {
      const [x, z] = nodes[i];
      if (adj[i].length > 0 && x > -390 && x < 240 && z > -360 && z < 380) {
        validNodes.push(i);
      }
    }

    const bodyGeo = new THREE.CapsuleGeometry(0.32, 0.95, 4, 8);
    bodyGeo.translate(0, 0.85, 0);
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 });
    this.pedMesh = new THREE.InstancedMesh(bodyGeo, bodyMat, COUNT);
    this.pedMesh.castShadow = true;
    this.lifeGroup.add(this.pedMesh);

    const outfits = ['#1e3a8a', '#334155', '#0f766e', '#9f1239', '#4338ca', '#b45309', '#475569', '#0369a1'];
    const c = new THREE.Color();

    for (let i = 0; i < COUNT; i++) {
      const start = validNodes[(i * 19) % validNodes.length];
      const nexts = adj[start];
      const end = nexts[Math.floor(Math.random() * nexts.length)];
      this.pedestrians.push({
        from: start,
        to: end,
        t: Math.random(),
        speed: 1.25 + Math.random() * 0.55, // realistic 1.25..1.8 m/s walking pace
        phase: Math.random() * Math.PI * 2,
      });
      c.set(outfits[i % outfits.length]);
      this.pedMesh.setColorAt(i, c);
    }
    if (this.pedMesh.instanceColor) this.pedMesh.instanceColor.needsUpdate = true;
    this.walkAdj = adj;
    this.walkNodes = nodes;
    this._dummy = new THREE.Object3D();
  }

  setXrayMode(enabled) {
    this.undergroundGroup.visible = enabled;
  }

  setLifeVisible(visible) {
    this.lifeGroup.visible = visible;
  }

  update(dt, elapsed) {
    // 1. Animate Tokyu Trains along exact OSM splines (with brief station dwell near Midorigaoka & Ookayama!)
    const pos = new THREE.Vector3();
    const look = new THREE.Vector3();

    for (const tr of this.trains) {
      // Gentle slowdown at Midorigaoka (t≈0.21) & Ookayama (t≈0.74)
      let speedMul = 1.0;
      if (!tr.undergroundOnly) {
        const dMidori = Math.abs(tr.t - 0.21);
        const dOoka = Math.abs(tr.t - 0.74);
        const near = Math.min(dMidori, dOoka);
        if (near < 0.05) speedMul = 0.28 + (near / 0.05) * 0.72;
      }

      tr.t += tr.dir * tr.speed * speedMul * dt;
      if (tr.t > 0.96) tr.t = 0.04;
      if (tr.t < 0.04) tr.t = 0.96;

      const carSpacingT = 16.0 / tr.curveLen;
      for (let i = 0; i < tr.cars.length; i++) {
        const ct = THREE.MathUtils.clamp(tr.t - tr.dir * i * carSpacingT, 0.005, 0.995);
        const nt = THREE.MathUtils.clamp(ct + tr.dir * 0.004, 0.001, 0.999);
        tr.curve.getPointAt(ct, pos);
        tr.curve.getPointAt(nt, look);
        const car = tr.cars[i];
        car.position.copy(pos);
        car.lookAt(look);
      }
    }

    // 2. Animate campus pedestrians along real OSM walkways
    if (this.lifeGroup.visible && this.pedMesh) {
      const d = this._dummy;
      const nodes = this.walkNodes;
      for (let i = 0; i < this.pedestrians.length; i++) {
        const p = this.pedestrians[i];
        const a = nodes[p.from];
        const b = nodes[p.to];
        const dist = Math.max(0.5, Math.hypot(b[0] - a[0], b[1] - a[1]));
        p.t += (p.speed / dist) * dt;
        if (p.t >= 1) {
          const prev = p.from;
          p.from = p.to;
          const nbrs = this.walkAdj[p.from];
          const choices = nbrs.filter((n) => n !== prev);
          p.to = choices.length ? choices[Math.floor(Math.random() * choices.length)] : nbrs[0];
          p.t = 0;
        }
        const na = nodes[p.from];
        const nb = nodes[p.to];
        const x = na[0] + (nb[0] - na[0]) * p.t;
        const z = na[1] + (nb[1] - na[1]) * p.t;
        const y = this.terrain.sampleY(x, z);
        const bob = Math.abs(Math.sin(elapsed * 7.5 + p.phase)) * 0.14;
        d.position.set(x, y + bob, z);
        d.rotation.set(0, Math.atan2(nb[0] - na[0], nb[1] - na[1]), 0);
        d.scale.set(1, 1, 1);
        d.updateMatrix();
        this.pedMesh.setMatrixAt(i, d.matrix);
      }
      this.pedMesh.instanceMatrix.needsUpdate = true;
    }
  }
}
