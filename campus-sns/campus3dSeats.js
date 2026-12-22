// 歩いて見るときに椅子に座る（2026-11-14 ユーザー「椅子に座れるようにしてほしいかも」）。
// 座れるもの：階の物（items）の chair・woodchair・lounge（ソファー）・stool・bench・tentsofa（両側に座れるソファー）・sofa・seat と、
// 外のベンチ（wall の kind "bench"：点の並びに沿った座面。高さ height・奥行き thickness）。
// 照準（画面のまん中の十字・タップした所）の先 SEAT_REACH m 以内に当たった座れるものに、クリック・タップで座る（エレベーターのボタンと同じ）。
// 座ると目は座面から SEAT_EYE m 上。背のある椅子・ソファーは前を向き、背のないもの（スツール・箱の座）は今の向きのまま。立つと座ったものの前へ
import { pointInRing, toXY } from "./campus3dFeatures.js";
import { floorG0 } from "./campus3dInterior.js";
import { readingPartitions, crossesPartition } from "./campus3dLibrarySeatAccess.js";
import { PAN_AXIS, PAN_DROP } from "./campus3dSeatPan.js";
import { sevenChairs,sevenChair,sevenFloor } from "./campus3dIshikawadaiSevenPlan.js";

export const SEAT_REACH = 3; // 照準が届く距離（m）
export const SEAT_EYE = 0.78; // 座った人の目の、座面からの高さ（m）
const STAND_OUT = 0.45; // 立つと座ったものの前のふちからこれだけ外（m）

const SIT_KINDS = new Set(["chair", "woodchair", "lounge", "stool", "bench", "tentsofa", "sofa", "seat", "tseat"]);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = (v) => Math.hypot(v[0], v[1]);
const unit = (v) => { const l = len(v) || 1; return [v[0] / l, v[1] / l]; };
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const centroid = (r) => r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]);
const yawOf = (d) => ((Math.atan2(d[0], d[1]) * 180) / Math.PI + 360) % 360; // 北から右回り
// 点 p から線分 a–b へいちばん近い点と、a からの長さ
function onSeg(p, a, b) {
  const d = sub(b, a);
  const L2 = d[0] * d[0] + d[1] * d[1] || 1e-9;
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / L2));
  return { q: [a[0] + d[0] * t, a[1] + d[1] * t], s: t * Math.sqrt(L2) };
}

// 座面の高さ（物の下の端から m。描き方 campus3dInterior の座面と同じ）
function seatHeight(kind, H, style) {
  if (style==="auditorium") return Math.min(.44,H*.5);
  if (kind==="woodchair" && style==="greyPly") return .434;
  if (kind==="chair" && style==="lectureChair") return .441;
  if (kind==="chair" && style==="refreshShell") return .433;
  if (kind==="stool" && style==="refreshStool") return .712;
  if (kind==="chair" && style==="interviewChair") return .454;
  if (kind==="chair" && style==="guest") return .437;
  if (kind==="chair" && style==="seminarSeat") return .433;
  if (kind==="chair" && style==="hallChair") return .416;
  if (kind==="chair" && style==="hallCaster") return .44;
  if (kind==="chair" && style==="libraryCaster") return .436;
  if (kind==="chair" && style==="counterHigh") return .614;
  if (kind==="chair" && style==="searchShell") return .416;
  if (style==="southPad")return H;
  if (style==="southCaster")return .446;
  if (kind==="lounge" && style==="readingPad") return H;
  if (kind==="lounge" && style==="journalPod") return .306;
  if (kind==="lounge" && style==="loungeSofa") return .4;
  if (kind==="lounge" && style==="wallCushion") return .409;
  if (kind==="chair" && style==="helpChair") return .439;
  if (kind==="woodchair" && style==="loungeWeave") return .44;
  if (kind==="woodchair" && style==="walnut") return .351;
  if (kind==="chair" && style==="highBack") return .695;
  if (kind==="chair" && style==="perch") return .723;
  if (kind==="lounge" && style==="recliner") return .395;
  if (kind==="lounge" && style==="lowSettee") return .366;
  if (kind==="stool" && style==="saddle") return H-.021;
  if (kind==="stool" && style==="islandStool") return H-.029;
  if (kind === "lounge" && style === "folded") return H*.46;
  if (kind === "stool" || kind === "seat") return H; // 上の面が座面
  if (kind === "tentsofa") return 0.38;
  if (kind === "lounge" || kind === "sofa") return Math.min(0.42, H * 0.55);
  if (kind === "bench") return Math.min(0.43, H * 0.5);
  return Math.min(0.45, H * 0.56); // chair・woodchair
}

