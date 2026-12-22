// The renderer runs in a worker, or on the main thread on browsers without transferable canvases.
import { fillGrain, grainSize } from "./campus3dPromenadeGrain.js";
import { westTurf } from "./campus3dWestTurf.js";
import { plazaNotices, plazaNoticeStamp } from "./campus3dJunctionInk.js";
import { crossingWear } from "./campus3dCrossingWear.js";
import { patioGrain, patioPitch } from "./campus3dTakiPatioFinish.js";
export const TILE = 512;
const METRES = 40075016.686 * Math.cos(35.606 * Math.PI / 180);
const CELL = 128;
const repeat = { asphalt: 0.96, running: 0.84, herring: 0.84, granite: 1.28, plazaBlock: 2.4, blueTile: 1.2, groundcover: 0.92, aggregate: 0.8, grass: 3.2, basketweave: 0.8, roughStone: 0.48, deckComposite: 2.88, deckTimber: 3.12, rootBed: 0.86, apronConcrete: 0.64 };
const BOARDS_PER_STAMP = 12;
repeat.courtGravel = 4.8;
repeat.westGrass = 4.48;
repeat.westClay = 2.40;
repeat.memorialBrick = 2.40;
repeat.stationSetts = 1.6;
repeat.stationCourt = repeat.stationSetts;
repeat.junctionAsphalt = 4.16;
repeat.stationBorder = 1.2;
repeat.stationPorch = 2.4;
Object.assign(repeat, { paleCourse: 4.8, plazaField: 2.7, stoneCourse: 3.6 });
Object.assign(repeat,{forestFloor:11.8,artificialGrass:4.55,gardenPath:3.7,courtSand:3.11});
// Full stamp widths in metres; the workshop and the avenue use 100 × 200 mm blocks.
Object.assign(repeat, { gateAshlar: 3.072, walkBond: 2.448, avenueHerring: 2.4, clayHerring: 2.4, lawnBrick: 2.52, campusAsphalt: 3.2 });
Object.assign(repeat, { roseFlags: 1.8, exposedFlags: 2, arcadeBrick: 2.88, lightDeck: 2.4 });
export const isDeckPlank = name => name === "deckComposite" || name === "deckTimber" || name === "lightDeck";
export const pavingStampName = finish => isDeckPlank(finish) ? finish : finish.startsWith("paving/") ? finish.slice(7) : null;
const stamps = new Map();
repeat.takiSetts=repeat.takiHerring=patioPitch;

function canvas(size) {
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(size, size);
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return c;
}

// 湿った砂利と疎らな苔。周期境界を持つ砕石の粒を生成し、粒の上面と陰を別々に出す。
function courtyardGravel() {
  const size = TILE, cells = 110, c = canvas(size), ctx = c.getContext("2d");
  const out = ctx.createImageData(size,size), centers = new Float32Array(cells*cells*3);
  let seed = 1381;
  for (let k=0;k<centers.length;k++) {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    centers[k] = seed/4294967296;
  }
  const tau = 2*Math.PI;
  for (let y=0;y<size;y++) for(let x=0;x<size;x++) {
    const u=x/size, v=y/size, gx=u*cells, gy=v*cells, ix=Math.floor(gx), iy=Math.floor(gy);
    let first=Infinity, second=Infinity, stone=0, facet=0;
    for(let j=-1;j<=1;j++) for(let i=-1;i<=1;i++) {
      const k=3*(((iy+j+cells)%cells)*cells+(ix+i+cells)%cells);
      const dx=gx-(ix+i+.12+.76*centers[k]), dy=gy-(iy+j+.12+.76*centers[k+1]);
      const d=dx*dx+dy*dy;
      if(d<first) { second=first; first=d; stone=centers[k+2]; facet=dx+dy*.6; }
      else if(d<second) second=d;
    }
    const moss=Math.max(0,Math.min(1,.72*Math.sin(tau*(u+v))+.34*Math.cos(tau*(2*u-3*v))+.20*Math.sin(tau*(5*u+4*v)) + stone*.45));
    const tone=104 + stone*56 + (facet<-.16 ? 23 : -5) - (second-first<.075 ? 31 : 0);
    const i=(y*size+x)*4, fleck=stone>.62 ? .28 : .75, k=moss*fleck;
    out.data[i]=tone*(1-k)+(123+stone*28)*k;
    out.data[i+1]=(tone-.8)*(1-k)+(126+stone*28)*k;
    out.data[i+2]=(tone-3)*(1-k)+(81+stone*28)*k;
    out.data[i+3]=145;
  }
  ctx.putImageData(out,0,0);
  return c;
}

