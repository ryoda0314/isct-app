// 2023年の航空写真で路面の外形、大学案内写真で段差・導線と標示を照合。
// 北1号館の南東隅、北3号館前、池沿いの通りと北実験棟の車寄せを結ぶ。
// 座標はキャンパス中心から東・北に測ったメートル。撮影車両は固定しない。
import {toXY,toLngLat} from "./campusCoordinates.js";
import {ringDirection,wallFrame} from "./campus3dEnvelope.js";

function roadKit(add) {
  const addShape=(id,name,kind,p,more={})=>add({
    id:"oky-north-yard-"+id,name,type:"surface",kind,coords:p.map(toLngLat),...more
  });
  const line=(id,name,kind,p,width=.092)=>addShape(id,name,kind,p,{type:"marking",width});
  const edge=f=>{
    const ring=f.coords.map(toXY),i=f.northDoor?.edge??0;
    return wallFrame(null,ring[i],ring[(i+1)%ring.length],ringDirection(ring),0).at;
  };
  const row=(key,at,s,d,spaces,pitch,depth,skew=0)=>{
    const stop=pitch*spaces;
    const p=(x,y)=>at(s+x+y*skew,d+y);
    addShape(key+"-tar","区画の舗装","road",[p(0,0),p(stop,0),p(stop,depth),p(0,depth)]);
    const mark=(id,...q)=>line(key+"-"+id,"駐車区画線","thin",q);
    mark("end",p(0,0),p(stop,0));
    for(let j=0;j<=spaces;j++)mark(j,p(j*pitch,0),p(j*pitch,depth));
  };
  const hatch=(id,p,a,b,y,t,k="orange")=>{
    const name="出入口の斜線";
    line(id+"-frame",name,k,[p(a,y),p(a,t),p(b,t),p(b,y),p(a,y)],.111);
    for(let j=0;j<b-a-(t-y)+.022;j+=.677)line(id+"-"+j.toFixed(1),name,k,[p(a+j,y),p(a+j+t-y,t)],.103);
  };
  return {addShape,line,edge,row,hatch};
}

function lane({addShape:s,line:l,edge,row,hatch},first) {
  const p=edge(first);
  s("porch","北1号館南口とスロープ前","road",[
    p(-3.56,.06),p(17.436,.06),p(17.436,3.311),p(27.753,3.992),p(30.58,8.12),
    p(28.99,12.267),p(25.22,12.267),p(25.08,7.615),p(3.715,8.513),p(3.699,12.064),p(-3.474,13.015)
  ]);
  s("hedge","北1号館の斜路沿い","shrubs",[p(8.714,.11),p(15.329,.11),p(15.264,1.059),p(8.736,1.052)]);
  s("east-bed","北1号館の植え込み","shrubs",[p(-.19,.21),p(2.978,.21),p(2.978,1.667),p(-.19,1.847)]);
  s("lobby","北1号館の玄関タイル","tile",[p(2.978,.095),p(8.062,.095),p(8.062,3.66),p(2.978,3.66)]);
  hatch("porch-hatch",p,5.876,13.197,3.516,5.279);
  row("n1-bays",p,.358,7.518,3,2.526,4.435,-.009);
  l("apron","北1号館前の白線","thin",[p(-3.162,2.076),p(2.739,2.076),p(2.739,3.961)]);
  l("border","スロープの前の排水溝","groove",[p(2.936,3.433),p(16.182,3.433),p(21.61,3.568)],.146);
  s("link","北1・2号館の間の通路","redbrick",[[-252.685,189.78],[-248.778,189.689],[-248.623,210.616],[-252.512,210.759]]);
  s("drive","北2号館のピロティ","road",[[-263.928,190.643],[-258.096,190.61],[-258.094,210.73],[-263.919,210.802]]);
  for(const x of [-263.025,-258.901]){
    l("tunnel-"+x,"北2号館の通路縁","groove",[[x,192.023],[x,209.557]],.079);
  }
  s("eei-paving","北3号館のピロティと駐輪場前","walk",[
    [-228.674,179.616],[-228.687,165.476],[-222.843,165.224],[-196.841,173.738],
    [-191.469,176.827],[-193.617,181.418],[-201.941,178.058],[-218.926,172.403],[-218.921,179.524]
  ]);
  for(let j=0;j<3;j++){
    const x=-220.366-3.294*j;
    l("eei-slab-"+j,"ピロティの目地","groove",[[x,178.826],[x,171.802]],.041);
  }
  for(let j=0;j<3;j++){
    const y=172.572+2.569*j;
    l("eei-strip-"+j,"ピロティの目地","groove",[[-228.641,y],[-219.116,y]],.036);
  }
  for(const [i,x0,y0,x1,y1] of [[0,-289,181.473,-265.376,181.143],[1,-264.977,181.126,-253.543,180.833],
     [2,-250.149,180.716,-228.575,180.411],[3,-210.627,180.012,-199.298,179.953]]){
    s("ginkgo-"+i,"北3号館前のイチョウ並木","shrubs",[[x0,y0],[x1,y1],[x1,y1+2.096],[x0,y0+2.096]]);
  }
  s("eei-ramp","イチョウ並木側の歩道","walk",[
    [-231.015,180.489],[-228.866,180.175],[-228.551,184.405],[-225.182,184.38],
    [-225.209,180.102],[-201.686,179.644],[-198.732,177.233],[-194.975,180.716],
    [-197.234,182.127],[-219.568,182.789],[-224.48,184.718],[-230.686,184.911]
  ]);
  l("eei-rail","駐輪場の縁の白線","thin",[[-226.724,165.687],[-220.818,165.798],[-202.917,171.637],[-194.728,175.121]]);
  l("eei-path","路肩の黄線","yellow",[[-288.684,185.746],[-262.653,185.706],[-232.554,185.363],[-211.939,184.757],[-200.356,184.318]],.071);
  l("lane-side","北地区通りの側溝","groove",[[-287.516,191.22],[-266.427,191.026],[-260.759,190.521],[-252,190.389],[-226.176,190.18],[-213.031,189.664],[-189.743,189.376]],.089);
}

