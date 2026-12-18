/**
 * Real GSI 5m Laser DEM Terrain Engine
 * - Builds high-res metric elevation mesh with bilinear sampling
 * - Synthesizes 2048x2048 campus ground albedo map from real OSM roads, paths,
 *   campus boundaries, wood deck, athletic track, tennis courts, and lawns
 * - Injects custom GLSL for crisp fwidth() elevation contours, seasonal ground
 *   modulation, and smooth Underground X-Ray transparency cutout
 */
import * as THREE from 'three';

export class TerrainSystem {
  constructor(scene, terrainData, campusData) {
    this.data = terrainData;
    this.campusData = campusData;
    this.world = terrainData.world;
    this.baseElevation = terrainData.baseElevation;
    this.gridW = this.world.gridW;
    this.gridH = this.world.gridH;
    this.spanX = this.world.maxX - this.world.minX;
    this.spanZ = this.world.maxZ - this.world.minZ;

    // Unpack heights in local meters (Y = realElev - baseElevation)
    this.heights = new Float32Array(terrainData.heightsInt.length);
    for (let i = 0; i < terrainData.heightsInt.length; i++) {
      this.heights[i] = terrainData.heightsInt[i] * 0.01;
    }

    this.shaderUniforms = {
      uContours: { value: 0.0 },
      uBaseElev: { value: this.baseElevation },
      uXray: { value: 0.0 },
      uSeasonTint: { value: new THREE.Vector3(1.0, 1.0, 1.0) },
      uSnowAmount: { value: 0.0 },
      uTime: { value: 0.0 },
    };

    this.mesh = this.buildTerrainMesh();
    scene.add(this.mesh);

    // Subtle dark architectural base plinth skirt around the map perimeter
    this.skirt = this.buildMapSkirt();
    scene.add(this.skirt);
  }

  sampleY(x, z) {
    const u = ((x - this.world.minX) / this.spanX) * (this.gridW - 1);
    const v = ((z - this.world.minZ) / this.spanZ) * (this.gridH - 1);
    const x0 = Math.max(0, Math.min(this.gridW - 2, Math.floor(u)));
    const y0 = Math.max(0, Math.min(this.gridH - 2, Math.floor(v)));
    const fx = Math.max(0, Math.min(1, u - x0));
    const fy = Math.max(0, Math.min(1, v - y0));
    const h00 = this.heights[y0 * this.gridW + x0];
    const h10 = this.heights[y0 * this.gridW + x0 + 1];
    const h01 = this.heights[(y0 + 1) * this.gridW + x0];
    const h11 = this.heights[(y0 + 1) * this.gridW + x0 + 1];
    return (h00 * (1 - fx) + h10 * fx) * (1 - fy) + (h01 * (1 - fx) + h11 * fx) * fy;
  }

  sampleRealElevation(x, z) {
    return this.baseElevation + this.sampleY(x, z);
  }

  worldToCanvas(x, z, size) {
    return [
      ((x - this.world.minX) / this.spanX) * size,
      ((z - this.world.minZ) / this.spanZ) * size,
    ];
  }

