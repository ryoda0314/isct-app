// Rebuild the complete cuttable reservation model from the campus map and DEM.
// Run from the repository root with node scripts/build-taki-preview.mjs.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { packTourDetails } from "./ookayama/plaza-preview-pack.mjs";
import { lightFixture } from "./ookayama/plaza-preview-light.mjs";
import clip from "polygon-clipping";
import sharp from "sharp";
import { detailView, normalizeFeature, stairsOpening, toLngLat, toXY } from "../campus-sns/campus3dFeatures.js";
import { buildMesh, Mesh, worldOf } from "../campus-sns/campus3dMesh.js";
import { doorLeaves } from "../campus-sns/campus3dDoors.js";
import { surfaceColor } from "../campus-sns/campus3dPaint.js";
import { dem } from "../campus-sns/campusDem.js";
import { TERRAIN } from "../campus-sns/campusTerrain.js";
import { TAKI_GUIDE_STOPS, TAKI_ROOM_STORIES } from "../campus-sns/takiPlazaGuide.js";

const all = JSON.parse(readFileSync("public/map-3d/features.json")).features;
const floors = all.filter(f => f.id.startsWith("taki-int-")).map(normalizeFeature);
const host = normalizeFeature(all.find(f => f.id === floors[0].host));
const origin = toXY(host.groundRef);
const target = "public/map-3d/taki-preview";
mkdirSync(target, { recursive: true });
const [east] = worldOf([1, 0]), [, north] = worldOf([0, 1]);
const finishes = { takiRoofDeck: "#c4b79f", takiConcrete: "#aaa398", paleoak: "#dbccb0", groovedwood: "#c5b49a", darkgravel: "#898a7d", "paving/wood": "#b8a991", "paving/stone": "#c9c8bd" };
const rgb = hex => [1, 3, 5].map(i => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
const neutralGround=[...rgb("#dcdfd5"),1];
const sunkenCourt = "tmv8s2rdw3dvc";
const outdoorStair = "smv8u1f9u5xbl";
const attached=new Set([sunkenCourt,outdoorStair,"ent-walk","gate-lw-fence"]);
const site=detailView(all.filter(f=>{
  if(f.type==="tree" || f.kind==="hedge" || f.kind==="shrubs") return false;
  return f.id===host.id || f.id.startsWith("taki-") || f.id.startsWith("lw-") ||
    f.id.startsWith("walkfilm-taki-light-board-") || attached.has(f.id);
}).map(normalizeFeature),{detail:true,level:"all"});

// Decode the same Terrarium data and apply the same terrace/stair/void burns
// as the campus map. Absolute elevations (25.90, 29.40 and 33.85 m) are used
// alongside per-control-point ground offsets on the two broad outdoor flights.
const tileRoot = "public"+TERRAIN.path+"/"+TERRAIN.maxzoom;
for (const x of readdirSync(tileRoot)) {
  for (const file of readdirSync(tileRoot+"/"+x).filter(name => name.endsWith(".png"))) {
    const bytes = await sharp(tileRoot+"/"+x+"/"+file).removeAlpha().raw().toBuffer();
    const heights = Float32Array.from({ length:256*256 }, (_, i) =>
      bytes[3*i]*256 + bytes[3*i+1] + bytes[3*i+2]/256 - 32768);
    dem.tiles.set(x+"/"+file.slice(0,-4), heights);
  }
}
dem.setBurns(site);
const groundAt = ll => dem.groundAt(ll);
const base = groundAt(host.groundRef);
const floorBase = Math.min(...floors.map(f => base + f.z - f.slab)) - .28;
const ringOf = f => f.coords.map(toXY);

// Outline the site model along the building, forecourt and surveyed rims.
// The surrounding plinth is a cut through the ground, down to the lowest slab.
function siteBoundary() {
  const points = site.filter(f => f.type==="floor" || f.id===host.id || ["lw-west-rim","lw-north-rim","taki-east-walk-pavers","taki-exit","taki-walk","taki-dryarea"].includes(f.id))
    .flatMap(ringOf).sort((a,b)=>a[0]-b[0] || a[1]-b[1]);
  function side(sorted) {
    const result = [];
    for (const p of sorted) {
      while (result.length >= 2) {
        const a=result.at(-2), b=result.at(-1);
        if ((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]) > 0) break;
        result.pop();
      }
      result.push(p);
    }
    return result.slice(0,-1);
  }
  return [...side(points),...side([...points].reverse())];
}
const upperTerraces = dem.terraces.filter(t=>t.elev >= base-1);
function upperGrade(p) {
  let z=dem.baseAt(toLngLat(p));
  for (const t of upperTerraces) z=t.level(p[0],p[1],z);
  return z;
}
function createSiteGround() {
  const ground=new Mesh(), filler=new Mesh(), soil=new Mesh(), outline=siteBoundary(), rim=[];
  const stair = site.find(f=>f.id===outdoorStair);
  const [left,right] = stairsOpening(stair).sides;
  const wells = dem.terraces.filter(t=>t.elev < base-1);
  const outside = clip.difference([outline], [ringOf(host)], [[...left,...right.reverse()]], ...wells.map(t=>[t.ring]));
  // Cut exactly at each material boundary. Depth samples on the rim must use
  // its upper grade even where the next surface, across the wall, is B2F.
  function groundSurface(mesh, area, colour) {
    if (!area.length) return;
    // Divide broad grade changes into short spans to follow the DEM.
    const vertices=area.flat(2), minX=Math.min(...vertices.map(p=>p[0])), maxX=Math.max(...vertices.map(p=>p[0]));
    const minY=Math.min(...vertices.map(p=>p[1])), maxY=Math.max(...vertices.map(p=>p[1]));
    for (let x=minX;x<maxX;x+=4) for (let y=minY;y<maxY;y+=4) {
      const cell=[[[x,y],[x+4,y],[x+4,y+4],[x,y+4]]];
      for (const polygon of clip.intersection(area,cell)) mesh.polygon(polygon,upperGrade,[0,0,1],colour);
    }
  }
  let remaining=outside;
  for(const f of site.filter(f=>f.type==="surface").reverse()) {
    const shape=[ringOf(f)];
    const part=clip.intersection(remaining,shape);
    if (!part.length) continue;
    groundSurface(ground,part,[...rgb(surfaceColor(f).light),1]);
    remaining=clip.difference(remaining,shape);
  }
  groundSurface(filler,remaining,neutralGround);
  for (const tr of wells) {
    if (tr.f.ceiling > 0) continue; // Covered entrances have their own slab.
    const floorColour=tr.f.id==="taki-pit"?"#858979":"#bcb9aa";
    ground.polygon([tr.ring],tr.elev+.003,[0,0,1],[...rgb(floorColour),1]);
  }
  for (let i=0;i<outline.length;++i) {
    const a=outline[i], b=outline[(i+1)%outline.length];
    const steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3);
    const at=t=>a.map((v,k)=>v+(b[k]-v)*t);
    for(let j=0;j<steps;++j) {
      const p=at(j/steps), q=at((j+1)/steps);
      const h=upperGrade(p);
      rim.push([p[0]-origin[0],h-base,origin[1]-p[1]]);
      soil.quad([[p,floorBase],[q,floorBase],[q,upperGrade(q)],[p,h]],null,neutralGround);
    }
  }
  soil.polygon([outline],floorBase,[0,0,-1],neutralGround);
  return {surface:ground.result(),filler:filler.result(),soil:soil.result(),rim};
}

