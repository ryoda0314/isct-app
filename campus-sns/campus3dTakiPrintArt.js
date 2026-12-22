import { PAPER_TILES, HALL_ATLAS, HALL_TILES, HALL_DISPLAY, DISPLAY_WIDTH, DISPLAY_HEIGHT } from "./campus3dTakiPrints.js";
import { hallPrint } from "./campus3dTakiHallArt.js";

// Only Canvas paths and type. Room names follow the floor plans. The small
// forms and flyers stand for the *kinds* of material seen in the walkthrough,
// not announcements of current events, dates, prices or opening hours.
const ink="#252f37",pale="#f9f8f2",rule="#bec0bb",blue="#235077";
const accents=["#cc5729","#408594","#efb736","#3b715c"];
const rooms=[
  ["2F","学習スペース","Study Area","Attic Studio"],
  ["1F","学務部窓口","Student Services","Café"],
  ["B1","グローバルラウンジ","Global Lounge","Library"],
  ["B2","イベントスペース","Event Space","Workshop"]
];

function drawing(g,w,h) {
  const box=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x,y,a,b);};
  const fill=c=>box(0,0,w,h,c);
  const text=(s,x,y,sz,color=ink,weight=500,max=w-x-6)=>{
    g.fillStyle=color;
    g.font=weight+' '+sz+'px Arial, "Yu Gothic", "Noto Sans JP", sans-serif';
    g.fillText(s,x,y,max);
  };
  const line=(points,c=ink,size=2,full=false)=>{
    g.beginPath();
    points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    if(full){g.fillStyle=c;g.fill();}
    else {g.lineWidth=size;g.strokeStyle=c;g.stroke();}
  };
  const dot=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();};
  const lines=(x,y,width,count,col=rule,dy=6)=>{
    for(let i=0;i<count;i++)box(x,y+dy*i,width*(.72+.26*((i*19+11)%31)/31),dy*.42,col);
  };
  return {g,w,h,box,fill,text,line,dot,lines};
}

// Stair placard. Tiny plan of the event floor, with its oblique
// envelope, rehearsal and workshop rooms and the long landing.
function wellPlan({text,fill,dot,line}){
  fill("#f8f7f4");
  const draw=(pts,col=rule)=>line(pts.map(([x,y])=>[118+1.82*x-.96*y,73-.82*x-.8*y]),col,1);
  draw([[0,35],[15,47.7],[21,52],[21,42],[28,42],[28,34],[35,27],[35,0],[0,0],[0,35]],"#797878");
  draw([[0,14],[25.5,14],[25.5,0]]);
  draw([[14,0],[14,14]]);
  draw([[27.6,0],[27.6,20.5],[35,20.5]]);
  draw([[20.6,14],[20.6,36],[13.9,38],[7,32],[0,27]]);
  draw([[27.6,14],[34,14]]);
  draw([[21,27],[34,27]]);
  for(let i=0;i<=9;i++){
    const x=5.16+1.08*i;
    draw([[x,27+.81*x],[x,35+.84*x]]);
  }
  for(let i=0;i<4;i++)draw([[2,15+i*3],[5,15+i*3]]);
  dot(96.9,44.1,2.08,"#a05a41");
  text("B2F",12,42,16,"#454343",700);
  text("Taki Plaza",12,54,7,"#67645f");
}

// Clipped sheet below the plan, IMG_1462 164.2 s. The lettering
// is illegible in the recording. Keep the layout and linework only.
function wellCard({fill,dot,line,box,lines}){
  fill("#dadbcc");
  box(6,6,130,65,"#e5e5d2");
  line([[96,31],[128,31],[128,61],[116,58]],"#e6d7b8",1,true);
  line([[16,9],[22,21],[9,21],[16,9]],"#a46054",1.6);
  dot(15.8,17.4,1.2,"#a46054");
  box(25,12,87,2.3,"#635a51");
  box(25,17,56,1.1,"#968a80");
  box(26,24,91,1.7,"#937869");
  lines(12,30,31,8,"#8c877a",3.5);
  lines(46,30,21,6,"#989384",3.5);
  line([[80,35],[86,32],[91,33],[108,58]],"#ba8369",1.6);
  line([[80,36],[85,31],[86,36]],"#aa6959",2);
  lines(72,46,22,3,"#a69f8a",3.5);
  box(11,63,64,.8,"#a69983");
}

