import { useMemo, useState } from "react";
import { T } from "../theme.js";
import { getLang, t } from "../i18n.js";
import { buildGuide } from "../campus3dGuide.js";
import { toLngLat } from "../campusCoordinates.js";

const copy = {
  avoid:["階段を避ける","Avoid stairs","避开楼梯","계단 피하기"],
  approach:["到着口","Entrance","入口","도착 입구"],
  best:["入口おまかせ","Best entrance","自动选择入口","입구 자동 선택"],
  preview:["3Dでたどる","Walk in 3D","3D 预览","3D로 걷기"],
  wait:["3Dを準備中…","Loading 3D…","正在准备 3D…","3D 준비 중…"],
  steps:["道順","Directions","路线详情","경로 보기"],
  caution:["登録した階段を除外します。坂や段差は残る場合があります。","Excludes mapped stairs. Slopes and other steps may remain.","只排除已标记的楼梯，仍可能有斜坡和台阶。","등록된 계단만 제외합니다. 경사나 단차가 있을 수 있습니다."],
  official:["大学の案内図","Access map","无障碍地图","대학 안내도"],
  reset:["入口・階段の指定を解除","Reset route options","重设选项","조건 초기화"],
  unavailable:["指定した条件でつながる道がありません。","No connected path with these settings.","没有符合条件的路线。","해당 조건으로는 경로가 없습니다."],
  bento:["弁当販売所は石川台1号館3階のリフレッシュルームです。経路は北玄関までです。","The bento stand is in the 3F lounge in I1. The route covers the outdoor walk to the north entrance.","便当在石川台1号馆3楼休息室出售。路线仅覆盖北门外的路段。","도시락 판매소는 이시카와다이 1호관 3층 휴게실에 있습니다. 북쪽 출입구까지의 실외 경로입니다."],
  houseBench:["会館そばのベンチは位置と形が推定です。現地の通行・利用案内をご確認ください。","The bench near International House is approximate. Check local access signs.","会馆旁长椅的位置和形状为估计值。请遵守现场通行和使用规定。","회관 옆 벤치의 위치와 형태는 추정치입니다. 현장의 통행 및 이용 안내를 확인하세요."],
  outdoors:["建物は入口・周辺までの案内です。","Routes end at or near the building entrance.","路线终点在建筑入口附近。","건물 입구 부근까지 안내합니다."],
  gps:["現在地から地図上の道までは直線で表示します。","The line to the nearest mapped path is approximate.","当前位置到道路以直线显示。","현재 위치부터 가까운 길까지는 직선으로 표시됩니다."],
  start:["出発","Start","起点","출발"],
};
const northI1 = {
  ent_59:["正面階段","Front steps","正门台阶","정면 계단"],
  door_i1_w:["北玄関 西側スロープ経由","North entrance via west ramp","北门（经西侧坡道）","북문 서쪽 경사로 경유"],
};
const doors = {
  s1:{
    ent_44:["南側玄関・自動扉","South automatic door","南侧自动门","남쪽 자동문"],
    door_s1_n:["北側玄関・手動扉","North manual door","北侧手动门","북쪽 수동문"],
  },
  s8:{
    s8:["北側玄関・南7号館側","North entrance facing South 7","北门・南7号馆一侧","북문 · 남7호관 쪽"],
    door_s8_w:["西側玄関・手動扉","West manual doors","西侧手动门","서쪽 수동문"],
  },
  circle1:{
    ent_45:["東口・生協","East · Co-op","东门・生协","동쪽 출입구 · 생협"],
    ent_46:["西口・スロープ（手動引き戸）","West ramp · Manual sliding door","西门坡道（手动推拉门）","서쪽 경사로 · 수동 미닫이문"],
    door_c1_lift:["南側ピロティ・階段とエレベーター","South arcade · Stairs and elevator","南侧架空层・楼梯和电梯","남쪽 필로티 · 계단과 엘리베이터"],
  },
  main:{
    ent_8:["正面玄関・時計塔","Clock tower","钟楼正门","시계탑 정문"],
    ent_32:["東側・北寄り","East / north","东侧偏北","동쪽 북측"],
    ent_33:["東側・南寄り","East / south","东侧偏南","동쪽 남측"],
    ent_34:["西側・北寄り","West / north","西侧偏北","서쪽 북측"],
    ent_35:["西側・石段","West steps","西侧石阶","서쪽 돌계단"],
    ent_36:["南側","South side","南侧","남쪽"],
  },
  lib:{
    ent_6:["1階ロビー前","1F lobby","一楼大厅","1층 로비"],
    door_lib_b1:["地下1階・階段","B1 via stairs","地下一楼楼梯","지하 1층 계단"],
  },
  s2:{
    ent_48:["1階・ものつくりセンター","1F Workshop","一楼 制作中心","1층 공작 센터"],
    door_s2_n:["2階・講義室へ（階段）","2F classrooms via stairs","二楼 教室（楼梯）","2층 강의실 계단"],
  },
  s3:{
    door_s3_e:["玄関1・東側（自動扉）","Entrance 1 · East, automatic","1号入口 东侧自动门","현관 1 동쪽 자동문"],
    door_s3_w:["玄関2・西側（手動扉）","Entrance 2 · West, manual","2号入口 西侧手动门","현관 2 서쪽 수동문"],
  },
  seven:{
    door_seven_e:["通路東側・片引き戸","East sliding door","通道东侧单扇门","통로 동쪽 외미닫이문"],
    door_seven_w:["通路西側・両開き戸","West double sliding door","通道西侧双扇门","통로 서쪽 양미닫이문"],
  },
  i1:northI1,
  cafe2:northI1,
  i2:{
    ent_58:["東玄関 階段","East entrance steps","东门台阶","동문 계단"],
    door_i2_n:["東玄関 北側スロープ経由","East entrance via north ramp","东门（经北侧坡道）","동문 북쪽 경사로 경유"],
  },
  i5:{
    ent_64:["東玄関 1","East entrance 1","东门 1","동문 1"],
  },
  i6:{
    ent_61:["北玄関 階段","North entrance steps","北门台阶","북문 계단"],
    door_i6_e:["北玄関 東側スロープ経由","North entrance via east ramp","北门（经东侧坡道）","북문 동쪽 경사로 경유"],
  },
  i7:{
    ent_56:["玄関1・ELSI西側","Entrance 1 · West lobby","1号入口（西侧）","1번 출입구 서쪽"],
    door_i7_e:["玄関2・三島ホール側","Entrance 2 · Mishima Hall","2号入口（三岛大厅）","2번 출입구 미시마홀"],
  },
  i8:{
    ent_62:["北玄関 正面階段","North entrance steps","北门台阶","북문 계단"],
    door_i8_w:["北玄関 西側スロープ経由","North entrance via west ramp","北门（经西侧坡道）","북문 서쪽 경사로 경유"],
    ent_63:["東側外階段下","Below east stairs","东侧外楼梯下","동쪽 외부 계단 아래"],
  },
  i9:{
    ent_66:["西玄関 正面階段","West entrance steps","西门台阶","서문 계단"],
    door_i9_w:["西玄関 スロープ経由","West entrance via ramp","西门（经坡道）","서문 경사로 경유"],
  },
  kokusai:{
    door_ih_s:["1階南玄関 階段","1F south steps","一楼南门台阶","1층 남문 계단"],
    door_ih_r:["1階南玄関 スロープ経由","1F south via ramp","一楼南门（经坡道）","1층 남문 경사로 경유"],
  },
  taki:{
    ent_0:["南西側","Southwest","西南侧","남서쪽"],
    ent_1:["地下広場","Lower plaza","地下广场","지하 광장"],
    ent_2:["大階段・中段","Stair landing","楼梯平台","큰 계단 중간"],
    ent_3:["東側","East side","东侧","동쪽"],
  },
  w9:{
    ent_16:["東棟側","East wing","东楼","동관"],
    ent_69:["北側・西5号館前","North / W5","北侧西5号馆前","북쪽 서5호관 앞"],
  }
};
function label(a) {return a?.[({ja:0,zh:2,ko:3})[getLang()]??1] ?? "";}
const txt=k=>label(copy[k]);
const pathRef="https://www.ssc.titech.ac.jp/amap/home/ookayama/";
const row={display:"flex",alignItems:"center",gap:8};
const icon=(d,size=18)=><svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>;

