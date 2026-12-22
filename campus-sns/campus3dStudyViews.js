// Walking views aligned to the same entrances and floor levels used in the map.
// The point and the first steps are checked in scripts/ookayama/check-walks.mjs.
export const districtTours = [
  { id:"kuramae",
    names:["蔵前会館 駅前広場","Kuramae · Station plaza","藏前会馆 站前广场","구라마에 회관 역 앞 광장"], air:[94.187,286.557,19.037,295,57],
    walk:[134.511,286.25,276.4,102,63], to:"kuramae" },
  { id:"greenSchool",
    names:["緑が丘 附属高校の新校舎","Midorigaoka · New high school","绿丘 附属高中新校舍","미도리가오카 부속고 신교사"], air:[-407.302,431.22,18.827,-11,53],
    walk:[-413.05,387.68,5,105,67], to:"m1" },
  { id:"northMain",
    names:["北1号館と連絡通路","North 1 and link","北1号馆与连廊","북1호관과 연결 통로"], air:[-238.2,204.4,18.435,276,56],
    walk:[-188.24,191.74,312,108,61], to:"n1" },
  { id:"eastOne",
    names:["東1号館 北玄関","East 1 · North entrance","东1号馆 北门","동1호관 북쪽 현관"], air:[65.653,-109.5,19.341,225,59],
    walk:[91.482,-98.361,223,103,66], to:"e1" },
  { id:"officeLane",
    names:["事務局4・5号館","Administration 4–5","事务局4、5号馆","사무국 4・5호관"], air:[120.592,86.273,18.635,202,53],
    walk:[127.674,114.081,122,99,68], to:"jimu5" },
];
export const shopStops = [
  { id:"stationRow",parent:"station",
    names:["大岡山駅前の店舗","Station storefronts","大冈山站前商铺","오오카야마역 앞 상점"],
    walk:[180,265.5,178.15,107.5,57],to:"rest_mcd" },
  { id:"bankStreet",parent:"station",
    names:["正門前の交差点","Main Gate junction","正门前路口","정문 앞 교차로"],
    walk:[147,238,130.1,101,56],to:"rest_shisen" },
  { id:"stationSignal",parent:"station",openAir:true,
    names:["大岡山駅前の信号","Ookayama station crossing","大冈山站前信号灯","오오카야마역 앞 신호등"],
    search:["交差点","駅前交差点","大岡山駅前交差点","正門前の交差点","信号","信号機","駅前の信号","大岡山駅前の信号機","歩車分離式","traffic light","traffic lights","intersection","crossing","信号灯","十字路口","교차로","신호등"],
    air:[152.46,254.81,19.72,203.8,46],portrait:[152.88,254.92,19.49,197.5,42],
    // Follow the eastern zebra from the plaza. Straight ahead passes
    // between the rail ends and reaches the opposite dropped kerb.
    walk:[162.60,268.32,171.74,98.7,56.5],to:"gate_main" },
  { id:"signalWest",parent:"station",openAir:true,
    names:["東急ストア前の横断歩道","Crossing by Tokyu Store","东急超市前人行横道","도큐스토어 앞 횡단보도"],
    search:["横断歩道","東急ストア前","東急ストア前の信号","歩行者信号","歩行者用信号機","歩行者用信号","押しボタン","crosswalk","pedestrian signal","pedestrian crossing","zebra crossing","人行横道","횡단보도"],
    air:[145.61,256.14,19.88,104,49],portrait:[144.966,256.97,19.6,111,46],
    walk:[129.88,256.33,95.75,101.37,55.33],to:"rest_mcd" },
];