// 座れるものの並び。groundAt は掘る前の地面（階の高さの基準）
export function collectSeats(features, groundAt) {
  const out = [];
  for (const f of features || []) {
    if (f.westSeat && f.type==="building") {
      const r=f.coords.map(toXY),c=centroid(r),z0=groundAt(f.groundRef);
      if(!Number.isFinite(z0))continue;
      const h=f.height,seat=z0+h;
      if(f.westSeat==="cube"){
        out.push({kind:"seat",r,c,z0,seat,top:seat,westSeat:f.id});
      }else{
        const [p,q,u,v]=r,a=mid(p,v),b=mid(q,u);
        out.push({kind:"wallbench",a,b,c,half:len(sub(b,a))/2,h,t:len(sub(p,v)),
          z0,seat,top:seat,westSeat:f.id});
      }
      continue;
    }
    if (f.storeYard==="chair" || f.patioItem?.type==="chair") {
      const r=f.coords.map(toXY),z0=groundAt(f.groundRef);
      if(Number.isFinite(z0))out.push({kind:"chair",r,c:centroid(r),z0,seat:z0+.436,top:z0+f.height,fixedRow:true});
      continue;
    }
    if (f.seven && (f.id==="elsi-box-w" || f.id==="elsi-box-e")) {
      const z0=groundAt(f.groundRef)+sevenFloor;
      for(const q of sevenChairs[f.seven]){
        const {c,r,front}=sevenChair(q);
        out.push({kind:"chair",r,c,front,z0,seat:z0+.449,top:z0+.874,pullOut:.126});
      }
    } else if (f.type === "building" && f.streetFixture === "tejimaGardenBench") {
      const [p,q,r,s] = f.coords.map(toXY);
      const a=mid(p,s), b=mid(q,r);
      out.push({ kind:"wallbench", a,b,c:mid(a,b),half:len(sub(b,a))/2,h:.43,t:.44,
        front:unit(sub(mid(p,q),mid(s,r))) });
    } else if (f.type === "floor" && f.items?.length) {
      const g0 = floorG0(f, groundAt);
      if (!Number.isFinite(g0)) continue;
      const zf = g0 + f.z;
      const partitions=f.id==="lib-int-b2"?readingPartitions(f,zf):null;
      for (const it of f.items) {
        // The three mitred lengths of the garden bench are one built-in
        // seat. Provide one place facing each little table, clear of the
        // columns. Do not put additional chairs at these positions.
        if (it.style==="gardenBench" && it.kind==="layered" && it.writingSeats) {
          const top=zf+it.z1;
          for(const {coords,table} of it.writingSeats) {
            const r=coords.map(toXY);
            out.push({kind:"bench",r,c:centroid(r),z0:zf,seat:top,top,table:toXY(table)});
          }
          continue;
        }
        // Loose tatami platforms have no central table or fixed chair
        // centres. A single pickable surface on each covers all four edges.
        if (it.style==="hallMat" && it.kind==="tatamibox" && it.coords?.length===4) {
          const r=it.coords.map(toXY),top=zf+it.z1;
          out.push({kind:"tatamibox",r,c:centroid(r),z0:zf,seat:top,top});
          continue;
        }
        if (it.floorSeat?.coords?.length === 4 && it.kind === "tatami") {
          const r=it.floorSeat.coords.map(toXY);
          const top=zf+it.z1;
          out.push({kind:"tatami",r,c:centroid(r),z0:zf,seat:top,top,inset:it.floorSeat.inset});
          continue;
        }
        // Curved sections and round ottomans share their true outlines
        // with the walk mesh. Retain one pick target per piece of furniture.
        if (it.sitting && it.coords?.length>4 && SIT_KINDS.has(it.kind)) {
          const r=it.coords.map(toXY), z0=zf+(it.z0||0), c=centroid(r);
          const {pivot,half,radius,height}=it.sitting;
          const polar={pivot:pivot?toXY(pivot):c,half,radius};
          if(it.sitting.outward)polar.outward=true;
          out.push({kind:it.kind,r,c,z0,seat:z0+height,top:zf+it.z1,polar});
          continue;
        }
        if (!SIT_KINDS.has(it.kind) || it.coords?.length !== 4) continue;
        const r = it.coords.map(toXY);
        const z0 = zf + (it.z0 || 0);
        const sh = it.storeCafe && it.seatSurface>0 ? it.seatSurface
          : seatHeight(it.kind, (it.z1 || 0.8) - (it.z0 || 0), it.style);
        const seat = { kind: it.kind, r, c: centroid(r), z0, seat: z0 + sh, top: zf + Math.max(it.z1 || 0.8, (it.z0 || 0) + sh + 0.1) };
        if (it.kind==="seat" && it.style==="courtBench") {
          // Only the seat has a raised z0. Keep the feet on the floor
          // and orient the occupant from the ordered front edge.
          seat.kind="bench";
          seat.z0=zf;
          seat.seat=zf+it.z1;
          seat.top=seat.seat;
        }
        if (it.southLobby) {
          // A quadrant faces its own outside corner. Stand back on the
          // clear approach, never in the adjacent upholstered segment.
          seat.fixedRow=true;
          if(it.style==="southPad")seat.front=unit(sub(r[0],seat.c));
        }
        if (it.storeCafe && it.pullOut>0) {
          seat.pullOut=it.pullOut;
          // At the high ledge the seated eye is half a metre above a
          // narrow worktop. Show its edge as well as the wall notices.
          if(it.storeCafe==="high")seat.pitch=it.storePose[1]<-160?68:76;
          else if(it.storeCafe==="hoop"||it.storeCafe==="blueChair")seat.pitch=80;
        }
        if(it.style==="workshopBox"){
          seat.pullOut=it.pullOut;
          seat.pitch=71;
        }
        // The L-shaped window seat on B1 has a mitred junction. Its
        // front edge is shorter. Face perpendicular to the straight back.
        if (it.style === "readingPad") {
          const back = unit(sub(r[1], r[0]));
          seat.front = [-back[1], back[0]];
        }
        if (it.style==="journalPod" || it.style==="auditorium" || (f.id==="hon-lect-int" && it.style==="plywood")) seat.fixedRow=true;
        if(it.frontRoom){
          seat.seat=z0+(it.style==="frontShell"?.438:.45);
          seat.fixedRow=true;
          if(it.style==="frontOak")seat.pullOut=.115;
        }
        if(it.hallNine || it.nineFit==="seminar"){seat.fixedRow=true;seat.seat=z0+.437;}
        if(it.westRoom){
          seat.fixedRow=true;
          if(it.theatreBlock!=null)seat.seat=z0+.44;
        }
        if (it.style==="auditorium") seat.folding=true;
        if (f.tsubame && it.dining) {
          if(it.dining==="banquette") {
            seat.kind="bench";
            seat.table=mid(r[2],r[3]);
          }
          else if(it.pullOut>0) {
            seat.pullOut=it.pullOut;
            if(it.dining==="ply")seat.seat=z0+.432;
            if(it.dining==="sillChair")seat.seat=z0+.441;
            if(it.dining==="patioChair")seat.seat=z0+.432;
          }
        }
        if (it.pullOut>0 && ((it.kind==="chair" && (it.style==="libraryCaster" || it.style==="searchShell" || it.style==="readingShell" || it.style==="journalChair" || it.style==="refreshShell" || it.style==="lectureChair")) ||
            (it.kind==="woodchair" && it.style==="honkanPly") ||
            (it.kind==="stool" && (it.style==="islandStool" || it.style==="pianoBench" || it.style==="refreshStool")) ||
            (it.kind==="chair" && (it.style==="seminarSeat" || it.style==="hallChair" || it.style==="hallCaster" || it.style==="honkanDining" || it.style==="highBack")))) {
          seat.pullOut=it.pullOut;
          // 52 cm below the seated eye, a little under half a metre
          // ahead. Leave enough reflection in view to read the open lid.
          if(it.style==="pianoBench")seat.pitch=44;
        }
        if(partitions)partitions(seat,SEAT_REACH+.48);
        out.push(seat);
      }
    } else if (f.type === "wall" && f.kind === "bench" && f.coords?.length >= 2) {
      // 外のベンチ：地面の高さはここでは決めない（座るとき・当たりは歩く人の足もとの高さで）
      const P = f.coords.map(toXY);
      const h = Number.isFinite(+f.height) ? +f.height : 0.42;
      const t = Number.isFinite(+f.thickness) ? +f.thickness : 0.42;
      for (let i = 0; i + 1 < P.length; i++) {
        const u=unit(sub(P[i+1],P[i]));
        // A single W5 seat crosses two risers. Its height must not
        // depend on which of the three treads the visitor stood on.
        // These two low seats can be picked from the deck, about half
        // a metre above the lawn. The ray and the seated eye must use
        // the same turf level as the legs, from either direction.
        const z=f.lawnSeat && f.groundRef ? groundAt(f.groundRef) : null;
        const fixed=f.w5Gabion?{front:[u[1],-u[0]],seat:f.crest,z0:f.crest-h}:
          Number.isFinite(z)?{seat:z+h,z0:z}:null;
        out.push({ kind:"wallbench",a:P[i],b:P[i+1],c:mid(P[i],P[i+1]),
          half:len(sub(P[i+1],P[i]))/2,h,t,...fixed });
      }
    }
  }
  return out;
}