export function PathChoices({destination,entrance,setEntrance,avoidStairs,setAvoidStairs}) {
  const entries=doors[destination];
  return <div style={{padding:"8px 12px 10px",borderTop:"1px solid "+T.bd}}>
    <div style={{...row,justifyContent:"space-between",flexWrap:"wrap"}}>
      <button className="cr-avoid" type="button" role="switch" aria-checked={avoidStairs}
        onClick={()=>setAvoidStairs(!avoidStairs)}
        style={{...row,minHeight:36,cursor:"pointer",padding:"0 4px",font:"inherit",fontSize:12.5,fontWeight:700,
          background:"none",color:T.txH,border:0}}>
        <span style={{display:"block",borderRadius:12,width:32,height:19,
          background:avoidStairs?"#118568":T.txD,transition:"background .15s"}}>
          <span style={{display:"block",margin:3,borderRadius:8,width:13,height:13,background:"white",
            transform:avoidStairs?"translateX(13px)":"none",transition:"transform .15s"}}/>
        </span>{txt("avoid")}
      </button>
      {entries&&<select aria-label={txt("approach")} className="cr-door"
        style={{background:T.bg3,color:T.txH,border:"1px solid "+T.bd,borderRadius:9,
          fontSize:12,fontWeight:650,minHeight:35,padding:"0 5px",maxWidth:"62%",cursor:"pointer"}}
        value={entrance||""} onChange={e=>setEntrance(e.target.value||null)}>
        <option value="">{txt("best")}</option>
        {Object.entries(entries).map(([id,name])=><option key={id} value={id}>{label(name)}</option>)}
      </select>}
    </div>
    {avoidStairs&&<div style={{color:T.tx,fontSize:11.5,lineHeight:1.55,margin:"5px 3px 0"}}>
      {txt("caution")} <a style={{color:T.txH,fontWeight:700,textDecoration:"underline",whiteSpace:"nowrap"}}
        href={pathRef} target="_blank" rel="noreferrer">{txt("official")} ↗</a>
    </div>}
  </div>;
}

