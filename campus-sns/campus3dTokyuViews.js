import { STORE_BEARING, storeXY, storeUV } from "./campus3dTokyuFrame.js";
import { pointInRing } from "./campus3dFeatures.js";

const walk=(u,v,yaw,pitch,fov)=>[...storeXY(u,v),(STORE_BEARING+yaw+360)%360,pitch,fov];
export const tokyuTour={
  id:"tokyu",to:"tokyu_store",
  names:["東急ストア 大岡山店","Tokyu Store Ookayama","东急超市大冈山店","도큐 스토어 오오카야마점"],
  air:[...storeXY(1.44,6.54),21.55,272.5,70],
  portrait:[...storeXY(1.44,6.54),20.49,266,70],
  facade:true,
  // The straight line from here enters both automatic doors on the left.
  walk:walk(-8.04,1.154,6.17,96,65)
};

const section=(id,names,u,v,yaw,pitch,fov)=>({
  id,parent:"tokyu",floor:"ts-sales-1f",names,walk:walk(u,v,yaw,pitch,fov)
});

export const tokyuStops=[
  section("tokyuFruit",["東急ストア・青果","Tokyu Store · Produce","东急超市・果蔬","도큐 스토어 · 청과"],
    8.035,2.527,12,81.5,69),
  section("tokyuAisle",["東急ストア・調味料","Tokyu Store · Seasonings","东急超市・调味料","도큐 스토어 · 조미료"],
    38.731,11.13,-89.4,82,65),
  section("tokyuFish",["東急ストア・鮮魚と惣菜","Tokyu Store · Fish & deli","东急超市・鲜鱼与熟食","도큐 스토어 · 생선과 반찬"],
    53.274,2.271,23,84,66),
  section("tokyuCheckout",["東急ストア・レジ","Tokyu Store · Checkout","东急超市・收银台","도큐 스토어 · 계산대"],
    19.453,13.80,185.5,80.3,64)
];

// A single floor spans the two buildings. Its address in the mesh worker
// is always the entrance host, even 60 m away at the fish counter.
// The rail tunnel overlaps this footprint in plan. Never select the
// shop for someone walking below it, flying or riding a train.
export function storeInterior(rings,point,walker,preview){
  const host="ts-store-e", sales=rings.get(host);
  if(!sales)return null;
  const floor="ts-sales-1f";
  if(!walker){
    if(!preview?.air || !(preview.id==="tokyu"||preview.floor===floor) ||
      Math.hypot(point[0]-preview.air[0],point[1]-preview.air[1])>3)return null;
  }else{
    if(walker.host && walker.host!==host && walker.host!=="ts-store")return null;
    if(Number.isFinite(walker.z) ? walker.z<33.02 || walker.z>34.88 : walker.interiorStop!==floor)return null;
  }
  const p=walker?point:preview.walk;
  const [u,v]=storeUV(p);
  if(u< -12.5 || u>67 || v<-.4 || v>17.6)return null;
  const approaching=u<=2.7 && v>.13 && v<13.72;
  if(!approaching && !sales.some(r=>pointInRing(p[0],p[1],r)))return null;
  return new Set([host]);
}
