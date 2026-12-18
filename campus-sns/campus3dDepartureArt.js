// Sign type, time and lightboxes are laid out in display coordinates.
// The train names and destinations come from the timetable. No photo pixels.
import { nextDepartures } from "./campus3dDepartures.js";

export const PAGE_W=1024,PAGE_H=1792;
export const BELT_W=2048,BELT_H=32;
const LABELS={
  "1":["MG","07–13","目黒線　東急新横浜線　相鉄線","日吉　新横浜　二俣川 方面"],
  "2":["OM","09–16","大井町線","自由が丘　二子玉川　溝の口 方面"],
  "3":["OM","01–07","大井町線","旗の台　大井町 方面"],
  "4":["MG","01–05","目黒線　南北線　埼玉高速鉄道線　三田線","目黒　赤羽岩淵　浦和美園　西高島平 方面"],
};
const face='"Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo","Noto Sans CJK JP",sans-serif';
const white="#fcfcf7",grey="#d6d7d7",green="#cdff62",red="#ff5251",orange="#ff9c44";
const clockText=m=>Math.floor(m/60)%24+":"+String(m%60).padStart(2,"0");
const oimachi=no=>no==="2"||no==="3";

export function departureCell(code,back=false){
  const pair=code.length===2;
  const index=pair ? (code==="12"?0:1) : Number(code)-1;
  const order=back?Array.from(code).reverse():Array.from(code);
  // Boxed numbers face their respective platform edges. The physical back
  // reverses the left/right layout, never the glyphs themselves.
  const flip=pair?back:(index%2===1)!==back;
  const tile=pair ? [0,656+(index*2+Number(back))*220,1024,220] :
    [back?512:0,index*164,512,164];
  const [x,y,w,h]=tile;
  return {code,back,order,flip,x:x+3,y:y+3,w:w-6,h:h-6,
    scroll:pair?[16,172,986,31]:[12,126,482,23]};
}
export const STATION_CELLS=["1","2","3","4","12","43"].flatMap(q=>[departureCell(q),departureCell(q,true)]);

function rect(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(x,y,w,h);
}
function type(c,text,x,y,size,width,fill=white,align="left",weight=700,family=face){
  c.font=weight+" "+size+"px "+family;
  c.textAlign=align;c.textBaseline="middle";
  c.fillStyle=fill;
  c.fillText(text,x,y,width);
}
function heading(c,no,a,b,right,arrow,sc){
  c.save();c.translate(a,0);c.scale(sc,sc);
  const w=(b-a)/sc;
  const [line,span,name,direction]=LABELS[no];
  const slot=arrow?39:0,edge=right?w-slot:slot,x=right?edge-83:edge+39;
  if(arrow){
    c.save();
    c.translate(right?w-19:19,31);c.scale(right?-1:1,1);
    c.lineWidth=5;c.strokeStyle=white;c.lineJoin="round";
    c.beginPath();c.moveTo(-14,0);c.lineTo(14,0);c.moveTo(1,-14);c.lineTo(-14,0);c.lineTo(1,14);c.stroke();
    c.restore();
  }
  type(c,no,edge+(right?-18:18),33,56,36,white,"center",600,"Arial,sans-serif");
  rect(c,x,10,43,43,oimachi(no)?"#e78b3c":"#168ebf");
  type(c,line,x+21.5,24,18,38,white,"center",700,"Arial,sans-serif");
  type(c,span,x+21.5,42,14,38,white,"center",600,"Arial,sans-serif");
  const room=w-slot-97;
  const align=right?"right":"left",textEdge=right?x-7:x+50;
  type(c,name,textEdge,19,13,room,grey,align,500);
  type(c,direction,textEdge,42,25,room,white,align);
  c.restore();
}

function clock(c,min,x,w,scale){
  const h=scale*38;
  rect(c,x,7*scale,w,h+12*scale,"#17191d");
  type(c,"現在の時刻  Time",x+w/2,16*scale,11*scale,w-5,grey,"center",500);
  type(c,clockText(min),x+w/2,40*scale,29*scale,w-6,orange,"center",700,"Consolas,monospace");
}

function rows(c,table,now,no,x,y,w,step){
  c.save();
  c.translate(x,y);c.scale(w/482,step/30);
  const next=nextDepartures(table,no,now);
  const cars=!oimachi(no);
  const q=cars?131:80;
  type(c,"種別 Train",4,-6,10,62,grey,"left",500);
  if(cars)type(c,"両数",83,-6,10,38,grey,"left",500);
  type(c,"行先 To",q,-6,10,90,grey,"left",500);
  type(c,"発車時分 Dep. Time",268,-6,10,122,grey,"left",500);
  type(c,"備考 Info.",397,-6,10,80,grey,"left",500);
  if(table && !next.length)type(c,"本日の運転は終了しました",7,19,25,461,orange);
  next.forEach(([min,t,d,details],j)=>{
    const express=table.types[t]==="急行",top=j*30;
    const mid=top+16;
    rect(c,1,top+1,66,28,express?"#e33349":"#245bc9");
    type(c,table.types[t],34,mid,25,61,white,"center");
    if(cars && details?.cars)type(c,details.cars+"両",99,mid,24,51,green,"center");
    const dest=table.termini[d]||"";
    const label=dest.length<4?Array.from(dest).join(" "):dest;
    type(c,label,q,mid,27,260-q,express&&!cars?red:green);
    type(c,clockText(min),269,mid+1,28,94,green,"left",700,"Consolas,monospace");
    if(details?.reserved)type(c,"Q SEAT",426,mid,22,101,orange,"center");
    else if(!cars && details?.cars)type(c,details.cars+"両",426,mid,21,101,green,"center");
  });
  c.restore();
}

