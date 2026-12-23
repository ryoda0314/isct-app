import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { T, LK } from "../theme.js";
import { mapFace } from "../mapLook.js";
import { BackButton } from "../components/ScreenHeader.jsx";
import { getLang, t } from "../i18n.js";
import { I } from "../icons.jsx";
import { useLeaflet, useMapLibre, Loader } from "../shared.jsx";
import { CAMPUS_CENTER, CAMPUS_ZOOM, CAMPUS_BOUNDARY, SPOTS, SPOT_CATS, ENTRANCES, AREAS } from "../hooks/useLocationSharing.js";
import { useNavigation, computeRoute, NAV_SPOTS } from "../hooks/useNavigation.js";
import { destinationRoom, destinationScore, normalizeDestination as normQ, getRecentDestinations as getRecent, rememberDestination as pushRecent } from "../navDestinations.js";
import { createCampusBasemap, isDarkColor } from "../campusBasemap.js";
import { getNextClass } from "../todayClasses.js";
import { CampusMap3D, DETAIL_ICON, LOOK_ICON, LOOK_LABEL, SLIP_ERAS, WALK_ICON } from "../components/CampusMap3D.jsx";
import { CampusDisplay } from "../components/CampusDisplay.jsx";
import { linkedWeather } from "../campus3dEnv.js";
import { onWorldClock, slipDay, slipTo, worldLive, worldClock, setWorldClock } from "../campus3dClock.js";
import { TOURS, linkedTour, tourSpawn, tourView, tourName, overviewForStop } from "../campus3dScenery.js";
import { matchingWalkViews } from "../campus3dStudyViews.js";
import { ML_ZOOM_OFFSET } from "../campusMap3d.js";
import { CampusTour } from "../components/CampusTour.jsx";
import { tourLabel } from "../components/CampusTourText.js";
import { PathChoices, RouteActions, RouteRetry } from "../components/CampusRoute.jsx";
import { linkedStreetView } from "../campus3dStreetViews.js";
import { LOOK_MODES } from "../campus3dSky.js";
import { FEATURES_URL, parseFeatures } from "../campus3dFeatures.js";

const ROUTE_COL="#1a8ef0"; // ルート線（地図アプリの慣例どおり青）
const PIN_SVG=(col)=>`<svg width="36" height="46" viewBox="0 0 36 46"><path d="M18 44C18 44 3 29.5 3 18a15 15 0 0130 0c0 11.5-15 26-15 26z" fill="${col}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="18" cy="18" r="5.5" fill="#fff"/></svg>`;
const hm=([h,m])=>`${h}:${String(m).padStart(2,"0")}`;
const WALK_M_PER_MIN=80; // useNavigation と同じ歩行速度
// イラスト地図で描いている範囲（キャンパス＋周辺）。この外では自動で現在地へ飛ばない
const CAMPUS_BBOX=(()=>{const la=CAMPUS_BOUNDARY.map(p=>p[0]),ln=CAMPUS_BOUNDARY.map(p=>p[1]);return [Math.min(...la)-0.0013,Math.min(...ln)-0.0016,Math.max(...la)+0.0013,Math.max(...ln)+0.0016];})();
const inCampusArea=(lat,lng)=>lat>=CAMPUS_BBOX[0]&&lat<=CAMPUS_BBOX[2]&&lng>=CAMPUS_BBOX[1]&&lng<=CAMPUS_BBOX[3];
const angDiff=(a,b)=>((a-b)%360+540)%360-180; // a-b を -180〜180 に
// 3D表示（WebGL）が使えるか。確かめるために作った描画面はすぐ手放す
const hasWebGL=()=>{try{const c=document.createElement("canvas");const gl=c.getContext("webgl2")||c.getContext("webgl");gl?.getExtension("WEBGL_lose_context")?.loseContext();return !!gl;}catch{return false;}};
// ルートの累積距離（進み具合・残り距離の計算用）
const buildRouteMeta=(coords)=>{
  if(!coords||coords.length<2)return null;
  const cum=[0];
  for(let i=1;i<coords.length;i++)cum.push(cum[i-1]+haversineNav(coords[i-1].lat,coords[i-1].lng,coords[i].lat,coords[i].lng));
  return {coords,cum,total:cum[cum.length-1]};
};
// 現在地をルートに投影する。前回の位置の少し手前〜80m先だけを探すので、折り返しのある経路でも進み具合が逆戻りしない
const projectOnRoute=(meta,p,fromIdx)=>{
  const c=meta.coords,cum=meta.cum,n=c.length-1;
  const kx=Math.cos(p.lat*Math.PI/180)*111320,ky=110540;
  const search=(from,to)=>{
    let best=null;
    for(let i=from;i<to;i++){
      const ax=(c[i].lng-p.lng)*kx,ay=(c[i].lat-p.lat)*ky,bx=(c[i+1].lng-p.lng)*kx,by=(c[i+1].lat-p.lat)*ky;
      const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy;
      const t=l2?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/l2)):0;
      const d=Math.hypot(ax+dx*t,ay+dy*t);
      if(!best||d<best.d)best={i,t,d};
    }
    return best;
  };
  const start=Math.min(Math.max(0,fromIdx),n-1);
  let to=start+1;
  while(to<n&&cum[to]-cum[start]<80)to++;
  let best=search(Math.max(0,start-1),to);
  if(!best||best.d>35)best=search(0,n); // 大きく外れたときだけ全体から探し直す
  return {idx:best.i,t:best.t,dist:best.d,along:cum[best.i]+(cum[best.i+1]-cum[best.i])*best.t};
};
const fmtClock=(d)=>`${d.getHours()}:${String(d.getMinutes()).padStart(2,"0")}`;
// 回転した地図で現在地へ移動する。leaflet-rotate はアニメーション付きの移動（panTo/panBy）だと
// 回転の中心が古いまま残ってずれが積み重なり、地図がどんどん離れていく。
// そのため毎回ビューを作り直し（reset）、回転の中心も取り直す。
const followTo=(map,latlng,zoom)=>{
  map.setView(latlng,zoom??map.getZoom(),{reset:true});
  if(map._rotate&&typeof map.setBearing==="function")map.setBearing(map.getBearing());
};

// 新しいデザイン（mapLook.js）では、上はステータスバー、下はガラスのバーのぶん内側へ寄せる。標準では n のまま
const fromTop=n=>LK?`calc(${n}px + var(--map-head,0px))`:n;
const fromLow=n=>LK?`calc(${n}px + var(--map-foot,0px))`:n;
/** 上下に足した高さ（px）。経路を画面に収める計算に使う */
const extraPads=el=>{
  if(!LK||!el)return {top:0,low:0};
  const d=document.createElement("div");d.style.cssText="position:absolute;visibility:hidden;width:0;top:var(--map-head,0px);height:var(--map-foot,0px)";
  el.append(d);const out={top:d.offsetTop,low:d.offsetHeight};d.remove();return out;
};

// With leaflet-rotate, ordinary fitBounds offsets refer to unrotated map
// axes. Fit the projected route in screen space, also when returning from 3D.
function frameRoute(map,line,mob,avoid,gps){
  const {x:w,y:h}=map.getSize();
  const left=mob?26:Math.min(474,w*.55),right=mob?26:78;
  const pad=extraPads(map.getContainer().parentElement);
  const top=(mob?(avoid?253:210):65)+pad.top;
  const bottom=(mob?Math.max(50,Math.min(gps?290:219,h-top-pad.low-76)):58)+pad.low;
  const rad=(map.getBearing?.()||0)*Math.PI/180;
  const sn=Math.sin(rad),cs=Math.cos(rad);
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  for (const ll of line){
    const p=map.project(ll,18);
    const a=cs*p.x-sn*p.y,b=sn*p.x+cs*p.y;
    x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b);
  }
  const scale=Math.min(Math.max(82,w-left-right)/Math.max(1,x1-x0),
    Math.max(76,h-top-bottom)/Math.max(1,y1-y0));
  const zoom=Math.max(map.getMinZoom(),Math.min(19,18+Math.floor(4*Math.log2(scale))/4));
  const f=map.getZoomScale(zoom,18);
  const x=(x0+x1+(right-left)/f)/2,y=(y0+y1+(bottom-top)/f)/2;
  followTo(map,map.unproject([cs*x+sn*y,cs*y-sn*x],18),zoom);
}

const NAV_QUICK_DEFAULT=["taki","eki","lib","main","coop","gym","w5"];
// Returns raw IDs including cat: and grp: prefixes
const getNavQuickRaw=()=>{try{const v=localStorage.getItem("navQuickSpots");return v?JSON.parse(v):NAV_QUICK_DEFAULT;}catch{return NAV_QUICK_DEFAULT;}};
export { NAV_QUICK_DEFAULT };
const NON_GEO_NAV=new Set(["suzu","home_loc","commute","off_campus"]);
const haversineNav=(lat1,lng1,lat2,lng2)=>{
  const R=6371e3,toRad=d=>d*Math.PI/180;
  const dLat=toRad(lat2-lat1),dLng=toRad(lng2-lng1);
  const a=Math.sin(dLat/2)**2+Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLng/2)**2;
  return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
};
// 2点間の方位角（度, 北=0, 時計回り）
const bearingNav=(lat1,lng1,lat2,lng2)=>{
  const toRad=d=>d*Math.PI/180,toDeg=r=>r*180/Math.PI;
  const dLng=toRad(lng2-lng1);
  const y=Math.sin(dLng)*Math.cos(toRad(lat2));
  const x=Math.cos(toRad(lat1))*Math.sin(toRad(lat2))-Math.sin(toRad(lat1))*Math.cos(toRad(lat2))*Math.cos(dLng);
  return (toDeg(Math.atan2(y,x))+360)%360;
};
const pointInPolyNav=(lat,lng,poly)=>{
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [yi,xi]=poly[i],[yj,xj]=poly[j];
    if((yi>lat)!==(yj>lat)&&lng<(xj-xi)*(lat-yi)/(yj-yi)+xi)inside=!inside;
  }
  return inside;
};
const findNearestNavSpot=(lat,lng)=>{
  // 1) ポリゴン判定: AREAS内のポリゴンに含まれるか
  for(const [id,poly] of Object.entries(AREAS)){
    if(NON_GEO_NAV.has(id)||poly.length<3)continue;
    if(pointInPolyNav(lat,lng,poly)){
      const spot=NAV_SPOTS.find(s=>s.id===id);
      if(spot)return {spot,distance:0};
    }
  }
  // 2) 入口ベース: 最も近い入口の建物を優先
  let bestEntSpot=null,bestEntDist=Infinity;
  for(const ent of ENTRANCES){
    if(!ent.spot||NON_GEO_NAV.has(ent.spot))continue;
    const d=haversineNav(lat,lng,ent.lat,ent.lng);
    if(d<bestEntDist){bestEntDist=d;bestEntSpot=ent.spot;}
  }
  if(bestEntSpot&&bestEntDist<100){
    const spot=NAV_SPOTS.find(s=>s.id===bestEntSpot);
    if(spot)return {spot,distance:bestEntDist};
  }
  // 3) フォールバック: 入口データがない建物は中心点で判定
  let best=null,bestDist=Infinity;
  for(const s of NAV_SPOTS){
    if(!s.id||s.lat==null||NON_GEO_NAV.has(s.id))continue;
    const d=haversineNav(lat,lng,s.lat,s.lng);
    if(d<bestDist){bestDist=d;best=s;}
  }
  return {spot:best,distance:bestDist};
};

/* ── Spot group definitions ── */
export const SPOT_GROUPS=[
  {prefix:"bench",labelKey:"navi.grpBench",col:"#8bc34a"},
  {prefix:"park",labelKey:"navi.grpPark",col:"#78909c"},
  {prefix:"vend_d",labelKey:"navi.grpVendDrink",col:"#42a5f5"},
  {prefix:"vend_f",labelKey:"navi.grpVendFood",col:"#ff8a65"},
  {prefix:"smoke",labelKey:"navi.grpSmoke",col:"#b0bec5"},
  {prefix:"rest",labelKey:"navi.grpRest",col:"#e8843a"},
];
const getGroupPrefix=(id)=>{const g=SPOT_GROUPS.find(g=>id.startsWith(g.prefix+"_"));return g?g.prefix:null;};
const isGroupableSpot=(s)=>(s.cat==="outdoor"||s.cat==="restaurant")&&getGroupPrefix(s.id)!=null;

/* ── スポット選択シート（検索・出発地・目的地で共通） ── */
const catLabelOf=(id)=>SPOT_CATS.find(c=>c.id===id)?.label||"";
const fmtDist=(m)=>m<1000?`${Math.max(10,Math.round(m/10)*10)}m`:`${(m/1000).toFixed(1)}km`;
// The phone and the planner share aliases, kana folding and room parsing.
const roomHit=(q)=>{
  const raw=String(q||"").normalize("NFKC").trim().toUpperCase();
  if(!/\d{2}/.test(raw))return null;
  const sp=destinationRoom(raw);
  const s=sp&&NAV_SPOTS.find(x=>x.id===sp.id);
  return s?{s,room:raw}:null;
};
const rankSpots=(q)=>{
  const nq=normQ(q);
  if(!nq)return [];
  return NAV_SPOTS.map(s=>({s,score:destinationScore(s,nq)})).filter(r=>r.score>=0)
    .sort((a,b)=>b.score-a.score||a.s.label.length-b.s.label.length).map(x=>x.s);
};

