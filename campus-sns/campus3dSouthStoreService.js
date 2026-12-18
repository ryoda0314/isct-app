// IMG_1393.MOV 13.13, 29.47, 31.37, 33.50–35.87, 58.47–67.23.
// The microwave counter faces east. Two exposed corners of the checkout
// line up at t=-160.48 and the bread shelves at about -161.70. The ATM
// is recessed behind that aisle. The cash machine faces the windows.
const east=Math.PI*.5,west=-east;
export const machineFront=88.809;
export const cookerY=[-158.631,-158.185,-157.738,-157.292,-156.845,-156.399,-155.952,-155.506];
export const queuePositions=[
  // De-project pairs from the outbound and return walk. On the six
  // side marks the heel is to the west of the larger toe, even though
  // the camera travels south, then north. Two are behind the cartons.
  [85.361,-154.742,east],[85.28,-156.445,east],[85.13,-158.513,east],
  [82.519,-154.662,east],[82.547,-156.619,east],[82.527,-158.536,east],
  [82.472,-160.376,Math.PI],
  [84.553,-161.082,west],[86.749,-161.084,west]
];

// 59.90 and 65.47 show the upper row and the smaller displays at
// shoulder height. Offsets of sheets behind the dispensers are estimates.
export const warmingNotices=[
  [-159.586,1.423,.185,.295,"event"],[-159.358,1.417,.191,.292,"rule"],
  [-159.134,1.422,.188,.298,"rule"],[-158.941,1.418,.125,.261,"seminar"],
  [-158.599,1.47,.284,.391,"week"],[-158.281,1.47,.277,.391,"walk"],
  [-157.927,1.412,.289,.376,"seminar"],[-157.62,1.422,.221,.313,"pair"],
  [-157.355,1.42,.229,.314,"pair"],[-157.74,1.829,.308,.194,"event"],
  [-157.246,1.866,.159,.229,"black"],[-156.859,1.79,.224,.167,"yellow"],
  [-156.928,1.489,.228,.312,"week"],[-156.576,1.475,.264,.36,"walk"],
  [-156.31,1.481,.204,.278,"rule"],[-155.986,1.5,.218,.287,"event"],
  [-155.973,1.857,.208,.324,"black"],[-155.604,1.534,.235,.317,"week"],
  [-155.282,1.566,.273,.366,"walk"],[-154.724,1.615,.275,.388,"seminar"],
  [-154.387,1.586,.226,.323,"week"],[-154.006,1.576,.24,.34,"walk"],
  [-153.712,1.602,.232,.336,"week"]
];

function bank(put){
  put("atm","bankMachine",88.493,-161.906,.531,.64,0,1.715,east,{style:"sevenBank"});
  put("poster","bankCase",88.605,-161.767,.794,.076,1.844,2.155,east);
  for(const sign of [-1,1])
    put("poster","bankFace",88.605+.041*sign,-161.767,.782,.008,1.856,2.142,east*sign,{print:"bankSign"});
  for(const y of [-162.055,-161.483])put("box","suspension",88.614,y,.005,.005,2.153,2.55);
}

function heatAndWater(put){
  put("box","cabinetRun",89.363,-156.912,6.422,.57,0,.768,east);
  for(const [i,t] of cookerY.entries())
    put("microwave","warmer",89.337,t,.403,.482,.768,1.061,east,{label:i!==5});
  for(const t of [-154.873,-154.496])
    put("server","boiler",89.357,t,.327,.459,.768,1.465,east);
  put("box","basin",89.333,-154.07,.413,.443,.765,.786,east);
  put("crates","dispenser",89.339,-155.174,.197,.39,.768,1.029,east);
  put("crates","dispenser",89.42,-159.155,.479,.422,.768,1.155,east);
  put("box","lids",89.396,-155.691,.541,.336,1.061,1.182,east);
  put("box","forms",89.404,-159.829,.676,.383,.768,.921,east);
  for(const [t,h,w,k,ink] of warmingNotices)
    put("poster","paper",89.085,t,w,.005,h-k/2,h+k/2,east,{ink});
  // Upright at the end, with cards hung on the south face and a
  // narrow easel on the return. 34.40 and 64.33 are opposite views.
  put("rack","cards",89.325,-160.459,.304,.153,0,1.433);
  put("aframe","checkoutSign",89.796,-160.489,.398,.214,0,1.185,east-.22,{print:"breakfast"});
}

function tills(put){
  put("box","cashDesk",87.965,-160.146,1.958,.644,0,.803);
  put("box","cashDesk",87.302,-157.828,3.644,.606,0,.803,west);
  put("box","corner",89.282,-160.269,.668,.413,0,.797);
  put("register","terminal",88.191,-160.228,.562,.533,.803,1.285,0,{style:"storePOS"});
  for(const t of [-159.35,-156.248])
    put("register","terminal",87.244,t,.574,.51,.803,1.285,west,{style:"storePOS"});
  put("hotcase","heatedDrinks",87.316,-160.123,.602,.564,.803,1.516,0);
  for(const y of [-158.735,-158.183,-157.63])
    put("hotcase","heatedFood",87.282,y,.497,.495,.803,1.514,west);
  put("rack","seasonal",86.767,-158.623,.721,.455,0,.65,west);
  put("rack","candy",86.76,-157.75,.721,.47,0,1.037,west);
  put("box","tillStock",88.514,-158.251,.963,.482,0,1.649);
  put("box","tillTrim",88.992,-160.038,.153,.421,0,2.549);
  put("box","tillShelf",86.927,-160.041,.352,.143,.607,.651,west);
}

export function serviceLayout(put,drop){
  drop(107,110);
  drop(113,155);
  drop(215,222);
  drop(228,234);
  put("sdoor",null,81.707,-162.297,1.132,.074,0,2.135,Math.PI,
    {color:"#dfe1df",color2:"#e9e7e2",style:"swingWindow"});
  put("stack",null,85.175,-161.996,5.414,.57,0,1.654,Math.PI,
    {style:"wallShelf",stock:"bakery",rows:6,goods:"food"});
  for(const [x,t,angle] of queuePositions)
    put("mat","shoePrint",x,t,.293,.293,.001,.008,angle,{style:"queue",color:"#79364b"});
  for(const [s,t] of [[86.769,-159.22],[81.7,-157.807]])
    put("hatch","lid",s,t,.542,.55,0,.008);
  bank(put);
  heatAndWater(put);
  tills(put);
}
