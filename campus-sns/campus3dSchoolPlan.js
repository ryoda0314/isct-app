// 新緑が丘 1・2号館。2026年10月の外観記録と石本建築事務所の
// 配置図・平面図を参照。アリーナ前の擁壁と北側の隣地境界で位置を合わせた。
// 公開図の寸法に準拠した近似。1階と芝生に面した2階の階高差は3.8 m。
import {toLngLat} from "./campusCoordinates.js";
import {wallFrame} from "./campus3dEnvelope.js";

const map=(u,v)=>[-489.87+.1745*u,488.78-.1745*v];
const outline=points=>points.map(([u,v])=>toLngLat(map(u,v)));
const ref=toLngLat([-374,438]);
export const courtLevel=2.637;
const A=[[238,248],[519,248],[519,353],[544,398],[418,475],[393,522],[209,410],[238,363]];
const B=[[585,184],[717,184],[717,258],[734,355],[591,381],[581,325],[581,224]];
const hall=[[590,381],[740,354],[777,558],[626,585]];
const shop=[[154,118],[720,118],[720,184],[176,184]];
const original={"oky-b-m1":[3501397539,21.72],"oky-b-m2":[4184509961,8.32],"oky-b-m2-low":[1612377741,5.32]};
const obsolete={"m-front":3024704270,"m-rear":4126122429,"m2":2791181385,"m1-front":2996421403,
  "m1-seat1":2391305855,"m1-seat2":301413295,"m-lawn":1743880327,"m-square":1983919173};

export function schoolPlan(features,hash) {
  const group=features.filter(q=>original[q.id]);
  if(group.length!==3||group.some(f=>f.schoolSite||f.type!=="building"||f.height!==original[f.id][1]||
    hash(f.coords)!==original[f.id][0]||f.windows?.length||f.panels?.length||f.base||f.carves?.length))return features;
  const ids=new Set(features.map(q=>q.id));
  const out=[];
  const shell=(f,name,part,points,height,base=0)=>({...f,name,schoolSite:part,groundRef:ref,
    coords:outline(points),height,base,type:"building",material:"concrete"});
  for(const q of features){
    if(q.id==="oky-b-m1")out.push(shell(q,"附属高校 A棟（緑が丘）","a",A,18.237));
    else if(q.id==="oky-b-m2")out.push(shell(q,"附属高校 B1棟・アリーナ（緑が丘）","b",B,14.259));
    else if(q.id==="oky-b-m2-low")out.push(shell(q,"附属高校 アリーナ（緑が丘）","arena",hall,13.463));
    else if(q.id==="oky-land-gate-w-stair"&&q.name==="西門から緑が丘1号館へ"&&hash(q.coords)===2872930585)
      out.push({...q,name:"西門から附属高校の前庭へ"});
    else if(!q.id?.startsWith("oky-land-")||obsolete[q.id.slice(9)]!==hash(q.coords))out.push(q);
  }
  const add=f=>{if(!ids.has(f.id)){out.push(f);ids.add(f.id)}};
  const block=(key,name,poly,h,base)=>add(shell({id:"oky-b-school-"+key},name,key,poly,h,base));
  block("workshop","附属高校 B2棟",shop,7.363);
  block("link","附属高校 連絡廊下",[[518,333],[584,337],[587,358],[518,351]],6.281);
  block("over","附属高校 北側の渡り廊下",[[222,180],[260,180],[260,252],[222,252]],6.443,2.281);
  const railDeck=hall.map(p=>map(...p));
  const angle=wallFrame(null,railDeck[2],railDeck[3],-1,0);
  const run=(key,desc,q,r,w,lo,n=0)=>add({
    type:"bridge",id:"oky-school-"+key,name:"附属高校 アリーナ南面の"+desc,groundRef:ref,
    coords:[q,r].map(p=>toLngLat(angle.at(...p))),width:w,z:[courtLevel,lo],steps:n,
    surface:"walk",thickness:n?.18:.232,piers:false,railing:!!n,handrail:"pickets"
  });
  run("deck","踊り場",[-.032,1.032],[27.705,1.032],2.088,courtLevel);
  run("steps","前庭への階段",[21.816,2.076],[21.816,5.531],3.473,.55,13);
  const surface=(id,name,kind,points,props)=>add({id:"oky-school-"+id,type:"surface",name,kind,coords:outline(points),...props});
  surface("yard","新校舎の前庭","road",[[180,101],[753,100],[831,631],[703,626],[587,552],[502,523],[223,584],[185,365]]);
  surface("slope","芝生広場西側の植栽帯","green",[[177,240],[200,268],[204,397],[219,454],[230,617],[209,624],[192,514]]);
  surface("green","新校舎の芝生広場","lawn",[
    [226,431],[383,529],[402,533],[430,486],[547,416],[570,438],
    [600,570],[601,616],[260,643],[224,547]
  ],{groundBlend:.9});
  surface("front","芝生広場とA棟の間","walk",[
    [199,416],[206,401],[393,511],[417,465],[548,386],[571,411],
    [429,493],[401,541],[387,536]
  ]);
  surface("arena-walk","アリーナ西側の歩道","walk",[[559,391],[591,374],[631,587],[598,596]]);
  surface("south","南の車寄せ","tile",[[620,578],[777,554],[790,621],[605,639],[566,646],[556,664],[466,673],[464,653],[585,619]]);
  surface("west","緑が丘ハウス側の坂","road",[[155,97],[180,94],[213,280],[219,391],[197,425],[224,587],[251,660],[225,671],[195,600],[166,375],[165,211]]);
  surface("north","新校舎の北側通路","road",[[147,88],[752,85],[752,111],[161,119]]);
  surface("m3-walk","3・6号館の間のアプローチ","walk",[[456,639],[690,611],[682,647],[525,668],[469,678]]);
  surface("join","緑が丘3号館と呑川側の間","road",[[635,643],[810,618],[814,640],[638,661]]);
  for(const [i,p] of [
    [0,[[621,583],[641,605],[662,630],[748,617],[782,607]]],
    [1,[[602,590],[560,410],[551,403]]],
    [2,[[222,419],[395,526],[419,479],[548,401]]],
    [3,[[758,178],[758,268],[798,513],[813,621]]]
  ])surface("seam-"+i,"新校舎前の排水溝","groove",p,{type:"marking",width:.109});
  for(let k=0;k<6;k++)surface("apron-"+k,"車寄せの目地","groove",[[651+k*17,577-k*3],[661+k*17,626-k*3]],{type:"marking",width:.074});
  return out;
}
