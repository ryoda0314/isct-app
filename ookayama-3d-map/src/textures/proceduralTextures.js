/**
 * Zero-Asset Procedural PBR Texture Synthesizer
 * Generates crisp albedo, roughness/bump, and nocturnal window-emissive textures
 * entirely via offscreen HTML5 Canvas2D.
 */
import * as THREE from 'three';

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function makeTexture(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates paired Albedo + Emissive (Night Lab Lights) + Bump facade textures
 */
function buildFacadeSet(style) {
  const W = 512;
  const H = 512;
  const colC = createCanvas(W, H);
  const emC = createCanvas(W, H);
  const bmpC = createCanvas(W, H);

  const ctx = colC.getContext('2d');
  const ectx = emC.getContext('2d');
  const bctx = bmpC.getContext('2d');

  const rand = seededRand(style.length * 9137 + 17);

  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, W, H);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, W, H);

  if (style === 'historic_tile') {
    // 1930s Scratch-Tile (Main Building, West 1, Ishikawadai 2)
    ctx.fillStyle = '#c4a982';
    ctx.fillRect(0, 0, W, H);

    // Fine scratch-brick courses
    for (let y = 0; y < H; y += 8) {
      const offset = ((y / 8) % 2) * 14;
      for (let x = -14; x < W; x += 28) {
        const shade = Math.floor((rand() - 0.5) * 20);
        ctx.fillStyle = `rgb(${194 + shade}, ${166 + shade}, ${126 + shade})`;
        ctx.fillRect(x + offset + 1, y + 1, 26, 6);
        bctx.fillStyle = `rgb(${145 + shade}, ${145 + shade}, ${145 + shade})`;
        bctx.fillRect(x + offset + 1, y + 1, 26, 6);
      }
    }

    // Horizontal stone cornices & tall arched/classic steel-sash windows (4 rows x 8 cols)
    const rows = 4;
    const cols = 8;
    const rowH = H / rows;
    const colW = W / cols;
    for (let r = 0; r < rows; r++) {
      // Stone belt course
      ctx.fillStyle = '#dcd2be';
      ctx.fillRect(0, r * rowH, W, 10);
      bctx.fillStyle = '#e8e8e8';
      bctx.fillRect(0, r * rowH, W, 10);

      for (let c = 0; c < cols; c++) {
        const wx = c * colW + 14;
        const wy = r * rowH + 22;
        const ww = colW - 28;
        const wh = rowH - 36;

        // Recessed stone frame
        ctx.fillStyle = '#a38d6d';
        ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
        // Dark reflective glass
        const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        grad.addColorStop(0, '#2a3d52');
        grad.addColorStop(0.55, '#3b5670');
        grad.addColorStop(1, '#1c2938');
        ctx.fillStyle = grad;
        ctx.fillRect(wx, wy, ww, wh);

        // Classic muntin grid
        ctx.strokeStyle = '#c8beaa';
        ctx.lineWidth = 2;
        ctx.strokeRect(wx, wy, ww, wh);
        ctx.beginPath();
        ctx.moveTo(wx + ww / 2, wy);
        ctx.lineTo(wx + ww / 2, wy + wh);
        ctx.moveTo(wx, wy + wh * 0.35);
        ctx.lineTo(wx + ww, wy + wh * 0.35);
        ctx.stroke();

        bctx.fillStyle = '#303030';
        bctx.fillRect(wx, wy, ww, wh);

        // Warm night lab illumination (~42% lit)
        if (rand() < 0.44) {
          const warm = rand() > 0.35 ? '#ffd699' : '#d8ecff';
          ectx.fillStyle = warm;
          ectx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
        }
      }
    }
  } else if (style === 'modern_glass') {
    // Sleek Contemporary Glass Curtain Wall (West 8, West 9, Library, Midorigaoka 6)
    ctx.fillStyle = '#2c3d4f';
    ctx.fillRect(0, 0, W, H);

    const rows = 4;
    const cols = 8;
    const rowH = H / rows;
    const colW = W / cols;

    for (let r = 0; r < rows; r++) {
      // Spandrel metallic slab band
      ctx.fillStyle = '#8fa0b2';
      ctx.fillRect(0, r * rowH, W, 24);
      ctx.fillStyle = '#4e6073';
      ctx.fillRect(0, r * rowH + 24, W, 6);
      bctx.fillStyle = '#c8c8c8';
      bctx.fillRect(0, r * rowH, W, 24);

      for (let c = 0; c < cols; c++) {
        const wx = c * colW + 4;
        const wy = r * rowH + 30;
        const ww = colW - 8;
        const wh = rowH - 34;

        // Sky-reflecting glass with interior depth band
        const g = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
        g.addColorStop(0, '#5a82a6');
        g.addColorStop(0.5, '#3b5d7c');
        g.addColorStop(1, '#22384d');
        ctx.fillStyle = g;
        ctx.fillRect(wx, wy, ww, wh);

        // Subtle interior ceiling slab hint
        ctx.fillStyle = 'rgba(220,238,255,0.14)';
        ctx.fillRect(wx + 2, wy + 4, ww - 4, 14);

        // Crisp aluminum mullions
        ctx.fillStyle = '#b4c2d0';
        ctx.fillRect(c * colW, r * rowH, 4, rowH);

        bctx.fillStyle = '#454545';
        bctx.fillRect(wx, wy, ww, wh);

        // Science Tokyo famous late-night active research labs!
        const p = rand();
        if (p < 0.52) {
          const litCol = p < 0.22 ? '#fff0cf' : '#c9e8ff';
          ectx.fillStyle = litCol;
          ectx.fillRect(wx + 2, wy + 3, ww - 4, wh - 6);
          // Ceiling fluorescent strip brighter
          ectx.fillStyle = '#ffffff';
          ectx.fillRect(wx + 4, wy + 5, ww - 8, 8);
        }
      }
    }
  } else if (style === 'solar_tech') {
    // EEI Building (North 3) "Solar Envelope" — 4,500+ Monocrystalline PV Panels
    ctx.fillStyle = '#0e1b30';
    ctx.fillRect(0, 0, W, H);
    bctx.fillStyle = '#383838';
    bctx.fillRect(0, 0, W, H);

    const rows = 8;
    const cols = 12;
    const rowH = H / rows;
    const colW = W / cols;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = c * colW + 2;
        const py = r * rowH + 2;
        const pw = colW - 4;
        const ph = rowH - 4;

        // Deep cobalt photovoltaic cell gradient
        const g = ctx.createLinearGradient(px, py, px + pw, py + ph);
        g.addColorStop(0, '#132a52');
        g.addColorStop(0.5, '#193b70');
        g.addColorStop(1, '#0d1e3b');
        ctx.fillStyle = g;
        ctx.fillRect(px, py, pw, ph);

        // Subtle solar busbar lines
        ctx.strokeStyle = 'rgba(130, 185, 255, 0.28)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px + pw * 0.33, py);
        ctx.lineTo(px + pw * 0.33, py + ph);
        ctx.moveTo(px + pw * 0.66, py);
        ctx.lineTo(px + pw * 0.66, py + ph);
        ctx.stroke();

        // Silver aluminum PV frame
        ctx.strokeStyle = '#9db4cc';
        ctx.lineWidth = 2;
        ctx.strokeRect(px, py, pw, ph);

        bctx.fillStyle = '#dcdcdc';
        bctx.strokeStyle = '#ffffff';
        bctx.strokeRect(px, py, pw, ph);
      }
      // Intermittent glazed lab ribbon peeking behind solar screen
      if (r % 2 === 1) {
        for (let c = 0; c < cols; c++) {
          if (rand() < 0.36) {
            ectx.fillStyle = '#8ce0ff';
            ectx.fillRect(c * colW + 4, r * rowH + rowH * 0.35, colW - 8, rowH * 0.3);
          }
        }
      }
    }
  } else if (style === 'wood_landscape') {
    // Kengo Kuma Taki Plaza & ELSI Timber Louvers + Glazing
    ctx.fillStyle = '#32485c';
    ctx.fillRect(0, 0, W, H);
    const rows = 4;
    const rowH = H / rows;
    for (let r = 0; r < rows; r++) {
      // Glazed ribbon behind louvers
      const g = ctx.createLinearGradient(0, r * rowH, 0, (r + 1) * rowH);
      g.addColorStop(0, '#44637d');
      g.addColorStop(1, '#25394a');
      ctx.fillStyle = g;
      ctx.fillRect(0, r * rowH + 14, W, rowH - 18);

      // Warm interior glow
      for (let seg = 0; seg < 6; seg++) {
        if (rand() < 0.68) {
          ectx.fillStyle = '#ffe2b0';
          ectx.fillRect(seg * (W / 6) + 6, r * rowH + 18, W / 6 - 12, rowH - 28);
        }
      }

      // Floor slab
      ctx.fillStyle = '#d4c8b6';
      ctx.fillRect(0, r * rowH, W, 14);
    }

    // Fine vertical cedar wood louvers
    for (let x = 0; x < W; x += 12) {
      const shade = Math.floor((rand() - 0.5) * 18);
      ctx.fillStyle = `rgb(${182 + shade}, ${134 + shade}, ${84 + shade})`;
      ctx.fillRect(x, 0, 5, H);
      ectx.fillStyle = '#000000';
      ectx.fillRect(x, 0, 5, H);
      bctx.fillStyle = '#ebebeb';
      bctx.fillRect(x, 0, 5, H);
    }
  } else if (style === 'concrete_mid') {
    // Classic Showa Modernist Exposed Concrete & Horizontal Band Windows
    ctx.fillStyle = '#b4b8bc';
    ctx.fillRect(0, 0, W, H);

    // Concrete formwork panels
    for (let y = 0; y < H; y += 32) {
      for (let x = 0; x < W; x += 64) {
        const d = Math.floor((rand() - 0.5) * 12);
        ctx.fillStyle = `rgb(${178 + d}, ${181 + d}, ${184 + d})`;
        ctx.fillRect(x + 1, y + 1, 62, 30);
      }
    }

    const rows = 4;
    const cols = 8;
    const rowH = H / rows;
    const colW = W / cols;
    for (let r = 0; r < rows; r++) {
      // Horizontal sunshade fin
      ctx.fillStyle = '#cfd3d7';
      ctx.fillRect(0, r * rowH + 16, W, 8);
      bctx.fillStyle = '#f0f0f0';
      bctx.fillRect(0, r * rowH + 16, W, 8);

      for (let c = 0; c < cols; c++) {
        const wx = c * colW + 4;
        const wy = r * rowH + 26;
        const ww = colW - 8;
        const wh = rowH - 54;

        ctx.fillStyle = '#334659';
        ctx.fillRect(wx, wy, ww, wh);
        ctx.strokeStyle = '#9aa1a8';
        ctx.lineWidth = 2;
        ctx.strokeRect(wx, wy, ww, wh);

        bctx.fillStyle = '#353535';
        bctx.fillRect(wx, wy, ww, wh);

        if (rand() < 0.38) {
          ectx.fillStyle = rand() > 0.4 ? '#ffe7b8' : '#cfe6ff';
          ectx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
        }
      }
    }
  } else {
    // campus_cream & station_modern: Crisp Science Tokyo Ivory Tile + Ribbon Glazing
    const isStation = style === 'station_modern';
    ctx.fillStyle = isStation ? '#eef2f6' : '#ddd9ce';
    ctx.fillRect(0, 0, W, H);

    const rows = 4;
    const cols = 8;
    const rowH = H / rows;
    const colW = W / cols;

    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = isStation ? '#cfdbe6' : '#c9c4b8';
      ctx.fillRect(0, r * rowH, W, 16);

      for (let c = 0; c < cols; c++) {
        const wx = c * colW + 6;
        const wy = r * rowH + 24;
        const ww = colW - 12;
        const wh = rowH - 44;

        const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        g.addColorStop(0, isStation ? '#4b7399' : '#3d5670');
        g.addColorStop(1, '#25374a');
        ctx.fillStyle = g;
        ctx.fillRect(wx, wy, ww, wh);

        ctx.strokeStyle = isStation ? '#dce6f0' : '#bfb9ab';
        ctx.lineWidth = 2;
        ctx.strokeRect(wx, wy, ww, wh);

        bctx.fillStyle = '#404040';
        bctx.fillRect(wx, wy, ww, wh);

        if (rand() < (isStation ? 0.65 : 0.42)) {
          ectx.fillStyle = isStation ? '#f4fbff' : rand() > 0.45 ? '#ffe5b0' : '#d6ebff';
          ectx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
        }
      }
    }
  }

  return {
    map: makeTexture(colC, 1, 1, true),
    emissiveMap: makeTexture(emC, 1, 1, true),
    bumpMap: makeTexture(bmpC, 1, 1, false),
  };
}