function labs({addShape:s,line:l,row},sites) {
  s("lab-central","北実験棟の中央通路","road",[
    [-263.464,211.896],[-257.264,211.117],[-255.885,253.269],[-256.471,277.367],[-256.214,298.091],
    [-257.106,305.784],[-255.981,323.632],[-261.142,325.736],[-262.125,282.583],[-263.451,248.215]
  ]);
  l("lab-side","中央通路西縁の排水溝","groove",[[-264.631,219.649],[-263.732,250.187],[-263.062,274.454],[-263.277,286.724],[-262.707,312.776]],.212);
  s("labs-west","北実験棟2・3の間","road",[[-308.29,275.749],[-281.104,275.022],[-258.047,273.985],
    [-258.014,279.03],[-280.121,279.517],[-284.733,282.098],[-307.825,282.948]]);
  s("lab-bay","実験棟4南側の荷解き場","road",[[-258.125,261.311],[-240.548,261.608],[-239.81,267.763],[-258.602,267.245]]);
  s("lab-strip","池側の通り","road",[[-211.39,306.22],[-209.61,292.046],[-207.82,273.192],[-205.489,256.639],
    [-202.113,239.418],[-200.587,231.139],[-197.471,231.604],[-199.998,249.723],[-204.693,282.293],[-206.945,303.561]]);
  l("pond-side","ひょうたん池側の細い側溝","groove",[[-197.638,232.61],[-200.681,253.371],[-203.611,273.815],[-206.513,292.61],[-207.628,302.775]],.144);
  l("pool-white","池沿いの路肩標示","thin",[[-197.843,231.286],[-198.689,235.759],[-200.673,249.868],[-201.868,259.147],[-204.446,275.304],[-207.048,292.481],[-208.133,302.028],[-209.324,304.127],[-211.398,306.42]],.114);
  l("lane-end","北実験棟の通りの目地","groove",[[-256.384,226.39],[-246.853,229.11],[-208.753,228.11],[-198.624,229.247]],.148);
  s("lab7-yard","北実験棟7前の通路","road",[[-281.813,325.653],[-281.902,313.266],[-275.655,313.231],[-275.476,320.062],[-264.431,319.975],[-264.386,328.518],[-281.821,328.978]]);
  row("lab7-bays",(x,y)=>[-279.676+x,320.552+y],0,0,3,2.465,4.551,.046);
  for(const id of ["ne1","ne2","ne2b","ne3a","ne4","ne5","ne6","ne7","ne8","circle5","circle6"]){
    const f=sites[id];
    if(!f?.northDoor)continue;
    const {edge:i,x,depth}=f.northDoor,r=f.coords.map(toXY);
    const {at}=wallFrame(null,r[i],r[(i+1)%r.length],ringDirection(r),0);
    const d=(depth||.691)+(id==="ne4"?2.412:1.356);
    s(id+"-porch",f.name+"の玄関前","walk",[at(x-1.44,0),at(x+1.433,0),at(x+1.433,d),at(x-1.44,d)]);
    l(id+"-lip",f.name+"の敷居前の溝","groove",[at(x-1.44,d),at(x+1.433,d)],.079);
  }
}