// Seamless coloured noise and fine surface grains. Spatial frequencies
// are powers of two so the mipmap chain remains periodic across tiles.
function landscapeGrain(name) {
  const c=canvas(TILE),ctx=c.getContext("2d");
  const im=ctx.createImageData(TILE,TILE);
  let state=19829;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const grid=n=>{
    const a=Float32Array.from({length:n*n},()=>random()-.5),mask=n-1;
    return (x,y)=>{
      const u=x*n/TILE,v=y*n/TILE, i=u|0,j=v|0;
      const x1=(i+1)&mask,y1=(j+1)&mask;
      const s=u-i,t=v-j;
      return (a[j*n+i]*(1-s)+a[j*n+x1]*s)*(1-t)+(a[y1*n+i]*(1-s)+a[y1*n+x1]*s)*t;
    };
  };
  const broad=grid(4),patch=grid(16),tufts=grid(64),grains=grid(128);
  const forest=name==="forestFloor",turf=name==="artificialGrass",path=name==="gardenPath";
  const carriage=name==="junctionAsphalt";
  for(let y=0;y<TILE;y++)for(let x=0;x<TILE;x++){
    const k=(y*TILE+x)*4;
    if(carriage){
      // The old public road shows pale aggregate in a dark fine matrix
      // at walking distance. Mip levels remove the grain across the road.
      const chip=random(),light=7*broad(x,y)+11*patch(x,y)+22*tufts(x,y)+45*grains(x,y)+
        143*(random()-.5)+(chip<.09 ? -35 : chip>.927 ? 75 : 0);
      im.data[k]=82+light;
      im.data[k+1]=88+light;
      im.data[k+2]=100+light;
      im.data[k+3]=155;
      continue;
    }
    const l=24*broad(x,y)+37*patch(x,y)+39*tufts(x,y)+38*grains(x,y);
    const seed=random(),spot=seed>.97?41:seed<.056?-39:0;
    const a=l+(random()-.5)*(forest?89:76)+spot;
    const dirt=forest?Math.max(0,patch(y,x)*1.68):0;
    const v=forest?[104+25*dirt,121-19*dirt,66-7*dirt]:turf?[94,135,96]:path?[147,137,119]:[120,135,139];
    const light=forest?.97:turf?.94:path?.85:.66;
    im.data[k]=v[0]+light*a;
    im.data[k+1]=v[1]+light*a;
    im.data[k+2]=v[2]+light*a;
    im.data[k+3]=forest?163:turf?125:path?136:87;
  }
  ctx.putImageData(im,0,0);
  return c;
}