/**
 * Artificial Turf Sports Field (Soccer + Rugby pitch markings + track border)
 */
function buildSportsTurfTexture() {
  const W = 1024;
  const H = 640;
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');

  // Track perimeter (terracotta red rubberized edge)
  ctx.fillStyle = '#9a4e3c';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.strokeRect(14 + i * 10, 14 + i * 10, W - 28 - i * 20, H - 28 - i * 20);
  }

  // Lush artificial turf interior with mowed stripe bands
  const pad = 62;
  const fw = W - pad * 2;
  const fh = H - pad * 2;
  const stripes = 14;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2f7c42' : '#378b4b';
    ctx.fillRect(pad + (fw / stripes) * i, pad, fw / stripes + 1, fh);
  }

  // Crisp white pitch lines
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 4;
  ctx.strokeRect(pad + 18, pad + 18, fw - 36, fh - 36);

  // Halfway line & center circle
  ctx.beginPath();
  ctx.moveTo(W / 2, pad + 18);
  ctx.lineTo(W / 2, H - pad - 18);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 68, 0, Math.PI * 2);
  ctx.stroke();

  // Penalty boxes
  ctx.strokeRect(pad + 18, H / 2 - 110, 118, 220);
  ctx.strokeRect(W - pad - 136, H / 2 - 110, 118, 220);
  ctx.strokeRect(pad + 18, H / 2 - 52, 46, 104);
  ctx.strokeRect(W - pad - 64, H / 2 - 52, 46, 104);

  return makeTexture(c, 1, 1, true);
}

