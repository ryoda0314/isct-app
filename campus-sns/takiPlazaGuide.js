// Camera targets use the same local metres as plaza.ply: east, up from 1F,
// south. Indoor targets follow the rooms and furniture in taki-int-*.
export const TAKI_GUIDE_STOPS = [
  {
    id: "overview",
    floor: "all",
    camera: { target: [6.5, 4.15, -13.7], yaw: -2.42, tilt: 0.385, zoom: 1 },
    title: { ja: "滝プラザ全景", en: "Taki Plaza", zh: "滝广场全景", ko: "타키 플라자 전경", tp: "tomo Taki" },
    description: {
      ja: "木の段床と植栽が縞模様を描く屋根。その脇をたどると、地下の広場へ下りる外階段が見えます。",
      en: "Bands of timber decking and planting run across the roof. Alongside it, an outdoor stair descends to the sunken plaza.",
      zh: "木平台与绿植在屋顶上交错成条带。沿着屋顶一侧，可以看到通往下沉广场的室外阶梯。",
      ko: "나무 데크와 식재가 지붕에 줄무늬를 이룹니다. 지붕 옆으로는 지하 광장까지 이어지는 바깥 계단이 보입니다.",
      tp: "supa kasi en kasi laso li lon lawa tomo. nasin anpa li lon poka tomo li tawa ma anpa.",
    },
  },
  {
    id: "outdoor-steps",
    floor: "all",
    camera: { target: [8.5, -4.15, -30], yaw: -2.68, tilt: 1.07, zoom: 1.9 },
    story: { duration: 8200, shots: [
      { at: 0, eye: [1.15, -4.2, -25.72], look: [8.4, -3.6, -29.6], fov: 70 },
      { at: 0.13, eye: [2.7, -3.72, -26.5], look: [10.3, -3.1, -30.8], fov: 70 },
      { at: 0.31, eye: [4.81, -2.92, -27.63], look: [13.6, -2.65, -32.1], fov: 69 },
      { at: 0.59, eye: [8.1, -2.92, -29.31], look: [16.65, -1.8, -33.8], fov: 68 },
      { at: 1, eye: [13.12, -2.92, -31.69], look: [18.9, -0.74, -34.93], fov: 67 },
    ] },
    title: { ja: "外階段", en: "Outdoor steps", zh: "室外阶梯", ko: "바깥 계단", tp: "leko anpa pi poka tomo" },
    description: {
      ja: "幅の広い下段を上って、地下1階の踊り場へ。ここから見上げると、地上へ続く上段と右手の手すりが見えます。",
      en: "Climb the wide lower steps to the B1 landing. From here you can see the upper flight rise to ground level, with a handrail on your right.",
      zh: "沿宽阔的下段阶梯登上地下一层的平台。抬头可以看到通往地面的上段阶梯，扶手就在右侧。",
      ko: "폭이 넓은 아래 계단을 올라 지하 1층 계단참에 섭니다. 올려다보면 오른쪽 난간을 따라 지상으로 이어지는 계단이 보입니다.",
      tp: "o tawa sewi lon leko suli tawa supa pi anpa wan. tan ni la sina ken lukin e nasin leko tawa sewi.",
    },
  },
  {
    id: "lobby-cafe",
    floor: "1F",
    mainView: { ja:"注文カウンター", en:"Café counter", zh:"点单柜台", ko:"주문대", tp:"supa pi telo seli" },
    closeup: {
      title: { ja:"ソファ席", en:"Lobby sofas", zh:"沙发座", ko:"소파 좌석", tp:"supa monsi" },
      description: {
        ja:"吹き抜けに沿って、布張りのソファが低い木のテーブルを挟んで向かい合います。横から見ると、折り返した背の下に三角の隙間が見えます。",
        en:"Upholstered sofas face each other across low timber tables beside the atrium. Seen from the side, each folded back frames a triangular opening.",
        zh:"中庭旁，布艺沙发面对面摆在矮木桌两侧。从侧面看，折叠式靠背下方留有三角形空隙。",
        ko:"아트리움 옆에는 패브릭 소파가 낮은 나무 탁자를 두고 마주 봅니다. 옆에서 보면 접힌 등받이 아래로 삼각형 공간이 보입니다.",
        tp:"supa monsi li lon poka tu pi supa kasi. tan poka la sina ken lukin e lupa lon anpa pi monsi supa.",
      },
      story: { duration:2900, shots:[
        { at:0, eye:[10.2,1.55,4.8], look:[5,.76,1.15], fov:61 },
        { at:.5, eye:[9.3,1.55,4.05], look:[5.9,.64,.54], fov:60 },
        { at:1, eye:[8.6,1.55,3.15], look:[6.65,.53,.25], fov:57 },
      ] },
    },
    story: { duration: 5500, shots: [
      { at: 0, eye: [2.25, 1.57, 3.25], look: [-0.9, 0.76, 1.74], fov: 66 },
      { at: 0.4, eye: [-1.1, 1.57, 3.61], look: [-4.65, 1.02, 4.9], fov: 67 },
      { at: 0.72, eye: [-3.83, 1.57, 3.98], look: [-6.65, 1.12, 8.65], fov: 67 },
      { at: 1, eye: [-6.2, 1.57, 4.25], look: [-7.3, 1.02, 10.6], fov: 67 },
    ] },
    camera: { target: [-5.8, 0.72, 7.1], yaw: -2.48, tilt: 0.78, zoom: 4.35 },
    title: { ja: "ロビーとカフェ", en: "Lobby & café", zh: "大厅与咖啡厅", ko: "로비와 카페", tp: "tomo awen en tomo pi telo seli" },
    description: {
      ja: "ロビーの低いソファの先に、四角いテーブルと丸いハイテーブルが並ぶカフェ。奥にあるのが注文カウンターです。",
      en: "Just beyond the low lobby sofas, square tables and tall round tables mark the café. The service counter sits at the back.",
      zh: "大厅的矮沙发旁是咖啡厅，里面摆着方桌和圆形高桌。点单柜台在咖啡厅里侧。",
      ko: "로비의 낮은 소파를 지나면 사각 탁자와 높은 원형 탁자가 놓인 카페입니다. 안쪽에 주문대가 있습니다.",
      tp: "supa monsi anpa li lon tomo awen. lon poka la tomo pi telo seli li jo e supa leko e supa sike suli.",
    },
  },
  {
    id: "study",
    floor: "2F",
    story: { duration: 3200, shots: [
      { at: 0, eye: [0.15, 5.43, 15.45], look: [6.1, 4.75, 16.7], fov: 67 },
      { at: 0.5, eye: [1.53, 5.43, 15.93], look: [5.85, 4.78, 16.38], fov: 65 },
      { at: 1, eye: [2.85, 5.43, 16.4], look: [5.52, 4.62, 16.12], fov: 65 },
    ] },
    camera: { target: [5.55, 4.56, 15.2], yaw: 0.48, tilt: 0.83, zoom: 4.85 },
    title: { ja: "学習スペース", en: "Study space", zh: "学习区", ko: "학습 공간", tp: "ma kama sona" },
    description: {
      ja: "編み座の椅子が5脚、変形テーブルを囲んでいます。吹き抜けに沿ったカウンターには一人ずつ座れます。",
      en: "Five woven-seat chairs surround a sculpted table. Individual counter seats line the edge of the atrium.",
      zh: "五把编织座椅围着一张异形桌。中庭边缘的长桌设有单人座位。",
      ko: "독특한 모양의 탁자를 짜임 좌석 의자 다섯 개가 둘러쌉니다. 아트리움 가장자리에는 혼자 앉는 카운터석이 이어집니다.",
      tp: "supa monsi luka li lon poka pi supa kama sona. sina ken awen taso lon poka pi lupa suli.",
    },
  },
  {
    id: "lounge",
    floor: "B1F",
    story: { duration: 3600, shots: [
      { at: 0, eye: [18.95, -2.93, -17.8], look: [16.55, -3.8, -23.6], fov: 68 },
      { at: 0.48, eye: [18.87, -2.93, -19.53], look: [16.92, -3.72, -24.52], fov: 66 },
      { at: 1, eye: [18.64, -2.93, -21.15], look: [17.35, -3.28, -25.76], fov: 65 },
    ] },
    camera: { target: [17.4, -3.85, -21.9], yaw: -2.28, tilt: 0.88, zoom: 4.45 },
    title: { ja: "グローバルラウンジ", en: "Global Lounge", zh: "国际交流休息区", ko: "글로벌 라운지", tp: "tomo pi jan pi ma ale" },
    description: {
      ja: "地下1階の入口に近いラウンジ。丸いオットマンと曲線のソファが並び、壁には木でできた世界地図があります。",
      en: "Near the B1 entrance, round ottomans sit beside a curved sofa. A wooden world map hangs on the wall.",
      zh: "休息区靠近地下一层的入口。弧形沙发旁摆着圆形坐凳，墙上挂着一幅木制世界地图。",
      ko: "지하 1층 입구 가까이에 둥근 스툴과 곡선형 소파가 있습니다. 벽에는 나무로 만든 세계 지도가 걸려 있습니다.",
      tp: "ma awen ni li lon poka pi lupa tomo. supa monsi sike li lon ma ni. sitelen pi ma ale li lon sinpin.",
    },
  },
  {
    id: "grand-staircase",
    floor: "B2F",
    cut: -4.85, // Keep the oak flight up to the underside of the B1 landing.
    story: { duration: 8100, shots: [
      { at: 0, eye: [4.69, -2.92, -19.1], look: [-3.2, -6.9, -12.2], fov: 71 },
      { at: 0.08, eye: [4.05, -3.03, -18.68], look: [-4.1, -7.04, -11.65], fov: 70 },
      { at: 0.22, eye: [2.69, -3.55, -17.78], look: [-5, -7.16, -10.6], fov: 70 },
      { at: 0.5, eye: [0.15, -4.51, -16.1], look: [-5.4, -7.2, -7.2], fov: 69 },
      { at: 0.8, eye: [-2.58, -5.47, -14.3], look: [-4.6, -7.02, -4.5], fov: 68 },
      { at: 1, eye: [-4.4, -6.11, -13.1], look: [-3.2, -6.8, -3.1], fov: 68 },
    ] },
    camera: { target: [-0.45, -6.24, -15.7], yaw: -0.97, tilt: 0.83, zoom: 3.4 },
    reservationSpace: "Grand Staircase",
    title: { ja: "館内の大階段", en: "Grand Staircase", zh: "室内大阶梯", ko: "실내 대계단", tp: "leko suli lon insa" },
    description: {
      ja: "地下1階から吹き抜けに沿って木の大階段を下ります。段を下るにつれ、地下2階のイベントスペースの机が目の前に広がります。",
      en: "Descend the broad timber steps beside the atrium. The tables of the B2 event space come into view as you approach the lower floor.",
      zh: "从地下一层沿中庭旁的木质大阶梯向下。随着楼层降低，地下二层活动区的桌椅逐渐展现在眼前。",
      ko: "지하 1층에서 아트리움 옆 나무 대계단을 내려갑니다. 아래층에 가까워지면 지하 2층 이벤트 공간의 탁자가 눈앞에 펼쳐집니다.",
      tp: "leko kasi suli li lon poka pi ma kulupu. ona li tawa sewi tan anpa tu tawa anpa wan.",
    },
  },
  {
    id: "event-garden",
    floor: "B2F",
    story: { duration: 4400, shots: [
      { at: 0, eye: [9.72, -6.43, -6.67], look: [11.94, -7.22, -10.8], fov: 67 },
      { at: 0.52, eye: [9.78, -6.43, -9.32], look: [13.45, -7.04, -10.34], fov: 66 },
      { at: 1, eye: [9.86, -6.43, -11.71], look: [15.95, -7.05, -9.8], fov: 67 },
    ] },
    camera: { target: [11.9, -7.15, -8.3], yaw: -1.89, tilt: 0.79, zoom: 4.2 },
    reservationSpace: "Event space(Dry Garden Side)",
    title: { ja: "イベントスペース", en: "Event space", zh: "活动区", ko: "이벤트 공간", tp: "ma kulupu" },
    description: {
      ja: "ドライガーデン側の窓ぎわには、板を重ねたベンチと丸い小机。ガラスの向こうには砂利と景石が見えます。",
      en: "Layered timber benches and small round tables line the windows. Beyond the glass, stones sit in the gravel of the dry garden.",
      zh: "面向枯山水庭院的窗边摆着叠板长凳和小圆桌。透过玻璃可以看到砾石间的景石。",
      ko: "드라이 가든 쪽 창가에는 판재를 겹친 벤치와 작은 원형 탁자가 있습니다. 유리 너머로 자갈과 조경석이 보입니다.",
      tp: "supa monsi kasi en supa sike lili li lon poka pi lupa lukin. sina ken lukin e kiwen lon ma pi poka tomo.",
    },
  },
];