export function RouteRetry({reset}){
  return <div style={{color:T.tx,fontSize:12,marginTop:4}}>{txt("unavailable")}
    <button className="cr-reset" type="button" onClick={reset} style={{color:T.txH,font:"inherit",
      display:"block",padding:"9px 12px",background:T.bg3,border:"1px solid "+T.bd,borderRadius:9,
      fontWeight:700,cursor:"pointer",marginTop:8}}>{txt("reset")}</button>
  </div>;
}

const arrows={
  left:"M17 20V9a3 3 0 0 0-3-3H4m5-4L4 6l5 5",
  right:"M7 20V9a3 3 0 0 1 3-3h10m-5-4 5 4-5 5",
  slightLeft:"M16 21v-7L6 4m0 8V4h8",
  slightRight:"M8 21v-7L18 4m0 8V4h-8",
  stairs:"M3 19h5v-5h5V9h5V4h4",
  uturn:"M7 21V9a5 5 0 0 1 10 0v7m-4-4 4 4 4-4",
  start:"M12 21V3M5 10l7-7 7 7",
  arrive:"M5 21V4h14l-3 5 3 5H5",
};
function Directions({route,goal,origin,onPoint}){
  const moves=useMemo(()=>{
    const g=buildGuide(route.coords,null,{stairs:route.stairs});
    if(!g)return [];
    const items=[{kind:"start",s:0},...g.man,{kind:"arrive",s:g.len}];
    return items.map(m=>{
      const [x,y]=g.at(m.s),[a,b]=g.at(m.s+4),[lng,lat]=toLngLat([x,y]);
      return {key:m.dir||m.kind,pos:{lat,lng,bearing:Math.atan2(a-x,b-y)*180/Math.PI},
        distance:Math.round(m.s/g.len*route.distance)};
    });
  },[route]);
  return <div className="cr-turns" tabIndex={0} role="region" aria-label={txt("steps")}
    style={{maxHeight:"min(22dvh,195px)",overscrollBehavior:"contain",overflowY:"auto",paddingRight:2,marginTop:8}}>
    {moves.map(({key,pos,distance},i)=><button key={i} type="button" onClick={()=>onPoint(pos)}
      style={{...row,width:"100%",textAlign:"start",padding:"10px 5px",color:T.txH,border:0,
        borderTop:"1px solid "+T.bd,background:"none",font:"inherit",fontSize:13,fontWeight:650,cursor:"pointer"}}>
      <span style={{minWidth:53,textAlign:"right",fontSize:12.5,color:T.tx,fontVariantNumeric:"tabular-nums"}}>{distance} m</span>
      <span style={{...row,color:key==="stairs"?T.orange:T.txD}}>{icon(arrows[key])}</span>
      {key==="start"?txt("start"):key==="arrive"?goal:t("phone."+key)}
    </button>)}
    <div style={{fontSize:11.5,color:T.tx,lineHeight:1.6,padding:"5px 0"}}>
      {txt("outdoors")} {origin==="__gps__"&&txt("gps")}
    </div>
  </div>;
}

