/**
 * Procedural PBR Architectural Texture & Material Synthesizer
 * Generates albedo, roughness, bump, and night-time emissive window maps
 * completely in-memory with zero external image dependencies.
 */
import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFacadeSet(config) {
  const W = 512;
  const H = 512;
  const rand = mulberry32(config.seed || 42);

  const albedoC = makeCanvas(W, H);
  const aCtx = albedoC.getContext('2d');

  const emissiveC = makeCanvas(W, H);
  const eCtx = emissiveC.getContext('2d');
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, W, H);

  const roughC = makeCanvas(W, H);
  const rCtx = roughC.getContext('2d');
  rCtx.fillStyle = config.wallRough || '#c8c8c8';
  rCtx.fillRect(0, 0, W, H);

  // Base wall color
  aCtx.fillStyle = config.wallBase;
  aCtx.fillRect(0, 0, W, H);

  // Wall surface micro-texture (tiles, stone panels, concrete formwork, metal panels, solar grid)
  if (config.pattern === 'scratch-tile') {
    // 1934 Main Building / West 1 warm scratch brick tiles
    const tileH = 12;
    const tileW = 28;
    for (let y = 0; y < H; y += tileH) {
      const offset = ((y / tileH) % 2) * (tileW * 0.5);
      for (let x = -tileW; x < W + tileW; x += tileW) {
        const shade = (rand() - 0.5) * 18;
        const r = Math.min(255, Math.max(0, 178 + shade));
        const g = Math.min(255, Math.max(0, 146 + shade * 0.85));
        const b = Math.min(255, Math.max(0, 108 + shade * 0.7));
        aCtx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
        aCtx.fillRect(x + offset + 1, y + 1, tileW - 2, tileH - 2);
      }
    }
    // Stone horizontal cornice bands per floor
    const rows = config.rows || 4;
    const rowH = H / rows;
    for (let r = 0; r < rows; r++) {
      aCtx.fillStyle = '#c8beae';
      aCtx.fillRect(0, r * rowH, W, 10);
      aCtx.fillStyle = 'rgba(0,0,0,0.16)';
      aCtx.fillRect(0, r * rowH + 10, W, 3);
    }
  } else if (config.pattern === 'solar-envelope') {
    // EEI Building dense blue-black photovoltaic panel grid with silver mullions
    aCtx.fillStyle = '#0b182e';
    aCtx.fillRect(0, 0, W, H);
    rCtx.fillStyle = '#303030';
    rCtx.fillRect(0, 0, W, H);
    const pw = 32, ph = 48;
    for (let y = 0; y < H; y += ph) {
      for (let x = 0; x < W; x += pw) {
        const grad = aCtx.createLinearGradient(x, y, x + pw, y + ph);
        const shift = (rand() - 0.5) * 14;
        grad.addColorStop(0, `rgb(${16 + shift | 0}, ${36 + shift | 0}, ${74 + shift | 0})`);
        grad.addColorStop(0.5, `rgb(${12 + shift | 0}, ${28 + shift | 0}, ${58 + shift | 0})`);
        grad.addColorStop(1, `rgb(${22 + shift | 0}, ${46 + shift | 0}, ${90 + shift | 0})`);
        aCtx.fillStyle = grad;
        aCtx.fillRect(x + 2, y + 2, pw - 4, ph - 4);
        // Subtle PV busbar lines
        aCtx.strokeStyle = 'rgba(120, 175, 240, 0.22)';
        aCtx.lineWidth = 1;
        aCtx.beginPath();
        aCtx.moveTo(x + pw * 0.5, y + 2);
        aCtx.lineTo(x + pw * 0.5, y + ph - 2);
        aCtx.stroke();
        // Silver aluminum frame
        aCtx.strokeStyle = '#6f859f';
        aCtx.lineWidth = 2;
        aCtx.strokeRect(x + 1, y + 1, pw - 2, ph - 2);
      }
    }
    // Horizontal glazed ribbon strips between solar arrays for interior lab glow
    for (let r = 0; r < 4; r++) {
      const sy = r * 128 + 94;
      aCtx.fillStyle = '#1d324d';
      aCtx.fillRect(0, sy, W, 24);
      for (let c = 0; c < 8; c++) {
        if (rand() > 0.35) {
          eCtx.fillStyle = rand() > 0.4 ? '#cfe8ff' : '#ffdca8';
          eCtx.fillRect(c * 64 + 4, sy + 3, 56, 18);
        }
      }
    }
  } else if (config.pattern === 'kuma-wood') {
    // Kengo Kuma vertical cedar wood louvers over warm glass
    aCtx.fillStyle = '#253240';
    aCtx.fillRect(0, 0, W, H);
    rCtx.fillStyle = '#383838';
    rCtx.fillRect(0, 0, W, H);
    // Warm interior glow behind glass
    for (let y = 0; y < H; y += 128) {
      for (let x = 0; x < W; x += 64) {
        if (rand() > 0.22) {
          eCtx.fillStyle = rand() > 0.3 ? '#ffcf88' : '#ffe3b3';
          eCtx.fillRect(x + 2, y + 14, 60, 100);
        }
      }
    }
    // Fine vertical wood louvers
    for (let x = 0; x < W; x += 12) {
      const shade = (rand() - 0.5) * 20;
      aCtx.fillStyle = `rgb(${178 + shade | 0}, ${134 + shade * 0.8 | 0}, ${86 + shade * 0.6 | 0})`;
      aCtx.fillRect(x, 0, 6, H);
      rCtx.fillStyle = '#b8b8b8';
      rCtx.fillRect(x, 0, 6, H);
      eCtx.fillStyle = '#000000';
      eCtx.fillRect(x, 0, 6, H);
    }
    // Slab floor plates
    for (let y = 0; y < H; y += 128) {
      aCtx.fillStyle = '#4c5560';
      aCtx.fillRect(0, y, W, 14);
      eCtx.fillStyle = '#000000';
      eCtx.fillRect(0, y, W, 14);
    }
  } else if (config.pattern === 'metal-panels') {
    // Centennial Hall anodized aluminum cladding + crisp black shadow joints
    const pw = 64, ph = 64;
    for (let y = 0; y < H; y += ph) {
      for (let x = 0; x < W; x += pw) {
        const s = (rand() - 0.5) * 14;
        aCtx.fillStyle = `rgb(${178 + s | 0}, ${184 + s | 0}, ${192 + s | 0})`;
        aCtx.fillRect(x + 1, y + 1, pw - 2, ph - 2);
        aCtx.strokeStyle = 'rgba(20, 28, 38, 0.45)';
        aCtx.lineWidth = 2;
        aCtx.strokeRect(x, y, pw, ph);
      }
    }
    rCtx.fillStyle = '#606060';
    rCtx.fillRect(0, 0, W, H);
  } else if (config.pattern === 'stone-panels') {
    const pw = 64, ph = 42;
    for (let y = 0; y < H; y += ph) {
      for (let x = 0; x < W; x += pw) {
        const s = (rand() - 0.5) * 10;
        const base = config.baseRGB || [214, 212, 206];
        aCtx.fillStyle = `rgb(${base[0] + s | 0}, ${base[1] + s | 0}, ${base[2] + s | 0})`;
        aCtx.fillRect(x + 1, y + 1, pw - 2, ph - 2);
      }
    }
  } else if (config.pattern === 'concrete-grid') {
    // Subtle Japanese campus concrete / tile grid
    const pw = 32, ph = 32;
    for (let y = 0; y < H; y += ph) {
      for (let x = 0; x < W; x += pw) {
        const s = (rand() - 0.5) * 9;
        const base = config.baseRGB || [198, 200, 202];
        aCtx.fillStyle = `rgb(${base[0] + s | 0}, ${base[1] + s | 0}, ${base[2] + s | 0})`;
        aCtx.fillRect(x, y, pw, ph);
      }
    }
    aCtx.strokeStyle = 'rgba(0,0,0,0.06)';
    aCtx.lineWidth = 1;
    for (let y = 0; y < H; y += 32) {
      aCtx.beginPath(); aCtx.moveTo(0, y); aCtx.lineTo(W, y); aCtx.stroke();
    }
  }

  // Draw Architectural Windows (for non-special patterns or overlays)
  if (config.windows) {
    const { cols, rows, marginX, marginTop, marginBottom, frameColor, glassTint, nightRatio, louver } = config.windows;
    const cellW = W / cols;
    const cellH = H / rows;

    for (let r = 0; r < rows; r++) {
      // Spandrel shadow line per floor
      aCtx.fillStyle = 'rgba(10, 18, 30, 0.14)';
      aCtx.fillRect(0, r * cellH, W, 4);

      for (let c = 0; c < cols; c++) {
        const wx = c * cellW + marginX;
        const wy = r * cellH + marginTop;
        const ww = cellW - marginX * 2;
        const wh = cellH - marginTop - marginBottom;

        // Window frame
        aCtx.fillStyle = frameColor || '#2c3645';
        aCtx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

        // Glass gradient simulating sky reflection & interior depth
        const gGrad = aCtx.createLinearGradient(wx, wy, wx, wy + wh);
        gGrad.addColorStop(0, glassTint?.[0] || '#243c5a');
        gGrad.addColorStop(0.55, glassTint?.[1] || '#1a2d46');
        gGrad.addColorStop(1, glassTint?.[2] || '#3a5574');
        aCtx.fillStyle = gGrad;
        aCtx.fillRect(wx, wy, ww, wh);

        // Subtle interior ceiling blind / depth band
        if (rand() > 0.55) {
          aCtx.fillStyle = 'rgba(210, 222, 238, 0.16)';
          aCtx.fillRect(wx + 2, wy + 2, ww - 4, wh * (0.2 + rand() * 0.25));
        }

        // Mullion crossbars
        aCtx.fillStyle = 'rgba(20, 28, 38, 0.55)';
        aCtx.fillRect(wx + ww * 0.5 - 1, wy, 2, wh);

        // Low roughness on glass for realistic sunlight specular reflection
        rCtx.fillStyle = '#242424';
        rCtx.fillRect(wx, wy, ww, wh);

        // Vertical louvers if specified (library, hospital, modern labs)
        if (louver) {
          aCtx.fillStyle = louver.color || '#cbd5e1';
          for (let lx = wx + 5; lx < wx + ww - 2; lx += louver.step || 10) {
            aCtx.fillRect(lx, wy, louver.width || 2, wh);
          }
        }

        // Night-time lit office / research laboratory windows
        const litChance = nightRatio ?? 0.36;
        if (rand() < litChance) {
          const isWarm = rand() < 0.62;
          const b = 0.55 + rand() * 0.45;
          const col = isWarm
            ? `rgb(${(255 * b) | 0}, ${(212 * b) | 0}, ${(142 * b) | 0})`
            : `rgb(${(198 * b) | 0}, ${(228 * b) | 0}, ${(255 * b) | 0})`;
          eCtx.fillStyle = col;
          eCtx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
          // Interior desk / floor silhouette inside lit window
          eCtx.fillStyle = 'rgba(0,0,0,0.28)';
          eCtx.fillRect(wx + 2, wy + wh * 0.68, ww - 4, wh * 0.3);
          eCtx.fillRect(wx + ww * 0.5 - 1, wy, 2, wh);
        }
      }
    }
  }

  return {
    map: finalizeTexture(albedoC, 1, 1, true),
    emissiveMap: finalizeTexture(emissiveC, 1, 1, true),
    roughnessMap: finalizeTexture(roughC, 1, 1, false),
  };
}