// The published plan locates the WORK PODs in the career information area.
// Both bookings approach that shared area without assigning a booth entrance.
const careerArea = { duration: 3600, shots: [
  { at: 0, eye: [1.8, -2.93, -3.9], look: [4.1, -3.7, -8.2], fov: 68 },
  { at: 0.5, eye: [1.6, -2.93, -5.21], look: [4.4, -3.46, -8.6], fov: 67 },
  { at: 1, eye: [1.62, -2.93, -6.85], look: [4.7, -3.55, -9.05], fov: 66 },
] };

export const TAKI_ROOM_STORIES = {
  "WORK POD A": careerArea,
  "WORK POD B": careerArea,
  "Workshop Room 1": { duration: 3400, shots: [
    { at: 0, eye: [4.8, -6.43, 8.93], look: [9.2, -7.05, 11.8], fov: 69 },
    { at: 0.5, eye: [4.67, -6.43, 10.4], look: [9.1, -7.08, 12.6], fov: 68 },
    { at: 1, eye: [4.62, -6.43, 11.75], look: [9.6, -7.17, 13.03], fov: 66 },
  ] },
  "Workshop Room 2": { duration: 3600, shots: [
    { at: 0, eye: [3.64, -6.43, 16.26], look: [9.8, -7.11, 18.95], fov: 69 },
    { at: 0.5, eye: [3.72, -6.43, 17.65], look: [9.36, -7.12, 19.2], fov: 67 },
    { at: 1, eye: [3.8, -6.43, 18.94], look: [8.8, -7.15, 19.55], fov: 66 },
  ] },
  "Event Space (Kitchen)": { duration: 3700, shots: [
    { at: 0, eye: [16.25, -6.43, -1.83], look: [22.44, -7.03, -0.17], fov: 70 },
    { at: 0.5, eye: [17.53, -6.43, -1.69], look: [22.73, -7.01, -0.94], fov: 69 },
    { at: 1, eye: [18.96, -6.43, -1.6], look: [22.45, -6.98, -1.46], fov: 67 },
  ] },
  "Event Space (Library Side)": { duration: 3800, shots: [
    { at: 0, eye: [-1.3, -6.43, 0.54], look: [-5.7, -7.11, -2.3], fov: 68 },
    { at: 0.5, eye: [-1.7, -6.43, -0.71], look: [-5.89, -7.09, -3.53], fov: 67 },
    { at: 1, eye: [-1.96, -6.43, -2.02], look: [-6.1, -7.15, -4.15], fov: 66 },
  ] },
};
