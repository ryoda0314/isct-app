/**
 * Interactive Digital Twin HUD Controller
 * - Multilingual JA / EN switching
 * - Smart fuzzy search with Tokyo Tech / Science Tokyo aliases (W8, S6, チーズケーキ, つばめテラス, EEI, etc.)
 * - Building Architectural Detail Inspector
 * - Route Planner + Interactive SVG Elevation Profile synced to 3D probe marker
 * - Projected 3D Landmark Labels with distance culling
 */
import * as THREE from 'three';
import { AREA_COLORS, AREA_LABELS } from '../engine/buildings.js';
import { ARCHITECTURAL_TOUR } from '../engine/cameraController.js';

const SEARCH_ALIASES = {
  'main-building': '本館 honkan 時計台 clock tower',
  'taki-plaza': 'taki plaza タキプラ 隈研吾 教務 学生支援 カフェ',
  'library': '図書館 チーズケーキ cheesecake library 安田幸一',
  'centennial-hall': '百年記念館 ガンダム 篠原一男 博物館 角笛 museum',
  'auditorium': '70周年記念講堂 講堂 谷口吉郎 auditorium',
  'eei-building': 'eei 北3号館 グリーンヒルズ ソーラー 環境エネルギー n3',
  'ookayama-station': '大岡山駅 東急病院 大井町線 目黒線 station hospital',
  'kuramae-hall': '蔵前会館 精養軒 ロイアルブルー kuramae front',
  'west-5': '西5号館 つばめテラス 学食 食堂 cafeteria w5',
  'west-8e': '西8号館 w8e 情報理工',
  'west-8w': '西8号館 w8w 情報理工',
  'west-9': '西9号館 w9 ディジタル多目的ホール',
  'west-1': '西1号館 w1 登録有形文化財 分析化学',
  'west-2': '西2号館 w2',
  'west-3': '西3号館 w3',
  'west-4': '西4号館 w4',
  'west-6': '西6号館 w6',
  'west-7': '西7号館 w7',
  'south-8': '南8号館 s8 材料',
  'south-6': '南6号館 s6',
  'south-4': '南4号館 s4',
  'east-1': '東1号館 e1',
  'east-2': '東2号館 e2',
  'gsic': '情報基盤センター スパコン tsubame gsic',
  'elsi-1': '石川台7号館 elsi 地球生命研究所 i7',
  'midori-6': '緑が丘6号館 m6 緑が丘ホール',
  'midori-1': '緑が丘1号館 m1 建築',
  'midori-5': '緑が丘5号館 m5 創造プロジェクト',
  'gymnasium': '屋内運動場 体育館 gym sports',
};

const I18N = {
  ja: {
    brandTitle: '東京科学大学 大岡山キャンパス',
    areaAll: '全体', areaEast: '東', areaWest: '西', areaSouth: '南', areaNorth: '北', areaMidori: '緑が丘', areaIshikawa: '石川台',
    modeOrbit: '俯瞰', modeWalk: '歩行', modeTour: '建築ツアー',
    btnRoute: '経路案内', btnXray: '地下透視', btnContours: '等高線',
    lblFloors: '規模', lblElev: '地盤標高', lblYear: '竣工', lblArchitect: '設計', lblFacilities: '主な施設・機能',
    routeTitle: '3D経路 & バリアフリー標高ナビ', routeFrom: '出発地', routeTo: '目的地',
    lyrLabels: 'ラベル', lyrDistricts: '地区色分け', lyrLife: '電車・人', lyrTrees: '植栽',
    searchPlaceholder: '建物・略称・施設を検索 (例: 本館, Taki, W8, チーズケーキ, EEI)',
  },
  en: {
    brandTitle: 'Science Tokyo · Ookayama Campus',
    areaAll: 'All', areaEast: 'East', areaWest: 'West', areaSouth: 'South', areaNorth: 'North', areaMidori: 'Midori', areaIshikawa: 'Ishikawa',
    modeOrbit: 'Orbit', modeWalk: 'Walk', modeTour: 'Arch Tour',
    btnRoute: 'Routing', btnXray: 'X-Ray B1/B2', btnContours: 'Contours',
    lblFloors: 'Scale', lblElev: 'Elevation', lblYear: 'Built', lblArchitect: 'Architect', lblFacilities: 'Key Facilities',
    routeTitle: '3D Route & Elevation Profiler', routeFrom: 'Origin', routeTo: 'Destination',
    lyrLabels: 'Labels', lyrDistricts: 'Districts', lyrLife: 'Trains/People', lyrTrees: 'Foliage',
    searchPlaceholder: 'Search buildings or nicknames (Honkan, Taki, W8, Cheesecake, EEI)',
  },
};

