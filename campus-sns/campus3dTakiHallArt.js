// Small printed markings on the kitchen and event space. Original line
// drawings and type. Do not infer use conditions from dated walkthroughs.
const ink="#373638",red="#bb392b",mid="#888889",navy="#313f69",blue="#47658e";
const yellow="#f1ea55",ivory="#f9f8f4",dark="#313440";

function crossed(d,x,y,r){
  const {dot,line,box}=d;
  dot(x,y,r,red);dot(x,y,r*.841,ivory);
  box(x-r*.52,y-r*.18,r*1.04,r*.594,dark);
  line([[x-r*.7,y-r*.7],[x+r*.7,y+r*.7]],red,r*.177);
}
function guide(d,wide){
  const {box,text,line,lines,w}=d;
  text("キッチンのご案内",20,19,13,red,600,w-40);
  line([[9,25],[w-9,25]],mid,1);
  lines(13,31,w-22,2,mid,5);
  const x=wide?13:8;
  for(const [i,s] of ["テーブルと流し台","電子レンジと分別棚"].entries()){
    const y=45+i*67;
    box(x,y,w-2*x,26,yellow);
    text(s,x+7,y+18,13,ink,600,w-2*x-16);
    text(i?"Microwave & recycling":"Shared kitchen",x+8,y+40,12,red,500,w-2*x-16);
    lines(x+4,y+47,w-2*x,3,mid,4);
  }
  crossed(d,60,181,12);crossed(d,93,181,12);
}