function leaflet({g,w,h,text,fill,dot,line,box,lines},index) {
  const c=accents[index];
  fill(index===1?"#b9e3ec":"#fffaf0");
  box(0,0,w,9,c);
  text("Taki Plaza",17,35,16,ink,650);
  text(["ワークショップ","国際交流","学生生活","自習スペース"][index],w*.60,34,12,c,700);
  text(["WORKSHOP","GLOBAL","CAMPUS","STUDY"][index],13,81,43,ink,900);
  text(["SPACE","LOUNGE","LIFE","AREA"][index],14,118,42,ink,900);
  if(index===0) {
    for(let i=0;i<7;i++){
      const x=i*29;
      line([[x-2,183],[x+69,137+i*4],[x+95,199],[x+22,258-i*3]],i%2?"#e98b3a":c,1,true);
    }
    for(let i=0;i<4;i++)dot(54+i*57,199,15-i*2,"#fff6cf");
  } else if(index===1){
    dot(140,196,65,c);dot(187,197,56,"#f7f0bb");
    for(let i=0;i<7;i++) {
      g.beginPath();g.ellipse(123,196,8+i*9,60,.55,0,Math.PI*2);
      g.strokeStyle="#fff";g.lineWidth=1.6;g.stroke();
    }
    dot(212,159,8,"#ca5730");
    line([[10,226],[238,154],[173,178],[203,194]],blue,2);
  } else if(index===2) {
    dot(96,192,66,c);
    for(let i=0;i<10;i++)line([[25,235-i*6],[240,256-i*7],[145,203-i*7],[24,235-i*6]],i%2?ink:"#fff",4);
    text("!",169,217,110,ink,800);
  } else {
    for(let i=0;i<12;i++) {
      const bx=18+i*19,y=131+(i*13)%56;
      box(bx,y,17,252-y,i%3?c:"#83ab7f");
      box(bx+3,235,11,4,pale);
    }
  }
  text(rooms[[3,2,1,0][index]][0],15,300,32,c,800);
  text("HISAO & HIROKO TAKI PLAZA",78,296,11,ink,600);
  lines(17,313,w-32,5,ink,5.5);
  box(16,359,w-32,2,ink);
  text("Science Tokyo",16,h-16,15,blue,700);
}
function board({w,h,text,fill,box,lines,line,dot},name) {
  const digital=name==="schedule",plan=name==="directory";
  fill(digital?"#e2e2fe":"#f8f8f4");
  const dx=13,cols=w-2*dx;
  text(plan?"FLOOR GUIDE":"Taki Plaza",dx,25,17,ink,800);
  text(plan?"館内案内":"学生窓口のご案内",dx,45,11,blue,600);
  for(let i=0;i<4;i++){
    const y=56+83*i,c=accents[i];
    const [id,title,en,sub]=rooms[i];
    box(dx,y,cols,1,rule);
    if(plan){
      const x=101;
      const end=i===0?45:i===1?33:2;
      line([[x,y+70],[x+95,y+70],[x+94,y+end],[x,y+end+18],[x,y+70]],"#d7dcdb",1,true);
      line([[x+23,y+70],[x+23,y+end+15],[x+96,y+end],[x+94,y+70],[x,y+70],[x,y+end+17],[x+23,y+end+15]],"#777",1);
      line([[x+23,y+62],[x+83,y+62],[x+83,y+68]],rule,1);
      if(i===1)dot(x+82,y+44,5,c);
    } else {
      box(dx,y+2,cols,14,digital?"#c0bfd9":i%2?"#cadbd5":"#efe6cb");
      for(let k=0;k<3;k++)lines(dx+5+k*77,y+45,67,6,"#818587",4);
    }
    text(id,dx,plan?y+27:y+13,plan?18:11,plan?blue:ink,700);
    text(title,plan?dx:dx+36,plan?y+40:y+13,10,ink,600,plan?84:152);
    text(en,dx,y+(plan?54:32),9,blue,700,plan?84:119);
    text(sub,plan?dx:149,y+(plan?65:32),9,ink,500);
  }
  box(dx,h-14,cols,1.5,ink);
}
function atticPrint({g,w,h,fill,line,box,text,dot},name){
  if(name==="extinguisher"){
    fill("#f5f3de");
    box(1,2,w-2,94,"#a74025");
    text("消　火　器",46,48,42,"#fff4e0",700);
    text("FIRE EXTINGUISHER",14,84,27,"#fff4e0",700,w-27);
    text("前に物を置かないでください",16,135,20,"#403936",600,w-30);
    text("Keep clear",90,161,18,"#554b40",500);
    return;
  }
  if(name==="poll"){
    fill("#c2ab86");
    box(131,0,3,h,"#937d60");
    const ink=["#234362","#a4412c","#ebdfbe","#d5b354","#47735f","#4f3b59"];
    for(let j=0;j<2;j++){
      const x=10+133*j;
      box(x,10,114,46,"#f6f0e5");
      text(j?"なし！":"あり！",x+24,44,25,"#494744",500);
      for(let k=0;k<103-j*27;k++){
        const u=x+6+(k%10)*11+1.6*Math.sin(k*4);
        const v=65+Math.floor(k/10)*11+Math.cos(k)*1.2;
        dot(u,v,4.7,ink[Math.floor((Math.sin(k*62.4+j)*.49+.5)*ink.length)]);
      }
    }
    return;
  }
  fill("#f2f2ec");
  if(name==="attic"){
    g.rotate(.021);
    text("Taki Plaza 2F",32,73,56,"#726e69",400);
    text("Attic Lab",48,145,49,"#817870",400);
  }else if(name==="flake"){
    g.translate(w/2,h/2);
    for(let i=0;i<8;i++){
      g.rotate(Math.PI/4);
      line([[0,0],[0,51]],"#538db8",3.8);
      line([[-15,41],[0,29],[15,41]],"#77aed0",3.7);
      line([[-14,23],[0,13],[14,23]],"#498eb7",3);
      dot(0,51,4,"#538db8");
    }
  }else{
    text("2F",16,228,24,ink,800);text("Attic Lab",16,249,15);
    g.translate(114,121);g.rotate(-.62);
    line([[-101,-45],[92,-45],[92,36],[74,36],[74,59],[-101,59],[-101,-45]],ink,3);
    for(const x of [-69,-31,11,53]){
      line([[x,-45],[x,12],[x+24,12]],ink,2);
      box(x+4,-19,17,11,"#aaa8a2");
    }
    for(let j=0;j<7;j++)box(-73+16*j,37,12,6,"#969490");
    dot(-82,28,6,"#a33a31");
  }
}

