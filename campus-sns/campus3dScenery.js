// Local survey coordinates, metres east/north. Each entry pairs an aerial
// view [x,y,MapLibre zoom,bearing,pitch] with a walkable start
// [x,y,heading,tilt,vertical field of view]. No rendered images are required.
import { pointInRing, toLngLat, toXY } from "./campus3dFeatures.js";
import { jstTime, jstParts, worldDay } from "./campus3dClock.js";
import { LOW as tsubameFloor } from "./campus3dTsubameDeck.js";
import { districtTours, kuramaeStops, shopStops, takiStops, libraryStops, gateStops, greenStops, riverStops, northMainStops, eastOneStops, pondStops, officeStops } from "./campus3dStudyViews.js";
import { westInteriors } from "./campus3dWestRooms.js";
import { local as diningCoordinates } from "./campus3dTsubameGrid.js";
import { foyerLocal, foyerPoint } from "./campus3dHonkanFoyerPlan.js";
import { tokyuTour, tokyuStops, storeInterior } from "./campus3dTokyuViews.js";

export const TOURS = [
  { id: "campus", names: ["大岡山の全景","Campus overview","校园全景","캠퍼스 전경"],
    air: [41,66,17.63,166,58], walk: [52.18,103.8,187.5,99,59], to: "main" },
  { id: "main", names: ["本館と時計塔","Main Building","本馆与钟楼","본관과 시계탑"],
    air: [42,-19,18.59,174,57], walk: [44.68,47.92,187.7,107.3,49], to: "main" },
  { id: "porch", names:["本館 車寄せの5灯","Main · Five lanterns","本馆门廊五盏灯","본관 현관의 등 5개"],
    air:[33.74,16.53,22.08,108,70], facade:true,
    walk:[24.545,18.997,105.38,99.35,44.7], to:"main" },
  { id: "foyer", floor:"hon-int-1f-ent", names:["本館 玄関ホール","Main Building lobby","本馆门厅","본관 현관 홀"],
    air:[39,7,19.65,187.7,66], walk:[39.24,10.82,172,101,66], to:"main" },
  { id: "lecture", floor:"hon-lect-int", names:["本館 M-B107","Lecture room M-B107","本馆 M-B107","본관 M-B107"],
    air:[32,-46,19.44,142,38], walk:[31.5561,-49.6782,187.7,81,64], to:"main_lec" },
  { id: "dining", floor:"hon-int-b1", names:["本館 第2食堂","Dining hall 2","本馆第二食堂","본관 제2식당"],
    air:[-32,-22,19.26,81,56], walk:[-32.5293,-20.1215,7.7,85,62], to:"main" },
  { id: "auditorium", floor:"k70-int-hall-rear", rise:3.45,
    names:["70周年記念講堂","70th Anniversary Hall","70周年纪念讲堂","70주년 기념 강당"],
    air:[4,122,19.46,287,56], walk:[16.32,119.239,277.7,84,52], to:"70th" },
  { id: "lobby", floor:"k70-int-1f",
    names:["講堂 南窓のロビー","Hall · South windows","讲堂南窗大厅","강당 남쪽 로비"],
    air:[17,118,19.64,228,59], walk:[21.82,116.73,206.93,90.71,53], to:"70th" },
  { id: "sakura", names: ["桜並木と芝生","Cherry promenade","樱花大道","벚꽃길과 잔디밭"],
    air: [43,70,18.42,175,61], walk: [47.97,68.79,7.5,97,60], to: "sakura" },
  { id: "taki", names: ["Taki Plaza","Taki Plaza","Taki Plaza","Taki Plaza"],
    // Keep the view axis, start on the paving in front of the library hedge.
    air: [100,146,19.31,125,49], walk: [85.369,189.269,160,96,61], to: "taki" },
  { id: "library", names: ["大岡山図書館","Ookayama Library","大冈山图书馆","오오카야마 도서관"],
    air: [45,179,19.22,-44,57], walk: [58.83,145.34,327,98,60], to: "lib" },
  { id:"tsubame", floor:"w5-2f-floor", rise:tsubameFloor,
    names:["つばめテラス","Tsubame Terrace","燕子露台食堂","쓰바메 테라스"],
    air:[-61,159,19.03,-48,61], walk:[-42.843,166.692,251.3,79,65], to:"w5" },
  { id: "gate", names: ["正門と百年記念館","Main gate","正门与百年纪念馆","정문과 백년기념관"],
    air: [129,199,19.01,-159,53], walk: [144.7,247.38,190.5,91,64], to: "gate_main" },
  { id: "west", names: ["西6号館とグラウンド","West 6 & field","西6号馆与运动场","서6호관과 운동장"],
    air: [-190,142,18.64,163,57], walk: [-129.43,109.84,285,104,62], to: "w6" },
  ...districtTours,
  { id: "pond", names: ["ひょうたん池","Hyotan Pond","葫芦池","효탄 연못"],
    air: [-177,250,19.16,71,55], walk: [-183.51,229.46,9,87,61], to: "pond" },
  { id: "green", names: ["緑が丘と呑川","Midorigaoka","绿丘与吞川","미도리가오카"],
    air: [-371,374,18.02,-28,54], walk: [-320.1,304,350,93,64], to: "m1" },
  { id: "south", names: ["南地区の並木道","South avenue","南区林荫道","남쪽 가로수길"],
    air: [79,-176,18.33,187,62], walk: [88.12,-154.58,190,97,58], to: "s4" },
  // Start in the open passage facing the sliding door at IMG_1393
  // 6.43 s. Walking straight ahead passes the mat and the folding racks.
  { id: "seven", names: ["南4号館 セブン-イレブン","South 4 · 7-Eleven","南4号馆 7-Eleven","남4호관 세븐일레븐"],
    air: [76.4966,-163.1001,22.8,-123.3,70], portrait: [77.046,-165.7839,22.8,-134.3,69],
    facade: true, walk: [69.4765,-158.6242,187.7,85,68], to: "seven" },
  { id:"s5", names:["南5号館 東玄関","South 5 · East entrance","南5号馆 东门","남5호관 동쪽 현관"],
    air:[69.915,-244.334,20.28,216,61], walk:[74.8363,-239.2121,212.75,98.88,56], to:"s5" },
  { id:"sl", names:["南講義棟 東玄関","South Lecture · East entrance","南讲义楼 东门","남강의동 동쪽 현관"],
    air:[64.36,-260.59,21.2,-60,56], walk:[70.2221,-261.1202,254.42,93.62,58], to:"sl" },
  { id: "ishikawadai", names: ["石川台地区","Ishikawadai","石川台地区","이시카와다이"],
    air: [103,-406,18.16,-42,53], walk: [59,-380.4,126,107,63], to: "i1" },
  { id:"i1", names:["石川台1号館 北玄関","Ishikawadai 1 · North entrance","石川台1号馆 北门","이시카와다이 1호관 북문"],
    air:[88,-399,19.18,156,55], walk:[90.26,-380.40,186.60,103,58], to:"i1" },
  { id:"i2", names:["石川台2号館 東玄関","Ishikawadai 2 · East entrance","石川台2号馆 东门","이시카와다이 2호관 동문"],
    air:[83,-351,19.07,-68,55], walk:[100.348,-352.543,276.90,96,64], to:"i2" },
  { id:"i3", names:["石川台3号館 西玄関","Ishikawadai 3 · West entrance","石川台3号馆 西门","이시카와다이 3호관 서문"],
    air:[122,-343,19.25,115,55], walk:[104.141,-335.865,96.892,100,62], to:"i3" },
  { id:"i4", names:["石川台4号館 北西玄関","Ishikawadai 4 · Northwest entrance","石川台4号馆 西北门","이시카와다이 4호관 북서 현관"],
    air:[138.1,-403.8,19.32,145,56], walk:[126.414,-392.954,96.46,93,62], to:"i4" },
  { id:"i5", names:["石川台5号館 東玄関","Ishikawadai 5 · East entrance","石川台5号馆 东门","이시카와다이 5호관 동문"],
    air:[101,-465,19.05,-52,56], walk:[122.098,-468.144,276.5,99,63], to:"i5" },
  { id:"i6", names:["石川台6号館 北玄関","Ishikawadai 6 · North entrance","石川台6号馆 北门","이시카와다이 6호관 북문"],
    air:[57,-442,19.11,-160,57], walk:[59.583,-415.587,186.30,104,65], to:"i6" },
  { id:"i7", names:["石川台7号館 西玄関","Ishikawadai 7 · West entrance","石川台7号馆 西门","이시카와다이 7호관 서쪽 현관"],
    air:[106,-319,18.79,150,55], walk:[71.246,-301.825,186.723,95,58], to:"i7" },
  { id:"i8", names:["石川台8号館 北玄関","Ishikawadai 8 · North entrance","石川台8号馆 北门","이시카와다이 8호관 북문"],
    air:[123,-437,19.18,166,58], walk:[122.835,-425.181,186.50,91,61], to:"i8" },
  { id:"i9", names:["石川台9号館 西玄関","Ishikawadai 9 · West entrance","石川台9号馆 西门","이시카와다이 9호관 서문"],
    air:[130.2,-460.5,19.37,109,61], walk:[120.058,-454.874,97.36,100,59], to:"i9" },
  { id:"kokusai", names:["国際交流会館 南玄関","International House · South entrance","国际交流会馆 南门","국제교류회관 남문"],
    air:[72.2,-506,19.14,35,58], walk:[73.319,-518.52,6.66,94,63], to:"kokusai" },
  { id: "station", names: ["大岡山駅","Ookayama Station","大冈山站","오오카야마역"],
    air: [189,284,18.85,59,59], walk: [159.95,275.64,51,104,62], to: "eki" },
  tokyuTour,
];

