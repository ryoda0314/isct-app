// Board at the round pier beside the stairs. IMG_1077.MOV 537–542 s.
// Both printed maps look out from the board towards the journal stacks.
// Draw each piece from the floor data, including the marker's location.
import { stacks } from "./campus3dLibraryGrid.js";

const ink="#303235",pale="#f5f4ee",grey="#858688",rule="#434448";
const scale=6.898;
const onSheet=([x,y])=>[341.5-scale*x,193+scale*y];
export function guideProjection(ll){
  return onSheet(stacks.plan(ll));
}

function text(g,value,x,y,size=10,align="left",color=ink,weight=400){
  g.font=weight+" "+size+'px Arial, "Yu Gothic", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif';
  g.fillStyle=color;g.textAlign=align;
  g.fillText(value,x,y);
}
function line(g,points,color=rule,width=1,close=false){
  g.beginPath();
  points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  if(close)g.closePath();
  if(width){g.lineWidth=width;g.strokeStyle=color;g.stroke();}
  else {g.fillStyle=color;g.fill();}
}
function label(g,x,y,lines,size,align="left",color=ink){
  g.save();
  g.font="500 "+size+'px Arial, "Yu Gothic", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif';
  g.lineWidth=1.75;g.strokeStyle="#fbfaf6";g.textAlign=align;
  for(let j=0;j<lines.length;j++){
    const v=y+(size+.45)*j;
    g.strokeText(lines[j],x,v);
    g.fillStyle=color;g.fillText(lines[j],x,v);
  }
  g.restore();
}
function lead(g,name,sub,y,stop,h=0){
  const x=128;
  text(g,name,x,y,7.76,"right");
  text(g,sub,x,y+9,7.3,"right");
  line(g,[[x+4,y+1],[stop,y+1+h]],rule,.77);
}
function flight(g,s) {
  const [a,b]=s.coords.map(guideProjection);
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;
  const k=s.width*scale*.5/d;
  const edge=(u,v)=>[a[0]+u*dx-v*dy*k,a[1]+u*dy+v*dx*k];
  line(g,[edge(0,-1),edge(1,-1),edge(1,1),edge(0,1)],grey,.65,true);
  for(let i=0;i<s.steps;i++)line(g,[edge(i/s.steps,-1),edge(i/s.steps,1)],grey,.4);
}

const floorParts=new Set(["stack","table","lift","flapgate","secgate","chair","stool",
  "counter","lounge","platform","shelf","sofa","column","bench"]);
function plan(g,f,deep){
  const outline=f.coords.map(guideProjection);
  g.save();
  line(g,outline,"#f0efeb",0,true);g.clip();
  // The areas outside the reading rooms are shaded on the sign.
  const margins=deep?[
    [[-5,-17.4],[-5,6],[-9,8],[-16,9],[-19,17],[-28,23],[-34,9],[-34,-18]],
    [[-32,22],[-20,24],[-19.1,29.2],[-4,36.5],[15.1,45.8],[26,50.8],[27,68],[-34,68]],
  ]:[
    [[-5.3,-17.4],[-5.3,3.7],[-8.4,4],[-13.7,6.4],[-15.2,13.7],[-32,20],[-33,-18]],
    [[-32,31],[-10,41.9],[10,51.45],[23.1,57.6],[25,68],[-35,68]],
  ];
  for(const margin of margins)line(g,margin.map(onSheet),"#cdd0cc",0,true);
  for(const hole of f.holes || [])line(g,(hole.coords || hole).map(guideProjection),"#fbfaf6",0,true);
  for(const wall of f.walls || []){
    if(wall.z0>1.33)continue;
    line(g,wall.coords.map(guideProjection),wall.kind==="glass"?"#9caaa9":"#767879",
      Math.min(2.1,Math.max(.62,(wall.t||.18)*scale)),false);
  }
  for(const it of f.items || []){
    if(it.z0>1.15 || !it.coords?.length)continue;
    if((it.kind==="white" || it.kind==="column") && it.z1>2.4 && !it.z0){
      if(it.coords.length>5 || it.style?.includes("Pier") || it.color==="#c9c8c3")
        line(g,it.coords.map(guideProjection),grey,0,true);
    }
    if(!floorParts.has(it.kind))continue;
    const shape=it.coords.map(guideProjection);
    const shelf=it.kind==="stack",seat=it.kind==="chair" || it.kind==="stool";
    line(g,shape,seat?"#929392":grey,shelf?.55:.48,true);
    if(it.kind==="lift" && !it.closedToPublic){
      const [x,y]=onSheet(stacks.center(it));
      text(g,"EV",x,y+2.5,6.68,"center",ink,600);
    }
  }
  for(const s of f.stairs || [])if(s.coords?.length===2)flight(g,s);
  g.restore();
  line(g,outline,grey,2.43,true);
}

