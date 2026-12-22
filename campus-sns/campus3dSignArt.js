// The printed panels have different physical aspect ratios. Render
// their type and line art in the board's own design coordinates. No source
// photo, cut-out or video frame is loaded by this renderer.
import { drawLibraryGuide } from "./campus3dLibraryGuide.js";
import { GATE_ATLAS } from "./campus3dGatePlan.js";
import { JUNCTION_INK, junctionLettering } from "./campus3dJunctionInk.js";
import { NORTH_NOTICE, northNoticeInk } from "./campus3dJunctionNorth.js";
import { POINT_A_PAPER, pointALettering } from "./campus3dPointAPaper.js";

const ink="#2f3638", teal="#147b75", amber="#c8864b", burgundy="#9a3930";
const gothic='Arial, "Yu Gothic", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif';
const serif='Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const fill=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
function text(g,s,x,y,size,c=ink,weight=600,align="left",face=gothic) {
  g.font=weight+" "+size+"px "+face;
  g.textAlign=align;
  g.fillStyle=c;
  g.fillText(s,x,y);
}
function oval(g,x,y,w,h,c,angle=0) {
  g.beginPath();
  g.ellipse(x,y,w,h,angle,0,2*Math.PI);
  g.fillStyle=c;
  g.fill();
}
function shape(g,points,c,w=0,close=true) {
  if(!points.length)return;
  g.beginPath();
  for(let i=0;i<points.length;i++) {
    const [x,y]=points[i];
    if(i)g.lineTo(x,y);else g.moveTo(x,y);
  }
  if(close)g.closePath();
  if(w) {g.strokeStyle=c;g.lineWidth=w;g.stroke();}
  else {g.fillStyle=c;g.fill();}
}


function plate(g,x,y,r,mode) {
  g.save();g.translate(x,y);g.scale(r/100,r/100);
  oval(g,3,6,101,79,"#c5b69c");
  oval(g,0,0,100,79,"#f8f2e1");
  oval(g,0,0,88,69,"#e0d3b7");
  oval(g,0,-2,85,66,"#fffaf0");
  if(mode===3) {
    oval(g,0,0,85,66,"#bc6e32");
    oval(g,0,-3,84,64,"#e4ae59");
    oval(g,0,-3,75,55,"#cc552d");
    oval(g,0,-3,70,51,"#f9d383");
    for(let i=0;i<26;i++) {
      const a=i*2.38,r=Math.sqrt(i/26);
      const x=Math.cos(a)*r*67,y=Math.sin(a)*r*47;
      oval(g,x,y,12,9,i%3===1?"#e17948":"#fff2ce",a*.4);
      if(i%2===0)oval(g,x+4,y-4,10,4,"#647d39",a);
    }
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      shape(g,[[0,-3],[83*Math.cos(a),-3+63*Math.sin(a)]],"#b46e3e",1,false);
    }
  } else if(mode===1) {
    oval(g,-17,6,57,45,"#f0e1c7");
    oval(g,18,-2,57,48,"#9b522a");
    for(let i=0;i<16;i++)oval(g,14+41*Math.sin(i*4),33*Math.cos(i*1.12),7,6,i%3?"#b87235":"#dd9c4d",i);
    oval(g,-14,-28,31,21,"#fff");
    oval(g,-11,-28,17,15,"#eeaa32");
  } else {
    // Leaves, tomatoes and pasta in an oval dish.
    for(let i=0;i<55;i++) {
      const a=i*2.41,d=Math.sqrt(i/55),x=70*Math.cos(a)*d,y=52*Math.sin(a)*d;
      const leaf=mode===2 || i>35;
      oval(g,x,y,leaf?15:22,leaf?7:5,
        (leaf?["#698748","#a4ad53","#789754"]:["#d09c45","#f5cf73","#d88043"])[i%3],a*.7);
    }
    for(let i=0;i<7;i++) {
      const a=i*2.38,x=58*Math.cos(a),y=41*Math.sin(a);
      oval(g,x,y,10,9,"#c34627",a);
      oval(g,x-3,y-3,4,2,"#ef9874",a);
    }
  }
  g.restore();
}