// A named interior stop must resolve to its own storey. Both island
// platforms overlap roads, structures and the concourse in plan.
const byID=id=>TOURS.find(v=>v.id===id);
export const WALK_VIEWS = [
  byID("station"),
  {id:"concourse",parent:"station",names:["中央改札前","Central gate","中央检票口","중앙 개찰구"],
    walk:[174.23,286.39,73,90,63]},
  {id:"arcade",parent:"station",names:["北口への通路","North passage","北口通道","북쪽 통로"],
    walk:[171.98,293.36,-17,91,64]},
  {id:"platform12",parent:"station",floor:"stnb1-p12",
    names:["駅 B1・1・2番線","B1 · Platforms 1–2","B1 · 1、2号站台","B1 · 1·2번 승강장"],
    walk:[177.607,276.764,249.71,90,58]},
  {id:"platform34",parent:"station",floor:"stnb1-p34",
    names:["駅 B1・3・4番線","B1 · Platforms 3–4","B1 · 3、4号站台","B1 · 3·4번 승강장"],
    walk:[176.812,294.476,253.71,89,55]},
  ...shopStops,
  tokyuTour, ...tokyuStops,
  byID("kuramae"), ...kuramaeStops,
  byID("gate"), ...gateStops,
  byID("taki"), ...takiStops,
  byID("library"), ...libraryStops,
  ...["campus","sakura","main","porch","foyer"].map(byID),
  {id:"westHall",parent:"foyer",floor:"hon-int-1f",
    names:["本館1階 西廊下","Main · 1F west corridor","本馆一层西走廊","본관 1층 서쪽 복도"],
    walk:[19.5177,1.9757,288.61,86.36,67]},
  {id:"eastHall",parent:"foyer",floor:"hon-int-1f",
    names:["本館1階 東廊下","Main · 1F east corridor","本馆一层东走廊","본관 1층 동쪽 복도"],
    walk:[66.4959,-4.819,281.91,77,67]},
  // Start along the centre of each 65 cm aisle. The reference camera
  // angles in class-observations.md drift into the edge of a desk.
  {id:"mb101",parent:"lecture",floor:"hon-lect-int",
    names:["本館 M-B101","Lecture room M-B101","本馆 M-B101","본관 M-B101"],
    walk:[34.0516,-31.2381,7.7,83.86,52.72]},
  {id:"mb104",parent:"lecture",floor:"hon-lect-int",
    names:["本館 M-B104","Lecture room M-B104","本馆 M-B104","본관 M-B104"],
    walk:[33.4817,-35.4528,187.7,83.41,48]},
  ...["lecture","dining","auditorium","lobby"].map(byID),
  {id:"stage",parent:"auditorium",floor:"k70-int-hall",rise:.95,
    names:["講堂 舞台","Auditorium stage","讲堂舞台","강당 무대"],walk:[-10.8,123,97.7,95,52]},
  byID("officeLane"), ...officeStops, byID("eastOne"), ...eastOneStops,
  // A group in the on-foot menu can span more than one building. These
  // stops have their own map view and routing destination. Never inherit
  // the shop's portrait camera or its destination for e.g. South 2.
  byID("seven"),
  {id:"s4",parent:"seven",to:"s4",facade:true,air:[61.5144,-153.5145,23.146,-26.83,70],
    names:["南4号館 店舗向かいの玄関","South 4 · Opposite the shop","南4号馆 店铺对面入口","남4호관 매장 맞은편 현관"],
    walk:[61.7747,-159.265,7.7,90,63]},
  {id:"circle1",parent:"seven",to:"circle1",facade:true,air:[78.7634,-138.9024,22.426,-135.97,70],
    names:["サークル棟1 生協前","Clubhouse 1 · Co-op","社团楼1 生协前","동아리 1호관 생협 앞"],
    walk:[86.191,-136.9634,-90.1,88,66]},
  {id:"s2",parent:"seven",to:"s2",facade:true,air:[76.2981,-190.9082,22.058,-166.09,70],
    names:["南2号館 工房への階段","South 2 · Workshop steps","南2号馆 工坊的台阶","남2호관 공방 계단"],
    walk:[78.2462,-180.8647,187.7,68,63]},
  {id:"s3",parent:"seven",to:"s3",facade:true,air:[45.1594,-184.8787,22.731,-44.39,70],
    names:["南3号館 東玄関","South 3 · East entrance","南3号馆 东门","남3호관 동쪽 현관"],
    walk:[50.9355,-187.2117,-82.3,91,62]},
  byID("south"),
  {id:"se2",parent:"south",to:"se2",facade:true,air:[95.9383,-174.5709,22.201,71.49,70],
    names:["南実験棟2 青い扉の前","South Lab 2 · Blue doors","南实验楼2 蓝门前","남실험동2 파란 문 앞"],
    walk:[84.6384,-176.2476,86.28,97,63]},
  {id:"s1",parent:"south",to:"s1",facade:true,air:[19.0859,-136.548,22.653,-26.27,70],
    names:["南1号館 南玄関","South 1 · South entrance","南1号馆 南门","남1호관 남쪽 현관"],
    walk:[21.0476,-142.837,-11.3,90,63]},
  {id:"s1n",parent:"south",to:"s1",facade:true,air:[-18.4104,-116.8365,22.665,-136.37,70],
    names:["南1号館 北玄関","South 1 · North entrance","南1号馆 北门","남1호관 북쪽 현관"],
    walk:[-15.1769,-111.1689,-154.3,89,62]},
  {id:"s1w",parent:"south",to:"s1",facade:true,air:[-48.7711,-118.2314,21.263,133.7,61],
    names:["南1号館 西外階段","South 1 · West stairs","南1号馆 西侧室外楼梯","남1호관 서쪽 옥외계단"],
    walk:[-48.4962,-112.0556,-172.3,103,63]},
  {id:"se5",parent:"south",to:"se5",facade:true,air:[-22.6409,-105.0593,22.172,-48.81,70],
    names:["南実験棟5 外階段","South Lab 5 · Stairs","南实验楼5 室外楼梯","남실험동5 옥외계단"],
    walk:[-12.999,-109.247,-62.3,100,66]},
  {id:"se3",parent:"south",to:"se3",facade:true,air:[15.645,-98.3568,23.228,-106.12,70],
    names:["南実験棟3 外階段","South Lab 3 · Stairs","南实验楼3 室外楼梯","남실험동3 옥외계단"],
    walk:[21.8029,-97.2239,-103.3,99,64]},
  {id:"se4",parent:"south",to:"se4",facade:true,air:[20.5738,-156.4524,22.353,-43.16,70],
    names:["南実験棟4 東口","South Lab 4 · East entrance","南实验楼4 东门","남실험동4 동쪽 현관"],
    walk:[27.9605,-159.4763,-83.3,96,62]},
  {id:"s7",parent:"south",to:"s7",facade:true,air:[-24.0048,-162.0601,22.883,-37.68,70],
    names:["南7号館 玄関","South 7 · Entrance","南7号馆 入口","남7호관 현관"],
    walk:[-22.0963,-167.3312,-15.3,88,62]},
  {id:"s7w",parent:"south",to:"s7",facade:true,air:[-35.5665,-147.0588,20.986,85.02,53],
    names:["南7号館 西外階段","South 7 · West stairs","南7号馆 西侧室外楼梯","남7호관 서쪽 옥외계단"],
    walk:[-48.8015,-153.2733,67.1,109,69]},
  {id:"s78",parent:"south",to:"s7",facade:true,air:[-34.5482,-165.459,20.239,-82.54,58],
    floor:"s7-5f",names:["南7・8号館 5階渡り廊下","South 7–8 · 5F bridge","南7・8号馆 五层连廊","남7·8호관 5층 연결통로"],
    walk:[-20.549,-163.3284,187.7,89,66]},
  {id:"s8",parent:"south",to:"s8",facade:true,air:[1.2699,-174.8753,22.669,144.07,70],
    names:["南8号館 玄関","South 8 · Entrance","南8号馆 入口","남8호관 현관"],
    walk:[0.6331,-168.9401,175.7,91,63]},
  {id:"s8w",parent:"south",to:"s8",facade:true,air:[-30.6836,-183.5926,23.18,114.42,70],
    names:["南8号館 西玄関","South 8 · West entrance","南8号馆 西门","남8호관 서쪽 현관"],
    walk:[-36.7314,-182.3860,91.7,88,58]},
  {id:"s9",parent:"south",to:"s9",facade:true,air:[8.2713,-215.4467,22.14,-38.34,70],
    names:["南9号館 ガラス階段","South 9 · Glass stairwell","南9号馆 玻璃楼梯","남9호관 유리 계단실"],
    walk:[12.721,-223.4089,-9.3,102,72]},
  {id:"se1w",parent:"south",to:"se1",facade:true,air:[-20.1975,-207.1721,21.381,144.86,60],
    names:["南実験棟1 西外階段","South Lab 1 · West stairs","南实验楼1 西侧室外楼梯","남실험동1 서쪽 옥외계단"],
    walk:[-22.5412,-194.878,184.7,106,67]},
  {id:"se1",parent:"south",to:"se1",facade:true,air:[-11.1112,-214.2681,22.479,-32.77,70],
    names:["南実験棟1 玄関","South Lab 1 · Entrance","南实验楼1 入口","남실험동1 현관"],
    walk:[-9.2882,-218.981,-13.3,91,62]},
  {id:"s6",parent:"south",to:"s6",facade:true,air:[90.7428,-216.8476,22.567,87.1,70],
    names:["南6号館 西側の並木","South 6 · West avenue","南6号馆 西侧林荫道","남6호관 서쪽 가로수길"],
    walk:[81.548,-214.3379,112.13,94,63]},
  byID("s5"),
  { id:"s5w", parent:"s5", names:["南5号館 西スロープ","South 5 · West ramp","南5号馆 西坡道","남5호관 서쪽 경사로"],
    walk:[-14.0061,-239.3997,55.4,90.7,63] },
  { id:"s5n", parent:"s5", names:["南5号館 北の階段","South 5 · North steps","南5号馆 北楼梯","남5호관 북쪽 계단"],
    walk:[21.7703,-225.422,187.3,90.34,59] },
  { id:"s5s", parent:"s5", names:["南5号館 南スロープ","South 5 · South ramp","南5号馆 南坡道","남5호관 남쪽 경사로"],
    walk:[19.4334,-255.1437,332.31,86.48,61] },
  ...["sl","ishikawadai","i1","i2","i3","i4","i5","i6","i7"].map(byID),
  {id:"i7e",parent:"i7",names:["石川台7号館 東玄関","Ishikawadai 7 · East entrance","石川台7号馆 东门","이시카와다이 7호관 동쪽 현관"],
    walk:[119.368,-307.497,186.723,95,58]},
  {id:"i7pass",parent:"i7",names:["石川台7号館 ピロティ","Ishikawadai 7 · Passage","石川台7号馆 架空通道","이시카와다이 7호관 필로티"],
    walk:[103.35,-302.739,186.723,94,58]},
  byID("i8"),
  {id:"i8lounge",parent:"ishikawadai",floor:"i8-int-1f-e",
    names:["石川台8号館 ラウンジ","Ishikawadai 8 · Lounge","石川台8号馆 休息区","이시카와다이 8호관 라운지"],
    walk:[131.15,-431.70,272,71.65,54]},
  byID("i9"),byID("kokusai"),
  {id:"ihe",parent:"kokusai",names:["国際交流会館 東階段","International House · East steps","国际交流会馆 东侧楼梯","국제교류회관 동쪽 계단"],
    walk:[84.612,-496.637,186.66,97,63]},
  byID("tsubame"),
  {id:"tsubameSouth",parent:"tsubame",floor:"w5-1f-floor",rise:-.02,
    names:["つばめテラス 南階段","Tsubame Terrace · South stairs","燕子露台 南楼梯","쓰바메 테라스 남쪽 계단"],
    walk:[-37.35692,160.56253,252.5,97,63]},
  {id:"tsubamePlaza",parent:"tsubame",floor:"w5-1f-floor",rise:-.593,
    names:["西5号館 南広場","West 5 · South plaza","西5号馆 南广场","서5호관 남쪽 광장"],
    walk:[-34.09996,156.56349,268.6,78,65]},
  {id:"tsubameMini",parent:"tsubame",floor:"w5-1f-floor",rise:-.02,
    names:["西5号館 ミニショップ","West 5 · Mini Shop","西5号馆 迷你商店","서5호관 미니 숍"],
    walk:[-32.36913,162.35851,342.5,89,66]},
  {id:"tsubameEntry",parent:"tsubame",floor:"w5-2f-floor",
    names:["西5号館 食堂入口","West 5 · Dining entrance","西5号馆 食堂入口","서5호관 식당 입구"],
    walk:[-83.403,146.618,342,95,66]},
  {id:"tsubameDeck",parent:"tsubame",floor:"w5-2f-floor",
    names:["つばめテラス 東デッキ","Tsubame Terrace · East deck","燕子露台 东平台","쓰바메 테라스 동쪽 데크"],
    walk:[-30.5963,175.4684,39,85,68]},
  byID("west"),
  {id:"westEight",parent:"west",
    names:["西8号館E棟 大階段","West 8E · Steps","西8号馆E座 大台阶","서8호관 E동 계단"],
    walk:[-38.62,6.315,276.9,99,63]},
  {id:"westSteps",parent:"west",
    names:["西1号館前 大階段","West 1 · Long steps","西1号馆前 大台阶","서1호관 앞 계단"],
    walk:[-38.8782,26.8643,277.78,69,65]},
  {id:"westPassage",parent:"west",
    names:["西8号館E棟 通り抜け","West 8E · Passage","西8号馆E座 通道","서8호관 E동 통로"],
    walk:[-85.1062,28.8404,187.78,94,63]},
  {id:"westEightHall",parent:"west",
    names:["西8号館E棟 玄関2","West 8E · Entrance 2","西8号馆E座 入口2","서8호관 E동 입구 2"],
    walk:[-87.3363,12.1486,96.798,87,61]},
  {id:"westEightW",parent:"west",
    names:["西8号館W棟 通り抜け","West 8W · Passage","西8号馆W座 通道","서8호관 W동 통로"],
    walk:[-108.9446,3.1408,277.78,91,63]},
  {id:"westCourt",parent:"west",
    names:["体育館前","Sports Center","体育馆前","체육관 앞"],
    walk:[-82.71,37.3,328.11,96,61]},
  {id:"westOne",parent:"west",
    names:["西1号館 正面","West 1 · Arches","西1号馆 正面","서1호관 정면"],
    walk:[-37.2,60.3,275.78,98,61]},
  {id:"westNine",parent:"west",
    names:["西9号館 北通路","West 9 · North walk","西9号馆 北侧通道","서9호관 북측 통로"],
    walk:[-70.82,141.55,206.9,103,66]},
  {id:"westThree",parent:"west",
    names:["西3号館 連絡橋","West 3 · Bridge","西3号馆 连廊","서3호관 연결교"],
    walk:[-41.65,-27.56,277.8,101,61]},
  {id:"westLecture",parent:"west",floor:"wl1-3f-lobby",rise:-.11,
    names:["西講義棟1・2","West Lecture Halls","西讲义楼1・2","서강의동 1・2"],
    walk:[-100.688,-38.075,277.8,91,59]},
  {id:"westSeven",parent:"west",floor:"w7-3f",rise:-.197,
    names:["西7号館 連絡橋","West 7 · Bridge","西7号馆 连廊","서7호관 연결교"],
    walk:[-46.09,-75.37,277.8,92,59]},
  {id:"westTwo",parent:"west",floor:"w3-4f",
    names:["西2号館 講義室前","West 2 · Lecture rooms","西2号馆 教室前","서2호관 강의실 앞"],
    walk:[-71.203,-23.487,277.8,90,63]},
  {id:"westFour",parent:"west",floor:"w4-3f",
    names:["西4号館 3階入口","West 4 · Entrance","西4号馆 3层入口","서4호관 3층 입구"],
    walk:[-57.286,-44.383,187.8,92,64]},
  {id:"westSix",parent:"west",
    names:["西6号館 東玄関","West 6 · East entrance","西6号馆 东入口","서6호관 동쪽 현관"],
    walk:[-140.735,124.878,277.7,92,64]},
  {id:"westClubs",parent:"west",
    names:["サークル棟3 ピロティ","Club Building 3 · Arcade","社团楼3 架空层","동아리관 3 필로티"],
    walk:[-172.063,-9.454,174.89,95,65]},
  {id:"westClubTwo",parent:"west",
    names:["サークル棟2 南側","Club Building 2 · South","社团楼2 南侧","동아리관 2 남쪽"],
    walk:[1.781,156.104,8,94,63]},
  {id:"westRamp",parent:"west",
    names:["つばめテラス 東スロープ","Tsubame · East ramp","燕子露台 东坡道","쓰바메 테라스 동쪽 경사로"],
    walk:[-9.687,175.969,250.9,75,62]},
  byID("pond"), ...pondStops, byID("northMain"), ...northMainStops,
  byID("green"), ...riverStops, byID("greenSchool"), ...greenStops
];

