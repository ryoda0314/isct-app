// Only type and line art for the faces of solid plates, no photo inputs.
// Boxes are in a 512 px square. The generous gutters isolate mip levels.
export const JUNCTION_INK="ookayamaJunctionInk";

// Two notices on the paving, S__47104021–23. Draw the ink in the same
// metre coordinates as the setts, so it follows the slope and tile seams.
export function plazaNotices(g,path,locations,left,top,right,bottom) {
  for(const [i,[x,y]] of locations.entries()){
    if(x<left-.45 || x>right+.45 || y<top-.45 || y>bottom+.45)continue;
    g.save();
    g.clip(path,"evenodd");
    g.translate(x,y);g.rotate(Math.PI+.134);g.scale(.0046,.0046);
    noticeInk(g,i);
    g.restore();
  }
}

// Two adjacent panels, each 46 by 59.8 cm, for the sloped 3D floor.
export function plazaNoticeStamp(g,size){
  for(let i=0;i<2;i++){
    g.save();
    g.translate((i+.5)*size/2,size/2);
    g.scale(size/200,size/130);
    noticeInk(g,i);
    g.restore();
  }
}

function noticeInk(g,i){
    const stroke=(width,color,points)=>{
      g.strokeStyle=color;g.lineWidth=width;g.beginPath();
      points.forEach(([u,v],k)=>k?g.lineTo(u,v):g.moveTo(u,v));
      g.stroke();
    };
    const dark="#3c3632",red="#c53b49";
    g.globalAlpha=.926;
    g.beginPath();
    [[-48,-65],[47,-65],[49,-61],[48,-39],[44,-36],[49,-33],[50,60],[47,65],[-47,65],
      [-50,56],[-49,32],[-44,26],[-50,21],[-48,6],[-45,3],[-49,-1],[-46,-7],[-50,-32],
      [-43,-35],[-49,-37]].forEach(([u,v],k)=>k?g.lineTo(u,v):g.moveTo(u,v));
    g.fillStyle="#eee8d5";g.fill();g.clip();
    g.fillStyle=dark;
    g.beginPath();g.arc(-2,-20,5.7,0,2*Math.PI);g.fill();
    g.lineJoin="round";
    stroke(10,dark,[[-4,-14],[-4,4]]);
    stroke(5,dark,[[-16,3],[-16,-8],[-5,-14],[7,-5],[16,-12]]);
    stroke(6,dark,[[-13,24],[-5,3],[7,9],[13,24]]);
    stroke(2,dark,[[16,-12],[23,-12]]);
    g.beginPath();g.arc(0,0,32,0,Math.PI*2);g.lineWidth=6;g.strokeStyle=red;g.stroke();
    stroke(7,red,[[-24,-21],[24,21]]);
    if(i===0){
      g.font='bold 12px "Yu Gothic", Meiryo, sans-serif';
      g.fillText("歩きたばこ",-42,-51,55);g.fillText("ポイ捨て",-42,-38,55);
      g.font='bold 17px "Yu Gothic", Meiryo, sans-serif';
      g.fillStyle=red;g.fillText("禁止",14,-42,30);
      stroke(2.8,"#645446",[[-50,30],[-13,28],[-4,34],[-14,54],[-10,64]]);
    }
    for(const v of [42,48,54])stroke(1.4,"#736758",[[-39,v],[33+(v%5),v]]);
}

const cells={
  name:[6,6,400,160],
  separate:[420,6,86,314],
  button:[274,184,72,252],
  parking:[6,184,150,286],
  detour:[170,184,92,308],
  school:[361,335,144,48],
  arrow:[361,394,144,78],
  cone:[279,443,24,68],
  shelter:[6,478,134,29],
  address:[355,480,151,27],
  hydrant:[356,173,54,23],
  touch:[362,202,40,124],
  touchIcon:[367,232,30,17],
  numbers:[311,450,38,12],
  lotto:[311,472,38,12],
};

export function junctionPrint(finishes,g,kind,x,y,z,w,h,night) {
  const [u,v,a,b]=cells[kind];
  if(!finishes.has(JUNCTION_INK))finishes.set(JUNCTION_INK,[]);
  const strip=(lo,hi,p,q)=>{
    const face=[[-p,lo],[p,lo],[q,hi],[-q,hi]].map(([i,j])=>g.pt([x+i,y,z+j]));
    finishes.get(JUNCTION_INK).push({face,normal:g.world([0,-1,0]),
      highlight:[.08,.095,.126,.48*night],
      uvRect:[u/512,(v+b*(.5-hi/h))/512,(u+a)/512,(v+b*(.5-lo/h))/512]});
  };
  if(kind==="touch"){
    // Keep the rolled upper and lower corners clear of overhanging ink.
    const r=.011;
    strip(-h/2,-h/2+r,w/2-r,w/2);
    strip(-h/2+r,h/2-r,w/2,w/2);
    strip(h/2-r,h/2,w/2,w/2-r);
  }else strip(-h/2,h/2,w/2,w/2);
}