const SpotBadge=({s,size=36,on})=>(
  <div style={{width:size,height:size,borderRadius:Math.round(size*0.3),background:on?s.col:`${s.col}22`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
    {s.cat==="restaurant"
      ?<svg width={Math.round(size*0.46)} height={Math.round(size*0.46)} viewBox="0 0 24 24" fill={on?"#fff":s.col}><path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z"/></svg>
      :<span style={{fontSize:size<30?(s.short.length>=3?8.5:10):(s.short.length>=3?10:12),fontWeight:800,color:on?"#fff":s.col,letterSpacing:"-.02em",lineHeight:1}}>{s.short}</span>}
  </div>
);
const GroupBadge=({col,size=36})=>(
  <div style={{width:size,height:size,borderRadius:Math.round(size*0.3),background:`${col}26`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
    <svg width={Math.round(size*0.42)} height={Math.round(size*0.42)} viewBox="0 0 24 24" fill={col}><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>
  </div>
);
const ellipsis={overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"};

/**
 * mode: "search"（スポットを探す）| "origin"（出発地）| "destination"（目的地）
 * refPos: 「ベンチ」などのグループを選んだとき、ここから一番近いものを選ぶ（出発地/目的地モード）
 */
const SpotPicker=({mode,value,mob,gpsPos,refPos,nextCls,nextClsSpot,gpsLoading,onPick,onPickGroup,onView,onGps,onPickOnMap,onClear,onClose})=>{
  const accent=T.accent;
  const [q,setQ]=useState("");
  const [openCat,setOpenCat]=useState(null);
  const [active,setActive]=useState(0);
  const inputRef=useRef(null);
  const listRef=useRef(null);
  const searching=q.trim().length>0;
  const placeholder=t(mode==="origin"?"navi.searchOrigin":mode==="destination"?"navi.searchDest":"navi.searchAny");
  const distOf=(s)=>gpsPos&&s.lat!=null?haversineNav(gpsPos.lat,gpsPos.lng,s.lat,s.lng):null;
  const subOf=(s,extra)=>{const d=distOf(s);return [extra,catLabelOf(s.cat),d!=null?fmtDist(d):null].filter(Boolean).join(" · ");};
  const pick=(s,extra)=>{pushRecent(s.id);onPick(s,extra);};
  const pickGroup=(prefix)=>{
    if(mode==="search"){onPickGroup?.(prefix);return;}
    const members=NAV_SPOTS.filter(s=>s.id.startsWith(prefix+"_"));
    const ref=refPos||gpsPos;
    const best=ref?members.reduce((b,s)=>{const d=haversineNav(ref.lat,ref.lng,s.lat,s.lng);return !b||d<b.d?{s,d}:b;},null)?.s:members[0];
    if(best)pick(best);
  };

  // 検索結果（キーボードで上下できるよう平らな配列にする）
  const results=useMemo(()=>{
    if(!searching)return [];
    const nq=normQ(q);
    const out=[];
    const rh=roomHit(q);
    if(rh)out.push({kind:"room",s:rh.s,room:rh.room});
    if(mode==="search")for(const view of matchingWalkViews(q,normQ))out.push({kind:"view",view});
    const ranked=rankSpots(q).filter(s=>!(rh&&s.id===rh.s.id));
    const members={};
    ranked.forEach(s=>{if(isGroupableSpot(s)){const p=getGroupPrefix(s.id);(members[p]=members[p]||[]).push(s);}});
    // ベンチ・自販機などは、グループ名に当たったか4件以上ならまとめて1行に
    const collapsed=new Set(SPOT_GROUPS.filter(g=>normQ(t(g.labelKey)).includes(nq)||(members[g.prefix]||[]).length>3).map(g=>g.prefix));
    SPOT_GROUPS.forEach(g=>{if(collapsed.has(g.prefix))out.push({kind:"group",g,count:NAV_SPOTS.filter(s=>s.id.startsWith(g.prefix+"_")).length});});
    ranked.forEach(s=>{if(!(isGroupableSpot(s)&&collapsed.has(getGroupPrefix(s.id))))out.push({kind:"spot",s});});
    return out.slice(0,60);
  },[q,searching,mode]);
  useEffect(()=>{setActive(0);},[q]);
  useEffect(()=>{listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({block:"nearest"});},[active]);
  const choose=(r)=>{
    if(!r)return;
    if(r.kind==="view")onView(r.view);
    else if(r.kind==="group")pickGroup(r.g.prefix);
    else pick(r.s,r.kind==="room"?{room:r.room}:undefined);
  };
  const onKey=(e)=>{
    e.stopPropagation();
    if(e.key==="Escape"){e.preventDefault();if(openCat&&!searching)setOpenCat(null);else onClose();return;}
    if(!searching||!results.length)return;
    if(e.key==="ArrowDown"){e.preventDefault();setActive(a=>Math.min(results.length-1,a+1));}
    else if(e.key==="ArrowUp"){e.preventDefault();setActive(a=>Math.max(0,a-1));}
    else if(e.key==="Enter"){e.preventDefault();choose(results[active]||results[0]);}
  };
  const hl=(text)=>{
    const nq=q.normalize("NFKC").toLowerCase().trim();
    const i=nq?text.normalize("NFKC").toLowerCase().indexOf(nq):-1;
    if(i<0)return text;
    return <>{text.slice(0,i)}<span style={{color:accent,fontWeight:800}}>{text.slice(i,i+nq.length)}</span>{text.slice(i+nq.length)}</>;
  };

  const row=(key,{idx,title,sub,on,icon,onClick})=>{
    const isActive=searching&&idx===active;
    return <button key={key} data-idx={idx} onClick={onClick} onMouseEnter={()=>{if(idx!=null)setActive(idx);}} style={{width:"100%",display:"flex",alignItems:"center",gap:12,padding:"8px 10px",minHeight:54,borderRadius:14,border:"none",background:isActive?T.bg3:on?`${accent}14`:"transparent",cursor:"pointer",textAlign:"left",boxSizing:"border-box",transition:"background .12s"}}>
      {icon}
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:14.5,fontWeight:on?800:600,color:T.txH,...ellipsis}}>{title}</div>
        {sub&&<div style={{fontSize:11.5,color:T.txD,marginTop:2,...ellipsis}}>{sub}</div>}
      </div>
      {on&&<span style={{display:"flex",color:accent,flexShrink:0}}>{I.chk}</span>}
    </button>;
  };
  const chip=(key,{s,label,col,count,on,onClick})=>(
    <button key={key} onClick={onClick} style={{display:"inline-flex",alignItems:"center",gap:7,padding:s?"4px 12px 4px 4px":"7px 12px",borderRadius:22,border:`1px solid ${on?accent:T.bd}`,background:on?`${accent}14`:T.bg2,cursor:"pointer",maxWidth:"100%",boxSizing:"border-box"}}>
      {s?<SpotBadge s={s} size={28} on={on}/>:<span style={{width:9,height:9,borderRadius:3,background:col||T.txD,flexShrink:0}}/>}
      <span style={{fontSize:13,fontWeight:700,color:T.txH,...ellipsis}}>{label}</span>
      {count!=null&&<span style={{fontSize:11.5,color:T.txD,flexShrink:0}}>{count}</span>}
    </button>
  );
  const section=(title,children)=>(
    <div style={{marginTop:16}}>
      <div style={{fontSize:11,fontWeight:800,color:T.txD,letterSpacing:".06em",padding:"0 4px 8px"}}>{title}</div>
      {children}
    </div>
  );
  const action=(key,{col,icon,label,onClick,disabled})=>(
    <button key={key} onClick={onClick} disabled={disabled} style={{display:"inline-flex",alignItems:"center",gap:6,padding:"8px 13px",borderRadius:20,border:`1px solid ${col}45`,background:`${col}12`,color:col,fontSize:12.5,fontWeight:700,cursor:disabled?"wait":"pointer",opacity:disabled?.6:1}}>
      <span style={{display:"flex"}}>{icon}</span>{label}
    </button>
  );

  const recent=getRecent().map(id=>NAV_SPOTS.find(s=>s.id===id)).filter(Boolean);
  const quick=getNavQuickRaw().map(id=>{
    if(id.startsWith("cat:")){const catId=id.slice(4);const cat=SPOT_CATS.find(c=>c.id===catId);return cat?{type:"cat",key:id,label:cat.label,count:NAV_SPOTS.filter(s=>s.cat===catId).length,go:()=>setOpenCat(catId)}:null;}
    if(id.startsWith("grp:")){const pfx=id.slice(4);const g=SPOT_GROUPS.find(x=>x.prefix===pfx);return g?{type:"grp",key:id,label:t(g.labelKey),col:g.col,count:NAV_SPOTS.filter(s=>s.id.startsWith(pfx+"_")).length,go:()=>pickGroup(pfx)}:null;}
    const s=NAV_SPOTS.find(x=>x.id===id);return s?{type:"spot",key:id,s}:null;
  }).filter(Boolean);
  const cats=SPOT_CATS.filter(c=>NAV_SPOTS.some(s=>s.cat===c.id));
  const byDistance=(a,b)=>{const da=distOf(a),db=distOf(b);return da!=null&&db!=null?da-db:a.label.localeCompare(b.label,"ja");};

  let body;
  if(searching){
    body=results.length?results.map((r,idx)=>{
      if(r.kind==="view")return row("view:"+r.view.id,{
        idx,title:hl(tourName(r.view,getLang())),sub:"3D · "+t("navi.stroll"),
        icon:<span style={{display:"flex",width:34,height:34,borderRadius:11,alignItems:"center",justifyContent:"center",background:accent,color:"#fff"}}>{WALK_ICON}</span>,
        onClick:()=>choose(r)
      });
      if(r.kind==="group")return row(`g:${r.g.prefix}`,{idx,title:hl(t(r.g.labelKey)),sub:mode==="search"?t("navi.itemsCount",{n:r.count}):t("navi.nearestPick"),icon:<GroupBadge col={r.g.col}/>,onClick:()=>pickGroup(r.g.prefix)});
      const on=r.s.id===value;
      return row(`${r.kind}:${r.s.id}`,{idx,title:r.kind==="room"?r.s.label:hl(r.s.label),sub:subOf(r.s,r.kind==="room"?t("navi.roomIn",{room:r.room}):null),on,icon:<SpotBadge s={r.s} on={on}/>,onClick:()=>choose(r)});
    }):<div style={{padding:"36px 12px",textAlign:"center"}}>
      <div style={{fontSize:14,fontWeight:700,color:T.txH}}>{t("navi.notFound")}</div>
      <div style={{fontSize:12,color:T.txD,marginTop:6}}>{t("navi.searchHint")}</div>
    </div>;
  }else if(openCat){
    const catGroups=SPOT_GROUPS.filter(g=>NAV_SPOTS.some(s=>s.cat===openCat&&s.id.startsWith(g.prefix+"_")));
    const catSpots=NAV_SPOTS.filter(s=>s.cat===openCat&&!isGroupableSpot(s)).sort(byDistance);
    body=<>
      <button onClick={()=>setOpenCat(null)} style={{display:"flex",alignItems:"center",gap:6,padding:"8px 6px",border:"none",background:"transparent",cursor:"pointer",color:T.txH,fontSize:15,fontWeight:800}}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        {catLabelOf(openCat)}
        <span style={{fontSize:12,fontWeight:600,color:T.txD}}>{t("navi.itemsCount",{n:catSpots.length+catGroups.length})}</span>
      </button>
      {catGroups.map(g=>row(g.prefix,{title:t(g.labelKey),sub:mode==="search"?t("navi.itemsCount",{n:NAV_SPOTS.filter(s=>s.id.startsWith(g.prefix+"_")).length}):t("navi.nearestPick"),icon:<GroupBadge col={g.col}/>,onClick:()=>pickGroup(g.prefix)}))}
      {catSpots.map(s=>{const on=s.id===value;return row(s.id,{title:s.label,sub:subOf(s),on,icon:<SpotBadge s={s} on={on}/>,onClick:()=>pick(s)});})}
    </>;
  }else{
    body=<>
      {mode!=="search"&&(onGps||onPickOnMap||(value&&onClear))&&<div style={{display:"flex",flexWrap:"wrap",gap:8,padding:"4px 2px 0"}}>
        {onGps&&action("gps",{col:ROUTE_COL,disabled:gpsLoading,onClick:onGps,label:gpsLoading?t("navi.locating"):t("navi.currentLocation"),icon:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/><circle cx="12" cy="12" r="8"/></svg>})}
        {onPickOnMap&&action("map",{col:T.tx,onClick:onPickOnMap,label:t("navi.pickOnMap"),icon:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>})}
        {value&&onClear&&action("clear",{col:T.red,onClick:onClear,label:t("navi.clearSelection"),icon:<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>})}
      </div>}
      {mode!=="origin"&&nextCls&&nextClsSpot&&section(t(nextCls.st==="now"?"navi.nowClass":"navi.nextClass"),
        <button onClick={()=>pick(nextClsSpot)} style={{width:"100%",display:"flex",alignItems:"center",gap:12,padding:"10px 12px",borderRadius:14,border:`1px solid ${accent}40`,background:`${accent}10`,cursor:"pointer",textAlign:"left",boxSizing:"border-box"}}>
          <div style={{width:36,height:36,borderRadius:11,background:`${accent}22`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:11.5,fontWeight:800,color:accent}}>{nextCls.pd.l} {hm(nextCls.pd.s)}〜</div>
            <div style={{fontSize:14.5,fontWeight:800,color:T.txH,marginTop:1,...ellipsis}}>{nextCls.co.name}</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:3,flexShrink:0,fontSize:12.5,fontWeight:800,color:T.txH}}>
            {nextClsSpot.label.replace(/・.*$/,"")}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
        </button>
      )}
      {recent.length>0&&section(t("navi.recent"),
        <div style={{display:"flex",flexWrap:"wrap",gap:8}}>{recent.map(s=>chip(s.id,{s,label:s.label.replace(/・.*$/,""),on:s.id===value,onClick:()=>pick(s)}))}</div>
      )}
      {section(t("navi.frequentlyUsed"),
        <div style={{display:"flex",flexWrap:"wrap",gap:8}}>{quick.map(it=>it.type==="spot"
          ?chip(it.key,{s:it.s,label:it.s.label.replace(/・.*$/,""),on:it.s.id===value,onClick:()=>pick(it.s)})
          :chip(it.key,{label:it.label,col:it.col,count:it.count,onClick:it.go}))}</div>
      )}
      {section(t("navi.browseByArea"),
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          {cats.map(c=><button key={c.id} onClick={()=>setOpenCat(c.id)} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:6,padding:"12px 12px 12px 14px",borderRadius:14,border:`1px solid ${T.bd}`,background:T.bg2,cursor:"pointer",textAlign:"left",minWidth:0}}>
            <span style={{fontSize:13.5,fontWeight:700,color:T.txH,...ellipsis}}>{c.label}</span>
            <span style={{display:"flex",alignItems:"center",gap:2,fontSize:12,color:T.txD,flexShrink:0}}>{NAV_SPOTS.filter(s=>s.cat===c.id).length}<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg></span>
          </button>)}
        </div>
      )}
    </>;
  }

  return <>
    <div onClick={onClose} style={{position:"absolute",inset:0,zIndex:1000,background:mob?"rgba(10,20,30,.2)":"transparent"}}/>
    <div onMouseDown={e=>e.stopPropagation()} onDoubleClick={e=>e.stopPropagation()} onKeyDown={e=>e.stopPropagation()} onKeyUp={e=>e.stopPropagation()} className={LK?"lk mapg":undefined} style={{...(LK?{"--map-face":`${T.bg2}f2`}:null),position:"absolute",top:mob?fromTop(10):14,left:mob?(LK?12:10):14,right:mob?(LK?12:10):"auto",bottom:mob?fromLow(LK?12:10):"auto",width:mob?"auto":440,maxHeight:mob?undefined:"calc(100% - 28px)",zIndex:1001,display:"flex",flexDirection:"column",background:T.bg2,borderRadius:22,border:`1px solid ${T.bdL}`,boxShadow:"0 28px 60px -24px rgba(0,0,0,.55), 0 2px 8px rgba(0,0,0,.12)",overflow:"hidden",animation:"navPickerIn .18s ease-out"}}>
      <div style={{display:"flex",alignItems:"center",gap:4,padding:"10px 12px 10px 6px",borderBottom:`1px solid ${T.bd}`,flexShrink:0}}>
        <button onClick={onClose} aria-label={t("common.back")} style={{width:38,height:38,borderRadius:19,border:"none",background:"transparent",color:T.tx,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",flexShrink:0}}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <div style={{flex:1,position:"relative",minWidth:0}}>
          <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",display:"flex",color:T.txD,pointerEvents:"none"}}>
            {mode==="origin"
              ?<span style={{width:12,height:12,borderRadius:6,border:`2.5px solid ${T.txD}`,boxSizing:"border-box"}}/>
              :mode==="destination"
                ?<svg width="16" height="16" viewBox="0 0 24 24" fill={accent}><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>
                :I.search}
          </span>
          <input ref={inputRef} autoFocus value={q} onChange={e=>{setQ(e.target.value);if(openCat)setOpenCat(null);}} onKeyDown={onKey} placeholder={placeholder} enterKeyHint="search" autoComplete="off" spellCheck={false}
            style={{width:"100%",padding:"11px 38px 11px 38px",borderRadius:LK?22:14,border:LK?"none":`1.5px solid ${accent}`,background:T.bg3,color:T.txH,fontSize:mob?16:15,outline:"none",boxSizing:"border-box"}}/>
          {q&&<button onClick={()=>{setQ("");inputRef.current?.focus();}} aria-label={t("navi.clearSelection")} style={{position:"absolute",right:7,top:"50%",transform:"translateY(-50%)",width:26,height:26,borderRadius:13,border:"none",background:T.bg4,color:T.tx,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",padding:0}}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>}
        </div>
      </div>
      <div ref={listRef} style={{flex:mob?1:"0 1 auto",overflowY:"auto",padding:"6px 10px 16px",WebkitOverflowScrolling:"touch",maxHeight:mob?undefined:560,overscrollBehavior:"contain"}}>
        {body}
      </div>
    </div>
  </>;
};

/* ── ルート線（白い縁取り＋青い線＋流れる点） ── */
const drawRouteLine=(L,map,latlngs)=>{
  const casing=L.polyline(latlngs,{color:"#ffffff",weight:12,opacity:0.95,lineCap:"round",lineJoin:"round",interactive:false}).addTo(map);
  const line=L.polyline(latlngs,{color:ROUTE_COL,weight:6.5,opacity:1,lineCap:"round",lineJoin:"round",interactive:false}).addTo(map);
  const flow=L.polyline(latlngs,{color:"#ffffff",weight:2.6,opacity:0.95,lineCap:"round",dashArray:"0.1 16",className:"nav-route-flow",interactive:false}).addTo(map);
  // GPS更新で描き直しても流れが途切れないよう、アニメーションの位相を時刻に合わせる
  const el=flow.getElement?.();
  if(el)el.style.animationDelay=`-${Math.round(performance.now()%800)}ms`;
  return [casing,line,flow];
};
// ルートが新しく出たときに、出発地から線を引いていく
const drawRouteIn=(map,lines)=>{
  let done=false;
  const run=()=>{
    if(done)return;
    done=true;
    lines.forEach(l=>{
      const el=l.getElement?.();
      if(!el||!el.getTotalLength)return;
      const len=el.getTotalLength();
      el.style.transition="none";
      el.style.strokeDasharray=`${len} ${len}`;
      el.style.strokeDashoffset=`${len}`;
      el.getBoundingClientRect();
      el.style.transition="stroke-dashoffset .9s cubic-bezier(.65,0,.35,1)";
      el.style.strokeDashoffset="0";
      setTimeout(()=>{el.style.transition="";el.style.strokeDasharray="";el.style.strokeDashoffset="";},1000);
    });
  };
  map.once("moveend",run);
  setTimeout(run,400);
};

/* ── NavigationView ── */
export const NavigationView=({mob,campusMenu=null,back=null,initialDest,initialOrig,onDestUsed,qDataAll})=>{
  const leafletReady=useLeaflet();
  const mapRef=useRef(null);
  const mapInst=useRef(null);
  const layersRef=useRef([]);
  const overlayRef=useRef(null);
  // 地図の見た目: "illust"（イラスト地図・既定）| "photo"（航空写真）
  const [basemap,setBasemap]=useState(()=>{try{return localStorage.getItem("navBasemap")==="photo"?"photo":"illust";}catch{return "illust";}});
  const [bmData,setBmData]=useState(null);
  const [features3d,setFeatures3d]=useState(null); // 3D表示に手で足した構造物（壁・坂・橋・通り抜け）
  const [bmVersion,setBmVersion]=useState(0); // イラスト地図を作り直したら増やす（マーカーの描き直し用）
  const [outOfRegion,setOutOfRegion]=useState(false);
  // 3D表示（MapLibre GL。イラスト地図と同じデータで建物を立ち上げる）。使えない端末では 2D のまま
  const [streetView] = useState(() => typeof window !== "undefined" && linkedStreetView(window.location.search));
  const [tourLink] = useState(() => typeof window !== "undefined" && !streetView && !initialDest ? linkedTour(window.location.search) : null);
  const [view3d,setView3d]=useState(()=>{try{return !!(tourLink || streetView || localStorage.getItem("navView3d")==="1")&&hasWebGL();}catch{return false;}});
  const [tour,setTour] = useState(tourLink?.tour || null);
  const [walking3d,setWalking3d] = useState(false);
  const [renderStage,setRenderStage] = useState("stage");
  const [mapAttempt,setMapAttempt] = useState(0);
  const [nameMode,setNameMode] = useState(()=>{
    try { const mode=localStorage.getItem("cb3Names"); if (["auto","landmarks","all","off"].includes(mode)) return mode; }
    catch { /* private window */ }
    return "auto";
  });
  const pickNames = mode => {
    setNameMode(mode);
    try { localStorage.setItem("cb3Names",mode); } catch { /* private window */ }
  };
  const [trainXray,setTrainXray]=useState(()=>{
    try{return localStorage.getItem("cb3TrainXray")==="1";}catch{return false;}
  });
  const pickXray=on=>{
    setTrainXray(on);
    try {localStorage.setItem("cb3TrainXray",on?"1":"0");} catch { /* private window */ }
  };
  const linkOpened=useRef(!!tourLink);
  const map3dKey = `${isDarkColor(T.bg)?"d":"l"}${T.accent}/${mapAttempt}`;
  const [readyMapKey,setReadyMapKey]=useState(null);
  useEffect(()=>{
    setRenderStage("stage");
    setWalking3d(false);
    if (!view3d) {setReadyMapKey(null);setTour(null);setSlipOpen(false);}
  },[view3d,map3dKey]);
  useEffect(()=>{
    if (!tourLink || tourLink.time == null || !view3d) return;
    const prev=worldClock();
    setWorldClock({time:tourLink.time,speed:1});
    return ()=>{
      if (worldClock().mode!=="set") return;
      if (prev.mode==="slip") slipTo(prev.day);
      else if (prev.mode==="set") setWorldClock(prev);
      else worldLive();
    };
  },[tourLink,view3d]);
  // 3D の見え方：時刻に合わせる（auto）・昼・夕方・夜。いまの昼・夕方・夜はアイコンに出す
  const [look3d,setLook3d]=useState(()=>{if(streetView?.shop)return "day";try{const v=localStorage.getItem("cb3Look");return LOOK_MODES.includes(v)?v:"auto";}catch{return "auto";}});
  const [lookPhase3d,setLookPhase3d]=useState("day");
  const [weather3d,setWeather3d]=useState(()=>typeof window==="undefined"?"":linkedWeather(window.location.search));
  // 3D の詳細モード（建物の中を見る。階のある建物だけ）
  const [detail3d,setDetail3d]=useState(()=>{try{return localStorage.getItem("cb3Detail")==="1";}catch{return false;}});
  const toggleDetail3d=()=>{const n=!detail3d;setDetail3d(n);try{localStorage.setItem("cb3Detail",n?"1":"0");}catch{}};
  const [lookNote,setLookNote]=useState(null);
  const lookNoteTimer=useRef(0);
  // 見え方を選ぶ（2026-11-25 整理：「表示」の枠の中のボタン。前は押すたびに順に変わるボタン）
  const pickLook3d=(next)=>{
    if (worldClock().mode==="set") worldLive();
    setLook3d(next);
    try{localStorage.setItem("cb3Look",next);}catch{}
    clearTimeout(lookNoteTimer.current);
    setLookNote(next);
    lookNoteTimer.current=setTimeout(()=>setLookNote(null),1800);
  };
  useEffect(()=>()=>clearTimeout(lookNoteTimer.current),[]);
  // タイムスリップ（3D の世界の時計の日付だけを過去の日に。日付のついた構造物＝正門の門柱・銘板・前の道などが切り替わる）。覚えない（開き直すと今）
  const [slip3d,setSlip3d]=useState(()=>slipDay());
  const [slipOpen,setSlipOpen]=useState(false);
  const [slipNote,setSlipNote]=useState(null);
  const slipNoteTimer=useRef(0);
  useEffect(()=>{const off=onWorldClock(()=>setSlip3d(slipDay()));return()=>{off();clearTimeout(slipNoteTimer.current);};},[]);
  const hasEras3d=useMemo(()=>!!features3d?.some(f=>f.from||f.until),[features3d]);
  // 構造物の作り直しが重い（数秒かかる端末もある）ので、先に枠を閉じてお知らせを描いてから世界の時計を変える。
  // お知らせは作り直した絵が出てから 2.2 秒で消す（作り直しのあいだにタイマーが切れないように、次のコマを待ってから数える）
  const pickSlip=(era)=>{
    setSlipOpen(false);
    clearTimeout(slipNoteTimer.current);
    setSlipNote(era.id);
    slipNoteTimer.current=setTimeout(()=>{
      if(era.day)slipTo(era.day);else worldLive();
      requestAnimationFrame(()=>requestAnimationFrame(()=>{slipNoteTimer.current=setTimeout(()=>setSlipNote(null),2200);}));
    },80);
  };
  const view3dRef=useRef(view3d);
  const map3dRef=useRef(null);
  const mapLibre=useMapLibre(view3d);
  const [notice3d,setNotice3d]=useState(false); // 「この端末では3D表示を使えません」
  const photoLayersRef=useRef([]);
  const basemapRef=useRef(null);
  const spotTapRef=useRef(null);
  const animatedDestRef=useRef(null);
  const gpsMarkerRef=useRef(null);
  const gpsCircleRef=useRef(null);
  const {origin,setOrigin,destination,setDestination,route,graph,swap,gpsOriginPos,setGpsOriginPos,
    avoidStairs,setAvoidStairs,entrance,setEntrance}=useNavigation();
  const [previewFor,setPreviewFor]=useState(null);
  const [visitPlace,setVisitPlace]=useState(null);
  const [selectMode,setSelectMode]=useState(null);
  const [panelMin,setPanelMin]=useState(false);
  const [searchMin,setSearchMin]=useState(true);
  const [navPhase,setNavPhase]=useState(initialDest?"route":"search"); // "search" | "group" | "detail" | "route"
  const [spotGroup,setSpotGroup]=useState(null); // e.g. "bench", "park"
  const [gpsPos,setGpsPos]=useState(null);
  const [gpsLoading,setGpsLoading]=useState(false);
  // 案内モード（GPS追従+コンパス）
  const [guiding,setGuiding]=useState(false);
  // 向き（コンパス or 歩いている方向）。向きが変わるたびに画面全体を描き直さないよう ref で持ち、地図へ直接反映する
  const headingRef=useRef(null);
  const courseAtRef=useRef(0);   // GPSの進行方位を最後に使った時刻（歩いている間はコンパスより優先）
  const viewRafRef=useRef(0);
  const [northUp,setNorthUp]=useState(false); // 案内中に「北を上」に固定するか（既定は進行方向が上）
  const northUpRef=useRef(false);
  useEffect(()=>{northUpRef.current=northUp;},[northUp]);
  const [mapRotated,setMapRotated]=useState(false); // 方位ボタンを出すか
  const compassNeedleRef=useRef(null);
  // 方位ボタンの針と、ボタンを出すか。deg は北が画面上で時計回りに何度回っているか（2D と 3D の両方から呼ぶ）
  const syncCompass=useCallback((deg)=>{
    if(compassNeedleRef.current)compassNeedleRef.current.style.transform=`rotate(${deg}deg)`;
    const rotated=Math.abs(angDiff(deg,0))>1;
    setMapRotated(prev=>prev===rotated?prev:rotated);
  },[]);
  // ナビの進み具合
  const progressRef=useRef({meta:null,idx:0,t:0});
  const [progress,setProgress]=useState(null); // {along, remaining, total, dist}
  const [arrived,setArrived]=useState(null);   // 到着した目的地（到着カード用）
  const [rerouteMsg,setRerouteMsg]=useState(false);
  const rerouteTimerRef=useRef(0);
  const offRouteCountRef=useRef(0);
  const lastRerouteRef=useRef(0);
  const basemapModeRef=useRef("illust");
  const watchIdRef=useRef(null);
  const prevGpsRef=useRef(null);
  // 新しい位置を、いまの推定と精度で混ぜる（緯度・経度それぞれに1次元のカルマンフィルタ）。精度の悪い位置で良い推定を引っぱらず、
  // 精度の良い位置が来たらすぐそちらへ寄る。前の推定から誤差の3倍より離れたら、混ぜずに乗り換える（歩いて移動した・前がおおまかな位置だった）
  const fuseGps=(lat,lng,accuracy)=>{
    const now=Date.now(),prev=prevGpsRef.current,a=Math.max(3,accuracy||50);
    let next={lat,lng,acc:a,t:now};
    if(prev){
      const dt=Math.max(0,(now-prev.t)/1000);
      const pv=prev.acc*prev.acc+(5*dt)**2; // 歩いたり走ったりで動けるぶん（5m/秒）、前の推定の誤差を広げる
      const mv=a*a;
      if(haversineNav(prev.lat,prev.lng,lat,lng)<=3*Math.max(Math.sqrt(pv),a)){
        const k=pv/(pv+mv);
        next={lat:prev.lat+k*(lat-prev.lat),lng:prev.lng+k*(lng-prev.lng),acc:Math.sqrt(pv*mv/(pv+mv)),t:now};
      }
    }
    prevGpsRef.current=next;
    return next;
  };
  const routeCoordsRef=useRef(null);
  const initialBearingRef=useRef(null);
  const compassPermRef=useRef(false); // コンパス権限取得済みか
  const guidingOriginRef=useRef(null); // 案内開始時の出発地点（固定表示用）
  // 自動追従モード（案内中にユーザーがドラッグしたらfalse）
  const [following,setFollowing]=useState(true);
  const followingRef=useRef(true);
  useEffect(()=>{followingRef.current=following;},[following]);
  const guidingRef=useRef(false);
  useEffect(()=>{guidingRef.current=guiding;},[guiding]);
  // 出発地がGPS（現在地）由来かどうか
  const [originFromGps,setOriginFromGps]=useState(false);
  const gpsCenteredRef=useRef(false);
  const fittedGroupRef=useRef(null);
  const fittedDetailRef=useRef(null);
  const fittedRouteRef=useRef(null);

  // 位置情報の利用同意。地図を開いた瞬間にOSの許可ダイアログを出さず、用途を説明してから求める。
  // 位置は端末内の地図表示・ルート案内にのみ使い、このビューからサーバーへは送信しない。
  const [locConsent,setLocConsent]=useState(()=>{try{return localStorage.getItem("mapLocConsent");}catch{return null;}}); // "granted" | "declined" | null
  const [locDenied,setLocDenied]=useState(false);   // OS/ブラウザ側でブロックされている
  const [locDeniedMsg,setLocDeniedMsg]=useState(false); // ユーザー操作で取得を試みて拒否された
  const [pageVisible,setPageVisible]=useState(()=>typeof document==="undefined"||document.visibilityState!=="hidden");
  const saveLocConsent=(v)=>{setLocConsent(v);try{localStorage.setItem("mapLocConsent",v);}catch{}};
  useEffect(()=>{
    // すでにOS側で許可済みなら説明は省略、ブロック済みなら案内を出さない
    if(locConsent||!navigator.permissions?.query)return;
    navigator.permissions.query({name:"geolocation"}).then(p=>{
      if(p.state==="granted")saveLocConsent("granted");
      else if(p.state==="denied")setLocDenied(true);
    }).catch(()=>{});
  },[]);// eslint-disable-line react-hooks/exhaustive-deps
  // バックグラウンド中はGPSを止めて電池消費を抑える
  useEffect(()=>{
    const on=()=>setPageVisible(document.visibilityState!=="hidden");
    document.addEventListener("visibilitychange",on);
    return()=>document.removeEventListener("visibilitychange",on);
  },[]);
  const onGeoOk=()=>{if(locConsent!=="granted")saveLocConsent("granted");setLocDenied(false);setLocDeniedMsg(false);};
  const onGeoErr=(err,userInitiated)=>{if(err?.code===1){setLocDenied(true);if(userInitiated)setLocDeniedMsg(true);}};
  const requestLocation=()=>{
    if(!navigator.geolocation)return;
    navigator.geolocation.getCurrentPosition(onGeoOk,(e)=>onGeoErr(e,true),{enableHighAccuracy:true,timeout:10000,maximumAge:30000});
  };

  // マップ表示用の常時GPS更新（案内中はstartWatchが担当するのでスキップ）
  // 同意済みかつ画面表示中のときだけ動かす
  useEffect(()=>{
    if(guiding||!navigator.geolocation||locConsent!=="granted"||!pageVisible)return;
    const id=navigator.geolocation.watchPosition(
      (pos)=>{
        const {latitude:rawLat,longitude:rawLng,accuracy}=pos.coords;
        const {lat,lng}=fuseGps(rawLat,rawLng,accuracy);
        setGpsPos({lat,lng,accuracy});
        // 初回GPS取得時にマップを現在地へ移動（イラスト地図で描いていない場所なら、キャンパスの表示のまま）
        if(!gpsCenteredRef.current&&mapInst.current&&!linkOpened.current&&navPhaseRef.current==="search"){
          gpsCenteredRef.current=true;
          if(basemapModeRef.current!=="illust"||inCampusArea(lat,lng))mapInst.current.flyTo([lat,lng],CAMPUS_ZOOM,{duration:0.6});
          if(inCampusArea(lat,lng))map3dRef.current?.flyTo(lat,lng,CAMPUS_ZOOM);
        }
      },
      (e)=>onGeoErr(e,false),
      {enableHighAccuracy:true,timeout:10000,maximumAge:2000}
    );
    return ()=>{navigator.geolocation.clearWatch(id);prevGpsRef.current=null;};
  },[guiding,locConsent,pageVisible]);// eslint-disable-line react-hooks/exhaustive-deps

  // ルート座標をrefに同期（watchPositionコールバック内で参照するため）
  useEffect(()=>{routeCoordsRef.current=route?.coords||null;},[route]);

  // 地図の向き・現在地の矢印を、いまの向きに合わせる（requestAnimationFrame で1フレームに1回だけ）
  const applyView=useCallback(()=>{
    viewRafRef.current=0;
    // 3D表示へは「上にする方位」と矢印の向きだけ渡す（追従のカメラは 3D 側が毎フレーム寄せる）
    map3dRef.current?.setHeading(guidingRef.current&&followingRef.current?(headingRef.current??initialBearingRef.current):null,headingRef.current);
    const map=mapInst.current;
    if(!map||typeof map.setBearing!=="function")return;
    if(guidingRef.current&&followingRef.current){
      // leaflet-rotate の setBearing(θ) は地図を時計回りに θ 回す＝方位 -θ が画面の上になる
      const hd=headingRef.current??initialBearingRef.current;
      const target=northUpRef.current?0:hd!=null?-hd:null;
      if(target!=null){
        const cur=map.getBearing();
        const d=angDiff(target,cur);
        if(Math.abs(d)>0.4)map.setBearing(cur+d);
      }
    }
    const arrow=gpsMarkerRef.current?.getElement?.()?.querySelector(".gps-arrow");
    if(arrow){
      const hd=headingRef.current;
      if(hd!=null){arrow.style.display="block";arrow.style.transform=`translateX(-50%) rotate(${hd+map.getBearing()}deg)`;}
      else arrow.style.display="none";
    }
  },[]);
  const scheduleView=useCallback(()=>{if(!viewRafRef.current)viewRafRef.current=requestAnimationFrame(applyView);},[applyView]);
  useEffect(()=>()=>cancelAnimationFrame(viewRafRef.current),[]);
  // 新しい向きを取り込む（角度の平滑化つき）。source: "compass" | "course"（GPSの進行方位）
  const pushHeading=useCallback((h,source)=>{
    if(h==null||Number.isNaN(h))return;
    if(source==="compass"&&Date.now()-courseAtRef.current<4000)return; // 歩いている間はGPSの進行方位を優先
    const prev=headingRef.current;
    headingRef.current=prev==null?h:(prev+angDiff(h,prev)*(source==="course"?0.6:0.25)+360)%360;
    scheduleView();
  },[scheduleView]);


  // GPS位置からルートポリライン上の最短距離を求める
  const distToRoute=(lat,lng,coords)=>{
    if(!coords||coords.length===0)return Infinity;
    let minD=Infinity;
    for(let i=0;i<coords.length-1;i++){
      const c1=coords[i],c2=coords[i+1];
      const dx=c2.lat-c1.lat,dy=c2.lng-c1.lng;
      const lenSq=dx*dx+dy*dy;
      let t=lenSq===0?0:((lat-c1.lat)*dx+(lng-c1.lng)*dy)/lenSq;
      t=Math.max(0,Math.min(1,t));
      const d=haversineNav(lat,lng,c1.lat+t*dx,c1.lng+t*dy);
      if(d<minD)minD=d;
    }
    // 単一点の場合
    if(coords.length===1){
      minD=haversineNav(lat,lng,coords[0].lat,coords[0].lng);
    }
    return minD;
  };

  // GPS常時追従（案内中）
  const startWatch=useCallback(()=>{
    if(!navigator.geolocation||watchIdRef.current!=null)return;
    const id=navigator.geolocation.watchPosition(
      (pos)=>{
        const {latitude:rawLat,longitude:rawLng,accuracy,heading:course,speed}=pos.coords;
        const {lat,lng}=fuseGps(rawLat,rawLng,accuracy);
        setGpsPos({lat,lng,accuracy});
        // 歩いているときは GPS の進行方位を使う（建物の近くではコンパスが狂いやすい）
        if(course!=null&&!Number.isNaN(course)&&speed!=null&&speed>=0.8&&accuracy<=30){
          courseAtRef.current=Date.now();
          pushHeading(course,"course");
        }
        const rc=routeCoordsRef.current;
        if(rc&&rc.length>0){
          // ルートから外れたかの判定。GPSの精度が悪いときは判定しない。
          // しきい値は精度に合わせて20〜45m、2回続けて超えたときだけ再検索する（1回の飛びで経路が変わらないように）
          if(accuracy>60){offRouteCountRef.current=0;return;}
          const th=Math.min(45,Math.max(20,accuracy*1.5));
          offRouteCountRef.current=distToRoute(lat,lng,rc)>th?offRouteCountRef.current+1:0;
          if(offRouteCountRef.current>=2&&Date.now()-lastRerouteRef.current>8000){
            offRouteCountRef.current=0;
            lastRerouteRef.current=Date.now();
            setOrigin("__gps__");setGpsOriginPos({lat,lng});setOriginFromGps(true);
            setRerouteMsg(true);
            clearTimeout(rerouteTimerRef.current);
            rerouteTimerRef.current=setTimeout(()=>setRerouteMsg(false),3000);
          }
        }else{
          // ルート未設定時は従来通り（出発地の初期設定用）
          setOrigin("__gps__");setGpsOriginPos({lat,lng});setOriginFromGps(true);
        }
      },
      (e)=>onGeoErr(e,true),
      {enableHighAccuracy:true,timeout:10000,maximumAge:2000}
    );
    watchIdRef.current=id;
  },[setOrigin,pushHeading]);
  const stopWatch=useCallback(()=>{
    if(watchIdRef.current!=null){navigator.geolocation.clearWatch(watchIdRef.current);watchIdRef.current=null;}
  },[]);
  useEffect(()=>()=>stopWatch(),[]);

  // コンパス（向いている方向）。権限はstartGuiding内（ユーザー操作の中）で取得済み
  useEffect(()=>{
    if(!guiding){headingRef.current=null;return;}
    if(!compassPermRef.current)return;
    let gotAbsolute=false; // 絶対方向イベントを受信済みか
    // 横持ちのときは画面の上方向に合わせて補正する
    const screenAngle=()=>{const a=window.screen?.orientation?.angle;return typeof a==="number"?a:(typeof window.orientation==="number"?window.orientation:0);};
    const toHeading=(e,absolute)=>{
      let h=null;
      if(e.webkitCompassHeading!=null)h=e.webkitCompassHeading;
      else if(e.alpha!=null&&absolute)h=(360-e.alpha)%360;
      return h==null?null:(h+screenAngle()+360)%360;
    };
    // 絶対方向ハンドラ（deviceorientationabsolute / iOS の webkitCompassHeading）
    const absHandler=(e)=>{
      const h=toHeading(e,e.absolute||e.type==="deviceorientationabsolute");
      if(h==null)return;
      gotAbsolute=true;
      pushHeading(h,"compass");
    };
    // フォールバック: 通常のdeviceorientation（絶対方向が取れない場合のみ使用）
    const fallbackHandler=(e)=>{
      if(gotAbsolute)return;
      const h=toHeading(e,true);
      if(h!=null)pushHeading(h,"compass");
    };
    const hasAbsoluteEvent=typeof window.DeviceOrientationAbsoluteEvent!=="undefined";
    if(hasAbsoluteEvent)window.addEventListener("deviceorientationabsolute",absHandler,true);
    // iOS: webkitCompassHeadingはdeviceorientationイベント内で取得
    // Android: absoluteイベントがない端末のフォールバック
    window.addEventListener("deviceorientation",hasAbsoluteEvent?fallbackHandler:absHandler,true);
    return()=>{
      if(hasAbsoluteEvent)window.removeEventListener("deviceorientationabsolute",absHandler,true);
      window.removeEventListener("deviceorientation",hasAbsoluteEvent?fallbackHandler:absHandler,true);
    };
  },[guiding,pushHeading]);

  // 案内中は現在地を追いかける。ズームはユーザーが変えたものをそのまま使う（開始時だけ18に寄る）
  useEffect(()=>{
    if(guiding&&following&&gpsPos&&mapInst.current)followTo(mapInst.current,[gpsPos.lat,gpsPos.lng]);
  },[guiding,following,gpsPos]);

  // 案内の開始・終了、追従の切り替え、北固定の切り替えで地図の向きを合わせ直す
  useEffect(()=>{
    const map=mapInst.current;
    if(!map||typeof map.setBearing!=="function")return;
    if(!guiding)map.setBearing(0);
    scheduleView();
  },[guiding,following,northUp,scheduleView]);

  // 案内中は画面を消さない（消えるとGPSも止まる）。戻ってきたら取り直す
  useEffect(()=>{
    if(!guiding||typeof navigator==="undefined"||!navigator.wakeLock)return;
    let lock=null;
    let done=false;
    const acquire=()=>{navigator.wakeLock.request("screen").then(l=>{if(done){l.release().catch(()=>{});return;}lock=l;l.addEventListener?.("release",()=>{lock=null;});}).catch(()=>{});};
    const onVis=()=>{if(document.visibilityState==="visible"&&!lock&&!done)acquire();};
    acquire();
    document.addEventListener("visibilitychange",onVis);
    return()=>{done=true;document.removeEventListener("visibilitychange",onVis);lock?.release?.().catch(()=>{});};
  },[guiding]);

  // 案内開始/終了
  const startGuiding=useCallback(()=>{
    const doStart=()=>{
      setGuiding(true);
      setFollowing(true);
      setNorthUp(false);
      setArrived(null);
      guidingRef.current=true;
      followingRef.current=true;
      northUpRef.current=false;
      offRouteCountRef.current=0;
      gpsCenteredRef.current=true; // 案内中は追従するので、あとから「最初の現在地」へ寄り直さない
      setPanelMin(true);
      startWatch();
      // 出発地点を固定保存（マーカー表示用、案内中に動かない）
      const origSpot=routeCoordsRef.current?.[0] || (origin==="__gps__"?gpsOriginPos:NAV_SPOTS.find(s=>s.id===origin));
      if(origSpot)guidingOriginRef.current={lat:origSpot.lat,lng:origSpot.lng};
      // 向きのデータが来るまでは「最初に歩く方向」（ルートの先頭から約20m先）を上にする
      const rc=routeCoordsRef.current;
      const destSpot=NAV_SPOTS.find(s=>s.id===destination);
      let b=null;
      if(rc&&rc.length>1){
        let acc=0;
        let target=rc[rc.length-1];
        for(let i=1;i<rc.length;i++){acc+=haversineNav(rc[i-1].lat,rc[i-1].lng,rc[i].lat,rc[i].lng);if(acc>=20){target=rc[i];break;}}
        b=bearingNav(rc[0].lat,rc[0].lng,target.lat,target.lng);
      }else if(origSpot&&destSpot){
        b=bearingNav(origSpot.lat,origSpot.lng,destSpot.lat,destSpot.lng);
      }
      initialBearingRef.current=b;
      // 現在地に寄る（向きを先に合わせてから）
      applyView();
      const map=mapInst.current;
      if(gpsPos&&map){
        followTo(map,[gpsPos.lat,gpsPos.lng],Math.max(map.getZoom(),18));
      }else if(map){
        navigator.geolocation?.getCurrentPosition((pos)=>{
          const {latitude:rawLat,longitude:rawLng,accuracy}=pos.coords;
          const {lat,lng}=fuseGps(rawLat,rawLng,accuracy);
          setGpsPos({lat,lng,accuracy});
          if(mapInst.current)followTo(mapInst.current,[lat,lng],Math.max(mapInst.current.getZoom(),18));
        },()=>{},{enableHighAccuracy:true,timeout:10000});
      }
    };
    // iOSではユーザージェスチャー内でコンパス権限を取得する必要がある
    if(typeof DeviceOrientationEvent!=="undefined"&&typeof DeviceOrientationEvent.requestPermission==="function"){
      DeviceOrientationEvent.requestPermission().then(r=>{
        compassPermRef.current=r==="granted";
        doStart();
      }).catch(()=>{compassPermRef.current=false;doStart();});
    }else{
      compassPermRef.current=true;
      doStart();
    }
  },[startWatch,applyView,gpsPos,gpsOriginPos,origin,destination]);
  const stopGuiding=useCallback(()=>{
    setGuiding(false);
    setFollowing(true);
    setNorthUp(false);
    setProgress(null);
    stopWatch();
    initialBearingRef.current=null;
    guidingOriginRef.current=null;
    offRouteCountRef.current=0;
  },[stopWatch]);

  // 現在地に戻る（自動追従再開）
  const reCenter=useCallback(()=>{
    setFollowing(true);
    followingRef.current=true;
    if(gpsPos&&mapInst.current){
      followTo(mapInst.current,[gpsPos.lat,gpsPos.lng],Math.max(mapInst.current.getZoom(),17.5));
      applyView();
    }
  },[gpsPos,applyView]);

  // ナビの進み具合（残り距離）と到着判定
  const routeMeta=useMemo(()=>buildRouteMeta(route?.coords),[route]);
  useEffect(()=>{
    if(!guiding||!gpsPos||!routeMeta)return;
    if(progressRef.current.meta!==routeMeta)progressRef.current={meta:routeMeta,idx:0,t:0};
    const pr=projectOnRoute(routeMeta,gpsPos,progressRef.current.idx);
    progressRef.current={meta:routeMeta,idx:pr.idx,t:pr.t};
    const remaining=Math.max(0,routeMeta.total-pr.along);
    setProgress({along:pr.along,remaining,total:routeMeta.total,dist:pr.dist});
    // 到着: 残りわずか・目的地のすぐそば・目的地の建物の中のいずれか。
    // 出発直後に建物の中にいて誤判定しないよう、半分以上進んでいるか残り40m以内のときだけ
    const dest=NAV_SPOTS.find(s=>s.id===destination);
    if(!dest)return;
    const poly=AREAS[dest.id];
    const inside=!!(poly&&poly.length>=3&&pointInPolyNav(gpsPos.lat,gpsPos.lng,poly));
    const near=remaining<=Math.max(12,Math.min(gpsPos.accuracy||0,25))||haversineNav(gpsPos.lat,gpsPos.lng,dest.lat,dest.lng)<=20||inside;
    if(near&&(pr.along>=routeMeta.total*0.5||remaining<=40)){
      setArrived({spot:dest});
      try{navigator.vibrate?.([80,60,80]);}catch{/* 振動非対応 */}
      stopGuiding();
    }
  },[guiding,gpsPos,routeMeta,destination,stopGuiding]);
  // 到着カードはしばらくしたら消す
  useEffect(()=>{
    if(!arrived)return;
    const id=setTimeout(()=>setArrived(null),12000);
    return()=>clearTimeout(id);
  },[arrived]);

  const getGpsOrigin=useCallback(()=>{
    if(!navigator.geolocation)return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos)=>{
        const {latitude:rawLat,longitude:rawLng,accuracy}=pos.coords;
        const {lat,lng}=fuseGps(rawLat,rawLng,accuracy);
        setGpsPos({lat,lng,accuracy});
        setOrigin("__gps__");setGpsOriginPos({lat,lng});setOriginFromGps(true);
        setGpsLoading(false);onGeoOk();
      },
      (e)=>{setGpsLoading(false);onGeoErr(e,true);},
      {enableHighAccuracy:true,timeout:10000,maximumAge:30000}
    );
  },[setOrigin,setGpsOriginPos,locConsent]);// eslint-disable-line react-hooks/exhaustive-deps

  // Accept initial origin+destination from external navigation (e.g. TTView/HomeView building click)
  useEffect(()=>{
    if(initialDest){
      if(initialOrig){
        setOrigin(initialOrig);
        setNavPhase("route");
      } else {
        setNavPhase("route");
        if(locConsent==="granted"&&navigator.geolocation){
          setGpsLoading(true);
          navigator.geolocation.getCurrentPosition(
            pos=>{
              const {latitude,longitude,accuracy}=pos.coords;
              const {lat,lng}=fuseGps(latitude,longitude,accuracy);
              setGpsPos({lat,lng,accuracy});
              const ns=findNearestNavSpot(lat,lng);
              if(ns&&ns.distance<1500&&!originRef.current&&navPhaseRef.current==="route"){
                setOrigin("__gps__");setGpsOriginPos({lat,lng});setOriginFromGps(true);
              }
              setGpsLoading(false);
            },
            ()=>setGpsLoading(false),
            {enableHighAccuracy:true,timeout:10000,maximumAge:30000}
          );
        }else{
          setOrigin(initialDest==="eki"?"gate_main":"eki");setGpsOriginPos(null);setOriginFromGps(false);
        }
      }
      setDestination(initialDest);
      onDestUsed?.();
    }
  },[initialDest]);

  // init map
  useEffect(()=>{
    if(!leafletReady||!mapRef.current||mapInst.current)return;
    const L=window.L;
    const map=L.map(mapRef.current,{center:[CAMPUS_CENTER.lat,CAMPUS_CENTER.lng],zoom:CAMPUS_ZOOM,zoomControl:false,attributionControl:false,rotate:true,touchRotate:true,bearing:0,
      rotateControl:false,  // 標準の方位ボタンは左上（カードの裏）に出て押せないので、自前のボタンを使う
      zoomSnap:0.25,wheelPxPerZoomLevel:90,minZoom:15,maxZoom:21});
    // 航空写真（切り替え用）。どちらを表示するかは下の basemap の effect が決める
    const imagery=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:22,maxNativeZoom:19,attribution:"Imagery © Esri"});
    overlayRef.current=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:22,maxNativeZoom:19,pane:"overlayPane",opacity:0.35,attribution:"© OpenStreetMap contributors"});
    photoLayersRef.current=[imagery,overlayRef.current];
    L.control.zoom({position:"bottomright"}).addTo(map);
    L.control.attribution({position:"bottomright",prefix:false}).addTo(map);
    mapInst.current=map;
    map.on("click",()=>{if(navPhaseRef.current==="search")setSearchMin(true);});
    map.on("dragstart",()=>{if(guidingRef.current)setFollowing(false);});
    return()=>{map.remove();mapInst.current=null;gpsMarkerRef.current=null;gpsCircleRef.current=null;};
  },[leafletReady]);

  // 地図の回転に合わせて方位ボタンの針・現在地の矢印を更新（回っていないときはボタンを隠す）
  useEffect(()=>{
    const map=mapInst.current;
    if(!leafletReady||!map||typeof map.getBearing!=="function")return;
    const onRotate=()=>{
      if(!view3dRef.current)syncCompass(map.getBearing()); // 3D表示中は 3D の向きを出す
      scheduleView();
    };
    map.on("rotate",onRotate);
    onRotate();
    return()=>map.off("rotate",onRotate);
  },[leafletReady,scheduleView,syncCompass]);

  // イラスト地図のデータ（約50KB）は地図を開いたときだけ読む
  useEffect(()=>{
    if((basemap!=="illust"&&!view3d)||bmData)return;
    let alive=true;
    Promise.all([import("../campusBasemapData.js"),LK?import("../campusGround2dData.js").catch(()=>null):null]).then(([m,g])=>{if(alive)setBmData(g?{...m.BASEMAP,ground:g.GROUND}:m.BASEMAP);}).catch(()=>{if(alive){setBasemap("photo");setView3d(false);}});
    return()=>{alive=false;};
  },[basemap,bmData,view3d]);
  // 3D表示の構造物（public/map-3d/features.json、/editor/3d で編集）は 3D を開いたときだけ読む。読めなければ無しで描く
  useEffect(()=>{
    if(!view3d||features3d)return;
    let alive=true;
    fetch(FEATURES_URL).then(r=>r.ok?r.json():null).then(j=>{if(alive)setFeatures3d(parseFeatures(j));}).catch(()=>{if(alive)setFeatures3d([]);});
    return()=>{alive=false;};
  },[view3d,features3d]);

  // 3D表示の切り替えを覚えておく。読み込みに失敗したら 2D に戻してお知らせする
  useEffect(()=>{view3dRef.current=view3d;if(linkOpened.current)return;try{localStorage.setItem("navView3d",view3d?"1":"0");}catch{}},[view3d]);
  useEffect(()=>{if(mapLibre.failed&&view3dRef.current){setView3d(false);setNotice3d(true);}},[mapLibre.failed]);
  useEffect(()=>{
    if(!notice3d)return;
    const id=setTimeout(()=>setNotice3d(false),3500);
    return()=>clearTimeout(id);
  },[notice3d]);
  const toggle3d=()=>{
    linkOpened.current=false;
    if(!view3d){
      if(!hasWebGL()){setNotice3d(true);return;}
      setView3d(true);
      return;
    }
    // 2D に戻す：3D で見ていた場所・向きを引き継ぐ（案内中の向きは applyView が合わせる）
    const v=map3dRef.current?.getView();
    const map=mapInst.current;
    view3dRef.current=false;
    if(v&&map){
      followTo(map,[v.lat,v.lng],v.zoom);
      if(!guidingRef.current&&typeof map.setBearing==="function")map.setBearing(-v.bearing);
      if(!guidingRef.current&&route)fittedRouteRef.current=null;
    }
    syncCompass(map?.getBearing?.()||0);
    setView3d(false);
  };

  // 地図の見た目（イラスト / 航空写真）を切り替える
  useEffect(()=>{
    const map=mapInst.current;
    if(!leafletReady||!map)return;
    try{localStorage.setItem("navBasemap",basemap);}catch{}
    basemapModeRef.current=basemap;
    // イラスト地図はキャンパス周辺しか描いていないので引きすぎ・寄りすぎを止める
    if(basemap!=="illust"){
      map.setMinZoom(10);map.setMaxZoom(22);
      photoLayersRef.current.forEach(l=>{if(!map.hasLayer(l))l.addTo(map);});
      return;
    }
    map.setMinZoom(15);map.setMaxZoom(21);
    photoLayersRef.current.forEach(l=>{if(map.hasLayer(l))map.removeLayer(l);});
    if(!bmData)return;
    const ctl=createCampusBasemap(window.L,map,bmData,{dark:isDarkColor(T.bg),accent:T.accent,vivid:LK,onSpotClick:id=>spotTapRef.current?.(id)});
    basemapRef.current=ctl;
    setBmVersion(v=>v+1);
    const onMove=()=>setOutOfRegion(!ctl.regionBounds.contains(map.getCenter()));
    map.on("moveend",onMove);
    onMove();
    return()=>{map.off("moveend",onMove);ctl.remove();basemapRef.current=null;setOutOfRegion(false);setBmVersion(v=>v+1);};
  },[leafletReady,basemap,bmData]);

  // refs for click handler
  const selectModeRef=useRef(selectMode);
  useEffect(()=>{selectModeRef.current=selectMode;},[selectMode]);
  const originRef=useRef(origin);
  useEffect(()=>{originRef.current=origin;},[origin]);
  const destRef=useRef(destination);
  useEffect(()=>{destRef.current=destination;},[destination]);
  const navPhaseRef=useRef(navPhase);
  useEffect(()=>{navPhaseRef.current=navPhase;},[navPhase]);
  const spotGroupRef=useRef(spotGroup);
  useEffect(()=>{spotGroupRef.current=spotGroup;},[spotGroup]);
  // 建物（イラスト地図の建物の面・地図上の点）をタップしたとき
  spotTapRef.current=(id)=>{
    const mode=selectModeRef.current;
    const phase=navPhaseRef.current;
    if(mode==="origin"){setOrigin(id);setGpsOriginPos(null);setOriginFromGps(false);setSelectMode(null);}
    else if(mode==="destination"){setDestination(id);setSelectMode(null);if(phase!=="route")setNavPhase("detail");}
    else if(phase==="search"||phase==="detail"||phase==="group"){setDestination(id);setSpotGroup(null);setNavPhase("detail");}
    else if(phase==="route"&&!originRef.current){setOrigin(id);setGpsOriginPos(null);setOriginFromGps(false);}
  };

  // update markers/route
  useEffect(()=>{
    if(!mapInst.current||!leafletReady)return;
    const L=window.L;
    const map=mapInst.current;
    layersRef.current.forEach(l=>{try{map.removeLayer(l);}catch{}});
    layersRef.current=[];

    const originSpot=origin==="__gps__"&&gpsOriginPos?{id:"__gps__",label:t("navi.currentLocation"),lat:gpsOriginPos.lat,lng:gpsOriginPos.lng,col:"#4285f4"}:NAV_SPOTS.find(s=>s.id===origin);
    const destSpot=NAV_SPOTS.find(s=>s.id===destination);

    // All building dots
    const isGroupPhase=navPhase==="group"&&spotGroup;
    const groupBounds=[];
    NAV_SPOTS.forEach(s=>{
      const isOrig=s.id===origin,isDest=s.id===destination;
      if(isOrig||isDest)return;
      const inGroup=isGroupPhase&&s.id.startsWith(spotGroup+"_");
      // Group phase: prominent pins for group members, dim others
      if(inGroup){
        const gInfo=SPOT_GROUPS.find(g=>g.prefix===spotGroup);
        const col=gInfo?.col||s.col;
        const lbl=s.label.replace(/^[^（(]*[（(]/,"").replace(/[）)]$/,"")||s.short;
        const mkIcon=(showLabel,anim=false,delay=0)=>L.divIcon({className:"",html:showLabel
          ?`<div style="position:relative;display:flex;flex-direction:column;align-items:center;${anim?`animation:navPinPop .35s cubic-bezier(.34,1.56,.64,1) ${delay}ms both`:""}"><div style="background:${col};color:#fff;font-size:10px;font-weight:700;padding:3px 8px;border-radius:8px;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.4);border:2px solid #fff">${lbl}</div><div style="width:2px;height:6px;background:#fff;opacity:.7"></div><div style="width:6px;height:6px;border-radius:50%;background:${col};border:1.5px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3)"></div></div>`
          :`<div style="position:relative;display:flex;flex-direction:column;align-items:center"><div style="width:14px;height:14px;border-radius:50%;background:${col};border:2.5px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.4);${anim?`animation:navPinDot .3s cubic-bezier(.34,1.56,.64,1) ${delay}ms both`:""}"></div></div>`,
          iconSize:[0,0],iconAnchor:[0,showLabel?40:7]});
        const initShow=map.getZoom()>=17;
        const m=L.marker([s.lat,s.lng],{icon:mkIcon(initShow),interactive:true,zIndexOffset:500}).addTo(map);
        m._mkIcon=mkIcon;
        m.on("click",()=>{setDestination(s.id);setSpotGroup(null);setNavPhase("detail");});
        layersRef.current.push(m);
        groupBounds.push([s.lat,s.lng]);
      } else {
        if(basemapRef.current?.hasSpot(s.id))return; // イラスト地図では建物そのものをタップする
        const opacity=isGroupPhase?"20":"55";
        const borderOp=isGroupPhase?"40":"80";
        const icon=L.divIcon({className:"",html:`<div class="nav-dot" style="width:10px;height:10px;border-radius:50%;background:${s.col}${opacity};border:1.5px solid ${s.col}${borderOp};cursor:pointer;transition:transform .15s,opacity .2s" onmouseover="this.style.transform='scale(1.6)'" onmouseout="this.style.transform='scale(1)'"></div>`,iconSize:[10,10],iconAnchor:[5,5]});
        const m=L.marker([s.lat,s.lng],{icon,interactive:true}).addTo(map);
        m.on("click",()=>spotTapRef.current?.(s.id));
        m.bindTooltip(s.label,{direction:"top",offset:[0,-8],className:"nav-tip"});
        layersRef.current.push(m);
      }
    });
    // Fit map to group bounds — only on group change, not every GPS tick
    if(isGroupPhase&&groupBounds.length>0&&fittedGroupRef.current!==spotGroup){
      fittedGroupRef.current=spotGroup;
      if(groupBounds.length===1)map.flyTo(groupBounds[0],18,{duration:.4});
      else map.fitBounds(L.latLngBounds(groupBounds).pad(0.3));
    }
    if(!isGroupPhase)fittedGroupRef.current=null;

    // Zoom-dependent label toggle for group pins
    if(isGroupPhase){
      let prevShow=map.getZoom()>=17;
      const onZoom=()=>{
        const show=map.getZoom()>=17;
        if(show===prevShow)return;
        prevShow=show;
        const center=map.getCenter();
        const pins=layersRef.current.filter(m=>m._mkIcon);
        const dists=pins.map(m=>{const ll=m.getLatLng();return Math.hypot(ll.lat-center.lat,ll.lng-center.lng);});
        const maxD=Math.max(...dists)||1;
        pins.forEach((m,i)=>{m.setIcon(m._mkIcon(show,true,Math.round((dists[i]/maxD)*200)));});
      };
      map.on("zoomend",onZoom);
      layersRef.current.push({remove:()=>map.off("zoomend",onZoom)});
    }

    // Route polyline
    if(route&&route.coords.length>1){
      const latlngs=route.coords.map(c=>[c.lat,c.lng]);

      // 案内中: GPSに最も近いルート上のセグメント射影点で分割 → 通過済み=グレー, 残り=緑
      if(guiding&&gpsPos){
        const pr=progressRef.current;
        const bestSeg=pr.meta&&pr.meta.coords===route.coords?Math.min(pr.idx,latlngs.length-2):0;
        const bestT=pr.meta&&pr.meta.coords===route.coords?pr.t:0;
        const [ay,ax]=latlngs[bestSeg],[by,bx]=latlngs[bestSeg+1];
        const proj=[ay+bestT*(by-ay),ax+bestT*(bx-ax)];
        // 通過済み部分（先頭〜射影点）
        const passed=[...latlngs.slice(0,bestSeg+1),proj];
        // 残り部分（射影点〜ゴール）
        const remaining=[proj,...latlngs.slice(bestSeg+1)];

        if(passed.length>1){
          const pg=L.polyline(passed,{color:"#888",weight:5,opacity:0.4,lineCap:"round",lineJoin:"round",dashArray:"6 8"}).addTo(map);
          layersRef.current.push(pg);
        }
        if(remaining.length>1)layersRef.current.push(...drawRouteLine(L,map,remaining));
      }else{
        // 通常表示
        const lines=drawRouteLine(L,map,latlngs);
        layersRef.current.push(...lines);
        if(fittedRouteRef.current!==route){
          fittedRouteRef.current=route;
          // 上の出発地/目的地カードと下の到着予測カードに隠れないよう余白を取る（PCはカードが左側）
          if(!view3d)frameRoute(map,latlngs,mob,avoidStairs,originFromGps);
          drawRouteIn(map,lines.slice(0,2));
        }
      }
    }

    // Origin marker — 白丸（中心アンカー）、案内中はguidingOriginRefの固定位置を使用
    const originPos=guiding&&guidingOriginRef.current?guidingOriginRef.current:route?.coords[0]||originSpot;
    if(originPos){
      const icon=L.divIcon({className:"",html:`<div style="width:18px;height:18px;border-radius:50%;background:#fff;border:3px solid #ccc;box-shadow:0 2px 6px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center"><div style="width:6px;height:6px;border-radius:50%;background:#aaa"></div></div>`,iconSize:[18,18],iconAnchor:[9,9]});
      const m=L.marker([originPos.lat,originPos.lng],{icon,zIndexOffset:1000}).addTo(map);
      m.bindTooltip(t("navi.originLabel",{name:originSpot?.label||t("navi.currentLocation")}),{direction:"top",offset:[0,-12],className:"nav-tip"});
      layersRef.current.push(m);
    }

    // Destination marker — accent pin style
    if(destSpot){
      // 目的地が変わったときだけピンを落とす（GPS更新のたびに再生しない）
      const drop=animatedDestRef.current!==destSpot.id;
      animatedDestRef.current=destSpot.id;
      const icon=L.divIcon({className:"",html:`<div class="nav-pin"><div class="nav-pin-shadow"></div><div class="${drop?"nav-pin-body nav-pin-drop":"nav-pin-body"}">${PIN_SVG(T.accent)}</div></div>`,iconSize:[36,46],iconAnchor:[18,44]});
      const goal=route?.coords.at(-1)||destSpot;
      const m=L.marker([goal.lat,goal.lng],{icon,zIndexOffset:1000}).addTo(map);
      m.bindTooltip(t("navi.destLabel",{name:destSpot.label}),{direction:"top",offset:[0,-46],className:"nav-tip"});
      layersRef.current.push(m);
    }else{
      animatedDestRef.current=null;
    }

    // detailフェーズ: 目的地にズーム — destination/origin変更時のみ
    const detailKey=`${origin}|${destination}`;
    if(!route&&destSpot&&!originSpot&&fittedDetailRef.current!==detailKey){
      fittedDetailRef.current=detailKey;
      map.flyTo([destSpot.lat,destSpot.lng],18,{duration:.4});
    }
    if(!route&&originSpot&&destSpot&&fittedDetailRef.current!==detailKey){
      fittedDetailRef.current=detailKey;
      map.fitBounds(L.latLngBounds([[originSpot.lat,originSpot.lng],[destSpot.lat,destSpot.lng]]).pad(0.3));
    }
    if(route||(!destSpot&&!originSpot))fittedDetailRef.current=null;
    if(!route)fittedRouteRef.current=null;
  },[leafletReady,origin,destination,route,gpsPos,gpsOriginPos,guiding,navPhase,spotGroup,bmVersion,view3d,mob,avoidStairs,originFromGps]);

  // 目的地の建物を塗る（イラスト地図）
  useEffect(()=>{basemapRef.current?.setHighlight(destination||null);},[destination,bmVersion]);

  // GPS位置マーカー — 永続refでスムーズ移動
  useEffect(()=>{
    if(!mapInst.current||!leafletReady) return;
    const L=window.L;
    const map=mapInst.current;
    if(!gpsPos){
      if(gpsMarkerRef.current){map.removeLayer(gpsMarkerRef.current);gpsMarkerRef.current=null;}
      if(gpsCircleRef.current){map.removeLayer(gpsCircleRef.current);gpsCircleRef.current=null;}
      return;
    }
    if(gpsMarkerRef.current){
      gpsMarkerRef.current.setLatLng([gpsPos.lat,gpsPos.lng]);
    }else{
      const gpsDot=L.divIcon({className:"gps-smooth",html:`<div style="position:relative"><div class="gps-arrow" style="display:none;position:absolute;top:-18px;left:50%;transform-origin:center 25px;width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-bottom:14px solid ${ROUTE_COL};filter:drop-shadow(0 0 3px rgba(26,142,240,.6));z-index:2;transition:transform .15s ease-out"></div><div style="position:absolute;inset:-12px;border-radius:50%;background:rgba(26,142,240,.25);animation:navHalo 2s ease-out infinite"></div><div style="width:14px;height:14px;border-radius:50%;background:${ROUTE_COL};border:3px solid #fff;box-shadow:0 1px 6px rgba(26,142,240,.55)"></div><div class="nav-here">${t("navi.currentLocation")}</div></div>`,iconSize:[14,14],iconAnchor:[10,10]});
      const gm=L.marker([gpsPos.lat,gpsPos.lng],{icon:gpsDot,zIndexOffset:900}).addTo(map);
      scheduleView();
      gm.bindTooltip(`<b>${t("navi.currentLocation")}</b>`,{direction:"top",offset:[0,-10],className:"nav-tip"});
      gpsMarkerRef.current=gm;
    }
    if(gpsPos.accuracy&&gpsPos.accuracy<5000){
      if(gpsCircleRef.current){
        gpsCircleRef.current.setLatLng([gpsPos.lat,gpsPos.lng]);
        gpsCircleRef.current.setRadius(gpsPos.accuracy);
      }else{
        gpsCircleRef.current=L.circle([gpsPos.lat,gpsPos.lng],{radius:gpsPos.accuracy,color:"#4285f4",fillColor:"#4285f4",fillOpacity:0.08,weight:1,opacity:0.3}).addTo(map);
      }
    }else if(gpsCircleRef.current){
      map.removeLayer(gpsCircleRef.current);gpsCircleRef.current=null;
    }
  },[leafletReady,gpsPos]);

  /* ── Inline search for search phase ── */
  const [pickerFor,setPickerFor]=useState(null); // ルート画面で開いている選択シート: "origin" | "destination" | null
  const [tipsOpen,setTipsOpen]=useState(false);

  useEffect(()=>{
    if (!previewFor) return;
    if (!view3d || !route || route!==previewFor || navPhase!=="route" || walking3d || guiding || panelMin) {
      setPreviewFor(null);return;
    }
    if (renderStage==="error" || features3d?.length===0) {
      setPreviewFor(null);setNotice3d(true);return;
    }
    if (readyMapKey!==map3dKey || renderStage!=="ready") return;
    setPreviewFor(null);
    map3dRef.current?.previewRoute()?.catch(()=>setNotice3d(true));
  },[previewFor,route,view3d,navPhase,walking3d,guiding,panelMin,renderStage,features3d,readyMapKey,map3dKey]);

  // Open a free walk from the selected point of interest without asking
  // for GPS. This also works from the compact 2D map and from room search.
  useEffect(()=>{
    if(!visitPlace)return;
    if(!view3d || visitPlace.id!==destination || navPhase!=="detail" || walking3d || guiding) {
      setVisitPlace(null);return;
    }
    if(renderStage==="error" || features3d?.length===0) {
      setVisitPlace(null);setNotice3d(true);return;
    }
    if(readyMapKey!==map3dKey || renderStage!=="ready" || !map3dRef.current)return;
    const path=computeRoute(graph,{origin:destination==="eki"?"gate_main":"eki",destination});
    setVisitPlace(null);
    if(!path?.coords?.length) {setNotice3d(true);return;}
    map3dRef.current.startWalkAt({approach:path.coords,place:visitPlace})
      .then(ok=>{if(ok===false)setNotice3d(true);}).catch(()=>setNotice3d(true));
  },[visitPlace,view3d,destination,navPhase,walking3d,guiding,renderStage,features3d,readyMapKey,map3dKey,graph]);

  if(!leafletReady)return <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center"}}><Loader msg={t("navi.loadingMap")} size="md"/></div>;

  const tipStyle=`.nav-tip{background:${T.bg2}!important;color:${T.txH}!important;border:1px solid ${T.bdL}!important;border-radius:8px!important;font-size:11px!important;font-weight:600!important;padding:4px 10px!important;box-shadow:0 4px 16px rgba(0,0,0,.45)!important;font-family:inherit!important}.nav-tip::before{display:none!important}`;

  const hasRoute=!!route;
  // 3D表示を開いたときの視点は 2D から引き継ぐ（MapLibre の方位は leaflet-rotate と逆向き）
  const scenicView = t => {
    const box=mapRef.current;
    return tourView(t,box?.clientWidth || (mob?390:1152),box?.clientHeight || 755);
  };
  const visitTour = t => {
    setTour(t);
    setSlipOpen(false);
    map3dRef.current?.visit(scenicView(t));
  };
  const walkFromMap = () => {
    // A bird's-eye composition can be centred inside a solid wall.
    // Keep both walk buttons aligned while the surveyed view is centred.
    // Once the user pans away, the normal centre picker takes over.
    const map=map3dRef.current;
    if (!map) return;
    if (!guiding && !hasRoute && navPhase==="search" && (tour?.id==="main" || tour?.floor || tour?.facade || tour?.parent)) {
      const here=map.getView(), target=scenicView(tour);
      if (here && haversineNav(here.lat,here.lng,target.lat,target.lng)<3)
        return map.startWalkAt(tourSpawn(tour));
    }
    return map.startWalk();
  };
  // Share the same starting point policy between place search and the tour.
  // Until the user opts in, a preview only uses public places on the map.
  const tourDirections = id => {
    setDestination(id);
    setSpotGroup(null);
    setNavPhase("route");
    setPanelMin(false);
    setTour(null);
    if (origin && origin!==id) return;
    if (locConsent==="granted" && gpsPos && inCampusArea(gpsPos.lat,gpsPos.lng)) {
      setOrigin("__gps__"); setGpsOriginPos(gpsPos); setOriginFromGps(true);
    } else {
      setOrigin(id==="eki" ? "gate_main" : "eki"); setGpsOriginPos(null); setOriginFromGps(false);
    }
  };
  const leafletView=()=>{
    const m=mapInst.current;
    const point=m?.getCenter();
    const untouched=!m || (Math.abs(point.lat-CAMPUS_CENTER.lat)<.00002 && Math.abs(point.lng-CAMPUS_CENTER.lng)<.00002 &&
      Math.abs(m.getZoom()-CAMPUS_ZOOM)<.01 && Math.abs(m.getBearing?.()||0)<.01);
    if ((tour || untouched) && !streetView && !destination && !guiding && navPhase==="search") {
      const v=scenicView(tour || TOURS[0]);
      return {...v,zoom:v.zoom-ML_ZOOM_OFFSET};
    }
    if(!m)return {lat:CAMPUS_CENTER.lat,lng:CAMPUS_CENTER.lng,zoom:CAMPUS_ZOOM,bearing:0};
    const c=m.getCenter();
    return {lat:c.lat,lng:c.lng,zoom:m.getZoom(),bearing:-(m.getBearing?.()||0)};
  };
  // 案内中のルートの進み具合（3D表示で、通ったところを塗り分ける）
  const pr3=progressRef.current;
  const split3d=guiding&&gpsPos&&route?(pr3.meta&&pr3.meta.coords===route.coords?{idx:pr3.idx,t:pr3.t}:{idx:0,t:0}):null;
  // A route can be previewed without granting access to the device's GPS.
  const previewRoute=()=>{
    if(previewFor){setPreviewFor(null);return;}
    if(!view3d){
      if (!hasWebGL()) {setNotice3d(true);return;}
      setView3d(true);
    }
    setPreviewFor(route);
  };
  const showManeuver=({lat,lng,bearing})=>{
    if(view3d) map3dRef.current?.visit({lat,lng,bearing,zoom:19.35,pitch:46});
    else if(mapInst.current)mapInst.current.flyTo([lat,lng],19,{duration:.6});
  };
  const noRoute=origin&&destination&&origin!==destination&&!route;
  const liveDist=guiding&&progress?Math.round(progress.remaining):route?.distance;
  const liveMin=guiding&&progress?Math.max(1,Math.ceil(progress.remaining/WALK_M_PER_MIN)):route?.minutes;
  const etaText=liveMin!=null?fmtClock(new Date(Date.now()+liveMin*60000)):"";

  const navigateTo=(id)=>tourDirections(id||destination);
  const exitRoute=()=>{
    setPreviewFor(null);setOrigin(null);setDestination(null);setGpsOriginPos(null);setOriginFromGps(false);
    setPickerFor(null);setSelectMode(null);setSpotGroup(null);setPanelMin(false);setSearchMin(true);
    setNavPhase("search");
  };
  // 今日の次の授業（時間割と学年暦から）。目的地カードと検索画面のショートカットに使う
  const nextCls=getNextClass(qDataAll);
  const nextClsSpot=nextCls?NAV_SPOTS.find(s=>s.id===nextCls.co.building):null;
  const destIsNextCls=!!(nextClsSpot&&destination===nextClsSpot.id);

  /* ── helper: destination / origin spot ── */
  const destSpotInfo=NAV_SPOTS.find(s=>s.id===destination);
  const walkNearby=()=>{
    if(visitPlace){setVisitPlace(null);return;}
    if(!view3d) {
      if(!hasWebGL()){setNotice3d(true);return;}
      setView3d(true);
    }
    setVisitPlace(destSpotInfo);
  };
  const originSpotInfo=origin&&origin!=="__gps__"?NAV_SPOTS.find(s=>s.id===origin):null;

  /* ── Floating search card ── */
  const cardW=mob?"auto":440;
  const pads=extraPads(mapRef.current?.parentElement); // 3Dの地図が経路を収めるときの上下の余白
  const edge=LK?12:10;
  const cardBase={position:"absolute",top:mob?fromTop(10):14,left:mob?edge:14,right:mob?edge:"auto",width:cardW,zIndex:1000,background:T.bg2,borderRadius:16,boxShadow:"0 4px 24px rgba(0,0,0,.45), 0 1px 3px rgba(0,0,0,.2)",border:`1px solid ${T.bdL}`,overflow:"visible"};

  const groupInfo=spotGroup?SPOT_GROUPS.find(g=>g.prefix===spotGroup):null;
  const groupSpots=spotGroup?NAV_SPOTS.filter(s=>s.id.startsWith(spotGroup+"_")):[];
  const searchCard=navPhase==="search"&&searchMin?
    LK&&mob?<>
      {back&&<BackButton onClick={back} className="mapg" style={{position:"absolute",top:fromTop(10),left:12,zIndex:1000,width:48,height:48}}/>}
      <button type="button" className="mapg" onClick={()=>setSearchMin(false)} style={{position:"absolute",top:fromTop(10),left:back?68:12,right:"calc(12px + var(--map-pick,0px))",height:48,zIndex:1000,display:"flex",alignItems:"center",gap:9,padding:"0 16px",border:"none",cursor:"pointer",textAlign:"left",font:"inherit"}}>
        <span style={{display:"flex",color:T.txD,flexShrink:0}}>{I.search}</span>
        <span style={{fontSize:16,color:T.txD,flex:1,minWidth:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t("look.mapSearch")}</span>
      </button>
      {campusMenu}
    </>:<button type="button" onClick={()=>setSearchMin(false)} style={{position:"absolute",top:mob?10:14,left:mob?10:14,right:mob?10:"auto",width:cardW,zIndex:1000,display:"flex",alignItems:"center",gap:10,padding:"13px 18px",background:T.bg2,borderRadius:26,border:`1px solid ${T.bdL}`,boxShadow:"0 10px 30px -10px rgba(0,0,0,.45), 0 1px 3px rgba(0,0,0,.15)",cursor:"pointer",transition:"box-shadow .15s",boxSizing:"border-box",textAlign:"left",font:"inherit"}}>
      <span style={{display:"flex",color:T.tx}}>{I.search}</span>
      <span style={{fontSize:14.5,color:T.txD,flex:1}}>{t("navi.searchAny")}</span>
    </button>
  :navPhase==="search"?
    /* ── Phase 1: Search（共通の選択シート） ── */
    <SpotPicker mode="search" mob={mob} gpsPos={gpsPos} nextCls={nextCls} nextClsSpot={nextClsSpot}
      onView={stop=>{
        if(!view3d && !hasWebGL()){setNotice3d(true);return;}
        setSearchMin(true);
        setSpotGroup(null);
        setView3d(true);
        visitTour(stop);
      }}
      onPick={(sp)=>{setDestination(sp.id);setSpotGroup(null);setNavPhase("detail");setSearchMin(true);if(mapInst.current)mapInst.current.flyTo([sp.lat,sp.lng],18,{duration:.5});}}
      onPickGroup={(prefix)=>{setSpotGroup(prefix);setNavPhase("group");setSearchMin(true);}}
      onClose={()=>setSearchMin(true)}/>
  :navPhase==="group"?
    /* ── Phase 1.5: Group pins on map ── */
    <div className={LK?"lk mapg":undefined} style={cardBase}>
      <div style={{padding:14}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
          <div style={{width:36,height:36,borderRadius:10,background:`${groupInfo?.col||T.txD}30`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill={groupInfo?.col||T.txD} stroke="none"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>
          </div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:15,fontWeight:700,color:T.txH}}>{groupInfo?t(groupInfo.labelKey):""}</div>
            <div style={{fontSize:11,color:T.txD,marginTop:1}}>{t("navi.spotsCount",{n:groupSpots.length})}</div>
          </div>
          <button onClick={()=>{setSpotGroup(null);setNavPhase("search");}} style={{display:"flex",alignItems:"center",justifyContent:"center",width:28,height:28,borderRadius:"50%",border:`1px solid ${T.bd}`,background:"transparent",cursor:"pointer",color:T.txD,flexShrink:0}}>{I.x}</button>
        </div>
        <div style={{fontSize:11,color:T.txD}}>{t("navi.tapPinToSelect")}</div>
      </div>
    </div>
  :navPhase==="detail"?
    /* ── Phase 2: Spot detail + navigate button ── */
    <div data-campus-place={destination} className={LK?"lk mapg":undefined} style={{...cardBase,top:"auto",bottom:mob?fromLow(LK?12:10):14}}>
      <div style={{padding:14}}>
        {destSpotInfo&&<>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:destSpotInfo.meta?8:12}}>
            <div style={{width:36,height:36,borderRadius:10,background:`${destSpotInfo.col}30`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              {destSpotInfo.cat==="restaurant"
                ?<svg width="18" height="18" viewBox="0 0 24 24" fill={destSpotInfo.col} stroke="none"><path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z"/></svg>
                :<span style={{fontSize:12,fontWeight:800,color:destSpotInfo.col}}>{destSpotInfo.short}</span>}
            </div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:15,fontWeight:700,color:T.txH,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{destSpotInfo.label}</div>
              <div style={{fontSize:11,color:T.txD,marginTop:1}}>{SPOT_CATS.find(c=>c.id===destSpotInfo.cat)?.label||""}</div>
            </div>
            <button aria-label={tourLabel("close")} onClick={()=>{setDestination(null);setOrigin(null);setNavPhase("search");}} style={{display:"flex",alignItems:"center",justifyContent:"center",width:32,height:32,borderRadius:"50%",border:`1px solid ${T.bd}`,background:"transparent",cursor:"pointer",color:T.txD,flexShrink:0}}>{I.x}</button>
          </div>
          {/* ── Restaurant meta info ── */}
          {destSpotInfo.meta&&<div style={{marginBottom:12,padding:"10px 12px",borderRadius:10,background:T.bg3,display:"flex",flexDirection:"column",gap:6}}>
            {destSpotInfo.meta.genre&&<div style={{display:"flex",alignItems:"center",gap:8}}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.txD} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
              <span style={{fontSize:12,color:T.txH,fontWeight:500}}>{destSpotInfo.meta.genre}</span>
            </div>}
            {destSpotInfo.meta.hours&&<div style={{display:"flex",alignItems:"center",gap:8}}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.txD} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span style={{fontSize:12,color:T.txH}}>{destSpotInfo.meta.hours}</span>
            </div>}
            {destSpotInfo.meta.budget&&<div style={{display:"flex",alignItems:"center",gap:8}}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.txD} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>
              <span style={{fontSize:12,color:T.txH}}>{destSpotInfo.meta.budget}</span>
            </div>}
            {destSpotInfo.meta.closed&&<div style={{display:"flex",alignItems:"center",gap:8}}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.red||"#e5534b"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
              <span style={{fontSize:12,color:T.red||"#e5534b"}}>{t("navi.closedDay",{day:destSpotInfo.meta.closed})}</span>
            </div>}
            {destSpotInfo.meta.desc&&<div style={{fontSize:11,color:T.txD,marginTop:2,lineHeight:1.5}}>{destSpotInfo.meta.desc}</div>}
            {destSpotInfo.meta.tips&&<button onClick={()=>setTipsOpen(true)} style={{width:"100%",display:"flex",alignItems:"center",gap:8,marginTop:8,padding:"8px 10px",borderRadius:8,border:`1px solid ${destSpotInfo.col}40`,background:`${destSpotInfo.col}10`,cursor:"pointer",transition:"background .15s"}} onMouseEnter={e=>e.currentTarget.style.background=`${destSpotInfo.col}20`} onMouseLeave={e=>e.currentTarget.style.background=`${destSpotInfo.col}10`}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={destSpotInfo.col} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
              <span style={{fontSize:12,fontWeight:600,color:destSpotInfo.col,flex:1,textAlign:"left"}}>{t("navi.firstTimeGuide")}</span>
              <span style={{fontSize:11,color:`${destSpotInfo.col}90`}}>›</span>
            </button>}
            {destSpotInfo.meta.links&&<div style={{display:"flex",gap:6,marginTop:8}}>
              {destSpotInfo.meta.links.map((lk,li)=><a key={li} href={lk.url} target="_blank" rel="noopener noreferrer" style={{flex:1,display:"flex",alignItems:"center",gap:6,padding:"7px 10px",borderRadius:8,border:`1px solid ${T.bd}`,background:"transparent",textDecoration:"none",cursor:"pointer",transition:"background .15s"}} onMouseEnter={e=>e.currentTarget.style.background=T.hover} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                {lk.icon==="x"&&<svg width="14" height="14" viewBox="0 0 24 24" fill={T.txH}><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>}
                {lk.icon==="yt"&&<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="2" y="4" width="20" height="16" rx="3" fill="#ff0000"/><polygon points="10,8.5 16,12 10,15.5" fill="#fff"/></svg>}
                <span style={{fontSize:11,fontWeight:500,color:T.txH,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{lk.label}</span>
              </a>)}
            </div>}
          </div>}
          <div style={{display:"flex",gap:8}}>
          <button className="mapg-go" onClick={()=>navigateTo()} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:6,flex:1.18,minHeight:44,padding:"8px 3px",borderRadius:12,border:"none",background:"#0a725d",cursor:"pointer",transition:"opacity .15s"}} onMouseEnter={e=>e.currentTarget.style.opacity=".85"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
            <span style={{fontSize:14,fontWeight:700,color:"#fff"}}>{t("navi.navigateHere")}</span>
          </button>
          <button type="button" data-walk-near="" aria-busy={!!visitPlace} onClick={walkNearby}
            style={{display:"flex",alignItems:"center",justifyContent:"center",gap:5,flex:1,minHeight:44,padding:"8px 3px",borderRadius:12,border:`1px solid ${T.bd}`,background:T.bg3,color:T.txH,fontSize:13,fontWeight:700,cursor:"pointer"}}>
            {WALK_ICON}{tourLabel(visitPlace?"preparingWalk":"nearby")}
          </button>
          </div>
          {/* 学外から向かうとき用: いつもの地図アプリで開く */}
          {destSpotInfo.lat!=null&&destSpotInfo.lng!=null&&<div style={{display:"flex",gap:6,marginTop:8}}>
            {[
              {label:t("navi.openGoogleMaps"),url:`https://www.google.com/maps/search/?api=1&query=${destSpotInfo.lat},${destSpotInfo.lng}`},
              {label:t("navi.openAppleMaps"),url:`https://maps.apple.com/?ll=${destSpotInfo.lat},${destSpotInfo.lng}&q=${encodeURIComponent(destSpotInfo.label||"")}`},
            ].map(lk=><a key={lk.url} href={lk.url} target="_blank" rel="noopener noreferrer" style={{flex:1,textAlign:"center",padding:"7px 10px",borderRadius:8,border:`1px solid ${T.bd}`,fontSize:11,fontWeight:600,color:T.txH,textDecoration:"none"}}>{lk.label}</a>)}
          </div>}
        </>}
      </div>
    </div>
  :
    /* ── Phase 3: Route mode（出発地・目的地。タップで選択シートを開く） ── */
    pickerFor?
      <SpotPicker mode={pickerFor} value={pickerFor==="origin"?origin:destination} mob={mob} gpsPos={gpsPos}
        refPos={pickerFor==="origin"?null:(origin==="__gps__"?gpsOriginPos:NAV_SPOTS.find(x=>x.id===origin)||null)}
        nextCls={pickerFor==="destination"?nextCls:null} nextClsSpot={nextClsSpot} gpsLoading={gpsLoading}
        onPick={(sp)=>{
          if(pickerFor==="origin"){setOrigin(sp.id);setGpsOriginPos(null);setOriginFromGps(false);}
          else setDestination(sp.id);
          setSelectMode(null);setPickerFor(null);
        }}
        onGps={pickerFor==="origin"?()=>{getGpsOrigin();setPickerFor(null);}:null}
        onPickOnMap={()=>{setSelectMode(pickerFor);setPickerFor(null);}}
        onClear={()=>{
          if(pickerFor==="origin"){setOrigin(null);setGpsOriginPos(null);setOriginFromGps(false);}
          else exitRoute();
          setPickerFor(null);
        }}
        onClose={()=>setPickerFor(null)}/>
    :<div className={LK?"lk mapg":undefined} style={cardBase}>
      <div style={{display:"flex",alignItems:"stretch",padding:"6px 8px 6px 4px"}}>
        <button className="cr-close" type="button" title={t("common.close")} aria-label={t("common.close")} onClick={exitRoute}
          style={{display:"grid",placeItems:"center",background:"none",border:0,color:T.txH,cursor:"pointer",width:36,flexShrink:0,padding:0}}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H4m6-6-6 6 6 6"/></svg>
        </button>
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",width:34,flexShrink:0,padding:"14px 0"}}>
          {origin==="__gps__"
            ?<div style={{width:12,height:12,borderRadius:"50%",background:ROUTE_COL,border:"2.5px solid #fff",boxShadow:`0 0 0 1.5px ${ROUTE_COL}55`,flexShrink:0}}/>
            :<div style={{width:11,height:11,borderRadius:"50%",background:T.bg2,border:`2.5px solid ${origin?T.tx:T.txD}`,flexShrink:0,boxSizing:"border-box"}}/>}
          <div style={{width:0,flex:1,borderLeft:`2px dotted ${T.txD}66`,margin:"4px 0",minHeight:14}}/>
          <svg width="16" height="16" viewBox="0 0 24 24" fill={destination?T.accent:`${T.accent}80`} style={{flexShrink:0}}><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>
        </div>
        <div style={{flex:1,display:"flex",flexDirection:"column",minWidth:0}}>
          {[["origin",origin==="__gps__"?t("navi.currentLocation"):originSpotInfo?.label,t("navi.selectOrigin")],
            ["destination",destSpotInfo?.label,t("navi.selectDestination")]].map(([key,label,ph],i)=>(
            <button key={key} onClick={()=>{setSelectMode(null);setPickerFor(key);}} style={{width:"100%",display:"flex",alignItems:"center",gap:8,padding:"11px 10px",borderRadius:10,border:"none",borderBottom:i===0?`1px solid ${T.bd}`:"none",background:selectMode===key?`${T.accent}12`:"transparent",cursor:"pointer",textAlign:"left",boxSizing:"border-box"}} onMouseEnter={e=>{if(selectMode!==key)e.currentTarget.style.background=T.hover;}} onMouseLeave={e=>{e.currentTarget.style.background=selectMode===key?`${T.accent}12`:"transparent";}}>
              <span style={{flex:1,minWidth:0,fontSize:14.5,fontWeight:label?700:500,color:label?(key==="origin"&&origin==="__gps__"?ROUTE_COL:T.txH):T.txD,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{label||ph}</span>
            </button>
          ))}
        </div>
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:6,flexShrink:0,paddingLeft:6}}>
          <button onClick={getGpsOrigin} disabled={gpsLoading} style={{display:"flex",alignItems:"center",justifyContent:"center",width:34,height:34,borderRadius:"50%",border:`1px solid ${origin==="__gps__"?`${ROUTE_COL}55`:T.bd}`,background:origin==="__gps__"?`${ROUTE_COL}14`:"transparent",cursor:gpsLoading?"wait":"pointer",color:origin==="__gps__"?ROUTE_COL:T.txD,transition:"all .15s",opacity:gpsLoading?0.5:1}} title={t("navi.setCurrentAsOrigin")}>
            {I.tgt}
          </button>
          <button onClick={swap} disabled={origin==="__gps__"} style={{display:"flex",alignItems:"center",justifyContent:"center",width:34,height:34,borderRadius:"50%",border:`1px solid ${T.bd}`,background:"transparent",cursor:origin==="__gps__"?"default":"pointer",color:T.txD,transition:"all .15s",opacity:origin==="__gps__"?0.4:1}} title={t("navi.swap")}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="7 3 7 21"/><polyline points="4 6 7 3 10 6"/><polyline points="17 21 17 3"/><polyline points="14 18 17 21 20 18"/></svg>
          </button>
        </div>
      </div>
      {destination&&!guiding&&<PathChoices {...{destination,entrance,setEntrance,avoidStairs,setAvoidStairs}}/>}
      {selectMode&&<div style={{padding:"0 12px 12px"}}>
        <div style={{display:"flex",alignItems:"center",gap:8,padding:"8px 8px 8px 12px",borderRadius:12,background:`${T.accent}12`,border:`1px solid ${T.accent}35`}}>
          <span style={{display:"flex",color:T.accent}}>{I.tgt}</span>
          <span style={{flex:1,fontSize:12,color:T.txH,fontWeight:600}}>{t("navi.tapBuildingToSelect",{what:selectMode==="origin"?t("navi.origin"):t("navi.destination")})}</span>
          <button onClick={()=>setSelectMode(null)} style={{padding:"5px 10px",borderRadius:9,border:`1px solid ${T.bd}`,background:T.bg2,color:T.tx,fontSize:11.5,fontWeight:700,cursor:"pointer"}}>{t("common.cancel")}</button>
        </div>
      </div>}
    </div>;

  /* ── Floating route info card (bottom) ── */
  const routeCard=hasRoute&&!panelMin&&<div className={LK?"cr-summary lk mapg":"cr-summary"} style={{
    maxHeight:guiding?"78%":LK?`max(122px,calc(100% - ${avoidStairs?238:183}px - var(--map-head,0px) - var(--map-foot,0px)))`:`max(122px,calc(100% - ${avoidStairs?238:183}px))`,overflowY:"auto",overscrollBehavior:"contain",
    position:"absolute",
    bottom:mob?fromLow(12):20,
    left:mob?12:14,
    right:mob?12:"auto",
    width:cardW,
    zIndex:1000,
    background:T.bg2,
    borderRadius:20,
    boxShadow:"0 18px 40px -18px rgba(0,0,0,.5), 0 1px 3px rgba(0,0,0,.18)",
    border:`1px solid ${T.bdL}`,
    padding:"16px 18px",
    boxSizing:"border-box",
    animation:"navSlideUp .25s ease-out",
  }}>
    <div style={{display:"flex",alignItems:"center",gap:12,paddingRight:18}}>
      <div style={{width:46,height:46,borderRadius:14,background:`${T.accent}1f`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={T.accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
      </div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{display:"flex",alignItems:"center",gap:8,minWidth:0}}>
          <span style={{fontSize:18,fontWeight:800,color:T.txH,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{destSpotInfo?.label||""}</span>
          {destSpotInfo?.short&&<span style={{padding:"2px 8px",borderRadius:7,background:T.bg3,color:T.tx,fontSize:11,fontWeight:800,flexShrink:0}}>{destSpotInfo.short}</span>}
        </div>
        <div style={{display:"flex",alignItems:"baseline",gap:6,marginTop:3,flexWrap:"wrap"}}>
          <span style={{fontSize:13,fontWeight:700,color:T.tx}}>{t("navi.walk")}</span>
          <span style={{fontSize:30,fontWeight:900,color:ROUTE_COL,lineHeight:1,letterSpacing:"-.02em"}}>{liveMin}</span>
          <span style={{fontSize:13,fontWeight:700,color:T.tx}}>{t("navi.min")} ・ {t("navi.aboutMeters",{n:liveDist})} ・ {t("navi.etaAt",{time:etaText})}</span>
          {route.hasStairs&&<span style={{display:"inline-flex",alignItems:"center",gap:4,padding:"2px 8px",borderRadius:6,background:`${T.orange}14`,alignSelf:"center"}}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={T.orange} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 18h4v-4h4v-4h4v-4h4"/></svg>
            <span style={{fontSize:11,fontWeight:700,color:T.orange}}>{t("navi.hasStairs")}</span>
          </span>}
        </div>
      </div>
    </div>
    {!guiding&&<RouteActions key={`${origin}/${destination}/${entrance}/${avoidStairs}`} origin={origin} destination={destination} goal={destSpotInfo?.label} route={route}
      onPoint={showManeuver} onPreview={origin!=="__gps__"||gpsOriginPos&&inCampusArea(gpsOriginPos.lat,gpsOriginPos.lng)?previewRoute:null}
      pending={previewFor===route}/>}
    {/* 目的地が今日の次の授業の建物なら、その授業を出す */}
    {destIsNextCls&&<div style={{display:"flex",alignItems:"center",gap:8,marginTop:12,padding:"9px 12px",borderRadius:12,background:T.bg3,fontSize:12.5,color:T.tx,minWidth:0}}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      <span style={{fontWeight:800,color:T.txH,flexShrink:0}}>{t(nextCls.st==="now"?"navi.nowClass":"navi.nextClass")}</span>
      <span style={{flex:1,minWidth:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{nextCls.co.name}</span>
      <span style={{fontWeight:700,flexShrink:0}}>{nextCls.pd.l} {hm(nextCls.pd.s)}〜</span>
    </div>}
    {/* Close/minimize */}
    <button onClick={()=>setPanelMin(true)} style={{position:"absolute",top:10,right:10,background:"none",border:"none",color:T.txD,cursor:"pointer",display:"flex",padding:4}} title={t("common.close")}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 15 12 9 18 15"/></svg>
    </button>
    {/* 案内を開始ボタン（出発地がGPS=現在地の時のみ） */}
    {!guiding&&originFromGps&&<button onClick={startGuiding} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,width:"100%",padding:"12px 0",marginTop:12,borderRadius:14,border:"none",background:"linear-gradient(135deg,#4de8b0,#34a853)",cursor:"pointer",transition:"opacity .15s"}} onMouseEnter={e=>e.currentTarget.style.opacity=".85"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
      <span style={{fontSize:14,fontWeight:700,color:"#fff"}}>{t("navi.startGuiding")}</span>
    </button>}
    {guiding&&<button onClick={stopGuiding} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,width:"100%",padding:"12px 0",marginTop:12,borderRadius:14,border:`1.5px solid ${T.red}40`,background:`${T.red}12`,cursor:"pointer",transition:"opacity .15s"}}>
      <span style={{fontSize:14,fontWeight:700,color:T.red}}>{t("navi.stopGuiding")}</span>
    </button>}
  </div>;

  /* ── Minimized route pill ── */
  const routePill=hasRoute&&panelMin&&!arrived&&<button onClick={()=>setPanelMin(false)} style={{
    position:"absolute",
    bottom:mob?fromLow(12):20,
    left:mob?12:14,
    zIndex:1000,
    display:"flex",alignItems:"center",gap:8,
    padding:"10px 16px",
    borderRadius:28,
    background:"linear-gradient(135deg,#4de8b0,#34a853)",
    border:"none",
    boxShadow:"0 4px 16px rgba(77,232,176,.3), 0 2px 6px rgba(0,0,0,.2)",
    cursor:"pointer",
    animation:"navSlideUp .2s ease-out",
  }}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
    <span style={{fontSize:14,fontWeight:700,color:"#fff"}}>{t("navi.minCount",{n:liveMin})}</span>
    <span style={{fontSize:12,fontWeight:500,color:"rgba(255,255,255,.8)"}}>{liveDist}m</span>
  </button>;

  /* ── No route error ── */
  const noRouteCard=noRoute&&<div className={LK?"lk mapg":undefined} style={{
    position:"absolute",
    bottom:mob?fromLow(12):20,
    left:mob?12:14,
    right:mob?12:"auto",
    width:cardW,
    zIndex:1000,
    background:T.bg2,
    borderRadius:14,
    boxShadow:"0 4px 20px rgba(0,0,0,.35)",
    border:`1px solid ${T.red}30`,
    padding:"14px 18px",
    display:"flex",alignItems:"center",gap:10,
    animation:"navSlideUp .25s ease-out",
  }}>
    <div style={{width:36,height:36,borderRadius:"50%",background:`${T.red}15`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={T.red} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
    </div>
    <div>
      <div style={{fontSize:13,fontWeight:600,color:T.txH}}>{t("navi.noRoute")}</div>
      {avoidStairs||entrance?<RouteRetry reset={()=>{setAvoidStairs(false);setEntrance(null);}}/>:
        <div style={{fontSize:11,color:T.txD,marginTop:2}}>{t("navi.noRouteHint")}</div>}
    </div>
  </div>;

  // 下からのカードが出ている間、スマホでは地図切り替えボタンを隠す（重なるため）
  const locPromptShown=!guiding&&navPhase==="search"&&((locConsent==null&&!locDenied&&!view3d)||locDeniedMsg)&&!!navigator.geolocation;
  const bottomCardShown=(hasRoute&&!panelMin)||noRoute||navPhase==="detail"||locPromptShown;
  const pickerOpen=!!pickerFor||(navPhase==="search"&&!searchMin);
  const showMapToggle=!guiding&&!(mob&&bottomCardShown)&&!(mob&&pickerOpen);
  const nextClsCard=!guiding&&navPhase==="search"&&searchMin&&nextCls&&nextClsSpot&&<button className={LK?"lk mapg":undefined} onClick={()=>navigateTo(nextClsSpot.id)} style={{position:"absolute",top:mob?fromTop(68):72,left:mob?edge:14,right:mob?edge:"auto",width:cardW,zIndex:999,display:"flex",alignItems:"center",gap:12,padding:"10px 14px",background:T.bg2,borderRadius:16,border:`1px solid ${T.bdL}`,boxShadow:"0 10px 26px -14px rgba(0,0,0,.45)",cursor:"pointer",textAlign:"left",boxSizing:"border-box",animation:"navSlideUp .25s ease-out"}}>
    <div style={{width:36,height:36,borderRadius:11,background:`${T.accent}1f`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={T.accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
    </div>
    <div style={{flex:1,minWidth:0}}>
      <div style={{fontSize:11,fontWeight:800,color:T.accent}}>{t(nextCls.st==="now"?"navi.nowClass":"navi.nextClass")} ・ {nextCls.pd.l} {hm(nextCls.pd.s)}〜</div>
      <div style={{fontSize:14,fontWeight:800,color:T.txH,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",marginTop:1}}>{nextCls.co.name}</div>
    </div>
    <div style={{display:"flex",alignItems:"center",gap:4,flexShrink:0,fontSize:12.5,fontWeight:800,color:T.txH}}>
      {nextClsSpot.label.replace(/・.*$/,"")}
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
    </div>
  </button>;
  // 右下のボタン列。スマホで下からカードが出ている間は隠す（案内中は方位ボタンだけ出す）
  const sideBtn={width:44,height:44,borderRadius:22,display:"flex",alignItems:"center",justifyContent:"center",background:T.bg2,border:`1px solid ${T.bdL}`,boxShadow:"0 6px 16px -6px rgba(0,0,0,.4)",cursor:"pointer",color:T.txH,padding:0};
  const btnStack=[];
  if(showMapToggle&&!view3d&&!LK)btnStack.push(<button key="bm" onClick={()=>setBasemap(b=>b==="illust"?"photo":"illust")} style={{...sideBtn,width:"auto",height:36,borderRadius:18,padding:"0 12px",gap:6,fontSize:12,fontWeight:700}}>
    {basemap==="illust"
      ?<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
      :<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>}
    {basemap==="illust"?t("navi.mapPhoto"):t("navi.mapIllust")}
  </button>);
  // 3D表示の切り替え（案内中も使える）。読み込み中は点滅させる
  const loading3d=view3d&&(!mapLibre.ready||!bmData||!features3d||readyMapKey!==map3dKey);
  // 2026-11-25 作り直し：名前のない丸いボタンが 6 つ並び、何のボタンか分かりにくかった → アイコンの下に短い名前。地図の見せ方の
  // 切りかえ（3D・建物の中・表示）は 1 枚のカードにまとめ、いちばん使う「歩いて見る」だけ色のついた文字のボタンにする。並びは下から
  const TILE_W=56;
  const tileCard={display:"flex",flexDirection:"column",width:TILE_W,background:T.bg2,border:`1px solid ${T.bdL}`,borderRadius:14,boxShadow:"0 6px 16px -6px rgba(0,0,0,.35)",overflow:"hidden",flex:"none"};
  const tileBtn=(on)=>({position:"relative",width:"100%",height:52,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:4,padding:0,border:"none",background:on?`${T.accent}1f`:"transparent",color:on?T.accent:T.txH,cursor:"pointer",font:"inherit"});
  const tileName={fontSize:10.5,fontWeight:800,lineHeight:1,whiteSpace:"nowrap"};
  const tileSep=<div style={{height:LK?.5:1,background:T.bdL,flex:"none"}}/>;
  // 歩いて見る（目の高さで。歩いているあいだは 3D の地図が画面の上に出る）：いちばん下に、色のついた文字のボタン
  if(view3d&&!loading3d&&(showMapToggle||guiding)&&!pickerOpen)btnStack.push(<button key="walk" onClick={walkFromMap} title={t("navi.stroll")} aria-label={t("navi.stroll")} style={{height:44,padding:"0 16px 0 12px",borderRadius:22,display:"flex",alignItems:"center",gap:6,border:"none",background:T.accent,color:"#fff",fontSize:13.5,fontWeight:800,boxShadow:"0 6px 16px -6px rgba(0,0,0,.45)",cursor:"pointer",whiteSpace:"nowrap",flex:"none"}}>{WALK_ICON}{t("navi.stroll")}</button>);
  const locateTile=<button title={t("navi.locateMe")} aria-label={t("navi.locateMe")} onClick={()=>{
    if(gpsPos&&view3d&&map3dRef.current){map3dRef.current.flyTo(gpsPos.lat,gpsPos.lng,17.5);return;}
    const map=mapInst.current;
    if(gpsPos&&map){
      if(mapRotated)followTo(map,[gpsPos.lat,gpsPos.lng],Math.max(map.getZoom(),17.5));
      else map.flyTo([gpsPos.lat,gpsPos.lng],Math.max(map.getZoom(),17.5),{duration:0.5});
    }else requestLocation();
  }} style={{...tileBtn(false),color:gpsPos?ROUTE_COL:T.txH}}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="3.2" fill={gpsPos?"currentColor":"none"}/><circle cx="12" cy="12" r="8"/><path d="M12 1.5v3m0 15v3M1.5 12h3m15 0h3"/></svg>
    <span style={tileName}>{t("navi.tileLocate")}</span>
  </button>;
  // 見せ方のカード：3D／建物の中（階のある建物があるときだけ。階を選ぶボタンはカードの左に出る）／表示（見え方・タイムスリップ。
  // 押すと左に選ぶ枠。アイコンはいまの見え方で、時刻に合わせるときは小さく A、過去にいるあいだは年の下 2 けた）
  if((showMapToggle||guiding)&&!pickerOpen){
    const showDetail=view3d&&!loading3d&&features3d?.some(f=>f.type==="floor");
    btnStack.push(<div key="view" className="mapg-tile" style={tileCard}>
      {LK&&showMapToggle&&<>{locateTile}{tileSep}</>}
      <button onClick={toggle3d} title={t("navi.view3d")} aria-label={t("navi.view3d")} aria-pressed={view3d} style={{...tileBtn(view3d),animation:loading3d?"nav3dLoad 1s ease-in-out infinite":"none"}}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7z"/><path d="M3.5 7 12 11.5 20.5 7M12 11.5v10"/></svg>
        <span style={tileName}>3D</span>
      </button>
      {showDetail&&tileSep}
      {showDetail&&<button onClick={toggleDetail3d} title={t("navi.detail")} aria-pressed={detail3d} style={tileBtn(detail3d)}>
        {DETAIL_ICON}
        <span style={tileName}>{t("navi.tileInside")}</span>
      </button>}
      {view3d&&tileSep}
      {view3d&&<button type="button" data-cb-toggle="" onClick={()=>setSlipOpen(v=>!v)} title={t("navi.viewMenu")} aria-label={t("navi.viewMenu")} aria-expanded={!!slipOpen} aria-pressed={!!slip3d} style={tileBtn(slipOpen||!!slip3d)}>
        <span style={{position:"relative",display:"flex"}}>
          {LOOK_ICON[look3d==="auto"?lookPhase3d:look3d]}
          {slip3d?<span style={{position:"absolute",right:-13,bottom:-2,fontSize:8.5,fontWeight:800,lineHeight:1}}>{`'${slip3d.slice(2,4)}`}</span>:look3d==="auto"&&<span style={{position:"absolute",right:-8,bottom:-2,fontSize:8,fontWeight:800,lineHeight:1,opacity:.7}}>A</span>}
        </span>
        <span style={tileName}>{t("navi.tileView")}</span>
      </button>}
      {LK&&!view3d&&showMapToggle&&<>{tileSep}<button type="button" aria-pressed={basemap!=="illust"} onClick={()=>setBasemap(b=>b==="illust"?"photo":"illust")} style={tileBtn(basemap!=="illust")}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
        <span style={tileName}>{t("navi.mapPhoto")}</span>
      </button></>}
    </div>);
  }
  // 現在地（カード 1 枚。名前つき。新しいデザインでは上のカードに入っている）
  if(showMapToggle&&!pickerOpen&&!LK)btnStack.push(<div key="loc" style={tileCard}>{locateTile}</div>);
  if((mapRotated||guiding)&&!(mob&&bottomCardShown&&!guiding)&&!pickerOpen)btnStack.push(<button key="compass" title={guiding?(northUp?t("navi.headingUp"):t("navi.northUp")):t("navi.northUp")} aria-label={t("navi.northUp")} onClick={()=>{
    if(guiding){setNorthUp(v=>!v);setFollowing(true);}
    else if(view3d&&map3dRef.current)map3dRef.current.resetNorth();
    else mapInst.current?.setBearing?.(0);
  }} className={LK?"mapg":undefined} style={{...sideBtn,border:`1.5px solid ${guiding&&northUp?T.accent:T.bdL}`}}>
    <div ref={compassNeedleRef} style={{width:22,height:22,display:"flex",alignItems:"center",justifyContent:"center",transform:`rotate(${view3d&&map3dRef.current?-map3dRef.current.getBearing():mapInst.current?.getBearing?.()||0}deg)`}}>
      <svg width="16" height="22" viewBox="0 0 16 22"><polygon points="8,1 13,11 3,11" fill="#e5534b"/><polygon points="8,21 13,11 3,11" fill={T.txD}/></svg>
    </div>
  </button>);
  if(guiding&&!following)btnStack.push(<button key="recenter" onClick={reCenter} className={LK?"mapg":undefined} style={{...sideBtn,width:"auto",height:40,borderRadius:20,padding:"0 14px",gap:6,color:ROUTE_COL,fontSize:13,fontWeight:700,animation:"navSlideUp .2s ease-out"}}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4m-10-10h4m12 0h4"/></svg>
    {t("navi.recenter")}
  </button>);
  // wrap-reverse で横の向きが入れかわるので、flex-start が右端（幅のちがうカードと「歩いて見る」を右端でそろえる）
  const mapButtons=btnStack.length>0&&<div className="nav-map-tools" style={{position:"absolute",right:LK?12:10,bottom:LK?fromLow(12):mob?118:122,zIndex:999,display:"flex",flexDirection:"column-reverse",flexWrap:"wrap-reverse",alignItems:"flex-start",alignContent:"flex-start",gap:10,maxHeight:LK?"calc(100% - var(--map-foot,0px) - var(--map-head,0px) - 90px)":`calc(100% - ${(mob?118:122)+(mob?120:14)}px)`,minHeight:44}}>{btnStack}</div>;
  const outOfRegionChip=basemap==="illust"&&!view3d&&(outOfRegion||(gpsPos&&!inCampusArea(gpsPos.lat,gpsPos.lng)))&&!guiding&&!bottomCardShown&&!pickerOpen&&<div style={{position:"absolute",left:mob?edge:0,right:mob?(LK?80:64):0,bottom:mob?fromLow(18):24,zIndex:999,display:"flex",justifyContent:mob?"flex-start":"center",pointerEvents:"none"}}>
    <div className={LK?"mapg":undefined} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 8px 8px 14px",borderRadius:20,background:T.bg2,border:`1px solid ${T.bdL}`,boxShadow:"0 6px 16px -6px rgba(0,0,0,.4)",whiteSpace:"nowrap",animation:"navSlideUp .2s ease-out",pointerEvents:"auto"}}>
      <span style={{fontSize:12,color:T.tx}}>{t("navi.illustAreaOnly")}</span>
      <button onClick={()=>setBasemap("photo")} style={{padding:"5px 10px",borderRadius:14,border:"none",background:T.accent,color:"#fff",fontSize:11.5,fontWeight:800,cursor:"pointer"}}>{t("navi.mapPhoto")}</button>
    </div>
  </div>;

  // 位置の誤差が大きいとき（屋内・おおよその位置しか取れない）。1km 以上なら「正確な位置情報」の設定を案内する
  const gpsAcc=gpsPos?.accuracy||0;
  const accChip=gpsAcc>100&&!pickerOpen&&<div style={{position:"absolute",top:fromTop((mob?10:14)+(guiding&&rerouteMsg?110:66)),left:mob?10:0,right:mob?10:0,zIndex:999,display:"flex",justifyContent:"center",pointerEvents:"none"}}>
    <div role="status" className={LK?"mapg":undefined} style={{maxWidth:340,padding:"8px 14px",borderRadius:14,background:T.bg2,border:`1px solid ${T.bdL}`,boxShadow:"0 6px 16px -6px rgba(0,0,0,.4)",animation:"navSlideUp .2s ease-out"}}>
      <div style={{fontSize:12.5,fontWeight:700,color:T.txH}}>{t(gpsAcc>=1000?"navi.accApprox":"navi.accLow",{d:fmtDist(gpsAcc)})}</div>
      {gpsAcc>=1000&&<div style={{fontSize:11.5,color:T.txD,marginTop:2,lineHeight:1.45}}>{t("navi.accApproxHint")}</div>}
    </div>
  </div>;

  return <div className={guiding?"nav-guiding":""} style={{flex:1,position:"relative",overflow:"hidden",...(LK&&mob?mapFace(view3d):null)}}>
    <style>{tipStyle}{`
@keyframes navSlideUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@keyframes navPinPop{0%{opacity:0;transform:scale(.3) translateY(8px)}60%{opacity:1;transform:scale(1.08) translateY(-1px)}100%{opacity:1;transform:scale(1) translateY(0)}}
@keyframes navPinDot{0%{transform:scale(.5)}60%{transform:scale(1.15)}100%{transform:scale(1)}}
@keyframes locPulse{0%,100%{opacity:.6;transform:scale(1)}50%{opacity:1;transform:scale(1.5)}}
@keyframes nav3dLoad{0%,100%{opacity:1}50%{opacity:.45}}
.nav-map-tools{pointer-events:none}
.nav-map-tools>*{pointer-events:auto}
.gps-smooth{transition:transform .3s ease-out!important}
@keyframes navHalo{0%{transform:scale(.55);opacity:.9}100%{transform:scale(1.9);opacity:0}}
@keyframes navPickerIn{from{opacity:0;transform:translateY(-8px) scale(.985)}to{opacity:1;transform:none}}
@keyframes navFlow{to{stroke-dashoffset:-16.1}}
.nav-route-flow{animation:navFlow .8s linear infinite}
@keyframes navPinDrop{0%{transform:translateY(-90px) scale(.7);opacity:0}55%{transform:translateY(3px) scale(1.04);opacity:1}75%{transform:translateY(-7px) scale(1)}100%{transform:translateY(0)}}
@keyframes navPinShadow{0%{transform:translateX(-50%) scale(.2);opacity:0}100%{transform:translateX(-50%) scale(1);opacity:1}}
.nav-pin{position:relative;width:36px;height:46px}
.nav-pin-body{position:absolute;inset:0;transform-origin:50% 100%;filter:drop-shadow(0 3px 4px rgba(0,0,0,.25))}
.nav-pin-drop{animation:navPinDrop .6s cubic-bezier(.3,.9,.4,1.1) both}
.nav-pin-shadow{position:absolute;left:50%;bottom:-1px;width:18px;height:6px;border-radius:50%;background:rgba(0,0,0,.22);transform:translateX(-50%);animation:navPinShadow .6s ease-out both}
.nav-here{position:absolute;left:24px;top:50%;transform:translateY(-50%);padding:4px 9px;border-radius:11px;background:#0e2030;color:#fff;font-size:11px;font-weight:800;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.25);pointer-events:none}
.nav-guiding .nav-here{display:none}
.leaflet-control-zoom{border:none!important;border-radius:14px!important;overflow:hidden;box-shadow:0 6px 16px -6px rgba(0,0,0,.4)!important}
.leaflet-control-zoom a{width:40px!important;height:40px!important;line-height:40px!important;font-size:20px!important;background:${T.bg2}!important;color:${T.txH}!important;border-bottom:1px solid ${T.bd}!important}
.leaflet-control-zoom a:last-child{border-bottom:none!important}
.leaflet-control-zoom a.leaflet-disabled{color:${T.txD}!important;opacity:.45}
.leaflet-control-attribution{font-size:9.5px!important;line-height:1.4!important;padding:0 5px!important;background:${T.bg2}cc!important;color:${T.txD}!important;border-radius:6px 0 0 0}
.leaflet-control-attribution a{color:inherit!important}
    `}</style>
    {/* Full-screen map（zIndex で Leaflet 内部の重なりを閉じ込め、3D表示をその上に重ねる） */}
    <div ref={mapRef} style={{position:"absolute",inset:0,zIndex:0}}/>
    {view3d&&mapLibre.ready&&bmData&&features3d&&<CampusMap3D
      key={map3dKey}
      ref={map3dRef}
      data={bmData}
      trains
      features={features3d}
      streetView={streetView}
      nameMode={nameMode}
      trainXray={trainXray}
      onWalkMode={setWalking3d}
      roomPreview={!guiding && !hasRoute && navPhase==="search" ? tour : null}
      onWalkVisit={stop=>setTour(overviewForStop(stop))}
      onRenderStage={setRenderStage}
      dark={isDarkColor(T.bg)}
      accent={T.accent}
      initialView={leafletView()}
      spots={NAV_SPOTS}
      origin={guiding&&guidingOriginRef.current?guidingOriginRef.current:route?.coords[0]||(origin==="__gps__"?gpsOriginPos:originSpotInfo)}
      dest={destSpotInfo && route ? {...destSpotInfo,...route.coords.at(-1),entry:true} : destSpotInfo||null}
      route={route?.coords||null}
      routeStairs={route?.stairs}
      routeEntrance={entrance}
      avoidStairs={avoidStairs}
      split={split3d}
      gps={gpsPos}
      guiding={guiding}
      follow={following}
      northUp={northUp}
      group={navPhase==="group"&&spotGroup?{prefix:spotGroup,col:SPOT_GROUPS.find(g=>g.prefix===spotGroup)?.col}:null}
      fitPad={{top:(mob?(avoidStairs?223:179):40)+pads.top,bottom:(mob?(originFromGps?297:218):60)+pads.low,left:mob?24:466,right:mob?24:76}}
      onSpotTap={(id)=>spotTapRef.current?.(id)}
      onGroupTap={(id)=>{setDestination(id);setSpotGroup(null);setNavPhase("detail");}}
      onMapClick={()=>{if(navPhaseRef.current==="search")setSearchMin(true);}}
      onUserMove={()=>{if(guidingRef.current)setFollowing(false);}}
      onRotate={(b)=>syncCompass(-b)}
      onLoad={()=>{setReadyMapKey(map3dKey);scheduleView();}}
      onError={()=>{setView3d(false);setNotice3d(true);}}
      lookMode={look3d}
      weather={weather3d} onWeather={setWeather3d}
      onLookPhase={setLookPhase3d}
      detail={detail3d}
      floorsStyle={{right:LK?80:74,bottom:LK?fromLow(66):(mob?118:122)+54,maxHeight:LK?"calc(100% - var(--map-foot,0px) - var(--map-head,0px) - 150px)":`calc(100% - ${(mob?118:122)+54+(mob?120:20)}px)`,overflowY:"auto",padding:"2px 2px 2px 0"}}
      zoomWidth={56}
    />}
    {view3d&&!walking3d&&!guiding&&!pickerOpen&&!bottomCardShown&&!slipOpen&&navPhase==="search"&&
      <CampusTour dark={isDarkColor(T.bg)} selected={tour} onVisit={visitTour} onClose={()=>setTour(null)}
        stage={features3d?.length===0?"error":loading3d?"stage":renderStage}
        onRetry={()=>{setFeatures3d(null);setMapAttempt(v=>v+1);}}
        onWalk={t=>map3dRef.current?.startWalkAt(tourSpawn(t))} onRoute={tourDirections}/>}
    {view3d&&!walking3d&&<CampusDisplay open={slipOpen} close={()=>setSlipOpen(false)}
      showBadge={!pickerOpen&&!bottomCardShown&&!guiding&&!nextClsCard&&navPhase==="search"}
      openClock={()=>setSlipOpen("clock")} mode={look3d} phase={lookPhase3d}
      weather={weather3d} pickWeather={setWeather3d}
      names={nameMode} pickNames={pickNames} pickLook={pickLook3d}
      xray={trainXray} pickXray={pickXray}
      slipDay={slip3d} pickEra={pickSlip} eras={!loading3d&&(hasEras3d||!!slip3d)} />}
    {slipNote&&view3d&&<div style={{position:"absolute",left:0,right:0,bottom:mob?fromLow(18):24,zIndex:1001,display:"flex",justifyContent:"center",pointerEvents:"none"}}>
      <div style={{padding:"8px 14px",borderRadius:16,background:"rgba(14,32,48,.88)",color:"#fff",fontSize:12.5,fontWeight:700,boxShadow:"0 6px 16px -6px rgba(0,0,0,.5)",animation:"navSlideUp .2s ease-out"}}>{slipNote==="now"?t("navi.slipBackNote"):t("navi.slipToNote",{era:t(SLIP_ERAS.find(e=>e.id===slipNote)?.label||"navi.slip")})}</div>
    </div>}
    {lookNote&&view3d&&<div style={{position:"absolute",left:0,right:0,bottom:mob?fromLow(18):24,zIndex:1001,display:"flex",justifyContent:"center",pointerEvents:"none"}}>
      <div style={{padding:"8px 14px",borderRadius:16,background:"rgba(14,32,48,.88)",color:"#fff",fontSize:12.5,fontWeight:700,boxShadow:"0 6px 16px -6px rgba(0,0,0,.5)",animation:"navSlideUp .2s ease-out"}}>{t("navi.look").replace(/（.*$|\s*\(.*$/,"")}：{lookNote==="auto"?`${t("navi.lookAuto")}（${t(LOOK_LABEL[lookPhase3d])}）`:t(LOOK_LABEL[lookNote])}</div>
    </div>}
    {notice3d&&<div style={{position:"absolute",left:0,right:0,bottom:mob?fromLow(18):24,zIndex:1001,display:"flex",justifyContent:"center",pointerEvents:"none"}}>
      <div style={{padding:"8px 14px",borderRadius:16,background:"rgba(14,32,48,.88)",color:"#fff",fontSize:12.5,fontWeight:700,boxShadow:"0 6px 16px -6px rgba(0,0,0,.5)",animation:"navSlideUp .2s ease-out"}}>{t("navi.view3dUnsupported")}</div>
    </div>}
    {/* Floating UI */}
    {!guiding&&searchCard}
    {nextClsCard}
    {outOfRegionChip}
    {accChip}
    {routeCard}
    {routePill}
    {noRouteCard}
    {/* 位置情報: 事前説明（未同意時のみ・検索画面のとき） / 拒否時の案内 */}
    {locPromptShown&&<div role="dialog" aria-live="polite" className={LK?"lk mapg":undefined} style={{position:"absolute",left:mob?edge:14,right:mob?edge:"auto",bottom:mob?(LK?fromLow(12):16):20,width:mob?"auto":cardW,zIndex:1000,padding:"12px 14px",background:T.bg2,borderRadius:14,boxShadow:"0 4px 20px rgba(0,0,0,.35)",border:`1px solid ${T.bd}`}}>
      {locDeniedMsg?<>
        <div style={{fontSize:13,fontWeight:700,color:T.txH}}>{t("navi.locDeniedTitle")}</div>
        <div style={{fontSize:12,color:T.txD,marginTop:4,lineHeight:1.5}}>{t("navi.locDeniedBody")}</div>
        <div style={{display:"flex",justifyContent:"flex-end",marginTop:10}}>
          <button onClick={()=>setLocDeniedMsg(false)} style={{padding:"6px 14px",borderRadius:8,border:`1px solid ${T.bd}`,background:"transparent",cursor:"pointer",fontSize:12,fontWeight:600,color:T.txD}}>{t("navi.locClose")}</button>
        </div>
      </>:<>
        <div style={{fontSize:13,fontWeight:700,color:T.txH}}>{t("navi.locPromptTitle")}</div>
        <div style={{fontSize:12,color:T.txD,marginTop:4,lineHeight:1.5}}>{t("navi.locPromptBody")}</div>
        <div className={LK?"map-two":undefined} style={{display:"flex",gap:8,justifyContent:"flex-end",marginTop:10}}>
          <button onClick={()=>saveLocConsent("declined")} style={{padding:"6px 14px",borderRadius:8,border:`1px solid ${T.bd}`,background:"transparent",cursor:"pointer",fontSize:12,fontWeight:600,color:T.txD}}>{t("navi.locNotNow")}</button>
          <button className="mapg-go" onClick={requestLocation} style={{padding:"6px 14px",borderRadius:8,border:"none",background:"#4285f4",cursor:"pointer",fontSize:12,fontWeight:700,color:"#fff"}}>{t("navi.locAllow")}</button>
        </div>
      </>}
    </div>}
    {/* 案内中: 終了ボタン（searchCardが非表示のため） */}
    {guiding&&<div className={LK?"lk":undefined} style={{position:"absolute",top:mob?fromTop(10):14,left:mob?edge:14,right:mob?edge:"auto",width:cardW,zIndex:1000}}>
      <div className={LK?"mapg":undefined} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 14px",background:T.bg2,borderRadius:14,boxShadow:"0 4px 20px rgba(0,0,0,.4)",border:`1px solid #4de8b060`}}>
        <div style={{width:8,height:8,borderRadius:"50%",background:following?"#4de8b0":"#888",animation:following?"locPulse 1.5s infinite":"none",flexShrink:0}}/>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:11.5,fontWeight:700,color:following?"#2fbf86":"#888",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{following?t("navi.guiding"):t("navi.freeControl")}{destSpotInfo?` ・ ${destSpotInfo.label}`:""}</div>
          {route&&<div style={{fontSize:14.5,fontWeight:800,color:T.txH,marginTop:1,whiteSpace:"nowrap"}}>{t("navi.remaining",{dist:fmtDist(liveDist||0),min:liveMin})} ・ {t("navi.etaAt",{time:etaText})}</div>}
        </div>
        <button onClick={stopGuiding} style={{padding:"5px 12px",borderRadius:8,border:`1px solid ${T.red}40`,background:`${T.red}10`,cursor:"pointer",fontSize:11,fontWeight:600,color:T.red}}>{t("navi.stop")}</button>
      </div>
    </div>}
    {/* ルートを再検索したとき */}
    {guiding&&rerouteMsg&&<div style={{position:"absolute",top:fromTop((mob?10:14)+66),left:0,right:0,zIndex:1000,display:"flex",justifyContent:"center",pointerEvents:"none"}}>
      <div style={{padding:"7px 14px",borderRadius:16,background:"rgba(14,32,48,.88)",color:"#fff",fontSize:12.5,fontWeight:700,boxShadow:"0 6px 16px -6px rgba(0,0,0,.5)",animation:"navSlideUp .2s ease-out"}}>{t("navi.rerouted")}</div>
    </div>}
    {/* 到着 */}
    {arrived&&<div className={LK?"lk mapg":undefined} style={{position:"absolute",bottom:mob?fromLow(12):20,left:mob?12:14,right:mob?12:"auto",width:cardW,zIndex:1001,display:"flex",alignItems:"center",gap:12,padding:"14px 14px 14px 16px",background:T.bg2,borderRadius:20,border:`1px solid ${T.accent}55`,boxShadow:"0 18px 40px -18px rgba(0,0,0,.5)",boxSizing:"border-box",animation:"navSlideUp .25s ease-out"}}>
      <div style={{width:44,height:44,borderRadius:22,background:T.accent,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:12,fontWeight:800,color:T.accent}}>{t("navi.arrived")}</div>
        <div style={{fontSize:17,fontWeight:800,color:T.txH,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{arrived.spot.label}</div>
      </div>
      <button onClick={()=>setArrived(null)} style={{padding:"8px 14px",borderRadius:12,border:`1px solid ${T.bd}`,background:T.bg3,color:T.txH,fontSize:12.5,fontWeight:700,cursor:"pointer",flexShrink:0}}>{t("common.close")}</button>
    </div>}
    {/* 右下のボタン列（下から: 航空写真/イラスト → 現在地 → 方位） */}
    {mapButtons}
    {/* ── Tips Modal ── */}
    {tipsOpen&&destSpotInfo?.meta?.tips&&(()=>{
      const col=destSpotInfo.col;
      const secIcons=[
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4-4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>,
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>,
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 10h20"/></svg>,
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z"/></svg>,
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
      ];
      return <div data-sheet-bg="" style={{position:"fixed",inset:0,zIndex:9999,display:"flex",alignItems:"flex-end",justifyContent:"center",animation:"navFadeIn .2s ease-out"}} onClick={()=>setTipsOpen(false)}>
        <div data-sheet-dim="" style={{position:"absolute",inset:0,background:"rgba(0,0,0,.55)",backdropFilter:"blur(4px)"}}/>
        <div data-sheet="" onClick={e=>e.stopPropagation()} style={{position:"relative",width:"100%",maxWidth:480,maxHeight:"85vh",margin:mob?0:"0 16px 16px",borderRadius:mob?"20px 20px 0 0":20,background:T.bg2,border:`1px solid ${T.bd}`,boxShadow:"0 -4px 40px rgba(0,0,0,.5)",display:"flex",flexDirection:"column",animation:"navSlideUp .25s ease-out"}}>
          {/* Handle bar */}
          {mob&&<div style={{display:"flex",justifyContent:"center",padding:"10px 0 0"}}><div style={{width:36,height:4,borderRadius:2,background:T.bdL}}/></div>}
          {/* Header */}
          <div style={{padding:"16px 20px 12px",borderBottom:`1px solid ${T.bd}`,display:"flex",alignItems:"center",gap:12,flexShrink:0}}>
            <div style={{width:40,height:40,borderRadius:12,background:`${col}20`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={col} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            </div>
            <div style={{flex:1}}>
              <div style={{fontSize:16,fontWeight:700,color:T.txH}}>{t("navi.firstTimeGuide")}</div>
              <div style={{fontSize:11,color:T.txD,marginTop:1}}>{t("navi.visitManners",{name:destSpotInfo.label})}</div>
            </div>
            <button data-sheet-x="" onClick={()=>setTipsOpen(false)} style={{width:32,height:32,borderRadius:"50%",border:`1px solid ${T.bd}`,background:T.bg3,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:T.txD,flexShrink:0}}>{I.x}</button>
          </div>
          {/* Scrollable body */}
          <div style={{flex:1,overflowY:"auto",padding:"12px 16px 20px",WebkitOverflowScrolling:"touch"}}>
            <div style={{fontSize:11,color:T.txD,lineHeight:1.6,marginBottom:14,padding:"8px 12px",borderRadius:8,background:`${col}08`,borderLeft:`3px solid ${col}40`}}>
              カウンター4席・ワンオペの超個人店。店主のこだわりが強めですが、それも含めて愛されるお店です。気持ちよく食べるために知っておくと安心なことをまとめました。
            </div>
            {destSpotInfo.meta.tips.map((sec,si)=><div key={si} style={{marginBottom:si<destSpotInfo.meta.tips.length-1?16:0}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                <div style={{width:28,height:28,borderRadius:8,background:`${col}15`,display:"flex",alignItems:"center",justifyContent:"center",color:col,flexShrink:0}}>{secIcons[si]||secIcons[0]}</div>
                <span style={{fontSize:13,fontWeight:700,color:T.txH}}>{sec.title}</span>
                <span style={{fontSize:10,color:T.txD,background:T.bg3,padding:"2px 7px",borderRadius:10}}>{t("navi.itemsCount",{n:sec.items.length})}</span>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:1}}>
                {sec.items.map((item,ii)=><div key={ii} style={{display:"flex",alignItems:"flex-start",gap:8,padding:"6px 10px",borderRadius:8,background:ii%2===0?"transparent":T.bg3}}>
                  <span style={{fontSize:10,fontWeight:700,color:`${col}90`,width:16,textAlign:"right",flexShrink:0,marginTop:1}}>{ii+1}.</span>
                  <span style={{fontSize:12,color:T.tx,lineHeight:1.5}}>{item}</span>
                </div>)}
              </div>
            </div>)}
            {/* ── 1ミリも怒ってないタイムライン ── */}
            {destSpotInfo.meta.notAngry&&<div style={{marginTop:20}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                <div style={{width:28,height:28,borderRadius:8,background:`${T.red}15`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.red} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                </div>
                <div style={{flex:1}}>
                  <span style={{fontSize:13,fontWeight:700,color:T.txH}}>１ミリも怒ってないのですが</span>
                  <div style={{fontSize:10,color:T.txD}}>撤去・廃止の歴史</div>
                </div>
              </div>
              <div style={{position:"relative",paddingLeft:14}}>
                <div style={{position:"absolute",left:5,top:4,bottom:4,width:2,background:`${T.red}20`,borderRadius:1}}/>
                {destSpotInfo.meta.notAngry.map((ev,ei)=><div key={ei} style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:ei<destSpotInfo.meta.notAngry.length-1?2:0,padding:"5px 8px",borderRadius:8,background:ei%2===0?"transparent":T.bg3,position:"relative"}}>
                  <div style={{position:"absolute",left:-10,top:10,width:8,height:8,borderRadius:"50%",background:T.bg2,border:`2px solid ${T.red}50`}}/>
                  <span style={{fontSize:9,fontWeight:600,color:T.txD,width:52,flexShrink:0,marginTop:2}}>{ev.date}</span>
                  <span style={{fontSize:11,color:T.tx,lineHeight:1.5}}>{ev.text}</span>
                </div>)}
              </div>
            </div>}
            <div style={{marginTop:16,padding:"10px 12px",borderRadius:8,background:T.bg3,fontSize:11,color:T.txD,lineHeight:1.5,textAlign:"center"}}>
              店主いわく「僕が口に出してるだけで、ラーメン屋さんみんな思ってること」とのこと。リスペクトを持って美味しくいただきましょう。
            </div>
            <a href="https://www.youtube.com/watch?v=FIiwCPRcMbk" target="_blank" rel="noopener noreferrer" style={{display:"flex",alignItems:"center",gap:10,marginTop:10,padding:"10px 12px",borderRadius:8,background:"#ff000012",border:"1px solid #ff000025",textDecoration:"none",cursor:"pointer",transition:"background .15s"}} onMouseEnter={e=>e.currentTarget.style.background="#ff000020"} onMouseLeave={e=>e.currentTarget.style.background="#ff000012"}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="2" y="4" width="20" height="16" rx="3" fill="#ff0000"/><polygon points="10,8.5 16,12 10,15.5" fill="#fff"/></svg>
              <div style={{flex:1}}>
                <div style={{fontSize:12,fontWeight:600,color:T.txH}}>なるメンルールブック</div>
                <div style={{fontSize:10,color:T.txD}}>店主本人が解説する元動画</div>
              </div>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.txD} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </a>
            <a href="https://x.com/NARUTOmoMENMAmo" target="_blank" rel="noopener noreferrer" style={{display:"flex",alignItems:"center",gap:10,marginTop:6,padding:"10px 12px",borderRadius:8,background:`${T.txH}08`,border:`1px solid ${T.txH}15`,textDecoration:"none",cursor:"pointer",transition:"background .15s"}} onMouseEnter={e=>e.currentTarget.style.background=`${T.txH}14`} onMouseLeave={e=>e.currentTarget.style.background=`${T.txH}08`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill={T.txH}><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              <div style={{flex:1}}>
                <div style={{fontSize:12,fontWeight:600,color:T.txH}}>@NARUTOmoMENMAmo</div>
                <div style={{fontSize:10,color:T.txD}}>営業情報はここでチェック</div>
              </div>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.txD} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </a>
          </div>
        </div>
      </div>;
    })()}
  </div>;
};