// A 23 m radius spans all three lecture rooms. Match the actual floor
// polygons to the existing walking stops once, including editor changes.
// Do not mistake the storeys above, nor an adjoining arcade, for a class.
export function walkingRoomAt(view,datum){
  const zones=[];
  const add=(id,coords,lo,hi)=>{
    if(coords?.length>=3)zones.push({id,ring:coords.map(toXY),lo,hi});
  };
  for(const floor of view){
    if(floor.type!=="floor")continue;
    if(floor.id==="ts-sales-1f"){
      const z=datum(floor)+floor.z;
      for(const room of floor.rooms||[]){
        const ring=room.coords?.map(toXY);
        if(!ring?.length)continue;
        const stop=tokyuStops.find(s=>pointInRing(s.walk[0],s.walk[1],ring));
        if(stop)zones.push({id:stop.id,ring,lo:z-.16,hi:z+.7});
      }
    }else if(floor.id==="hon-lect-int"){
      const z=datum(floor)+floor.z;
      for(const room of floor.rooms||[]){
        const ring=room.coords?.map(toXY);
        if(!ring?.length)continue;
        const v=WALK_VIEWS.find(v=>v.floor===floor.id && pointInRing(v.walk[0],v.walk[1],ring));
        if(v)zones.push({id:v.id,ring,lo:z-.16,hi:z+.70});
      }
    }else if(floor.id==="hon-int-1f-ent"){
      const z=datum(floor)+floor.z;
      // The ramp and the two side landings are up to 30 cm higher.
      add("foyer",floor.coords,z-.16,z+1);
      const porch=view.find(f=>f.archPorch);
      if(porch){
        add("porch",porch.coords,z-.24,z+.70);
        // Include both sight lines on the sloping road, but not the
        // steps, the lawn or the halls above the stone arcade.
        const [west]=foyerLocal(byID("porch").walk);
        const lane=[[west-1,5.85],[13.5,5.85],[13.5,11.75],[west-1,11.75]];
        zones.push({id:"porch",ring:lane.map(([x,y])=>foyerPoint(x,y)),lo:z-1.12,hi:z+.7});
      }
    }else if(floor.id==="hon-int-1f"){
      const z=datum(floor)+floor.z;
      add("foyer",floor.rooms?.find(r=>r.name==="玄関ホール")?.coords,z-.16,z+.70);
      for(const [ring] of floor.honkanGallery?.areas || []){
        if(!ring?.length)continue;
        const id=foyerLocal(ring[0])[0]<0?"westHall":"eastHall";
        zones.push({id,ring,lo:z-.16,hi:z+.70});
      }
    }else if(floor.id==="hon-int-b1"){
      const z=datum(floor)+floor.z;
      add("dining",floor.rooms?.find(r=>r.name==="第2食堂")?.coords,z-.16,z+.70);
    }else if(floor.id==="k70-int-1f"){
      const z=datum(floor)+floor.z;
      add("lobby",floor.rooms?.find(r=>r.name==="ロビー")?.coords,z-.16,z+.70);
    }else if(floor.id==="k70-int-hall" || floor.id==="k70-int-hall-rear"){
      const z=datum(floor)+floor.z;
      const stage=floor.items?.find(i=>i.stageApron);
      if(stage)add("stage",stage.coords,z+stage.z1-.13,z+stage.z1+.7);
      add("auditorium",floor.rooms?.[0]?.coords,z-.16,z+(floor.id==="k70-int-hall"?1.1:3.45)+.7);
    }
  }
  return w=>{
    if(!w || w.fly || w.veh?.ride || w.noclip)return null;
    const z=w.seat?.from?.[2]??w.z;
    for(const q of zones)if(z>=q.lo && z<=q.hi && pointInRing(w.x,w.y,q.ring))return q.id;
    return null;
  };
}