export class MaterialLibrary {
  constructor() {
    this.facadeMaterials = {};
    this.emissiveMaterials = [];
    this.roofMaterials = {};
    this.initMaterials();
  }

  initMaterials() {
    const specs = {
      'heritage-tile': {
        seed: 101,
        wallBase: '#b5936b',
        pattern: 'scratch-tile',
        rows: 4,
        wallRough: '#d8d8d8',
        metalness: 0.06,
        windows: {
          cols: 6, rows: 4, marginX: 14, marginTop: 22, marginBottom: 18,
          frameColor: '#4e3e2d',
          glassTint: ['#25394f', '#19293a', '#394f63'],
          nightRatio: 0.42,
        },
      },
      'shinohara-metal': {
        seed: 202,
        wallBase: '#b4bcc6',
        pattern: 'metal-panels',
        wallRough: '#585858',
        metalness: 0.52,
        windows: {
          cols: 4, rows: 4, marginX: 10, marginTop: 42, marginBottom: 44,
          frameColor: '#1b222c',
          glassTint: ['#121d2b', '#0d1520', '#23354a'],
          nightRatio: 0.38,
        },
      },
      'kuma-wood': {
        seed: 303,
        wallBase: '#8c6943',
        pattern: 'kuma-wood',
        wallRough: '#a8a8a8',
        metalness: 0.08,
      },
      'glass-louver': {
        seed: 404,
        wallBase: '#99aec2',
        pattern: 'stone-panels',
        baseRGB: [176, 192, 206],
        wallRough: '#444444',
        metalness: 0.25,
        windows: {
          cols: 4, rows: 3, marginX: 4, marginTop: 12, marginBottom: 10,
          frameColor: '#364659',
          glassTint: ['#3a6588', '#234563', '#5685a8'],
          nightRatio: 0.72,
          louver: { color: '#d8e3ed', step: 11, width: 2 },
        },
      },
      'solar-envelope': {
        seed: 505,
        wallBase: '#12243e',
        pattern: 'solar-envelope',
        wallRough: '#2e2e2e',
        metalness: 0.48,
      },
      'highrise-tech': {
        seed: 606,
        wallBase: '#cfd6df',
        pattern: 'stone-panels',
        baseRGB: [204, 211, 219],
        wallRough: '#9a9a9a',
        metalness: 0.18,
        windows: {
          cols: 6, rows: 5, marginX: 5, marginTop: 18, marginBottom: 14,
          frameColor: '#334155',
          glassTint: ['#254261', '#1a324d', '#43658a'],
          nightRatio: 0.48,
        },
      },
      'modern-glass': {
        seed: 707,
        wallBase: '#d4dce4',
        pattern: 'stone-panels',
        baseRGB: [216, 222, 228],
        wallRough: '#727272',
        metalness: 0.22,
        windows: {
          cols: 5, rows: 4, marginX: 5, marginTop: 14, marginBottom: 12,
          frameColor: '#2d3b4e',
          glassTint: ['#2e5375', '#1f3d59', '#4a7599'],
          nightRatio: 0.54,
          louver: { color: 'rgba(220,232,244,0.55)', step: 16, width: 2 },
        },
      },
      'modern-stone': {
        seed: 808,
        wallBase: '#d7d4cc',
        pattern: 'stone-panels',
        baseRGB: [215, 212, 204],
        wallRough: '#bcbcbc',
        metalness: 0.08,
        windows: {
          cols: 5, rows: 4, marginX: 11, marginTop: 20, marginBottom: 20,
          frameColor: '#3a4352',
          glassTint: ['#29435e', '#1b2f45', '#426080'],
          nightRatio: 0.35,
        },
      },
      'midcentury-modern': {
        seed: 909,
        wallBase: '#d8d2c6',
        pattern: 'concrete-grid',
        baseRGB: [218, 211, 198],
        wallRough: '#c8c8c8',
        metalness: 0.06,
        windows: {
          cols: 6, rows: 3, marginX: 12, marginTop: 28, marginBottom: 26,
          frameColor: '#4c463d',
          glassTint: ['#243a4f', '#182838', '#3c566e'],
          nightRatio: 0.38,
        },
      },
      'concrete-academic': {
        seed: 1010,
        wallBase: '#c9ccd0',
        pattern: 'concrete-grid',
        baseRGB: [204, 206, 209],
        wallRough: '#c6c6c6',
        metalness: 0.08,
        windows: {
          cols: 6, rows: 4, marginX: 6, marginTop: 20, marginBottom: 22,
          frameColor: '#3c4654',
          glassTint: ['#253d56', '#1b2e42', '#3d5873'],
          nightRatio: 0.38,
        },
      },
      'lab-industrial': {
        seed: 1111,
        wallBase: '#b8bec5',
        pattern: 'concrete-grid',
        baseRGB: [184, 190, 196],
        wallRough: '#d0d0d0',
        metalness: 0.14,
        windows: {
          cols: 5, rows: 3, marginX: 10, marginTop: 26, marginBottom: 26,
          frameColor: '#374151',
          glassTint: ['#273b4f', '#1b2a38', '#3f566b'],
          nightRatio: 0.32,
        },
      },
      'station-hospital': {
        seed: 1212,
        wallBase: '#e3e8ee',
        pattern: 'stone-panels',
        baseRGB: [228, 233, 238],
        wallRough: '#909090',
        metalness: 0.14,
        windows: {
          cols: 6, rows: 4, marginX: 4, marginTop: 18, marginBottom: 16,
          frameColor: '#475569',
          glassTint: ['#335c80', '#214260', '#5482a8'],
          nightRatio: 0.65,
          louver: { color: '#e2e8f0', step: 14, width: 2 },
        },
      },
      'sports-hall': {
        seed: 1313,
        wallBase: '#c7beb2',
        pattern: 'concrete-grid',
        baseRGB: [199, 190, 178],
        wallRough: '#c8c8c8',
        metalness: 0.1,
        windows: {
          cols: 5, rows: 2, marginX: 8, marginTop: 32, marginBottom: 96,
          frameColor: '#334155',
          glassTint: ['#2d4963', '#20364a', '#486a87'],
          nightRatio: 0.45,
        },
      },
    };

    for (const [key, cfg] of Object.entries(specs)) {
      const maps = createFacadeSet(cfg);
      const mat = new THREE.MeshStandardMaterial({
        map: maps.map,
        roughnessMap: maps.roughnessMap,
        emissiveMap: maps.emissiveMap,
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 0.0,
        roughness: 0.78,
        metalness: cfg.metalness ?? 0.1,
      });
      mat.userData.baseColor = new THREE.Color('#ffffff');
      mat.userData.style = key;
      this.facadeMaterials[key] = mat;
      this.emissiveMaterials.push(mat);
    }

    // Roof materials
    const roofCanvas = makeCanvas(256, 256);
    const rctx = roofCanvas.getContext('2d');
    rctx.fillStyle = '#8b929a';
    rctx.fillRect(0, 0, 256, 256);
    const rand = mulberry32(999);
    for (let y = 0; y < 256; y += 16) {
      for (let x = 0; x < 256; x += 16) {
        const s = (rand() - 0.5) * 14;
        rctx.fillStyle = `rgb(${140 + s | 0}, ${145 + s | 0}, ${152 + s | 0})`;
        rctx.fillRect(x, y, 16, 16);
      }
    }
    const roofTex = finalizeTexture(roofCanvas, 2, 2, true);

    this.roofMaterials = {
      default: new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.88, metalness: 0.08 }),
      heritage: new THREE.MeshStandardMaterial({ color: '#6b655c', map: roofTex, roughness: 0.85, metalness: 0.1 }),
      green: new THREE.MeshStandardMaterial({ color: '#4d7c47', roughness: 0.92, metalness: 0.02 }),
      metal: new THREE.MeshStandardMaterial({ color: '#b5bec9', roughness: 0.34, metalness: 0.65 }),
      solar: new THREE.MeshStandardMaterial({
        map: this.facadeMaterials['solar-envelope'].map,
        roughness: 0.28,
        metalness: 0.55,
      }),
      wood: new THREE.MeshStandardMaterial({ color: '#b08657', roughness: 0.82, metalness: 0.04 }),
    };

    // Wood deck procedural plank texture
    const deckC = makeCanvas(256, 256);
    const dctx = deckC.getContext('2d');
    dctx.fillStyle = '#9e744b';
    dctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 12) {
      const s = (rand() - 0.5) * 18;
      dctx.fillStyle = `rgb(${164 + s | 0}, ${120 + s * 0.8 | 0}, ${78 + s * 0.6 | 0})`;
      dctx.fillRect(0, y + 1, 256, 10);
      dctx.fillStyle = 'rgba(40, 24, 12, 0.45)';
      dctx.fillRect(0, y, 256, 1.5);
    }
    this.woodDeckTexture = finalizeTexture(deckC, 4, 4, true);
    this.roofMaterials.wood.map = this.woodDeckTexture;
  }

  getFacade(style) {
    return this.facadeMaterials[style] || this.facadeMaterials['concrete-academic'];
  }

  /** Clone per-building material with properly scaled UV repeat so floors match real height */
  createScaledFacade(style, perimeterM, heightM, levels) {
    const base = this.getFacade(style);
    const mat = base.clone();
    const repX = Math.max(1, Math.round(perimeterM / 22));
    const repY = Math.max(0.5, levels / 4);
    if (base.map) {
      mat.map = base.map.clone();
      mat.map.repeat.set(repX, repY);
      mat.map.needsUpdate = true;
    }
    if (base.emissiveMap) {
      mat.emissiveMap = base.emissiveMap.clone();
      mat.emissiveMap.repeat.set(repX, repY);
      mat.emissiveMap.needsUpdate = true;
    }
    if (base.roughnessMap) {
      mat.roughnessMap = base.roughnessMap.clone();
      mat.roughnessMap.repeat.set(repX, repY);
      mat.roughnessMap.needsUpdate = true;
    }
    mat.userData.baseColor = new THREE.Color('#ffffff');
    this.emissiveMaterials.push(mat);
    return mat;
  }

  setNightGlow(factor) {
    // factor: 0 (day) -> 1 (night)
    const intensity = Math.pow(factor, 1.35) * 1.45;
    for (const mat of this.emissiveMaterials) {
      mat.emissiveIntensity = intensity;
    }
  }
}
