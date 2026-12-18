import earcut from "earcut";
import { marketLetters } from "./campus3dMarketLettering.js";

// The drawing plane is x,z. Its front is -y, as on the market display cases.
// All dimensions below are relative to the square on the transom.
function figures() {
  const pts = [[.077, .462]];
  function arc(ax, az, bx, bz, x, z, count = 6) {
    const [x0, z0] = pts.at(-1);
    for (let i = 1; i <= count; i++) {
      const t = i / count, u = 1 - t;
      pts.push([
        u ** 3 * x0 + 3 * t * u * (u * ax + t * bx) + t ** 3 * x,
        u ** 3 * z0 + 3 * t * u * (u * az + t * bz) + t ** 3 * z
      ]);
    }
  }
  arc(.196, .442, .323, .372, .372, .302);
  arc(.382, .285, .394, .28, .415, .302);
  arc(.472, .397, .503, .432, .603, .445);
  arc(.628, .445, .64, .447, .658, .425);
  arc(.726, .488, .795, .504, .894, .522);
  arc(.929, .528, .927, .549, .897, .557, 4);
  arc(.79, .593, .743, .712, .722, .818);
  arc(.717, .848, .692, .852, .686, .82, 4);
  arc(.667, .731, .643, .623, .59, .607);
  arc(.509, .581, .46, .734, .428, .877);
  arc(.423, .903, .395, .899, .391, .877, 4);
  arc(.374, .668, .248, .534, .081, .509);
  arc(.052, .506, .05, .47, .077, .462, 4);
  pts.pop();
  return pts;
}
const bodies = figures();
const circle = (x, z, r, n) => Array.from({ length: n }, (_, i) => {
  const a = Math.PI * 2 * i / n;
  return [x + r * Math.cos(a), z + r * Math.sin(a)];
});

export function marketEmblem(m, cx, y, cz, width, red, white, thickness = width * .045) {
  const at = ([x, z], depth = 1) => [cx + (x - .5) * width, y - thickness * depth, cz + (.5 - z) * width];
  const face = (shape, level, mat) => {
    const offset = m.v.length / 10;
    for (const p of shape) m.vertex(at(p, level), [0, -1, 0], mat);
    for (const i of earcut(shape.flat())) m.i.push(offset + i);
  };
  m.box(cx, y + thickness * .25, cz - width / 2, width, thickness, width, white);
  m.box(cx, y - thickness * .41, cz - width * .481, width * .962, thickness * .23, width * .962, red);
  const count = m.detail ? 64 : 32;
  const rim = circle(.5, .5, .453, count), inner = circle(.5, .5, .421, count);
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    m.face([at(rim[i]), at(rim[j]), at(inner[j]), at(inner[i])], white, [0, -1, 0]);
  }
  face(bodies, 1.1, white);
  face(circle(.392, .225, .112, count / 2), 1.14, white);
  face(circle(.66, .365, .092, count / 2), 1.14, white);
}

// Return a word with its own white channel edges. Only the small square has
// a backing plate. The metal crossbars can be seen between the large letters.
export function marketWordmark(m, cx, y, cz, width, height, { red, white, rim = false }) {
  const side = Math.min(height, width / 5.7);
  const x0 = cx - width / 2, x1 = x0 + width;
  marketEmblem(m, x0 + side * .5, y, cz, side, red, white, side * .061);
  const word = "Tokyu Store", left = x0 + 1.158 * side;
  const first = m.v.length;
  const baseline = cz - side * .325;
  const depth = side * (rim ? .095 : .018);
  m.text(word, (left + x1) / 2, y, baseline, x1 - left, side * .694, red, depth, "serif");
  if (!rim) return;
  // Front and return have different finishes. Generate the narrow bead along
  // each glyph boundary, including the counters of the 'o' and 'e'.
  for (let j = first; j < m.v.length; j += 10) {
    if (m.v[j + 4] < -.9) continue;
    m.v[j + 6] = .57;
    m.v[j + 7] = .53;
    m.v[j + 8] = .52;
    m.v[j + 9] = 0;
  }
  const glyphs = [...word].map(c => marketLetters.serif[c]);
  const sy = side * .694 / 204;
  const sx = Math.min(sy * 1.18, (x1 - left) / glyphs.reduce((w, g) => w + g[0], 0));
  let x = (left + x1 - sx * glyphs.reduce((w, g) => w + g[0], 0)) / 2;
  for (const [advance, ...rings] of glyphs) {
    for (const path of rings) {
      const section = [];
      for (let j = 0; j < path.length; j += 2) {
        const prev = (j + path.length - 2) % path.length, next = (j + 2) % path.length;
        const dx = sx * (path[next] - path[prev]), dz = sy * (path[next + 1] - path[prev + 1]);
        const t = side * .009 / (Math.hypot(dx, dz) || 1);
        section.push([-1, 1].map(s => [
          x + path[j] * sx + s * dz * t, y - depth - side * .012, baseline + path[j+1] * sy - s * dx * t
        ]));
      }
      for (let i = 0; i < section.length; i++) {
        const [a, b] = section[i], [d, c] = section[(i + 1) % section.length];
        m.face([a, b, c, d], white, [0, -1, 0]);
      }
    }
    x += advance * sx;
  }
}

export function canopyLetters(m, aspect) {
  const line = "WELCOME TO THE FOOD MARKET";
  const advance = aspect * .586 / (line.length - 1);
  for (let i = 0; i < line.length; i++) {
    if (line[i] === " ") continue;
    const x = (i - (line.length - 1) / 2) * advance;
    m.text(line[i], x + .024, -.01, .292, .243, .345, "#0c0c0e", .16);
    m.text(line[i], x, -.19, .338, .243, .345, "#fffdf7", .29);
  }
}