// Graphical stand-ins. Titles legible in IMG_1080, silhouettes and
// typography only. No reproduction of the artwork on the jackets.
function bookArt({g,w,h,text,box,fill,line,dot,lines},name){
  fill("#fcfbf5");
  if(name==="freeUse"){
    g.rotate(.025);
    text("ご自由に",29,53,36,"#516964",400);
    text("どうぞ",98,96,30,"#596669",400);
    text("※ 持ち出しはご遠慮ください",19,118,12,"#bc745f",400);
    text("FREE to USE",16,154,31,"#4d8978",500,w-26);
  }else if(name==="comments"){
    fill("#d2b78e");
    for(let i=0;i<3;i++)text("目安箱"[i],96,43+i*42,38,"#533f30",600);
    for(let i=0;i<5;i++)box(12,41+12*i,63-i*5,2,"#876f51");
    for(let i=0;i<3;i++)box(160,53+10*i,57-i*4,2,"#876f51");
    text("Attic Lab",15,125,16,"#655741",500,77);
    for(const x of [7,w-7])for(const y of [7,h-7])dot(x,y,3,ink);
  }else if(name==="frontend"){
    text("フロントエンド",9,32,16,"#506d89",800,w-16);
    text("開発入門",10,56,22,ink,700);
    lines(11,69,78,4,"#759086",4);
    for(let j=0;j<8;j++)for(let i=0;i<13;i++)
      if((i+j)%4!==0)box(7+i*10,107+j*6,9,5,["#efdf9f","#c9e1de","#b7d3dc"][i*i*j%3]);
    box(0,h-33,w,33,"#ecdf8b");
    dot(108,144,17,"#5684ac");
    text("Web",94,148,12,"#fff",500);
  }else if(name==="design"){
    text("勝てる",15,40,31,ink,800);
    text("デザイン",11,71,27,"#344356",500);
    lines(15,88,86,2,rule,6);
    line([[17,153],[71,117],[112,159]],"#3b4048",4);
    box(25,137,68,4,"#3b4048");
  }else if(name==="botany"){
    dot(75,89,54,"#9bad64");
    dot(81,88,48,"#fcfbf5");
    for(let i=0;i<7;i++)box(80+i*5,53,2,35+i*3,"#7b8562");
    lines(20,162,98,3,"#799462",5);
  }else if(name==="code"){
    box(0,123,w,h-123,"#96cdba");
    text("情報",12,58,19,ink,700);
    text("と数学",51,58,16,ink,500);
    lines(67,80,56,5,rule,6);
    lines(13,137,125,5,"#e5f5e5",7);
    text("2",105,179,27,"#cb585c",700);
  }else{
    fill("#3c4e7c");
    text("SCIENCE",9,32,22,"#eee",700);
    for(let i=0;i<3;i++){
      g.save();g.translate(64,95);g.rotate(.44+i*2.094);
      g.beginPath();g.ellipse(0,0,49,17,0,0,Math.PI*2);
      g.strokeStyle="#bccfdf";g.lineWidth=2;g.stroke();g.restore();
    }
    dot(64,95,10,"#d8b66c");
    lines(13,158,117,4,"#9ea8bf",5);
  }
}