/**
 * Wood Deck Texture (Taki Plaza & Main Promenade Deck)
 */
function buildWoodDeckTexture() {
  const c = createCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rand = seededRand(8812);
  ctx.fillStyle = '#9c724b';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 16) {
    const shade = Math.floor((rand() - 0.5) * 18);
    ctx.fillStyle = `rgb(${164 + shade}, ${122 + shade}, ${82 + shade})`;
    ctx.fillRect(0, y + 1, 256, 14);
    ctx.fillStyle = 'rgba(45, 28, 12, 0.35)';
    ctx.fillRect(0, y, 256, 1.5);
  }
  return makeTexture(c, 6, 6, true);
}

/**
 * Main Building Clock Tower Dial
 */
function buildClockFaceTexture() {
  const c = createCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  // Brass rim + cream dial
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.fillStyle = '#f8f4e8';
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#4c463b';
  ctx.stroke();

  // Hour ticks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const inner = i % 3 === 0 ? 78 : 88;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * inner, 128 + Math.sin(a) * inner);
    ctx.lineTo(128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104);
    ctx.lineWidth = i % 3 === 0 ? 8 : 4;
    ctx.strokeStyle = '#1b2430';
    ctx.stroke();
  }

  // Clock hands (10:10 aesthetic)
  ctx.strokeStyle = '#101824';
  ctx.lineCap = 'round';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 - 46, 128 - 28);
  ctx.stroke();

  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 + 64, 128 - 38);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(128, 128, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#b48a3e';
  ctx.fill();

  return makeTexture(c, 1, 1, true);
}