  buildSurfaceTexture() {
    const S = 2048;
    const canvas = document.createElement('canvas');
    canvas.width = S;
    canvas.height = S;
    const ctx = canvas.getContext('2d');

    // 1. Clean architectural urban base ground (subtle warm-cool residential backdrop)
    ctx.fillStyle = '#c8ccd0';
    ctx.fillRect(0, 0, S, S);

    // Subtle surface grain
    ctx.fillStyle = 'rgba(0,0,0,0.025)';
    for (let i = 0; i < 4500; i++) {
      const gx = (i * 7919) % S;
      const gy = (i * 6271) % S;
      ctx.fillRect(gx, gy, 3, 3);
    }

    const drawPoly = (poly, fill, stroke = null, lw = 2) => {
      if (!poly || poly.length < 3) return;
      ctx.beginPath();
      const [x0, y0] = this.worldToCanvas(poly[0][0], poly[0][1], S);
      ctx.moveTo(x0, y0);
      for (let i = 1; i < poly.length; i++) {
        const [px, py] = this.worldToCanvas(poly[i][0], poly[i][1], S);
        ctx.lineTo(px, py);
      }
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    };

    // 2. University Campus Grounds (warm green-tinted landscaped terrain)
    for (const ring of this.campusData.uniBoundary) {
      drawPoly(ring, '#8ba878', '#5e7a52', 3);
    }

    // 3. Parks, Lawns, Woods, Sports Grounds
    for (const g of this.campusData.grounds) {
      if (g.kind === 'green') {
        drawPoly(g.polygon, g.inCampus ? '#6b9459' : '#7b9c6e');
      } else if (g.kind === 'pitch') {
        drawPoly(g.polygon, '#b3956f', '#8e7454', 2);
      } else if (g.kind === 'track') {
        drawPoly(g.polygon, '#b85b46', '#e8d8cc', 2.5);
        // Inner grass field of athletic track
        const cx = g.polygon.reduce((a, p) => a + p[0], 0) / g.polygon.length;
        const cz = g.polygon.reduce((a, p) => a + p[1], 0) / g.polygon.length;
        const shrunk = g.polygon.map(([px, pz]) => [cx + (px - cx) * 0.72, cz + (pz - cz) * 0.72]);
        drawPoly(shrunk, '#669652', '#f1f5f9', 1.5);
      } else if (g.kind === 'tennis') {
        drawPoly(g.polygon, '#3b7a62', '#e2e8f0', 2);
      } else if (g.kind === 'pool') {
        drawPoly(g.polygon, '#3898c8', '#cbd5e1', 2);
      }
    }

    // 4. Iconic Main Building Front Lawn & Wood Deck (precisely aligned with Main Bldg 7.8° axis)
    const lawnPoly = [
      [18, -74], [86, -83], [96, -6], [28, 3],
    ];
    drawPoly(lawnPoly, '#6a9d56', '#8ab873', 2);

    // Main Building Front Wood Deck Terrace facing the central clock tower
    const deckPoly = [
      [42, -38], [76, -43], [80, -16], [46, -11],
    ];
    drawPoly(deckPoly, '#b58454', '#7c5633', 2);

    // 5. Roads, Campus Promenades, Footways & Steps
    const roadOrder = ['major', 'arterial', 'street', 'campus_road', 'promenade', 'footway', 'steps'];
    const roadStyles = {
      major:       { color: '#555d68', border: '#87909c', px: 16 },
      arterial:    { color: '#616a75', border: '#949ca8', px: 12 },
      street:      { color: '#78818c', border: null, px: 7.5 },
      campus_road: { color: '#9ea5ae', border: '#cbd2da', px: 7.5 },
      promenade:   { color: '#cbc4b6', border: '#a89f91', px: 10 },
      footway:     { color: '#c4bfb3', border: null, px: 4.5 },
      steps:       { color: '#d4be98', border: '#8c724d', px: 5.5, dash: [3, 3] },
    };

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const kind of roadOrder) {
      const st = roadStyles[kind];
      const list = this.campusData.roads.filter((r) => r.kind === kind);
      for (const r of list) {
        ctx.beginPath();
        const [x0, y0] = this.worldToCanvas(r.pts[0][0], r.pts[0][1], S);
        ctx.moveTo(x0, y0);
        for (let i = 1; i < r.pts.length; i++) {
          const [px, py] = this.worldToCanvas(r.pts[i][0], r.pts[i][1], S);
          ctx.lineTo(px, py);
        }
        if (st.border) {
          ctx.setLineDash([]);
          ctx.strokeStyle = st.border;
          ctx.lineWidth = st.px + 2.5;
          ctx.stroke();
        }
        ctx.setLineDash(st.dash || []);
        ctx.strokeStyle = st.color;
        ctx.lineWidth = st.px;
        ctx.stroke();

        // Center road lane markings on major avenues
        if (kind === 'major') {
          ctx.setLineDash([12, 10]);
          ctx.strokeStyle = 'rgba(255,255,255,0.55)';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      }
    }
    ctx.setLineDash([]);

    // 6. Surface Rail Ballast Bed
    for (const rail of this.campusData.rails) {
      if (rail.tunnel) continue;
      ctx.beginPath();
      const [x0, y0] = this.worldToCanvas(rail.pts[0][0], rail.pts[0][1], S);
      ctx.moveTo(x0, y0);
      for (let i = 1; i < rail.pts.length; i++) {
        const [px, py] = this.worldToCanvas(rail.pts[i][0], rail.pts[i][1], S);
        ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#6c6862';
      ctx.lineWidth = 11;
      ctx.stroke();
    }

    // 7. Ookayama Station Square & Main Gate Ceremonial Plaza
    drawPoly([[134, -220], [186, -230], [198, -196], [148, -184]], '#cfc9bc', '#a8a092', 2);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 12;
    tex.needsUpdate = true;
    return tex;
  }

  buildTerrainMesh() {
    const geo = new THREE.PlaneGeometry(this.spanX, this.spanZ, this.gridW - 1, this.gridH - 1);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const cx = (this.world.minX + this.world.maxX) * 0.5;
    const cz = (this.world.minZ + this.world.maxZ) * 0.5;

    for (let i = 0; i < pos.count; i++) {
      const ix = i % this.gridW;
      const iy = Math.floor(i / this.gridW);
      const y = this.heights[iy * this.gridW + ix];
      pos.setXYZ(i, pos.getX(i) + cx, y, pos.getZ(i) + cz);
    }
    geo.computeVertexNormals();

    const surfaceTex = this.buildSurfaceTexture();
    const mat = new THREE.MeshStandardMaterial({
      map: surfaceTex,
      roughness: 0.92,
      metalness: 0.02,
      transparent: false,
      depthWrite: true,
    });
    this.terrainMaterial = mat;

    const uniforms = this.shaderUniforms;
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
           varying vec3 vTerrainWorldPos;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           vTerrainWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
           varying vec3 vTerrainWorldPos;
           uniform float uContours;
           uniform float uBaseElev;
           uniform float uXray;
           uniform vec3 uSeasonTint;
           uniform float uSnowAmount;
           uniform float uTime;`
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           // Seasonal ground modulation (affects greenery naturally)
           float greenMask = smoothstep(0.02, 0.14, diffuseColor.g - max(diffuseColor.r, diffuseColor.b) * 0.92);
           diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * uSeasonTint, greenMask * 0.85);
           // Subtle winter frost/snow dust on open lawns & hills
           if (uSnowAmount > 0.01) {
             float noise = fract(sin(dot(floor(vTerrainWorldPos.xz * 0.6), vec2(12.9898, 78.233))) * 43758.5453);
             float snowM = uSnowAmount * (0.45 + 0.55 * greenMask) * (0.7 + 0.3 * noise);
             diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.90, 0.94, 0.99), snowM * 0.72);
           }

           // Real-time GSI 5m DEM Topographic Contour Overlay (fwidth anti-aliased)
           if (uContours > 0.01) {
             float elev = vTerrainWorldPos.y + uBaseElev;
             float elevNorm = clamp((elev - 14.0) / 26.0, 0.0, 1.0);
             // Hypsometric elevation tint: valley teal -> mid emerald -> plateau amber-gold
             vec3 hypso = mix(
               mix(vec3(0.14, 0.56, 0.78), vec3(0.22, 0.74, 0.48), smoothstep(0.0, 0.55, elevNorm)),
               vec3(0.94, 0.62, 0.24),
               smoothstep(0.5, 1.0, elevNorm)
             );
             diffuseColor.rgb = mix(diffuseColor.rgb, hypso, uContours * 0.34);

             // 1m minor contours & 5m major contours
             float f1 = abs(fract(elev - 0.5) - 0.5) / max(fwidth(elev), 0.02);
             float line1 = 1.0 - smoothstep(0.0, 1.4, f1);
             float f5 = abs(fract(elev * 0.2 - 0.5) - 0.5) / max(fwidth(elev * 0.2), 0.008);
             float line5 = 1.0 - smoothstep(0.0, 1.8, f5);
             diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.06, 0.20, 0.34), line1 * uContours * 0.45);
             diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.98, 0.95, 0.72), line5 * uContours * 0.88);
           }

           // Underground X-Ray Cutout Window around Taki Plaza, Library & Ookayama Station
           if (uXray > 0.01) {
             vec2 p = vTerrainWorldPos.xz;
             float dEastHub = length((p - vec2(145.0, -195.0)) * vec2(0.75, 0.62));
             float dRail = length((p - vec2(65.0, -245.0)) * vec2(0.32, 1.1));
             float cut = max(1.0 - smoothstep(95.0, 175.0, dEastHub), 1.0 - smoothstep(55.0, 120.0, dRail));
             float gridX = abs(fract(p.x * 0.1 - 0.5) - 0.5) / max(fwidth(p.x * 0.1), 0.01);
             float gridZ = abs(fract(p.y * 0.1 - 0.5) - 0.5) / max(fwidth(p.y * 0.1), 0.01);
             float grid = 1.0 - min(smoothstep(0.0, 1.4, gridX), smoothstep(0.0, 1.4, gridZ));
             diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.07, 0.26, 0.48) + vec3(0.18, 0.72, 1.0) * grid * 0.55, cut * uXray * 0.82);
             diffuseColor.a = mix(1.0, 0.18 + grid * 0.36, cut * uXray);
           }
          `
        );
    };

    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    mesh.name = 'terrain';
    return mesh;
  }

  buildMapSkirt() {
    // Sleek dark slate plinth enclosing terrain edges down to Y = -18m
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: '#111a2b',
      roughness: 0.9,
      metalness: 0.1,
    });
    const baseY = -18;
    const makeWall = (pts) => {
      const verts = [];
      const indices = [];
      for (let i = 0; i < pts.length; i++) {
        const [x, z] = pts[i];
        const topY = this.sampleY(x, z);
        verts.push(x, topY, z, x, baseY, z);
        if (i < pts.length - 1) {
          const b = i * 2;
          indices.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      g.setIndex(indices);
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat);
      m.material.side = THREE.DoubleSide;
      return m;
    };

    const N = 64;
    const { minX, maxX, minZ, maxZ } = this.world;
    const north = [], south = [], east = [], west = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      north.push([minX + t * this.spanX, minZ]);
      south.push([maxX - t * this.spanX, maxZ]);
      east.push([maxX, minZ + t * this.spanZ]);
      west.push([minX, maxZ - t * this.spanZ]);
    }
    group.add(makeWall(north), makeWall(south), makeWall(east), makeWall(west));
    return group;
  }

  setSeason(season) {
    if (season === 'spring') {
      this.shaderUniforms.uSeasonTint.value.set(1.06, 1.08, 0.98);
      this.shaderUniforms.uSnowAmount.value = 0.0;
    } else if (season === 'summer') {
      this.shaderUniforms.uSeasonTint.value.set(0.84, 1.12, 0.80);
      this.shaderUniforms.uSnowAmount.value = 0.0;
    } else if (season === 'autumn') {
      this.shaderUniforms.uSeasonTint.value.set(1.24, 0.96, 0.68);
      this.shaderUniforms.uSnowAmount.value = 0.0;
    } else {
      this.shaderUniforms.uSeasonTint.value.set(0.92, 0.90, 0.86);
      this.shaderUniforms.uSnowAmount.value = 0.85;
    }
  }

  setContours(enabled) {
    this.shaderUniforms.uContours.value = enabled ? 1.0 : 0.0;
  }

  setXray(value) {
    this.shaderUniforms.uXray.value = value;
    const needAlpha = value > 0.01;
    if (this.terrainMaterial && this.terrainMaterial.transparent !== needAlpha) {
      this.terrainMaterial.transparent = needAlpha;
      this.terrainMaterial.needsUpdate = true;
    }
  }
}
