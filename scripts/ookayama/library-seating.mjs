// node scripts/ookayama/library-seating.mjs [output.html]
// Positions come only from the rendered library. No images, online
// resources, absolute media paths or identifying details are embedded.
import assert from "node:assert/strict";
import { dirname,resolve } from "node:path";
import { readFileSync,mkdirSync,writeFileSync } from "node:fs";
import { detailView,normalizeFeature } from "../../campus-sns/campus3dFeatures.js";
import { stairGeom } from "../../campus-sns/campus3dInterior.js";
import { collectSeats,sitPose } from "../../campus-sns/campus3dSeats.js";
import { readingGrid } from "../../campus-sns/campus3dLibraryGrid.js";
import { describe,zone } from "./library-seat-sources.mjs";

const source=JSON.parse(readFileSync(new URL("../../public/map-3d/features.json",import.meta.url),"utf8")).features;
const model=detailView(source.filter(f=>/^lib(x)?-/.test(f.id)).map(normalizeFeature),{detail:true,level:"all"});
const pages=[
  ["2F","2階","窓のカウンターと五角形の机","ベンチの長辺と短辺は、座れる範囲として別に示します。"],
  ["3F","3階","窓のカウンターと学習室","ガラス張りの4室と、通路に面した教育用端末の机を分けました。"],
  ["B1","地下1階","閲覧室と検索端末","既存のままの位置は灰色で示します。脚立、踏み台、台車は含めません。"],
  ["B2","地下2階","雑誌書架と休憩室","机の数を確認できても、奥や端の席を補った区間には推定印を付けています。"],
];
const site={
  key:"library",name:"大岡山図書館",start:"",
  note:"3Dで座れる位置を集計。数や位置を補った席は推定、元の配置を引き継いだ席は未照合です。色や角度は概算です。",
};
const num=t=>Math.round(t*1000)/1000;
function build([id,floor,title,note]){
  const f=model.find(q=>q.id==="lib-int-"+id.toLowerCase());
  const grid=readingGrid(f),north=num(grid.angle*180/Math.PI);
  const local=p=>grid.local(p).map(num),plan=p=>grid.plan(p).map(num);
  const outline=f.coords.map(plan),gaps=(f.holes||[]).map(q=>q.coords.map(plan));
  const surfaces=[],lines=[],entries=[];
  for(const w of f.walls){
    if(w.z0>1.8 || w.wingStay)continue;
    const points=w.coords.map(plan);
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],[u,v]=points[i];
      const length=Math.hypot(u-x,v-y);
      if(length<.02)continue;
      const point=t=>[num(x+(u-x)*t/length),num(y+(v-y)*t/length)];
      const opening=points.length===2?[...(w.doors||[])].sort(([a],[b])=>a-b):[];
      let at=0;
      for(const [l,r] of [...opening,[length,length]]){
        if(l>at)lines.push([w.kind==="glass"?"glass":"wall",point(at),point(l)]);
        at=Math.max(at,r);
      }
    }
  }
  for(const stair of f.stairs||[]){
    const {L,hw,P,nT}=stairGeom(stair,0);
    for(let i=0;i<=nT;i++)lines.push(["stair",local(P(L*i/nT,-hw)),local(P(L*i/nT,hw))]);
  }
  const counts=new Map();
  for(const it of f.items){
    if(it.z0>1.251 || !it.coords?.length)continue;
    const table=it.kind==="table",block=it.z0<.05 && it.z1>1.94 && ["lift","white","core"].includes(it.kind);
    const shelf=["stack","bookshelf","book","counter","case"].includes(it.kind);
    if(table||block||shelf)surfaces.push([table?"table":block?"pier":"case",it.coords.map(plan)]);
    if(!["lounge","chair","stool"].includes(it.kind))continue;
    for(const seat of collectSeats([{...f,items:[it]}],()=>0)){
      const [x,y]=local(seat.c),ring=seat.r.map(local);
      const pose=sitPose(seat,seat.c,[...seat.c,f.z]);
      const dir=pose?.yaw==null?null:num((pose.yaw+north+720)%360);
      const {unit,...rec}=describe(f,it,x,y);
      assert.ok(zone[rec.area],"Missing source "+rec.area);
      const key=unit?rec.area+unit:rec.area;
      const index=(counts.get(key)||0)+1;
      counts.set(key,index);
      const tag=(unit?unit+" · ":"")+String(index).padStart(2,"0");
      entries.push({id:entries.length,tag,x,y,ring,dir,...rec});
    }
  }
  assert.equal(entries.length,collectSeats([f],()=>0).length);
  const summary=note+" 区画か椅子を選ぶと、根拠と照合した資料を確認できます。";
  console.log(id,entries.length,"positions",entries.filter(s=>s.estimated).length,"inferred",entries.filter(s=>s.status==="old").length,"unverified");
  return {id,floor,title,summary,north,outline,gaps,surfaces,lines,entries};
}
const floors=pages.map(build);
const data={site,floors,zone,tableView:{}};
const template=readFileSync(new URL("./seat-plan.html",import.meta.url),"utf8");
const dest=resolve(process.argv[2]||"out/ookayama-study/library-seating.html");
mkdirSync(dirname(dest),{recursive:true});
const page=template.replaceAll("滝プラザの座席図",site.name+"の座席図")
  .replace("/* plan data */",()=>JSON.stringify(data).replaceAll("<","\\u003c"));
writeFileSync(dest,page);
