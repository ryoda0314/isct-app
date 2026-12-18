// Only typesetting and vector shapes. This canvas is made on demand on
// the client. The source frames and the survey are never part of the map.
export const SOUTH_INK="south4Letters";
const destinations=[
  ["South Bldg. 1·3·4·7·8","大岡山南 1·3·4·7·8 号館"],
  ["South Lab. Bldg. 3-5","大岡山南実験棟 3~5"],
  ["South Bldg. 2·5·6·9","大岡山南 2·5·6·9 号館"],
  ["South Lecture Bldg.","大岡山南講義棟"],
  ["Ishikawadai Area","石川台地区","#74a7c0","160M"],
  ["Midorigaoka Area","緑が丘地区","#99b471","310M"],
  ["Ookayama North Area","大岡山北地区","#af4954","550M"],
  ["Ookayama East Area","大岡山東地区","#a5497f","70M"],
  ["Ookayama West Area","大岡山西地区","#d9a93a","200M"]
];
export const plates={
  ...Object.fromEntries(destinations.map((_,i)=>["arm"+i,[0,i*68,420,68]])),
  area:[0,612,316,94],seven:[424,0,300,290],services:[424,296,310,220],
  return0:[0,710,420,68],return1:[0,778,420,68],
  noBikes:[738,0,219,386],warning:[741,394,185,121],
  order:[424,525,128,486],berries:[558,525,128,486],now:[692,525,128,486],
  parking:[832,527,187,280],building:[831,812,188,203],district:[319,613,99,91],
  fast:[0,857,207,135],mobile:[213,857,207,135],
};

export function southPrint(finishes,G,key,x0,x1,d,z0,z1,highlight=[0,0,0,0],range){
  if(!finishes)return;
  const [x,y,w,h]=plates[key];
  const [zA,zB,v0,v1]=range||[z0,z1,0,1];
  const quad=[[x0,d,z0],[x1,d,zA],[x1,d,zB],[x0,d,z1]].map(G.pt);
  if(!finishes.has(SOUTH_INK))finishes.set(SOUTH_INK,[]);
  finishes.get(SOUTH_INK).push({face:quad,normal:G.world([0,-1,0]),highlight,
    uvRect:[x+3+(w-6)*v0,y+3,x+3+(w-6)*v1,y+h-3].map(k=>k/1024)});
}

function text(g,words,x,y,em,w,ink,align="left",weight=600){
  g.textBaseline="middle";g.textAlign=align;g.fillStyle=ink;
  g.font=weight+" "+em+'px Arial, "Yu Gothic", "Hiragino Kaku Gothic ProN", sans-serif';
  g.fillText(words,x,y,w);
}
function rect(g,x,y,w,h,ink){
  g.fillStyle=ink;g.fillRect(x,y,w,h);
}
const white="#fff7e9",blue="#334a8a";
function direction(g,[en,ja,hue,distance],i){
  const outer=i>4,left=outer?10:78,right=outer?342:408;
  const bg=hue?"#e2dcd1":"#555356",fg=hue?"#473e3b":"#f8f6ef";
  rect(g,0,0,420,68,bg);
  const a=outer?352:0;
  if(hue)rect(g,a,0,68,68,hue);
  const x=outer?right:left,align=outer?"right":"left";
  text(g,en,x,18,26,right-left,fg,align,500);
  text(g,ja,x,48,24,right-left,fg,align,600);
  const u=outer?1:-1;
  g.save();g.translate(a+34,hue?25:34);g.scale(u,1);
  g.strokeStyle=white;g.lineWidth=7;
  g.beginPath();g.moveTo(-20,0);g.lineTo(17,0);g.stroke();
  g.beginPath();g.moveTo(3,-15);g.lineTo(18,0);g.lineTo(3,15);g.stroke();
  g.restore();
  if(hue)text(g,distance,a+34,52,14,57,white,"center");
}

function cabinet(g){
  const warm="#fff7e1";
  rect(g,0,0,300,290,warm);
  g.fillStyle="#e8851a";g.beginPath();g.moveTo(40,11);g.lineTo(239,11);
  g.quadraticCurveTo(183,33,158,72);g.lineTo(40,72);g.fill();
  g.fillStyle="#e63433";g.beginPath();g.moveTo(263,11);
  g.bezierCurveTo(173,30,129,80,111,136);g.lineTo(198,136);
  g.quadraticCurveTo(214,92,263,80);g.fill();
  rect(g,104,201,91,78,"#e63433");
  text(g,"ELEVEn",150,168,64,276,"#29955c","center",950);
  rect(g,0,296,310,220,warm);
  rect(g,5,299,300,103,"#36a66b");
  rect(g,5,409,300,103,"#dc3937");
  text(g,"酒",155,349,96,195,warm,"center",900);
  text(g,"銀行ATM",155,463,72,285,warm,"center",900);
}