// Cut stone. Use individual block positions and a 5–8 mm recessed joint,
// with a small change in grain direction and warmth between courses.
function flagstone(name) {
  const field=name==="plazaField", wide=name==="paleCourse";
  const c=canvas(TILE), ctx=c.getContext("2d");
  const im=ctx.createImageData(TILE,TILE);
  const nx=field?9:wide?4:6, ny=field?18:12;
  let state=9821;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const stones=Array.from({length:nx*ny},()=>[(random()-.5)*(field?97:48),(random()-.5)*11,random()*8]);
  const crack=TILE/repeat[name]*(field?.0042:.0057);
  for(let y=0;y<TILE;y++)for(let x=0;x<TILE;x++){
    const v=(y+.5)*ny/TILE,j=v|0;
    const u=(x+.5)*nx/TILE+(j%2)*.5,i=u|0;
    const [tone,warm,phase]=stones[j*nx+i%nx];
    const dx=(u-i)*TILE/nx,dy=(v-j)*TILE/ny;
    const d=Math.min(dx,dy,TILE/nx-dx,TILE/ny-dy)+.33*(random()-.5);
    const cut=d<crack?-64+26*d/crack:d<crack+.83?(Math.min(dx,dy)<crack+.83?14:-7):0;
    const vein=Math.sin(phase+.29*y+.066*x+Math.sin(.061*x))*4;
    const k=4*(y*TILE+x);
    const light=(field?151:wide?197:181)+tone+vein+cut+(random()-.5)*43;
    im.data[k]=light+4+warm;
    im.data[k+1]=light;
    im.data[k+2]=light-(field?2:5)-warm*.72;
    im.data[k+3]=field?165:145;
  }
  ctx.putImageData(im,0,0);
  return c;
}

async function fetchStamp(url) {
  if (typeof createImageBitmap === "function") {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Could not load " + url);
    return createImageBitmap(await response.blob());
  }
  const image=new Image();
  image.src=url;
  await image.decode();
  return image;
}
// Square quarry tiles on the bridges to W3 and the lecture halls.
// w23ent11-2, w23ent11-4 and w5ent1-6-1. Sixteen estimated 150 mm
// modules in a 2.4 m repeat. Each joint has a bevel and a mortar core.
function westClay(){
  const c=canvas(256),ctx=c.getContext("2d"),pixels=ctx.createImageData(256,256);
  let seed=3127;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
    const shade=(rand()-.5)*19,amber=(rand()-.5)*6;
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      const d=4*((i*16+y)*256+j*16+x);
      const noise=(rand()-.5)*16;
      const q=noise+shade+(x===1||y===1?9:x===15||y===15?-9:0);
      const joint=x===0||y===0;
      pixels.data[d]=joint?86+noise:166+q+amber;
      pixels.data[d+1]=joint?74+noise:109+q-amber;
      pixels.data[d+2]=joint?67+noise:89+q;
      pixels.data[d+3]=255;
    }
  }
  ctx.putImageData(pixels,0,0);
  return c;
}

async function loadStamp(name) {
  const url = "/map-3d/paving/";
  let image;
  const size=grainSize(name);
  if (size) {
    // Precomputed by scripts/generate-campus-openair.mjs. Retain the same
    // deterministic fallback for an offline or older asset cache.
    try { image=await fetchStamp(url+"openair/"+name+".png"); }
    catch {
      image=canvas(size);
      const ctx=image.getContext("2d"), pixels=ctx.createImageData(size,size);
      fillGrain(name,pixels.data);
      ctx.putImageData(pixels,0,0);
    }
  } else if(name==="takiSetts" || name==="takiHerring"){
    image=canvas(TILE);
    patioGrain(image.getContext("2d"),TILE,name==="takiHerring");
  } else if (name === "westClay") image = westClay();
  else if(name==="stationNotice"){
    image=canvas(TILE);
    plazaNoticeStamp(image.getContext("2d"),TILE);
  }
  else if (name === "courtGravel") image = courtyardGravel();
  else if (["forestFloor","artificialGrass","gardenPath","courtSand","junctionAsphalt"].includes(name)) image=landscapeGrain(name);
  else if (["stationSetts","stationCourt","stationPorch","stationBorder"].includes(name)) image=stationSetts(name);
  else if (["paleCourse","plazaField","stoneCourse"].includes(name)) image=flagstone(name);
  else image=await fetchStamp(url+name+".png");
  const levels = [image];
  for (let size = image.width / 2; size >= 1; size /= 2) {
    const c = canvas(size);
    c.getContext("2d").drawImage(levels.at(-1), 0, 0, size, size);
    levels.push(c);
  }
  return levels;
}

