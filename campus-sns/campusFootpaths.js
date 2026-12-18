// The pin represents the whole building. The routing anchor represents its
// approach. Keep them separate so the 2D editor and location sharing retain
// the original point, even when the approach is on a different level.
import { SPOTS, WAYPOINTS, ENTRANCES, EDGES } from "./hooks/useLocationSharing.js";
import { toLngLat, toXY } from "./campusCoordinates.js";
import { gardenSpots, joinGarden } from "./campusGardenPaths.js";
import review from "./campusFootpaths.json" with { type: "json" };

// Use junctions as landmarks. A second node at the same place would create
// a zero-length leg in the walking guide.
const outdoors = [
  ["gate_main", "正門", "門", "wp_mmaoabbl", "#526cce"],
  ["sakura", "桜並木と芝生", "桜", "wp_mmaoeir3", "#b44d77"],
  ["pond", "ひょうたん池", "池", "wp_mmbpbkvu", "#177e82"],
  ["nomi_bridge", "呑川緑道の歩道橋", "橋", "wp_mn5uvyoe", "#327d5a"],
  ["todoroki", "轟橋 東詰", "轟橋", "wp_mmbpeqwn", "#327d5a"],
  ["romance", "ロマンス坂", "坂", "wp_mmaohoam", "#75605b"],
  ["northFork", "北地区入口", "北", "wp_mmaoi6jp", "#54657a"],
];
const landmarks = outdoors.flatMap(([id, label, short, way, col]) => {
  const point = WAYPOINTS.find(p => p.id === way);
  return point ? [{ id, label, short, col, cat: "outdoor", lat: point.lat, lng: point.lng, way }] : [];
});

// The ground floor is a public through passage. The two automatic
// doors face the passage, not the building's eastern routing pin.
// Local metres, IMG_0728.MOV 66.90–92.65 s and IMG_1393.MOV 2.24–9.51 s.
const s4Passage = {
  s4_court_n:[32.243,-146.642], s4_court_s:[31.346,-153.272],
  s4_court_w:[29.119,-154.444],
  s4_arcade_w:[53.643,-156.287], s4_arcade_e:[82.983,-159.087],
  s4_corner:[84.94,-147.797], s4_row_n:[82.064,-147.409],
  s4_foyer:[62.0106,-157.6168], s4_row:[80.492,-158.998],
  s4_turn_w:[65.5745,-158.0966], s4_turn_e:[69.4765,-158.6242],
  door_seven_w:[65.3052,-160.0885], door_seven_e:[69.2072,-160.6161],
};
const seven = { id:"seven", label:"セブン-イレブン（南4号館）", short:"7-Eleven",
  col:"#187951", cat:"facility", ...pointAt(s4Passage.door_seven_e) };

// The workshop is below the avenue. Walk west of the centre handrail
// or enter at the foot of the long southern ramp. The second-floor
// classrooms are reached via the 23 steps opposite the shop.
const s2Approach = {
  s2_high:[78.1671,-181.4494], s2_low:[77.7464,-184.5611],
  s2_aisle:[78.1334,-185.6689], s2_rise:[75.8943,-206.1779], s2_ramp:[74.2109,-218.6286],
  s2_north:[75.109,-179.5576], s2_foot:[72.8307,-179.2496],
  s2_crest:[65.0852,-178.2023], s2_landing:[63.7325,-178.0194],
};

// From Seven the ramp rises southwards, on the west of the lane.
// Keep a separate link past the ramp to the two steps and the
// south end of the road, clear of the fenced well in s3ent1-1.
const s3Approach = {
  s3_lane:[51.5760,-176.2799], s3_step:[50.5515,-187.1487], s3_high:[49.0323,-186.9433],
  s3_road:[48.7864,-200.7781], s3_base:[50.3821,-176.9601], door_s3_e:[47.3486,-186.7156],
  s3_side:[28.6147,-173.4005], s3_west:[26.7799,-186.9640],
  s3_plate:[28.9630,-187.2591], door_s3_w:[29.6319,-182.3116],
};