// Leaflets, game box and a chalk easel in the B1 exchange collection.
// Keep the covers distinct when read from the stair above the shelves.
function exchange({g,w,h,text,fill,dot,box,line,lines},name){
  const indigo="#1c3565",cream="#fffbeb",leaf="#32584a",sky="#77a7c0",rose="#cf6f70";
  const arc=(x,y,r,c)=>{
    g.beginPath();
    g.arc(x,y,r,0,Math.PI*2);
    g.strokeStyle=c;
    g.lineWidth=1;
    g.stroke();
  };
  fill(cream);
  if(name==="floors"){
    fill("#f8f8f6");
    for(const [j,t] of ["2F","1F","B1","B2"].entries()){
      const y=j*83+29;
      text(t,8,y,15,ink,500);
      const p=(u,v)=>[97+u*.91-v*.415,y+9+u*.304+v*.712];
      const bend=j===0?23:j===3?-19:5;
      const shape=[[-53,-28],[54,-28],[54,21],[3,21],[bend,32],[-53,32],[-53,-28]];
      line(shape.map(([x,y])=>p(x,y)),"#828891",1.7);
      line([p(-33,-28),p(-33,7),p(51,7)],"#7c8389",1.3);
      for(const a of [-12,9,32])line([p(a,-28),p(a,-4),p(a+13,-4),p(a+13,-28)],"#949da3",1);
      for(let a=-14;a<8;a+=4)line([p(a,13),p(a,23)],"#999",1);
      dot(...p(16,12),2.4,rose);
    }
    return;
  }
  if(name==="bookDrive"){
    fill("#f6efdd");
    text("BOOK EXCHANGE",15,26,14,indigo,600);
    box(18,45,187,43,"#ebd3a9");
    text("古 本 市",37,77,33,"#9d551e",700);
    lines(21,105,191,6,"#b1a492",6);
    for(let j=0;j<2;j++){
      let x=19+j*103;
      box(x,154,91,88,"#fdfcf7");
      line([[x+12,186],[x+52,168],[x+76,194],[x+38,217],[x+12,186]],rule,2);
      line([[x+21,225],[x+62,183]],j?indigo:rose,5);
      lines(x+9,219,66,3,rule,5);
    }
    lines(19,265,198,4,"#c3ab9a",6);
    return;
  }
  if(name==="access"){
    text("本学生・教職員以外",17,35,21,ink,600);
    text("立入禁止",53,70,29,"#a34740",700);
    text("DO NOT ENTER",18,108,24,"#a34740",700);
    text("Students, faculty and staff only",16,141,13,ink,500,203);
    return;
  }
  if(name==="peer"){
    fill("#f9f9f9");
    text("ピアサポーター",69,61,19,indigo,600);
    text("Peer Supporters",70,84,12,blue,400);
    dot(34,76,22,"#ead46f");
    for(const x of [26,42]){
      dot(x,75,1.9,indigo);
      dot(34+(x-34)*1.54,81,2.8,"#da9064");
      line([[x,102],[x,114]],indigo,2);
    }
    line([[29,81],[31,83],[35,84],[40,81]],indigo,1.6);
    line([[34,55],[30,48],[44,50],[35,57]],leaf,1,true);
    line([[23,95],[45,95],[49,108],[19,108]],blue,2,true);
    lines(69,96,155,7,rule,5);
    return;
  }
  if(name==="chess"){
    fill("#99633f");
    for(let x=0;x<8;x++)for(let y=0;y<8;y++){
      if((x+y)%2===0)box(5+x*19,5+y*19,19,19,"#f7e0b9");
    }
    return;
  }
  if(name==="chalk"){
    fill("#262d33");
    text("ピアちゃんの",8,29,16,"#ff9da0",700);
    text("リプライ箱",9,53,19,"#ffc7ba",700);
    text("Peer Supporters",13,67,10,"#f8b2b2",600);
    line([[9,74],[45,72],[106,73]],cream,1.6);
    for(let i=0;i<4;i++)dot(21+i*24,87,6,"#e8db68");
    text("お返事します",12,117,14,"#f7f5db",500);
    lines(14,127,95,3,"#989d91",6);
    return;
  }
  if(name==="abroad"){
    fill("#c4d7f5");
    for(let j=0;j<7;j++)dot(15+j*18,120+(j*7)%13,18,"#eef2fb");
    box(0,121,w,h-121,"#6281bf");
    text("Guide",8,34,24,indigo,400);
    text("留学",27,87,35,indigo,500);
    text("STUDY ABROAD",9,144,11,cream,500);
    line([[15,75],[39,84],[98,24],[65,97],[62,65]],"#fff",1.5,true);
  } else if(name==="world"){
    fill("#f8f9ed");
    for(const r of [24,28,34,47])arc(58,73,r,"#99a695");
    dot(58,73,20,"#d5dfc9");
    text("WORLD",19,20,16,leaf,600);
    text("IN A BOOK",13,136,17,leaf,400);
    lines(28,144,62,2,"#81a59b",5);
  } else if(name==="listing"){
    fill("#f8dfdb");
    text("留学案内",9,32,19,"#704b53",500);
    lines(15,46,92,4,"#997882");
    for(let j=0;j<3;j++){
      box(13+j*31,81,27,34,"#fcf4e6");
      dot(26+j*31,95,9,[sky,rose,"#dbc588"][j]);
    }
    lines(15,123,96,4,"#997882");
  } else if(name==="tokyo"){
    fill("#95745c");
    for(let i=0;i<16;i++)box(3+i*7,80-(i*17%32),6,h,["#cdb497","#e7dbc2","#615650"][i%3]);
    line([[2,123],[63,61],[108,67],[106,112],[0,145]],"#f4ebcf",1,true);
    line([[0,147],[30,116],[78,102],[116,102]],"#474442",14);
    text("TOKYO",7,36,30,cream,800,w-14);
    text("GUIDE",8,154,14,ink,600);
  } else if(name==="study"){
    line([[4,33],[88,16],[115,50],[5,113]],"#e0e8ed",1,true);
    text("海外",12,48,28,indigo,600);
    text("留学",46,80,28,indigo,700);
    text("PROGRAM",9,100,15,ink,500);
    lines(10,113,104,6,sky,6);
  } else {
    fill(indigo);
    dot(38,84,34,sky);
    line([[36,50],[69,43],[41,75],[12,67],[6,88],[43,121],[24,88],[67,73]],"#b5d4c2",1,true);
    text("Global",8,29,24,cream,500);
    box(36,83,w,26,"#446c9a");
    text("VOICE",41,103,18,cream,700);
    lines(11,126,102,5,"#bfcee4",5);
  }
}

