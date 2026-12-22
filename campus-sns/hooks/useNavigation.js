import { useState, useMemo, useCallback } from "react";
import { computeRoute, navGraph } from "../campusRoute.js";
export { NAV_SPOTS } from "../campusFootpaths.js";
export { SPOT_CATS } from "./useLocationSharing.js";
export { computeRoute, navGraph, entranceNodes } from "../campusRoute.js";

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
