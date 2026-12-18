/**
 * Process raw OpenStreetMap + GSI 5m Laser DEM tiles into optimized
 * 3D digital twin datasets for Institute of Science Tokyo (Ookayama Campus).
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAW_DIR = path.resolve(__dirname, '../raw-geo');
const OUT_DIR = path.resolve(__dirname, '../src/data');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Local metric coordinate system centered on Ookayama Campus
const ORIGIN_LAT = 35.6050;
const ORIGIN_LON = 139.6832;
const M_PER_LAT = 110946.0;
const M_PER_LON = 111320.0 * Math.cos((ORIGIN_LAT * Math.PI) / 180);

// World bounds in meters (X: West..East, Z: North(-)..South(+))
const WORLD = {
  minX: -580,
  maxX: 540,
  minZ: -520,
  maxZ: 520,
  gridW: 168,
  gridH: 156,
};

function latLonToXZ(lat, lon) {
  return [
    +((lon - ORIGIN_LON) * M_PER_LON).toFixed(2),
    +(-(lat - ORIGIN_LAT) * M_PER_LAT).toFixed(2),
  ];
}

function xzToLatLon(x, z) {
  return {
    lat: ORIGIN_LAT - z / M_PER_LAT,
    lon: ORIGIN_LON + x / M_PER_LON,
  };
}

// ---------- PNG Decoder (Pure Node.js zlib) ----------
function decodePng(filePath) {
  const buf = fs.readFileSync(filePath);
  let pos = 8;
  let w = 0, h = 0, ct = 0;
  const idats = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      ct = data[9];
    } else if (type === 'IDAT') {
      idats.push(data);
    } else if (type === 'IEND') {
      break;
    }
    pos += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idats));
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : 1;
  const stride = w * bpp;
  const out = Buffer.alloc(h * stride);
  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < h; y++) {
    const filter = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x];
      const a = x >= bpp ? out[y * stride + x - bpp] : 0;
      const b = y > 0 ? out[(y - 1) * stride + x] : 0;
      const c = x >= bpp && y > 0 ? out[(y - 1) * stride + x - bpp] : 0;
      let val = v;
      if (filter === 1) val = (v + a) & 255;
      else if (filter === 2) val = (v + b) & 255;
      else if (filter === 3) val = (v + ((a + b) >> 1)) & 255;
      else if (filter === 4) val = (v + paeth(a, b, c)) & 255;
      out[y * stride + x] = val;
    }
  }
  return { w, h, bpp, data: out };
}

// ---------- GSI DEM Sampler ----------
class GsiDemSampler {
  constructor() {
    const meta = JSON.parse(fs.readFileSync(path.join(RAW_DIR, 'dem-tiles.json'), 'utf8'));
    this.zoom = meta.zoom;
    this.tiles = new Map();
    for (const t of meta.tiles) {
      const img = decodePng(path.join(RAW_DIR, t.filename));
      const elev = new Float32Array(img.w * img.h);
      for (let i = 0; i < img.w * img.h; i++) {
        const r = img.data[i * img.bpp];
        const g = img.data[i * img.bpp + 1];
        const b = img.data[i * img.bpp + 2];
        const x = (r << 16) + (g << 8) + b;
        if (x === 8388608) {
          elev[i] = NaN;
        } else {
          elev[i] = x < 8388608 ? x * 0.01 : (x - 16777216) * 0.01;
        }
      }
      // Fill invalid pixels (water bodies / voids) with neighbor average iteratively
      for (let pass = 0; pass < 16; pass++) {
        let changed = 0;
        for (let y = 0; y < img.h; y++) {
          for (let x = 0; x < img.w; x++) {
            const idx = y * img.w + x;
            if (Number.isNaN(elev[idx])) {
              let sum = 0, cnt = 0;
              for (const [dx, dy] of [[-1,0],[1,0],[0,-1],[0,1]]) {
                const nx = x + dx, ny = y + dy;
                if (nx >= 0 && nx < img.w && ny >= 0 && ny < img.h) {
                  const v = elev[ny * img.w + nx];
                  if (!Number.isNaN(v)) { sum += v; cnt++; }
                }
              }
              if (cnt > 0) { elev[idx] = sum / cnt; changed++; }
            }
          }
        }
        if (changed === 0) break;
      }
      for (let i = 0; i < elev.length; i++) if (Number.isNaN(elev[i])) elev[i] = 16.0;
      this.tiles.set(`${t.x}_${t.y}`, { w: img.w, h: img.h, elev });
    }
  }

  sampleLatLon(lat, lon) {
    const n = 2 ** this.zoom;
    const fx = ((lon + 180) / 360) * n;
    const latRad = (lat * Math.PI) / 180;
    const fy = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
    const tx = Math.floor(fx);
    const ty = Math.floor(fy);
    const tile = this.tiles.get(`${tx}_${ty}`);
    if (!tile) return 28.0;
    const px = (fx - tx) * tile.w - 0.5;
    const py = (fy - ty) * tile.h - 0.5;
    const x0 = Math.max(0, Math.min(tile.w - 1, Math.floor(px)));
    const y0 = Math.max(0, Math.min(tile.h - 1, Math.floor(py)));
    const x1 = Math.min(tile.w - 1, x0 + 1);
    const y1 = Math.min(tile.h - 1, y0 + 1);
    const ux = Math.max(0, Math.min(1, px - x0));
    const uy = Math.max(0, Math.min(1, py - y0));
    const v00 = tile.elev[y0 * tile.w + x0];
    const v10 = tile.elev[y0 * tile.w + x1];
    const v01 = tile.elev[y1 * tile.w + x0];
    const v11 = tile.elev[y1 * tile.w + x1];
    return (v00 * (1 - ux) + v10 * ux) * (1 - uy) + (v01 * (1 - ux) + v11 * ux) * uy;
  }

  sampleXZ(x, z) {
    const { lat, lon } = xzToLatLon(x, z);
    return this.sampleLatLon(lat, lon);
  }
}

// ---------- Architectural Enrichment Catalog ----------
// Exact architectural specs, designers, stories, and nicknames for Science Tokyo Ookayama Campus
const ARCH_CATALOG = {
  '本館': {
    slug: 'main-building',
    heroType: 'main-building',
    area: 'east',
    levels: 4,
    height: 18.5,
    year: 1934,
    heritage: true,
    architect: '東京工業大学建築課（橘節男ら）',
    architectEn: 'Tokyo Tech Architectural Office',
    nameEn: 'Main Building (Honkan)',
    nickname: '時計台・登録有形文化財',
    facadeStyle: 'heritage-tile',
    facilities: ['理学院・工学院研究室', '大会議室', '本館前桜並木・芝生広場', '時計塔'],
    descJa: '1934年竣工、国の登録有形文化財。スクラッチタイル貼りの外壁、伊豆石のポーチ、左右対称の重厚なファサードと中央の時計塔が東京科学大学大岡山キャンパスの象徴となっています。西面には斜面の高低差を活かした連アーチのロッジアが配されています。',
    descEn: 'Completed in 1934 and designated a Registered Tangible Cultural Property. Featuring scratch-tile facades, Izu stone portico, and its iconic central clock tower facing the sakura promenade.',
  },
  '本館講義棟': {
    slug: 'main-lecture',
    area: 'east',
    levels: 3,
    height: 13.0,
    year: 1966,
    nameEn: 'Main Building Lecture Hall',
    facadeStyle: 'heritage-tile',
    facilities: ['大講義室 (H101等)', '階段教室'],
    descJa: '本館中庭に面して配置された大規模講義棟。基幹授業やシンポジウムに広く使用されます。',
    descEn: 'Large lecture wing tucked into the Main Building courtyard, hosting core undergraduate lectures.',
  },
  '百年記念館': {
    slug: 'centennial-hall',
    heroType: 'centennial-hall',
    area: 'east',
    levels: 4,
    height: 21.5,
    year: 1987,
    architect: '篠原一男',
    architectEn: 'Kazuo Shinohara',
    nameEn: 'Centennial Hall (Science Tokyo Museum)',
    nickname: '通称「ガンダム」・ポストモダン名建築',
    facadeStyle: 'shinohara-metal',
    facilities: ['東京科学大学博物館', 'T-POT コモンズ', '4F レストラン「角笛」', 'フェライト記念資料室'],
    descJa: '日本現代建築の巨匠・篠原一男の代表作。アルミパネルと幾何学ボリュームの上部を、直径11mのステンレス製ハーフシリンダー（半円柱）が斜めに貫通する極めて前衛的な造形を誇ります。正門脇でキャンパスの顔として強烈な存在感を放っています。',
    descEn: 'Masterpiece of Japanese postmodern architecture by Kazuo Shinohara (1987), crowned by an 11-meter-diameter stainless-steel half-cylinder cutting diagonally across geometric aluminum volumes.',
  },
  'Hisao & Hiroko Taki Plaza': {
    slug: 'taki-plaza',
    heroType: 'taki-plaza',
    area: 'east',
    levels: 3,
    height: 9.8,
    year: 2020,
    architect: '隈研吾建築都市設計事務所',
    architectEn: 'Kengo Kuma & Associates',
    nameEn: 'Hisao & Hiroko Taki Plaza',
    nickname: '緑の丘・国際交流拠点',
    facadeStyle: 'kuma-wood',
    facilities: ['学生支援課・教務窓口', '国際交流ラウンジ', 'カフェ', 'B2F イベントスペース', '図書館地下連絡通路'],
    descJa: '建築家・隈研吾の設計による学生交流・国際交流の中核拠点。正門から本館時計塔への眺望を守るため建物の過半を地下2層に収め、地上部は扇状に広がる「緑の丘」と人工木デッキ・木ルーバーで地形と一体化させています。地下で附属図書館と直結しています。',
    descEn: 'Designed by Kengo Kuma (2020) as a terraced green hill with cantilevered timber decks and warm wood louvers, preserving the sightline from the Main Gate to the Main Building clock tower while connecting underground to the Library.',
  },
  '附属図書館': {
    slug: 'library',
    heroType: 'library',
    area: 'east',
    levels: 3,
    height: 12.6,
    year: 2011,
    architect: '安田幸一研究室＋佐藤総合計画（構造：竹内徹）',
    architectEn: 'Koichi Yasuda + AXS Satow',
    nameEn: 'Institute Library (Ookayama)',
    nickname: '通称「チーズケーキ」',
    facadeStyle: 'glass-louver',
    facilities: ['地上学習棟 (1F-3F)', 'B1F-B2F 大閲覧空間・書庫', 'グループ学習室', '屋上緑化テラス'],
    descJa: '鋭角な三角形のガラス張り外観から学生に「チーズケーキ」の愛称で親しまれる名建築。V字型鉄骨構造と太陽光パネル内蔵の縦型ルーバーが特徴で、メインの蔵書・閲覧空間は地下1〜2階の大空間に広がっています。',
    descEn: 'Affectionately nicknamed "Cheesecake" for its sharp triangular glazed learning wing supported by V-shaped steel braces and photovoltaic vertical louvers, hovering above two expansive subterranean library floors.',
  },
  '70周年記念講堂': {
    slug: 'auditorium',
    heroType: 'auditorium',
    area: 'west',
    levels: 2,
    height: 13.5,
    year: 1955,
    heritage: true,
    architect: '谷口吉郎',
    architectEn: 'Yoshiro Taniguchi',
    nameEn: '70th Anniversary Auditorium',
    nickname: '登録有形文化財・谷口吉郎の名作',
    facadeStyle: 'midcentury-modern',
    facilities: ['大講堂（約900席）', '入学式・学位記授与式会場', '国際会議'],
    descJa: '昭和モダニズムの巨匠・谷口吉郎設計（1955年竣工、登録有形文化財）。本館前プロムナードの軸線上に正対し、薄く伸びる水平の庇、緩やかなヴォールト屋根、繊細な陰影を刻む雁行窓とテラコッタ装飾壁が美しい名建築です。',
    descEn: 'Designed by modernist master Yoshiro Taniguchi (1955, Registered Cultural Property). Aligned on the ceremonial axis opposite the Main Building, featuring a slender vaulted roof, thin cantilevered eaves, and rhythmic staggered windows.',
  },
  '大岡山北3号館': {
    slug: 'eei-building',
    heroType: 'eei-building',
    area: 'north',
    levels: 7,
    height: 29.5,
    year: 2012,
    architect: '東京工業大学（塚本由晴・竹内徹ほか）＋日本設計',
    architectEn: 'Yoshiharu Tsukamoto, Toru Takeuchi & Nihon Sekkei',
    nameEn: 'EEI Building (Environmental Energy Innovation Bldg. / North 3)',
    nickname: 'EEI棟・グリーンヒルズ1号館（ソーラーエンベロープ）',
    facadeStyle: 'solar-envelope',
    facilities: ['環境エネルギーイノベーション研究拠点', '燃料電池・次世代太陽電池ラボ', '屋上メガソーラー'],
    descJa: '「グリーンヒルズ構想」の中核をなす地上7階建ての最先端サステナブル建築。外壁と屋根を約4,500枚もの太陽電池パネルによる「ソーラーエンベロープ」が包み込み、電力自給とCO2の60%以上削減を実現。グッドデザイン金賞受賞。',
    descEn: 'Flagship sustainable research tower wrapped in a 4,500-panel "Solar Envelope" generating on-site renewable power and cutting carbon emissions by over 60%. Winner of the Good Design Gold Award.',
  },
  '大岡山西1号館': {
    slug: 'west-1',
    heroType: 'west-1',
    area: 'west',
    levels: 3,
    height: 13.5,
    year: 1931,
    heritage: true,
    architect: '東京工業大学建築課',
    architectEn: 'Tokyo Tech Architectural Office',
    nameEn: 'West Bldg. 1 (Former Analytical Chemistry Lab)',
    nickname: '登録有形文化財・旧分析化学実験室',
    facadeStyle: 'heritage-tile',
    facilities: ['理学院・物質理工学院研究施設', '歴史的アーチ意匠'],
    descJa: '本館より古い1931年（昭和6年）竣工の登録有形文化財。旧分析化学実験室として建設され、スクラッチタイルとロマネスク調意匠、特徴的な塔屋を現在まで美しく留めています。',
    descEn: 'Completed in 1931 (older than the Main Building) as the Analytical Chemistry Laboratory. A Registered Tangible Cultural Property showcasing warm scratch tiles and Romanesque detailing.',
  },
  '大岡山西5号館': {
    slug: 'west-5',
    heroType: 'west-5',
    area: 'west',
    levels: 4,
    height: 16.5,
    year: 2003,
    nameEn: 'West Bldg. 5 (Tsubame Terrace)',
    nickname: 'つばめテラス・西地区メイン食堂',
    facadeStyle: 'modern-glass',
    facilities: ['第一食堂「つばめテラス」', '大講義室 (W531/W541)', '生協ショップ'],
    descJa: '学生生活の中心となる第一食堂「つばめテラス」や大規模講義室を備えた西地区の中核棟。急斜面に建つため北側・南側でフロアレベルが異なります。',
    descEn: 'Heart of student dining housing the main "Tsubame Terrace" cafeteria alongside major lecture theaters, stepped deftly into the West Area hillside.',
  },
  '大岡山西8号館(E)': {
    slug: 'west-8e',
    heroType: 'west-8',
    area: 'west',
    levels: 10,
    height: 39.0,
    year: 2005,
    nameEn: 'West Bldg. 8 (East Wing)',
    nickname: 'W8E・情報理工学院高層棟',
    facadeStyle: 'highrise-tech',
    facilities: ['情報理工学院研究室', '講義室・演習室', 'W棟連絡ブリッジ'],
    descJa: '西地区のスカイラインを形作る10階建ての高層研究棟（東棟）。西8号館W棟と空中ブリッジで連結し、情報科学・計算機科学の最先端研究が行われています。',
    descEn: 'Ten-story high-rise research tower (East Wing) shaping the West Area skyline, linked via skybridge to W8W and housing the School of Computing.',
  },
  '大岡山西8号館(W)': {
    slug: 'west-8w',
    heroType: 'west-8',
    area: 'west',
    levels: 10,
    height: 39.0,
    year: 2005,
    nameEn: 'West Bldg. 8 (West Wing)',
    nickname: 'W8W・情報系ツインタワー',
    facadeStyle: 'highrise-tech',
    facilities: ['情報理工学院・工学院研究室', '計算機演習室', 'E棟連絡ブリッジ'],
    descJa: '西8号館東棟と対をなす10階建て高層棟（西棟）。急斜面下にグラウンドを望む抜群の眺望を持ち、夜遅くまで研究室の灯りがともります。',
    descEn: 'Ten-story twin tower (West Wing) overlooking the sports ground valley below, bustling with computing labs day and night.',
  },
  '大岡山西9号館': {
    slug: 'west-9',
    heroType: 'west-9',
    area: 'west',
    levels: 7,
    height: 29.0,
    year: 2004,
    nameEn: 'West Bldg. 9 (Digital Multi-Purpose Hall)',
    nickname: 'W9・ディジタル多目的ホール',
    facadeStyle: 'modern-glass',
    facilities: ['ディジタル多目的ホール', 'コラボレーションルーム', '環境・社会理工学院研究室'],
    descJa: '開放的なガラスアトリウムとディジタル多目的ホールを擁する現代的研究・交流棟。学会・国際シンポジウムや建築系講評会の主要舞台です。',
    descEn: 'Contemporary academic hub featuring a soaring glass atrium and the Digital Multi-Purpose Hall used for international symposia and architectural juries.',
  },
  '東工大蔵前会館': {
    slug: 'kuramae-hall',
    heroType: 'kuramae-hall',
    area: 'north',
    levels: 4,
    height: 17.5,
    year: 2009,
    architect: '竹中工務店・東京工業大学',
    architectEn: 'Takenaka Corp. & Tokyo Tech',
    nameEn: 'Science Tokyo Front (Kuramae Hall)',
    nickname: '蔵前ホール・精養軒',
    facadeStyle: 'modern-stone',
    facilities: ['くらまえホール', 'ロイアルブルーホール', 'レストラン精養軒', '同窓会拠点'],
    descJa: '大岡山駅正面に建つ社会連携・同窓会交流の拠点。端正な石張りと大ガラスファサード、ピロティ空間が駅前とキャンパスを優雅に結びます。',
    descEn: 'Public interface building directly facing Ookayama Station, housing Kuramae Hall, Royal Blue Hall, and Restaurant Seiyoken.',
  },
  '大岡山駅・東急病院': {
    slug: 'ookayama-station',
    heroType: 'ookayama-station',
    area: 'station',
    levels: 6,
    height: 25.0,
    year: 2007,
    architect: '安田幸一ほか（駅舎デザイン監修）',
    architectEn: 'Koichi Yasuda / Tokyu Architects',
    nameEn: 'Ookayama Station & Tokyu Hospital',
    nickname: '日本初の駅上病院・大井町線＆目黒線ハブ',
    facadeStyle: 'station-hospital',
    facilities: ['東急目黒線（地下ホーム）', '東急大井町線（地下ホーム）', '東急病院', '駅前広場・正門直結'],
    descJa: '東急目黒線・大井町線が立体交差するキャンパスの玄関口。地下駅舎の真上に日本初の駅上病院である東急病院が建ち、屋上緑化と繊細なルーバー外装が駅前景観を彩ります。地下透視モードで地下ホームと線路構造を確認できます。',
    descEn: 'Gateway to the campus serving Tokyu Meguro and Oimachi Lines underground, topped by Japan\'s first station-top hospital (Tokyu Hospital). Toggle X-Ray mode to inspect the subterranean platforms.',
  },
  '石川台7号館 (ELSI-1)': {
    slug: 'elsi-1',
    heroType: 'elsi-1',
    area: 'ishikawadai',
    levels: 3,
    height: 14.5,
    year: 2015,
    nameEn: 'Ishikawadai Bldg. 7 (ELSI-1)',
    nickname: '地球生命研究所 (WPI-ELSI)',
    facadeStyle: 'modern-glass',
    facilities: ['世界トップレベル研究拠点 ELSI', '三島ホール', 'アゴラ交流空間'],
    descJa: '地球と生命の起源を国際的・学際的に探究する世界トップレベル研究拠点「地球生命研究所（ELSI）」の本館。自然光を取り込む開放的なアトリウムと木調ルーバーが特徴です。',
    descEn: 'Headquarters of the Earth-Life Science Institute (WPI-ELSI), an international research center investigating the origins of Earth and life.',
  },
  '大岡山南8号館': {
    slug: 'south-8',
    area: 'south',
    levels: 8,
    height: 31.0,
    nameEn: 'South Bldg. 8',
    facadeStyle: 'highrise-tech',
    facilities: ['物質理工学院（材料系）', '講義室', '南7号館5F連絡通路'],
    descJa: '南地区のランドマークとなる8階建ての高層研究棟。物質理工学院の実験室・研究室が集結しています。',
    descEn: 'Eight-story research tower anchoring the South Area, home to Materials Science and Engineering labs.',
  },
  '大岡山南6号館': {
    slug: 'south-6',
    area: 'south',
    levels: 5,
    height: 19.5,
    nameEn: 'South Bldg. 6',
    facadeStyle: 'concrete-academic',
    facilities: ['環境・社会理工学院', '南門側主要棟'],
    descJa: '南門近くに建つ中層研究・教育棟。',
    descEn: 'Academic and research building situated near the South Gate.',
  },
  '大岡山南4号館': {
    slug: 'south-4',
    area: 'south',
    levels: 6,
    height: 23.0,
    nameEn: 'South Bldg. 4',
    facadeStyle: 'concrete-academic',
    facilities: ['物質理工学院・工学院研究室', '講義室'],
    descJa: '南地区中心部に建つ研究・講義棟。',
    descEn: 'Core research and classroom building in the central South Area.',
  },
  '大岡山南3号館': {
    slug: 'south-3',
    area: 'south',
    levels: 5,
    height: 19.5,
    nameEn: 'South Bldg. 3',
    facadeStyle: 'concrete-academic',
    facilities: ['工学院・物質理工学院'],
    descJa: '南地区の工学系研究棟。',
    descEn: 'Engineering research building in the South Area.',
  },
  '大岡山南2号館': {
    slug: 'south-2',
    area: 'south',
    levels: 5,
    height: 19.5,
    nameEn: 'South Bldg. 2',
    facadeStyle: 'concrete-academic',
    facilities: ['工学院研究室'],
    descJa: '南地区の主要研究棟の一つ。',
    descEn: 'Engineering laboratory building in the South Area.',
  },
  '大岡山南1号館': {
    slug: 'south-1',
    area: 'south',
    levels: 4,
    height: 16.0,
    nameEn: 'South Bldg. 1',
    facadeStyle: 'concrete-academic',
    facilities: ['化学・応用化学研究棟'],
    descJa: '本館南側に隣接する研究棟。',
    descEn: 'Chemistry and engineering research wing south of the Main Building.',
  },
  '大岡山東1号館': {
    slug: 'east-1',
    area: 'east',
    levels: 5,
    height: 20.5,
    year: 1996,
    nameEn: 'East Bldg. 1',
    facadeStyle: 'modern-stone',
    facilities: ['理学院（化学系等）', '実験室'],
    descJa: '1996年竣工の地上5階建て研究棟。理学院化学系などの研究室が入居しています。',
    descEn: 'Five-story research building completed in 1996 housing School of Science chemistry laboratories.',
  },
  '大岡山東2号館': {
    slug: 'east-2',
    area: 'east',
    levels: 5,
    height: 20.0,
    nameEn: 'East Bldg. 2',
    facadeStyle: 'modern-stone',
    facilities: ['理学院研究室'],
    descJa: '東1号館に隣接する5階建ての研究棟。',
    descEn: 'Five-story research building adjacent to East Bldg. 1.',
  },
  '大岡山西2号館': {
    slug: 'west-2',
    area: 'west',
    levels: 4,
    height: 16.5,
    nameEn: 'West Bldg. 2',
    facadeStyle: 'concrete-academic',
    facilities: ['西3号館直結', '語学・教養講義室'],
    descJa: '西3号館と内部で連結し、多くの1年次講義が行われる西地区の主要講義・研究棟。',
    descEn: 'Directly connected to West Bldg. 3, hosting freshman lectures and laboratories.',
  },
  '大岡山西3号館': {
    slug: 'west-3',
    area: 'west',
    levels: 7,
    height: 27.5,
    nameEn: 'West Bldg. 3',
    facadeStyle: 'concrete-academic',
    facilities: ['講義室', '工学院・情報理工学院研究室'],
    descJa: '西地区斜面に建つ7階建て研究・講義棟。西2号館と一体的に機能します。',
    descEn: 'Seven-story classroom and research building anchored into the West Area slope.',
  },
  '大岡山西4号館': {
    slug: 'west-4',
    area: 'west',
    levels: 4,
    height: 16.0,
    nameEn: 'West Bldg. 4',
    facadeStyle: 'concrete-academic',
    facilities: ['研究室・講義室'],
    descJa: '西地区南側の中層研究棟。',
    descEn: 'Mid-rise research building on the southern West Area slope.',
  },
  '大岡山西6号館': {
    slug: 'west-6',
    area: 'west',
    levels: 4,
    height: 16.5,
    nameEn: 'West Bldg. 6',
    facadeStyle: 'concrete-academic',
    facilities: ['研究室・実験室', 'グラウンド隣接'],
    descJa: '西地区北西側、グラウンドを見下ろす位置に建つ研究棟。',
    descEn: 'Research building overlooking the central sports ground.',
  },
  '大岡山西7号館': {
    slug: 'west-7',
    area: 'west',
    levels: 4,
    height: 15.5,
    nameEn: 'West Bldg. 7',
    facadeStyle: 'concrete-academic',
    facilities: ['実験・研究施設'],
    descJa: '西4号館南側に位置する研究棟。',
    descEn: 'Laboratory building adjacent to West Bldg. 4.',
  },
  '大岡山西講義棟1': {
    slug: 'west-lec-1',
    area: 'west',
    levels: 3,
    height: 14.0,
    nameEn: 'West Lecture Bldg. 1 (Lecture Theater)',
    nickname: 'レクチャーシアター',
    facadeStyle: 'modern-glass',
    facilities: ['階段状大講義室（レクチャーシアター）'],
    descJa: '大規模授業を行う西地区の階段状レクチャーシアター。',
    descEn: 'Tiered lecture theater serving large-scale engineering and science classes.',
  },
  '大岡山西講義棟2': {
    slug: 'west-lec-2',
    area: 'west',
    levels: 3,
    height: 13.0,
    nameEn: 'West Lecture Bldg. 2',
    facadeStyle: 'modern-glass',
    facilities: ['中・大講義室'],
    descJa: '西講義棟1に隣接する講義専用棟。',
    descEn: 'Dedicated lecture building beside West Lecture Bldg. 1.',
  },
  '屋内運動場': {
    slug: 'gymnasium',
    area: 'west',
    levels: 2,
    height: 14.5,
    nameEn: 'Sports Center (Gymnasium)',
    facadeStyle: 'sports-hall',
    facilities: ['メインアリーナ', 'トレーニング室', '武道場'],
    descJa: '西地区斜面下、グラウンドに隣接する体育館・屋内スポーツ施設。',
    descEn: 'Main campus gymnasium and indoor sports center bordering the athletic ground.',
  },
  '80年記念館': {
    slug: 'hall-80',
    area: 'north',
    levels: 3,
    height: 12.5,
    nameEn: '80th Anniversary Hall',
    facadeStyle: 'midcentury-modern',
    facilities: ['学生相談室', 'バリアフリー支援室', '会議室'],
    descJa: '大岡山北地区の東側に位置する記念館。学生支援・相談機能を担います。',
    descEn: 'Historic campus hall housing student counseling and accessibility support services.',
  },
  '緑が丘6号館': {
    slug: 'midori-6',
    area: 'midorigaoka',
    levels: 4,
    height: 17.5,
    nameEn: 'Midorigaoka Bldg. 6 (Midorigaoka Hall)',
    facadeStyle: 'modern-glass',
    facilities: ['緑が丘ホール', '建築・都市・環境系研究室'],
    descJa: '東急大井町線・緑が丘駅に隣接する緑が丘地区の最新鋭研究・交流棟。緑が丘ホールを備えます。',
    descEn: 'Modern academic building next to Midorigaoka Station featuring Midorigaoka Hall.',
  },
  '緑が丘1号館': {
    slug: 'midori-1',
    area: 'midorigaoka',
    levels: 5,
    height: 20.5,
    nameEn: 'Midorigaoka Bldg. 1',
    facadeStyle: 'concrete-academic',
    facilities: ['環境・社会理工学院（建築学系等）', '設計製図室'],
    descJa: '緑が丘地区の中核をなす5階建て研究棟。建築学系などの研究室やスタジオが集まります。',
    descEn: 'Five-story core building in Midorigaoka hosting Architecture and Civil Engineering studios.',
  },
  '緑が丘5号館': {
    slug: 'midori-5',
    area: 'midorigaoka',
    levels: 3,
    height: 13.0,
    nameEn: 'Midorigaoka Bldg. 5 (Creative Project Bldg.)',
    facadeStyle: 'modern-stone',
    facilities: ['創造プロジェクト館', 'ものづくり工房'],
    descJa: '学生の創造的ものづくりプロジェクトを支援する施設。',
    descEn: 'Creative Project Building supporting hands-on engineering fabrication.',
  },
  '情報基盤センター': {
    slug: 'gsic',
    area: 'east',
    levels: 4,
    height: 17.0,
    nameEn: 'Global Scientific Information and Computing Center (GSIC)',
    nickname: 'スパコン TSUBAME 拠点',
    facadeStyle: 'highrise-tech',
    facilities: ['スーパーコンピュータ TSUBAME', '学術情報基盤'],
    descJa: '日本を代表するスーパーコンピュータ「TSUBAME」シリーズを運用する情報基盤センター。',
    descEn: 'Home to the renowned TSUBAME supercomputer series and campus cyberinfrastructure.',
  },
};

function inferAreaFromNameOrCoord(name, x, z) {
  if (/大岡山東|本館|事務局|情報基盤|図書館|Taki|百年記念/.test(name)) return 'east';
  if (/大岡山西|70周年|屋内運動|サークル棟[23]/.test(name)) return 'west';
  if (/大岡山南|サークル棟1/.test(name)) return 'south';
  if (/大岡山北|80年|保健管理|蔵前|国際交流ハウス|サークル棟[56]/.test(name)) return 'north';
  if (/緑が丘/.test(name)) return 'midorigaoka';
  if (/石川台/.test(name)) return 'ishikawadai';
  if (/大岡山駅|東急病院/.test(name)) return 'station';
  // Coordinate heuristics
  if (z > 280) return 'ishikawadai';
  if (x < -270 && z < -220) return 'midorigaoka';
  if (z < -180 && x < 130) return 'north';
  if (z > 130 && x > -50) return 'south';
  if (x < 0) return 'west';
  return 'east';
}

function defaultLevelsForBuilding(name, area, osmLevels, osmHeight) {
  if (osmHeight && !Number.isNaN(parseFloat(osmHeight))) {
    const h = parseFloat(osmHeight);
    return { levels: Math.max(1, Math.round(h / 3.8)), height: h };
  }
  if (osmLevels && !Number.isNaN(parseInt(osmLevels, 10))) {
    const lv = parseInt(osmLevels, 10);
    return { levels: lv, height: +(lv * 3.8 + 1.2).toFixed(1) };
  }
  if (/実験棟/.test(name)) return { levels: 2, height: 9.2 };
  if (/サークル棟/.test(name)) return { levels: 3, height: 11.5 };
  if (/事務局/.test(name)) return { levels: 4, height: 15.5 };
  if (/石川台[1-4]号館/.test(name)) return { levels: 4, height: 15.5 };
  if (/石川台/.test(name)) return { levels: 3, height: 12.2 };
  if (/大岡山北[12]号館/.test(name)) return { levels: 4, height: 16.5 };
  if (/大岡山南[579]号館/.test(name)) return { levels: 5, height: 19.0 };
  if (/講義棟/.test(name)) return { levels: 3, height: 12.5 };
  if (/緑が丘[234]号館/.test(name)) return { levels: 4, height: 16.0 };
  if (area === 'north') return { levels: 3, height: 12.0 };
  return { levels: 3, height: 11.8 };
}

function defaultFacadeStyle(name, area) {
  if (/本館|西1号館/.test(name)) return 'heritage-tile';
  if (/実験棟|サークル/.test(name)) return 'lab-industrial';
  if (/事務局/.test(name)) return 'modern-stone';
  if (/ELSI|緑が丘6|講義棟/.test(name)) return 'modern-glass';
  if (area === 'south' || area === 'west') return 'concrete-academic';
  if (area === 'ishikawadai') return 'modern-stone';
  if (area === 'midorigaoka') return 'concrete-academic';
  return 'concrete-academic';
}

// Ring stitching for OSM relations
function stitchWays(wayIds, waysMap, nodesMap) {
  const segs = wayIds
    .map((id) => (waysMap.get(id)?.nodes || []).slice())
    .filter((s) => s.length > 1);
  const rings = [];
  while (segs.length) {
    let cur = segs.shift();
    let changed = true;
    while (changed && cur[0] !== cur[cur.length - 1]) {
      changed = false;
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        if (s[0] === cur[cur.length - 1]) {
          cur = cur.concat(s.slice(1));
          segs.splice(i, 1);
          changed = true;
          break;
        }
        if (s[s.length - 1] === cur[cur.length - 1]) {
          cur = cur.concat(s.slice(0, -1).reverse());
          segs.splice(i, 1);
          changed = true;
          break;
        }
      }
    }
    const pts = cur.map((id) => nodesMap.get(id)).filter(Boolean);
    if (pts.length >= 3) rings.push(pts);
  }
  return rings;
}

function pointInRingXZ(x, z, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], zi = ring[i][1];
    const xj = ring[j][0], zj = ring[j][1];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-12) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

function polygonAreaXZ(ring) {
  let a = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x1, z1] = ring[i];
    const [x2, z2] = ring[(i + 1) % ring.length];
    a += x1 * z2 - x2 * z1;
  }
  return Math.abs(a) * 0.5;
}

function simplifyRing(ring, tol = 0.35) {
  if (ring.length <= 4) return ring;
  const out = [ring[0]];
  for (let i = 1; i < ring.length - 1; i++) {
    const prev = out[out.length - 1];
    const cur = ring[i];
    const next = ring[i + 1];
    const dx = next[0] - prev[0];
    const dz = next[1] - prev[1];
    const len = Math.hypot(dx, dz) || 1;
    const dist = Math.abs((cur[0] - prev[0]) * dz - (cur[1] - prev[1]) * dx) / len;
    if (dist > tol || Math.hypot(cur[0] - prev[0], cur[1] - prev[1]) > 8) {
      out.push(cur);
    }
  }
  const last = ring[ring.length - 1];
  if (Math.hypot(last[0] - out[0][0], last[1] - out[0][1]) > 0.2) {
    out.push(last);
  }
  return out.length >= 3 ? out : ring;
}

function main() {
  console.log('Loading raw OSM and GSI 5m DEM...');
  const osm = JSON.parse(fs.readFileSync(path.join(RAW_DIR, 'osm-ookayama.json'), 'utf8'));
  const dem = new GsiDemSampler();

  const nodes = new Map();
  const ways = new Map();
  for (const e of osm.elements) {
    if (e.type === 'node') nodes.set(e.id, e);
    else if (e.type === 'way') ways.set(e.id, e);
  }

  // 1. Build DEM elevation grid
  const { minX, maxX, minZ, maxZ, gridW, gridH } = WORLD;
  const rawHeights = new Float32Array(gridW * gridH);
  let minElev = Infinity, maxElev = -Infinity;
  for (let iy = 0; iy < gridH; iy++) {
    const z = minZ + (iy / (gridH - 1)) * (maxZ - minZ);
    for (let ix = 0; ix < gridW; ix++) {
      const x = minX + (ix / (gridW - 1)) * (maxX - minX);
      const e = dem.sampleXZ(x, z);
      rawHeights[iy * gridW + ix] = e;
      if (e < minElev) minElev = e;
      if (e > maxElev) maxElev = e;
    }
  }
  // Gentle 1-pass 3x3 Gaussian blur to remove laser building-edge artifacts while preserving slopes
  const heights = new Float32Array(gridW * gridH);
  for (let iy = 0; iy < gridH; iy++) {
    for (let ix = 0; ix < gridW; ix++) {
      let sum = 0, wsum = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = Math.max(0, Math.min(gridW - 1, ix + dx));
          const ny = Math.max(0, Math.min(gridH - 1, iy + dy));
          const w = dx === 0 && dy === 0 ? 4 : dx === 0 || dy === 0 ? 2 : 1;
          sum += rawHeights[ny * gridW + nx] * w;
          wsum += w;
        }
      }
      heights[iy * gridW + ix] = +(sum / wsum).toFixed(2);
    }
  }
  const baseElevation = Math.floor(minElev);
  console.log(`DEM grid ${gridW}x${gridH}: real elevation ${minElev.toFixed(2)}m .. ${maxElev.toFixed(2)}m (base=${baseElevation}m)`);

  function sampleGridElev(x, z) {
    const u = ((x - minX) / (maxX - minX)) * (gridW - 1);
    const v = ((z - minZ) / (maxZ - minZ)) * (gridH - 1);
    const x0 = Math.max(0, Math.min(gridW - 2, Math.floor(u)));
    const y0 = Math.max(0, Math.min(gridH - 2, Math.floor(v)));
    const fx = Math.max(0, Math.min(1, u - x0));
    const fy = Math.max(0, Math.min(1, v - y0));
    const h00 = heights[y0 * gridW + x0];
    const h10 = heights[y0 * gridW + x0 + 1];
    const h01 = heights[(y0 + 1) * gridW + x0];
    const h11 = heights[(y0 + 1) * gridW + x0 + 1];
    return (h00 * (1 - fx) + h10 * fx) * (1 - fy) + (h01 * (1 - fx) + h11 * fx) * fy;
  }

  // 2. University boundary rings
  const uniRel = osm.elements.find((e) => e.type === 'relation' && e.id === 1422843);
  const uniOuterRings = stitchWays(
    uniRel.members.filter((m) => m.role === 'outer').map((m) => m.ref),
    ways,
    nodes
  ).map((r) => r.map((p) => latLonToXZ(p.lat, p.lon)));

  const isInsideUni = (x, z) => uniOuterRings.some((r) => pointInRingXZ(x, z, r));

  // Special explicit overrides for unnamed landmark OSM ways we identified
  const OSM_ID_OVERRIDES = {
    1408375474: '東工大蔵前会館',
    139546600: '大岡山駅・東急病院',
  };

  // 3. Extract Campus Buildings & Context Urban Buildings
  const campusBuildings = [];
  const contextBuildings = [];
  const seenIds = new Set();

  for (const e of osm.elements) {
    if ((e.type !== 'way' && e.type !== 'relation') || !e.tags?.building) continue;
    if (seenIds.has(`${e.type}_${e.id}`)) continue;
    seenIds.add(`${e.type}_${e.id}`);

    let outerRings = [];
    let holeRings = [];
    if (e.type === 'way') {
      const pts = e.nodes.map((id) => nodes.get(id)).filter(Boolean);
      if (pts.length >= 3) {
        const ring = pts.map((p) => latLonToXZ(p.lat, p.lon));
        if (ring.length > 3 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]) {
          ring.pop();
        }
        if (ring.length >= 3) outerRings.push(ring);
      }
    } else {
      const oIds = e.members.filter((m) => m.role === 'outer').map((m) => m.ref);
      const iIds = e.members.filter((m) => m.role === 'inner').map((m) => m.ref);
      outerRings = stitchWays(oIds, ways, nodes).map((r) => r.map((p) => latLonToXZ(p.lat, p.lon)));
      holeRings = stitchWays(iIds, ways, nodes).map((r) => r.map((p) => latLonToXZ(p.lat, p.lon)));
    }
    if (!outerRings.length) continue;

    const ring = outerRings[0];
    const cx = +(ring.reduce((a, p) => a + p[0], 0) / ring.length).toFixed(2);
    const cz = +(ring.reduce((a, p) => a + p[1], 0) / ring.length).toFixed(2);

    if (cx < minX + 12 || cx > maxX - 12 || cz < minZ + 12 || cz > maxZ - 12) continue;

    const areaSqm = polygonAreaXZ(ring);
    if (areaSqm < 14) continue;

    const forcedName = OSM_ID_OVERRIDES[e.id];
    const rawName = forcedName || e.tags.name || '';
    const inCampus = isInsideUni(cx, cz) || Boolean(forcedName);

    // Filter out non-university apartment names that happen to be outside
    const isUniversityNamed =
      Boolean(forcedName) ||
      /本館|百年記念|Taki|図書館|講堂|80年|大岡山[東西南北]|石川台|緑が丘[1-6講義ハ]|事務局|情報基盤|屋内運動|保健管理|サークル棟|国際交流ハウス/.test(rawName);

    // Compute terrain elevation statistics under footprint
    let minE = Infinity, maxE = -Infinity, avgE = 0;
    for (const [px, pz] of ring) {
      const ev = sampleGridElev(px, pz);
      if (ev < minE) minE = ev;
      if (ev > maxE) maxE = ev;
      avgE += ev;
    }
    avgE /= ring.length;

    if (inCampus || isUniversityNamed) {
      const cat = ARCH_CATALOG[rawName] || null;
      const area = cat?.area || inferAreaFromNameOrCoord(rawName, cx, cz);
      const defLH = defaultLevelsForBuilding(rawName, area, e.tags['building:levels'], e.tags.height);
      const levels = cat?.levels || defLH.levels;
      const height = cat?.height || defLH.height;
      const slug = cat?.slug || `bldg-${e.id}`;

      campusBuildings.push({
        id: slug,
        osmId: e.id,
        name: rawName || `${area === 'north' ? '北地区' : area === 'west' ? '西地区' : area === 'south' ? '南地区' : area === 'ishikawadai' ? '石川台' : 'キャンパス'}施設`,
        named: Boolean(rawName),
        nameEn: cat?.nameEn || e.tags['name:en'] || rawName || 'Campus Facility',
        nickname: cat?.nickname || '',
        area,
        heroType: cat?.heroType || null,
        heritage: Boolean(cat?.heritage),
        year: cat?.year || null,
        architect: cat?.architect || '',
        architectEn: cat?.architectEn || '',
        facadeStyle: cat?.facadeStyle || defaultFacadeStyle(rawName, area),
        facilities: cat?.facilities || [],
        descJa: cat?.descJa || (rawName ? `東京科学大学大岡山キャンパス（${area.toUpperCase()}エリア）の${rawName}。` : '東京科学大学大岡山キャンパスの付属施設棟。'),
        descEn: cat?.descEn || `Academic and campus facility located in the ${area} zone of Science Tokyo Ookayama Campus.`,
        levels,
        height,
        cx,
        cz,
        areaSqm: Math.round(areaSqm),
        groundElev: +avgE.toFixed(2),
        minGroundElev: +minE.toFixed(2),
        maxGroundElev: +maxE.toFixed(2),
        polygon: simplifyRing(ring, 0.25),
        holes: holeRings.map((h) => simplifyRing(h, 0.25)),
      });
    } else {
      // Context urban building (compact format: [cx, cz, baseElev, height, flatCoords])
      const lv = parseInt(e.tags['building:levels'] || '0', 10);
      const h = e.tags.height
        ? parseFloat(e.tags.height)
        : lv > 0
          ? lv * 3.1 + 1.0
          : e.tags.building === 'apartments' || e.tags.building === 'commercial'
            ? 12.5
            : 7.4 + ((e.id * 17) % 40) * 0.12;
      const simp = simplifyRing(ring, 0.5);
      if (simp.length >= 3 && simp.length <= 24) {
        contextBuildings.push({
          h: +Math.min(48, Math.max(4.5, h)).toFixed(1),
          e: +minE.toFixed(2),
          p: simp,
        });
      }
    }
  }

  console.log(`Extracted ${campusBuildings.length} campus buildings (${campusBuildings.filter((b) => b.named).length} named, ${campusBuildings.filter((b) => b.heroType).length} hero landmarks) and ${contextBuildings.length} urban context buildings.`);

  // 4. Extract Sports Pitches, Tracks, Pools, Parks/Lawns
  const grounds = [];
  for (const e of osm.elements) {
    if (e.type !== 'way' || !e.nodes || e.nodes.length < 4) continue;
    const t = e.tags || {};
    let kind = null;
    if (t.leisure === 'track') kind = 'track';
    else if (t.leisure === 'pitch' && t.sport === 'tennis') kind = 'tennis';
    else if (t.leisure === 'pitch') kind = 'pitch';
    else if (t.leisure === 'swimming_pool') kind = 'pool';
    else if (t.leisure === 'park' || t.landuse === 'grass' || t.landuse === 'meadow' || t.natural === 'grassland' || t.natural === 'wood') kind = 'green';
    if (!kind) continue;

    const pts = e.nodes.map((id) => nodes.get(id)).filter(Boolean).map((p) => latLonToXZ(p.lat, p.lon));
    if (pts.length < 3) continue;
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
    const cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    if (cx < minX || cx > maxX || cz < minZ || cz > maxZ) continue;
    const inCamp = isInsideUni(cx, cz);
    if (!inCamp && kind !== 'green') continue;
    grounds.push({
      id: e.id,
      kind,
      inCampus: inCamp,
      name: t.name || '',
      polygon: simplifyRing(pts, 0.5),
    });
  }

  // 5. Extract Roads, Campus Paths, Steps + Build A* Walkable Graph
  const roads = [];
  const graphNodes = new Map(); // osmNodeId -> { id, x, z, elev }
  const graphEdges = []; // { a, b, dist, slope, steps }

  function ensureGraphNode(osmId, x, z) {
    if (!graphNodes.has(osmId)) {
      graphNodes.set(osmId, {
        id: osmId,
        x: +x.toFixed(2),
        z: +z.toFixed(2),
        elev: +sampleGridElev(x, z).toFixed(2),
      });
    }
    return graphNodes.get(osmId);
  }

  const WALKABLE_HW = new Set([
    'footway', 'path', 'pedestrian', 'steps', 'service', 'residential',
    'living_street', 'unclassified', 'tertiary', 'secondary', 'cycleway',
  ]);

  for (const e of osm.elements) {
    if (e.type !== 'way' || !e.tags?.highway || !e.nodes || e.nodes.length < 2) continue;
    const hw = e.tags.highway;
    const pts = [];
    const ptIds = [];
    for (const nid of e.nodes) {
      const n = nodes.get(nid);
      if (!n) continue;
      const [x, z] = latLonToXZ(n.lat, n.lon);
      if (x >= minX - 20 && x <= maxX + 20 && z >= minZ - 20 && z <= maxZ + 20) {
        pts.push([x, z]);
        ptIds.push(nid);
      }
    }
    if (pts.length < 2) continue;

    let kind = 'minor';
    let width = 4.2;
    if (hw === 'primary' || hw === 'secondary' || hw === 'trunk') { kind = 'major'; width = 9.5; }
    else if (hw === 'tertiary') { kind = 'arterial'; width = 7.0; }
    else if (hw === 'residential' || hw === 'unclassified' || hw === 'living_street') { kind = 'street'; width = 5.0; }
    else if (hw === 'pedestrian') { kind = 'promenade'; width = 6.2; }
    else if (hw === 'service') { kind = 'campus_road'; width = 4.4; }
    else if (hw === 'steps') { kind = 'steps'; width = 2.8; }
    else if (hw === 'footway' || hw === 'path' || hw === 'cycleway') { kind = 'footway'; width = 2.6; }
    else continue;

    const mid = pts[Math.floor(pts.length / 2)];
    const inCamp = isInsideUni(mid[0], mid[1]);
    roads.push({ kind, width, inCampus: inCamp, pts });

    // Add to walkable navigation graph inside campus & nearby station approaches
    if (WALKABLE_HW.has(hw) && mid[0] > -480 && mid[0] < 360 && mid[1] > -470 && mid[1] < 490) {
      for (let i = 0; i < pts.length - 1; i++) {
        const na = ensureGraphNode(ptIds[i], pts[i][0], pts[i][1]);
        const nb = ensureGraphNode(ptIds[i + 1], pts[i + 1][0], pts[i + 1][1]);
        const dist = Math.hypot(nb.x - na.x, nb.z - na.z);
        if (dist < 0.2) continue;
        const dh = Math.abs(nb.elev - na.elev);
        const slope = dh / dist;
        graphEdges.push({
          a: na.id,
          b: nb.id,
          dist: +dist.toFixed(2),
          slope: +slope.toFixed(3),
          steps: hw === 'steps' ? 1 : 0,
        });
      }
    }
  }

  // Keep largest connected component + bridge small gaps (< 18m) so every building routes reliably
  const gNodeArr = Array.from(graphNodes.values());
  const idToIdx = new Map();
  gNodeArr.forEach((n, i) => idToIdx.set(n.id, i));
  const compactEdges = graphEdges.map((ed) => [
    idToIdx.get(ed.a),
    idToIdx.get(ed.b),
    ed.dist,
    ed.slope,
    ed.steps,
  ]);

  // Bridge disconnected walkable components gently using closest pairs under 28m
  const parent = gNodeArr.map((_, i) => i);
  const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const unite = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) parent[ra] = rb; };
  for (const [a, b] of compactEdges) unite(a, b);
  for (let pass = 0; pass < 4; pass++) {
    const compSizes = new Map();
    for (let i = 0; i < gNodeArr.length; i++) {
      const r = find(i);
      compSizes.set(r, (compSizes.get(r) || 0) + 1);
    }
    let mainComp = 0, bestSz = 0;
    for (const [r, sz] of compSizes) if (sz > bestSz) { bestSz = sz; mainComp = r; }
    const mainIdx = [];
    for (let i = 0; i < gNodeArr.length; i++) if (find(i) === mainComp) mainIdx.push(i);
    let bridged = 0;
    for (const [compRoot] of compSizes) {
      if (compRoot === mainComp) continue;
      let bestD = 32, bestA = -1, bestB = -1;
      for (let i = 0; i < gNodeArr.length; i++) {
        if (find(i) !== compRoot) continue;
        for (const j of mainIdx) {
          const d = Math.hypot(gNodeArr[i].x - gNodeArr[j].x, gNodeArr[i].z - gNodeArr[j].z);
          if (d < bestD) { bestD = d; bestA = i; bestB = j; }
        }
      }
      if (bestA !== -1) {
        const dh = Math.abs(gNodeArr[bestA].elev - gNodeArr[bestB].elev);
        compactEdges.push([bestA, bestB, +bestD.toFixed(2), +(dh / bestD).toFixed(3), 0]);
        unite(bestA, bestB);
        bridged++;
      }
    }
    if (bridged === 0) break;
  }

  // Assign nearest graph node to each named campus building
  for (const b of campusBuildings) {
    let bestD = Infinity, bestIdx = 0;
    for (let i = 0; i < gNodeArr.length; i++) {
      const d = Math.hypot(gNodeArr[i].x - b.cx, gNodeArr[i].z - b.cz);
      if (d < bestD) { bestD = d; bestIdx = i; }
    }
    b.navNode = bestIdx;
  }

  // 6. Extract Railways (Tokyu Oimachi Line & Meguro Line, separated into surface/bridge vs tunnel)
  const rails = [];
  for (const e of osm.elements) {
    if (e.type !== 'way' || e.tags?.railway !== 'rail') continue;
    const pts = e.nodes
      .map((id) => nodes.get(id))
      .filter(Boolean)
      .map((p) => latLonToXZ(p.lat, p.lon));
    if (pts.length < 2) continue;
    const lineName = e.tags.name || '';
    const line = /大井町/.test(lineName) ? 'oimachi' : /目黒/.test(lineName) ? 'meguro' : 'other';
    rails.push({
      id: e.id,
      line,
      tunnel: e.tags.tunnel === 'yes' || e.tags.layer === '-1',
      bridge: e.tags.bridge === 'yes' || e.tags.layer === '1',
      pts,
    });
  }

  // 7. Extract OSM Tree Rows (Sakura etc.) & Gates & Stations
  const treeRows = [];
  for (const e of osm.elements) {
    if (e.type === 'way' && e.tags?.natural === 'tree_row') {
      const pts = e.nodes.map((id) => nodes.get(id)).filter(Boolean).map((p) => latLonToXZ(p.lat, p.lon));
      if (pts.length >= 2) {
        const isSakura = /サクラ|sakura/i.test(JSON.stringify(e.tags));
        treeRows.push({ species: isSakura ? 'sakura' : 'ginkgo', pts });
      }
    }
  }

  // Landmark POIs (Stations, Gates, Squares)
  const pois = [
    { id: 'poi-main-gate', name: '正門', nameEn: 'Main Gate', kind: 'gate', ...(() => { const [x,z] = latLonToXZ(35.60665, 139.68515); return { x, z, elev: +sampleGridElev(x,z).toFixed(2) }; })() },
    { id: 'poi-south-gate', name: '南門', nameEn: 'South Gate', kind: 'gate', ...(() => { const [x,z] = latLonToXZ(35.60228, 139.68425); return { x, z, elev: +sampleGridElev(x,z).toFixed(2) }; })() },
    { id: 'poi-west-gate', name: '西門', nameEn: 'West Gate', kind: 'gate', ...(() => { const [x,z] = latLonToXZ(35.60756, 139.67892); return { x, z, elev: +sampleGridElev(x,z).toFixed(2) }; })() },
    { id: 'poi-midori-gate', name: '緑が丘駅通用門', nameEn: 'Midorigaoka Gate', kind: 'gate', ...(() => { const [x,z] = latLonToXZ(35.60638, 139.67972); return { x, z, elev: +sampleGridElev(x,z).toFixed(2) }; })() },
    { id: 'poi-midori-station', name: '緑が丘駅', nameEn: 'Midorigaoka Station', kind: 'station', ...(() => { const [x,z] = latLonToXZ(35.60656, 139.67901); return { x, z, elev: +sampleGridElev(x,z).toFixed(2) }; })() },
    { id: 'poi-sakura-deck', name: '本館前桜並木・ウッドデッキ', nameEn: 'Main Building Sakura Promenade & Wood Deck', kind: 'plaza', ...(() => { const [x,z] = latLonToXZ(35.60545, 139.68385); return { x, z, elev: +sampleGridElev(x,z).toFixed(2) }; })() },
  ];
  for (const poi of pois) {
    let bestD = Infinity, bestIdx = 0;
    for (let i = 0; i < gNodeArr.length; i++) {
      const d = Math.hypot(gNodeArr[i].x - poi.x, gNodeArr[i].z - poi.z);
      if (d < bestD) { bestD = d; bestIdx = i; }
    }
    poi.navNode = bestIdx;
  }

  // Write compact output datasets
  const terrainData = {
    origin: { lat: ORIGIN_LAT, lon: ORIGIN_LON },
    world: WORLD,
    baseElevation,
    minElev: +minElev.toFixed(2),
    maxElev: +maxElev.toFixed(2),
    // Store elevations as delta * 100 integers for super compact JSON
    heightsInt: Array.from(heights, (v) => Math.round((v - baseElevation) * 100)),
  };

  const campusData = {
    meta: {
      originLat: ORIGIN_LAT,
      originLon: ORIGIN_LON,
      mPerLat: M_PER_LAT,
      mPerLon: +M_PER_LON.toFixed(4),
      baseElevation,
    },
    uniBoundary: uniOuterRings.map((r) => simplifyRing(r, 1.0)),
    buildings: campusBuildings,
    grounds,
    roads,
    rails,
    treeRows,
    pois,
    walkGraph: {
      nodes: gNodeArr.map((n) => [n.x, n.z, n.elev]),
      edges: compactEdges,
    },
  };

  fs.writeFileSync(path.join(OUT_DIR, 'terrain-dem.json'), JSON.stringify(terrainData));
  fs.writeFileSync(path.join(OUT_DIR, 'campus-data.json'), JSON.stringify(campusData));
  fs.writeFileSync(path.join(OUT_DIR, 'context-buildings.json'), JSON.stringify(contextBuildings));

  console.log('Written datasets to src/data/:');
  for (const f of ['terrain-dem.json', 'campus-data.json', 'context-buildings.json']) {
    const sz = fs.statSync(path.join(OUT_DIR, f)).size;
    console.log(`  ${f}: ${(sz / 1024).toFixed(1)} KB`);
  }
}

main();