// ものつくりセンター大岡山 is inside South 2, on the lower level.
// Keep the editor's separate "mono" pin and existing routes intact.
const workshop = { id:"s2_workshop", label:"ものつくりセンター（南2号館1階）",
  short:"工房", col:"#a45d29", cat:"facility", way:"ent_48", ...pointAt([77.16,-185.54]) };

// An earlier pin pointed to a service building east of the Main Building.
// Preserve it in the editor and graph. A moved, renamed or explicitly
// connected pin belongs to the editor and should remain independent.
const graphPlaces = [...SPOTS.filter(s => s.id && s.lat != null && s.lng != null), ...landmarks, seven, workshop, ...gardenSpots];
const oldWorkshop = graphPlaces.find(s=>s.id==="mono" && s.label==="ものつくり" &&
  s.lat===35.6045 && s.lng===139.68477 &&
  !EDGES.some(([a,b])=>a===s.id || b===s.id) && !ENTRANCES.some(e=>e.spot===s.id));
// Keep the historical joint editor pin. Searching for the first building
// must not finish at the second simply because it is closer to the station.
const firstOffice = graphPlaces.find(s=>s.id==="jimu" && s.label==="事務局1・2号館" &&
  s.lat===35.60519 && s.lng===139.68453 && review.approaches?.door_jm2?.[0]==="jimu" &&
  !graphPlaces.some(q=>q.id==="jimu2"));
export const NAV_SPOTS = graphPlaces.filter(s=>s!==oldWorkshop).flatMap(s=>s===firstOffice ? [
  {...s,label:"事務局1号館",short:"事1"},
  {...s,id:"jimu2",label:"事務局2号館",short:"事2",...pointAt([101.257,51.917])}
] : [s]);
export const currentDestination = id => oldWorkshop && id===oldWorkshop.id ? workshop.id : id;

export function haversine(a, b) {
  const k = Math.PI / 180;
  const dx = Math.sin((b.lng - a.lng) * k / 2);
  const dy = Math.sin((b.lat - a.lat) * k / 2);
  const h = dy * dy + Math.cos(a.lat * k) * Math.cos(b.lat * k) * dx * dx;
  return 12742000 * Math.asin(Math.sqrt(Math.min(1, h)));
}