function writePlaza() {
  const mesh = buildMesh(site, { groundAt, terraces:dem.terraces, slopes:dem.slopes, digs:dem.digs, clip });
  const doors = doorLeaves(mesh.doors, []);
  // The overview can omit tiny triangles. At eye level, the same triangles
  // form chair legs, counter fittings and the edges of the woven seats.
  const closeViews = [
    ...TAKI_GUIDE_STOPS.filter(stop => stop.floor !== "all").map(stop => stop.story),
    ...Object.values(TAKI_ROOM_STORIES),
  ].map(story => story.shots.at(-1).look);
  // A cushion is a closed sewn surface. Discarding its small end or seam
  // triangles opens a hole in the fabric. Preserve these finished objects
  // at every viewpoint, along with the slender bentwood chairs and table legs.
  // Match detailView rather than the editor backup (8 tables vs. the 5 filmed).
  const lobby = site.find(floor => floor.id === "taki-int-1f");
  const furnitureStyles = new Set(["folded","lobbyLow","cafeBow","cafeHigh","cafePedestal","cafeBell","cafePastry"]);
  const furnitureBounds = lobby.items.filter(item => furnitureStyles.has(item.style)).map(item => {
    const ring = item.coords.map(toXY);
    const xs = ring.map(p => p[0] - origin[0]), zs = ring.map(p => origin[1] - p[1]);
    const ux = xs[1]-xs[0], uz = zs[1]-zs[0], length = Math.hypot(ux,uz);
    return { style:item.style, cx:(xs[0]+xs[2])/2, cz:(zs[0]+zs[2])/2, ux:ux/length, uz:uz/length,
      halfLength:length/2, halfDepth:Math.hypot(xs[1]-xs[2],zs[1]-zs[2])/2,
      left:Math.min(...xs)-.09, right:Math.max(...xs)+.09, near:Math.min(...zs)-.09,
      far:Math.max(...zs)+.09, bottom:lobby.z+item.z0-.04, top:lobby.z+item.z1+.1 };
  });
  function partMesh() {
    const points=[],faces=[],indices=new Map();
    function vertex(position, colour) {
      const point=[...position.map(x=>Math.round(x*500)),...colour];
      const id=point.join(",");
      if (!indices.has(id)){indices.set(id,points.length);points.push(point);}
      return indices.get(id);
    }
    return {points,faces,vertex};
  }
  const main=partMesh(),fine=partMesh();
  const {points,faces,vertex}=main;
  const seatsAndTables = furnitureBounds.filter(b => b.bottom < .1 && b.top < 1.5);
  // Bake contact shade into the actual concrete panels. Their cut joints and
  // floor openings stay intact in both the eye-level view and the cutaway.
  function concreteFace(tri, colour) {
    const xs=tri.map(p=>p[0]), zs=tri.map(p=>p[2]);
    const nearby=seatsAndTables.filter(b => Math.max(...xs)>=b.left-.4 && Math.min(...xs)<=b.right+.4 &&
      Math.max(...zs)>=b.near-.4 && Math.min(...zs)<=b.far+.4);
    if (nearby.length) {
      const edges=tri.map((p,i)=>Math.hypot(p[0]-tri[(i+1)%3][0], p[2]-tri[(i+1)%3][2]));
      const i=edges.indexOf(Math.max(...edges));
      if (edges[i]>.27) {
        const a=tri[i], b=tri[(i+1)%3], c=tri[(i+2)%3];
        const mid=a.map((n,k)=>(n+b[k])/2);
        concreteFace([a,mid,c],colour);
        concreteFace([mid,b,c],colour);
        return;
      }
    }
    faces.push(tri.map(p => {
      let occlusion=0;
      for (const b of nearby) {
        const x=p[0]-b.cx, z=p[2]-b.cz;
        const end=Math.abs(x*b.ux+z*b.uz)-b.halfLength*.90;
        const side=Math.abs(z*b.ux-x*b.uz)-b.halfDepth*.82;
        const fade=Math.max(0, Math.min(1, (.32-Math.max(end,side))/.51));
        const strength=b.style==="folded" ? .27 : b.style==="lobbyLow" ? .16 : .10;
        occlusion=Math.max(occlusion,strength*fade*fade*(3-2*fade));
      }
      return vertex(p,colour.map(v=>Math.round(v*(1-occlusion))));
    }));
  }
  function addPart(part, from, count, tint, {concrete=false,unlit=false}={}) {
    for (let t = from; t < from + count; t += 3) {
      const positions = [0, 1, 2].map(i => {
        const n = 3 * (t + i);
        return [part.pos[n] / east - origin[0], part.pos[n + 2] - base, origin[1] - part.pos[n + 1] / north];
      });
      const ab = positions[1].map((v, i) => v - positions[0][i]);
      const ac = positions[2].map((v, i) => v - positions[0][i]);
      const area2 = Math.hypot(ab[1]*ac[2]-ab[2]*ac[1], ab[2]*ac[0]-ab[0]*ac[2], ab[0]*ac[1]-ab[1]*ac[0]);
      let batch=main;
      if (area2 < 0.014) {
        const [x,y,z] = positions[0];
        const furniture = furnitureBounds.some(b => x>=b.left && x<=b.right && y>=b.bottom && y<=b.top && z>=b.near && z<=b.far);
        if (!furniture && !concrete && !tint && (area2 < .0108 || !closeViews.some(([cx,cy,cz]) =>
          Math.abs(cy-y) < 1.85 && (cx-x)**2 + (cz-z)**2 < 25))) {
          if (area2<.00002) continue;
          batch=fine;
        }
      }
      const tri = [];
      for (let i = 0; i < 3; ++i) {
        const v = t + i, n = 3*v, c = 4*v;
        const light = Math.max(0, -0.53*part.nrm[n] - 0.36*part.nrm[n+1] + 0.76*part.nrm[n+2]);
        const room = !tint && !unlit && lightFixture(part,v,positions[i],origin,light,batch===fine);
        const colour = room || (tint || Array.from(part.col.subarray(c,c+3))).map(ch =>
          Math.round(255*(unlit ? ch : Math.min(1,(.85*ch+.13)*(.75+.34*light)))));
        if (concrete) { concreteFace(positions,colour); break; }
        tri.push(batch.vertex(positions[i],colour));
      }
      if (!concrete && tri[0]!==tri[1] && tri[0]!==tri[2] && tri[1]!==tri[2]) batch.faces.push(tri);
    }
  }
  addPart(mesh, 0, mesh.count);
  for (const batch of mesh.floors.batches) {
    addPart(mesh.floors,batch.first,batch.count,rgb(finishes[batch.finish] || "#d4caba"),{concrete:batch.finish==="takiConcrete"});
  }
  for (const part of [mesh.cull, mesh.thin, mesh.screen, doors.solid]) addPart(part,0,part.count);
  const terrain=createSiteGround();
  addPart(terrain.surface,0,terrain.surface.count);
  addPart(terrain.filler,0,terrain.filler.count,null,{unlit:true});
  const soilStart=faces.length;
  addPart(terrain.soil,0,terrain.soil.count,null,{unlit:true});
  const glassStart=faces.length;
  for (const part of [mesh.glass, doors.glass]) addPart(part,0,part.count,rgb("#a4c0c0"));
  const coordinates=ring=>ring.map(p=>p.map(v=>v.toFixed(3)).join(",")).join(" ");
  const {packed,key}=packTourDetails(fine.points,fine.faces);
  const baseFile=previewPly(points,faces,[
    "tour_details "+key,
    "position unit: 2 millimetres","ground_elevation_m "+base,
    "glass_faces "+glassStart+" "+(faces.length-glassStart),
    "site_soil_faces "+soilStart+" "+(glassStart-soilStart),
    "site_rim "+coordinates(terrain.rim),
  ]);
  for (const payload of [baseFile,packed]) {
    if (payload.length>2*1024*1024) throw new Error("Taki Plaza exceeds offline cache limit: "+payload.length);
  }
  writeFileSync(target+"/details.bin",packed);
  writeFileSync(target+"/plaza.ply.gz",baseFile);
  console.log("Eye-level additions:",fine.points.length,"vertices,",fine.faces.length,"triangles,",packed.length,"bytes");
  const bytes=baseFile.length;
  const stair=dem.slopes.find(s=>s.f.id===outdoorStair);
  console.log("Plaza model:", points.length, "vertices,", faces.length, "triangles; 1F datum", base.toFixed(2),
    "m; outdoor stair landings relative to 1F", stair.elev.map(z=>(z-base).toFixed(2)).join(", "), "m;", bytes,"bytes");
}
function previewPly(points,faces,comments) {
  const wide=points.length>65535;
  const header=Buffer.from(["ply","format binary_little_endian 1.0",...comments.map(s=>"comment "+s),
    "element vertex "+points.length,"property short x","property short y","property short z",
    "property uchar red","property uchar green","property uchar blue",
    "element face "+faces.length,"property list uchar "+(wide?"uint":"ushort")+" vertex_indices","end_header",""].join("\n"));
  const data=Buffer.alloc(points.length*9+faces.length*(wide?13:7));
  let offset=0;
  for(const [x,y,z,r,g,b] of points){
    for(const n of [x,y,z]) { data.writeInt16LE(n,offset); offset+=2; }
    data[offset++]=r; data[offset++]=g; data[offset++]=b;
  }
  for(const face of faces){
    data[offset++]=3;
    for(const i of face){
      if(wide){data.writeUInt32LE(i,offset);offset+=4;} else {data.writeUInt16LE(i,offset);offset+=2;}
    }
  }
  return gzipSync(Buffer.concat([header,data]),{level:9});
}
writePlaza();
