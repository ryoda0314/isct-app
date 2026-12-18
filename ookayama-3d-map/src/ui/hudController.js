/**
 * Science Tokyo Ookayama 3D Map — HUD, Inspector, Search, Elevation Graph,
 * 3D Projected Smart Labels, and Interactive 2D Radar Mini-Map Controller
 */
import * as THREE from 'three';
import {
  BUILDINGS,
  DISTRICTS,
  WORLD_BOUNDS,
  getRealElevation,
  getTerrainY,
} from '../data/campusData.js';

export function createHudController({
  camera,
  cameraCtrl,
  world,
  pathfinder,
  renderer,
  state,
  onStateChange,
}) {
  const $ = (id) => document.getElementById(id);

  const elSearchInput = $('search-input');
  const elSearchResults = $('search-results');
  const elDistrictPills = $('district-pills');
  const elInspector = $('inspector-panel');
  const elTimeSlider = $('time-slider');
  const elTimeDisplay = $('time-display');
  const elSunTelemetry = $('sun-telemetry');
  const elTourBanner = $('tour-banner');
  const elWalkHud = $('walk-hud');
  const elMinimap = $('minimap-canvas');
  const elLabelsLayer = $('labels-layer');
  const elRouteFrom = $('route-from');
  const elRouteTo = $('route-to');
  const elRouteAccessible = $('route-accessible');
  const elRouteSummary = $('route-summary');
  const elHoverTooltip = $('hover-tooltip');

  let lang = 'ja';
  let selectedBuilding = null;

  // Populate District Filter Pills
  function renderDistrictPills() {
    const items = [
      { id: 'all', nameJa: '全地区', nameEn: 'All', color: '#38bdf8' },
      ...Object.values(DISTRICTS),
    ];
    elDistrictPills.innerHTML = '';
    for (const d of items) {
      const btn = document.createElement('button');
      btn.className = 'pill' + (state.districtFilter === d.id ? ' active' : '');
      btn.innerHTML = `<span class="pill-dot" style="background:${d.color}"></span>${
        lang === 'ja' ? d.nameJa.replace('大岡山', '') : d.nameEn.replace('Ookayama ', '')
      }`;
      btn.addEventListener('click', () => {
        state.districtFilter = d.id;
        world.applyBuildingMaterials(state.visualMode, d.id);
        renderDistrictPills();
        if (d.id !== 'all') {
          const matches = BUILDINGS.filter((b) => b.district === d.id);
          if (matches.length) {
            const avgX = matches.reduce((s, b) => s + b.x, 0) / matches.length;
            const avgZ = matches.reduce((s, b) => s + b.z, 0) / matches.length;
            const gy = getTerrainY(avgX, avgZ);
            cameraCtrl.flyTo([avgX + 130, gy + 110, avgZ - 120], [avgX, gy + 8, avgZ], 1.1);
          }
        }
      });
      elDistrictPills.appendChild(btn);
    }
  }

  // Populate Navigation From/To Dropdowns
  function populateRouteSelectors() {
    const routable = BUILDINGS.filter((b) => pathfinder.resolveNodeId(b.id));
    const buildOptions = (selectedId) =>
      routable
        .map(
          (b) =>
            `<option value="${b.id}" ${b.id === selectedId ? 'selected' : ''}>[${b.code}] ${
              lang === 'ja' ? b.nameJa : b.nameEn
            }</option>`
        )
        .join('');
    const prevFrom = elRouteFrom.value || 'ookayama-station';
    const prevTo = elRouteTo.value || 'west-9';
    elRouteFrom.innerHTML = buildOptions(prevFrom);
    elRouteTo.innerHTML = buildOptions(prevTo);
  }

  // Render Building Detail Inspector Card
  function showBuildingInspector(b) {
    selectedBuilding = b;
    world.setSelectedBuilding(b ? b.id : null);
    if (!b) {
      elInspector.classList.add('hidden');
      return;
    }
    const distInfo = DISTRICTS[b.district];
    const elev = getRealElevation(b.x, b.z).toFixed(1);
    const title = lang === 'ja' ? b.nameJa : b.nameEn;
    const subtitle = lang === 'ja' ? b.nameEn : b.nameJa;
    const desc = lang === 'ja' ? b.descJa : b.descEn;
    const fac = lang === 'ja' ? b.facilitiesJa : b.facilitiesEn;

    elInspector.innerHTML = `
      <div class="insp-header">
        <div>
          <div class="insp-badges">
            <span class="badge badge-code" style="background:${distInfo.color}">${b.code}</span>
            <span class="badge">${lang === 'ja' ? distInfo.nameJa : distInfo.nameEn}</span>
            ${
              b.heritage
                ? `<span class="badge badge-heritage">${
                    lang === 'ja' ? '国登録有形文化財' : 'Cultural Heritage'
                  }</span>`
                : ''
            }
            ${
              b.heroType
                ? `<span class="badge badge-hero">${lang === 'ja' ? '名建築' : 'Landmark'}</span>`
                : ''
            }
          </div>
          <h2 class="insp-title">${title}</h2>
          <div class="insp-sub">${subtitle}${b.nickname ? ` · ${b.nickname}` : ''}</div>
        </div>
        <button id="insp-close" class="icon-btn" title="Close">✕</button>
      </div>

      <div class="insp-metrics">
        <div class="metric"><span>${lang === 'ja' ? '竣工' : 'Built'}</span><strong>${b.year || '—'}</strong></div>
        <div class="metric"><span>${lang === 'ja' ? '階数' : 'Floors'}</span><strong>${b.floors}F</strong></div>
        <div class="metric"><span>${lang === 'ja' ? '標高 T.P.' : 'Elevation'}</span><strong>${elev} m</strong></div>
        <div class="metric"><span>${lang === 'ja' ? '高さ' : 'Height'}</span><strong>${b.height} m</strong></div>
      </div>

      ${
        b.architect
          ? `<div class="insp-architect"><span>${lang === 'ja' ? '設計' : 'Architect'}:</span> ${b.architect}</div>`
          : ''
      }
      <p class="insp-desc">${desc}</p>
      <div class="insp-fac">
        <div class="insp-fac-label">${lang === 'ja' ? '主な施設・機能' : 'Key Facilities'}</div>
        <div>${fac}</div>
      </div>

      <div class="insp-actions">
        <button id="insp-route-btn" class="action-btn primary">
          🧭 ${lang === 'ja' ? '大岡山駅から経路案内' : 'Route from Station'}
        </button>
        <button id="insp-walk-btn" class="action-btn">
          🚶 ${lang === 'ja' ? 'ここを歩く' : 'Walk Here'}
        </button>
      </div>
    `;
    elInspector.classList.remove('hidden');

    $('insp-close').addEventListener('click', () => showBuildingInspector(null));
    $('insp-route-btn').addEventListener('click', () => {
      if (pathfinder.resolveNodeId(b.id)) {
        elRouteFrom.value = b.id === 'ookayama-station' ? 'midorigaoka-station' : 'ookayama-station';
        elRouteTo.value = b.id;
        triggerRouteCalculation();
        $('nav-section').open = true;
      }
    });
    $('insp-walk-btn').addEventListener('click', () => {
      cameraCtrl.startWalkAt(b.x + 22, b.z - 22, b.x, b.z);
    });
  }

  // Search Autocomplete
  function updateSearchResults(query) {
    const q = query.trim().toLowerCase();
    if (!q) {
      elSearchResults.classList.add('hidden');
      elSearchResults.innerHTML = '';
      return;
    }
    const hits = BUILDINGS.filter((b) => {
      const hay = [
        b.code,
        b.nameJa,
        b.nameEn,
        b.nickname || '',
        b.facilitiesJa || '',
        ...(b.aliases || []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    }).slice(0, 8);

    if (!hits.length) {
      elSearchResults.innerHTML = `<div class="search-empty">${
        lang === 'ja' ? '該当する建物が見つかりません' : 'No matching buildings'
      }</div>`;
      elSearchResults.classList.remove('hidden');
      return;
    }

    elSearchResults.innerHTML = hits
      .map((b) => {
        const d = DISTRICTS[b.district];
        return `<button class="search-item" data-id="${b.id}">
          <span class="badge-mini" style="background:${d.color}">${b.code}</span>
          <span class="search-item-text">
            <strong>${lang === 'ja' ? b.nameJa : b.nameEn}</strong>
            <small>${b.nickname || (lang === 'ja' ? d.nameJa : d.nameEn)}</small>
          </span>
        </button>`;
      })
      .join('');
    elSearchResults.classList.remove('hidden');

    elSearchResults.querySelectorAll('.search-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = BUILDINGS.find((x) => x.id === btn.dataset.id);
        if (b) {
          cameraCtrl.focusBuilding(b);
          showBuildingInspector(b);
          elSearchInput.value = '';
          elSearchResults.classList.add('hidden');
        }
      });
    });
  }

  elSearchInput.addEventListener('input', (e) => updateSearchResults(e.target.value));
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-box')) elSearchResults.classList.add('hidden');
  });

  // A* Route Calculation & SVG Elevation Profile Rendering
  function renderElevationProfileSVG(route) {
    const W = 250;
    const H = 64;
    const pad = 6;
    const samples = route.profileSamples;
    const minE = 21.0;
    const maxE = 39.5;
    const maxD = Math.max(1, route.totalDist);

    const pts = samples
      .map((s) => {
        const x = pad + (s.dist / maxD) * (W - pad * 2);
        const y = H - pad - ((s.elev - minE) / (maxE - minE)) * (H - pad * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
    const areaPts = `${pad},${H - pad} ${pts} ${W - pad},${H - pad}`;
    const strokeCol = route.barrierFree ? '#10b981' : '#38bdf8';

    return `
      <svg class="elev-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
        <defs>
          <linearGradient id="elevGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${strokeCol}" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="${strokeCol}" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        <line x1="${pad}" y1="${H - pad}" x2="${W - pad}" y2="${H - pad}" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
        <polygon points="${areaPts}" fill="url(#elevGrad)"/>
        <polyline points="${pts}" fill="none" stroke="${strokeCol}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="${pad + 2}" y="13" fill="rgba(255,255,255,0.65)" font-size="9">39m</text>
        <text x="${pad + 2}" y="${H - 9}" fill="rgba(255,255,255,0.65)" font-size="9">22m</text>
      </svg>
    `;
  }

  function triggerRouteCalculation() {
    const route = pathfinder.computeRoute(
      elRouteFrom.value,
      elRouteTo.value,
      elRouteAccessible.checked
    );
    if (!route) {
      elRouteSummary.innerHTML = `<div class="route-empty">${
        lang === 'ja' ? '異なる出発地と目的地を選択してください' : 'Choose distinct start & destination'
      }</div>`;
      return;
    }

    elRouteSummary.innerHTML = `
      <div class="route-stats">
        <div><span>${lang === 'ja' ? '距離' : 'Dist'}</span><strong>${route.totalDist} m</strong></div>
        <div><span>${lang === 'ja' ? '徒歩' : 'Walk'}</span><strong>${route.walkMin} min</strong></div>
        <div><span>${lang === 'ja' ? '登り/下り' : 'Up/Down'}</span><strong>+${route.totalAscent} / -${route.totalDescent}m</strong></div>
      </div>
      <div class="route-meta">
        ${lang === 'ja' ? '最大勾配' : 'Max Grade'}: <b>${route.maxSlopePct}%</b> ·
        ${
          route.stairsCount === 0
            ? `<span class="ok-tag">${lang === 'ja' ? '階段なし ✓' : 'Stair-Free ✓'}</span>`
            : `<span class="warn-tag">${lang === 'ja' ? `階段区間 ${route.stairsCount}箇所` : `${route.stairsCount} stair segs`}</span>`
        }
      </div>
      ${renderElevationProfileSVG(route)}
    `;

    // Smoothly frame the calculated route
    const c = route.center;
    const span = Math.max(125, route.totalDist * 0.65);
    cameraCtrl.flyTo([c.x + span * 0.65, c.y + span * 0.62, c.z - span * 0.65], [c.x, c.y - 6, c.z], 1.15);
  }

  $('btn-calc-route').addEventListener('click', triggerRouteCalculation);
  $('btn-clear-route').addEventListener('click', () => {
    pathfinder.clearRoute();
    elRouteSummary.innerHTML = '';
  });
  elRouteAccessible.addEventListener('change', () => {
    if (pathfinder.getActiveRoute()) triggerRouteCalculation();
  });

  // Time of Day & Season Controls
  function formatHour(h) {
    const hh = Math.floor(h) % 24;
    const mm = Math.floor((h - Math.floor(h)) * 60);
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }

  elTimeSlider.addEventListener('input', (e) => {
    state.hour = parseFloat(e.target.value);
    state.autoTime = false;
    $('btn-autotime').classList.remove('active');
    onStateChange();
  });

  $('btn-autotime').addEventListener('click', (e) => {
    state.autoTime = !state.autoTime;
    e.currentTarget.classList.toggle('active', state.autoTime);
  });

  document.querySelectorAll('[data-preset-hour]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.hour = parseFloat(btn.dataset.presetHour);
      state.autoTime = false;
      $('btn-autotime').classList.remove('active');
      elTimeSlider.value = state.hour;
      onStateChange();
    });
  });

  document.querySelectorAll('[data-season]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.season = btn.dataset.season;
      document.querySelectorAll('[data-season]').forEach((b) => b.classList.toggle('active', b === btn));
      onStateChange();
    });
  });

  // Visual Mode (Photoreal / District Color / Clay Model)
  document.querySelectorAll('[data-vmode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.visualMode = btn.dataset.vmode;
      document.querySelectorAll('[data-vmode]').forEach((b) => b.classList.toggle('active', b === btn));
      world.applyBuildingMaterials(state.visualMode, state.districtFilter);
      onStateChange();
    });
  });

  // Feature Layer Toggles
  const bindToggle = (id, key) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('change', () => {
      state[key] = el.checked;
      onStateChange();
    });
  };
  bindToggle('toggle-contours', 'showContours');
  bindToggle('toggle-heatmap', 'showHeatmap');
  bindToggle('toggle-xray', 'xrayMode');
  bindToggle('toggle-labels', 'showLabels');
  bindToggle('toggle-living', 'showLiving');
  bindToggle('toggle-particles', 'showParticles');

  // Camera Mode Switcher (Orbit / First-Person Walk / Cinematic Tour)
  document.querySelectorAll('[data-cam-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.camMode;
      if (m === 'walk') {
        cameraCtrl.startWalkAt(172, -190, 96, 18);
      } else {
        cameraCtrl.setMode(m);
      }
    });
  });

  $('btn-tour-prev').addEventListener('click', () => cameraCtrl.nextTourStop(-1));
  $('btn-tour-next').addEventListener('click', () => cameraCtrl.nextTourStop(1));
  $('btn-tour-exit').addEventListener('click', () => cameraCtrl.setMode('orbit'));
  $('btn-walk-exit').addEventListener('click', () => cameraCtrl.setMode('orbit'));

  // Quick Reset View, Language Toggle, Hide UI, Snapshot
  $('btn-reset-view').addEventListener('click', () => {
    cameraCtrl.flyTo([275, 165, -260], [62, 20, -58], 1.15);
  });

  $('btn-lang').addEventListener('click', () => {
    lang = lang === 'ja' ? 'en' : 'ja';
    $('btn-lang').textContent = lang === 'ja' ? 'EN' : '日本語';
    $('brand-title').textContent =
      lang === 'ja' ? '東京科学大学 大岡山キャンパス 3D' : 'Science Tokyo — Ookayama 3D';
    $('brand-sub').textContent =
      lang === 'ja'
        ? 'ARCHITECTURAL DIGITAL TWIN · 6 DISTRICTS · DEM TOPOGRAPHY'
        : 'ARCHITECTURAL DIGITAL TWIN · 6 DISTRICTS · DEM TOPOGRAPHY';
    renderDistrictPills();
    populateRouteSelectors();
    if (selectedBuilding) showBuildingInspector(selectedBuilding);
    rebuildLabelNodes();
  });

  $('btn-hide-ui').addEventListener('click', () => {
    document.body.classList.toggle('cinematic-hidden');
  });

  $('btn-snapshot').addEventListener('click', () => {
    const dataUrl = renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `science-tokyo-ookayama-3d-${state.season}-${Math.floor(state.hour)}h.png`;
    a.click();
  });

  window.addEventListener('keydown', (e) => {
    if (document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.key === 'h' || e.key === 'H') document.body.classList.toggle('cinematic-hidden');
    if (e.key === 'Escape') {
      if (cameraCtrl.getMode() !== 'orbit') cameraCtrl.setMode('orbit');
      else showBuildingInspector(null);
    }
  });

  // 3D Projected Smart Labels (priority landmarks + hero buildings + underground X-Ray labels)
  const labelEntries = [];
  const xrayLabelEntries = [];

  const UNDERGROUND_POIS = [
    { x: 132, z: -158, yOff: -5.5, ja: '⬇ Taki Plaza B1F–B2F 交流空間', en: '⬇ Taki Plaza B1–B2 Exchange Hub' },
    { x: 108, z: -148, yOff: -5.2, ja: '⬇ 地下直結連絡通路', en: '⬇ Direct Underground Tunnel' },
    { x: 84, z: -138, yOff: -6.5, ja: '⬇ 附属図書館 B1F–B2F 大書庫', en: '⬇ Library B1–B2 Subterranean Stacks' },
    { x: 248, z: -244, yOff: -9.0, ja: '🚇 東急大岡山駅 B2F 2面4線ホーム', en: '🚇 Tokyu Ookayama Stn. B2F Platforms' },
    { x: 60, z: -198, yOff: -10.5, ja: '🚇 東急目黒線 地下トンネル', en: '🚇 Tokyu Meguro Line Tunnel' },
  ];

  function rebuildLabelNodes() {
    elLabelsLayer.innerHTML = '';
    labelEntries.length = 0;
    xrayLabelEntries.length = 0;
    const priorityBuildings = BUILDINGS.filter(
      (b) => b.heroType || ['west-1', 'south-2', 'south-6', 'ishi-1', 'ishi-2', 'midori-1', 'admin-12'].includes(b.id)
    );
    for (const b of priorityBuildings) {
      const div = document.createElement('button');
      div.className = 'map-label' + (b.heroType ? ' hero' : '');
      const d = DISTRICTS[b.district];
      const shortName =
        lang === 'ja'
          ? b.nameJa.replace('大岡山', '').replace(/（.*）/, '')
          : b.nameEn.replace('Ookayama ', '').replace(/\(.*\)/, '');
      div.innerHTML = `<span class="lbl-dot" style="background:${d.color}"></span><span>${shortName}</span>`;
      div.addEventListener('click', (e) => {
        e.stopPropagation();
        cameraCtrl.focusBuilding(b);
        showBuildingInspector(b);
      });
      elLabelsLayer.appendChild(div);
      labelEntries.push({
        b,
        el: div,
        worldPos: new THREE.Vector3(b.x, getTerrainY(b.x, b.z) + b.height + 5.5, b.z),
      });
    }

    for (const u of UNDERGROUND_POIS) {
      const div = document.createElement('div');
      div.className = 'map-label xray-label';
      div.textContent = lang === 'ja' ? u.ja : u.en;
      elLabelsLayer.appendChild(div);
      xrayLabelEntries.push({
        el: div,
        worldPos: new THREE.Vector3(u.x, getTerrainY(u.x, u.z) + u.yOff, u.z),
      });
    }
  }

  const projVec = new THREE.Vector3();
  function updateLabels() {
    if (!state.showLabels || document.body.classList.contains('cinematic-hidden')) {
      elLabelsLayer.style.display = 'none';
      return;
    }
    elLabelsLayer.style.display = 'block';
    const w = window.innerWidth;
    const h = window.innerHeight;
    const placed = [];

    // Show Underground X-Ray Labels with top priority when X-Ray mode is active
    for (const item of xrayLabelEntries) {
      if (!state.xrayMode) {
        item.el.style.opacity = '0';
        continue;
      }
      projVec.copy(item.worldPos).project(camera);
      if (projVec.z > 1) {
        item.el.style.opacity = '0';
        continue;
      }
      const sx = (projVec.x * 0.5 + 0.5) * w;
      const sy = (-projVec.y * 0.5 + 0.5) * h;
      if (sx < 60 || sx > w - 60 || sy < 70 || sy > h - 60) {
        item.el.style.opacity = '0';
        continue;
      }
      placed.push({ x: sx, y: sy });
      item.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      item.el.style.opacity = '1';
    }

    for (const item of labelEntries) {
      const dist = camera.position.distanceTo(item.worldPos);
      if (dist > 620 || dist < 14) {
        item.el.style.opacity = '0';
        item.el.style.pointerEvents = 'none';
        continue;
      }
      projVec.copy(item.worldPos).project(camera);
      if (projVec.z > 1) {
        item.el.style.opacity = '0';
        item.el.style.pointerEvents = 'none';
        continue;
      }
      const sx = (projVec.x * 0.5 + 0.5) * w;
      const sy = (-projVec.y * 0.5 + 0.5) * h;

      if (sx < 60 || sx > w - 60 || sy < 70 || sy > h - 70) {
        item.el.style.opacity = '0';
        item.el.style.pointerEvents = 'none';
        continue;
      }
      const collides = placed.some((p) => Math.abs(p.x - sx) < 96 && Math.abs(p.y - sy) < 28);
      if (collides) {
        item.el.style.opacity = '0';
        item.el.style.pointerEvents = 'none';
        continue;
      }
      placed.push({ x: sx, y: sy });
      item.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
      item.el.style.opacity = '1';
      item.el.style.pointerEvents = 'auto';
    }
  }

  // Interactive 2D Radar Mini-Map
  const mctx = elMinimap.getContext('2d');
  const mapW = elMinimap.width;
  const mapH = elMinimap.height;

  function worldToMini(wx, wz) {
    const u = (wx - WORLD_BOUNDS.minX) / (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX);
    const v = (wz - WORLD_BOUNDS.minZ) / (WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ);
    return [u * mapW, v * mapH];
  }

  function miniToWorld(mx, my) {
    const wx = WORLD_BOUNDS.minX + (mx / mapW) * (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX);
    const wz = WORLD_BOUNDS.minZ + (my / mapH) * (WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ);
    return [wx, wz];
  }

  elMinimap.addEventListener('click', (e) => {
    const rect = elMinimap.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * mapW;
    const my = ((e.clientY - rect.top) / rect.height) * mapH;
    const [wx, wz] = miniToWorld(mx, my);
    const gy = getTerrainY(wx, wz);
    cameraCtrl.flyTo([wx + 95, gy + 92, wz - 95], [wx, gy + 6, wz], 0.95);
  });

  const camForward = new THREE.Vector3();
  function updateMinimap() {
    mctx.clearRect(0, 0, mapW, mapH);
    mctx.fillStyle = 'rgba(11, 22, 40, 0.92)';
    mctx.fillRect(0, 0, mapW, mapH);

    // Subtle coordinate grid
    mctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    mctx.lineWidth = 1;
    for (let x = 24; x < mapW; x += 28) {
      mctx.beginPath();
      mctx.moveTo(x, 0);
      mctx.lineTo(x, mapH);
      mctx.stroke();
    }
    for (let y = 24; y < mapH; y += 28) {
      mctx.beginPath();
      mctx.moveTo(0, y);
      mctx.lineTo(mapW, y);
      mctx.stroke();
    }

    // Sports ground patch
    const [gx, gz] = worldToMini(-182, -52);
    mctx.fillStyle = 'rgba(34, 197, 94, 0.25)';
    mctx.fillRect(gx - 15, gz - 10, 30, 20);

    // Draw all campus buildings color-coded by district
    for (const b of BUILDINGS) {
      const [bx, bz] = worldToMini(b.x, b.z);
      const bw = Math.max(3, (b.w / (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX)) * mapW);
      const bd = Math.max(2.5, (b.d / (WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ)) * mapH);
      mctx.save();
      mctx.translate(bx, bz);
      mctx.rotate(-b.rot);
      mctx.fillStyle =
        selectedBuilding && selectedBuilding.id === b.id
          ? '#fbbf24'
          : DISTRICTS[b.district]?.color || '#94a3b8';
      mctx.fillRect(-bw / 2, -bd / 2, bw, bd);
      mctx.restore();
    }

    // Active A* Route overlay
    const route = pathfinder.getActiveRoute();
    if (route && route.points2D.length > 1) {
      mctx.strokeStyle = route.barrierFree ? '#34d399' : '#38bdf8';
      mctx.lineWidth = 2.4;
      mctx.beginPath();
      route.points2D.forEach((p, idx) => {
        const [rx, rz] = worldToMini(p.x, p.z);
        if (idx === 0) mctx.moveTo(rx, rz);
        else mctx.lineTo(rx, rz);
      });
      mctx.stroke();
    }

    // Camera position & view frustum cone
    const [cx, cz] = worldToMini(camera.position.x, camera.position.z);
    camera.getWorldDirection(camForward);
    const angle = Math.atan2(camForward.z, camForward.x);

    mctx.save();
    mctx.translate(cx, cz);
    mctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
    mctx.beginPath();
    mctx.moveTo(0, 0);
    mctx.arc(0, 0, 24, angle - 0.45, angle + 0.45);
    mctx.closePath();
    mctx.fill();

    mctx.fillStyle = '#ffffff';
    mctx.beginPath();
    mctx.arc(0, 0, 3.6, 0, Math.PI * 2);
    mctx.fill();
    mctx.restore();

    // North Compass indicator
    mctx.fillStyle = 'rgba(248,250,252,0.85)';
    mctx.font = 'bold 10px system-ui, sans-serif';
    mctx.fillText('N ▲', mapW - 24, 14);
  }

  // Hover Tooltip
  function updateHoverTooltip(building, clientX, clientY) {
    if (!building) {
      elHoverTooltip.classList.add('hidden');
      return;
    }
    const d = DISTRICTS[building.district];
    elHoverTooltip.innerHTML = `<span class="lbl-dot" style="background:${d.color}"></span><strong>${
      lang === 'ja' ? building.nameJa : building.nameEn
    }</strong>${building.nickname ? `<small>${building.nickname}</small>` : ''}`;
    elHoverTooltip.style.transform = `translate3d(${clientX + 16}px, ${clientY + 14}px, 0)`;
    elHoverTooltip.classList.remove('hidden');
  }

  // Sync mode UI indicators
  function onModeChange(mode) {
    document.querySelectorAll('[data-cam-mode]').forEach((b) =>
      b.classList.toggle('active', b.dataset.camMode === mode)
    );
    elTourBanner.classList.toggle('hidden', mode !== 'tour');
    elWalkHud.classList.toggle('hidden', mode !== 'walk');
  }

  function onTourStopChange(stop, idx, total) {
    $('tour-step').textContent = `${idx + 1} / ${total}`;
    $('tour-title').textContent = lang === 'ja' ? stop.titleJa : stop.titleEn;
    $('tour-subtitle').textContent = lang === 'ja' ? stop.subtitleJa : stop.subtitleEn;
    state.hour = stop.hour;
    state.season = stop.season;
    elTimeSlider.value = state.hour;
    document.querySelectorAll('[data-season]').forEach((b) =>
      b.classList.toggle('active', b.dataset.season === state.season)
    );
    if (stop.buildingId) {
      const b = BUILDINGS.find((x) => x.id === stop.buildingId);
      world.setSelectedBuilding(b ? b.id : null);
    } else {
      world.setSelectedBuilding(null);
    }
    onStateChange();
  }

  function onWalkTelemetry({ elevationM, headingDeg, nearest }) {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const compass = dirs[Math.round(headingDeg / 45) % 8];
    $('walk-elev').textContent = `${elevationM.toFixed(1)} m`;
    $('walk-compass').textContent = `${compass} (${Math.round(headingDeg)}°)`;
    $('walk-nearest').textContent = nearest?.building
      ? `${lang === 'ja' ? nearest.building.nameJa : nearest.building.nameEn} (${nearest.dist}m)`
      : '—';
  }

  function updateSolarHUD(solar) {
    elTimeDisplay.textContent = formatHour(state.hour);
    elTimeSlider.value = state.hour;
    elSunTelemetry.textContent = `☀ ${solar.altitudeDeg.toFixed(1)}° · Az ${solar.azimuthDeg.toFixed(0)}°`;
  }

  function syncControlsFromState() {
    elTimeSlider.value = state.hour;
    document.querySelectorAll('[data-season]').forEach((b) =>
      b.classList.toggle('active', b.dataset.season === state.season)
    );
    document.querySelectorAll('[data-vmode]').forEach((b) =>
      b.classList.toggle('active', b.dataset.vmode === state.visualMode)
    );
    $('toggle-contours').checked = Boolean(state.showContours);
    $('toggle-heatmap').checked = Boolean(state.showHeatmap);
    $('toggle-xray').checked = Boolean(state.xrayMode);
    $('toggle-labels').checked = Boolean(state.showLabels);
    $('toggle-living').checked = Boolean(state.showLiving);
    $('toggle-particles').checked = Boolean(state.showParticles);
  }

  // Auto-scroll left dock down when opening A* Route section so Elevation SVG is always fully visible
  $('nav-section').addEventListener('toggle', (e) => {
    if (e.target.open) {
      const dock = document.querySelector('.left-dock');
      if (dock) setTimeout(() => dock.scrollTo({ top: dock.scrollHeight, behavior: 'smooth' }), 60);
    }
  });

  // Initial HUD population
  renderDistrictPills();
  populateRouteSelectors();
  rebuildLabelNodes();

  return {
    showBuildingInspector,
    updateHoverTooltip,
    updateLabels,
    updateMinimap,
    updateSolarHUD,
    onModeChange,
    onTourStopChange,
    onWalkTelemetry,
    triggerRouteCalculation,
    syncControlsFromState,
  };
}