function bicycle(g,x,y,scale,ink){
  g.save();g.translate(x,y);g.scale(scale,scale);
  g.lineWidth=6;g.strokeStyle=ink;
  for(const u of [-39,39]){
    g.beginPath();g.arc(u,12,23,0,Math.PI*2);g.stroke();
  }
  for(const chain of [[[-39,12],[-22,-16],[26,-16],[0,12],[-39,12]],
    [[39,12],[22,-33],[31,-33]],[[-3,12],[-24,-28]],[[-32,-28],[-16,-28]]]){
    g.beginPath();for(const q of chain)g.lineTo(...q);g.stroke();
  }
  g.restore();
}
function signboards(g){
  const warning="#344057",red="#b63637",pale="#e0ded1";
  rect(g,0,0,219,386,pale);rect(g,8,8,203,220,warning);
  bicycle(g,110,114,1.23,"#e3ded4");
  g.strokeStyle=white;g.lineWidth=24;
  for(const col of [white,red]){
    g.beginPath();g.arc(110,116,84,0,Math.PI*2);g.strokeStyle=col;g.stroke();
    g.beginPath();g.moveTo(52,57);g.lineTo(168,175);g.stroke();g.lineWidth=16;
  }
  for(const [j,s] of ["ピロティ内","駐 輪 禁 止","NO BICYCLES PARKING","工 学 系"].entries()){
    const y=[232,273,314,336][j];
    text(g,s,109,y+(j===2?11:21),j===2?15:32,177,warning,"center",800);
    rect(g,11,y,196,2,warning);
  }
  rect(g,3,395,182,118,"#ebe4d7");
  g.beginPath();g.moveTo(95,401);g.lineTo(49,479);g.lineTo(141,479);g.closePath();
  g.fillStyle="#e7ba31";g.fill();g.strokeStyle="#4a3c2b";g.lineWidth=3;g.stroke();
  text(g,"!",95,450,46,30,"#2c2921","center",900);
  text(g,"注意",95,496,23,146,"#332a23","center",700);
}