export function tourName(tour, lang) {
  return tour.names[({ja:0,zh:2,ko:3})[lang] ?? 1];
}

export function tourView(tour, width=1152, height=755) {
  const [x,y,z,bearing,pitch] = tour.portrait && width < 1.22*height ? tour.portrait : tour.air;
  const [lng,lat] = toLngLat([x,y]);
  // A shop under a deep canopy is only visible from the path itself.
  // Keep the eye on it across viewport sizes. MapLibre uses vertical FOV.
  if (tour.facade) {
    const zoom = Math.min(24, Math.max(20, z + Math.log2(Math.max(1,height)/725)));
    return { lng,lat,zoom,bearing,pitch,facade:true };
  }
  // In portrait keep the centre of the campus in frame. Scaling as if the
  // display were a narrow desktop pulls the eye past the edge of the survey.
  const ratio = Math.min(height/725, Math.max(width/856, Math.min(.84,width/538)));
  const zoom = z + Math.min(.34,Math.max(-.9,Math.log2(Math.max(.1,ratio))));
  return { lng,lat,zoom,bearing,pitch };
}

// Distance in local metres, zero inside the footprint.
export const ringDistance = (ring, p) => {
  if (pointInRing(p[0], p[1], ring)) return 0;
  let d = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const vx = b[0] - a[0];
    const vy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy || 1)));
    d = Math.min(d, Math.hypot(a[0] + vx * t - p[0], a[1] + vy * t - p[1]));
  }
  return d;
};

