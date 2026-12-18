// Library typography redrawn from the sign at 152.47 s. Only print
// readable designations. Tiny text on the other catalogue cards and on
// distant spines is represented by strokes, not fictional shelf numbers.
import { directoryArt, directoryCards } from "./campus3dLibraryDirectoryArt.js";

import { endCards, drawEndCards } from "./campus3dLibraryRackLabels.js";

export const CATALOGUE="libraryCatalogue";
const atlas=2048;
export const cards={
  ...directoryCards,
  studySymbols:[777,1031,192,178],rollerInfo:[973,1031,234,178],
  liftAccess:[0,1028,262,184],aed:[273,1031,118,178],
  fireCase:[404,1114,183,80],
  hydrant:[404,1031,180,76],umbrella:[610,1031,155,172],
  cameraSign:[1029,579,182,139],staffStrip:[1029,727,182,43],
  washing:[1029,3,182,257], ...endCards,
  roomRules:[896,724,128,109],quiet:[896,837,128,104],jis:[896,944,128,80],
  dvd:[0,823,234,136],honkan:[250,823,242,155],entryNote:[518,724,374,288],
  A029:[0,0,240,378],A030:[240,0,240,378],index:[480,0,240,378],
  single:[720,0,240,378],sme:[342,650,169,128],
  copy:[0,388,327,416],notice:[344,388,202,250],
  returning:[552,388,460,262],mapTitle:[552,663,460,54],
};

export function cardFace(M,g,name,x0,x1,y,z0,z1,lean=0,u0=0,u1=1,v0=0){
  if(!M.finishes)return;
  if(!M.finishes.has(CATALOGUE))M.finishes.set(CATALOGUE,[]);
  const [x,v,w,h]=cards[name];
  M.finishes.get(CATALOGUE).push({
    face:[[x0,y,z0],[x1,y,z0],[x1,y+lean,z1],[x0,y+lean,z1]].map(g.pt),
    normal:g.world([0,-1,lean/(z1-z0)]),highlight:[0,0,0,0],
    uvRect:[(x+4+u0*(w-8))/atlas,(v+4+v0*(h-8))/atlas,(x+4+u1*(w-8))/atlas,(v+h-4)/atlas],
  });
}