function upper({addShape:s,line:l,edge,row,hatch},building) {
  if(building["80th"]){
    const f=building["80th"],p=edge(f);
    s("hall","80年記念館の前庭","road",[p(-1,.016),p(24.876,.016),p(26.495,3.927),p(17.778,3.899),p(3.348,3.365),p(-1.324,3.295)],{paving:"campusAsphalt"});
    s("hall-plant","記念館前庭の植え込み","shrubs",[p(1.883,.316),p(7.286,.317),p(7.121,2.854),p(4.887,2.882),p(1.642,1.761)]);
    s("hall-pad","記念館の敷石","walk",[p(10.205,.18),p(12.839,.18),p(12.839,3.474),p(10.205,3.474)]);
    l("hall-way","記念館の排水溝","groove",[p(1.351,3.272),p(10.12,3.516),p(18.419,3.698),p(23.951,3.737)],.057);
    row("staff",p,1.126,-20.955,8,2.593,5.104,.143);
    s("hall-back","記念館裏の構内通路","road",[[-24.057,260.295],[-8.357,267.652],[-3.59,270.722],[-4.848,274.069],[-10.265,271.526],[-27.146,265.529]]);
  }
  if(!building.hoken)return;
  const p=edge(building.hoken);
  s("clinic","保健管理センターの車寄せ","road",[
    p(1,.11),p(31.39,.133),p(32.15,11.728),p(5.29,11.451),p(3.108,8.895)
  ]);
  s("clinic-ramp","玄関スロープ下の舗装","walk",[p(7.98,.015),p(12.869,.022),p(12.905,8.122),p(7.91,8.143)]);
  s("clinic-bed","スロープ東の植栽","shrubs",[p(12.925,3.578),p(13.968,3.765),p(13.854,8.041),p(12.859,7.716)]);
  row("clinic-normal",p,20.331,3.02,3,2.586,5.326,.045);
  // White flanking aisles and the symbol in the original forecourt photo.
  for(const x of [14.103,18.89])hatch("clinic-hatch-"+x,(u,v)=>p(v,u),3.035,8.309,x,x+1.348,"thin");
  l("clinic-head","車いす使用者用区画","thin",[p(14.122,3.034),p(20.32,3.034)]);
  const sign=(i,pts)=>l("clinic-floor-"+i,"車いすの路面標示","thin",pts,.094);
  const arc=(x,d,r,n,a=0,span=Math.PI*2)=>Array.from({length:n+1},(_,j)=>p(x+r*Math.cos(a+span*j/n),d+r*Math.sin(a+span*j/n)));
  sign(1,arc(17.013,6.038,.492,15,.078,4.316));
  sign(2,arc(16.987,5.274,.11,9));
  sign(3,[p(16.998,5.411),p(17.108,5.992),p(17.578,5.991),p(17.82,6.418),p(17.983,6.33)]);
  sign(4,[p(17.095,5.769),p(17.476,5.772)]);
  l("clinic-drain","保健管理センター前の排水溝","groove",[p(7.943,8.215),p(12.963,8.234)],.171);
}

// The aerial view puts the striped spaces at the east end of the N1 row.
// Only suppress the unedited draft parking group when relocating it.
const oldBays=[3894581073,4184475415,1746360331,837785654,1371848878,2539373656,3530132164];
export function northGround(features,hash) {
  const sites={},ids=new Set();
  for(const q of features){
    if(q.northSite)sites[q.northSite]=q;
    ids.add(q.id);
  }
  if(ids.has("oky-north-yard-porch")||!sites.n1)return features;
  const add=[],kit=roadKit(q=>{if(!ids.has(q.id)){add.push(q);ids.add(q.id)}});
  lane(kit,sites.n1);
  labs(kit,sites);
  upper(kit,sites);
  const painted=features.filter(q=>q.id?.startsWith("oky-land-n-cars3"));
  const replace=painted.length===oldBays.length&&painted.every(q=>oldBays.includes(hash(q.coords)));
  return [...(replace?features.filter(q=>!painted.includes(q)):features),...add];
}