// Eight 20 cm aggregate blocks, 15 cm ivory edging or 30 cm porch tiles.
// The darker perimeter is the single course framing each plaza panel.
function stationSetts(name) {
  const court=name==="stationCourt",plaza=name==="stationSetts" || court, pale=name==="stationBorder";
  const c = canvas(TILE), ctx = c.getContext("2d"), pixels = ctx.createImageData(TILE,TILE);
  const pitch = TILE / 8;
  let seed = 719;
  const random = () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296);
  const stone = Array.from({length:64},(_,i) => {
    const rim=i%8===0 || i<8;
    // The entrance square is fine grey aggregate. Its border course is
    // slightly darker but does not read as a contrasting chequerboard.
    if(court)return [(rim?105:110)+(random()-.44)*8,.074+random()*.443];
    const warm=plaza ? (rim?0:random()*1.46) : pale ? .7 : 1.82;
    const light=plaza ? (rim?96:113) : pale ? 212 : 139;
    return [light+(random()-.44)*(plaza?18:13),warm];
  });
  for (let y=0;y<TILE;y++) for (let x=0;x<TILE;x++) {
    const sx=x%pitch, sy=y%pitch, edge=Math.min(sx,sy,pitch-1-sx,pitch-1-sy);
    const [block,warm]=stone[(y/pitch|0)*8+(x/pitch|0)];
    const fleck=random(), grit=(plaza?1:.41)*(43*(random()-.5)+(fleck>.935?28:fleck<.072?-28:0));
    const tone=edge===0 ? block-(pale?54:39)+grit*.5 : block+grit+(sx===1||sy===1?7:0);
    const i=(y*TILE+x)*4;
    pixels.data[i]=tone+warm*9; pixels.data[i+1]=tone-.5; pixels.data[i+2]=tone-2-warm*8;
    pixels.data[i+3]=plaza?208:226;
  }
  ctx.putImageData(pixels,0,0);
  return c;
}

function stamp(name) {
  if (!stamps.has(name)) stamps.set(name, loadStamp(name).catch(error => { stamps.delete(name); throw error; }));
  return stamps.get(name);
}

// The raised wooden lip uses the same image, world origin and board pitch as the surface below it.
export async function deckStampPixels(name) {
  const [image] = await stamp(name);
  const c = canvas(image.width), ctx = c.getContext("2d");
  ctx.drawImage(image, 0, 0);
  const { data } = ctx.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3] / 255;
    data[i] *= a; data[i + 1] *= a; data[i + 2] *= a;
  }
  return { size: c.width, data };
}