function cup(g,x,y,r,color,iced) {
  g.save();g.translate(x,y);g.scale(r,r);
  oval(g,5,5,66,15,"#6653423b");
  shape(g,[[-66,-169],[-48,0],[49,0],[66,-169]],"#fdf9e9");
  shape(g,[[-60,-162],[-46,-7],[45,-7],[59,-162]],color);
  oval(g,0,-165,64,14,"#fffaea");
  oval(g,0,-165,57,11,"#9b6141");
  if(iced) {
    for(let i=0;i<18;i++) {
      g.save();
      g.translate(41*Math.sin(2.3*i),-158+7*i);
      g.rotate(i*.96);
      fill(g,-9,-9,19,19,"#fff8da5e");g.restore();
    }
    fill(g,14,-219,7,62,"#364845");
  } else {
    oval(g,0,-164,40,8,"#dfbd83");
    oval(g,0,-164,33,5,"#f8edcc");
  }
  shape(g,[[-59,-115],[-50,-50],[50,-50],[59,-115]],"#e8d7ae");
  oval(g,0,-82,25,25,burgundy);
  text(g,"COFFEE",0,-78,10,"#fff",700,"center");
  g.restore();
}

// IMG_0406, 43–49 s. One pale board and one illustrated board with
// a low dark strip. Illustrations only, no current prices or specials.
function cafe(g,lunch) {
  const paper=lunch?"#fffef8":"#eee0c7";
  fill(g,0,0,590,1010,paper);
  text(g,"T A K I    P L A Z A",295,70,21,burgundy,600,"center");
  fill(g,213,91,164,2,burgundy);
  text(g,lunch?"Lunch":"Coffee",295,214,102,"#422f28",500,"center",serif);
  text(g,lunch?"ランチメニュー":"ドリンクメニュー",295,274,30,"#574438",500,"center");
  if(lunch) {
    plate(g,293,514,246,3);
    text(g,"P I Z Z A",295,784,33,burgundy,600,"center");
    text(g,"ピザ",295,834,26,"#594238",600,"center");
  } else {
    cup(g,401,689,1.92,"#75462d",true);
    cup(g,185,736,1.83,"#bc8558",false);
    text(g,"H O T     /     I C E D",295,836,27,"#5c4435",600,"center");
  }
  fill(g,0,921,590,89,"#403530");
  text(g,"SEATTLE ESPRESS CAFE",295,975,27,"#fff5df",600,"center");
}

// Notice wall in the West 5 lobby. Individual sheets, folded edges,
// coloured headers and diagrammatic artwork drawn in panel coordinates.
function cafeteria(g) {
  fill(g,0,0,1908,270,"#d8d3c8");
  fill(g,0,205,1908,3,"#c1bcad");
  fill(g,0,208,1908,1,"#ebe4d9");
  for(const [i,[x,w,color,title,word]] of [
    [4,238,"#6d884b","サラダバー","SALAD"],
    [247,207,"#b16b45","カレー","CURRY"],
    [461,183,"#718346","ランチ","LUNCH"],
    [654,187,"#315775","麺類","NOODLES"],
    [848,151,"#77614d","小鉢","SIDE DISH"]
  ].entries()){
    fill(g,x+3,13,w,180,"#38342843");
    fill(g,x,10,w,180,"#fbf7ed");
    fill(g,x,10,w,32,color);
    text(g,title,x+w/2,35,21,"#fff",700,"center");
    plate(g,x+w/2,103,64,[2,1,0,0,2][i]);
    text(g,word,x+w/2,177,15,color,700,"center");
  }
  text(g,"Cafeteria",1036,47,30,ink,600);
  text(g,"Tsubame Terrace",1033,99,45,ink,600);
  for(const [i,[x,y,w,h,name,color]] of [
    [1039,121,146,122,"お知らせ",ink],[1198,121,110,115,"生協","#6b823c"],
    [1429,21,126,156,"掲示板","#538780"],[1565,21,108,147,"食堂",burgundy],[1684,21,126,163,"ご案内",teal]
  ].entries()) {
    fill(g,x+3,y+2,w,h,"#38342838");
    fill(g,x,y,w,h,i===1?"#d9dc92":"#f8f5eb");
    text(g,name,x+13,y+32,20,color);
    fill(g,x+13,y+44,w-26,3,color);
    for(let j=0;j<(h-68)/10;j++)fill(g,x+13,y+57+j*10,w-30-(i*17+j*13)%32,2,"#958f82");
    oval(g,x+w*.5,y+5,2,2,"#996451");
  }
}

