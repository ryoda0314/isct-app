// Meter coordinates relative to CAMPUS_CENTER. These are route points, not
// building coordinates. Preserve the original pins and authored positions.
// The station and the Main Building stop outside the gate / central portico.
export const anchors = {
  // North spine. A door inside a pilotis is reached from the lane,
  // not the building centroid. N3A and N3B share the south door.
  n1:[-195.051,201.408], n2:[-259.232,200.73], n3:[-219.987,175.162],
  ne1:[-264.797,233.84], ne2:[-263.377,265.039],
  ne3a:[-274.443,282.963], ne3b:[-274.933,282.976],
  ne4:[-249.905,266.7], ne5:[-210.261,290.321], ne6:[-211.058,248.501],
  ne7:[-280.13,315.02], ne8:[-205.506,265.44],
  circle5:[-89.77,274.182], circle6:[-272.319,328.017],
  hoken:[17.102,264.215], "80th":[-13.019,243.507],
  // Stop in front of the seat on the sloping road, clear of the cushion.
  bench_4: [-327.114,251.301],
  // The pin is on the high part of the east deck, beside the table.
  // Keep it in the aisle, clear of the bottom return of the handrail.
  bench_9: [-27.981,177.545],
  // W5, looking through the pair of automatic vestibule doors
  // at x = 38.278. The old pin fell in the classroom wall.
  ent_17: [-36.658,165.687],
  // Circle 2. The source pin is in the planting bed. Finish under
  // the east porch, straight along the axis of the paired south door.
  ent_18: [2.171,158.862],
  // South 4. Turn to the real foyer in the through passage and stop in
  // the bicycle aisle. IMG_0728 20.18, 29.97, 32.85, 79.21 and 92.65.
  ent_47: [62.27,-155.68],
  park_15: [80.65,-157.82],
  // IMG_1138 5.88–10.35 and IMG_1392 7.53–13.28. The machine
  // faces the upper court and the workshop opens to the lower path.
  ent_48: [77.16,-185.54],
  vend_d_10: [74.97,-180.62],
  // Central gate (free concourse) and the tactile strip. Follow the
  // plaza bend from IMG_0719 before crossing the two marked zebras.
  ent_70: [184.65,291.46],
  wp_mn5yf6ed: [178.98,289.48],
  wp_mn5yf4d9: [174.26,287.83],
  wp_mmao807r: [154.71,269.93],
  wp_mmao83qe: [140.05,264.46],
  // The two shop entrances and the footway inside the signal shafts.
  // S__47104023, 26, 28 and 35. Stop under the awning, before the steps.
  wp_mn5y0d8y:[163.77,263.54], wp_mn5xzpwx:[165.32,250.54],
  wp_mmao87yv:[162.12,246.87], rest_mcd:[167.397,248.664],
  rest_shisen:[162.839,237.62],
  wp_mmaoedyt: [45.25,47.71],
  wp_mmaoebld: [40.4,16],
  ent_8: [40.2,14.1],
  // Centre of the four blue leaves at South Lab 2, outside the threshold.
  ent_49: [89.72,-175.91],
  // S6 western door, centre of the third bay. Stay west of the
  // closed glass. The unadjusted nearest point was under the jamb.
  ent_50: [86.887,-216.649],
  // Taki's doors are on different levels. The outside stairs fan to the SW.
  wp_mmbqsa96: [120.41,196.42],
  wp_mmbqrya5: [120.83,190.51],
  // IMG_0406 154.94–156.71 and IMG_1462 166.52–181.22. Turn on
  // the flat above both lower flights, in line with the recessed B1
  // doorway (Taki grid 18.261). The lower half-landing is at 27.65.
  wp_mmbqruc0: [108.553,184.589],
  // IMG_1375 49–63 s. This junction is on the northern asphalt
  // path. The former shortcut stepped off the high side of the hill.
  wp_mmbqqxwa: [12.466,178.378],
  wp_mmbqrgwp: [88.7,174.2],
  wp_mmaqgf6g: [78.53,160.6],
  ent_0: [83.7,145.36],
  ent_1: [88.64,169.22],
  ent_2: [107.446,175.058],
  ent_3: [121.96,160.66],
  ent_6: [49.82,178.96],
  // West 1, West 9, sports field and the doorstep of West 6.
  wp_mmaopsx2: [-28.33,58.98],
  wp_mmaoplvx: [-36.01,59.84],
  wp_mmc1eypn: [-38.89,60.42],
  wp_mmc1lytp: [-30.61,80.35],
  // North landing of the two 13-riser flights east of W9.
  // The former anchor sat below the upper flight on the lower terrace.
  wp_mmc1l33e: [-26.846,98.748],
  wp_mmc15e9k: [-38.1,28],
  wp_mmaop4er: [-63.4,31.1],
  wp_mmc1mof4: [-127.6,126.15],
  w6: [-144.8,124.33],
  // Enter the lecture wing through the covered cross passage at courtyard 5.
  ent_37: [22.77,-57.25],
  ent_32: [104.17,-18.74],
  ent_33: [96.39,-75.76],
  ent_34: [-30.67,.18],
  ent_35: [-38.31,-43.17],
  wp_mmaoqtgy: [-34.34,-9.73],
  wp_mmaoqqnf: [-39.75,-42.98],
  wp_mn5vzfe3: [-38.42,-36.12],
  wp_mn5vzk2s: [-37.82,-32.1],
  vend_d_6: [-38.16,-34.8],
  vend_f_1: [-37.82,-33.67],
  ent_30: [-35.1,-19.25],
  // Three-storey elevated west walkways and the separate roads below.
  ent_23: [-53.86,7.77],
  ent_24: [-58.253,-25.716],
  // W2 and W3 share the 3F entrance. The ground-level pin on the
  // service lane faces a closed wall (west_bldg2_bldg3-3.jpg).
  ent_25: [-58.253,-25.716],
  ent_26: [-109.52,-36.31],
  ent_27: [-106.849,-39.819],
  ent_29: [-57.791,-48.04],
  wp_mmaol5m2: [-57.328,-44.662],
  wp_mmaols2u: [-41.5,-75.6],
  wp_mmaokiy9: [-116.54,-18.5],
  wp_mmaokkqu: [-117.79,-26.13],
  wp_mmaok6pe: [-56.7,-40.7],
  wp_mmaok37d: [-50.86,-2.06],
  wp_mmaoq8bn: [-47.50,19.85],
  wp_mmaolgfg: [-132.14,28.85],
  // The two administration pairs have adjacent but distinct doors.
  // The public entrance of GSIC is at the top of the north ramp.
  ent_9: [73.176,46.869],
  ent_13: [126.744,63.521],
  ent_11: [134.693,119.851],
  ent_12: [133.829,109.265],
  ent_10: [106.804,114.72],
  ent_5: [129.994,219.341],
  // Circle 1. Keep the two original pin IDs. The west route follows
  // the ramp before turning to face the glazed leaf, not the service wall.
  ent_45: [82.335,-136.972],
  ent_46: [49.777,-130.746],
  // West canopy centreline, between the two steel posts (IMG_1139, 77.5 s).
  ent_57: [112.014,-336.816],
  ent_58: [91.179,-349.978],
  ent_61: [58.68,-423.69],
  ent_59: [89.24,-390.65],
  ent_60: [134.74,-394.08],
  // In the I5 recess, one metre before the moving leaves.
  ent_64: [113.34,-467.15],
  ent_66: [127.59,-455.82],
  // Turn off the descending east drive in the lower forecourt.
  kokusai: [84.14,-518.00],
  // IMG_1391: finish on the porch; the single machine is inside on the left.
  ent_62: [121.98,-432.61],
  vend_d_9: [122.66,-434.36],
  wp_mmc2gfbt: [148.29,-439.69],
  ent_63: [145.41,-442.43],
  // The old P11 endpoint fell on the first outdoor flight. Stop in
  // the actual parking lane to the east of the covered bicycles.
  park_11: [128.30,-333.754],
  // IMG_1139 31.55 s and IMG_0729 127.81–131.11 s. Stop at
  // the west door or in the gap on the room's north side.
  // The gate opens east of the crossing. The lower road outside the
  // west wall descends independently of the ELSI service lane.
  wp_mmap3fcd: [70.151,-294.405],
  // IMG_0729 20.87 s, IMG_1139 0.74 and 2.36 s. Stop in front
  // of the pair of manual doors on the elevated landing.
  ent_51: [65.716,-262.41],
  // South 5, east riser and north landing after the right turn.
  // B15's original pin falls in the middle of the west ramp.
  // Stay on the walking side of both rails. A stride to the right of
  // the old line caught the rail end and the first parked front wheel.
  wp_mmap33a0: [73.566,-244.941],
  park_14: [68.687,-221.236],
  ent_52: [71.815,-244.601],
  ent_53: [19.526,-232.992],
  bench_15: [-12.826,-238.025],
  wp_mmbpjwgp: [52.764,-317.828],
  ent_56: [70.65,-306.86],
  vend_d_7: [113.84,-325.96],
  // SE4 east entrance, clear of the service planter along the north wall.
  // Stop beside the bike stands. The straight line to the old point
  // grazes the coping of the curved retaining wall at the lane corner.
  park_18: [19.68,-143.90],
  se4: [24.165,-159.071],
  // East 1 has two approaches to a common landing. East 2 has two
  // different doors, behind the west steps and above the north turn.
  ent_39:[80.218,-101.057], ent_40:[43.488,-96.268], ent_41:[44.057,-100.673],
  wp_mn5wpuaq:[54.305,-93.26], wp_mmaoyg53:[61.516,-93.724],
  kuramae: [116.41,280.79],
  wp_mmaougnf: [-20.3,113.11],
  // Stop at the opening in the recessed screen, not the pin over the hall.
  s7: [-23.575,-163.217], s8: [0.881,-173.375],
  ent_54: [11.073,-219.638], ent_55: [-10.027,-216.781],
  // SE3 has an outside stair only. SE5 is entered under its upper landing.
  ent_42: [20.632,-98.248], ent_43: [-22.367,-106.073],
  wp_mn5uyfkv: [-465.09,447.59],
  m_house: [-469.871,448.18],
  m5: [-493.3,472],
  ie1: [54.33,-347.7],
  park_4: [4.66,12.9],
  // Private courtyard. Stop outside, at the public approach facing it.
  bench_17: [53.38,-480.35],
  // Stop in the aisle facing the mapped bench. Keep the location
  // pin on the seat. Use the open lane in iih-v1-22 and iih-v1-33.
  bench_16: [104.836,-491.735],
  // Along the white rail outside the east gate and up to the south
  // lip of the cycle shelter (09LD4676, iih-v1-4 and iih-v1-11).
  wp_mmbphsso: [142.533,-481.629],
  // Follow the asphalt band in the intensity returns from strips
  // 55, 56 and 57. Its south edge curves around the verge at I5.
  wp_mmbpi0lx: [75.384,-478.406],
  wp_mmbphxfu: [116.793,-480.461],
  wp_mn5wr1en: [128.699,-482.238],
  wp_mmc2gi5h: [133.19,-482.53],
  park_9: [123.503,-480.617],
  // South approaches to the replacement buildings. Stop outside the
  // school on the university side, clear of the new arena and north shops.
  m1: [-419.953,393.447], m2: [-365.611,385.452],
  wp_mn5uv3be:[-445.304,403.25], wp_mn5uv4i3:[-440.72,397.075],
  wp_mn5uv5sr:[-429.012,393.201], wp_mn5uvez6:[-397.881,387.963],
  wp_mn5uvg99:[-378.891,378.673], wp_mn5uxfg0:[-455.1,455.39],
  m3: [-385.209,360.754], m4: [-347.62,312.063],
  m6: [-397.991,373.587], m_soko: [-382.762,341.873],
  // S1 has a planter between the accessible ramp and the two steps.
  ent_44: [20.053,-139.104],
  bench_11: [-135.19,110.41],
  // IMG_1382 40.967. Approach the stone seats from street level.
  bench_13: [-40.358,6.427],
};
// Select the correct floor for a departure on a bridge or terrace. Most
// junctions need no height at all. These approximate T.P. values select
// an existing surface in the 3D world and are not used as invented floors.
export const approaches = {
  door_s1_n: ["s1",-16.855,-114.589],
  door_s8_w: ["s8",-33.385,-182.664],
  door_s5_s: ["s5",16.637,-246.008],
  door_s5_w: ["s5",-9.061,-234.077],
  door_jm2:["jimu",110.78,53.891],
  door_n2_e:["n2",-250.93,200.363],
  door_n3_w:["n3",-227.635,177.612],
  door_ne2_b:["ne2",-289.77,274.855],
  door_c1_lift: ["circle1",67.601,-143.659],
  door_s2_n: ["s2",63.567,-179.2433],
  door_i1_w: ["i1",87.50,-390.35],
  door_i2_n: ["i2",91.214,-349.658],
  door_i6_e: ["i6",59.02,-423.45],
  door_i7_e: ["i7",118.775,-312.523],
  door_i8_w: ["i8",121.81,-432.38],
  door_i9_w: ["i9",127.24,-455.78],
  door_ih_s: ["kokusai",73.91,-512.30],
  door_ih_r: ["kokusai",74.43,-512.50],
  door_lib_b1: ["lib",45.786,177.147],
};
// Only surveyed level connections qualify. They still need a continuous
// bidirectional walk with no step onto, along or off the named landing.
export const levelLandings={
  "wp_mn5wqcds/door_i1_w":"i1-entry-steps",
  "ent_2/wp_mmbqruc0":"smv8u1f9u5xbl"
};
export const levels = {
  n1:20.855,n2:20.36,n3:20.91,door_n3_w:21.036,
  ne1:20.873,ne2:20.823,ne4:21.926,ne5:20.847,ne7:20.799,
  circle5:33.757,hoken:36.665,"80th":36.822,
  m1:29.49, m2:27.40, ent_44:32.25, door_s1_n:32.25, se4:32.12,
  s7:32, s8:31.75, door_s8_w:31.66, ent_43:32.10, ent_54:31.57, ent_55:31.65,
  ent_39:33.766, ent_40:33.967, ent_41:33.967,
  s2_crest:35.60,s2_landing:35.60,door_s2_n:35.60,
  ent_51:31.176,
  ent_52:31.865,ent_53:31.899,door_s5_s:31.904,door_s5_w:31.878,
  ent_58:31.05,door_i2_n:31.05,ent_61:28.1,door_i6_e:28.1,
  ent_64:27.86,ent_66:28.255,door_i9_w:28.255,
  ent_62:28,door_i8_w:28,ent_63:28,vend_d_9:28,
  door_ih_s:25.454,door_ih_r:25.454,
  ent_60:31.425,
  bench_9:35,ent_17:28.55,
  w6:23.25,bench_11:23.64,ent_59:30.93,door_i1_w:30.93,door_lib_b1:29.4,
  wp_mmaoqtgy:30.55,wp_mmaoqqnf:30.04,wp_mn5vzfe3:30.55,wp_mn5vzk2s:30.55,
  vend_d_6:30.55,vend_f_1:30.55,ent_30:30.55,ent_35:30.55,
  ent_23:31.22,ent_24:30.02,ent_25:30.02,ent_26:30.16,ent_27:30.16,ent_28:30.45,ent_29:30.05,
  wp_mmaol5m2:30.05,wp_mmaokuks:30.16,wp_mmaokx03:30.17,bench_13:29.64,
  wp_mmbqruc0:29.4,ent_2:29.4,
  wp_mn5uvxks:25.78, wp_mn5uvyoe:25.61,
};
export const skip = [
  // Subdivided at the north and west entrances and the two lab ramps.
  "wp_mmap1vhy/wp_mmap0q8q","wp_mmap1vhy/wp_mmap2dyc","wp_mn5w2t8l/wp_mn5w2yqj",
  // A 26 cm kerb on the straight SE1 link. Use the east ramp.
  "wp_mn5w2t8l/ent_55",
  "wp_mmaoveog/ent_10",
  "wp_mmbpazru/n3","wp_mmbpf5w1/ne2","wp_mmbpf4r7/ne3a",
  "wp_mmbpehb1/ne3b","wp_mmbpbhmz/ne6","wp_mmbpec45/ne7",
  "wp_mn5uvpnk/m6", "wp_mn5uue32/m4",
  "wp_mn5uxfg0/wp_mn5uxjdo",
  "wp_mmaoyd9y/ent_39",
  // Split the east lane where the two steps and the ramp begin.
  "wp_mmap0l2a/wp_mmap02oe",
  "wp_mmaozqc8/ent_48","wp_mmaozqc8/vend_d_10",
  "wp_mmaozot8/ent_47","wp_mn5w23ir/park_15","wp_mmaozc29/wp_mn5w1vrl",
  // The original chord crossed the continuous south wall of the
  // motorcycle court. Enter the west gap from its actual junction.
  "wp_mn5w3c3z/park_12",
  "wp_mmbphocw/vend_d_9",
  "wp_mmbphxfu/wp_mmbpi0lx", // split at ih_turn
  // Follow the south-gate crossing instead of running the line over
  // the retaining wall of the vehicle underpass. Other links replaced
  // below start on the side facing their entrance.
  "wp_mmbpk6pn/wp_mmap3fcd","wp_mmaohijq/kuramae","wp_mmbpjrd5/ie1",
  "wp_mn5xss0z/park_4",
  // Fixed service routes which used a building centroid, two stacked levels
  // or an old second entrance. Keep the independent ways on the lower road.
  "wp_mmaolkdb/wp_mmaolgfg","wp_mmaokkqu/wp_mmaokoea",
  "wp_mn5vzfe3/ent_31","wp_mmaoqqnf/wp_mn5vzfe3",
  "wp_mmaok37d/wp_mmaojvcv","wp_mmaoq8bn/wp_mmaoq9v2",
  "wp_mmaoiju8/bench_9", // the closest ground road ends under the seats
  "wp_mmaoj08v/ent_17","ent_17/wp_mmaoixat","ent_17/wp_mmaoiu25",
  "ent_17/wp_mmaoiqqr","ent_17/wp_mmaoinni",
  "wp_mmbqrya5/wp_mmbqsa96",
  // An earlier nearest-point connection crossed both the rail line and
  // the back of W6. Main lecture hall is reached from the courtyard.
  "wp_mn5z5cyy/w6", "wp_mmaoebld/ent_38",
  // No cut through Taki Plaza or across the library's stairwell.
  "wp_mmaqgf6g/wp_mmaod6ki", "wp_mmaqgf6g/wp_mmbq79yl",
  "wp_mmaobv4d/wp_mmaqgf6g", "wp_mmbq71t9/wp_mmaqgf6g",
  "ent_6/wp_mmaogt4q", "ent_6/wp_mmbroxu0", "ent_6/wp_mmbq71t9", "ent_6/wp_mmaobv4d",
  // The west stair has a short switchback. Model the landing *in* the
  // continuous leg; an origin on the lower road has a different elevation.
  "wp_mmaopsx2/wp_mmaoq0mz","wp_mmaoq1qk/wp_mmaoplvx","wp_mmaoplvx/wp_mmaopo6g",
  "wp_mmaoq0mz/wp_mmaoq1qk","wp_mmaopqdl/wp_mmaopo6g","wp_mmaopqdl/wp_mmaopsx2"
];
export const links = [
  "wp_mmap1rg5/door_s1_n","wp_mmap1nih/door_s1_n","s8_aisle/door_s8_w",
  "wp_mmap2nmv/door_s5_w","bench_15/door_s5_w",
  "s5_foot/door_s5_s","s5_turn/door_s5_s",
  "wp_mmaox2t8/door_jm2","wp_mmaodfqh/ent_10","wp_mmaovsv2/ent_10",
  "wp_mn5z5hmz/n1","wp_mn5z5od5/door_n2_e",
  "wp_mn5z5l9a/n3","wp_mn5z2xfm/door_n3_w",
  "wp_mmbpf8jm/ne2","wp_mmbpf5w1/door_ne2_b",
  "wp_mmbpf8jm/ne3a","wp_mmbpf5w1/ne3b",
  "wp_mmbpc3c7/ne6","wp_mmbpe682/ne7","wp_mmbpc3c7/ne8",
  "wp_mmbpe682/circle6","wp_mmaohoam/80th",
  "wp_mn5uvjsy/m6", "wp_mn5uub9s/m4", "wp_mn5uvez6/m1",
  "wp_mn5uvrq6/m2","wp_mn5uvjsy/wp_mn5uvg99",
  "wp_mmaoyg53/ent_39",
  "wp_mmap0rpn/ent_44", "wp_mmap0rpn/se4",
  "wp_mn5w1vrl/door_c1_lift","s4_row_n/door_c1_lift",
  "s4_foyer/ent_47","s4_row/park_15","s4_row_n/park_15",
  "s2_aisle/ent_48","s2_north/vend_d_10","s2_landing/door_s2_n",
  "wp_mmbqrb3x/bench_9",
  "wp_mn5w3e5k/park_11",
  "wp_mmbpka6v/park_12",
  "wp_mmap3fcd/ent_56","wp_mmc2fzhm/door_i7_e",
  "wp_mmbpj7vv/door_i9_w",
  "wp_mmc2g1ba/door_i2_n","wp_mmc2gngy/door_i6_e",
  "wp_mmbphocw/door_i8_w","ent_62/vend_d_9","door_i8_w/vend_d_9",
  "kokusai/door_ih_s","kokusai/door_ih_r",
  "wp_mmbpgp9l/ent_60",
  "wp_mn5yf4d9/wp_mmao807r","wp_mmao807r/wp_mmao8636",
  "wp_mmc1mm1c/w6",
  "wp_mn5wqcds/door_i1_w","wp_mmaqgi3p/door_lib_b1",
  "wp_mmaohfnr/kuramae","wp_mmbpjqd5/ie1","wp_mmbqt7yx/park_4",
  "wp_mmaom0vq/ent_23",
  "wp_mmaolew1/wp_mmaolgfg",
  "wp_mmaopsx2/wp_mmaoplvx"
];
export const via = {
  "ent_18/wp_mmaogpxy":[[1.865,156.706]],
  // South 5, SSC doors 1–4. Follow both hairpins of the parking-side
  // ramp and the separate straight slope that ends at the west pair.
  "wp_mmap0o6k/ent_53": [[21.323,-227.986], [21.015,-230.322], [20.769,-232.996]],
  "ent_53/wp_mmap0l2a": [[20.769,-232.996], [21.015,-230.322], [21.323,-227.986], [24.14,-225.749]],
  "wp_mn5wge8h/bench_15": [[-13.925,-237.755]],
  "wp_mmap2nmv/door_s5_w": [[-13.733,-242.708], [-10.339,-242.83], [-10.239,-242.053], [-9.283,-234.96]],
  "s5_foot/door_s5_s": [[21.127,-252.115], [21.634,-247.903], [21.622,-247.107], [20.4,-246.93], [20.13,-248.975], [19.75,-251.75], [18.314,-251.539], [18.501,-249.837], [18.949,-246.532], [16.799,-246.227]],
  "s5_turn/door_s5_s": [[15.524,-250.9], [16.305,-248.591]],
  "bench_15/door_s5_w": [[-13.39,-240.435], [-13.461,-242.58], [-10.339,-242.83], [-10.239,-242.053], [-9.283,-234.96]],
  "wp_mmap2nmv/s5_turn": [[-6.588,-248.527], [7.39,-252.088]],
  "wp_mmap2rwm/s5_foot": [[26.902,-256.704]],
  "wp_mmaoesb9/ent_9":[[67.533,47.752]],
  "wp_mmaox2t8/ent_13":[[120.172,59.167],[122.945,63.741]],
  "wp_mmaovkux/ent_11":[[128.443,124.082],[129.975,121.985],[132.244,120.011]],
  "wp_mmaovsv2/ent_11":[[129.975,121.985],[132.244,120.011]],
  "wp_mmaodfqh/ent_12":[[126.387,112.059],[132.346,111.252]],
  "wp_mmaodfqh/ent_10":[[120.467,110.455],[119.382,113.125],[118.588,113.01],[109.358,114.313]],
  "wp_mmaovsv2/ent_10":[[120.073,114.527],[118.588,113.01],[109.358,114.313]],
  "wp_mmaoay6b/ent_5":[[131.977,219.137]],
  // West side of N1's portico has a ramp. The eastern approach uses steps.
  "wp_mn5z2xfm/n1":[[-221.24,196.3],[-206.982,200.811],[-195.075,200.501]],
  "wp_mn5z5hmz/n1":[[-195.169,196.89]],
  "wp_mmbpazru/n2":[[-260.996,200.73]],
  "wp_mn5z5od5/door_n2_e":[[-250.462,191.086],[-250.065,200.346]],
  "wp_mn5z2xfm/door_n3_w":[[-226.423,185.863],[-226.586,177.621]],
  "wp_mmbpb6wi/ne1":[[-260.619,224.02],[-260.51,233.724]],
  "wp_mmbpf8jm/ne2":[[-258.732,264.939]],
  "wp_mmbpf5w1/door_ne2_b":[[-289.732,277.157]],
  "wp_mmbpf8jm/ne3a":[[-267.146,277.274],[-274.562,278.618]],
  "wp_mmbpf5w1/ne3b":[[-274.562,278.618]],
  "wp_mmbpf8jm/ne4":[[-258.714,262.567],[-249.938,262.883]],
  "wp_mmbpc8kq/ne5":[[-208.872,290.311]],
  "wp_mmbpc3c7/ne6":[[-199.929,241.961],[-210.624,248.492]],
  "wp_mmbpe682/ne7":[[-277.368,326.98],[-277.368,315.052]],
  "wp_mmbpc8kq/ne8":[[-205.767,279.372],[-204.038,265.695]],
  "wp_mmbpc3c7/ne8":[[-199.929,241.961],[-204.038,265.695]],
  "wp_mmaohx4j/circle5":[[-94.078,272.627]],
  "wp_mn5uw93f/circle6":[[-266.8,343.829],[-266.012,327.025],[-272.347,327.058]],
  "wp_mmbpe682/circle6":[[-266.012,327.025],[-272.347,327.058]],
  "wp_mmaogyfz/hoken":[[19.739,256.66]],
  "wp_mmaogyfz/80th":[[-2.633,246.919]],
  "wp_mmaohoam/80th":[[-14.52,239.09],[-11.997,240.397]],
  // From the north the landing is accessible between the rail ends.
  // The southern approach to the two doors has one step.
  "wp_mmap2zf9/ent_51": [[68.56,-256.981],[67.156,-256.746],[66.559,-257.192],[65.926,-261.402]],
  "wp_mmap34z9/wp_mmap31fk": [[67.019,-272.585],[67.788,-265.837]],
  // 南2・南5の駐輪列。端の前輪と歩道の手すりに余裕をとり通路から曲がる。
  "park_14/wp_mn5w288s": [[71.875,-221.756]],
  "wp_mmap0l2a/park_13": [[47.687,-228.585],[49.48,-229.386]],
  "wp_mmap2ygg/wp_mmap33a0": [[72.642,-252.667],[72.191,-250.14],[72.523,-246.913]],
  "wp_mmap2zf9/wp_mmap2ygg": [[70.274,-256.564],[71.313,-255.147]],
  // Preserve the wider turns from the reviewed walk. A shortest-path
  // repair found with a 155 mm tick can snag at 48 or 90 mm ticks,
  // in particular near the two bends heading south from the main court.
  "ent_3/wp_mmaod6ki": [[122.26,167.65]],
  // Cross the diagonal paths, passing between the timber rings
  // around the cherries. IMG_0727 48.205, 68.865, 80.670 and 81.655.
  // Use the three east steps, the west ramp and the two lawn steps.
  "wp_mmaodm7t/wp_mmaoeir3": [[66.114,108.07],[64.409,108.276],[62.476,106.061],[58.764,105.476],[57.4,104.457]],
  "wp_mmaoeir3/wp_mmaosyd8": [[47.197,94.388],[45.972,93.792],[41.905,91.534],[40.529,90.598],[33.894,86.117]],
  "wp_mmaoeh8i/wp_mmaosyd8": [[43.49,76.519],[40.222,77.428],[39.184,78.208],[39.508,80.714],[38.211,80.913],[37.789,81.282]],
  "wp_mmaoebld/wp_mmbqt5pv": [[55.54,12.91]],
  "wp_mmaoedyt/wp_mmaortof": [[25.61,49.59]],
  "wp_mmaoezvj/wp_mmaoeftg": [[59.97,76.37]],
  "wp_mmaogada/wp_mmaog6hp": [[-26.69,35.26],[-29.69,26.85],[-32.88,25.36]],
  "wp_mmc3e8yc/wp_mmaod6ki": [[125.99,185.49]],
  "wp_mmaozecc/ent_45":[[83.844,-137.176]],
  "wp_mmap054y/ent_46":[[48.679,-138.865]],
  // Pass on the street side of the second cycle-shelter post.
  "wp_mmaoz7ni/ent_46":[[47.453,-141.093],[48.679,-138.865]],
  // Take the lane north of the stair. The corner pier closes the
  // diagonal path between the east pavement and the lift buttons.
  // From the south, stay west of the stair and the solid utility
  // wall at the east end of the arcade (c1-piloti-back).
  "wp_mn5w1vrl/door_c1_lift":[[69.31,-146.35],[69.57,-144.447]],
  "s4_row_n/door_c1_lift":[[81.098,-144.219],[76.765,-143.634],[68.339,-142.617]],
  // IMG_1078 229.80–235.67. Follow the rising eastern paving
  // around the stepped square and turn towards the door.
  "ent_17/wp_mmaoiju8": [[-34.734,159.589],
    [-28.92,161.39],[-27.95,159.54],[-27.29,157.45]],
  // From the 33.40 m path at Circle 2 follow the actual switchback.
  // Approach the outdoor chairs on their own level (IMG_1488 48.767).
  "wp_mmbqrb3x/bench_9": [[-4.667,176.135],[-9.687,175.969],[-10.841,175.93],[-12.395,175.44],
    [-17.715,192.311],[-19.632,191.707],[-15.687,179.194],[-15.305,177.985],[-17.413,177.32],[-26.961,174.31]],
  "wp_mn5w3e5k/park_11": [[108.663,-329.269],[109.303,-332.23],[123.437,-333.941]],
  "wp_mn5w3fxw/park_11": [[148.855,-335.864],[142.685,-335.117]],
  "wp_mmbpka6v/park_12": [[114.054,-306.309],[114.477,-302.331],[115.335,-302.198]],
  "wp_mmc2fzhm/door_i7_e": [[119.11,-309.75]],
  "vend_d_7/wp_mn5w3e5k": [[108.52,-325.33]],
  "wp_mmc2g1ba/ent_58": [[97.505,-352.225],[95.053,-351.929],[94.369,-351.793],[92.75,-351.649],[91.01,-351.398]],
  "wp_mmc2g1ba/door_i2_n": [[101.062,-344.366],[95.612,-343.707],[96.1,-339.673],[94.492,-339.478],[93.327,-349.109],[91.315,-348.866]],
  "wp_mmc2gngy/door_i6_e": [[68.20,-419.27],[67.56,-424.40]],
  "ent_62/wp_mmbphocw": [[122.63,-426.95]],
  "wp_mmbphocw/door_i8_w": [[117.11,-426.34],[116.48,-431.84]],
  "ent_62/vend_d_9": [[121.81,-434.28]],
  "door_i8_w/vend_d_9": [[121.81,-434.28]],
  "wp_mmc2gfbt/ent_63": [[147.94,-442.71]],
  "wp_mmbpj7vv/door_i9_w": [[119.03,-453.34],[119.42,-450.76],[126.968,-451.694],[126.483,-455.694]],
  "ih_turn/ih_drive": [[89.023,-483.33]],
  "ih_drive/bench_16": [[89.505,-488.708],[92.37,-489.375],[100.878,-490.957]],
  "ih_drive/kokusai": [[85.71,-513.37]],
  "wp_mmbphxfu/ih_turn": [[113.16,-481.049],[110.606,-481.709],[108.059,-481.407],[101.789,-480.166],[93.81,-479.747]],
  "wp_mn5wr1en/wp_mmbphxfu": [[124.58,-481.662],[121.305,-480.896]],
  "wp_mn5wr1en/park_9": [[126.126,-481.693]],
  "wp_mmc2gi5h/wp_mmbphsso": [[135.439,-482.461],[140.096,-481.701]],
  "kokusai/door_ih_s": [[73.42,-516.49]],
  "kokusai/door_ih_r": [[83.44,-516.18],[77.36,-515.47],[77.51,-514.18],[82.35,-514.75],[82.50,-513.45]],
  "wp_mmbpgp9l/ent_60": [[128.70,-393.39]],
  "wp_mmc2gbo0/ent_60": [[129.12,-390.55],[128.70,-393.39]],
  "wp_mn5yf4d9/wp_mmao807r": [[170.39,286.47]],
  "wp_mmao83qe/wp_mmao807r": [[144.31,263.96],[145.81,264.43],[153.15,267.2],[153.66,268.82]],
  "wp_mmao807r/wp_mmao8636": [[153.66,268.82],[153.15,267.2],[145.81,264.43],[144.31,263.96],[142.73,260.58],[142.67,257.98],[141.67,256.98],[143.25,250.16],[144.59,249.7]],
  "wp_mmao83qe/wp_mmao8636": [[140.61,258.48],[141.67,256.98],[143.25,250.16],[144.59,249.7]],
  // Use the dropped kerbs on the east and south crossings. The route
  // along the plaza runs behind both the poster cases and the rail.
  "wp_mn5y0d8y/wp_mn5xzpwx":[[163.71,262.55],[165.13,251.42]],
  "wp_mn5y0fqr/wp_mn5y0d8y":[[181.61,266.61],[175.92,265.92],[167.07,264.21]],
  "wp_mn5xzpwx/wp_mmao87yv":[[162.71,249.26]],
  // Behind the east double lantern, clear of the shop entrances.
  "wp_mn5xzpwx/wp_mn5y0345":[[170.64,250.68]],
  "wp_mmao8636/wp_mmao87yv":[[150.91,242.63],[160.28,245.32]],
  // Round the front wheel in S__47104033, then follow the tiled step.
  "wp_mmao87yv/rest_mcd":[[162.26,247.96],[163.04,248.35],[164.90,248.67]],
  "wp_mn5xzbgb/wp_mmao87yv":[[162.64,240.27]],
  "wp_mmaopgzv/wp_mmaopim7": [[-40.59,64.81],[-40.75,72.5],[-42.07,86.02]],
  "wp_mmc2g6te/ent_59": [[89.56,-387.7],[89.28,-390.13]],
  // Up both runs, turn around the west pier and approach the side leaf.
  "wp_mn5wqcds/door_i1_w": [[82.87,-385.4],[82.53,-388.57],[81.31,-388.51],[73.17,-387.57],[72.1,-388.2],[72.96,-389.4],
    [84.09,-390.60],[84.68,-389.88],[85.01,-389.38],[87.58,-389.68]],
  // The revised library stair has 17 + 14 risers. Descend the east
  // lane past the final post before turning towards the B1 doors.
  "wp_mmaqgi3p/door_lib_b1": [[51.76,161.6],[49.871,160.874],[45.304,175.355],[46.003,176.461]],
  "wp_mmaohfnr/kuramae": [[127.37,284.87]],
  "wp_mmaouc54/wp_mmaougnf": [[-10.82,111.8],[-11.82,111.95],[-18.69,112.88],[-19.43,112.98]],
  "bench_10/wp_mmaougnf": [[-10.82,111.8],[-11.82,111.95],[-18.69,112.88],[-19.43,112.98]],
  "s8_aisle/wp_mmap2dyc": [[-42.896,-189.715]],
  "wp_mmaoynt5/ent_42": [[21.3,-93.305]],
  "wp_mmap1rg5/door_s1_n": [[-16.34,-110.777]],
  "wp_mmap1nih/door_s1_n": [[-4.845,-112.929],[-5.782,-115.706],[-16.805,-114.215]],
  "lab_ramps/ent_55": [[-5.511,-220.702],[-5.076,-217.486],[-10.032,-216.816]],
  "wp_mn5w2yqj/ent_54": [[10.519,-223.737]],
  "lab_ramps/ent_54": [[-0.112,-220.377],[0.125,-218.622],[11.012,-220.094]],
  "wp_mmaokhhj/wp_mmaokiy9": [[-115.34,-13.36]],
  "wp_mn5uxtin/m5": [[-488,455.8],[-493.31,453.88],[-495.45,462.17],[-499.93,473.65],[-495.72,475.07]],
  "wp_mn5uyfkv/m_house": [[-468.955,448.498]],
  "wp_mn5uv24p/wp_mn5uyebn":[[-456.567,411.83],[-457.02,423.24]],
  "wp_mn5uv5sr/wp_mn5uvez6":[[-419.147,387.631]],
  "wp_mn5uvez6/m1":[[-404.086,390.173]],
  "wp_mn5uvez6/wp_mn5uvjsy":[[-389.618,381.06]],
  "wp_mn5uvez6/wp_mn5uvg99":[[-389.618,381.06],[-385.988,377.029]],
  "wp_mn5uvjsy/wp_mn5uvg99":[[-385.988,377.029]],
  "wp_mn5uvg99/m2":[[-366.749,380.47]],
  "wp_mmaoyg53/ent_39":[[59.18,-96.301],[59.555,-98.257],[60.657,-98.406],[79.211,-100.916]],
  "ent_39/wp_mmaoy3cg":[[84.364,-101.622],[86.111,-101.858],[86.944,-101.971],[88.635,-100.7]],
  "wp_mmaoyjsy/ent_40":[[40.676,-92.768],[41.685,-94.152],[55.375,-96.136],
    [56.626,-96.317],[56.377,-98.039],[54.912,-97.827],[44.477,-96.314]],
  "wp_mmaoyjsy/ent_41":[[36.96,-99.625],[39.452,-99.993],[42.975,-100.513]],
  "wp_mn5uvrq6/m2":[[-353.887,381.118],[-366.749,380.47]],
  "wp_mn5uvn9t/m3": [[-387.875,371.646],[-387.182,360.572]],
  "wp_mn5uub9s/m4": [[-339.83,312.773],[-342.09,313.71],[-345.713,313.586]],
  "wp_mn5uvjsy/m6": [[-393.449,374.954],[-397.948,374.659]],
  "wp_mn5uvpnk/m_soko": [[-384.556,341.688]],
  // Use the 1.4 m ramp beside the planter or the separate stair approach.
  // Stay outside the projecting end of the entrance screen until the
  // centre of the opening. A diagonal clips the pier at s=36.23 m.
  "wp_mmap0z79/ent_44": [[9.035,-140.181],[8.715,-137.986],[16.53,-139.016],[20.001,-139.488]],
  "wp_mmap0rpn/ent_44": [[19.605,-142.15]],
  "wp_mmap0rpn/se4": [[28.631,-152.226],[27.498,-157.013],[27.563,-158.365],[24.721,-157.987]],
  "wp_mmap0z79/se4": [[23.96,-143.69],[29.084,-145.741],[28.631,-152.226],[27.498,-157.013],[26.679,-159.62]],
  // IMG_1139 23.24–28.46. Pass the west end of the two staggered
  // rows of bollards. The three interpretation boards face the path.
  "wp_mmap3cw1/wp_mmap3fcd": [[68.054,-288.714],[70.707,-289.271],[70.697,-290.007],[70.085,-292.543]],
  "wp_mmap3fcd/wp_mmap3gcf": [[70.415,-296.32],[72.205,-299.024]],
  "wp_mmap3fcd/ent_56": [[70.415,-296.32],[71.188,-299.197]],
  "wp_mmap3gcf/wp_mmbpjsy8": [[68.233,-303.128],[66.483,-301.566],[64.439,-301.31]],
  // Keep to the road side of the small street tree in front of the sign.
  "wp_mmbpk38a/wp_mmbpjwgp": [[64.41,-287.808],[63.705,-287.725],[62.393,-288.052],[61.4,-289.893],[59.168,-296.035],[56.385,-306.771],[54.355,-314.438]],
  // Through the narrow strip of asphalt west of the plant room.
  // Stay on the surveyed upper lane, clear of both the wall and the drop.
  "wp_mmbpjsy8/wp_mmbpjrd5": [[60.92,-306.61],[59.52,-318.92]],
  // 7号館の西端から北棟の出隅を回る。2号館西の樹木の間を通り実験棟へ。
  "wp_mmbpjrd5/wp_mmbpjqd5": [[57.948,-320.839],[56.586,-320.758],[56.237,-321.156]],
  "wp_mmbpjqd5/wp_mmbpjp06": [[53.763,-334.285],[53.433,-337.132],[53.033,-343.851],[51.825,-354.202],[51.303,-361.097],[50.939,-363.398]],
  "wp_mmbpjqd5/ie1": [[53.763,-334.285],[53.433,-337.132],[53.033,-343.851]],
  "wp_mmbqt7yx/park_4": [[14.52,17.74],[4.54,17.93]],
  "wp_mmbpi38q/bench_17": [[52,-479.11]],
  // 店前は既存の通路を保ち、庇の下で自動扉の開口（店内座標 v=3.45）に合わせる。
  "wp_mmao83qe/tokyu_store": [[139.45,262.48],[120.5,256.4],[118.529,256.862],[116.544,256.63]],
  "wp_mmao83qe/wp_mmao8saj": [[139.45,262.48],[120.5,256.4]],
  "wp_mmbqruc0/wp_mmbqrya5": [[118.75,190.06]],
  // Walk around the southeast edge of the planted island, between the
  // tree and Taki Plaza. The route behind the plate crosses the shrubs.
  "wp_mmbqrya5/wp_mmaoay6b": [[122.32,189.88],[124.93,190.07],[127.96,192.28],[128.85,195.11]],
  "wp_mmbqrya5/wp_mmaobkqt": [[122.32,189.88],[124.93,190.07],[127.96,192.28],[128.85,195.11]],
  "wp_mmbqqwes/wp_mmbqqxwa": [[10.142,160.671],[11.92,173.675]],
  "wp_mmbqqxwa/wp_mmbqqz6c": [[21.498,181.009],[28,180.2]],
  "wp_mmbqqxwa/wp_mmbqrb3x": [[8.41,177.127],[6.5,176.626]],
  "wp_mmbqrgwp/wp_mmbqruc0": [[91.4,175.9]],
  "ent_6/wp_mmaobpz5": [[48.02,175.57],[50.28,168.43]],
  "ent_6/wp_mmaqgi3p": [[48.02,175.57],[50.28,168.43]],
  "wp_mmaopsx2/wp_mmaoplvx": [[-29.4,59],[-30.45,59],[-30.94,54.94],[-32.5,55.19],[-32.08,58.82],[-34.4,59.66]],
  // IMG_1382.MOV 187.105, 189.073, 227.480, 259.500 and 261.833.
  // Enter on the checker stair axis at deckPoint(54.26, -78.48).
  "wp_mmc1lytp/wp_mmc1l33e": [[-28.777,84.832]],
  "wp_mmaoj5ep/wp_mmc1mof4": [[-130.77,134.9],[-127.8,125.8]],
  "wp_mmaol2hk/ent_37": [[-41,-49],[-33,-49.75],[-26,-50.65],[14.65,-56.11]],
  "wp_mmaoqtgy/wp_mmaoqxib": [[-37.79,-9.27]],
  "wp_mn5vzk2s/wp_mmaoqtgy": [[-38.36,-29.86],[-36.39,-26.21],[-35.35,-19.3]],
  "wp_mmaoqnh3/wp_mmaoqqnf": [[-41.83,-42.64]],
  "wp_mmaom0vq/ent_25": [[-46.45,-27.34]],
  "wp_mmaom0vq/ent_24": [[-46.45,-27.34]],
  "wp_mmaombxf/ent_23": [[-41.62,6.01],[-43.01,6.19],[-47.28,6.73],[-48.22,6.86]],
  "wp_mmaom0vq/ent_23": [[-44.01,-24.34],[-45.19,-22.52],[-44.96,-20.65],[-42.55,-2.1],[-42.49,-1.32],[-43.33,-1.21],[-52.48,.03],[-54.05,.24],[-53.92,1.44],[-51.7,3.44],[-51.51,7.2]],
  // Stay outside the north end post until the path reaches the W7 bridge.
  "wp_mmaols2u/wp_mn5wh3tk": [[-40.724,-73.028]],
  "wp_mmaols2u/ent_28": [[-42.64,-75.82],[-52.55,-74.5]],
  "wp_mmaol2hk/wp_mmaol5m2": [[-53.22,-45.12],[-56.5,-44.68]],
  "wp_mmaol5m2/wp_mmaokuks": [[-103.55,-38.23]],
  "wp_mmaolew1/wp_mmaolgfg": [[-136,11],[-133,22]],
  // W1. Both centre rails are solid on the three flights. Follow the
  // middle of the south half and cross back on the level landings.
  "wp_mmc15e9k/wp_mmaop4er": [[-41.204,26.907],[-42.625,27.106],[-47.82,27.816],[-48.816,27.96],[-54.011,28.67],[-55.007,28.803],[-60.754,29.591],[-61.744,29.724]],
  "wp_mmc1mm1c/w6": [[-129.98,111.18],[-131.15,113.52],[-140.29,115.78],[-141,124.79],[-142.22,124.67]],
};
export const steps = ["wp_mmap0rpn/ent_44","wp_mmap0z79/se4",
  "wp_mmap1rg5/door_s1_n","wp_mn5w2yqj/ent_54",
  "ent_39/wp_mmaoy3cg","wp_mmaoyjsy/ent_41",
  "wp_mmaopsx2/wp_mmaoplvx","wp_mmc1lytp/wp_mmc1l33e",
  "wp_mmap31fk/ent_51",
  "wp_mmap33a0/ent_52","wp_mmap0o6k/ent_53","ent_53/wp_mmap0l2a","s5_turn/door_s5_s",
  "wp_mmbpj7vv/ent_66",
  "wp_mmc2g1ba/ent_58","wp_mmc2gngy/ent_61",
  "ent_62/wp_mmbphocw","wp_mmc2gfbt/ent_63",
  "kokusai/door_ih_s",
  "wp_mmbpgp9l/ent_60","wp_mmc2gbo0/ent_60",
  "wp_mmaouc54/wp_mmaougnf","bench_10/wp_mmaougnf","wp_mmbqsa96/wp_mmbqq72v",
  "wp_mmaoqtgy/wp_mmaoqxib","wp_mmaoqnh3/wp_mmaoqqnf",
  "wp_mmaombxf/ent_23"];