// Build once from the same hand-edited waypoints used by the map editor.
// Explicit connections take precedence over nearest-neighbour guesses.
export function sourceFootpaths() {
  const nodes = Object.create(null), doors = Object.create(null);
  const ways = new Map(), connected = new Set();
  for (const { id, lat, lng, way } of [...graphPlaces, ...WAYPOINTS]) {
    nodes[id] = { lat, lng };
    if (way) doors[id] = [way];
  }
  ENTRANCES.forEach(({ lat, lng, spot }, i) => {
    const id = "ent_" + i;
    nodes[id] = { lat, lng };
    (doors[spot] ??= []).push(id);
  });
  function connect(a, b, steps = false) {
    if (!nodes[a] || !nodes[b] || a === b || ways.has(b + "/" + a)) return;
    connected.add(a);
    connected.add(b);
    ways.set(a + "/" + b, steps);
  }
  for (const [a, b, kind] of EDGES) connect(a, b, kind === "stairs");
  joinGarden(nodes,connect);
  // Explicit turns keep the path between the north bicycle row and the
  // round planter. The nearest way to the pin lies beyond a solid wall.
  for (const [id, xy] of Object.entries(s4Passage)) nodes[id] = pointAt(xy);
  doors.seven = ["door_seven_e", "door_seven_w"];
  connect("wp_mmap0rpn","s4_court_n");
  connect("wp_mmaoz7ni","s4_court_n");
  connect("wp_mmap0q8q","s4_court_w");
  connect("s4_court_w","s4_court_s");
  connect("s4_court_n","s4_court_s");
  connect("s4_court_s","s4_arcade_w");
  connect("s4_arcade_w","s4_foyer");
  connect("s4_foyer","s4_turn_w");
  connect("s4_turn_w","door_seven_w");
  connect("s4_turn_w","s4_turn_e");
  connect("s4_turn_e","door_seven_e");
  connect("s4_turn_e","s4_row");
  connect("s4_row","s4_arcade_e");
  connect("s4_arcade_e","wp_mmaozot8");
  connect("s4_arcade_e","wp_mn5w23ir");
  // A bicycle projects beyond the change of paving. Pass on its
  // north side before turning down the open aisle (IMG_0728 20.18).
  connect("wp_mmaozecc","s4_corner");
  connect("wp_mmaozc29","s4_corner");
  connect("s4_corner","s4_row_n");
  connect("s4_row_n","wp_mn5w1vrl");
  for(const [id,xy] of Object.entries(s2Approach)) nodes[id]=pointAt(xy);
  connect("wp_mmaozqc8","s2_high");
  connect("s2_high","s2_low",true);
  connect("s2_low","s2_aisle");
  connect("wp_mn5w288s","s2_ramp");
  connect("s2_ramp","s2_rise");
  connect("s2_rise","s2_aisle");
  connect("wp_mmaozqc8","s2_north");
  connect("s2_north","s2_foot");
  connect("s2_foot","s2_crest",true);
  connect("s2_crest","s2_landing");
  for(const [id,xy] of Object.entries(s3Approach)) nodes[id]=pointAt(xy);
  doors.s3=["door_s3_e","door_s3_w"];
  connect("s4_arcade_w","s3_lane");
  connect("wp_mmap02oe","s3_lane");
  connect("s3_lane","s3_step");
  connect("s3_step","s3_high",true);
  connect("s3_step","s3_road");
  connect("wp_mmap0l2a","s3_road");
  connect("s3_lane","s3_base");
  connect("s3_base","s3_high");
  connect("s3_high","door_s3_e");
  connect("s4_court_s","s3_side");
  connect("wp_mmap0q8q","s3_side");
  connect("s3_side","s3_west");
  connect("wp_mmap28c9","s3_west");
  connect("s3_west","s3_plate");
  connect("s3_plate","door_s3_w");
  // The north door of South 8 is opposite the long wall of South 7.
  // Break the east-west road at both porches. The west door is reached
  // from the clear aisle beyond the trees, not along the service wall.
  nodes.s78_w=pointAt([-23.99,-166.285]);
  nodes.s78_e=pointAt([1.376,-169.715]);
  nodes.s8_turn=pointAt([-39.446,-164.195]);
  nodes.s8_aisle=pointAt([-41.789,-181.528]);
  connect("wp_mmap1vhy","s8_turn");
  connect("s8_turn","s78_w");
  connect("s78_w","s78_e");
  connect("s78_e","wp_mmap0q8q");
  connect("s78_w","s7");
  connect("s78_e","s8");
  doors.s8 ??= ["s8"];
  connect("s8_turn","s8_aisle");
  connect("s8_aisle","wp_mmap2dyc");
  // SE1 and S9 have ramps facing each other along the same lane.
  nodes.lab_ramps=pointAt([-3.579,-221.468]);
  connect("wp_mn5w2t8l","lab_ramps");
  connect("lab_ramps","wp_mn5w2yqj");
  connect("lab_ramps","ent_55");
  connect("lab_ramps","ent_54");
  // South 5. Split at the foot of the switchback, before the five
  // risers. Both options reach the same entrance, on the upper tile.
  nodes.s5_turn=pointAt([15.551,-253.518]);
  nodes.s5_foot=pointAt([20.952,-253.396]);
  connect("wp_mmap2nmv","s5_turn");
  connect("s5_turn","s5_foot");
  connect("wp_mmap2rwm","s5_foot");
  // Real junctions at the top of the drive and the level turn on
  // the slope. The nearest straight link to B16 crosses the fence.
  nodes.ih_turn=pointAt([89.15,-479.366]);
  nodes.ih_drive=pointAt([88.65,-487.64]);
  connect("wp_mmbphxfu","ih_turn");
  connect("ih_turn","wp_mmbpi0lx");
  connect("ih_turn","ih_drive");
  if(!connected.has("kokusai"))connect("ih_drive","kokusai");
  if(!connected.has("bench_16"))connect("ih_drive","bench_16");
  const roads = WAYPOINTS.filter(w => connected.has(w.id));
  function join(id) {
    if (connected.has(id)) return;
    let dist = Infinity, near;
    for (const p of roads) {
      const d = haversine(nodes[id], p);
      if (d < dist) { near = p.id; dist = d; }
    }
    if (near) connect(near, id);
  }
  ENTRANCES.forEach((_, i) => join("ent_" + i));
  // The co-op counter is upstairs in I1, not at the road cabinet.
  // Share the entrance list (including the west ramp appended below).
  // A moved pin or an explicit link/entrance must win over this fit.
  const bento=nodes.cafe2;
  if(bento && !doors.cafe2 && !connected.has("cafe2") && doors.i1?.length){
    const [x,y]=toXY([bento.lng,bento.lat]);
    if(Math.hypot(x-96.845,y+402.748)<.02)doors.cafe2=doors.i1;
  }
  for (const s of graphPlaces) if (!doors[s.id]) join(s.id);
  return { nodes, ways, doors };
}