// Two plaques share one small mipmapped sheet. Their frames, posts,
// folded emblems and mounting angles remain solid geometry. Coordinates
// follow S__47071255–56; each field has its own physical aspect ratio.
function entrancePlates(g,size) {
  g.scale(size/1024,size/1024);
  const fit=(s,x,y,w,h,weight=600,color="#323636")=>{
    g.save();
    g.font=weight+" "+h+"px "+gothic;
    const sx=w/g.measureText(s).width;
    g.translate(x,y);
    g.scale(sx,1);
    text(g,s,0,0,h,color,weight);
    g.restore();
  };
  g.save();
  g.scale(1024/2350,512/510);
  const satin=g.createLinearGradient(0,0,2190,465);
  for(const [t,col] of [[0,"#b8b7af"],[.19,"#c5c6c3"],[.41,"#cecfcb"],[.67,"#e0dfd9"],[1,"#bdbeb9"]])
    satin.addColorStop(t,col);
  fill(g,0,0,2350,510,satin);
  for(let y=0;y<510;y+=2)fill(g,0,y,2350,.56,"rgba(75,82,77,0.048)");
  fit("Institute of",476,136,302,59,500);
  fit("SCIENCE",474,251,432,114,700);
  fit("TOKYO",474,389,383,116,700);
  fill(g,1008,96,11,320,"#353c3d");
  for(const [x,y,color] of [[1117,328,"#969895"],[1111,321,"#e5e7df"],[1107,321,"#34393c"]])
    fit("東京科学大学",x,y,1100,187,700,color);
  g.restore();
  g.translate(0,512);
  g.scale(1024/1770,512/400);
  fill(g,0,0,1770,400,"#e0e0da");
  fit("Institute of",393,137,422,80,500,"#4f595e");
  fit("SCIENCE TOKYO",389,303,1281,149,700,"#293235");
}

export async function campusSignPixels(name,features,lite=false) {
  const guide=name==="libraryGuide", notice=name==="tsubameNotice";
  const size=name===GATE_ATLAS || name===JUNCTION_INK ? lite?512:1024 : guide ? lite?1024:2048 : notice ? lite?1024:1536 : 512;
  const c=document.createElement("canvas");
  c.width=c.height=size;
  const g=c.getContext("2d",{willReadFrequently:true});
  g.lineJoin="round";
  if(name===GATE_ATLAS)entrancePlates(g,size);
  else if(name===JUNCTION_INK)junctionLettering(g,size);
  else if(name===NORTH_NOTICE)northNoticeInk(g,size);
  else if(name===POINT_A_PAPER)pointALettering(g,size);
  else if(guide) {
    g.scale(size/600,size/1600);
    drawLibraryGuide(g,features);
  } else if(notice) {
    g.scale(size/1908,size/270);
    cafeteria(g);
  } else {
    g.scale(size/590,size/1010);
    cafe(g,name==="takiCafeLunch");
  }
  return {size,data:g.getImageData(0,0,size,size).data};
}