function journals(g,f) {
  label(g,237,203,["Proceedings","会議録"],10.74);
  label(g,310,179,["Japanese","Journals","和雑誌"],10.98);
  label(g,379,264,["Lecture Space","レクチャースペース"],8.47);
  label(g,221,320,["Current Journals","新着雑誌"],9.48);
  label(g,303,353,["Refresh Room","リフレッシュルーム"],8.2);
  label(g,275,425,["International","Journals","洋雑誌"],10.24);
  lead(g,"Faculty Spaces","教員用ブース",272,194,13);
  lead(g,"Audiovisual Booths","AVブース",302,184,4);
  lead(g,"Materials for Language Learning","語学・留学用資料",354,220,11);
  lead(g,"Russian Journals","ロシア語雑誌",402,188,9);
  const mark=f.items?.find(it=>it.print==="libraryGuide");
  if(!mark)return;
  const [x,y]=onSheet(stacks.center(mark)),red="#b63832";
  line(g,[[x,y-7],[x-5,y+4],[x,y+2],[x+5,y+4]],red,0,true);
  label(g,x+9,y+5,["You are here","現在地"],11.32,"left",red);
  label(g,x-24,y+17,["OPAC"],7.6);
}

function books(g){
  label(g,227,141,["General","Books","一般図書","700–999"],10.53);
  label(g,300,179,["General","Books","一般図書","000–399"],10.53);
  label(g,221,218,["Reference","Books","参考図書"],10.7);
  label(g,372,212,["Photocopiers","コピー室"],7.82);
  label(g,362,273,["Counter","カウンター"],8.13);
  label(g,309,284,["OPAC"],7.8);
  label(g,310,404,["General Books","一般図書","400–699"],10.2);
  label(g,444,351,["General Books","一般図書"],9.93);
  label(g,243,491,["International Journals","洋雑誌"],9.3);
  lead(g,"PC for Information Retrieval","情報検索用PC",255,256,9);
  lead(g,"Materials for Liberal Arts","リベラルアーツ資料",300,194,2);
  lead(g,"Audiovisual Booths","AVブース",343,204,-6);
  lead(g,"Books by Alumni","卒業生の本",377,189,-3);
  lead(g,"Pocket Editions","文庫・新書",403,181,-13);
  lead(g,"Audiovisual Materials","AV資料",446,198,-18);
  lead(g,"Tokyo Tech Publications","東工大出版物",482,198,-27);
  label(g,283,614,["Chinese & Korean Journals","中国語・ハングル雑誌"],7.54);
}

export function drawLibraryGuide(g,features){
  g.fillStyle="#f8f7f2";g.fillRect(0,0,600,1600);
  text(g,"Floor Guide",42,111,57.5);
  for(const [i,id] of ["lib-int-b1","lib-int-b2"].entries()){
    const f=features?.find(f=>f.id===id);
    g.save();
    g.translate(0,192+i*662);
    line(g,[[41,0],[562,0]],ink,1.46);
    text(g,"B"+(1+i)+"F",38,84,65.5);
    if(f?.coords?.length){
      plan(g,f,i===1);
      if(i===1)journals(g,f);
      else books(g);
    }
    g.restore();
  }
}
