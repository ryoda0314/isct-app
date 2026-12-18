// node scripts/ookayama/taki-seating.mjs [path/to/taki-seating.html]
// Recreate the offline evidence index directly from the active map. No media,
// texture data, personal details or absolute paths from the survey are read.
import assert from "node:assert/strict";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseFeatures, detailView, toXY } from "../../campus-sns/campus3dFeatures.js";
import { stairGeom } from "../../campus-sns/campus3dInterior.js";
import { collectSeats, sitPose } from "../../campus-sns/campus3dSeats.js";
import { plazaAB, TAKI_SHELL } from "../../campus-sns/campus3dTakiSpace.js";
import { zone, tableView } from "./taki-seat-sources.mjs";

const features=JSON.parse(readFileSync(new URL("../../public/map-3d/features.json",import.meta.url))).features;
const source=parseFeatures(features.filter(f=>f.host===TAKI_SHELL || f.id===TAKI_SHELL));
const model=detailView(source,{detail:true,level:"all"}).filter(f=>f.type==="floor" && f.host===TAKI_SHELL);
const section=[
  ["B2","地下2階","イベントスペース・中庭・ワークショップ"],
  ["B1","地下1階","ラウンジ・相談卓・閲覧席"],
  ["1F","1階","ロビー・カフェ・受付"],
  ["2F","2階","アティックラボ・スタジオ"],
  ["3F","3階","事務スペース"]
];
const styles={
  event:"hallChair hallCaster",workshop:"seminarSeat",garden:"gardenBench",kitchen:"islandStool",
  piano:"pianoBench",mat:"hallMat",cart:"hallNest",spare:"nestedSeats",
  rail:"readingSteel",round:"spindles backs spade",nook:"walnut readingPad",
  pc:"greyPly",service:"interviewChair bentStool",meeting:"guest",
  world:"loungeWeave cloudArc loungeSofa cloudDisc wallCushion mintStool helpChair",extra:"loungeStack",
  cafe:"cafeBow deckSlats",coffeeStore:"shellStack",lounge:"folded",west:"bistro",welcome:"stool welcomeTask",
  gallery:"galleryPly",high:"whiteLoop highBack",study:"scoop shellCut squareBack feltBack padFrame",
  studio:"nest perch",rest:"recliner lowSettee",attic:"ashSwivel",kotatsu:"reed",legacy:"seat swivel"
};
const keys=Object.fromEntries(Object.entries(styles).flatMap(([zone,ss])=>ss.split(" ").map(k=>[k,zone])));
function zoneOf(key,x,y){
  if(y>10 && (key==="ashArm" || key==="wovenRed"))return "pair";
  if(key==="saddle")return y<4?"rest":"studio";
  if(key==="wovenRed")return "studio";
  if(key==="feltSwivel" || key==="ashArm")return y>6?"studio":"study";
  assert.ok(keys[key],"New seat style: "+key);
  return keys[key];
}
const titles={
  hallChair:"成形椅子",hallCaster:"キャスター椅子",seminarSeat:"跳ね上げ式の椅子",gardenBench:"一続きのベンチ",
  islandStool:"木製スツール",pianoBench:"ピアノ椅子",hallMat:"畳の台",hallNest:"筆記板付き椅子",
  nestedSeats:"壁際の予備椅子",readingSteel:"黒い椅子",spindles:"縦桟の椅子",backs:"木の椅子",
  spade:"木の椅子",walnut:"折り畳み椅子",readingPad:"ベンチのクッション",greyPly:"成形合板の椅子",
  interviewChair:"相談椅子",bentStool:"丸椅子",guest:"会議椅子",loungeWeave:"編み椅子",
  cloudArc:"曲面ソファ",loungeSofa:"ソファ",cloudDisc:"丸いオットマン",wallCushion:"壁際のクッション",
  mintStool:"コピー機横のスツール",helpChair:"案内用の椅子",loungeStack:"予備スツール",cafeBow:"木の椅子",
  deckSlats:"柱際の椅子",shellStack:"積み重ね椅子",folded:"ロビーソファ",bistro:"透かし背の椅子",
  stool:"スツール",welcomeTask:"受付の椅子",galleryPly:"カウンターの椅子",whiteLoop:"白い脚のスツール",
  highBack:"背の高い椅子",scoop:"曲面の椅子",saddle:"スツール",ashArm:"肘掛け椅子",wovenRed:"赤い編み椅子",
  shellCut:"シェルチェア",squareBack:"角背の椅子",feltBack:"布張り椅子",feltSwivel:"回転椅子",
  padFrame:"座パッド付き椅子",nest:"スツール",perch:"カウンターの椅子",recliner:"リクライニングチェア",
  lowSettee:"低いソファ",ashSwivel:"オフィスチェア",reed:"畳の縁",seat:"既存の座面",swivel:"既存の回転椅子"
};
const colours={R:"#995752",W:"#dad8d1",P:"#c7c8d2",S:"#b4c6c8"};
const round=t=>Math.round(t*1000)/1000;
const local=p=>plazaAB(p).map(round),ab=p=>local(toXY(p));
const project=pts=>pts.map(ab);
const mat=name=>["kotatsu","garden","mat"].includes(name);
function walls(f){
  const lines=[];
  for(const w of f.walls||[]){
    if(w.z0>1.8)continue;
    const ring=project(w.coords);
    for(let i=1;i<ring.length;i++){
      const [x,y]=ring[i-1],[u,v]=ring[i],length=Math.hypot(u-x,v-y);
      if(length<.02)continue;
      const p=t=>[round(x+(u-x)*t/length),round(y+(v-y)*t/length)];
      const openings=ring.length===2?[...(w.doors||[])].sort((a,b)=>a[0]-b[0]):[];
      let at=0;
      for(const [a,b] of [...openings,[length,length]]){
        if(a>at)lines.push([w.kind==="curtain"?"glass":"wall",p(at),p(a)]);
        at=Math.max(at,b);
      }
    }
  }
  for(const stair of f.stairs||[]){
    const {L,hw,P,nT}=stairGeom(stair,0);
    for(let i=0;i<=nT;i++)lines.push(["stair",local(P(L*i/nT,-hw)),local(P(L*i/nT,hw))]);
  }
  return lines;
}
function build(f){
  const [id,floor,title]=section[f.order+2];
  const entries=[],surfaces=[];
  const count={};
  for(const it of f.items){
    const style=it.style||it.fitting?.type||it.kind;
    const slots=collectSeats([{...f,items:[it]}],()=>0);
    const stored=["shellStack","loungeStack","nestedSeats","hallNest"].includes(style);
    if(it.style==="gardenBench" || it.kind==="tatami")surfaces.push(["platform",project(it.coords)]);
    if(!slots.length && !stored) {
      const table=it.kind==="table" || it.fitting?.type==="smallTable";
      const block=it.z1>1.9 && it.z0===0 && (it.kind==="core" || it.kind==="white");
      const desk=!block && ["layered","piano","slats","counter","shelf","cubeshelf","kitchen"].includes(it.kind);
      if(table || block || desk)surfaces.push([block?"pier":table?"table":"case",project(it.coords),it.style==="hallSquare"?it.position:""]);
      continue;
    }
    assert.equal(stored && slots.length>0,false,"Stored chairs are not pickable");
    for(const seat of stored?[null]:slots){
      const ring=seat?seat.r.map(local):project(it.coords);
      const centre=seat?local(seat.c):ring.reduce(([u,v],[a,b])=>[u+a/ring.length,v+b/ring.length],[0,0]).map(round);
      const [x,y]=centre;
      const area=zoneOf(style,x,y);
      const status=stored?"store":area==="legacy"?"old":mat(area)?"area":"pick";
      const pos=seat && sitPose(seat,seat.c,[...seat.c,f.z]);
      const dir=pos?.yaw==null || area==="mat"?null:round((pos.yaw-6.629+360)%360);
      const group=it.position?.toString().split("-")[0];
      count[area]=(count[area]||0)+1;
      const tag=area==="event"?it.position:area==="workshop"?"WS "+it.position:
        (area==="round"?"卓"+(it.group+1)+" · ":"")+String(count[area]).padStart(2,"0");
      const rgb=colours[it.tone]||it.cloth||it.seat||it.color||
        (style==="hallCaster"?(it.tablet?0x809da8:0x394a7a):null);
      const colour=typeof rgb==="number"?"#"+rgb.toString(16).padStart(6,"0"):rgb;
      assert.ok(titles[style] && zone[area],"Incomplete label "+style);
      assert.ok(!colour || /^#[0-9a-f]{6}$/i.test(colour));
      if(area==="event")assert.ok(tableView[group],"Missing event table "+group);
      entries.push({
        id:entries.length,area,tag,ring,x,y,dir,status,
        label:it.tablet?"筆記板付きキャスター椅子":titles[style],
        estimated:!!it.estimate || style==="welcomeTask",
        ...(it.colourEstimate?{tintGuess:true}:{}),
        ...(colour?{colour}:{}),...(stored?{quantity:it.stack}:{}),
        ...(area==="event"?{group}:{}),
      });
    }
  }
  const active=entries.filter(s=>s.status!=="store");
  assert.equal(active.length,collectSeats([f],()=>0).length);
  const counts=["pick","area","store","old"].map(k=>entries.filter(s=>s.status===k).reduce((n,s)=>n+(s.quantity||1),0));
  console.log(id,...counts,"estimate",active.filter(s=>s.estimated).length,
    Object.entries(count).map(([s,n])=>s+"="+n).join(" "));
  return {id,floor,title,outline:project(f.coords),gaps:(f.holes||[]).map(v=>project(v.coords)),lines:walls(f),surfaces,entries};
}
const floors=model.slice().sort((a,b)=>a.order-b.order).map(build);
assert.equal(floors.length,section.length);
const data={floors,zone,tableView};
const html=readFileSync(new URL("./seat-plan.html",import.meta.url),"utf8");
const output=resolve(process.argv[2]||"out/ookayama-study/taki-seating.html");
mkdirSync(dirname(output),{recursive:true});
writeFileSync(output,html.replace("/* plan data */",()=>JSON.stringify(data).replaceAll("<","\\u003c")));
