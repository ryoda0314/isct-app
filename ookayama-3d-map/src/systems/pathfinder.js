/**
 * 3D A* Elevation-Aware Campus Wayfinding & Barrier-Free Route Visualizer
 * Computes shortest vs. accessible (stair-free, low-slope) paths across Ookayama Campus,
 * renders an animated custom-GLSL glowing path ribbon in 3D space, and computes
 * an accurate elevation profile for SVG visualization.
 */
import * as THREE from 'three';
import {
  WALK_NODES,
  WALK_EDGES,
  getRealElevation,
  getTerrainY,
} from '../data/campusData.js';

const PATH_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PATH_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;

  void main() {
    float flow = fract(vUv.x * 16.0 - uTime * 1.45);
    float pulse = smoothstep(0.0, 0.28, flow) * (1.0 - smoothstep(0.28, 0.72, flow));
    vec3 col = mix(uColorA, uColorB, pulse);
    float core = 1.0 - abs(vUv.y - 0.5) * 2.0;
    col *= (0.85 + 0.75 * pulse) * (0.7 + 0.5 * core);
    gl_FragColor = vec4(col, 0.94);
  }
`;

export function createPathfinderSystem(scene) {
  const nodeMap = new Map(WALK_NODES.map((n) => [n.id, n]));
  const buildingToNode = new Map();
  for (const n of WALK_NODES) {
    if (n.buildingId) buildingToNode.set(n.buildingId, n.id);
  }

  // Build adjacency list
  const adj = new Map();
  for (const n of WALK_NODES) adj.set(n.id, []);
  for (const [aId, bId, accessible, type] of WALK_EDGES) {
    const a = nodeMap.get(aId);
    const b = nodeMap.get(bId);
    if (!a || !b) continue;
    const dist = Math.hypot(b.x - a.x, b.z - a.z);
    const elevA = getRealElevation(a.x, a.z);
    const elevB = getRealElevation(b.x, b.z);
    const dh = Math.abs(elevB - elevA);
    const slopePct = dist > 0.1 ? (dh / dist) * 100 : 0;

    adj.get(aId).push({ to: bId, dist, dh, slopePct, accessible, type });
    adj.get(bId).push({ to: aId, dist, dh, slopePct, accessible, type });
  }

  function resolveNodeId(buildingOrNodeId) {
    if (nodeMap.has(buildingOrNodeId)) return buildingOrNodeId;
    if (buildingToNode.has(buildingOrNodeId)) return buildingToNode.get(buildingOrNodeId);
    return null;
  }

  function findNearestNodeId(x, z) {
    let best = null;
    let bestD = Infinity;
    for (const n of WALK_NODES) {
      const d = Math.hypot(n.x - x, n.z - z);
      if (d < bestD) {
        bestD = d;
        best = n.id;
      }
    }
    return best;
  }

  // 3D Route Visual Container
  const routeGroup = new THREE.Group();
  scene.add(routeGroup);

  const ribbonUniforms = {
    uTime: { value: 0 },
    uColorA: { value: new THREE.Color(0x0ea5e9) },
    uColorB: { value: new THREE.Color(0x7dd3fc) },
  };

  const ribbonMat = new THREE.ShaderMaterial({
    uniforms: ribbonUniforms,
    vertexShader: PATH_VERTEX_SHADER,
    fragmentShader: PATH_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
  });

  let activeRoute = null;
  let markers = [];

  function clearRoute() {
    while (routeGroup.children.length > 0) {
      const child = routeGroup.children[0];
      routeGroup.remove(child);
      if (child.geometry) child.geometry.dispose();
    }
    markers = [];
    activeRoute = null;
  }

  function addMarkerPin(x, z, colorHex) {
    const y = getTerrainY(x, z);
    const pinGroup = new THREE.Group();
    pinGroup.position.set(x, y, z);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.35, 16, 12),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.72 })
    );
    beam.position.y = 8;
    pinGroup.add(beam);

    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(2.1, 0),
      new THREE.MeshBasicMaterial({ color: colorHex })
    );
    orb.position.y = 17.5;
    pinGroup.add(orb);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.5, 3.8, 28),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.6;
    pinGroup.add(ring);

    routeGroup.add(pinGroup);
    markers.push({ group: pinGroup, orb, ring });
  }

  /**
   * Run A* Pathfinding between two building IDs (or node IDs)
   */
  function computeRoute(fromId, toId, barrierFree = false) {
    const startId = resolveNodeId(fromId);
    const goalId = resolveNodeId(toId);
    if (!startId || !goalId || startId === goalId) {
      clearRoute();
      return null;
    }

    const goalNode = nodeMap.get(goalId);
    const gScore = new Map([[startId, 0]]);
    const fScore = new Map([
      [startId, Math.hypot(goalNode.x - nodeMap.get(startId).x, goalNode.z - nodeMap.get(startId).z)],
    ]);
    const cameFrom = new Map();
    const openSet = new Set([startId]);
    const closedSet = new Set();

    while (openSet.size > 0) {
      let current = null;
      let lowestF = Infinity;
      for (const id of openSet) {
        const f = fScore.get(id) ?? Infinity;
        if (f < lowestF) {
          lowestF = f;
          current = id;
        }
      }
      if (current === goalId) break;
      openSet.delete(current);
      closedSet.add(current);

      for (const edge of adj.get(current) || []) {
        if (closedSet.has(edge.to)) continue;
        // Skip stairs completely in barrier-free mode; penalize steep slopes heavily
        let weight = edge.dist;
        if (barrierFree) {
          if (!edge.accessible) continue;
          weight += edge.dh * 8.5 + (edge.slopePct > 7 ? edge.dist * 0.9 : 0);
        } else {
          weight += edge.dh * 1.4;
        }

        const tentativeG = (gScore.get(current) ?? Infinity) + weight;
        if (tentativeG < (gScore.get(edge.to) ?? Infinity)) {
          cameFrom.set(edge.to, { prev: current, edge });
          gScore.set(edge.to, tentativeG);
          const nTo = nodeMap.get(edge.to);
          const h = Math.hypot(goalNode.x - nTo.x, goalNode.z - nTo.z);
          fScore.set(edge.to, tentativeG + h);
          openSet.add(edge.to);
        }
      }
    }

    if (!cameFrom.has(goalId)) {
      clearRoute();
      return null;
    }

    // Reconstruct path nodes & edges
    const pathNodes = [];
    const pathEdges = [];
    let cur = goalId;
    while (cur) {
      pathNodes.unshift(nodeMap.get(cur));
      const step = cameFrom.get(cur);
      if (step) {
        pathEdges.unshift(step.edge);
        cur = step.prev;
      } else {
        cur = null;
      }
    }

    // Build smooth 3D elevated curve hugging exact terrain
    const densePts = [];
    const profileSamples = [];
    let totalDist = 0;
    let totalAscent = 0;
    let totalDescent = 0;
    let maxSlopePct = 0;
    let stairsCount = 0;

    for (let i = 0; i < pathNodes.length - 1; i++) {
      const a = pathNodes[i];
      const b = pathNodes[i + 1];
      const edge = pathEdges[i];
      if (!edge.accessible) stairsCount++;

      const segDist = Math.hypot(b.x - a.x, b.z - a.z);
      const steps = Math.max(4, Math.ceil(segDist / 6));
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const x = THREE.MathUtils.lerp(a.x, b.x, t);
        const z = THREE.MathUtils.lerp(a.z, b.z, t);
        const realE = getRealElevation(x, z);
        const y = getTerrainY(x, z) + 1.45;
        densePts.push(new THREE.Vector3(x, y, z));
        profileSamples.push({ dist: totalDist + segDist * t, elev: realE });
      }
      totalDist += segDist;
    }

    const lastNode = pathNodes[pathNodes.length - 1];
    densePts.push(new THREE.Vector3(lastNode.x, getTerrainY(lastNode.x, lastNode.z) + 1.45, lastNode.z));
    profileSamples.push({ dist: totalDist, elev: getRealElevation(lastNode.x, lastNode.z) });

    for (let i = 1; i < profileSamples.length; i++) {
      const dd = profileSamples[i].dist - profileSamples[i - 1].dist;
      const de = profileSamples[i].elev - profileSamples[i - 1].elev;
      if (de > 0) totalAscent += de;
      else totalDescent += -de;
      if (dd > 1) maxSlopePct = Math.max(maxSlopePct, (Math.abs(de) / dd) * 100);
    }

    // Rebuild 3D glowing tube visual
    clearRoute();
    const curve = new THREE.CatmullRomCurve3(densePts);
    const tubeGeo = new THREE.TubeGeometry(curve, Math.min(260, densePts.length * 2), 1.15, 8, false);
    ribbonUniforms.uColorA.value.setHex(barrierFree ? 0x10b981 : 0x0284c7);
    ribbonUniforms.uColorB.value.setHex(barrierFree ? 0xa7f3d0 : 0xbae6fd);
    const tubeMesh = new THREE.Mesh(tubeGeo, ribbonMat);
    tubeMesh.renderOrder = 12;
    routeGroup.add(tubeMesh);

    const startNode = pathNodes[0];
    addMarkerPin(startNode.x, startNode.z, 0x22c55e);
    addMarkerPin(lastNode.x, lastNode.z, 0xf59e0b);

    // Walking speed ~75m/min standard, ~62m/min barrier-free
    const walkMin = Math.max(1, Math.round(totalDist / (barrierFree ? 62 : 76) + totalAscent * 0.08));

    activeRoute = {
      fromId,
      toId,
      barrierFree,
      nodes: pathNodes,
      points2D: pathNodes.map((n) => ({ x: n.x, z: n.z })),
      totalDist: Math.round(totalDist),
      walkMin,
      totalAscent: Number(totalAscent.toFixed(1)),
      totalDescent: Number(totalDescent.toFixed(1)),
      maxSlopePct: Number(maxSlopePct.toFixed(1)),
      stairsCount,
      profileSamples,
      center: new THREE.Vector3(
        (startNode.x + lastNode.x) / 2,
        (getTerrainY(startNode.x, startNode.z) + getTerrainY(lastNode.x, lastNode.z)) / 2 + 12,
        (startNode.z + lastNode.z) / 2
      ),
    };
    return activeRoute;
  }

  function update(elapsed) {
    ribbonUniforms.uTime.value = elapsed;
    for (const m of markers) {
      m.orb.rotation.y = elapsed * 2.2;
      m.orb.position.y = 17.5 + Math.sin(elapsed * 3.0) * 1.1;
      const s = 1 + Math.sin(elapsed * 3.2) * 0.14;
      m.ring.scale.set(s, s, 1);
    }
  }

  return {
    computeRoute,
    clearRoute,
    findNearestNodeId,
    resolveNodeId,
    getActiveRoute: () => activeRoute,
    update,
  };
}