function shopFlags(g,key){
  const [x,y,w,h]=plates[key];
  g.save();g.translate(x,y);
  rect(g,0,0,w,h,"#f5efdf");
  if(key==="berries"){
    rect(g,0,0,w,h,"#f6edef");
    text(g,"7",64,22,21,38,"#432336","center",900);
    text(g,"くだものギュッと、",64,46,15,113,"#392433","center",700);
    text(g,"できたてスムージー",64,65,15,116,"#392433","center",700);
    // Three drawings in alternating panels. Keep the folds of the
    // hanging cloth separate from the artwork.
    for(let i=0;i<3;i++){
      const a=i===1?31:95,b=82+i*122,berry=i===2?"#bd3742":"#513153";
      const left=i===1?61:0;
      g.save();g.beginPath();g.rect(0,b,w,122);g.clip();
      rect(g,left,b,67,122,berry);
      for(let j=0;j<17;j++){
        const x=left+(j*37)%68,y=b+j*7.8,r=10+j%7;
        const red=i===2||j%7===0;
        const light=g.createRadialGradient(x-4,y-5,1,x,y,r);
        light.addColorStop(0,red?"#eda2a8":"#887992");
        light.addColorStop(.52,red?"#bc4149":"#483453");
        light.addColorStop(1,red?"#832335":"#24142f");
        g.beginPath();g.fillStyle=light;g.ellipse(x,y,r,r*(red?1.25:1),.44,0,6.284);g.fill();
        if(red)for(let k=0;k<7;k++)rect(g,x+r*.74*Math.cos(k),y+r*.85*Math.sin(k),1.2,1.8,"#ffd5b7");
      }
      const hue=i===2?"#c98488":i===1?"#994866":"#743451";
      const side=g.createLinearGradient(a-35,0,a+35,0);
      side.addColorStop(0,"#672944");side.addColorStop(.29,hue);
      side.addColorStop(.86,i===2?"#e29fa5":"#c07990");side.addColorStop(1,hue);
      g.fillStyle=side;g.beginPath();g.moveTo(a-38,b+37);g.lineTo(a+38,b+37);
      g.lineTo(a+32,b+123);g.lineTo(a-30,b+123);g.fill();
      g.fillStyle=i===2?"#f6c6cd":"#ae637f";
      g.beginPath();g.ellipse(a,b+38,38,11,0,0,6.284);g.fill();
      if(i===2)rect(g,a+6,b-5,8,43,"#fff1e4");
      text(g,"SEVEN CAFÉ",a,b+72,10,55,white,"center");
      text(g,"SMOOTHIE",a,b+86,11,55,white,"center");
      g.restore();
    }
    text(g,"7-ELEVEN",64,461,22,118,"#974136","center",900);
  }else{
    const orange=key==="order";
    rect(g,0,47,w,407,orange?"#d87624":"#347454");
    text(g,"7NOW",64,25,31,120,orange?"#c5621d":"#297356","center",900);
    const msg=orange?["モバイル","オーダー"]:["デリバリー","最短20分"];
    msg.forEach((row,i)=>[...row].forEach((q,j)=>
      text(g,q,i===0?90:39,83+j*44,43,50,"#f8db55","center",900)));
    rect(g,30,305,68,127,"#443b35");rect(g,34,311,60,111,"#ede3d8");
    text(g,"7",64,356,47,41,"#d74732","center",900);
    for(let i=0;i<3;i++)rect(g,44,382+11*i,40,5,["#ea7f27","#529675","#cd3b32"][i]);
    text(g,"7-ELEVEN",64,471,22,121,orange?"#d4782e":"#268067","center",800);
  }
  g.restore();
}
function street(g){
  rect(g,832,527,187,280,"#efeadb");rect(g,841,534,169,257,"#789bbd");
  rect(g,841,689,169,60,"#ebda96");
  bicycle(g,925,615,1.08,"#eeeae1");
  text(g,"駐 輪 場",925,720,42,162,"#42648a","center",800);
  text(g,"BICYCLES",925,763,19,158,white,"center");
  text(g,"PARKING",925,783,19,158,white,"center");
  rect(g,831,812,188,203,"#b8b5ab");rect(g,831,812,188,40,"#343033");
  rect(g,831,812,37,40,"#40488b");
  text(g,"South Bldg. 4",873,824,16,138,white);
  text(g,"大岡山南４号館",873,843,14,138,white);
  for(const v of [868,901])rect(g,840,v,167,1,"#676261");
  text(g,"2F",842,881,13,20,"#393637");text(g,"Lecture Room",871,878,10,99,"#393637");
  text(g,"講　義　室",871,892,12,85,"#424042");
  // IMG_0728 27.72 s: blue head, indigo wayfinding list.
  rect(g,319,613,99,91,"#313033");
  for(const [i,label] of ["South Bldg. 1","South Bldg. 2","South Bldg. 3","South Bldg. 4","South Bldg. 5","South Bldg. 6"].entries()){
    const top=621+14*i;
    rect(g,325,top-1,4,4,"#6d76b5");
    text(g,label,333,top,8,77,white);
    text(g,"大岡山南"+(i+1)+"号館",333,top+6,5,76,"#dddde5");
  }
  for(const [i,q] of ["fast","mobile"].entries()){
    const [x,y,w,h]=plates[q],col=i?"#d98234":"#39805d";
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
    rect(g,x,y,w,h,col);
    for(let j=0;j<8;j++)rect(g,x+(j*47)%w,y+j*17,62,10,"#ffffff12");
    text(g,"7NOW",x+9,y+22,21,44,white);
    g.lineWidth=2;g.strokeStyle="#ffe761";g.beginPath();g.ellipse(x+27,y+68,17,26,0,0,6.284);g.stroke();
    text(g,i?"店":"届",x+26,y+69,32,29,"#ffe661","center");
    rect(g,x+49,y+16,38,108,"#473738");rect(g,x+51,y+19,34,102,white);
    text(g,"7",x+68,y+43,37,30,"#d74332","center");
    for(let k=0;k<3;k++)rect(g,x+56,y+67+k*12,24,6,["#ea7338",col,"#f8b03d"][k]);
    rect(g,x+92,y+13,102,21,"#f3ece4");
    text(g,i?"欲しいものをほしいだけ":"ご指定場所にお届け",x+143,y+23,14,97,"#483029","center",700);
    text(g,i?"モバイルオーダー":"最短20分",x+146,y+60,42,111,"#f9dd55","center",900);
    if(i)rect(g,x+94,y+82,99,32,"#f9dd55");
    text(g,i?"揚げ物・フランク":"デリバリー",x+145,y+98,i?23:33,98,i?"#432a20":white,"center",800);
    g.restore();
  }
}

export async function storeInkPixels(lite){
  const size=lite?512:1024;
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=size;
  const g=canvas.getContext("2d",{willReadFrequently:true});
  g.scale(size/1024,size/1024);
  rect(g,0,0,1024,1024,white);
  destinations.forEach((a,i)=>{
    g.save();g.translate(0,i*68);direction(g,a,i);g.restore();
    if(i<2){
      g.save();g.translate(0,710+i*68);direction(g,a,5);g.restore();
    }
  });
  rect(g,0,612,316,94,blue);
  text(g,"Ookayama South Area",158,637,29,296,white,"center");
  text(g,"大岡山南地区",158,679,30,288,white,"center");
  g.save();g.translate(424,0);cabinet(g);g.restore();
  g.save();g.translate(738,0);signboards(g);g.restore();
  for(const key of ["now","order","berries"])shopFlags(g,key);
  street(g);
  return {size,data:g.getImageData(0,0,size,size).data};
}