export class HudController {
  constructor(app) {
    this.app = app;
    this.lang = 'ja';
    this.labelsVisible = true;
    this.routeProfile = 'shortest';
    this.hudHidden = false;

    this.labelElements = [];
    this.initProjectedLabels();
    this.populateRouteSelects();
    this.bindEvents();
  }

  initProjectedLabels() {
    const container = document.getElementById('labels-layer');
    container.innerHTML = '';
    const buildings = this.app.campusData.buildings.filter((b) => b.named);

    // Prioritize hero landmarks + major named halls + Midorigaoka Station POI
    for (const b of buildings) {
      const isHero = Boolean(b.heroType);
      const isMajor = isHero || /号館|講堂|80年|情報基盤|屋内運動/.test(b.name);
      if (!isMajor) continue;

      const el = document.createElement('div');
      el.className = `map-label ${isHero ? 'hero' : ''} ${b.area === 'station' ? 'station' : ''}`;
      const dotColor = AREA_COLORS[b.area] || '#38bdf8';
      el.innerHTML = `<span class="label-dot" style="background:${dotColor}"></span><span class="label-txt">${b.name}</span>`;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        this.app.selectBuilding(b.id, true);
      });
      container.appendChild(el);

      const y = (b.groundElev - this.app.terrain.baseElevation) + b.height + (isHero ? 5.5 : 3.2);
      this.labelElements.push({
        el,
        id: b.id,
        area: b.area,
        isHero,
        nameJa: b.name,
        nameEn: b.nameEn,
        worldPos: new THREE.Vector3(b.cx, y, b.cz),
      });
    }

    // Add Midorigaoka Station label
    const midoriSta = this.app.campusData.pois.find((p) => p.id === 'poi-midori-station');
    if (midoriSta) {
      const el = document.createElement('div');
      el.className = 'map-label station';
      el.innerHTML = `<span class="label-dot" style="background:#f97316"></span><span class="label-txt">緑が丘駅</span>`;
      container.appendChild(el);
      this.labelElements.push({
        el,
        id: midoriSta.id,
        area: 'midorigaoka',
        isHero: true,
        nameJa: '緑が丘駅',
        nameEn: 'Midorigaoka Sta.',
        worldPos: new THREE.Vector3(midoriSta.x, this.app.terrain.sampleY(midoriSta.x, midoriSta.z) + 12, midoriSta.z),
      });
    }
  }

  updateProjectedLabels(camera) {
    const layer = document.getElementById('labels-layer');
    if (!this.labelsVisible || this.hudHidden) {
      layer.style.display = 'none';
      return;
    }
    layer.style.display = 'block';

    const w = window.innerWidth;
    const h = window.innerHeight;
    const v = new THREE.Vector3();
    const activeArea = this.app.buildings.activeDistrict;

    for (const item of this.labelElements) {
      const dist = camera.position.distanceTo(item.worldPos);
      // Show hero labels up to 850m, regular named buildings within 360m (or when their district is selected)
      const inDist = item.isHero ? dist < 860 : (dist < 330 || activeArea === item.area);
      const areaOk = activeArea === 'all' || activeArea === item.area || item.isHero;
      if (!inDist || !areaOk) {
        item.el.style.display = 'none';
        continue;
      }

      v.copy(item.worldPos).project(camera);
      if (v.z > 1.0 || v.x < -1.05 || v.x > 1.05 || v.y < -1.05 || v.y > 1.05) {
        item.el.style.display = 'none';
        continue;
      }

      const sx = (v.x * 0.5 + 0.5) * w;
      const sy = (-v.y * 0.5 + 0.5) * h;
      item.el.style.display = 'block';
      item.el.style.left = `${sx.toFixed(1)}px`;
      item.el.style.top = `${sy.toFixed(1)}px`;
      const fade = item.isHero ? 1.0 : THREE.MathUtils.clamp(1 - (dist - 180) / 180, 0.35, 1.0);
      item.el.style.opacity = fade.toFixed(2);
    }
  }

  populateRouteSelects() {
    const fromSel = document.getElementById('route-from');
    const toSel = document.getElementById('route-to');
    const items = [];

    // Stations & Gates first
    for (const p of this.app.campusData.pois) {
      items.push({ key: p.id, label: `📍 ${p.name}`, navNode: p.navNode });
    }
    // Named campus buildings sorted with hero landmarks first
    const bldgs = this.app.campusData.buildings
      .filter((b) => b.named)
      .sort((a, b) => (b.heroType ? 1 : 0) - (a.heroType ? 1 : 0) || a.name.localeCompare(b.name, 'ja'));
    for (const b of bldgs) {
      items.push({ key: b.id, label: `${b.heroType ? '★ ' : ''}${b.name}`, navNode: b.navNode });
    }

    this.routeLocations = new Map(items.map((x) => [x.key, x]));
    const html = items.map((x) => `<option value="${x.key}">${x.label}</option>`).join('');
    fromSel.innerHTML = html;
    toSel.innerHTML = html;

    // Sensible compelling default: Ookayama Station -> West 8E (shows dramatic 15m downhill slope!)
    fromSel.value = 'ookayama-station';
    toSel.value = 'west-8e';
  }

  bindEvents() {
    // Search input
    const searchInput = document.getElementById('search-input');
    const searchResults = document.getElementById('search-results');
    const searchClear = document.getElementById('search-clear');

    const runSearch = () => {
      const q = searchInput.value.trim().toLowerCase();
      searchClear.classList.toggle('hidden', !q);
      if (!q) {
        searchResults.classList.add('hidden');
        return;
      }
      const matches = this.app.campusData.buildings
        .filter((b) => b.named)
        .filter((b) => {
          const alias = SEARCH_ALIASES[b.id] || '';
          const hay = `${b.name} ${b.nameEn} ${b.nickname} ${alias} ${b.facilities.join(' ')}`.toLowerCase();
          return hay.includes(q);
        })
        .slice(0, 12);

      if (!matches.length) {
        searchResults.innerHTML = `<div class="search-item"><span class="search-item-sub">該当する施設が見つかりません</span></div>`;
      } else {
        searchResults.innerHTML = matches
          .map(
            (b) => `
          <div class="search-item" data-id="${b.id}">
            <div>
              <div class="search-item-main">${this.lang === 'en' ? b.nameEn : b.name}</div>
              <div class="search-item-sub">${b.nickname || b.nameEn}</div>
            </div>
            <span class="search-item-tag">${AREA_LABELS[this.lang][b.area] || b.area}</span>
          </div>`
          )
          .join('');
      }
      searchResults.classList.remove('hidden');
    };

    searchInput.addEventListener('input', runSearch);
    searchInput.addEventListener('focus', runSearch);
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      searchClear.classList.add('hidden');
      searchResults.classList.add('hidden');
    });
    searchResults.addEventListener('click', (e) => {
      const item = e.target.closest('.search-item[data-id]');
      if (!item) return;
      searchResults.classList.add('hidden');
      this.app.selectBuilding(item.dataset.id, true);
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-wrap')) searchResults.classList.add('hidden');
    });

    // District filter pills
    document.getElementById('district-pills').addEventListener('click', (e) => {
      const btn = e.target.closest('.pill[data-area]');
      if (!btn) return;
      document.querySelectorAll('#district-pills .pill').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      const area = btn.dataset.area;
      this.app.buildings.setActiveDistrict(area);
      this.app.cameraCtrl.setMode('orbit');
      this.syncModeButtons('orbit');
      this.app.cameraCtrl.focusDistrict(area);
    });

    // Quick Landmark chips
    document.getElementById('quick-landmarks').addEventListener('click', (e) => {
      const btn = e.target.closest('.lm-chip[data-focus]');
      if (!btn) return;
      this.app.selectBuilding(btn.dataset.focus, true);
    });

    // Camera Mode Switcher
    document.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => this.switchMode(btn.dataset.mode));
    });

    // Feature Toggles
    document.getElementById('btn-route-panel').addEventListener('click', () => {
      const panel = document.getElementById('route-panel');
      const willOpen = panel.classList.contains('hidden');
      document.getElementById('inspector-panel').classList.add('hidden');
      panel.classList.toggle('hidden', !willOpen);
      document.getElementById('btn-route-panel').classList.toggle('active', willOpen);
      if (willOpen) this.computeSelectedRoute();
    });

    document.getElementById('btn-xray').addEventListener('click', () => {
      const active = this.app.toggleXray();
      document.getElementById('btn-xray').classList.toggle('active', active);
    });

    document.getElementById('btn-contours').addEventListener('click', () => {
      const active = this.app.toggleContours();
      document.getElementById('btn-contours').classList.toggle('active', active);
    });

    document.getElementById('btn-lang').addEventListener('click', () => {
      this.toggleLanguage();
    });

    document.getElementById('btn-cinematic').addEventListener('click', () => this.setHudHidden(true));
    document.getElementById('btn-restore-hud').addEventListener('click', () => this.setHudHidden(false));
    window.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() === 'h' && document.activeElement?.tagName !== 'INPUT') {
        this.setHudHidden(!this.hudHidden);
      }
    });

    // Inspector actions
    document.getElementById('insp-close').addEventListener('click', () => {
      document.getElementById('inspector-panel').classList.add('hidden');
      this.app.buildings.setSelected(null);
    });
    document.getElementById('insp-route-to').addEventListener('click', () => {
      const selId = this.app.buildings.selectedId;
      if (!selId) return;
      document.getElementById('inspector-panel').classList.add('hidden');
      document.getElementById('route-panel').classList.remove('hidden');
      document.getElementById('btn-route-panel').classList.add('active');
      const toSel = document.getElementById('route-to');
      if (this.routeLocations.has(selId)) toSel.value = selId;
      this.computeSelectedRoute();
    });
    document.getElementById('insp-walk-here').addEventListener('click', () => {
      const entry = this.app.buildings.getEntry(this.app.buildings.selectedId);
      if (!entry) return;
      const b = entry.data;
      const node = this.app.campusData.walkGraph.nodes[b.navNode];
      const wx = node ? node[0] : b.cx;
      const wz = node ? node[1] : b.cz + 20;
      const yaw = Math.atan2(-(b.cx - wx), -(b.cz - wz));
      this.switchMode('walk', { x: wx, z: wz, yaw });
    });

    // Route Planner events
    document.getElementById('route-close').addEventListener('click', () => {
      document.getElementById('route-panel').classList.add('hidden');
      document.getElementById('btn-route-panel').classList.remove('active');
    });
    document.getElementById('route-from').addEventListener('change', () => this.computeSelectedRoute());
    document.getElementById('route-to').addEventListener('change', () => this.computeSelectedRoute());
    document.getElementById('route-swap').addEventListener('click', () => {
      const f = document.getElementById('route-from');
      const t = document.getElementById('route-to');
      [f.value, t.value] = [t.value, f.value];
      this.computeSelectedRoute();
    });
    document.querySelectorAll('.route-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.route-opt').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.routeProfile = btn.dataset.profile;
        this.computeSelectedRoute();
      });
    });
    document.getElementById('btn-clear-route').addEventListener('click', () => {
      this.app.nav.clearRoute();
      document.getElementById('route-summary').classList.add('hidden');
    });
    document.getElementById('btn-walk-route').addEventListener('click', () => {
      if (!this.app.nav.currentRoute) return;
      this.syncModeButtons('walk');
      document.getElementById('walk-hud').classList.remove('hidden');
      document.getElementById('tour-overlay').classList.add('hidden');
      this.app.cameraCtrl.startWalkAlongRoute(this.app.nav.currentRoute);
    });

    // Tour controls
    document.getElementById('tour-prev').addEventListener('click', () => this.app.cameraCtrl.goToTourStep(this.app.cameraCtrl.tourIndex - 1));
    document.getElementById('tour-next').addEventListener('click', () => this.app.cameraCtrl.goToTourStep(this.app.cameraCtrl.tourIndex + 1));
    document.getElementById('tour-pause').addEventListener('click', () => {
      const paused = this.app.cameraCtrl.toggleTourPause();
      document.getElementById('tour-pause').textContent = paused ? '再開' : '一時停止';
    });
    document.getElementById('tour-stop').addEventListener('click', () => this.switchMode('orbit'));

    // Time slider & playback
    const timeSlider = document.getElementById('time-slider');
    timeSlider.addEventListener('input', () => {
      this.app.setTimeOfDay(parseFloat(timeSlider.value));
    });
    document.getElementById('btn-time-play').addEventListener('click', () => {
      const playing = this.app.toggleTimePlay();
      const btn = document.getElementById('btn-time-play');
      btn.textContent = playing ? '❚❚' : '▶';
      btn.classList.toggle('playing', playing);
    });

    // Season switcher
    document.querySelectorAll('.season-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.season-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.app.setSeason(btn.dataset.season);
      });
    });

    // Layer toggles
    document.getElementById('toggle-labels').addEventListener('click', (e) => {
      this.labelsVisible = !this.labelsVisible;
      e.target.classList.toggle('active', this.labelsVisible);
    });
    document.getElementById('toggle-district-color').addEventListener('click', (e) => {
      const on = !this.app.buildings.districtMode;
      this.app.buildings.setDistrictColorMode(on);
      e.target.classList.toggle('active', on);
    });
    document.getElementById('toggle-life').addEventListener('click', (e) => {
      const on = !this.app.living.lifeGroup.visible;
      this.app.living.setLifeVisible(on);
      e.target.classList.toggle('active', on);
    });
    document.getElementById('toggle-trees').addEventListener('click', (e) => {
      const on = !this.app.foliage.treesGroup.visible;
      this.app.foliage.setTreesVisible(on);
      e.target.classList.toggle('active', on);
    });
    document.getElementById('toggle-reset-cam').addEventListener('click', () => {
      this.syncModeButtons('orbit');
      document.getElementById('walk-hud').classList.add('hidden');
      document.getElementById('tour-overlay').classList.add('hidden');
      this.app.cameraCtrl.resetView();
    });
  }

  switchMode(mode, walkStart = null) {
    this.syncModeButtons(mode);
    document.getElementById('walk-hud').classList.toggle('hidden', mode !== 'walk');
    document.getElementById('tour-overlay').classList.toggle('hidden', mode !== 'tour');
    if (mode === 'tour') {
      document.getElementById('inspector-panel').classList.add('hidden');
      document.getElementById('route-panel').classList.add('hidden');
      document.getElementById('btn-route-panel').classList.remove('active');
    }
    this.app.cameraCtrl.setMode(mode, walkStart);
  }

  syncModeButtons(mode) {
    document.querySelectorAll('.mode-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === mode);
    });
  }

  updateTourCard(index, stop) {
    document.getElementById('tour-step').textContent = `${String(index + 1).padStart(2, '0')} / ${String(ARCHITECTURAL_TOUR.length).padStart(2, '0')}`;
    document.getElementById('tour-title').textContent = this.lang === 'en' ? stop.titleEn : stop.titleJa;
    document.getElementById('tour-desc').textContent = this.lang === 'en' ? stop.descEn : stop.descJa;
    this.app.buildings.setSelected(stop.id);
  }

  showInspector(b) {
    document.getElementById('route-panel').classList.add('hidden');
    document.getElementById('btn-route-panel').classList.remove('active');
    const panel = document.getElementById('inspector-panel');
    panel.classList.remove('hidden');

    document.getElementById('insp-area').textContent = AREA_LABELS[this.lang][b.area] || b.area;
    document.getElementById('insp-heritage').classList.toggle('hidden', !b.heritage);
    document.getElementById('insp-name').textContent = this.lang === 'en' ? b.nameEn : b.name;
    document.getElementById('insp-name-en').textContent = this.lang === 'en' ? b.name : b.nameEn;

    const nickEl = document.getElementById('insp-nickname');
    nickEl.textContent = b.nickname;
    nickEl.classList.toggle('hidden', !b.nickname);

    document.getElementById('insp-floors').textContent = `${b.levels}F · ${b.height.toFixed(1)}m`;
    document.getElementById('insp-elev').textContent = `${b.groundElev.toFixed(1)}m`;
    document.getElementById('insp-year').textContent = b.year ? `${b.year}` : '—';

    const archWrap = document.getElementById('insp-architect-wrap');
    const archTxt = this.lang === 'en' ? (b.architectEn || b.architect) : b.architect;
    archWrap.classList.toggle('hidden', !archTxt);
    document.getElementById('insp-architect').textContent = archTxt;

    document.getElementById('insp-desc').textContent = this.lang === 'en' ? b.descEn : b.descJa;

    const facWrap = document.getElementById('insp-fac-wrap');
    facWrap.classList.toggle('hidden', !b.facilities?.length);
    document.getElementById('insp-fac-tags').innerHTML = (b.facilities || [])
      .map((f) => `<span class="fac-tag">${f}</span>`)
      .join('');
  }

  computeSelectedRoute() {
    const fKey = document.getElementById('route-from').value;
    const tKey = document.getElementById('route-to').value;
    const fromLoc = this.routeLocations.get(fKey);
    const toLoc = this.routeLocations.get(tKey);
    if (!fromLoc || !toLoc || fKey === tKey) return;

    const route = this.app.nav.findPath(fromLoc.navNode, toLoc.navNode, this.routeProfile);
    if (!route) return;

    document.getElementById('route-summary').classList.remove('hidden');
    document.getElementById('rt-dist').textContent = `${route.totalDist}m`;
    document.getElementById('rt-time').textContent = `${route.walkMin}分`;
    document.getElementById('rt-gain').textContent = `+${route.elevGain}m`;
    document.getElementById('rt-slope').textContent = `${route.maxSlopePct}%`;
    document.getElementById('rt-elev-range').textContent = `${route.minElev}m–${route.maxElev}m`;

    this.renderElevationSvg(route);

    // Frame route gently in camera
    const mid = route.curve.getPointAt(0.5);
    const span = Math.max(90, Math.min(340, route.totalDist * 0.72));
    this.app.cameraCtrl.flyTo(
      new THREE.Vector3(mid.x + span * 0.6, mid.y + span * 0.65, mid.z - span * 0.55),
      mid,
      1.15
    );
  }

  renderElevationSvg(route) {
    const svg = document.getElementById('elev-profile-svg');
    const W = 300, H = 96;
    const padL = 6, padR = 6, padT = 10, padB = 14;
    const minE = Math.min(route.minElev - 1.5, 16);
    const maxE = Math.max(route.maxElev + 1.5, minE + 8);
    const totalD = Math.max(1, route.totalDist);

    const pts = route.samples.map((s) => {
      const x = padL + (s.dist / totalD) * (W - padL - padR);
      const y = H - padB - ((s.elev - minE) / (maxE - minE)) * (H - padT - padB);
      return [x, y];
    });
    const lineD = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const areaD = `${lineD} L${pts[pts.length - 1][0].toFixed(1)},${H - padB} L${pts[0][0].toFixed(1)},${H - padB} Z`;
    const strokeCol = route.profile === 'accessible' ? '#34d399' : '#38bdf8';

    svg.innerHTML = `
      <defs>
        <linearGradient id="elevGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${strokeCol}" stop-opacity="0.52"/>
          <stop offset="100%" stop-color="${strokeCol}" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="rgba(148,163,184,0.25)" stroke-width="1"/>
      <path d="${areaD}" fill="url(#elevGrad)"/>
      <path d="${lineD}" fill="none" stroke="${strokeCol}" stroke-width="2.2" stroke-linejoin="round"/>
      <line id="elev-hover-line" x1="0" y1="${padT}" x2="0" y2="${H - padB}" stroke="#facc15" stroke-width="1.2" stroke-dasharray="3 2" visibility="hidden"/>
      <circle id="elev-hover-dot" cx="0" cy="0" r="3.6" fill="#facc15" stroke="#0f172a" stroke-width="1.2" visibility="hidden"/>
    `;

    svg.onmousemove = (e) => {
      const rect = svg.getBoundingClientRect();
      const frac = THREE.MathUtils.clamp((e.clientX - rect.left) / rect.width, 0, 1);
      this.app.nav.setProbeAtFraction(frac);
      const targetD = frac * totalD;
      let best = route.samples[0];
      for (const s of route.samples) {
        if (Math.abs(s.dist - targetD) < Math.abs(best.dist - targetD)) best = s;
      }
      const hx = padL + (best.dist / totalD) * (W - padL - padR);
      const hy = H - padB - ((best.elev - minE) / (maxE - minE)) * (H - padT - padB);
      const hl = svg.querySelector('#elev-hover-line');
      const hd = svg.querySelector('#elev-hover-dot');
      if (hl && hd) {
        hl.setAttribute('x1', hx); hl.setAttribute('x2', hx); hl.setAttribute('visibility', 'visible');
        hd.setAttribute('cx', hx); hd.setAttribute('cy', hy); hd.setAttribute('visibility', 'visible');
      }
    };
    svg.onmouseleave = () => {
      this.app.nav.hideProbe();
      svg.querySelector('#elev-hover-line')?.setAttribute('visibility', 'hidden');
      svg.querySelector('#elev-hover-dot')?.setAttribute('visibility', 'hidden');
    };
  }

  updateTimeDisplay(hour, phaseLabel) {
    const h = Math.floor(hour) % 24;
    const m = Math.floor((hour - Math.floor(hour)) * 60);
    document.getElementById('time-display').textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    document.getElementById('sun-phase-label').textContent = phaseLabel;
    document.getElementById('time-slider').value = hour.toFixed(2);
  }

  updateTelemetry(camera, mode) {
    const focus = mode === 'walk' ? camera.position : this.app.cameraCtrl.controls.target;
    const meta = this.app.campusData.meta;
    const lat = meta.originLat - focus.z / meta.mPerLat;
    const lon = meta.originLon + focus.x / meta.mPerLon;
    const elev = this.app.terrain.sampleRealElevation(focus.x, focus.z);

    document.getElementById('telemetry-coord').textContent = `${lat.toFixed(4)}°N ${lon.toFixed(4)}°E`;
    document.getElementById('telemetry-elev').textContent = `ELV ${elev.toFixed(1)}m`;

    if (mode === 'walk') {
      document.getElementById('walk-elev').textContent = `${elev.toFixed(1)} m`;
      let near = null, bestD = Infinity;
      for (const b of this.app.campusData.buildings) {
        if (!b.named) continue;
        const d = Math.hypot(b.cx - focus.x, b.cz - focus.z);
        if (d < bestD) { bestD = d; near = b; }
      }
      document.getElementById('walk-nearest').textContent = near
        ? `${this.lang === 'en' ? near.nameEn : near.name} (${Math.round(bestD)}m)`
        : '—';
    }
  }

  toggleLanguage() {
    this.lang = this.lang === 'ja' ? 'en' : 'ja';
    document.getElementById('btn-lang').textContent = this.lang === 'ja' ? 'EN' : '日本語';
    const dict = I18N[this.lang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.dataset.i18n;
      if (dict[k]) el.textContent = dict[k];
    });
    document.getElementById('search-input').placeholder = dict.searchPlaceholder;
    for (const item of this.labelElements) {
      const txt = item.el.querySelector('.label-txt');
      if (txt) txt.textContent = this.lang === 'en' ? item.nameEn : item.nameJa;
    }
    if (this.app.buildings.selectedId) {
      const entry = this.app.buildings.getEntry(this.app.buildings.selectedId);
      if (entry) this.showInspector(entry.data);
    }
  }

  setHudHidden(hidden) {
    this.hudHidden = hidden;
    document.getElementById('hud').classList.toggle('hud-hidden', hidden);
    document.getElementById('btn-restore-hud').classList.toggle('hidden', !hidden);
  }
}