// The pair of rows on B1 have different base colours and headlines.
// No real vacancy, surname, phone number, QR target or event date.
function career({w,h,fill,line,box,dot,text,lines},j) {
  const navy="#192b61",lake="#315793",leaf="#69963d",gold="#93612f";
  const col=[lake,navy,gold,leaf,"#44867b",lake,ink,navy,"#b75f80",lake,lake,"#5b6a42"][j];
  const a=["留学相談","大学院","研究交流","奨学金","キャリア相談","進路案内",
    "CAMPUS","研究留学","相談ガイド","就職情報","海外研修","支援制度"][j];
  const light=j===0 || j===6 || j===10;
  const bg=j===6?"#151c2a":light?lake:j===2?"#fff2cd":j===3?"#f2f4d6":j===11?"#fffdcf":"#fff";
  const paper="#f9f8ee",copy=light?paper:col;
  fill(bg);
  if(j===6){
    box(0,0,w,53,"#e2b79c");
    dot(71,24,12,"#fff0c5");
    line([[0,39],[35,32],[61,16],[96,32],[w,34],[w,60],[0,60]],navy,1,true);
    line([[0,45],[39,30],[52,36],[w,34],[w,63],[0,63]],bg,1,true);
    text(a,10,69,18,paper,900);
    box(9,76,w-20,2,paper);
    lines(9,86,w-18,4,paper,5);
    lines(10,114,58,4,rule,6);
    box(w-35,111,23,25,rule);
  }else if(j===8){
    text(a,8,23,13,ink,700);
    for(let k=0;k<6;k++){
      const x=28+(k%2)*51,y=45+36*Math.floor(k/2),c=["#ec94a4","#e6c69a","#8ab49b","#df8669","#76aebb",col][k];
      dot(x,y,14,c);
      lines(x-11,y-5,24,3,paper,4);
      box(x-21,y+17,42,2,c);
    }
  }else{
    const dark=[1,3,7,9].includes(j),high=dark?31:18;
    if(dark)box(0,0,w,31,col);
    text(a,9,high-5+(dark?0:6),dark?16:13,dark?paper:copy,700);
    if(!dark)box(9,24,w-18,2,copy);
    if(j===2 || j===3){
      lines(8,37,w-15,4,col,5);
      box(0,86,w,28,col);
      text("Science Tokyo",8,104,14,paper,700);
      for(let i=0;i<5;i++)dot(14+i*21,71,7,i%2?"#d7b776":col);
      lines(10,120,w-19,5,col,5);
    }else{
      lines(9,37,w-16,7,light?rule:ink,5);
      box(8,78,w-15,11,[0,4,5,11].includes(j)?"#efdb62":copy);
      lines(9,97,w-16,4,copy,5);
      box(8,122,28,17,light?"#90b5cd":rule);
      lines(42,123,w-46,4,light?paper:ink,5);
    }
  }
  box(6,h-10,w-12,2,copy);
}