function project([lng, lat]) {
  return [(lng + 180) / 360, (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2];
}
const origin = project([139.6835, 35.6048]);
function metres(point) {
  const [u,v]=project(point);
  return [(u-origin[0])*METRES,(v-origin[1])*METRES];
}
export function pavingUV(name, bearing, width) {
  const angle = (bearing - 90) * Math.PI / 180, cs = Math.cos(angle), sn = Math.sin(angle);
  const across = width ? width * BOARDS_PER_STAMP : repeat[name];
  return point => {
    const [u, v] = project(point);
    const x = (u - origin[0]) * METRES, y = (v - origin[1]) * METRES;
    return [(cs * x + sn * y) / repeat[name], (-sn * x + cs * y) / across];
  };
}
export const deckUV = (name, [width, bearing]) => pavingUV(name, bearing, width);

function cells(left, top, right, bottom, visit) {
  for (let col = Math.floor(left / CELL); col <= Math.floor(right / CELL); col++) {
    for (let row = Math.floor(top / CELL); row <= Math.floor(bottom / CELL); row++) visit(col + "/" + row);
  }
}

// Safari and every iPhone browser (WebKit) upload a 2D canvas ImageBitmap to WebGL with straight
// (unpremultiplied) colours, while MapLibre blends tiles as premultiplied. Light, mostly transparent
// paving texels (40-50 % of most stamps) then add almost pure white, and on iPhones the ground turned
// into white speckle (2026-11-26). On WebKit the tiles leave the canvas as getImageData pixels, which
// mean the same thing in every browser, and MapLibre premultiplies them itself before uploading.
const agent = typeof navigator === "undefined" ? "" : navigator.userAgent || "";
export const rawPixelTiles = typeof ImageData !== "undefined" && typeof ImageBitmap !== "undefined" &&
  (/\b(iPad|iPhone|iPod)\b/.test(agent) || (/Safari/.test(agent) && !/Chrome|Chromium|Android/.test(agent)));
export const tileContextOptions = rawPixelTiles ? { willReadFrequently: true } : undefined;

// MapLibre 5.24's image request passes only ImageBitmap and HTMLImageElement objects through to the
// raster source, and Texture.update treats anything with a `data` field as raw pixels: it
// premultiplies them in JavaScript and uploads them with UNPACK_PREMULTIPLY_ALPHA off. A record with
// ImageBitmap as its prototype carries the pixels along that path. MapLibre never calls its methods.
export function tileImage(snapshot) {
  if (typeof ImageData === "undefined" || !(snapshot instanceof ImageData)) return snapshot;
  return Object.create(ImageBitmap.prototype, {
    width: { value: snapshot.width }, height: { value: snapshot.height }, data: { value: snapshot.data },
  });
}

export async function tileSnapshot(c) {
  if (rawPixelTiles) return c.getContext("2d", tileContextOptions).getImageData(0, 0, c.width, c.height);
  if (c.transferToImageBitmap) return c.transferToImageBitmap();
  if (typeof createImageBitmap === "function") return createImageBitmap(c);
  const blob = await new Promise(resolve => c.toBlob(resolve, "image/png"));
  return blob.arrayBuffer();
}

export function pavingTiles(collection) {
  const index = new Map();
  const markings=collection.stripes?.length ? crossingWear(collection.stripes,metres,canvas) : null;
  let order = 0;
  for (const { geometry, properties } of collection.features) {
    const polys = geometry.type === "MultiPolygon" ? geometry.coordinates : [geometry.coordinates];
    for (const poly of polys) {
      let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
      let angle = 0, longest = 0;
      let path = new Path2D(), base;
      for (const [ringIndex, ring] of [...poly, ...(properties.pavingHoles || [])].entries()) {
        // The fill still covers earlier materials inside buildings with an unknown floor finish.
        if (ringIndex === poly.length) { base = path; path = new Path2D(base); }
        let lastX, lastY;
        for (const [i, point] of ring.entries()) {
          const [u, v] = project(point);
          const x = (u - origin[0]) * METRES, y = (v - origin[1]) * METRES;
          if (i) path.lineTo(x, y);
          else path.moveTo(x, y);
          if (ringIndex === 0) {
            left = Math.min(left, x); top = Math.min(top, y);
            right = Math.max(right, x); bottom = Math.max(bottom, y);
            const length = (x - lastX) ** 2 + (y - lastY) ** 2;
            if (length > longest) { longest = length; angle = Math.atan2(y - lastY, x - lastX); }
          }
          lastX = x; lastY = y;
        }
        path.closePath();
      }
      if (Number.isFinite(properties.pavingBearing)) angle = (properties.pavingBearing - 90) * Math.PI / 180;
      const name = properties.junctionCarriage ? "junctionAsphalt" :
        properties.stationNotices ? "stationCourt" : properties.paving==="grass" && properties.westLawn?.frame ?
        "westGrass" : properties.paving;
      const across = properties.pavingBoardWidth * BOARDS_PER_STAMP || repeat[name];
      const shape = { order: order++, path, base: base || path, left, top, right, bottom, name, angle, across };
      if(name==="westGrass")shape.wear=westTurf(properties.westLawn,metres);
      if(name==="stationCourt")shape.notices=properties.stationNotices.map(metres);
      cells(left, top, right, bottom, key => {
        if (!index.has(key)) index.set(key, []);
        index.get(key).push(shape);
      });
    }
  }
  // Request only the finishes of visible tiles below. Decoding every
  // campus material and all its mip levels here used to delay the first
  // walk, even for a courtyard on the opposite side of the campus.
  const c = canvas(TILE), ctx = c.getContext("2d", tileContextOptions);
  if (!ctx) throw new Error("2D paving canvas is unavailable");
  return async (z, x, y, signal) => {
    signal?.throwIfAborted?.();
    const n = 2 ** z, span = METRES / n, scale = TILE / span;
    const left = (x / n - origin[0]) * METRES, top = (y / n - origin[1]) * METRES;
    const right = left + span, bottom = top + span;
    const matches = new Set();
    cells(left, top, right, bottom, key => {
      for (const shape of index.get(key) || []) {
        if (shape.right >= left && shape.left <= right && shape.bottom >= top && shape.top <= bottom) matches.add(shape);
      }
    });
    const visible = [...matches].sort((a, b) => a.order - b.order);
    const materials = [...new Set(visible.map(shape => shape.name).filter(Boolean))];
    if (!materials.length) return null;
    if (materials.includes("grass") || materials.includes("westGrass")) materials.push("lawnPatches");
    const images = new Map(await Promise.all(materials.map(async name => [name, await stamp(name)])));
    if (signal?.aborted) throw new DOMException("Tile request aborted", "AbortError");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, TILE, TILE);
    ctx.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);
    let painted = false;
    const patterns = new Map();
    for (const { path, base, name, angle, across, wear, notices } of visible) {
      if (painted) {
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = "#000";
        ctx.fill(base, "evenodd");
        ctx.globalCompositeOperation = "source-over";
      }
      if (!name) continue;
      const key = name + "/" + angle + "/" + across;
      let pattern = patterns.get(key);
      if (!pattern) {
        const levels = images.get(name), period = repeat[name];
        const pixels = scale * Math.min(period, across);
        const level = Math.max(0, Math.min(levels.length - 1, Math.floor(Math.log2(levels[0].width / pixels))));
        const image = levels[level], ux = period / image.width, uy = across / image.height;
        const cs = Math.cos(angle), sn = Math.sin(angle);
        pattern = ctx.createPattern(image, "repeat");
        pattern.setTransform(new DOMMatrix([cs * ux, sn * ux, -sn * uy, cs * uy, 0, 0]));
        patterns.set(key, pattern);
      }
      if(wear)wear(ctx,path,left,top,right,bottom);
      ctx.fillStyle = pattern;
      ctx.fill(path, "evenodd");
      if(notices && scale>8)plazaNotices(ctx,path,notices,left,top,right,bottom);
      if (name === "grass" || name==="westGrass") {
        // Larger-scale moisture variation anchored in metres. It crosses
        // adjacent tile edges without importing photographed shadows.
        let macro=patterns.get("lawnPatches");
        if(!macro){
          const patch=images.get("lawnPatches")[0], step=46/patch.width;
          macro=ctx.createPattern(patch,"repeat");
          macro.setTransform(new DOMMatrix([step,.34*step,-.24*step,step,0,0]));
          patterns.set("lawnPatches",macro);
        }
        ctx.fillStyle=macro;
        ctx.fill(path,"evenodd");
      }
      painted = true;
    }
    if(markings)markings(ctx,left,top,right,bottom,scale);
    return tileSnapshot(c);
  };
}

export function emptyPavingTile() {
  const c = canvas(1);
  c.getContext("2d", tileContextOptions).clearRect(0, 0, 1, 1);
  return tileSnapshot(c);
}