// One corridor down the cherry walk, then west along the hall approach.
// Look at real indoor floor edges as well as the two strip bounds. A new
// close floor, a turn down a side path or a different level must get the
// normal campus-wide load radius. This never changes collision data.
const linkStops=new Set(["main","porch","foyer","westHall","eastHall","lobby","auditorium","stage"]);
function promenadeInteriors(rings,point,walker,current){
  if(!current?.size || !linkStops.has(walker?.scenicStop) ||
     !(walker.z>=33.99 && walker.z<=34.61))return null;
  const [s,t]=foyerLocal(point);
  if(!(Math.abs(s)<3.33 && t>4.04 && t<120.57 ||
       s> -31.62 && s<3.33 && t>112.43 && t<120.57))return null;
  const main="hon-block-24",annex="hon-lect-core",hall="k70-body";
  const fromHall=current.size===1 && current.has(hall);
  if(!fromHall && !(current.size===2 && current.has(main) && current.has(annex)))return null;
  if(!rings.has(main) || !rings.has(annex) || !rings.has(hall))return null;
  for(const [id,areas] of rings){
    if(id===main || id===annex || id===hall)continue;
    if(areas.some(r=>ringDistance(r,point)<17))return null;
  }
  // Start preparing the other end about 45 m from its nearest floor.
  // The 13 m overlap prevents repeated rebuilds on short reversals.
  const next=t>(fromHall?53.5:66.5)?[hall]:[main,annex];
  if(walker.host && !next.includes(walker.host))return null;
  return new Set(next);
}

