// North approach to W9, in the frame used by the W5 stair survey.
// Markings and wearing courses are clipped to the existing graded triangles.
// Nothing here changes the surface the walker stands on.
import { coord, plan } from "./campus3dTsubameGrid.js";

const path = pts => pts.map(([s,t]) => coord(s,t));
const along = (a,b,f) => a.map((x,i) => x + f*(b[i]-x));
const step = (a,v) => a.map((x,i) => x+v[i]);

function junction(byId, parts, add) {
  const line = byId.get("rd-wr-o1");
  if (line?.kind !== "orange" || line.coords.length !== 6 ||
      Math.abs(plan(line.coords[0])[0]-6.56) > .05) return;
  // IMG_1375 361.300 from the W5 rail, IMG_1376 4.967 / 6.100 / 10.833
  // from below. Each short stripe meets the outline. The far kerb, partly
  // occluded by the uphill camber, uses the alignment of the existing walk.
  const near = [
    [10.21,-26.91],[8.12,-27.53],[6.82,-27.91],[5.34,-28.08],
    [3.76,-27.89],[2.52,-27.44],[1.57,-27.02],[.78,-26.51],
  ];
  const a = near.at(-1), b = [-5.57,-30.51], c = [-6.27,-35.83];
  const d = [-2.59,-38.19], e = [12.68,-30.93];
  const ring = [...near,b,c,d,[1.15,-37.58],[5.49,-34.98],e,near[0]];
  const mark = (id,pts) => ({
    ...line,id,coords:path(pts),width:.136,finish:"faded",
    name:"西9号館 北側交差点の区画線"
  });
  parts.set(line.id,mark(line.id,ring));
  let n=0;
  function tick(p,v) {
    const id = line.id+"-x"+(++n), t = mark(id,[p,step(p,v)]);
    if (byId.has(id)) parts.set(id,t);
    else add(t);
  }
  for (const p of near.slice(1,-1)) tick(p,[-.922,-.619]);
  for (const f of [.39,.665,.855]) tick(along(a,b,f),[1.16,-.078]);
  for (const f of [.22,.555,.878]) tick(along(b,c,f),[.837,.606]);
  // The return opposite the mirror starts past the two dark covers.
  const far = [d,[1.15,-37.58],[5.49,-34.98],e];
  for (let i=0;i<3;i++) {
    const stations = [[.342,.762],[.136,.429,.74],[.17,.369,.574,.781]][i];
    for (const f of stations) tick(along(far[i],far[i+1],f),[.154,.992]);
  }
  for (const f of [.41,.79]) tick(along(e,near[0],f),[-.948,-.408]);
}

function lettering(byId,parts,add) {
  const slow = byId.get("rd-wr-tomare2");
  if (slow?.text !== "止まれ" || Math.abs(plan(slow.coords[0])[0]-14.08)>.03) return;
  // IMG_1375 346.933–361.300. Five centres projected onto the road,
  // read from the W9 side. The first end of roadTextBars is the foot.
  parts.set(slow.id,{...slow,kind:"text",text:"自転車徐行",size:.94,width:.084,
    finish:"faded",name:"西9号館 北車路の自転車徐行",
    coords:path([[24.763,-23.18],[16.023,-27.485]])});
  const arrow=byId.get("rd-wr-arrow3");
  if (arrow?.kind === "arrow" && Math.abs(plan(arrow.coords[0])[0]-12.78)<.05)
    parts.set(arrow.id,{...arrow,finish:"faded",width:.162,
      coords:path([[15.57,-27.4],[12.46,-29.17]])});
  add({id:"w9-approach-margin",type:"marking",kind:"solid",
    name:"西9号館 歩道側の白線",width:.116,finish:"faded",
    coords:path([[12.68,-30.93],[18.8,-27.86],[21.37,-26.61],[25.66,-24.24]])});
}

function paving(road,add) {
  // The topographic seam crosses the inside of the brick strip. At the
  // bottom it also cuts off the triangle of grass under the evening lamp.
  const course = (id,kind,paving,name,p) => add({
    id:"w9-approach-"+id,type:"surface",kind,paving,name,
    roadInset:"arcadeReturn",pavingBearing:162.5,coords:path(p)
  });
  const edge = [[-.56,-24.13],[.55,-26.11],[1.65,-26.82],[2.83,-27.38],
    [3.77,-27.68],[5.4,-27.88],[6.8,-27.68],[8.14,-27.28],[10.57,-26.19],
    [12.24,-25.46],[14.22,-24.25],[16.28,-23.15],[19.17,-21.89],
    [22.15,-20.49],[24.35,-19.68]];
  course("brick","brick","arcadeBrick","西9号館前 広場の舗装",
    [...road.slice(18,35),...edge]);
  course("bank","lawn","grass","西9号館前 街灯下の芝生",
    [...road.slice(35,41),[-4.97,-22.64],[-2.77,-24.01],edge[1]]);
}

export function northAsphalt(features,road,parts,add) {
  const byId = new Map(features.filter(f=>f.id?.startsWith("rd-wr-")).map(f=>[f.id,f]));
  junction(byId,parts,add);
  lettering(byId,parts,add);
  paving(road,add);
}
