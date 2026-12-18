/**
 * 3D Campus Navigation & Accessibility Elevation Profiler
 * - Runs A* pathfinding over 1,658 real OSM walkway nodes & 1,932 edges
 * - Supports "Shortest" vs "Accessible (Avoid Stairs & Steep Slopes)" profiles
 * - Renders an animated glowing 3D energy ribbon floating smoothly over real DEM
 * - Generates interactive SVG elevation cross-section profile synced to 3D probe marker
 */
import * as THREE from 'three';

const ROUTE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ROUTE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;

  void main() {
    float flow = fract(vUv.x * 16.0 - uTime * 1.4);
    float pulse = smoothstep(0.0, 0.35, flow) * (1.0 - smoothstep(0.45, 0.9, flow));
    vec3 col = mix(uColorA, uColorB, pulse);
    float alpha = 0.72 + pulse * 0.28;
    gl_FragColor = vec4(col * (1.15 + pulse * 0.75), alpha);
  }
`;

export class NavigationSystem {
  constructor(scene, terrain, campusData) {
    this.scene = scene;
    this.terrain = terrain;
    this.nodes = campusData.walkGraph.nodes;
    this.edges = campusData.walkGraph.edges;

    // Build adjacency list
    this.adj = Array.from({ length: this.nodes.length }, () => []);
    for (const [a, b, dist, slope, steps] of this.edges) {
      this.adj[a].push({ to: b, dist, slope, steps });
      this.adj[b].push({ to: a, dist, slope, steps });
    }

    this.routeGroup = new THREE.Group();
    this.routeGroup.name = 'navigation-route';
    scene.add(this.routeGroup);

    this.uniforms = {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color('#0ea5e9') },
      uColorB: { value: new THREE.Color('#6ee7b7') },
    };

    // Interactive probe sphere synced when user hovers SVG elevation graph
    this.probeMarker = new THREE.Mesh(
      new THREE.SphereGeometry(1.8, 16, 16),
      new THREE.MeshBasicMaterial({ color: '#facc15' })
    );
    this.probeMarker.visible = false;
    this.routeGroup.add(this.probeMarker);

    this.currentRoute = null;
  }

  findPath(startIdx, goalIdx, profile = 'shortest') {
    if (startIdx === goalIdx || startIdx == null || goalIdx == null) return null;

    const N = this.nodes.length;
    const gScore = new Float64Array(N).fill(Infinity);
    const fScore = new Float64Array(N).fill(Infinity);
    const cameFrom = new Int32Array(N).fill(-1);
    const closed = new Uint8Array(N);

    const gx = this.nodes[goalIdx][0];
    const gz = this.nodes[goalIdx][1];
    const h = (i) => Math.hypot(this.nodes[i][0] - gx, this.nodes[i][1] - gz);

    gScore[startIdx] = 0;
    fScore[startIdx] = h(startIdx);

    // Lightweight binary min-heap
    const open = [startIdx];
    const push = (idx) => {
      open.push(idx);
      let c = open.length - 1;
      while (c > 0) {
        const p = (c - 1) >> 1;
        if (fScore[open[c]] < fScore[open[p]]) {
          [open[c], open[p]] = [open[p], open[c]];
          c = p;
        } else break;
      }
    };
    const pop = () => {
      const top = open[0];
      const last = open.pop();
      if (open.length) {
        open[0] = last;
        let i = 0;
        while (true) {
          let l = i * 2 + 1, r = i * 2 + 2, best = i;
          if (l < open.length && fScore[open[l]] < fScore[open[best]]) best = l;
          if (r < open.length && fScore[open[r]] < fScore[open[best]]) best = r;
          if (best !== i) { [open[i], open[best]] = [open[best], open[i]]; i = best; }
          else break;
        }
      }
      return top;
    };

    while (open.length) {
      const cur = pop();
      if (cur === goalIdx) {
        const path = [];
        let k = cur;
        while (k !== -1) { path.push(k); k = cameFrom[k]; }
        path.reverse();
        return this.analyzeAndRenderRoute(path, profile);
      }
      if (closed[cur]) continue;
      closed[cur] = 1;

      for (const ed of this.adj[cur]) {
        if (closed[ed.to]) continue;
        let weight = ed.dist;
        if (profile === 'accessible') {
          // Heavily penalize stairs and steep slopes (> 5%)
          if (ed.steps) weight *= 9.5;
          if (ed.slope > 0.05) weight *= 1 + Math.pow((ed.slope - 0.05) * 28, 2);
        } else {
          // Gentle natural effort weighting for elevation change
          weight *= 1 + ed.slope * 0.85;
        }
        const tentG = gScore[cur] + weight;
        if (tentG < gScore[ed.to]) {
          cameFrom[ed.to] = cur;
          gScore[ed.to] = tentG;
          fScore[ed.to] = tentG + h(ed.to);
          push(ed.to);
        }
      }
    }
    return null;
  }

  analyzeAndRenderRoute(nodeIndices, profile) {
    this.clearRoute();
    const rawPts = nodeIndices.map((idx) => {
      const [x, z, elev] = this.nodes[idx];
      return { x, z, elev, y: this.terrain.sampleY(x, z) };
    });

    let totalDist = 0;
    let elevGain = 0;
    let elevLoss = 0;
    let maxSlopePct = 0;
    let minElev = Infinity;
    let maxElev = -Infinity;
    const samples = [];

    for (let i = 0; i < rawPts.length; i++) {
      const p = rawPts[i];
      if (p.elev < minElev) minElev = p.elev;
      if (p.elev > maxElev) maxElev = p.elev;
      if (i > 0) {
        const prev = rawPts[i - 1];
        const d = Math.hypot(p.x - prev.x, p.z - prev.z);
        const dh = p.elev - prev.elev;
        totalDist += d;
        if (dh > 0) elevGain += dh;
        else elevLoss += -dh;
        if (d > 1.5) {
          const sp = (Math.abs(dh) / d) * 100;
          if (sp > maxSlopePct) maxSlopePct = sp;
        }
      }
      samples.push({ dist: totalDist, elev: p.elev, x: p.x, y: p.y, z: p.z });
    }

    // Build smooth 3D glowing tube hovering 1.25m above ground
    const vecs = rawPts.map((p) => new THREE.Vector3(p.x, p.y + 1.25, p.z));
    const curve = new THREE.CatmullRomCurve3(vecs);
    const tubeGeo = new THREE.TubeGeometry(curve, Math.max(24, Math.min(240, Math.round(totalDist / 3))), 0.85, 8, false);

    if (profile === 'accessible') {
      this.uniforms.uColorA.value.set('#10b981');
      this.uniforms.uColorB.value.set('#a7f3d0');
    } else {
      this.uniforms.uColorA.value.set('#0284c7');
      this.uniforms.uColorB.value.set('#7dd3fc');
    }

    const tubeMat = new THREE.ShaderMaterial({
      vertexShader: ROUTE_VERT,
      fragmentShader: ROUTE_FRAG,
      uniforms: this.uniforms,
      transparent: true,
    });
    const ribbon = new THREE.Mesh(tubeGeo, tubeMat);
    this.routeGroup.add(ribbon);

    // Start (Emerald) & End (Sakura) 3D glowing pins
    const addBeacon = (pt, color) => {
      const g = new THREE.Group();
      g.position.set(pt.x, pt.y + 1.2, pt.z);
      const pin = new THREE.Mesh(
        new THREE.ConeGeometry(2.0, 5.5, 16),
        new THREE.MeshBasicMaterial({ color })
      );
      pin.rotation.x = Math.PI;
      pin.position.y = 3.2;
      g.add(pin);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(2.2, 3.2, 24),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.25;
      g.add(ring);
      this.routeGroup.add(g);
    };
    addBeacon(rawPts[0], '#10b981');
    addBeacon(rawPts[rawPts.length - 1], '#f472b6');

    const walkMin = Math.max(1, Math.round((totalDist / 75) + (elevGain / 18)));
    this.currentRoute = {
      profile,
      samples,
      curve,
      totalDist: Math.round(totalDist),
      walkMin,
      elevGain: +elevGain.toFixed(1),
      elevLoss: +elevLoss.toFixed(1),
      maxSlopePct: +Math.min(35, maxSlopePct).toFixed(1),
      minElev: +minElev.toFixed(1),
      maxElev: +maxElev.toFixed(1),
    };
    return this.currentRoute;
  }

  clearRoute() {
    for (let i = this.routeGroup.children.length - 1; i >= 0; i--) {
      const ch = this.routeGroup.children[i];
      if (ch === this.probeMarker) continue;
      this.routeGroup.remove(ch);
      ch.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
    }
    this.probeMarker.visible = false;
    this.currentRoute = null;
  }

  setProbeAtFraction(frac) {
    if (!this.currentRoute) { this.probeMarker.visible = false; return; }
    const p = this.currentRoute.curve.getPointAt(THREE.MathUtils.clamp(frac, 0, 1));
    this.probeMarker.position.copy(p).add(new THREE.Vector3(0, 1.5, 0));
    this.probeMarker.visible = true;
  }

  hideProbe() {
    this.probeMarker.visible = false;
  }

  update(elapsed) {
    this.uniforms.uTime.value = elapsed;
  }
}