export async function cataloguePixels(lite){
  const size=lite?1536:atlas;
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=size;
  const g=canvas.getContext("2d",{willReadFrequently:true});
  g.scale(size/atlas,size/atlas);
  const box=(x,y,w,h,ink)=>{ g.fillStyle=ink;g.fillRect(x,y,w,h); };
  const print=(s,x,y,px,c="#494c4c",weight=400)=>{
    g.font=weight+" "+px+"px Arial, 'Yu Gothic', sans-serif";
    g.fillStyle=c;g.fillText(s,x,y);
  };
  const fine=(x,y,n,k)=>{
    let u=x;
    for(let i=0;i<n;i++){
      const w=(12+((i+5)*(k+17))%13)*1.25;
      box(u,y,w,3,"#969893");
      u+=w+5;
    }
  };
  box(0,0,atlas,atlas,"#e8e7df");
  // Only labels that can be read at 607.42 s are reproduced.
  g.save();g.translate(273,1031);
  box(0,0,118,178,"#ea7033");
  print("AED",16,38,35,"#fffdf5",700);
  box(18,44,82,4,"#fff5db");
  g.fillStyle="#fffcf6";
  g.beginPath();g.arc(59,91,36,0,Math.PI*2);g.fill();
  g.beginPath();g.fillStyle="#d64242";g.moveTo(59,114);
  g.bezierCurveTo(11,79,46,64,59,79);
  g.bezierCurveTo(74,65,103,84,59,114);g.fill();
  g.beginPath();g.moveTo(68,71);g.lineTo(76,70);g.lineTo(69,84);
  g.lineTo(74,83);g.lineTo(63,100);g.lineTo(65,88);g.lineTo(59,89);
  g.closePath();g.fillStyle="#fed775";g.fill();
  print("設置しています",8,166,14,"#fffef5",700);g.restore();
  box(404,1031,180,76,"#bcbabc");
  print("消火栓",422,1085,46,"#f6f4ec",500);
  box(404,1114,183,80,"#222429");
  print("消火器",414,1173,53,"#faf9ed",700);
  // At the B2 west pier, looking south along the counter, 428.07 s.
  g.save();g.translate(1029,579);
  box(0,0,182,139,"#efc521");
  g.fillStyle="#191a1a";
  g.fillRect(127,4,5,49);
  g.save();g.translate(113,53);g.rotate(-.34);
  g.fillRect(-42,-23,85,46);
  g.fillRect(-52,-18,7,37);
  g.fillRect(-59,-14,6,31);
  g.restore();
  print("防犯カメラ作動中",11,122,20,"#191a1a",700);
  g.translate(0,148);
  box(0,0,182,43,"#ffd337");
  print("立入禁止",29,33,30,"#1e1819",800);
  for(const x of [18,164]){
    g.strokeStyle="#231a10";g.lineWidth=2.5;
    g.beginPath();g.arc(x,22,9.8,0,Math.PI*2);g.stroke();
    g.beginPath();g.moveTo(x-7,29);g.lineTo(x+7,15);g.stroke();
  }
  g.restore();
  // The umbrella symbol is centered above the folded grey screens.
  g.save();g.translate(610,1031);
  box(0,0,155,172,"#f6f5ed");
  g.strokeStyle="#232322";g.lineWidth=7;
  g.beginPath();g.moveTo(77.5,148);g.lineTo(77.5,32);
  g.arc(88,32,10.5,Math.PI,Math.PI*2);g.stroke();
  g.fillStyle="#20211f";
  g.beginPath();g.moveTo(59,50);g.lineTo(96,50);g.lineTo(79.5,150);g.lineTo(76,150);
  g.closePath();g.fill();g.restore();
  // Two camera passes resolve the six small pictures and the blue
  // heading. Fine print and the square at the foot are not readable.
  g.save();
  g.translate(1029,3);
  box(0,0,182,257,"#f6f5f2");
  box(4,5,174,245,"#5891c1");
  box(7,93,168,152,"#fffcf7");
  g.beginPath();g.arc(31,48,16,0,2*Math.PI);g.fill();
  print("手洗い",58,60,33,"#fffef8",700);
  box(15,16,154,2,"#c9dbec");box(21,76,142,2,"#d4e1ee");
  for(let i=0;i<3;i++)box(16,104+i*6,i===2?92:143,1.4,"#c39c9b");
  for(let i=0;i<6;i++){
    const u=36+54*(i%3),v=145+41*Math.floor(i/3);
    for(let j=0;j<2;j++){
      const skin=j?"#c99769":"#f0cba0";
      g.save();g.translate(u+9*j-5,v);g.rotate((j?1:-1)*(.35+.36*(i%3)));
      box(-5,-4,11,12,skin);
      for(let k=0;k<4;k++)box(-5+3*k,-12+(k===0?3:0),2.3,9,skin);
      g.restore();
    }
    box(u-18,v+14,36,1.4,"#a1a2a2");box(u-11,v+18,22,1,"#a1a2a2");
  }
  box(13,218,148,1,"#87b5d8");box(144,223,15,16,"#aaaca5");
  box(27,227,99,2,"#d8d5ce");g.restore();
  drawEndCards(g);
  for(const name of ["A029","A030","index","single"]) {
    const [x,y,w,h]=cards[name];
    const first=name==="A029",last=name==="A030";
    g.save();
    g.translate(x,y);
    box(0,0,w,h,"#afaead");
    if(first||last)print(name,12,44,22,"#3e4142",600);
    box(1,71,w-2,h-71,"#f4f3ed");
    print("分類  Classification",13,93,10);
    if(first||last){
      print(first?"371.4/G":"375.423",13,139,26);
      box(21,149,1.7,19,"#646762");
      print(first?"375.422":"380.4",13,201,26);
    }else{
      fine(14,132,3,5);
      fine(14,161,4,2);
    }
    for(let i=0;i<3;i++) {
      fine(12,225+i*36,5+i,13+i);
      box(12,235+i*36,151+23*(i%3),1,"#bec0be");
    }
    g.restore();
  }
  // The bilingual heading is legible on the violet A3 placard at 181.64 s.
  const placard=(name,caption,en,color)=>{
    const [x,y,w,h]=cards[name];
    g.save();
    g.translate(x,y);
    box(0,0,w,h,"#edede6");
    box(12,13,w-24,h-26,color);
    print(caption,24,81,42,"#fffef5",500);
    print(en,24,126,24,"#f5f5ed",400);
    box(23,145,w-46,1.7,"#a7a3b2");
    box(23,249,w-46,1.7,"#a7a3b2");
    for(let i=0;i<10;i++){
      const py=161+i*13+(i>4?38:0);
      box(23,py,95+(i*77)%173,4,i%4?"#b2b2cc":"#e6e2db");
    }
    g.restore();
  };
  placard("copy","文献複写申込","Photocopy","#51507f");
  const [x,y,w,h]=cards.notice;
  box(x,y,w,h,"#f2f1ea");
  box(x+13,y+15,w-26,3,"#606060");
  for(let i=0;i<9;i++){
    fine(x+14,y+33+i*22,4+i%3,2*i);
    fine(x+14,y+42+i*22,3+i%3,5);
  }
  g.save();
  g.translate(552,388);
  box(0,0,460,262,"#e8ecf5");
  box(5,6,450,7,"#bacadf");
  print("Returning",17,41,23,"#43637e",600);
  for(let i=0;i<3;i++) {
    box(17+i*145,71,133,27,i===1?"#b6c7d9":"#cfd9e5");
    box(29+i*145,81,92,4,"#8099b2");
  }
  print("返却方法",18,61,14,"#53697f",500);
  const path=(p,stroke="#647b95",width=2.5)=>{
    g.strokeStyle=stroke;g.lineWidth=width;
    g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
  };
  path([[186,138],[222,113],[265,133],[265,180],[230,206],[186,185],[186,138],[230,158],[265,133]]);
  path([[230,158],[230,206]]);
  path([[198,155],[220,165],[220,170],[198,160],[198,155]]);
  box(210,216,36,10,"#a6b8c8");
  box(15,236,419,2,"#cbcfda");
  print("返却ポスト",198,252,10,"#5d6e8c");
  g.restore();
  g.save();
  g.translate(552,663);
  box(0,0,460,54,"#7b8db5");
  print("大岡山図書館",16,36,21,"#fffef6",500);
  print("Ookayama Library",158,35,15,"#faf9f1",400);
  print("B1",392,41,36,"#fffef7",600);
  g.restore();
  box(250,823,242,155,"#e9e7e0");
  box(253,826,236,8,"#56524e");
  print("東工大 本館",275,897,37,"#433e3b",600);
  box(255,965,230,8,"#a9a3a0");
  box(437,919,42,41,"#42675b");
  g.save();
  g.translate(518,724);
  box(0,0,374,288,"#fffef6");
  const rule="#ac7859",type="#302b28";
  g.lineWidth=2;g.strokeStyle=rule;g.strokeRect(13,14,348,258);
  print("Do not bring ice cream or foods",32,54,21,type);
  print("into the library.",32,83,21,type);
  const oval=(x,y,r,s,angle,colour,width,fill=false)=>{
    g.beginPath();g.ellipse(x,y,r,s,angle,0,Math.PI*2);
    g.strokeStyle=colour;g.lineWidth=width;g.stroke();
    if(fill){g.fillStyle=colour;g.fill();}
  };
  oval(96,177,62,62,0,rule,3);oval(263,177,62,62,0,rule,3);
  box(61,149,32,47,type);box(68,187,14,6,"#fffef6");
  box(74,196,5,20,type);box(76,197,1,17,"#fffef6");
  oval(120,174,20,5,-.16,type,1,true);
  path([[103,182],[111,201],[129,201],[136,178]],type,6);
  path([[223,194],[228,176],[242,167],[258,164],[278,167],[292,177],[298,200],
    [294,211],[226,211],[223,194],[297,194]],type,2);
  path([[226,185],[292,185]],type,4);
  oval(252,142,13,9,-.52,type,2);
  path([[240,142],[226,141],[231,155],[243,149]],type,2);
  path([[258,132],[266,122],[275,135],[264,138]],type,2);
  for(const x of [96,263])path([[x-44,133],[x+44,221]],rule,8);
  g.restore();
  // IMG_1077 450.53 s. Left card reads E038, right reads E037.
  box(342,650,169,128,"#d3d2ce");
  box(342,678,87,100,"#b8b7b3");
  box(429,678,82,100,"#f6f5ed");
  print("E038",349,672,11);print("E037",434,672,11);
  box(344,677,165,1,"#7b7b7a");
  print("SME Paper",348,702,11);print("会議録",436,702,11);
  box(348,685,26,1.7,"#767675");box(436,685,26,1.7,"#767675");
  box(436,717,44,1.4,"#858582");
  box(0,823,234,136,"#888580");
  print("DVD",14,870,34,"#fafaf6",500);
  box(14,914,206,1,"#bdbbb6");
  // Two laminated sheets on the freestanding sign at the foot of the
  // stairs. The first row has seven round symbols, repeated below it.
  g.save();g.translate(896,724);
  box(0,0,128,109,"#fafaf7");
  box(11,16,15,2,"#969698");box(11,27,23,1.3,"#c7c8c8");
  box(11,65,25,1.3,"#c7c8c8");
  const blue="#2e4775";
  for(const py of [47,86])for(let i=0;i<7;i++){
    const px=16+i*16;
    const quiet=py===86 && !i;
    oval(px,py,6.2,6.4,0,quiet?blue:"#c7c4c2",.9,quiet);
    if(quiet){
      oval(px,py-.7,2.5,3.4,0,"#fff",.8,true);
      box(px-3.1,py+1,1.7,3.8,"#f1f2fb");
    }else{
      box(px-2.5,py-.8,5,1.8,"#969594");
      path([[px+4,py-4],[px-4,py+4]],"#aaa39e",1);
    }
  }
  g.translate(0,113);box(0,0,128,104,"#f9f9f6");
  box(9,8,110,47,blue);
  print("館内ではお静かに",20,24,11,"#fff",650);
  print("QUIET  PLEASE",27,46,10,"#fff",650);
  path([[60,83],[57,81],[56,77],[53,76],[57,71],[58,66],[61,63],[67,63],
    [71,65],[74,69],[74,75],[71,80],[69,86],[62,86]],"#28282d",1.45);
  path([[53,79],[56,86],[53,86],[56,93]],blue,2.7);
  box(13,92,18,1.2,"#858587");box(94,94,16,1.2,"#aaabad");
  g.restore();
  box(896,944,128,80,"#d8d6cf");
  box(896,965,128,59,"#f5f3e8");
  for(const u of [904,965]) {
    print(u===904?"F007":"F008",u,961,10,"#666561",500);
    box(u,970,44,1.2,"#aaa9a3");
    print("JIS",u,984,9);
    for(const v of [992,1003,1013])box(u,v,15+(v%5)*2,1.9,"#b2b1ac");
  }
  // 656.33 s. Re-typeset the legible heading, directions and lower
  // exclusion notice. Small, blurred lines are not reconstructed as text.
  g.save();
  g.translate(0,1028);
  box(0,0,262,184,"#f8f6f1");
  box(8,8,246,168,"#cbaf8c");
  box(9,9,244,166,"#fdfcf8");
  print("2階・3階【学内者専用】",16,27,13,"#aa6d39",700);
  print("エレベーター内のカードリーダーにICカードを",16,42,10,"#996133",500);
  print("タッチしてからご利用階数を選択してください",16,55,10,"#996133",500);
  for(let j=0;j<3;j++)box(19,64+j*5,94+j%2*71,1.7,"#9d9b94");
  print("※ このエレベーターでは地下2階へは行けません",16,89,10,"#995b2f",650);
  print("2nd & 3rd Floors · Science Tokyo Members Only",16,107,9,"#994928",700);
  for(let j=0;j<5;j++)box(17,114+j*5,112+(j*21%106),1.6,"#b5b2aa");
  print("No access to B2",16,151,10,"#99552e",600);
  print("SCIENCE TOKYO",16,168,8,"#253964",700);
  print("Ookayama Library",171,168,8);
  g.restore();
  // Two small sheets below the symbols in the 3F trolley (768.43 s).
  // The footer is a new line drawing. Do not embed the photo or infer
  // a scannable code or a link from the tiny squares on either card.
  g.save();g.translate(777,1031);
  box(0,0,192,178,"#f8f8f3");
  for(let j=0;j<2;j++) {
    const y=50+j*65;
    box(13,y-7,24,2.6,"#57575d");
    box(13,y,18,2,"#838386");
    for(let i=0;i<3;i++) {
      const x=63+i*48;
      oval(x,y,21,21,0,j?"#cf9e96":"#8ca8c8",1.6);
      for(const o of [-6,6]) {
        oval(x+o,y-9,3.2,3.2,0,"#49484c",1,true);
        box(x+o-3,y-4,6,15,"#555559");
      }
      if(j)path([[x-16,y+12],[x+17,y-12]],"#c67365",2.5);
      box(x-14,y+26,28,2,"#777774");
    }
  }
  g.translate(196,0);
  box(0,0,234,178,"#fffef7");
  print("2・3F  ロールスクリーン",13,27,12,"#2f3137",700);
  box(13,32,206,1.2,"#636563");
  for(let j=0;j<5;j++)box(16,43+j*7,165+19*(j%3),1.4,"#858685");
  box(19,87,195,35,"#ebeae4");
  for(const x of [90,143]){
    box(x,95,18,19,"#8c8c88");
    box(x+4,98,9,9,"#c2c1bc");
  }
  box(25,129,168,36,"#b0bbbc");
  g.beginPath();g.moveTo(25,154);g.lineTo(161,136);g.lineTo(193,136);
  g.lineTo(193,165);g.lineTo(25,165);g.fillStyle="#59605e";g.fill();
  for(let i=0;i<10;i++)box(31+i*16,151-i*.71,1.5,12+i*.71,"#c6c9c6");
  g.restore();
  directoryArt(g);
  return {size,data:g.getImageData(0,0,size,size).data};
}