// Keep the same interior set between an indoor preview, its walk spawn,
// and movements within that building. Honkan wraps the lecture block.
// This affects only the optional interior GPU data, never doors in the
// current building, terrain, seat collection, or the outdoor shell.
export function tourInteriors(rings, point, walker, preview, current) {
  if(!point || walker?.fly || walker?.veh?.ride || walker?.noclip)return null;
  const store=storeInterior(rings,point,walker,preview);
  if(store)return store;
  const west=westInteriors(rings,point,walker,current,ringDistance,WALK_VIEWS);
  if(west)return west;
  const link=promenadeInteriors(rings,point,walker,current);
  if(link)return link;
  const stop=walker?walker.scenicStop:preview?.id;
  const approach=(stop==="porch" || stop==="main") && rings.has("hon-block-24");
  const floor=walker?.interiorStop || (!walker && preview?.floor) ||
    (approach && "hon-int-1f-ent");
  if(!floor)return null;
  let x=point[0],y=point[1];
  if(!walker){
    if(!preview.air || Math.hypot(x-preview.air[0],y-preview.air[1])>3)return null;
    [x,y]=preview.walk;
  }
  const dining=floor==="w5-2f-floor" || floor==="w5-1f-floor";
  const hosts=dining?["w5-2f","w5-base","w5-upper"]:floor.startsWith("k70-int-")?["k70-body"]:
    (floor.startsWith("hon-int-") || floor==="hon-lect-int")?["hon-block-24","hon-lect-core"]:null;
  if(!hosts)return null;
  // The two exterior stops have no interior floor for walking. The
  // foyer is visible through the doors and the side arcades, however.
  // Keep its geometry on the short approach and both ramps. Leave the
  // normal campus selection active on adjacent streets and other levels.
  const entrance=()=>{
    if(!approach || (walker && !(walker.z>=33.14 && walker.z<=34.91)))return false;
    const [s,t]=foyerLocal([x,y]);
    return Math.abs(s)<18.5 && t>5.57 && t<15 ||
      Math.abs(s)<10.5 && t>=15 && t<43.5;
  };
  if(!entrance() && !hosts.some(id=>rings.get(id)?.some(r=>pointInRing(x,y,r)))){
    // W5's stairs, gallery, deck and airlock project outside the three
    // host footprints. Crossing the sill shouldn't stream the whole
    // neighbourhood in, only to evict it again one footstep later.
    if(!dining || !rings.has("w5-2f") || !rings.has("w5-base"))return null;
    const [s,t]=diningCoordinates([x,y]);
    const gallery=s>=-23.82 && s<43.32 && t>=-12.05 && t<=-4.73;
    const deck=s>=43.3 && s<=52.24 && t>=-12.05 && t<=15.99;
    const plaza=s>=-16.4 && s<44.1 && t>=-15.77 && t< -11.69;
    if(!gallery && !deck && !plaza)return null;
  }
  // An edited floor or another building occupying this point still
  // needs the standard selection and its normal preloading distance.
  if(walker?.host && !hosts.includes(walker.host))return null;
  for(const [id,areas] of rings) {
    if(!hosts.includes(id) && areas.some(r=>pointInRing(x,y,r)))return null;
  }
  return new Set(hosts.filter(id=>rings.has(id)));
}