export function pointAt(xy) {
  const [lng, lat] = toLngLat(xy);
  return { lat, lng };
}

// Generated by scripts/ookayama/compile-paths.mjs. An anchor is conditional
// on the source coordinate. A new editor measurement wins over an old snap.
export function footpaths(data = review) {
  const { nodes, ways, doors } = sourceFootpaths();
  const adj = Object.create(null);
  for (const [id, [spot, x, y]] of Object.entries(data.approaches || {})) {
    if (!nodes[spot] || nodes[id]) continue;
    nodes[id] = pointAt([x, y]);
    (doors[spot] ??= []).push(id);
  }
  const stale = new Set();
  for (const [id, [x, y, u, v]] of Object.entries(data.anchors)) {
    if (!nodes[id]) continue;
    const [sx, sy] = toXY([nodes[id].lng, nodes[id].lat]);
    if (Math.hypot(sx - u, sy - v) > .02) stale.add(id);
    else nodes[id] = pointAt([x, y]);
  }
  for (const [id, z] of Object.entries(data.levels || {})) {
    if (nodes[id] && !stale.has(id)) nodes[id].routeZ = z;
  }
  for (const key of data.skip) ways.delete(key);
  for (const key of data.links) ways.set(key, false);
  const steps = new Set(data.steps);
  let intermediate = 0;
  function connect(a, b, stairs) {
    const dist = haversine(nodes[a], nodes[b]);
    const weight = dist * (stairs ? 1.5 : 1);
    (adj[a] ??= []).push({ to: b, dist, weight, stairs });
    (adj[b] ??= []).push({ to: a, dist, weight, stairs });
  }
  for (const [key, stair] of ways) {
    let [a, b] = key.split("/");
    if (!nodes[a] || !nodes[b]) continue;
    const stairs = stair || steps.has(key);
    const via = !stale.has(a) && !stale.has(b) && data.via[key];
    if (via) for (const p of via) {
      const id = "bend_" + intermediate++;
      nodes[id] = pointAt(p);
      connect(a, id, stairs);
      a = id;
    }
    connect(a, b, stairs);
  }
  // I9's south survey point ends at a wall. Preserve the measured link,
  // but route to the documented west automatic door via steps or ramp.
  // A moved pin or a missing west approach cancels this correction.
  if (doors.i9?.includes("ent_65") && adj.ent_66?.length && adj.door_i9_w?.length &&
      !stale.has("ent_65") && !stale.has("ent_66")) {
    const [x,y] = data.anchors.ent_65 ?? [];
    if (Math.hypot(x - 133.44, y + 481.13) < .02)
      doors.i9 = doors.i9.filter(id => id !== "ent_65");
  }
  if (firstOffice && doors.jimu?.includes("door_jm2") && adj.door_jm2?.length && adj.ent_9?.length) {
    nodes.jimu2 = pointAt([101.257,51.917]);
    doors.jimu2 = ["door_jm2"];
    doors.jimu = doors.jimu.filter(id=>id!=="door_jm2");
  }
  if (oldWorkshop && doors[workshop.id]?.length) doors[oldWorkshop.id] = doors[workshop.id];
  return { nodes, adj, doors };
}