// 視線（o：目 [x, y, z]、d：向き。単位）の先の座れるもの。zw は歩く人の足もとの高さ（外のベンチの高さの基準）。
// 当たれば { seat, p（当たった点 [x, y, z]） }
// 座れるものを 4 m の升目に分けておく（並びごとに一度。2026-11-25：照準の先を毎フレーム調べるたびに、全部の椅子（数千）との距離を測っていた）
const SEAT_CELL = 4;
const SEAT_GRIDS = new WeakMap();
function seatGrid(seats) {
  let g = SEAT_GRIDS.get(seats);
  if (g) return g;
  g = { cells: new Map(), far: 1.5 };
  seats.forEach((s, i) => {
    const k = Math.floor(s.c[0] / SEAT_CELL) + "," + Math.floor(s.c[1] / SEAT_CELL);
    if (!g.cells.has(k)) g.cells.set(k, []);
    g.cells.get(k).push(i);
    if (s.kind === "wallbench") g.far = Math.max(g.far, s.half + 0.5);
  });
  SEAT_GRIDS.set(seats, g);
  return g;
}
export function seatPick(seats, o, d, zw, reach = SEAT_REACH) {
  // 近くの升目の椅子だけ、もとの並びの順に（同じ t で当たる椅子が複数あるとき、今までと同じものを返す）
  const g = seatGrid(seats);
  const R = reach + g.far;
  const idx = [];
  for (let cx = Math.floor((o[0] - R) / SEAT_CELL); cx <= Math.floor((o[0] + R) / SEAT_CELL); cx++)
    for (let cy = Math.floor((o[1] - R) / SEAT_CELL); cy <= Math.floor((o[1] + R) / SEAT_CELL); cy++) {
      const list = g.cells.get(cx + "," + cy);
      if (list) for (const i of list) idx.push(i);
    }
  idx.sort((a, b) => a - b);
  const near = idx.map((i) => seats[i]).filter((s) => len(sub(s.c, o)) < reach + (s.kind === "wallbench" ? s.half + 0.5 : 1.5));
  if (!near.length) return null;
  for (let t = 0.15; t <= reach; t += 0.04) {
    const p = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];
    for (const s of near) {
      if (s.kind === "wallbench") {
        const low=s.z0??zw;
        if (p[2] < low - 0.05 || p[2] > low + s.h + (s.seat==null?.12:.025)) continue;
        if (len(sub(onSeg(p, s.a, s.b).q, p)) <= s.t / 2 + 0.05) return { seat: s, p };
        continue;
      }
      if (p[2] < s.z0 - 0.02 || p[2] > s.top + 0.02) continue;
      if (pointInRing(p[0], p[1], s.r)) {
        if(s.partitions && crossesPartition(s.partitions,o,p))return null;
        return { seat: s, p };
      }
    }
  }
  return null;
}

