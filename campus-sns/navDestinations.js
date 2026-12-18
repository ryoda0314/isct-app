import { getSpot, roomToSpot } from "./hooks/useLocationSharing.js";
import { currentDestination } from "./campusFootpaths.js";

// 2D ナビとマップ内のスマホで同じ、端末内の目的地履歴を使う。
const RECENT_KEY = "navRecentSpots";
export function getRecentDestinations() {
  try {
    const ids = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(ids) ? [...new Set(ids.filter(id => typeof id === "string").map(currentDestination))].slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function rememberDestination(id) {
  if (!id) return;
  id = currentDestination(id);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...getRecentDestinations().filter(old => old !== id)].slice(0, 6)));
  } catch { /* 端末に保存できなくても案内は使える */ }
}

export const normalizeDestination = value => String(value || "").normalize("NFKC").toLowerCase()
  .replace(/[\s・·]+/g, "").replace(/[‐‑‒–—−﹣]/g, "-").replace(/緑[ヶケガ]丘/g, "緑が丘")
  .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));

const names = {
  eki: ["おおおかやまえき", "おおかやまえき", "駅", "ookayama station"],
  ookayama_kitaguchi: ["きたぐちしょうてんがい", "しょうてんがい", "shopping street"],
  tokyu_store: ["とうきゅうすとあ", "すーぱー", "tokyu store", "supermarket"],
  lib: ["としょかん", "library", "大岡山図書館", "附属図書館", "付属図書館", "ookayama library"],
  cafe2: ["石川台弁当","石川台弁当販売所","石川台1号館3階リフレッシュルーム","石川台1号館3Fリフレッシュルーム",
    "石川台一号館3Fリフレッシュルーム","石川台リフレッシュルーム","I1-3F Bento Stand","I1弁当"],
  i7: ["地球生命研究所", "地球生命研究所棟", "えるしー", "ELSI1", "ELSI-1", "三島ホール", "みしまほーる", "Mishima Hall", "Earth-Life Science Institute"],
  i8: ["ELSI2", "ELSI-2"],
  ie1: ["石川台実験棟1", "石川台実験棟", "いしかわだいじっけんとう1", "Ishikawadai Lab Bldg 1"],
  main: ["ほんかん", "main building", "honkan", "時計台", "時計塔", "clock tower", "本館正面玄関", "本館時計塔"],
  main_lec: ["本館講義", "main lecture", "本館講堂"],
  gate_main: ["せいもん", "大学正門", "main gate"],
  sakura: ["さくら", "さくらなみき", "桜", "お花見", "芝生", "ウッドデッキ", "cherry blossom", "sakura avenue"],
  pond: ["ひょうたんいけ", "瓢箪池", "ひょうたん池", "hyotan pond"],
  mailroom: ["ゆうびん", "ゆうびんしわけしつ", "郵便仕分け室", "郵便物仕分室", "mail room", "mail sorting room"],
  wagener: ["ワグネル", "ワーグナー", "わぐねるきねんひ", "ワグネル博士記念碑", "wagener monument", "wagner"],
  shore: ["池北岸", "ひょうたんいけほくがん", "池の北側", "north shore"],
  tennis_north: ["テニス", "きたちくてにすこーと", "北テニスコート", "tennis courts"],
  nomi_bridge: ["のみかわ", "呑川", "緑道", "歩道橋", "呑川連絡橋", "nomi river"],
  romance: ["ろまんすざか", "ろまんすさか", "ロマンス坂", "Romance Hill", "Romance slope"],
  northFork: ["北地区分岐", "北地区入り口", "トンネル北口", "north district entrance"],
  todoroki: ["とどろきはし", "とどろきばし", "轟橋", "轟橋東詰", "Todoroki Bridge"],
  kuramae: ["くらまえ", "東工大蔵前会館", "蔵前", "kuramae hall", "くらまえホール", "ロイアルブルーホール", "ロイヤルブルー", "ブルーターミナル", "blue terminal", "手島精一記念会議室"],
  hyaku: ["100年記念館", "ひゃくねんきねんかん", "百年", "centennial hall"],
  w5: ["つばめてらす", "つばめテラス", "ツバメテラス", "tsubame terrace", "tubame terrace", "tubameテラス", "tsubameテラス",
    "西5号館ミニショップ", "西5ミニショップ", "ミニショップ", "West 5 Mini Shop"],
  n1: ["ZC1号館", "ZC1", "北1号館"],
  n3: ["eei", "環境エネルギーイノベーション棟"],
  jimu: ["事務局1号館", "事務局1・2号館", "事務1", "Administration Bureau 1"],
  jimu2: ["事務局2号館", "事務2", "Administration Bureau 2"],
  jimu3: ["事務3", "Administration Bureau 3"],
  jimu4: ["事務4", "Administration Bureau 4"],
  jimu5: ["事務5", "Administration Bureau 5", "検収センター"],
  joho: ["事務局6号館", "事務6", "じむきょく6ごうかん", "情報基盤センター", "学術国際情報センター", "GSIC", "Administration Bureau 6"],
  m1: ["附属高校", "付属高校", "附属科学技術高等学校", "科学技術高校", "新校舎", "緑が丘1号館", "高校A棟", "緑が丘高校", "High school", "High school A"],
  m2: ["附属高校B棟", "付属高校B棟", "緑が丘2号館", "附属高校アリーナ", "高校体育館", "アリーナ", "High school B", "High school arena"],
  "80th": ["八十年記念館", "80周年記念館", "80th anniversary hall"],
  m5: ["創造プロジェクト館"],
  "70th": ["七十周年記念講堂", "70年記念講堂", "70th anniversary auditorium"],
  taki: ["たきぷらざ", "たきプラ", "滝プラザ", "滝久雄", "hisao & hiroko taki plaza"],
  cafe: ["しょくどう", "がくしょく", "学食", "cafeteria"],
  coop: ["せいきょう", "生協購買", "co-op"],
  s2_workshop: ["mono", "ものつくりセンター", "ものづくり", "ものづくりセンター", "ものつくり教育研究支援センター",
    "ものつくりセンター大岡山", "monotsukuri center", "monotsukuri centre", "S2 1F"],
  seven: ["セブン", "セブンイレブン", "セブン-イレブン", "7イレブン", "7-11", "711", "7eleven",
    "seven eleven", "seven-eleven", "南4コンビニ", "南4号館コンビニ", "コンビニ", "convenience store"],
  gym: ["たいいくかん", "gymnasium", "屋内運動場", "sports center", "sports centre"],
};

