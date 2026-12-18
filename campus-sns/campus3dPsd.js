// 大岡山駅のホームドアの戸（2026-11-11、ユーザー「駅の中も含めて作ってほしい。すでに走ってる電車も併せて、うまく組み合うように」）：
// buildMesh が集めた戸の口（res.psd：{ a, b（口の両端。平面 m）, z0, z1, n, style（"mg" / "om"）, track（線路 track の id） }）を、
// 同じ線路上の車両の扉が来た口だけ開く。戸の形は campus3dInterior の psdLeaves、描画は campus3dLayer の createDoorsLayer。
import { psdLeaves } from "./campus3dInterior.js";
import { Mesh } from "./campus3dMesh.js";
import { projectOnRoute } from "./campus3dTrains.js";
import { doorDistance } from "./campus3dRailDoors.js";

export const PSD_LAYER_ID = "cb-psd";

/**
 * 戸の口ごとに、その線路を走る電車の路線（prep.routes の番号 ri）と線の上の距離 s（口のまん中）。tracks は構造物の track の並び
 * @returns [{ d（口）, on: [{ ri, s }] }]
 */
export function preparePsd(list, prep, tracks) {
  const byId = new Map((tracks || []).map((t) => [t.id, t]));
  return (list || []).map((d) => {
    const t = d.track ? byId.get(d.track) : null;
    if (!t || !prep) return { d, on: [] };
    const c = [(d.a[0] + d.b[0]) / 2, (d.a[1] + d.b[1]) / 2];
    const on = (t.routes || [])
      .map((key) => {
        const ri = prep.routes.findIndex((r) => r.key === key);
        if (ri < 0) return null;
        const pr = projectOnRoute(prep.routes[ri], c);
        const radius=Math.hypot(d.b[0]-d.a[0],d.b[1]-d.a[1])*.5;
        return pr.d < 6 ? { ri, s: pr.s, radius } : null;
      })
      .filter(Boolean);
    return { d, on };
  });
}

// 大井町線は5両と7両、どちらも4扉。乗降口に重なるものだけ開く。
export function psdOpen(P, trains) {
  return P.map(({ on }) => {
    let o = 0;
    if (!on.length) return 0;
    for (const t of trains || []) {
      if (!(t.open > 0)) continue;
      for (const q of on) if (q.ri === t.route && Math.abs(doorDistance(t,q.s)) < q.radius) o = Math.max(o, t.open);
    }
    return o;
  });
}

// 戸の形：{ solid, glass }（Mesh の result。光を受けない色）
export function psdMesh(P, open) {
  const solid = new Mesh();
  const glass = new Mesh();
  P.forEach(({ d }, i) => psdLeaves(solid, glass, d, open[i] || 0));
  return { solid: solid.result(), glass: glass.result() };
}
