import { useState, useMemo, useCallback } from "react";
import { ENTRANCES } from "./useLocationSharing.js";
import { toXY } from "../campusCoordinates.js";
import { footpaths, haversine, pointAt } from "../campusFootpaths.js";
export { NAV_SPOTS } from "../campusFootpaths.js";
export { SPOT_CATS } from "./useLocationSharing.js";

let sharedGraph;
export const navGraph = () => sharedGraph ??= footpaths();

// A named place can have several doors. Start and finish at the best pair
// of reachable doors, without treating a building centroid as a shortcut.
export function entranceNodes(graph, spotId) {
  const doors = graph.doors?.[spotId] ?? (graph.doors ? [] :
    ENTRANCES.flatMap((ent, i) => ent.spot === spotId ? ["ent_" + i] : []));
  const live = doors.filter(id => graph.adj[id]?.length);
  return live.length || !graph.adj[spotId]?.length ? live : [spotId];
}

function nearestLeg({ nodes, adj }, pos, avoidStairs) {
  const p = toXY([pos.lng, pos.lat]);
  if (!p.every(Number.isFinite)) return null;
  let best = Infinity, match;
  for (const a in adj) {
    const [x, y] = toXY([nodes[a].lng, nodes[a].lat]);
    for (const { to: b, stairs } of adj[a]) {
      if (b < a || (avoidStairs && stairs)) continue;
      const [u, v] = toXY([nodes[b].lng, nodes[b].lat]);
      const dx = u - x, dy = v - y;
      const dot = (p[0] - x) * dx + (p[1] - y) * dy;
      const t = Math.max(0, Math.min(1, dot / (dx * dx + dy * dy || 1)));
      const q = [x + dx * t, y + dy * t];
      const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
      if (d < best) {
        best = d;
        match = { point: pointAt(q), ids: [a, b], stairs };
      }
    }
  }
  return match;
}

// A small preference for the main portico breaks near ties when the user
// has not chosen a door. An explicit door and the no-stairs setting win.
const doorBias = (spot,id) => spot === "main" && id !== "ent_8" ? 35 : 0;

function dijkstra({ adj, nodes }, starts, endIds, avoidStairs, destination) {
  const dist = Object.create(null);
  const prev = Object.create(null);
  const endSet = new Set(endIds);
  const pq = [];
  for (const { id, d } of starts) {
    if (!nodes[id]) continue;
    dist[id] = d;
    prev[id] = null;
    pq.push({ id, d });
  }
  pq.sort((a, b) => a.d - b.d);
  while (pq.length > 0) {
    const { id: u, d: du } = pq.shift();
    if (du > (dist[u] ?? Infinity)) continue;

    if (endSet.has(u)) {
      const path = [];
      let curr = u;
      while (curr !== null) { path.unshift(curr); curr = prev[curr]; }
      return path;
    }

    const neighbors = adj[u] || [];
    for (const { to: v, weight, stairs } of neighbors) {
      if (avoidStairs && stairs) continue;
      const nd = du + weight + (endSet.has(v) ? doorBias(destination,v) : 0);
      if (nd < (dist[v] ?? Infinity)) {
        dist[v] = nd;
        prev[v] = u;
        let lo = 0, hi = pq.length;
        while (lo < hi) { const mid = (lo + hi) >> 1; if (pq[mid].d < nd) lo = mid + 1; else hi = mid; }
        pq.splice(lo, 0, { id: v, d: nd });
      }
    }
  }
  return null;
}

// The 1.5x effort for steps only affects route choice and the time estimate.
// Distance is the length of the displayed line, including the GPS approach.
export function computeRoute(graph, { origin, destination, gpsOriginPos, avoidStairs = false, entrance }) {
  if (!origin || !destination || origin === destination) return null;
  const { nodes, adj } = graph;
  const ends = entranceNodes(graph, destination).filter(id => !entrance || entrance === id);
  if (!ends.length) return null;
  let startLeg = null;
  let starts;
  if (origin === "__gps__") {
    if (!gpsOriginPos) return null;
    startLeg = nearestLeg(graph, gpsOriginPos, avoidStairs);
    if (!startLeg) return null;
    const effort = startLeg.stairs ? 1.5 : 1;
    starts = startLeg.ids.map(id => ({ id, d: haversine(startLeg.point, nodes[id]) * effort }));
  } else {
    starts = entranceNodes(graph, origin).map(id => ({ id, d: doorBias(origin,id) }));
  }
  if (!starts.length) return null;
  const path = dijkstra(graph, starts, ends, avoidStairs, destination);
  if (!path) return null;

  const coords = [], stairs = [];
  let length = 0, effort = 0;
  function add(p, steps = false) {
    if (coords.length) {
      const d = haversine(coords[coords.length - 1], p);
      if (d < .005) return;
      stairs.push(steps);
      length += d;
      effort += steps ? d * 1.5 : d;
    }
    coords.push(p);
  }
  if (startLeg) {
    const { lat, lng, routeZ } = gpsOriginPos;
    add(Number.isFinite(routeZ) ? { lat, lng, routeZ } : { lat, lng });
    add(startLeg.point);
  }
  add(nodes[path[0]], !!startLeg?.stairs);
  for (let i = 1; i < path.length; i++) {
    const edge = adj[path[i - 1]].find(e => e.to === path[i]);
    add(nodes[path[i]], !!edge?.stairs);
  }
  return { path, coords, stairs, distance: Math.round(length),
    minutes: Math.max(1, Math.ceil(effort / 80)), hasStairs: stairs.some(Boolean) };
}

export function useNavigation() {
  const [origin, setOrigin] = useState(null);
  const [destination, setTarget] = useState(null);
  const [entrance, setEntrance] = useState(null);
  const setDestination = useCallback(id => { setTarget(id); setEntrance(null); }, []);
  const [gpsOriginPos, setGpsOriginPos] = useState(null); // {lat, lng} — GPS由来の出発地座標

  const [avoidStairs, setAvoidStairs] = useState(false);
  const graph = navGraph();

  const route = useMemo(() => computeRoute(graph, { origin, destination, gpsOriginPos, avoidStairs, entrance }),
    [origin, destination, gpsOriginPos, avoidStairs, entrance, graph]);

  const swap = useCallback(() => {
    if (origin === "__gps__") return; // GPS出発地は入れ替え不可
    setOrigin(destination);
    setDestination(origin);
  }, [origin, destination, setDestination]);

  return { origin, setOrigin, destination, setDestination, route, swap, graph, gpsOriginPos, setGpsOriginPos,
    avoidStairs, setAvoidStairs, entrance, setEntrance };
}