// Original letterpress, line drawings and small landscape vignettes for
// the student counter. The printed matter changes across the two walks.
function landscape({box,line,dot},x,y,w,h,sky="#bbd4e6"){
  const p=pts=>pts.map(([a,b])=>[x+w*a,y+h*b]);
  box(x,y,w,h,sky);
  box(x,y+.7*h,w,.3*h,"#bfb4a4");
  line(p([[.05,.77],[.58,.21],[.95,.23],[.94,.57],[.41,.79]]),"#595964",1,true);
  line(p([[.08,.76],[.58,.17],[.96,.2],[.93,.32],[.36,.77]]),"#d2d4c7",1,true);
  line(p([[.08,.75],[.56,.3],[.82,.33],[.44,.76]]),"#809455",1,true);
  for(const a of [.06,.88,.93])dot(x+w*a,y+.59*h,Math.min(.06*w,.22*h),"#616542");
  line(p([[.25,.89],[.94,.71]]),"#f5efdf",1.6);
}
function gardener(d,name){
  const {box,text,lines,line,dot,w,h,fill,g}=d;
  if(name==="ice"){
    text("氷",5,90,95,"#b5281f",850,96);
    for(let j=0;j<4;j++)for(let i=-1;i<9;i++){
      const x=16*i+(j%2)*8,y=93+j*9;
      dot(x,y+12,13,"#202a4d");dot(x,y+12,10,"#efe8d6");dot(x,y+12,8,"#222842");
    }
    return;
  }
  if(name==="sapling" || name==="foliage"){
    if(name==="foliage"){
      fill("#dde4cf");
      for(let i=0;i<72;i++){
        const a=(i*41.74)%w,b=(i*107.76)%h;
        if(b<42||b>108||a<9||a>52)dot(a,b,5+i%3,i%2?"#a9c095":"#799557");
      }
      for(const [j,s] of ["TAKI","PLAZA","GARDENER"].entries())
        text(s,9,63+17*j,15,"#504535",700,w-18);
      return;
    }
    fill("#aecad3");
    dot(16,76,63,"#f8f6e9");box(0,78,w,h-78,"#f8f6e9");
    line([[12,h],[28,97],[37,95],[46,h]],"#d9e2bd",1,true);
    const caption="TAKI PLAZA GARDENER";
    for(let j=0;j<caption.length;j++){
      const a=(j/(caption.length-1)-.5)*2.72;
      g.save();g.translate(w/2+21*Math.sin(a),77-21*Math.cos(a));g.rotate(a);
      text(caption[j],-1.5,0,5,"#565e40",700,3.8);g.restore();
    }
    for(const s of [-1,1]){
      const a=w/2;
      line([[a,75],[a+s*3,67],[a+s*10,66],[a+s*11,71],[a+s*6,74],[a,74],[a,87]],"#708455",1.4);
    }
    line([[16,87],[23,81],[37,81],[45,87],[30,102]],"#615247",1,true);
    line([[14,h],[21,106],[29,99],[18,87],[10,86],[15,111],[2,h]],"#ddd5c8",1,true);
    line([[42,h],[37,105],[31,99],[43,87],[51,83],[44,112],[55,h]],"#cabfab",1,true);
    return;
  }
  if(name==="tpgFlyer"){
    fill("#382e46");
    for(let i=0;i<7;i++)dot(30+(i%3)*34,29+18*i,24,i%2?"#b45450":"#d6a86b");
    text("Taki",18,53,34,ivory,800);text("Plaza",11,85,34,ivory,800);
    box(14,97,w-28,24,"#34354a");
    text("GARDENER",17,115,17,ivory,650,w-34);
    lines(17,135,w-34,4,ivory,6);
    return;
  }
  if(name==="tpgVista"){
    text("TAKI PLAZA",8,17,11,ink,500);
    box(4,21,w-8,45,"#e0e4f2");
    dot(30,44,14,"#ebf1fd");
    line([[86,23],[106,35],[91,60],[70,46]],"#aaaeba",1,true);
    line([[86,23],[106,35],[91,60]],"#606574",2);
    text("Taki Plaza",11,57,16,"#69738a",500,56);
    landscape(d,4,66,w-8,32);
    for(const x of [8,62])lines(x,104,49,9,mid,3.6);
    box(7,144,w-14,1,mid);
    text("Taki Plaza Gardener",9,159,12,ink,600,w-18);
    return;
  }
  if(name==="tpgGreen"){
    const leaf="#89b26d";
    box(4,5,w-8,53,leaf);
    landscape(d,4,5,54,53,"#4f5462");
    for(const [i,t] of ["Taki","Plaza","Gardener"].entries())text(t,61,21+13*i,11,ivory,650,49);
    lines(6,66,w-13,4,mid,4);
    for(let i=0;i<3;i++){
      const x=6+i*36;
      landscape(d,x,87,32,19,i===0?blue:i===1?"#b98b67":"#909095");
      lines(x,111,32,3,mid,4);
    }
    box(4,127,w-8,38,leaf);
    text("TPG",10,145,13,ivory,600);lines(11,150,43,2,ivory,4);
    for(const x of [64,80,96])box(x,141,13,14,"#e7edd9");
    return;
  }
  text("GARDENER",7,14,9,ink,500);line([[7,17],[w-7,17]],mid,1.4);
  for(let j=0;j<3;j++){
    landscape(d,8,23+30*j,30,22,j===1?blue:"#9f8f89");
    lines(42,21+j*30,16,6,mid,4);
    landscape(d,66,23+26*j,15,17,j===2?blue:"#947160");
    lines(84,22+26*j,24,5,mid,4);
  }
  lines(8,112,49,9,mid,4);
  for(let j=0;j<4;j++)landscape(d,64+24*(j%2),99+22*(j>>1),22,18,navy);
  lines(62,146,47,2,mid,4);
  box(6,h-13,w-12,2,ink);
}