export function tourSpawn(tour) {
  const [x,y,yaw,pitch,fov] = tour.walk;
  return { x,y,yaw,pitch,fov, datum:toLngLat([x,y]), eye:1.62, scenic:true, stop:tour.id };
}

// On foot from the promenade the previous request already contains the
// entered building. Changing which distant neighbours are inside the
// prefetch radius would rebuild *every* occupied room, including the live
// hinges. Keep that request until we actually leave. Do not freeze an
// incomplete or edited overlap, a jump, or a view above/below the building.
export function keepRoomInteriors(rings, point, walker, current) {
  if(!point || !current?.size || !walker || walker.fly || walker.veh?.ride ||
     walker.noclip || !Number.isFinite(walker.z))return false;
  const [x,y]=point, z=walker.z;
  let found=false;
  for(const host of ["k70-body","hon-block-24","hon-lect-core"]){
    if(!current.has(host))continue;
    const min=host==="k70-body"?29.68:host==="hon-lect-core"?29.60:30.48;
    const max=host==="k70-body"?34.54:host==="hon-lect-core"?29.90:42.75;
    if(z<min || z>max)continue;
    if(rings.get(host)?.some(r=>pointInRing(x,y,r))) {found=true;break}
  }
  if(!found)return false;
  for(const [id,areas] of rings)
    if(!current.has(id) && areas.some(r=>pointInRing(x,y,r)))return false;
  return true;
}