// Small information cards on the black stand under the stair. Each card
// has its own title block, tint and list, without contact information.
// Colour and hierarchy from the help desk (1087, 7.56 s), its folding
// sign and the two notices below the TV. Do not reproduce contact details
// or claim event dates, service hours or the availability of a language.
function globalPrint({g,w,h,fill,box,dot,line,lines,text},name){
  const ivory="#fbf9ee",wine="#7c4240",turq="#518887",olive="#93a872";
  if(name==="globalA" || name==="globalB" || name==="globalLanguages"){
    g.scale(w/142,1);w=142;
  }
  fill(ivory);
  if(name==="globalNotice"){
    const gold="#ac9143",earth="#5b452c";
    text("GLOBAL LOUNGE",14,38,26,gold,800,w-28);
    box(44,45,w-88,17,earth);
    text("T A K I   P L A Z A",64,58,11,ivory,600,w-125);
    text("グローバルラウンジ",24,86,15,earth,700,w-48);
    lines(24,96,w-39,4,"#9f987d",6);
    for(let j=0;j<4;j++){
      const z=124+j*9;
      const path=Array.from({length:23},(_,i)=>[i*w/22,z+6*Math.sin(.57*i+j*.65)]);
      line([...path,[w,h],[0,h]],["#f1e4b5","#c9b983","#b59b4e","#a38942"][j],0,true);
    }
    line([[170,140],[205,126],[180,150],[180,142],[170,140]],ivory,2);
  }else if(name==="globalEvent"){
    fill("#fdfaf1");box(5,6,w-10,61,"#733c31");
    for(let j=0;j<24;j++){
      const x=10+((j*31)%90),y=11+((j*23)%49);
      dot(x,y,4+j%3,["#995334","#aa714a","#614039","#c3894e"][j%4]);
    }
    text("Global",13,31,18,ivory,800);
    text("Lounge",22,48,18,ivory,800);
    text("TAKI PLAZA",8,63,10,ivory,700);
    text("International",9,84,12,wine,700);
    text("Exchange",9,97,12,wine,700);
    lines(10,104,w-19,7,"#938579",4);
    box(9,137,29,24,"#975d37");box(42,137,28,24,"#c48d73");box(74,137,26,24,"#b6b086");
    box(9,164,w-19,9,wine);
  }else if(name==="globalA" || name==="globalB" || name==="globalLanguages"){
    const a=name==="globalA",lang=name==="globalLanguages";
    fill(lang?"#f8f1cf":a?"#e4eadb":"#f4e4dc");
    const hi=a?olive:lang?"#8d8066":turq;
    box(3,3,w-6,58,hi);
    for(let j=0;j<6;j++)dot(14+j*25,6+((j*17)%50),9,a?"#abbd88":"#a47774");
    text(lang?"International":a?"留学生向け":"オンライン",10,22,14,ivory,800,w-20);
    text(lang?"Student Help Desk":"留学生ヘルプデスク",8,39,13,ivory,800,w-16);
    text(lang?"留学生ヘルプデスク":"Student Help Desk",10,53,11,ivory,700,w-20);
    if(lang){
      for(const [j,t] of ["English","Japanese","Chinese","Korean","Malay"].entries()){
        const y=78+j*18;
        box(23,y-9,8,9,ink);box(24,y-8,6,7,ivory);
        text(t,38,y,11,ink,700,w-50);
      }
    }else {
      text("For international students",9,73,10,ink,600);
      lines(9,79,w-14,6,"#857c73",4);
      for(let j=0;j<2;j++){
        box(8+j*62,108,58,15,hi);
        lines(10+j*62,128,56,5,"#8e8880",4);
      }
      box(9,151,w-18,14,ivory);
      text("TAKI PLAZA",19,162,10,hi,700);
    }
  }
}

function pocket({w,h,fill,box,line,dot,text,lines},name){
  if(name==="clearance"){
    fill(pale);
    box(5,7,w-10,31,"#992b23");
    text("頭上注意",10,29,20,pale,700);
    const body="#342f2a";
    line([[9,62],[86,46],[86,61],[11,75]],body,1,true);
    dot(47,89,12,body);
    line([[73,125],[56,103],[45,102],[36,122]],body,9);
    line([[41,78],[36,72],[48,74],[56,65],[55,78]],"#d03e1d",3,true);
    box(5,133,w-10,31,"#992b23");
    text("MIND YOUR HEAD",9,153,10,pale,700);
    return;
  }
  const j=Number(name.slice(4));
  const tint=["#739086","#867ba0","#677e9d","#c1aa78","#80735a"][j];
  fill(["#d4e2d3","#eddfda","#fbf9f1","#eae0bc","#eeeae1"][j]);
  box(8,8,w-16,4,tint);
  text(["国際交流","学生生活","留学ガイド","相談窓口","図書館"][j],12,39,22,ink,700);
  text(["INTERNATIONAL","CAMPUS LIFE","STUDY ABROAD","STUDENT SUPPORT","LIBRARY"][j],12,54,9,tint,700);
  lines(12,62,106,4,"#837e76",6);
  dot(132,59,18,tint);
  line([[121,66],[132,51],[141,63]],pale,2);
}