// Explicit search terms only. Never turn a short prefix for an ordinary
// destination (e.g. the station itself) into a 3D walk start.
export function matchingWalkViews(query,normalize){
  const key=normalize(query);
  return key?shopStops.filter(stop=>stop.search &&
    [...stop.names,...stop.search].some(name=>normalize(name)===key)):[];
}
export const kuramaeStops = [
  { id:"kuraDeck",parent:"kuramae",bridgeId:"kura-walk",
    names:["蔵前会館 2階デッキ","Kuramae · Upper walkway","藏前会馆 2层步道","구라마에 회관 2층 보행로"],
    walk:[77.939,268.089,9.36,94,63] },
  { id:"kuraGallery",parent:"kuramae",floor:"kura-a-1f",
    names:["蔵前会館 ギャラリー","Kuramae · Gallery","藏前会馆 展廊","구라마에 회관 갤러리"],
    walk:[96.422,288.049,244.5,94,65] },
  { id:"kuraHall",parent:"kuramae",floor:"kura-a-1f",
    names:["くらまえホール","Kuramae Hall","藏前礼堂","구라마에 홀"],
    walk:[84.987,305.087,227.5,98,64] },
  { id:"royalBlue",parent:"kuramae",floor:"kura-a-1f",
    names:["ロイアルブルーホール","Royal Blue Hall","皇家蓝礼堂","로열 블루 홀"],
    walk:[100.626,300.777,82.5,91,65] },
  { id:"blueTerminal",parent:"kuramae",floor:"kura-a-2f",
    names:["ブルーターミナル","Blue Terminal","蓝色餐厅","블루 터미널"],
    walk:[102.421,295.569,71.5,91,62] },
  { id:"kuraMeeting",parent:"kuramae",floor:"kura-b-2f",
    names:["蔵前会館 大会議室","Kuramae · Conference room","藏前会馆 大会议室","구라마에 회관 대회의실"],
    walk:[103.259,279.45,142.5,87,68] },
];
export const takiStops = [
  { id:"takiCafe", parent:"taki", openAir:true,
    names:["滝プラザ 西口のカフェ前","Taki Plaza · West café terrace","泷广场 西门咖啡座","타키 서문 카페 테라스"],
    walk:[74.219,139.996,57.2,79,59] },
  { id:"takiEvent", parent:"taki", floor:"taki-int-b2",
    names:["滝プラザ B2 イベントスペース","Taki B2 · Event space","泷广场 B2 活动空间","타키 B2 이벤트 공간"],
    walk:[106.482,163.941,199.629,90,64] },
  { id:"takiWorkshop", parent:"taki", floor:"taki-int-b2",
    names:["滝プラザ B2 ワークショップ","Taki B2 · Workshop","泷广场 B2 工作坊","타키 B2 워크숍"],
    walk:[109.657,145.957,214.409,84,65] },
  { id:"takiPiano", parent:"taki", floor:"taki-int-b2",
    names:["滝プラザ B2 ピアノ側","Taki B2 · Piano side","泷广场 B2 钢琴区","타키 B2 피아노 옆"],
    walk:[96.42,147.885,121.629,86,64] },
  { id:"takiEntry", parent:"taki", floor:"taki-int-b1",
    names:["滝プラザ B1 エントランス","Taki B1 · Entrance","泷广场 B1 入口","타키 B1 입구"],
    walk:[106.072,170.621,7.629,88,61] },
  { id:"takiGallery", parent:"taki", floor:"taki-int-1f",
    names:["滝プラザ 1F ロビー","Taki 1F · Lobby","泷广场 1F 大厅","타키 1층 로비"],
    walk:[114.491,155.285,236.629,93,62] },
  { id:"takiStudio", parent:"taki", floor:"taki-int-2f",
    names:["滝プラザ 2F アトリエ前","Taki 2F · Studio","泷广场 2F 工作室前","타키 2층 스튜디오 앞"],
    walk:[104.837,144.64,224.629,84,64] },
];
export const libraryStops = [
  { id:"libHall", parent:"library", floor:"lib-int-b1",
    names:["図書館 B1 閲覧ホール","Library B1 · Reading room","图书馆 B1 阅览室","도서관 B1 열람실"],
    walk:[66.873,183.902,-76.9,88,61] },
  { id:"libNorth", parent:"library", floor:"lib-int-b1",
    names:["図書館 B1 北側の書架","Library B1 · North stacks","图书馆 B1 北侧书架","도서관 B1 북쪽 서가"],
    walk:[78.234,210.342,253.08,78,62] },
  { id:"libAV", parent:"library", floor:"lib-int-b1",
    names:["図書館 B1 視聴覚席","Library B1 · Media area","图书馆 B1 视听区","도서관 B1 시청각석"],
    walk:[84.848,193.139,205,80,61] },
  { id:"libPC", parent:"library", floor:"lib-int-b1",
    names:["図書館 B1 蔵書検索","Library B1 · Catalogue","图书馆 B1 馆藏检索","도서관 B1 도서 검색"],
    walk:[56.648,185.361,129,76,62] },
  { id:"libLower", parent:"library", floor:"lib-int-b2",
    names:["図書館 B2 地下書庫","Library B2 · Lower stacks","图书馆 B2 地下书库","도서관 B2 지하 서가"],
    walk:[52.963,173.592,183.365,84,65] },
  { id:"libWell", parent:"library", floor:"lib-int-b2",
    names:["図書館 B2 吹き抜け","Library B2 · Atrium","图书馆 B2 中庭","도서관 B2 아트리움"],
    walk:[74.155,180.162,98.4,93,60] },
  { id:"libTwo", parent:"library", floor:"lib-int-2f",
    names:["図書館 2F 学習棟","Library 2F · Study wing","图书馆 2F 学习区","도서관 2층 학습동"],
    walk:[46.577,169.919,85.423,85,64] },
  { id:"libThree", parent:"library", floor:"lib-int-3f",
    names:["図書館 3F 学習棟","Library 3F · Study wing","图书馆 3F 学习区","도서관 3층 학습동"],
    walk:[41.804,188.43,162.492,90,68] },
];
export const pondStops = [
  { id:"pondNorth", parent:"pond",
    names:["ひょうたん池 北岸","Hyotan Pond · North shore","葫芦池 北岸","효탄 연못 북안"],
    walk:[-191.575,308.286,161,82,57], to:"shore" },
  { id:"wagener", parent:"pond",
    names:["ワグネル記念碑","Wagener Monument","瓦格纳纪念碑","와그너 기념비"],
    walk:[-166.777,249.16,95,91,73], to:"wagener" },
  { id:"northCourts", parent:"pond",
    names:["北地区 テニスコート","North tennis courts","北区 网球场","북쪽 테니스장"],
    walk:[-105.881,243.55,-64,90,67], to:"tennis_north" },
];
export const riverStops = [
  { id:"nomiDeck", parent:"green",
    names:["呑川 連絡橋の上","Nomikawa · Footbridge","吞川 人行桥上","노미카와 보행교 위"],
    walk:[-318.477,339.13,259,91,67], bridgeId:"oky-land-nomi-bridge", to:"nomi_bridge" },
  { id:"nomiWalk", parent:"green",
    names:["呑川 緑道の植栽帯","Nomikawa · Greenway","吞川 绿道花坛","노미카와 산책로"],
    walk:[-324.93,349.2,178,108,67], to:"nomi_bridge" },
  { id:"todoroki", parent:"green",
    names:["轟橋 東詰","Todoroki Bridge · East end","轰桥 东侧","도도로키교 동쪽"],
    walk:[-290.761,188.23,275,91,58], to:"todoroki" },
];
export const greenStops = [
  { id:"greenArena", parent:"greenSchool",
    names:["緑が丘 アリーナ前","Midorigaoka · Arena","绿丘 体育馆前","미도리가오카 체육관 앞"],
    walk:[-367,380.44,-38,107,63], to:"m2" },
];
export const northMainStops = [
  { id:"romance", parent:"northMain",
    names:["ロマンス坂 桜並木","Romance Hill · Cherry trees","浪漫坡 樱花道","로맨스 언덕 벚나무길"],
    walk:[-111.46,202.541,249,87,57], to:"romance" },
  { id:"romanceTop", parent:"northMain",
    names:["ロマンス坂 坂上","Romance Hill · Crest","浪漫坡 坡顶","로맨스 언덕 위"],
    walk:[7.27,245.432,252,88,58], to:"80th" },
  { id:"northFork", parent:"northMain",
    names:["北地区入口","North district entrance","北区入口","북쪽 지구 입구"],
    walk:[-178.91,188.303,347,94,59], to:"northFork" },
  { id:"northWay", parent:"northMain",
    names:["北2・3号館の間","North 2–3 · Walkway","北2、3号馆之间","북2・3호관 사이"],
    walk:[-198.105,186.65,269,94,60], to:"n2" },
  { id:"northLabs", parent:"northMain",
    names:["北実験棟群","North laboratories","北实验楼区","북쪽 실험동"],
    walk:[-259.23,248.74,6,94,64], to:"ne6" },
  { id:"hall80", parent:"northMain",
    names:["80年記念館","80th Anniversary Hall","八十周年纪念馆","80주년 기념관"],
    walk:[-5.983,240.652,299,100,62], to:"80th" },
];
export const officeStops = [
  { id:"mailroom", parent:"officeLane",
    names:["郵便仕分室","Mail sorting room","邮件分拣室","우편 분류실"],
    walk:[109.308,3.047,98,92,60], to:"mailroom" },
];
export const eastOneStops = [
  { id:"eastTwo", parent:"eastOne",
    names:["東2号館 西玄関","East 2 · West entrance","东2号馆 西门","동2호관 서쪽 현관"],
    walk:[33.897,-98.966,98.2,102.45,57], to:"e2" },
];
export const gateStops = [
  { id:"centennial", parent:"gate",
    names:["百年記念館 正面","Centennial Hall · Front","百年纪念馆 正面","백년기념관 정면"],
    walk:[134.055,196.182,-33,113,58], to:"hyaku" },
];
