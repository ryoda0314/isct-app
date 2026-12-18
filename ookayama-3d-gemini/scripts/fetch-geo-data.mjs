/**
 * Fetch real-world OpenStreetMap (Overpass API) geometries and
 * GSI (Geospatial Information Authority of Japan) 5m DEM elevation tiles
 * for Institute of Science Tokyo - Ookayama Campus.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../raw-geo');
fs.mkdirSync(OUT_DIR, { recursive: true });

const BBOX = {
  south: 35.6005,
  west: 139.6765,
  north: 35.6102,
  east: 139.6895,
};

const OVERPASS_QUERY = `
[out:json][timeout:60];
(
  way["building"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  relation["building"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  way["highway"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  way["railway"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  node["railway"="station"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  way["leisure"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  way["landuse"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  way["natural"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  node["natural"="tree"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  way["natural"="tree_row"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  node["barrier"="gate"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  node["entrance"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  way["amenity"="university"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
  relation["amenity"="university"](${BBOX.south},${BBOX.west},${BBOX.north},${BBOX.east});
);
out body;
>;
out skel qt;
`;

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

async function fetchOverpass() {
  const outPath = path.join(OUT_DIR, 'osm-ookayama.json');
  for (const url of OVERPASS_ENDPOINTS) {
    try {
      console.log(`Fetching OSM data from ${url} ...`);
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'ScienceTokyo3DMapBuilder/1.0',
        },
        body: 'data=' + encodeURIComponent(OVERPASS_QUERY),
      });
      if (!res.ok) {
        console.warn(`HTTP ${res.status} from ${url}`);
        continue;
      }
      const text = await res.text();
      if (!text.trim().startsWith('{')) {
        console.warn(`Unexpected non-JSON response from ${url}`);
        continue;
      }
      fs.writeFileSync(outPath, text, 'utf8');
      const parsed = JSON.parse(text);
      console.log(`Saved OSM data: ${parsed.elements?.length ?? 0} elements -> ${outPath}`);
      return true;
    } catch (err) {
      console.warn(`Failed ${url}:`, err.message);
    }
  }
  throw new Error('All Overpass API endpoints failed');
}

function latLonToTile(lat, lon, zoom) {
  const n = 2 ** zoom;
  const x = Math.floor(((lon + 180) / 360) * n);
  const latRad = (lat * Math.PI) / 180;
  const y = Math.floor(
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n
  );
  return { x, y };
}

async function fetchGSIDemTiles() {
  const zoom = 15;
  const nw = latLonToTile(BBOX.north, BBOX.west, zoom);
  const se = latLonToTile(BBOX.south, BBOX.east, zoom);
  console.log(`GSI DEM tile range z=${zoom}: x=${nw.x}..${se.x}, y=${nw.y}..${se.y}`);

  const tileMeta = [];
  const layers = ['dem5a_png', 'dem5b_png', 'dem_png'];

  for (let x = nw.x; x <= se.x; x++) {
    for (let y = nw.y; y <= se.y; y++) {
      let saved = false;
      for (const layer of layers) {
        const url = `https://cyberjapandata.gsi.go.jp/xyz/${layer}/${zoom}/${x}/${y}.png`;
        try {
          const res = await fetch(url, {
            headers: { 'User-Agent': 'ScienceTokyo3DMapBuilder/1.0' },
          });
          if (res.ok) {
            const buf = Buffer.from(await res.arrayBuffer());
            const filename = `dem_${zoom}_${x}_${y}.png`;
            fs.writeFileSync(path.join(OUT_DIR, filename), buf);
            tileMeta.push({ zoom, x, y, layer, filename });
            console.log(`Downloaded ${layer}/${zoom}/${x}/${y}.png (${buf.length} bytes)`);
            saved = true;
            break;
          }
        } catch (err) {
          console.warn(`Error fetching ${url}:`, err.message);
        }
      }
      if (!saved) {
        console.warn(`Could not download DEM tile ${zoom}/${x}/${y}`);
      }
    }
  }
  fs.writeFileSync(
    path.join(OUT_DIR, 'dem-tiles.json'),
    JSON.stringify({ bbox: BBOX, zoom, tiles: tileMeta }, null, 2)
  );
}

async function main() {
  await Promise.all([fetchOverpass(), fetchGSIDemTiles()]);
  console.log('Done fetching real geographic data!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