// 座る位置と向き：{ x, y, z（足もとの高さ）, eye（足もとから目まで）, yaw（null は今の向きのまま）, stand: [x, y]（立つ所） }。
// p は照準の当たった点、from は歩く人の今の [x, y, z]
export function sitPose(seat, p, from) {
  if (seat.kind === "wallbench") {
    const { s } = onSeg(p, seat.a, seat.b);
    const L = seat.half * 2;
    const u = unit(sub(seat.b, seat.a));
    const k = Math.max(Math.min(0.25, L / 2), Math.min(L - Math.min(0.25, L / 2), s));
    const at = [seat.a[0] + u[0] * k, seat.a[1] + u[1] * k];
    // 背のないベンチ：来た側を向いて座る
    let n = seat.front || [-u[1], u[0]];
    if (!seat.front && (from[0] - at[0]) * n[0] + (from[1] - at[1]) * n[1] < 0) n = [-n[0], -n[1]];
    return { x: at[0], y: at[1], z: seat.z0??from[2], eye: seat.h + SEAT_EYE, yaw: yawOf(n), stand: [at[0] + n[0] * (seat.t / 2 + STAND_OUT), at[1] + n[1] * (seat.t / 2 + STAND_OUT)] };
  }
  const r = seat.r;
  const zFoot = seat.z0;
  const eye = seat.seat - zFoot + SEAT_EYE;
  const ce = seat.c;
  if (seat.polar) {
    const {pivot,half,radius}=seat.polar;
    const click=sub(p,pivot);
    if (!half) {
      // Leave room behind the knees, even when aiming at the piping.
      const k=Math.min(1,Math.max(0,radius-.27)/Math.max(.001,len(click)));
      return {x:ce[0]+click[0]*k,y:ce[1]+click[1]*k,z:zFoot,eye,yaw:null,stand:from.slice(0,2)};
    }
    // Most curved benches face in. A continuous circular seat around
    // a planter faces out and allows sitting across the drawing seam.
    if(seat.polar.outward){
      const [x,y]=unit(click);
      return {x:pivot[0]+radius*x,y:pivot[1]+radius*y,z:zFoot,eye,
        yaw:yawOf([x,y]),stand:from.slice(0,2)};
    }
    const [u,v]=unit(sub(ce,pivot));
    const a=Math.atan2(u*click[1]-v*click[0],u*click[0]+v*click[1]);
    const limit=Math.max(0,half-.245/radius);
    const t=Math.max(-limit,Math.min(limit,a)), c=Math.cos(t), s=Math.sin(t);
    const x=u*c-v*s, y=v*c+u*s;
    return {x:pivot[0]+radius*x,y:pivot[1]+radius*y,z:zFoot,eye,
      yaw:yawOf([-x,-y]),stand:from.slice(0,2)};
  }
  const u = unit(sub(r[1], r[0])), L = len(sub(r[1], r[0]));
  const v = unit(sub(r[2], r[1])), W = len(sub(r[2], r[1]));
  const along = (pt, margin) => { const s = (pt[0] - ce[0]) * u[0] + (pt[1] - ce[1]) * u[1]; const hl = Math.max(0, L / 2 - margin); return Math.max(-hl, Math.min(hl, s)); };
  if (seat.pullOut) {
    // The loose stools and workshop chairs are tucked in to different
    // depths. Pull back for knee room and stand where we approached.
    return {x:ce[0]-v[0]*seat.pullOut,y:ce[1]-v[1]*seat.pullOut,z:zFoot,
      eye,yaw:yawOf(v),...(seat.pitch==null?{}:{pitch:seat.pitch}),stand:from.slice(0,2)};
  }
  if (seat.kind === "chair" || seat.kind === "woodchair" || seat.kind === "lounge" || seat.kind === "tseat") {
    // 1 本目の辺が背：背 → 前の向き。長いソファーは照準の所に（端から 0.3m は空ける）
    const back = mid(r[0], r[1]), front = mid(r[2], r[3]);
    const fd = seat.front || unit(sub(front, back));
    const depth = len(sub(front, back));
    const sx = seat.kind === "lounge" && L > 1.2 ? along(p, 0.3) : 0;
    const forward = depth * (seat.folding ? PAN_AXIS-.5 : .08);
    const at = [ce[0] + u[0] * sx + fd[0] * forward, ce[1] + u[1] * sx + fd[1] * forward];
    // The next tread or a fixed writing desk occupies the usual stand-up point.
    const stand = seat.fixedRow ? from.slice(0,2) : [at[0] + fd[0] * (depth / 2 + STAND_OUT), at[1] + fd[1] * (depth / 2 + STAND_OUT)];
    const pose={ x: at[0], y: at[1], z: zFoot, eye, yaw: yawOf(fd), stand };
    if(seat.folding)pose.pan={x:at[0],y:at[1],z:seat.seat-PAN_DROP,half:L*.5,front:fd};
    return pose;
  }
  if (seat.kind==="tatamibox") {
    const pos=sub(p,ce);
    const delta=d=>d[0]*pos[0]+d[1]*pos[1];
    const dx=delta(u),dy=delta(v);
    const east=Math.abs(dx)*W>Math.abs(dy)*L;
    const clamp=(t,w)=>Math.sign(t)*Math.min(Math.abs(t),w*.5-.298);
    const sx=east?Math.sign(dx)*(L*.5-.248):clamp(dx,L);
    const sy=east?clamp(dy,W):(Math.sign(dy)||1)*(W*.5-.248);
    const dir=(east?u:v).map(n=>n*(Math.sign(east?dx:dy)||1));
    return {x:ce[0]+u[0]*sx+v[0]*sy,y:ce[1]+u[1]*sx+v[1]*sy,
      z:zFoot,eye,yaw:yawOf(dir),stand:from.slice(0,2)};
  }
  if (seat.kind === "tatami") {
    // 畳の縁から座卓に向かう。立つ候補は掘り込みや机の手前ではなく、元の通路。
    const sx=along(p,.302), sy=W/2-seat.inset;
    return { x:ce[0]+u[0]*sx+v[0]*sy,y:ce[1]+u[1]*sx+v[1]*sy,
      z:zFoot,eye,yaw:yawOf(v),stand:from.slice(0,2) };
  }
  if (seat.kind === "bench" && seat.table) {
    return {x:ce[0],y:ce[1],z:zFoot,eye,yaw:yawOf(sub(seat.table,ce)),stand:from.slice(0,2)};
  }
  if (seat.kind === "bench") {
    // 駅のベンチ：1 本目の辺の左が前
    const fd = [-u[1], u[0]];
    const sx = along(p, 0.25);
    const at = [ce[0] + u[0] * sx, ce[1] + u[1] * sx];
    return { x: at[0], y: at[1], z: zFoot, eye, yaw: yawOf(fd), stand: [at[0] + fd[0] * (W / 2 + STAND_OUT), at[1] + fd[1] * (W / 2 + STAND_OUT)] };
  }
  if (seat.kind === "tentsofa") {
    // 両側に座れる：照準の当たった側（まん中の背から外を向く）
    const sy = (p[0] - ce[0]) * v[0] + (p[1] - ce[1]) * v[1] >= 0 ? 1 : -1;
    const fd = [v[0] * sy, v[1] * sy];
    const sx = along(p, 0.3);
    const at = [ce[0] + u[0] * sx + fd[0] * W * 0.27, ce[1] + u[1] * sx + fd[1] * W * 0.27];
    return { x: at[0], y: at[1], z: zFoot, eye, yaw: yawOf(fd), stand: [ce[0] + u[0] * sx + fd[0] * (W / 2 + STAND_OUT), ce[1] + u[1] * sx + fd[1] * (W / 2 + STAND_OUT)] };
  }
  // 背のないもの（stool・sofa・seat）：まん中（長いものは照準の所）に、今の向きのまま。立つと来た側へ
  const long = Math.max(L, W) > 1.0;
  const ax = long ? (L >= W ? u : v) : null;
  let at = ce;
  if (ax) {
    const hl = Math.max(0, Math.max(L, W) / 2 - 0.3);
    const s = Math.max(-hl, Math.min(hl, (p[0] - ce[0]) * ax[0] + (p[1] - ce[1]) * ax[1]));
    at = [ce[0] + ax[0] * s, ce[1] + ax[1] * s];
  }
  let back = sub(from, at);
  if (len(back) < 0.05) back = [0, -1];
  const bd = unit(back);
  const rad = Math.max(L, W) / 2;
  return { x: at[0], y: at[1], z: zFoot, eye, yaw: null, stand: [at[0] + bd[0] * (Math.min(rad, 0.4) + STAND_OUT), at[1] + bd[1] * (Math.min(rad, 0.4) + STAND_OUT)] };
}