const districts = { w:["にし","west"],s:["みなみ","south"],e:["ひがし","east"],
  i:["いしかわだい","ishikawadai"],n:["きた","north"],m:["みどりがおか","midorigaoka"] };

export function destinationRoom(query) {
  const q = normalizeDestination(query).toUpperCase().replace(/ー(?=[A-Z0-9])/g, "-")
    .replace(/^([WSEIN]|WL|NE|SE|IE)-(?=\d[A-Z]?-)/, "$1");
  if (!q) return null;
  const jp = q.match(/^(西|南|東|北|緑が丘|石川台|石)(\d)(?:号館)?-?[A-Z]?\d{2,4}/);
  if (jp) {
    const district = {"西":"w","南":"s","東":"e","北":"n","緑が丘":"m","石川台":"i","石":"i"};
    return getSpot(district[jp[1]] + jp[2]) || null;
  }
  if (/^本館(?:講義棟)?-?[A-Z]?\d{2,4}/.test(q)) return getSpot(q.includes("講義棟") ? "main_lec" : "main");
  const code = q.match(/^(WL[12]|SL|[WSENIM]\d|SE\d|NE\d[AB]?|IE\d)(?:[EW])?-?[B]?\d{2,4}(?:号室|教室|室|[A-Z])?$/);
  if (code) {
    const id = code[1].toLowerCase();
    return getSpot(id === "ne3" ? "ne3a" : id) || null;
  }
  return roomToSpot(q);
}

// 完全一致 → 前方一致 → 部分一致。同点のときは呼ぶ側が現在地からの距離などで並べる。
export function destinationScore(s, query) {
  if (!query) return 0;
  // 工房は建物と階を明示した候補を先に出す。
  if (s.id === "s2_workshop" && query === "ものつくり") return 105;
  const fields = [s.label, s.short, s.id, ...(names[s.id] || [])].map(normalizeDestination);
  const building = /^([wseinm])(\d)$/.exec(s.id);
  if (building) {
    const [ja,en] = districts[building[1]];
    fields.push(ja+building[2], en+building[2], en+"bldg"+building[2], en+"building"+building[2]);
  }
  if (fields.includes(query)) return 100;
  if (fields.some(field => field.startsWith(query))) return 80;
  if (fields.some(field => field.includes(query))) return 60;
  if (normalizeDestination(s.meta?.genre).includes(query)) return 40;
  return -1;
}