function office(d,name) {
  if(name==="meeting"){
    const {w,h,text,fill,line,dot,box,lines}=d;
    fill("#ebeffb");
    box(0,0,w,16,"#9eaddc");
    box(0,16,15,h-16,"#9b98b7");
    box(15,16,77,h-16,"#625d98");
    text("Project",23,31,10,pale,600);
    text("Meeting",111,33,12,blue,700);
    box(17,62,73,13,"#837fbb");
    for(let i=0;i<10;i++){
      dot(26,44+i*12,2,"#b1a8e9");
      lines(31,43+i*12,62,1,rule,5);
    }
    box(99,38,213,1,rule);
    for(const [i,col] of ["#479b88","#5888c6","#9c6ebd"].entries()){
      const z=57+i*32;
      dot(113,z,7,col);
      box(130,z-11,41,3,blue);
      lines(130,z-4,146+i*7,3,rule,5);
    }
    line([[106,145],[294,145],[294,162],[106,162],[106,145]],rule,1);
    return;
  }
  const {w,h,text,fill,box,lines,dot,line}=d;
  if(name==="keyboard") {
    fill("#292826");
    for(let i=0;i<6;i++)for(let j=0;j<18;j++){
      const x=7+20*j,y=5+19*i;
      if(i===5&&j>3&&j<=9)continue;
      box(x,y,i===5&&j===3?136:16,15,"#535254");
      box(x+4,y+3,4,2,"#bab9b7");
    }
    return;
  }
  if(name==="screen"){
    fill("#477486");
    dot(345,7,188,"#619eaa");dot(55,219,115,"#324775");
    box(42,18,273,168,pale);box(42,18,273,16,blue);
    text("Taki Plaza",51,30,10,pale);
    for(let j=0;j<4;j++){
      text(rooms[j][0],56,63+j*36,14,blue,700);
      lines(87,46+j*36,183,4,"#a3abb3",5);
    }
    box(0,h-15,w,15,"#1c2542");
    for(let k=0;k<6;k++)dot(145+16*k,h-7,4,accents[k%4]);
  } else if(["formsUG","formsGrad","helpdesk"].includes(name)){
    fill("#365d82");
    const title={formsUG:"学部学生窓口",formsGrad:"大学院学生窓口",helpdesk:"WEB SYSTEM HELP DESK"}[name];
    text(title,21,37,25,pale,700,w-35);
  } else if(name==="loungeCard" || name==="loungeNotice"){
    fill(pale);
    const x=w/2,y=h/2-3;
    text("Taki Plaza",x-39,y-53,15,ink,700);
    dot(x,y,43,ink);dot(x,y,39,pale);
    line([[x-21,y+7],[x-21,y-16],[x-11,y-16],[x-11,y-2],[x+12,y-2],[x+12,y-16],[x+21,y-16],[x+21,y+8]],ink,6);
    box(x-23,y+8,46,6,ink);
    box(x-21,y+13,6,7,ink);box(x+14,y+13,6,7,ink);
    lines(x-57,y+53,118,4,"#727271",6);
  } else if(name==="caution"){
    fill("#f6d657");text("ご利用案内",20,44,26,ink,800);
    text("LOUNGE",20,72,20,ink,700);
    for(let k=0;k<2;k++){
      lines(20+k*141,93,140,9,ink,8);
      line([[21+k*141,182],[138+k*141,182]],ink,2);
    }
  } else {
    fill(pale);
    box(13,14,w-26,6,blue);
    text(name==="tabletop"?"Taki Plaza  /  Lounge":"Science Tokyo",14,44,18,blue,700);
    if(name==="badge")text("INFORMATION",14,94,17,ink,600);
    else if(name==="tabletop")lines(14,59,w-26,5,"#6f6f6d",8);
    else {
      text("Taki Plaza",14,68,16,ink,700);
      lines(14,82,w-31,7,"#83837a",6);
      for(let j=0;j<5;j++){
        box(14,142+20*j,w-28,1.8,rule);
        box(14,144+20*j,29,17,"#d6e2e2");
      }
      lines(16,254,w-35,3,rule,6);
    }
  }
}