function drawCell(c,cell,table,now){
  const {x,y,w,h,order,flip}=cell, [sx,sy,sw,sh]=cell.scroll;
  c.save();c.translate(x,y);
  c.beginPath();c.rect(0,0,w,h);c.clip();
  const grad=c.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,"#42454b");grad.addColorStop(.34,"#36383e");grad.addColorStop(1,"#272a30");
  rect(c,0,0,w,h,grad);
  rect(c,0,0,w,2,"#61646a");
  rect(c,0,h-2,w,2,"#1b1d21");
  const pair=order.length===2,minutes=Math.floor(now.sec/60);
  const by=pair?88:64;
  rect(c,sx-4,by-3,sw+8,h-by-3,"#15181b");
  rect(c,sx-1,by,sw+2,h-by-9,"#090f13");
  if(pair){
    const right=(cell.code==="12")!==flip;
    heading(c,order[0],14,448,right,true,1.22);
    heading(c,order[1],570,1004,right,true,1.22);
    clock(c,minutes,450,118,1.2);
    const gap=18,span=(sw-gap)/2;
    rect(c,w/2-1,by,2,80,"#48494b");
    for(let i=0;i<2;i++)rows(c,table,now,order[i],sx+i*(span+gap),by+2,span,39);
  }else{
    heading(c,order[0],flip?109:10,flip?496:397,flip,false,.91);
    clock(c,minutes,flip?11:404,91,.91);
    rows(c,table,now,order[0],sx,by+1,sw,29.5);
  }
  rect(c,sx,sy-3,sw,1,"#393c3c");
  rect(c,sx,sy,sw,sh,"#090f13");
  // Fine LED lattice at arm's length. Mip filtering integrates the spacing
  // into a continuous stroke when seen from across the concourse.
  for(let yy=by+2;yy<sy-3;yy+=3)rect(c,sx,yy,sw,.56,"#03070655");
  for(let xx=sx+2;xx<sx+sw;xx+=3)rect(c,xx,by,.54,sy-by-3,"#03070644");
  c.restore();
}

export const STATION_NAMES={
  mg1:{x:3,y:1539,w:506,h:185},mg4:{x:515,y:1539,w:506,h:185},sub:{x:3,y:1729,w:506,h:60}
};
// Keep the lettering and names in the authored station sign. Rasterise
// in its own coordinates so thin strokes are filtered at oblique angles.
function nameboard(c,cell,{texts,panels,width,height,face}){
  const {x,y,w,h}=cell;
  c.save();
  c.translate(x,y);
  rect(c,0,0,w,h,face);
  for(const [a,b,W,H,fill] of panels)rect(c,a*w/width,(height-b-H)*h/height,W*w/width,H*h/height,fill);
  for(const t of texts){
    const dir=t.a==="r"?"right":t.a==="c"?"center":"left";
    const size=t.h*h/height;
    type(c,t.t,t.x*w/width,(height-t.y-t.h*.48)*h/height,
      size*(/^[a-zA-Z0-9]+$/.test(t.t)?1.22:1.04),w*.79,t.c,dir,t.b||600);
  }
  c.restore();
}
export function departurePage(c,table,now,boards){
  c.setTransform(1,0,0,1,0,0);
  rect(c,0,0,PAGE_W,PAGE_H,"#323437");
  for(const cell of STATION_CELLS)drawCell(c,cell,table,now);
  for(const [key,cell] of Object.entries(STATION_NAMES)){
    const art=boards.find(b=>b.f.stationPanel===key)?.f.art;
    if(art)nameboard(c,cell,art);
  }
}

// One repeatable strip, sampled with a continuously advancing texture offset.
export function departureBelt(c){
  rect(c,0,0,BELT_W,BELT_H,"#090f13");
  let x=0;
  for(const [str,color] of [
    ["本日も東急線をご利用いただきまして、ありがとうございます。　　",green],
    ["ホームでは",orange],["黄色い点字ブロック",green],["の内側をお歩きください。　　",green],
    ["駆け込み乗車",red],["は危険ですので、おやめください。　　",green],
  ]){
    const width=Array.from(str).length*24;
    type(c,str,x,16,25,width,color);
    x+=width;
  }
}