// Fail closed on a demolished/disabled level; a jump to the street above
// is misleading, particularly where the station runs under the square.
export function walkingLanding(tour,world,features,datum) {
  const [x,y]=tour.walk;
  // The riverbed and the deck share x,y but are on different storeys.
  // Match the live deck rather than a fixed altitude (edited terrain).
  if(tour.bridgeId)return world.surfacesAt(x,y).find(q=>q.deck?.f?.id===tour.bridgeId)??null;
  if(!tour.floor)return world.routeFloor(x,y);
  const f=features.find(q=>q.id===tour.floor && q.type==="floor");
  if(!f)return null;
  // The seating terraces and the stage sit above the nominal floor.
  const z=datum(f)+f.z+(tour.rise||0);
  if(!Number.isFinite(z))return null;
  const hit=world.floorBelow(x,y,z+.16);
  return hit && Math.abs(hit.z-z)<.19 ? hit : null;
}

const two = n => String(n).padStart(2,"0");
export function tourTime(ms) {
  const {h,mi} = jstParts(ms);
  return two(h)+":"+two(mi);
}

export function overviewForStop(stop) {
  if(!stop)return null;
  if(stop.to && stop.air)return stop;
  return byID(stop.parent||stop.id) || null;
}

export function linkedTour(search) {
  const params = new URLSearchParams(search);
  // A floor stop shares its building's overview. Its own name, eye point
  // and floor survive a shared link, including the basement levels.
  const id=params.get("campus3d");
  let tour=byID(id);
  if(!tour){
    const stop=WALK_VIEWS.find(t=>t?.id===id);
    const parent=stop?.parent&&overviewForStop(stop);
    if(parent)tour={...parent,...stop,floor:stop.floor,rise:stop.rise};
  }
  if (!tour) return null;
  const stamp = params.get("campusTime");
  let time = null;
  if (/^20[0-9]{2}-[01][0-9]-[0-3][0-9]T[0-2][0-9]:[0-5][0-9]$/.test(stamp)) {
    const [day,hm] = stamp.split("T");
    const ms = jstTime(day,hm);
    if(Number.isFinite(ms) && worldDay(ms) === day && tourTime(ms) === hm) time = ms;
  }
  return { tour, time };
}

export function tourLink(page, tour, clock) {
  // Build a clean link. Never include GPS data, route or query parameters
  // from the current page.
  const url = new URL(page);
  url.search = "";
  url.hash = "navi";
  url.searchParams.set("campus3d",tour.id);
  if(clock.mode==="set") url.searchParams.set("campusTime",worldDay(clock.time)+"T"+tourTime(clock.time));
  return url.href;
}