export function RouteActions({destination,goal,origin,route,onPoint,onPreview,pending}){
  const [expanded,setExpanded]=useState(false);
  const door=label(doors[destination]?.[route.path.at(-1)]);
  const button={...row,justifyContent:"center",height:40,borderRadius:12,border:0,cursor:"pointer",
    font:"inherit",fontSize:13,fontWeight:750,whiteSpace:"nowrap",padding:"0 12px"};
  return <>
    {(destination==="bench_16" || origin==="bench_16")&&
      <div style={{fontSize:12,lineHeight:1.52,color:T.tx,marginTop:8}}>{txt("houseBench")}</div>}
    {(destination==="cafe2" || origin==="cafe2")&&
      <div style={{fontSize:12,lineHeight:1.52,color:T.tx,marginTop:8}}>{txt("bento")}</div>}
    {door&&<div className="cr-current" aria-live="polite" style={{...row,fontSize:12,color:T.tx,marginTop:9}}>
      {icon("M4 20h16M6 20V4h12v16M14 12h.2",16)}
      {txt("approach")}　<b style={{color:T.txH}}>{door}</b>
    </div>}
    <div style={{...row,marginTop:12}}>
      {onPreview&&route.coords.length>1&&<button type="button" className="cr-preview" onClick={onPreview} aria-busy={pending}
        style={{...button,flex:1,color:"white",background:pending?"#315e72":"#0c7664"}}>
        {icon(pending?"M5 4h14M5 20h14M7 4v4l10 8v4M17 4v4L7 16v4":"M7 4v16l13-8Z",16)}
        {txt(pending?"wait":"preview")}
      </button>}
      <button type="button" className="cr-directions" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}
        style={{...button,flex:onPreview?"0 1 auto":1,color:T.txH,background:T.bg3,border:"1px solid "+T.bd}}>
        {icon("M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1",16)}{txt("steps")}
        {icon(expanded?"M5 15l7-7 7 7":"M5 9l7 7 7-7",13)}
      </button>
    </div>
    {expanded&&<Directions route={route} origin={origin} goal={door||goal} onPoint={pos=>{setExpanded(false);onPoint(pos);}}/>}
  </>;
}