export function junctionLettering(g,size) {
  g.scale(size/512,size/512);
  const blue="#214772",white="#f4f4ed",red="#cf293e",navy="#16375e",gold="#ffdb6c";
  const type=(s,x,y,w,h,c,weight=700)=>{
    g.save();
    g.font=weight+' '+h+'px Arial, "Yu Gothic", Meiryo, sans-serif';
    g.textAlign="center";
    g.textBaseline="middle";
    g.translate(x,y);
    g.scale(w/Math.max(1,g.measureText(s).width),1);
    g.fillStyle=c;
    g.fillText(s,0,0);
    g.restore();
  };
  const vertical=(s,x,y,w,h,c,weight)=>Array.from(s).forEach((ch,i)=>type(ch,x,y+(i+.5)*h,w,h,c,weight));
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();};
  const line=(p,c,w)=>{
    g.lineWidth=w;g.strokeStyle=c;g.beginPath();
    p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
  };
  box(0,0,512,512,white);
  for(const id of ["name","separate"]){
    const [x,y,w,h]=cells[id];
    box(x+4,y+4,w-8,h-8,blue);box(x+7,y+7,w-14,h-14,white);
  }
  type("大岡山駅前",206,65,364,77,blue);
  type("Ookayama Sta.",206,128,307,40,blue);
  vertical("歩車分離式",463,36,56,55,blue);
  line([[437,22],[488,22]],blue,5);
  box(277,189,66,50,blue);
  type("音響用",310,217,60,21,white);
  vertical("押ボタン",310,247,37,36,"#287a62");
  type("▼",310,409,43,32,blue);
  box(6,184,150,286,navy);
  disk(81,254,62,red);disk(81,254,49,navy);
  for(const x of [56,108]){
    disk(x,265,17,white);disk(x,265,13,navy);
  }
  line([[56,265],[72,241],[84,265],[53,265],[86,265],[102,240],[71,240]],white,4);
  line([[108,265],[97,230],[109,230]],white,5);
  line([[44,217],[118,292]],red,10);
  type("駐輪禁止",81,338,137,34,white);
  type("NO PARKING",81,372,118,17,white);
  box(6,390,150,5,white);
  type("点字ブロック有り",81,430,142,23,gold);
  // S__47104023 and the edge-on close-up in 47104037. The city
  // notice and the blue cycle stand beside it have different text.
  vertical("この周辺での",238,191,28,20,"#292a2c");
  vertical("露店・屋台",238,311,29,20,red);
  vertical("等の",238,411,28,20,"#292a2c");
  vertical("出店は",196,191,29,22,"#292a2c");
  vertical("禁止",196,257,32,24,red);
  vertical("されています",196,305,29,21,"#292a2c");
  box(178,436,42,11,"#d49d47");
  for(let i=0;i<3;i++)for(let j=0;j<10;j++)box(178+j*7.7,456+i*10,4.5,5,navy);
  type("通学路",433,360,131,39,"#24242b");
  line([[376,433],[493,433],[466,413]],blue,10);
  line([[493,433],[466,454]],blue,10);
  box(278,442,26,70,gold);
  vertical("駐車禁止",291,444,18,16,"#172133");
  type("避難場所",73,493,114,25,"#414744");
  type("大岡山 2-12-6",430,494,141,22,"#434742",500);
  box(353,170,60,29,"#bf1d2c");
  type("消火栓",383,185,50,17,white);
  type("NUMBERS",330,457,36,7.8,navy,800);
  type("LOTO",325,479,24,8,navy,900);
  box(338,475,8,8,"#df832a");
  // IMG_0720 at 34.215 s. Two separate plates share the audible
  // crossing pictogram. The thumb is to the left of the four fingers.
  g.save();
  g.translate(cells.touch[0],cells.touch[1]);
  const ink="#1a1a23", cobalt="#3d5499",silver="#bbbeca";
  box(-1,-1,42,126,silver);
  type("目の不自由な方　専用",20,21,29,3.6,ink,500);
  type("for visually",20,24.5,23,3.3,ink,500);
  type("handicapped person",20,28,34,3.3,ink,500);
  box(5,30,30,17,cobalt);
  disk(15.1,32.96,1.04,white);
  line([[14.7,34.2],[14,39]],white,1.87);
  line([[12.1,37],[14.6,34.6],[17.2,38.2]],white,1);
  line([[11.8,43.2],[14,38.6],[15.2,41.3],[15.2,43.2]],white,1.26);
  line([[17,38],[20,43.4]],white,.38);
  for(const u of [-2,-1,0,1,2])
    line([[20+u*3.1,45.1],[20+u*4.1,47.3]],silver,1.47);
  disk(28.35,33.25,2.45,white);
  line([[27,33],[26,34.3]],white,4.3);
  line([[24.7,32.6],[27.4,35.4]],cobalt,1.45);
  line([[19,35],[23.5,34]],white,.48);
  line([[26,42],[27.7,37]],white,.48);
  type("♪",21,37.9,2.76,4,white);
  type("♫",23.5,41.6,2.86,4,white);
  g.translate(0,2);
  g.scale(1,.943);
  g.beginPath();g.roundRect(3.5,62,33,59,1.9);g.lineWidth=.72;g.strokeStyle=ink;g.stroke();
  g.lineCap="round";
  for(const [x,t,b] of [[14,12,72.4],[17,15.5,65.9],[19,19,64.5],[21,22.8,65.9],[23.4,26,69.1]])
    line([[x,75.6],[t,b]],ink,1.72);
  box(14.8,72.67,9.1,3.8,ink);
  vertical("タッチ式",26,77.2,8.1,8.7,ink,500);
  vertical("スイッチ",13.6,77.2,8.1,8.7,ink,500);
  type("Please touch",20,114.3,29.7,3.85,ink,500);
  type("the switch",20,118.41,23.2,3.82,ink,500);
  g.restore();
}