function drinkBoard(d,name){
  const {w,h,text,fill,line,box,dot,g}=d;
  if(name==="exit"){
    fill("#23ac63");
    box(56,21,116,165,"#f7fffa");
    const c="#178e51";
    g.lineCap="round";
    line([[133,66],[106,90],[128,121],[161,123]],c,15);
    line([[108,98],[82,131],[78,157],[37,164]],c,16);
    line([[140,79],[100,77],[77,101]],c,10);
    line([[133,70],[142,96],[171,96]],c,9);
    dot(143,49,14,c);
    return;
  }
  if(name==="counter"){
    fill("#253444");
    text("SEATTLE",16,62,42,pale,800);
    text("ESPRESS",16,105,39,pale,500);
    text("CAFE",18,145,24,"#ddc69c",500);
    return;
  }
  if(name==="coffee"){
    fill("#ebe4d1");box(8,13,120,3,"#3e3934");box(8,h-16,120,3,"#3e3934");
    text("SEATTLE",12,53,21,ink,750);text("COFFEE",12,77,20,ink,600);
    line([[44,121],[70,92],[88,106],[77,144],[49,146],[66,118]],"#9f663e",1,true);
    return;
  }
  fill("#262424");
  const ivory="#fff3df",gold="#ddc089";
  g.textAlign="center";
  g.fillStyle=ivory;g.font="bold 27px Georgia, serif";
  g.fillText("SEATTLE ESPRESS CAFE",w/2,36);
  g.textAlign="start";
  line([[23,51],[921,51]],"#a7927a",1.7);
  for(const [i,part] of [
    ["Coffee","Drip Coffee","Decaf Coffee","Americano","Café Latte","Cappuccino"],
    ["Espresso","Espresso","Iced Latte","Café Mocha","Hot Chocolate","Extra Shot"],
    ["Tea","Black Tea","Iced Tea","Milk Tea","Herbal Tea","Jasmine Tea"],
    ["Food","Pizza","Panini","Scones","Pound Cake","Chocolate Cake"]
  ].entries()){
    const x=33+i*227;
    if(i)line([[x-17,69],[x-17,293]],"#645b4d",1.5);
    text(part[0],x,84,22,gold,650);
    for(let j=1;j<part.length;j++){
      const y=85+34*j;
      text(part[j],x,y,16,ivory,500,154);
      dot(x+171,y-6,2.4,gold);dot(x+183,y-6,2.4,gold);
      box(x,y+9,186,.8,"#726956");
    }
  }
  for(let i=0;i<860;i++){
    const x=(i*307+Math.floor(i/2))%w,y=(i*59)%h;
    box(x,y,1+i%3,1,i%2?"#554d45":"#171511");
  }
}

// Everything on a sheet, down to the key caps, is drawn at its own scale.
export async function plazaPaperPixels(lite=false,atlas) {
  if(atlas===HALL_DISPLAY){
    // Official stacked mark, complete with its margins. The uploaded layout is
    // the "展開形" at https://design-system.isct.ac.jp/ja/brand/elements/logo/overview
    const img=new Image();
    img.src="/map-3d/taki-display.webp";
    await img.decode();
    const size=lite?512:1024,canvas=document.createElement("canvas");
    canvas.width=canvas.height=size;
    const ctx=canvas.getContext("2d",{willReadFrequently:true});
    ctx.fillStyle="#f7f9ff";
    ctx.fillRect(0,0,size,size);
    // Compensate for square texture storage in the physical LCD's UV space.
    const aspect=img.naturalWidth/img.naturalHeight*DISPLAY_HEIGHT/DISPLAY_WIDTH;
    const w=size*Math.min(1,aspect),h=size*Math.min(1,1/aspect);
    ctx.drawImage(img,(size-w)/2,(size-h)/2,w,h);
    return {size,data:ctx.getImageData(0,0,size,size).data};
  }
  const hall=atlas===HALL_ATLAS,base=hall?1024:2048;
  const size=lite?base/2:base;
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=size;
  const g=canvas.getContext("2d",{willReadFrequently:true});
  g.scale(size/base,size/base);
  g.fillStyle=pale;g.fillRect(0,0,base,base);
  for(const [name,[x,y,w,h]] of Object.entries(hall?HALL_TILES:PAPER_TILES)){
    g.save();
    g.translate(x,y);
    g.beginPath();g.rect(0,0,w,h);g.clip();
    const d=drawing(g,w,h);
    const i=["orange","cyan","yellow","green"].indexOf(name);
    if(hall)hallPrint(d,name);
    else if(i!==-1)leaflet(d,i);
    else if(["guide","schedule","directory"].includes(name))board(d,name);
    else if(["menu","exit","coffee","counter"].includes(name))drinkBoard(d,name);
    else if(["attic","atticMap","flake","poll","extinguisher"].includes(name))atticPrint(d,name);
    else if(["freeUse","comments","frontend","design","botany","science","code"].includes(name))bookArt(d,name);
    else if(["voyage","listing","tokyo","study","abroad","world","chalk","chess",
      "floors","bookDrive","access","peer"].includes(name))exchange(d,name);
    else if(name==="wellPlan")wellPlan(d);
    else if(name==="wellCard")wellCard(d);
    else if(name.startsWith("career"))career(d,Number(name.slice(6)));
    else if(name.startsWith("global"))globalPrint(d,name);
    else if(name.startsWith("card")||name==="clearance")pocket(d,name);
    else office(d,name);
    g.restore();
  }
  return {size,data:g.getImageData(0,0,size,size).data};
}
