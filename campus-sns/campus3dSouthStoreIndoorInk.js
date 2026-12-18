// Original typesetting for the noticeboard. No photographs or video
// frames. The title, the blocks of colour and the silhouette of the
// diagram identify the layout without reproducing the fine print.
export const CAFE_INK="south4Notices";
const keys=["event","rule","campus","talk","black","breakfast","seminar","walk","club","request",
  "week","yellow","pair","bank","fire","guide","tea","loyalty","blend","atm"];
const cell=key=>{
  const j=keys.indexOf(key);
  return [j%5*204,Math.floor(j/5)*256];
};
export function cafeFace(finishes,G,key,x0,x1,y,z0,z1){
  if(!finishes)return;
  const [a,b]=cell(key);
  if(!finishes.has(CAFE_INK))finishes.set(CAFE_INK,[]);
  const q=[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]].map(G.pt);
  finishes.get(CAFE_INK).push({face:q,normal:G.world([0,-1,0]),highlight:[0,0,0,0],
    uvRect:[a+3,b+3,a+201,b+253].map(p=>p/1024)});
}
function leaflet(g,key){
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
  const carbon="#343547",navy="#334e86",ink="#36353c",gold="#e8d067",paper="#eeeef0",wine="#9c2f3d";
  const type=(s,y,h,w=172,c=ink,x=102,weight=700)=>{
    g.textBaseline="middle";g.textAlign="center";g.fillStyle=c;
    g.font=weight+" "+h+'px Arial, "Yu Gothic", "Hiragino Sans", sans-serif';
    g.fillText(s,x,y,w);
  };
  const paragraph=(a,b,y,n,k=7,col="#777883")=>{
    for(let j=0;j<n;j++){
      const w=(b-a)*(j===n-1 ? .63 : .9+.1*Math.cos(j*11+y));
      box(a,y+j*k,w,2,col);
    }
  };
  // Small buildings, cut paper and print dots.
  const roofs=(x,y,w,h,c)=>{
    box(x,y,w,h,c);
    for(let j=0;j<8;j++){
      const f=(j*5%9+4)*h/14;
      box(x+j*w/8,y+h-f,w*.098,f,j%3===1 ? "#736b62" : "#cec7b8");
      for(let i=1;i<f/6;i++)box(x+j*w/8+1,y+h-6*i,w*.062,3,carbon);
    }
  };
  box(0,0,204,256,paper);
  if(key==="breakfast"){
    // Re-set the vertical lettering. The three small cutout figures
    // are simple printed silhouettes drawn here, with no image input.
    box(0,0,204,256,"#f8f6f3");
    g.save();g.scale(2,1);
    for(let i=0;i<3;i++){
      const y=32+i*79,x=i===1?68:82;
      dot(x,y+54,27,"#24463e");
      box(x-21,y+53,45,19,"#214238");
      dot(x,y,20,"#302c30");
      dot(x,y+4,14,"#e7c7a6");
      box(x-13,y-13,26,9,"#302c30");
      box(x-8,y+52,17,2,"#a7cabe");
    }
    for(let j=0;j<3;j++){
      type("朝から"[j],19+j*19,17,19,ink,36);
      type("元気に"[j],19+j*19,17,19,ink,15);
    }
    for(let j=0;j<4;j++)type("朝セブン"[j],91+j*41,39,44,j===0?"#488544":"#ae2829",25,900);
    g.restore();
    return;
  }
  if(key==="guide"){
    box(0,0,204,256,"#37242c");box(6,8,192,234,"#962b37");
    box(12,13,180,104,"#efe4dd");type("レンジ",65,57,142,"#6d242d");
    type("ご利用案内",155,34,164,paper);
    paragraph(17,191,199,5,8,paper);
    return;
  }
  if(key==="bank"){
    box(0,0,204,256,"#f7f6f2");
    type("7",33,79,126,"#d95930",104,900);
    box(24,32,154,10,"#15795a");
    type("BANK",39,13,88,"#f2eee1");
    type("セブン銀行",70,23,163,"#256247");
    box(33,95,138,29,carbon);type("ATM",109,23,117,paper);
    for(let i=0;i<5;i++)paragraph(24,183,141+i*19,2,5);
    box(75,236,54,6,wine);
    return;
  }
  if(key==="tea"||key==="loyalty"||key==="blend"){
    const tea=key==="tea",large=key==="loyalty";
    box(0,0,204,256,tea?"#ded0aa":large?"#943b5b":"#792536");
    type(tea?"SEVEN TEA":"SEVEN CAFÉ",27,23,166,tea?ink:paper);
    box(17,46,170,158,"#e2dfda");
    if(large){
      type("カップを置いて",86,16,135,navy);
      type("ボタンを押してください",112,15,144,navy);
      box(58,155,89,25,navy);type("スタート",167,14,80,paper);
    }else{
      dot(65,119,36,tea?"#b5854d":"#613826");dot(140,119,36,tea?"#ad7745":"#292424");
      type(tea?"BLACK TEA":"COFFEE",184,16,155,carbon);
    }
    type(large?"ご案内":tea?"紅茶":"珈琲",230,22,157,paper);
    return;
  }
  if(key==="fire" || key==="atm"){
    box(0,0,204,256,key==="fire" ? "#ad2824" : "#af2949");
    type(key==="fire" ? "消 火 器" : "ATM",128,126,179,paper);
    return;
  }
  if(key==="walk"||key==="club"){
    const walk=key==="walk";
    box(7,8,190,119,walk ? "#54404b" : "#f1dc7e");
    dot(148,75,45,"#536678");dot(162,63,29,"#789576");
    roofs(108,55,80,41,"#556684");
    if(walk){
      dot(157,101,17,gold);type("Campus",34,29,174,paper);
      type("Walking",68,23,175,paper);type("SUNDAY",109,21,157,paper);
      paragraph(16,189,142,7);
      for(let j=0;j<3;j++)roofs(15+59*j,199,55,32,navy);
    }else{
      type("大募集",49,27,86,wine,58);
      paragraph(19,97,84,4,7);
      box(7,127,190,95,"#c18678");box(88,151,94,62,paper);
      dot(50,175,32,carbon);roofs(24,167,53,24,"#525e55");
      paragraph(95,179,161,6,8);
    }
    paragraph(15,194,234,2,6);return;
  }
  if(key==="campus"){
    type("Science Tokyo",40,19,168,navy);
    paragraph(26,187,76,6);
    roofs(23,133,158,76,carbon);
    paragraph(22,188,221,3);return;
  }
  if(key==="pair"){
    box(6,8,191,227,"#f7e4be");
    type("Campus",37,22,183,"#926b43");paragraph(23,188,62,5);
    dot(101,160,52,"#f5f0e7");roofs(29,181,147,47,"#97734a");return;
  }
  if(key==="request" || key==="black" || key==="rule"){
    if(key!=="black")box(19,45,166,43,wine);
    type(key==="request" ? "お願い" : key==="rule" ? "ご案内" : "お知らせ",67,23,151,key==="black" ? ink : paper);
    paragraph(21,187,114,4,11,ink);paragraph(24,181,179,4,8);return;
  }
  const news=key==="week"||key==="talk";
  box(15,17,174,29,news ? navy : "#d3d9e0");
  type(news ? "Science Tokyo" : "Campus",32,16,163,news ? paper : carbon);
  if(news){
    type(key==="week" ? "CAMPUS" : "SEMINAR",82,30,176,carbon);
    box(14,115,173,12,navy);
  } else {
    box(18,63,164,56,key==="yellow" ? gold : "#b9c5df");
    paragraph(27,168,80,4,8,navy);
  }
  paragraph(17,112,146,10,7);paragraph(120,187,146,5,7);
  box(135,185,36,36,carbon);box(143,193,20,20,paper);
  box(14,230,177,10,navy);
}
export async function cafeInkPixels(lite){
  const size=lite ? 512 : 1024;
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=size;
  const g=canvas.getContext("2d",{willReadFrequently:true});
  g.scale(size/1024,size/1024);
  for(const key of keys){
    g.save();g.translate(...cell(key));
    g.beginPath();g.rect(0,0,204,256);g.clip();
    leaflet(g,key);
    g.restore();
  }
  return {size,data:g.getImageData(0,0,size,size).data};
}