export function hallPrint(d,name){
  const {w,h,text,box,fill,dot,lines,line}=d;
  fill(ivory);
  switch(name){
  case "tpgVista": case "tpgGreen": case "tpgNews": case "ice":
  case "sapling": case "foliage": case "tpgFlyer":
    gardener(d,name);
    break;
  case "eventGuide":{
    // One of the changing slides, five white clouds in alternating
    // columns. The lettering describes the model, without QR codes.
    fill("#96adc8");
    text("Taki Plaza",8,16,11,ivory,800);
    text("フロアガイド",9,25,7,navy,700);
    for(const [i,label] of ["Attic Lab","ラウンジ","学務窓口","イベント","キッチン"].entries()){
      const x=i%2?65:29,y=47+23*i;
      for(let j=0;j<10;j++){
        const t=j*Math.PI/5;
        dot(x+16*Math.cos(t),y+11*Math.sin(t),7,ivory);
      }
      box(x-16,y-12,32,24,ivory);
      text(label,x-16,y-4,6,navy,700,32);
      lines(x-16,y,31,4,mid,2.6);
    }
    box(7,h-9,w-14,1,ivory);
    break;
  }
  case "pianoNote":{
    fill("#f3efe7");
    const path=[];
    for(let i=0;i<=104;i++){
      const t=i*Math.PI/52,r=1+.061*Math.cos(t*9.);
      path.push([w*.5+66*Math.cos(t)*r,79+60*Math.sin(t)*r]);
    }
    line(path,ink,2);
    text("ご自由にどうぞ",30,67,14,"#b59a54",700,w-60);
    text("Please feel free",29,88,15,"#b59a54",600,w-58);
    text("to play!",56,109,14,"#b59a54",600,w-106);
    for(const [x,y] of [[14,24],[127,19],[15,132],[133,139]]){
      dot(x,y,4,ink);dot(x+12,y-1,4,ink);
      line([[x+2,y],[x+3,y-14],[x+15,y-16],[x+14,y-1]],ink,2);
    }
    break;
  }
  case "careerSign":{
    // Keep the landscape panel and side column recognisable, without
    // carrying a dated registration link, contact or scannable code.
    fill("#ecf5ff");box(4,4,184,44,"#b9e3f2");
    box(6,6,117,7,"#f5ef62");
    text("Career Seminar",10,29,17,navy,650,170);
    text("for International Students",10,41,10,blue,600,170);
    box(7,53,57,11,"#f2ec5f");text("Details",10,62,11,ink,700);
    lines(14,70,133,3,blue,7);
    box(25,98,90,15,"#f9ea5b");text("Science Tokyo",31,109,11,navy,650);
    line([[118,105],[142,105]],red,4);
    line([[138,99],[147,105],[138,111]],red,1,true);
    box(151,92,30,30,navy);text("i",163,115,24,ivory,700);
    lines(9,128,175,2,blue,4);
    box(191,3,97,136,"#e2e4fa");
    for(let j=0;j<5;j++)dot(199+j*19,10,6,j%2?"#f2ce81":"#997c98");
    box(204,22,73,13,"#70545c");text("今日の配信情報",207,32,10,ivory,550,67);
    lines(197,43,85,6,mid,9);
    box(197,102,85,16,navy);lines(203,107,73,2,ivory,5);
    box(3,139,w-6,26,"#232941");text("電子掲示板　学生支援",10,154,10,ivory,500);
    lines(141,147,130,2,ivory,5);
    break;
  }
  case "studentBoard":
    box(6,6,w-12,h-12,"#efefee");
    text("学生掲示板",44,33,25,ink,650,w-87);
    for(const side of [12,w-12])for(const y of [11,h-11])dot(side,y,2,mid);
    break;
  case "postersJa": case "postersEn":{
    // Original poster art. Keep the heading legible without reproducing
    // faces, codes or the contacts of individual student organisations.
    const ja=name==="postersJa";
    fill("#b5b295");box(6,7,w-12,h-14,"#aeac93");
    box(7,7,w-14,47,"#8b402d");
    text("TAKI PLAZA",14,26,17,ivory,600,w-26);
    lines(16,35,97,2,ivory,5);
    for(let j=0;j<5;j++){
      const a=20+22*j,b=74+18*(j%3);
      dot(a,b,j===1?11:8,ja?navy:ink);
      line([[a-6,b+12],[a+6,b+9],[a+10,b+41],[a-8,b+41]],j%2?red:blue,1,true);
    }
    box(94,63,31,31,ivory);text("P",101,87,22,ink,700);
    box(5,144,w-10,43,ink);
    text(ja?"掲示物募集":"Posters Wanted",10,172,21,ivory,700,w-19);
    break;
  }
  case "call":
    box(4,4,w-8,14,"#353438");
    text("MEMBER",12,31,12,ink,600);
    text("急募",12,61,31,red,800);
    lines(13,67,99,4,ink,7);
    box(10,102,w-21,22,"#f0d7a4");
    lines(15,107,90,2,ink,6);
    lines(13,132,98,4,mid,6);
    break;
  case "stairNotice":
    fill("#f6e5cd");box(8,9,w-16,31,"#c97944");
    text("お知らせ",24,32,21,ivory,700);
    box(9,46,w-18,48,"#fbf5ee");
    lines(16,52,w-32,5,ink,7);
    for(let i=0;i<4;i++){
      dot(18+36*i,114,11,"#cc8a66");
      line([[10+36*i,124],[24+36*i,124],[30+36*i,145],[6+36*i,145]],i%2?navy:blue,1,true);
    }
    lines(15,154,w-26,5,"#994530",7);
    break;
  case "stairHow":
    text("テーブル付きチェア",9,20,13,ink,600,w-20);
    for(let i=0;i<3;i++){
      const x=9+i*55;
      box(x,26,49,40,"#d9d5cf");
      line([[x+8,60],[x+31,36],[x+39,61]],mid,3);
      line([[x+14,32],[x+20,49],[x+39,49]],navy,4);
      line([[x+37,33],[x+(i?21:37),i===1?31:47]],red,4);
    }
    box(7,78,127,11,yellow);box(7,94,w-21,10,yellow);
    lines(11,79,w-22,5,ink,8);
    break;
  case "stairRules":
    text("Taki Plaza",49,20,14,ink,700);
    lines(18,29,w-38,3,mid,7);
    lines(14,58,w-26,6,ink,7);lines(37,107,w-72,2,mid,6);
    break;
  case "eventBox":
    box(8,8,w-16,27,blue);text("ご案内",23,29,16,ivory,500);
    lines(13,42,w-26,6,ink,6);
    dot(64,99,17,"#718ebd");lines(12,123,w-23,5,mid,6);
    break;
  case "terminal": case "terminalCard": case "terminalSlip": case "terminalStand":{
    const lcd=name==="terminal",card=name==="terminalCard";
    fill(lcd?"#deebff":card?"#f3eada":ivory);
    const color=card?"#ad6858":lcd?"#36476f":ink;
    text(lcd?"インフォメーション":"お知らせ",w*.21,22,13,color,600,w*.58);
    box(13,29,w-26,1,color);lines(15,36,w-30,4,ink,7);
    lines(14,71,w-26,4,color,7);
    if(h>130)lines(12,111,w-23,4,mid,6);
    break;
  }
  case "workshopNotice":
    // Snapshot of a dated notice. Keep the bilingual bands and stamp
    // without presenting an obsolete reservation as today's schedule.
    fill("#faf8f3");
    box(6,5,w-12,2,mid);box(6,218,w-12,2,mid);
    text("お知らせ",39,28,19,ink,700,w-72);
    lines(19,35,132,2,ink,6);
    box(12,49,140,38,yellow);
    text("ワークショップスペース",19,66,13,ink,700,w-38);
    lines(20,74,129,1,mid,7);
    text("Notice",53,113,18,ink,650);
    lines(19,120,134,2,ink,6);
    box(12,133,140,36,yellow);
    text("WORKSHOP SPACE",20,149,13,ink,600,w-40);
    lines(20,158,123,1,mid,6);
    for(const s of [-1,1]){
      const a=82+13*s;
      dot(a,192,12,s===1?mid:ink);
      line([[a,189],[a-5,208],[a+9,208]],blue,2,true);
      dot(a-s*4,192,3,ivory);
      line([[a-5*s,197],[a-12*s,194],[a-6*s,192]],yellow,2,true);
    }
    break;
  case "workshopSlip":
    text("ご案内",24,26,15,ink,600);lines(9,33,w-18,4,mid,6);
    text("Workshop",14,78,15,ink,600);lines(9,88,w-18,5,mid,6);
    break;
  case "burnable": case "plastic": case "glass":{
    const [a,b]=name==="burnable"?["BURNABLE","可燃ごみ"]:name==="plastic"?
      ["PET BOTTLES","ペットボトル"]:["CANS・BOTTLES","カン・ビン"];
    fill("#efeee9");
    text(a,5,30,27,ink,400,w-11);text(b,5,58,18,ink,500);
    break;
  }
  case "sorted":
    text("PET BOTTLES",8,24,21,ink,700);
    text("ペットボトル",8,41,15,ink,600);
    text("CANS & BOTTLES",8,65,20,ink,700);
    text("カン・ビン",8,84,15,ink,600);
    break;
  case "refill":
    box(4,5,w-8,46,navy);
    text("マイボトルに無料で",20,25,17,ivory,600,w-40);
    text("給水できます",36,44,16,ivory,600,w-76);
    line([[49,58],[66,75],[48,91],[30,75],[49,58]],navy,4);
    box(44,65,9,20,navy);box(49,67,7,12,navy);
    text("給水スポット",76,73,14,ink,700);
    text("WATER REFILL",76,87,12,ink,600);
    box(4,97,w-8,7,dark);
    break;
  case "bottle":
    box(4,4,w-8,41,navy);
    text("マイボトル給水機",16,34,24,ivory,600,w-32);
    text("WATER REFILL STATION",14,58,12,navy,600,w-28);
    break;
  case "reel":
    fill("#eeede9");text("消火用散水栓",8,37,32,ink,500,w-16);break;
  case "kitchenGuide":case "useSink":
    guide(d,name==="useSink");break;
  case "covered":
    fill("#f1f0ed");
    text("IH クッキングヒーター",11,59,19,red,500,w-22);
    text("ご利用案内",37,84,18,red,600,w-74);
    break;
  case "keepClear":
    crossed(d,44,41,26);crossed(d,111,41,26);lines(21,75,125,2,ink,4);break;
  case "ovenTape":
    fill(yellow);text("電子レンジ",16,35,25,ink,700,w-32);break;
  case "ovenSlip":
    text("レンジの使い方",12,22,13,ink,700,w-24);
    lines(12,29,94,3,mid,5);
    crossed(d,32,66,14);crossed(d,76,66,14);
    lines(12,89,95,4,ink,6);
    box(12,117,87,3,red);lines(12,124,94,2,mid,5);
    break;
  case "ovenKeys":
    box(10,9,w-20,24,dark);
    for(let j=0;j<5;j++)for(let i=0;i<3;i++){
      const x=10+19*i,y=41+14*j;
      box(x,y,15,12,"#dededa");box(x+4,y+5,6,2,mid);
    }
    text("START",12,128,15,red,600,w-23);
    break;
  case "noLitter":
    fill("#f3f1ea");text("ごみの分別にご協力ください",10,34,17,ink,700,w-20);
    text("Please sort your waste",18,54,13,ink,600,w-36);
    lines(26,64,165,2,mid,6);
    break;
  case "pay":
    fill("#243454");
    line([[112,0],[149,0],[199,50],[147,110],[113,110],[169,51]],"#2a406e",1,true);
    ["ACCEPT","CONTACTLESS","PAYMENTS"].forEach((s,i)=>text(s,10,26+21*i,20,ivory,500));
    for(let r=8;r<23;r+=6){
      const pts=Array.from({length:15},(_,i)=>[114+Math.cos((i-7)*.12)*r,21+Math.sin((i-7)*.12)*r]);
      line(pts,ivory,2);
    }
    text("タッチ決済",11,87,13,ivory,600);
    for(let i=0;i<5;i++){
      const x=12+i*37;
      box(x,95,33,22,ivory);
      if(i===1){dot(x+11,106,9,red);dot(x+22,106,9,"#eeb13a");}
      else box(x+4,102,24,8,[blue,red,navy,"#315d89","#327351"][i]);
    }
    break;
  case "sale":
    text("ドリンク",10,32,22,red,700);text("COLD",100,32,18,blue,700);
    box(9,41,w-18,6,red);lines(13,54,145,3,mid,6);break;
  case "returnCoin":
    fill(dark);text("販売中",11,47,41,"#e3f3ff",700,w-22);break;
  }
}