/**
 * Seasonal Particle Sprite (Sakura petal / Ginkgo fan / Snow soft dot)
 */
function buildParticleTexture(type) {
  const c = createCanvas(64, 64);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 64, 64);

  if (type === 'sakura') {
    // Classic notched cherry blossom petal
    ctx.save();
    ctx.translate(32, 34);
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.bezierCurveTo(-22, 6, -24, -18, -8, -24);
    ctx.lineTo(0, -15);
    ctx.lineTo(8, -24);
    ctx.bezierCurveTo(24, -18, 22, 6, 0, 22);
    ctx.closePath();
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
    g.addColorStop(0, '#fff5f8');
    g.addColorStop(0.55, '#ffc2d6');
    g.addColorStop(1, '#f79ab8');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  } else if (type === 'ginkgo') {
    // Golden fan-shaped ginkgo leaf
    ctx.save();
    ctx.translate(32, 46);
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(-22, -16);
    ctx.quadraticCurveTo(-12, -34, -2, -26);
    ctx.lineTo(0, -18);
    ctx.lineTo(2, -26);
    ctx.quadraticCurveTo(12, -34, 22, -16);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -30, 0, 10);
    g.addColorStop(0, '#ffe45e');
    g.addColorStop(1, '#d99a1e');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  } else {
    // Soft glowing snow / summer dust mote
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 28);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.45, 'rgba(235,246,255,0.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextureLibrary() {
  return {
    facades: {
      historic_tile: buildFacadeSet('historic_tile'),
      modern_glass: buildFacadeSet('modern_glass'),
      concrete_mid: buildFacadeSet('concrete_mid'),
      campus_cream: buildFacadeSet('campus_cream'),
      solar_tech: buildFacadeSet('solar_tech'),
      wood_landscape: buildFacadeSet('wood_landscape'),
      station_modern: buildFacadeSet('station_modern'),
    },
    sportsTurf: buildSportsTurfTexture(),
    woodDeck: buildWoodDeckTexture(),
    clockFace: buildClockFaceTexture(),
    particles: {
      spring: buildParticleTexture('sakura'),
      summer: buildParticleTexture('snow'),
      autumn: buildParticleTexture('ginkgo'),
      winter: buildParticleTexture('snow'),
    },
  };
}
