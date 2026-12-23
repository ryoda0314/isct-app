import { useState } from "react";
import { T, LK } from "./theme.js";
import { Card, Head, Row, Tile, Badge } from "./components/LookKit.jsx";
import { t, locName } from "./i18n.js";
import { I } from "./icons.jsx";
import { Av } from "./shared.jsx";
import { isNative } from "./capacitor.js";
import { openInSystemBrowser } from "./openMaterial.js";
import { openPastExams } from "./pastExams.js";
import { openLmsPage } from "./plugins/portalWebView.js";
import { useCareerVisible } from "./careerAccess.js";
import { GlassNav } from "./components/GlassNav.jsx";
// ============================================================

const SideItem=({icon,label,on,click,badge,compact})=>(
  <button onClick={click} title={compact?label:undefined} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:compact?"center":"flex-start",gap:compact?0:8,padding:compact?"7px 0":"7px 10px",borderRadius:8,border:"none",cursor:"pointer",background:on?`${T.accent}14`:"transparent",color:on?T.txH:T.tx,fontSize:12.5,fontWeight:on?600:400,textAlign:"left",borderLeft:on?`2px solid ${T.accent}`:"2px solid transparent",position:"relative"}}>
    <span style={{color:on?T.accent:T.txD,display:"flex",flexShrink:0}}>{icon}</span>
    {!compact&&<span style={{flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{label}</span>}
    {badge===null?<span style={{minWidth:compact?14:16,height:compact?14:16,display:"flex",alignItems:"center",justifyContent:"center",position:compact?"absolute":"static",top:compact?2:undefined,right:compact?2:undefined}}><span style={{width:12,height:12,borderRadius:"50%",border:`2px solid ${T.accent}`,borderTopColor:"transparent",animation:"mnSpin .6s linear infinite",display:"block"}}/></span>:badge>0&&<span style={{minWidth:compact?14:16,height:compact?14:16,borderRadius:8,background:T.red,color:"#fff",fontSize:compact?7:9,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",padding:"0 3px",position:compact?"absolute":"static",top:compact?2:undefined,right:compact?2:undefined}}>{badge}</span>}
  </button>
);

const DSide=({cid,did,view,setView,setCid,setDid,setCh,ac,unreadN,dmUnread=0,courses=[],depts=[],schools=[],user={},quarter,academicYear,pendingFriendCount=0,userUnit=null,compact=false,narrow=false,hasMed=false})=>{
  const [moreOpen,setMoreOpen]=useState(false);
  const extras=["grades","grading","reg","ttbuild","exams","acadCal","textbooks","pdftools","freeroom","events","career","pomo","music","bmarks"];
  const careerOn=useCareerVisible(user?.isAdmin);
  const isExtra=extras.includes(view);
  const W=compact?56:narrow?150:180;
  const cp=compact;
  // セクション見出し（コンパクト時は区切り線のみでグループを示す）
  const secHdr=(label)=>cp
    ? <div style={{width:"calc(100% - 8px)",height:1,background:T.bd,margin:"5px auto"}}/>
    : <div style={{padding:"9px 10px 3px",fontSize:10,fontWeight:700,color:T.txD,letterSpacing:.5}}>{label}</div>;
  return(
  <div style={{width:W,background:T.bg2,display:"flex",flexDirection:"column",borderRight:`1px solid ${T.bd}`,flexShrink:0,overflowY:"auto",transition:"width .15s ease"}}>
    <div style={{padding:cp?"10px 0 8px":"12px 10px 8px",fontWeight:800,fontSize:cp?11:15,color:T.txH,letterSpacing:-.3,textAlign:cp?"center":"left"}}>{cp?"ST":"ScienceTokyo App"}</div>
    <div style={{padding:cp?"0 4px":"0 6px"}}>
      <SideItem icon={I.home} label={t("nav.home")} on={view==="home"} click={()=>setView("home")} compact={cp}/>
      <SideItem icon={I.search} label={t("nav.search")} on={view==="search"} click={()=>setView("search")} compact={cp}/>

      {secHdr(t("sidebar.study"))}
      <SideItem icon={I.cal} label={t("nav.timetable")} on={view==="timetable"} click={()=>setView("timetable")} compact={cp}/>
      {hasMed&&<SideItem icon={I.cal} label={t("nav.medTimetable")} on={view==="med-tt"} click={()=>setView("med-tt")} compact={cp}/>}
      <SideItem icon={I.attend} label={t("nav.attendance")} on={view==="attendance"} click={()=>setView("attendance")} compact={cp}/>
      <SideItem icon={I.pen} label={t("nav.notes")} on={view==="notes"} click={()=>setView("notes")} compact={cp}/>
      <SideItem icon={I.tasks} label={t("nav.tasks")} on={view==="tasks"} click={()=>setView("tasks")} badge={ac} compact={cp}/>

      {secHdr(t("sidebar.social"))}
      <SideItem icon={I.mail} label="DM" on={view==="dm"} click={()=>setView("dm")} badge={dmUnread} compact={cp}/>
      <SideItem icon={I.users} label={t("nav.friends")} on={view==="friends"} click={()=>setView("friends")} badge={pendingFriendCount} compact={cp}/>
      <SideItem icon={I.circle} label={t("nav.circles")} on={view==="circles"} click={()=>setView("circles")} compact={cp}/>
      <SideItem icon={I.globe} label={t("nav.languages")} on={view==="languages"} click={()=>setView("languages")} compact={cp}/>
      <SideItem icon={I.bell} label={t("nav.notif")} on={view==="notif"} click={()=>setView("notif")} badge={unreadN} compact={cp}/>

      {secHdr(t("sidebar.campus"))}
      <SideItem icon={I.map} label={t("nav.navigation")} on={view==="navigation"} click={()=>setView("navigation")} compact={cp}/>
      <SideItem icon={I.users||I.map} label={t("nav.vcampus")} on={view==="vcampus"} click={()=>setView("vcampus")} compact={cp}/>
      <SideItem icon={I.book} label={t("nav.library")} on={view==="library"} click={()=>setView("library")} compact={cp}/>
      <SideItem icon={I.pin} label="Taki Plaza" on={view==="takiplaza"} click={()=>setView("takiplaza")} compact={cp}/>
      <SideItem icon={I.dumbbell} label={t("tool.gym")} on={view==="gym"} click={()=>setView("gym")} compact={cp}/>
      <SideItem icon={I.swallow} label={t("tool.tsubame")} on={view==="tsubame"} click={()=>setView("tsubame")} compact={cp}/>
      <SideItem icon={I.train} label={t("nav.train")} on={view==="train"} click={()=>setView("train")} compact={cp}/>
      <SideItem icon={I.grad} label={t("nav.freshman")} on={view==="freshman"} click={()=>setView("freshman")} compact={cp}/>
      <SideItem icon={I.star} label={t("nav.festival")} on={view==="festival"} click={()=>setView("festival")} compact={cp}/>
      <SideItem icon={I.cal} label={t("nav.calendar")} on={view==="calendar"} click={()=>setView("calendar")} compact={cp}/>
      <SideItem icon={I.clip} label={t("nav.pocket")} on={view==="pocket"} click={()=>setView("pocket")} compact={cp}/>

      {secHdr("")}
      <SideItem icon={I.more} label={t("nav.tools")} on={moreOpen||isExtra} click={()=>setMoreOpen(p=>!p)} compact={cp}/>
    </div>
    <div style={{width:cp?"calc(100% - 8px)":"calc(100% - 20px)",height:1,background:T.bd,margin:cp?"6px 4px":"6px 10px"}}/>
    <div style={{padding:cp?"0 4px":"0 6px"}}>
      {(()=>{const on=did==="global:sandbox"&&view==="dept";return(
        <button title={cp?t("nav.testground"):undefined} onClick={()=>{setDid("global:sandbox");setView("dept");setCh("chat");}} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:cp?"center":"flex-start",gap:cp?0:8,padding:cp?"5px 0":"5px 10px",borderRadius:8,border:"none",cursor:"pointer",background:on?"#6366f114":"transparent",color:on?T.txH:T.tx,fontSize:12,textAlign:"left",borderLeft:on?"2px solid #6366f1":"2px solid transparent"}}>
          <div style={{width:24,height:24,borderRadius:6,background:on?"#6366f1":"#6366f130",display:"flex",alignItems:"center",justifyContent:"center",color:on?"#fff":"#6366f1",fontSize:10,fontWeight:700,flexShrink:0}}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
          </div>
          {!cp&&<span>{t("nav.testground")}</span>}
        </button>
      );})()}
    </div>
    {schools.length>0&&<>
      <div style={{width:cp?"calc(100% - 8px)":"calc(100% - 20px)",height:1,background:T.bd,margin:cp?"6px 4px":"6px 10px"}}/>
      {!cp&&<div style={{padding:"0 10px 2px",fontSize:10,fontWeight:700,color:T.txD,letterSpacing:.4}}>{t("sidebar.schools")}</div>}
      <div style={{padding:cp?"0 4px":"0 6px"}}>
        {schools.map(s=>{const on=did===s.prefix&&view==="dept";return(
          <button key={s.prefix} title={cp?s.name:undefined} onClick={()=>{setDid(s.prefix);setView("dept");setCh("timeline");}} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:cp?"center":"flex-start",gap:cp?0:8,padding:cp?"5px 0":"5px 10px",borderRadius:8,border:"none",cursor:"pointer",background:on?`${s.col}14`:"transparent",color:on?T.txH:T.tx,fontSize:12,textAlign:"left",borderLeft:on?`2px solid ${s.col}`:"2px solid transparent"}}>
            <div style={{width:24,height:24,borderRadius:6,background:on?s.col:`${s.col}30`,display:"flex",alignItems:"center",justifyContent:"center",color:on?"#fff":s.col,fontSize:8,fontWeight:700,flexShrink:0}}>{s.name.slice(0,2)}</div>
            {!cp&&<span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{locName(s)}</span>}
          </button>
        );})}
      </div>
    </>}
    {depts.length>0&&<>
      <div style={{width:cp?"calc(100% - 8px)":"calc(100% - 20px)",height:1,background:T.bd,margin:cp?"6px 4px":"6px 10px"}}/>
      {!cp&&<div style={{padding:"0 10px 2px",fontSize:10,fontWeight:700,color:T.txD,letterSpacing:.4}}>{t("sidebar.depts")}</div>}
      <div style={{padding:cp?"0 4px":"0 6px"}}>
        {depts.map(d=>{const on=did===d.prefix&&view==="dept";return(
          <button key={d.prefix} title={cp?d.name:undefined} onClick={()=>{setDid(d.prefix);setView("dept");setCh("timeline");}} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:cp?"center":"flex-start",gap:cp?0:8,padding:cp?"5px 0":"5px 10px",borderRadius:8,border:"none",cursor:"pointer",background:on?`${d.col}14`:"transparent",color:on?T.txH:T.tx,fontSize:12,textAlign:"left",borderLeft:on?`2px solid ${d.col}`:"2px solid transparent"}}>
            <div style={{width:24,height:24,borderRadius:6,background:on?d.col:`${d.col}30`,display:"flex",alignItems:"center",justifyContent:"center",color:on?"#fff":d.col,fontSize:8,fontWeight:700,flexShrink:0}}>{d.prefix.slice(0,3)}</div>
            {!cp&&<span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{locName(d)}</span>}
          </button>
        );})}
      </div>
    </>}
    {userUnit&&<>
      <div style={{width:cp?"calc(100% - 8px)":"calc(100% - 20px)",height:1,background:T.bd,margin:cp?"6px 4px":"6px 10px"}}/>
      {!cp&&<div style={{padding:"0 10px 2px",fontSize:10,fontWeight:700,color:T.txD,letterSpacing:.4}}>{t("sidebar.unit")} — {userUnit.yg}</div>}
      <div style={{padding:cp?"0 4px":"0 6px"}}>
        {(()=>{const on=did===userUnit.prefix&&view==="dept";const col=userUnit.col;return(
          <button title={cp?`${t("sidebar.unit")}${userUnit.num}`:undefined} onClick={()=>{setDid(userUnit.prefix);setView("dept");setCh("timeline");}} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:cp?"center":"flex-start",gap:cp?0:8,padding:cp?"5px 0":"5px 10px",borderRadius:8,border:"none",cursor:"pointer",background:on?`${col}14`:"transparent",color:on?T.txH:T.tx,fontSize:12,textAlign:"left",borderLeft:on?`2px solid ${col}`:"2px solid transparent"}}>
            <div style={{width:24,height:24,borderRadius:6,background:on?col:`${col}30`,display:"flex",alignItems:"center",justifyContent:"center",color:on?"#fff":col,fontSize:8,fontWeight:700,flexShrink:0}}>U{userUnit.num}</div>
            {!cp&&<span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t("sidebar.unit")}{userUnit.num}</span>}
          </button>
        );})()}
      </div>
    </>}
    <div style={{width:cp?"calc(100% - 8px)":"calc(100% - 20px)",height:1,background:T.bd,margin:cp?"6px 4px":"6px 10px"}}/>
    {!cp&&<div style={{padding:"0 10px 2px",fontSize:10,fontWeight:700,color:T.txD,letterSpacing:.4}}>COURSES{academicYear?` (${academicYear}${t("sidebar.nendo")}${quarter?` ${quarter}Q`:""})`:(quarter?` (${quarter}Q)`:"")}</div>}
    <div style={{padding:cp?"0 4px":"0 6px",flex:1}}>
      {courses.filter(c=>(!quarter||(c.quarters?.length?c.quarters.includes(quarter):c.quarter===quarter))&&(!academicYear||c.year===academicYear)).map(c=>{const on=cid===c.id&&view==="course";return(
        <button key={c.id} title={cp?c.name:undefined} onClick={()=>{setCid(c.id);setCh("materials");setView("course");}} style={{width:"100%",display:"flex",alignItems:"center",justifyContent:cp?"center":"flex-start",gap:cp?0:8,padding:cp?"5px 0":"5px 10px",borderRadius:8,border:"none",cursor:"pointer",background:on?`${c.col}14`:"transparent",color:on?T.txH:T.tx,fontSize:12,textAlign:"left",borderLeft:on?`2px solid ${c.col}`:"2px solid transparent"}}>
          <div style={{width:24,height:24,borderRadius:6,background:on?c.col:`${c.col}30`,display:"flex",alignItems:"center",justifyContent:"center",color:on?"#fff":c.col,fontSize:9,fontWeight:700,flexShrink:0}}>{c.code?.split(".")[1]?.slice(0,2)||c.code?.slice(0,2)||"?"}</div>
          {!cp&&<span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.name}</span>}
        </button>
      );})}
    </div>
    <div style={{padding:cp?"6px 4px 10px":"6px 6px 10px"}}>
      {user.isAdmin&&<SideItem icon={I.shield} label={t("nav.admin")} on={view==="admin"} click={()=>setView("admin")} compact={cp}/>}
      <SideItem icon={I.user1} label={user.name||t("nav.profile")} on={view==="profile"} click={()=>setView("profile")} compact={cp}/>
    </div>
    {moreOpen&&<>
      <div onClick={()=>setMoreOpen(false)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.4)",zIndex:998}}/>
      <div style={{position:"fixed",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:320,background:T.bg2,border:`1px solid ${T.bdL}`,borderRadius:16,padding:16,zIndex:999,boxShadow:"0 20px 60px rgba(0,0,0,.6)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <span style={{fontWeight:700,color:T.txH,fontSize:15}}>Tools</span>
          <button onClick={()=>setMoreOpen(false)} style={{background:"none",border:"none",color:T.txD,cursor:"pointer",display:"flex"}}>{I.x}</button>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {[
            {title:t("sidebar.study"),items:[
              {id:"grades",i:I.grad,l:t("tool.grades"),c:T.accentSoft},
              {id:"grading",i:I.bar,l:t("nav.grading"),c:T.accent},
              {id:"reg",i:I.pen,l:t("tool.reg"),c:T.accent},
              {id:"ttbuild",i:I.cal,l:t("nav.ttbuild"),c:T.accent},
              {id:"exams",i:I.clip,l:t("tool.exams"),c:T.red},
              {id:"acadCal",i:I.cal,l:t("tool.acadCal"),c:"#6366f1"},
              {id:"textbooks",i:I.book,l:t("nav.textbooks"),c:T.green},
              {id:"pdftools",i:I.file,l:t("nav.pdftools"),c:T.red},
            ]},
            {title:t("sidebar.campus"),items:[
              {id:"freeroom",i:I.pin,l:t("tool.freeroom"),c:T.green},
              {id:"events",i:I.event,l:t("tool.events"),c:T.orange},
              ...(careerOn?[{id:"career",i:I.briefcase,l:t("nav.career"),c:"#d97706"}]:[]),
            ]},
            {title:t("more.utility"),items:[
              {id:"pomo",i:I.play,l:t("tool.pomo"),c:T.green},
              {id:"music",i:I.music,l:t("tool.music"),c:"#FF2D55"},
              {id:"bmarks",i:I.bmark,l:t("tool.bmarks"),c:T.txD},
            ]},
          ].map(g=>(
            <div key={g.title}>
              <div style={{fontSize:10,fontWeight:700,color:T.txD,letterSpacing:.5,marginBottom:7}}>{g.title}</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                {g.items.map(n=>
                  <button key={n.id} onClick={()=>{setView(n.id);setMoreOpen(false);}} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6,padding:"14px 8px",borderRadius:12,border:view===n.id?`2px solid ${n.c}`:`1px solid ${T.bd}`,background:view===n.id?`${n.c}10`:T.bg3,cursor:"pointer",transition:"all .12s"}}>
                    <span style={{color:n.c,display:"flex"}}>{n.i}</span>
                    <span style={{fontSize:12,fontWeight:view===n.id?600:400,color:view===n.id?T.txH:T.tx}}>{n.l}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>}
  </div>);
};

const UserRow=({u,isOnline})=>(
  <div style={{display:"flex",alignItems:"center",gap:6,padding:"3px 12px"}}>
    <div style={{position:"relative"}}>
      <div style={{width:20,height:20,borderRadius:"50%",background:isOnline?(u.col||"#888"):`${T.txD}40`,display:"flex",alignItems:"center",justifyContent:"center",color:isOnline?"#fff":T.txD,fontSize:8,fontWeight:700}}>{(u.name||"?")[0]}</div>
      <div style={{position:"absolute",bottom:-1,right:-1,width:7,height:7,borderRadius:"50%",background:isOnline?T.green:T.txD,border:`1.5px solid ${T.bg2}`}}/>
    </div>
    <span style={{fontSize:11,color:isOnline?T.txH:T.txD,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{u.name||`User ${u.id}`}</span>
  </div>
);

const DChan=({course,dept,ch,setCh,online=[],members=[],compact=false})=>{
  const isDept=!!dept;
  const chs=isDept
    ?[{id:"timeline",n:t("chan.timeline"),i:I.feed},{id:"chat",n:t("chan.chat"),i:I.chat}]
    :[{id:"materials",n:t("chan.materials"),i:I.clip},{id:"assignments",n:t("chan.assignments"),i:I.tasks},{id:"timeline",n:t("chan.timeline"),i:I.feed},{id:"chat",n:t("chan.chat"),i:I.chat}];
  const col=isDept?dept.col:course?.col;
  const memberIds=new Set(members.map(m=>String(m.id)));
  const onlineMembers=online.filter(u=>memberIds.has(String(u.id)));
  const onlineIds=new Set(onlineMembers.map(u=>String(u.id)));
  const offline=members.filter(m=>!onlineIds.has(String(m.id)));
  const W=compact?160:210;
  const [lmsLoading,setLmsLoading]=useState(false);
  const goLms=async(url)=>{
    if(!url)return;
    if(!isNative()){window.open(url,"_blank","noopener");return;}
    setLmsLoading(true);
    try{
      const r=await fetch("/api/auth/credentials?type=isct",{headers:{"x-app-platform":"capacitor"}});
      if(!r.ok)throw new Error("認証情報の取得に失敗");
      const{userId,password,totpCode}=await r.json();
      await openLmsPage(url,{userId,password,totpCode});
    }catch(e){
      console.error('[LMS]',e);
      // 自動ログイン不可時はアプリ内ブラウザにフォールバック
      openInSystemBrowser(url);
    }
    setLmsLoading(false);
  };
  return(
    <div style={{width:W,background:T.bg2,display:"flex",flexDirection:"column",borderRight:`1px solid ${T.bd}`,flexShrink:0,transition:"width .15s ease"}}>
      <div style={{padding:compact?"10px 10px 8px":"13px 12px 10px",borderBottom:`1px solid ${T.bd}`}}>
        {isDept?<>
          <div style={{display:"flex",alignItems:"center",gap:5}}><div style={{width:8,height:8,borderRadius:"50%",background:dept.col}}/><span style={{fontWeight:700,color:T.txH,fontSize:compact?12:14,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{dept.prefix}</span></div>
          <div style={{fontSize:compact?10:11,color:T.txD,marginTop:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{locName(dept)}</div>
        </>:<>
          <div style={{display:"flex",alignItems:"center",gap:5}}><div style={{width:8,height:8,borderRadius:"50%",background:course.col}}/><span style={{fontWeight:700,color:T.txH,fontSize:compact?12:14}}>{course.code}</span></div>
          <div style={{fontSize:compact?10:11,color:T.txD,marginTop:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{course.name}</div>
          {!compact&&<div style={{fontSize:10,color:T.txD,marginTop:1}}>{course.per} · {course.room}</div>}
          {course.moodleId&&<button onClick={()=>goLms(`https://lms.s.isct.ac.jp/2025/course/view.php?id=${course.moodleId}`)} disabled={lmsLoading} title={t("chan.openLms")} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:5,width:"100%",marginTop:8,background:`${course.col}18`,border:`1px solid ${course.col}40`,borderRadius:8,color:course.col,cursor:lmsLoading?"wait":"pointer",padding:compact?"5px 6px":"6px 8px",fontSize:compact?10:11,fontWeight:700,opacity:lmsLoading?.6:1}}>{I.book}<span>{t("chan.openLms")}</span></button>}
          {course.code&&<button onClick={()=>openPastExams(course.code)} title={t("pastExam.title")} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:5,width:"100%",marginTop:6,background:"transparent",border:`1px solid ${T.bd}`,borderRadius:8,color:T.txH,cursor:"pointer",padding:compact?"5px 6px":"6px 8px",fontSize:compact?10:11,fontWeight:700}}>{I.clip}<span>{t("pastExam.open")} ↗</span></button>}
        </>}
      </div>
      <div style={{padding:"5px 0",flex:1,overflowY:"auto"}}>
        <div style={{padding:compact?"5px 8px 3px":"5px 12px 3px",fontSize:10,fontWeight:700,color:T.txD,textTransform:"uppercase",letterSpacing:.7}}>{t("chan.channels")}</div>
        {chs.map(c=><button key={c.id} onClick={()=>setCh(c.id)} style={{width:"100%",display:"flex",alignItems:"center",gap:6,padding:compact?"5px 8px":"5px 12px",border:"none",cursor:"pointer",fontSize:compact?11:12,background:ch===c.id?`${T.accent}14`:"transparent",color:ch===c.id?T.txH:T.txD,textAlign:"left",borderLeft:ch===c.id?`2px solid ${T.accent}`:"2px solid transparent"}}><span style={{color:ch===c.id?T.accent:T.txD,display:"flex"}}>{c.i}</span><span style={{flex:1}}>{c.n}</span></button>)}
        {!compact&&onlineMembers.length>0&&<>
          <div style={{padding:"10px 12px 3px",fontSize:10,fontWeight:700,color:T.txD,textTransform:"uppercase",letterSpacing:.7}}>Online — {onlineMembers.length}</div>
          {onlineMembers.map(u=><UserRow key={u.id} u={u} isOnline/>)}
        </>}
        {!compact&&offline.length>0&&<>
          <div style={{padding:"10px 12px 3px",fontSize:10,fontWeight:700,color:T.txD,textTransform:"uppercase",letterSpacing:.7}}>Offline — {offline.length}</div>
          {offline.map(u=><UserRow key={u.id} u={u} isOnline={false}/>)}
        </>}
      </div>
    </div>
  );
};

// ============================================================
// MOBILE: Bottom Nav
// ============================================================

// guest: ログインしていない人。課題・DM（ログイン前提）の代わりに「しらべる」を出す（ログインした人は今のまま）
const MNav=({view,setView,ac,unreadN,dmUnread,hasMed=false,guest=false,glass=false})=>{
  const moreViews=["lookup","career","tasks","dm","friends","notif","calendar","grades","pomo","events","reviews","bmarks","search","profile","courseSelect","course","dept","circles","languages","admin","acadCal","exams","freeroom","freshman","festival","reg","ttbuild","med-tt","timetable","pocket","vcampus","takiplaza","gym","tsubame","train","library","pdftools","notes","music","grading","qr","attendance","textbooks","lecrec"];
  const ttId=hasMed?"med-tt":"timetable";
  const tabs=guest
    ?[{id:"home",i:I.home,l:t("nav.home")},{id:ttId,i:I.cal,l:t("nav.timetable")},{id:"lookup",i:I.search,l:t("nav.lookup")},{id:"navigation",i:I.map,l:t("nav.map")},{id:"moreMenu",i:I.more,l:t("nav.more")}]
    :[{id:"home",i:I.home,l:t("nav.home")},{id:ttId,i:I.cal,l:t("nav.timetable")},{id:"tasks",i:I.tasks,l:t("nav.tasks"),b:ac},{id:"navigation",i:I.map,l:t("nav.map")},{id:"dm",i:I.mail,l:"DM",b:dmUnread},{id:"moreMenu",i:I.more,l:t("nav.more"),b:unreadN}];
  const isMore=moreViews.includes(view)&&!tabs.some(n=>n.id===view);
  if(glass)return <GlassNav tabs={tabs} view={view} isMore={isMore} setView={setView}/>;
  return(
  <nav className="mnav" style={{display:"flex",background:T.bg2,borderTop:`1px solid ${T.bd}`,flexShrink:0}}>
    {tabs.map(n=>{
      const on=n.id==="moreMenu"?isMore:view===n.id;
      return <button key={n.id} onClick={()=>setView(n.id)} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:2,border:"none",background:"transparent",color:on?T.accent:T.txD,cursor:"pointer",padding:0,position:"relative",height:50}}><div style={{position:"relative"}}>{n.i}{n.b===null?<span style={{position:"absolute",top:-5,right:-8,width:16,height:16,display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{width:12,height:12,borderRadius:"50%",border:`2px solid ${T.accent}`,borderTopColor:"transparent",animation:"mnSpin .6s linear infinite",display:"block"}}/></span>:n.b>0&&<span style={{position:"absolute",top:-4,right:-7,minWidth:14,height:14,borderRadius:7,background:T.red,color:"#fff",fontSize:8,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",padding:"0 3px"}}>{n.b}</span>}</div><span style={{fontSize:10,fontWeight:on?600:400}}>{n.l}</span></button>;
    })}
  </nav>);
};

// --- More Menu (mobile) ---

const MoreMenu=({setView,unreadN,pendingFriendCount=0,dmUnread=0,isAdmin=false,guest=false})=>{
  const [q,setQ]=useState("");
  const careerOn=useCareerVisible(isAdmin);
  const careerItem=careerOn?[{id:"career",i:I.briefcase,l:t("nav.career"),d:t("more.d.career")}]:[];
  // ゲスト用: 目的別に並べ、各機能に一言の説明（d）を付ける。ログインが必要なものは最後にまとめて鍵を付ける（lock）。
  // 機能は消さない（全部ここからたどれる）。
  const guestSections=[
    {title:t("more.g.study"),items:[
      {id:"ttbuild",i:I.cal,l:t("nav.ttbuild"),d:t("more.d.ttbuild")},
      {id:"tasks",i:I.tasks,l:t("more.g.tasks"),d:t("more.d.tasks")},
      {id:"calendar",i:I.cal,l:t("nav.calendar"),d:t("more.d.calendar")},
      {id:"reg",i:I.chk,l:t("more.regAssist"),d:t("more.d.reg")},
      {id:"grading",i:I.bar,l:t("lookup.gradingT"),d:t("more.d.grading")},
      {id:"textbooks",i:I.book,l:t("lookup.textbooksT"),d:t("more.d.textbooks")},
      {id:"exams",i:I.clip,l:t("tool.exams"),d:t("more.d.exams")},
      {id:"attendance",i:I.attend,l:t("nav.attendance"),d:t("more.d.attendance")},
      {id:"acadCal",i:I.flag,l:t("tool.acadCal"),d:t("more.d.acadCal")},
    ]},
    {title:t("more.campus"),items:[
      {id:"freeroom",i:I.pin,l:t("tool.freeroom"),d:t("more.d.freeroom")},
      {id:"takiplaza",i:I.pin,l:"Taki Plaza",d:t("more.d.takiplaza")},
      {id:"library",i:I.tgt,l:t("nav.library"),d:t("more.d.library")},
      {id:"train",i:I.train,l:t("nav.train"),d:t("more.d.train")},
      {id:"gym",i:I.dumbbell,l:t("tool.gym"),d:t("more.d.gym")},
      {id:"events",i:I.event,l:t("tool.events"),d:t("more.d.events")},
      ...careerItem,
      {id:"festival",i:I.star,l:t("nav.festival"),d:t("more.d.festival")},
      {id:"freshman",i:I.userPlus,l:t("nav.freshman"),d:t("more.d.freshman")},
    ]},
    {title:t("more.g.tools"),items:[
      {id:"pdftools",i:I.file,l:t("nav.pdftools"),d:t("more.d.pdftools")},
      {id:"notes",i:I.pen,l:t("nav.notes"),d:t("more.d.notes")},
      {id:"pomo",i:I.play,l:t("more.pomoTimer"),d:t("more.d.pomo")},
      {id:"qr",i:I.qr,l:t("appgrid.qr"),d:t("more.d.qr")},
      {id:"music",i:I.music,l:t("tool.music"),d:t("more.d.music")},
    ]},
    {title:t("more.g.settings"),items:[
      {id:"profile",i:I.user1,l:t("more.g.profile"),d:t("more.d.profile")},
    ]},
    {title:t("more.g.login"),items:[
      {id:"grades",i:I.grad,l:t("tool.grades"),d:t("more.d.grades"),lock:true},
      {id:"dm",i:I.mail,l:"DM",d:t("more.d.dm"),lock:true},
      {id:"friends",i:I.users,l:t("nav.friends"),d:t("more.d.friends"),lock:true},
      {id:"circles",i:I.circle,l:t("nav.circles"),d:t("more.d.circles"),lock:true},
      {id:"languages",i:I.globe,l:t("nav.languages"),d:t("more.d.languages"),lock:true},
      {id:"notif",i:I.bell,l:t("nav.notif"),d:t("more.d.notif"),lock:true},
      {id:"pocket",i:I.inbox,l:t("more.pocketDesc"),d:t("more.d.pocket"),lock:true},
      {id:"vcampus",i:I.users||I.map,l:t("nav.vcampus"),d:t("more.d.vcampus")},
      {id:"tsubame",i:I.swallow,l:t("tool.tsubame"),d:t("more.d.tsubame"),lock:true},
      {id:"bmarks",i:I.bmark,l:t("tool.bmarks"),d:t("more.d.bmarks"),lock:true},
    ]},
  ];
  const otherItems=[{id:"search",i:I.search,l:t("nav.search")},{id:"bmarks",i:I.bmark,l:t("tool.bmarks")}];
  if(isAdmin) otherItems.push({id:"admin",i:I.shield,l:t("nav.admin")});
  const sections=[
    {title:t("more.account"),items:[
      {id:"profile",i:I.user1,l:t("more.profileSettings")},
      {id:"notif",i:I.bell,l:t("nav.notif"),b:unreadN},
    ]},
    {title:t("more.communication"),items:[
      {id:"friends",i:I.users,l:t("nav.friends"),b:pendingFriendCount},
      {id:"circles",i:I.circle,l:t("nav.circles")},
      {id:"events",i:I.event,l:t("tool.events")},
      {id:"languages",i:I.globe,l:t("nav.languages")},
      {id:"pocket",i:I.inbox,l:t("more.pocketDesc")},
      {id:"music",i:I.music,l:t("tool.music")},
    ]},
    {title:t("more.gradesEval"),items:[
      {id:"grades",i:I.grad,l:t("tool.grades")},
      {id:"grading",i:I.bar,l:t("nav.grading")},
    ]},
    {title:t("more.courses"),items:[
      {id:"calendar",i:I.cal,l:t("nav.calendar")},
      {id:"reg",i:I.chk,l:t("more.regAssist")},
      {id:"ttbuild",i:I.cal,l:t("nav.ttbuild")},
      {id:"acadCal",i:I.flag,l:t("tool.acadCal")},
      {id:"exams",i:I.clip,l:t("tool.exams")},
      {id:"freeroom",i:I.pin,l:t("tool.freeroom")},
      {id:"attendance",i:I.attend,l:t("nav.attendance")},
    ]},
    {title:t("more.learningTools"),items:[
      {id:"textbooks",i:I.book,l:t("nav.textbooks")},
      {id:"pdftools",i:I.file,l:t("nav.pdftools")},
      {id:"notes",i:I.pen,l:t("nav.notes")},
      {id:"pomo",i:I.play,l:t("more.pomoTimer")},
      // 授業録音・要約は一旦管理者のみ
      ...(isAdmin?[{id:"lecrec",i:I.mic,l:t("appgrid.lecrec")}]:[]),
      {id:"qr",i:I.qr,l:t("appgrid.qr")},
    ]},
    {title:t("more.campus"),items:[
      {id:"vcampus",i:I.users||I.map,l:t("nav.vcampus")},
      {id:"takiplaza",i:I.pin,l:"Taki Plaza"},
      {id:"gym",i:I.dumbbell,l:t("tool.gym")},
      {id:"tsubame",i:I.swallow,l:t("tool.tsubame")},
      {id:"train",i:I.train,l:t("nav.train")},
      {id:"library",i:I.tgt,l:t("nav.library")},
      ...careerItem.map(({d,...n})=>n),
      {id:"festival",i:I.star,l:t("nav.festival")},
      {id:"freshman",i:I.userPlus,l:t("nav.freshman")},
    ]},
    {title:t("more.other"),items:otherItems},
  ];
  const allSections=guest?guestSections:sections;
  // 絞り込み: ラベル(表示言語)・説明・id の部分一致
  const needle=q.trim().toLowerCase();
  const shown=needle
    ?allSections.map(s=>({...s,items:s.items.filter(n=>String(n.l).toLowerCase().includes(needle)||String(n.d||"").toLowerCase().includes(needle)||n.id.toLowerCase().includes(needle))})).filter(s=>s.items.length)
    :allSections;
  if(LK)return(
    <div style={{flex:1,overflowY:"auto",padding:"0 16px calc(24px + var(--gnav-pad,0px))"}}>
      <label data-lk-raw="" style={{display:"flex",alignItems:"center",gap:9,height:42,padding:"0 13px",margin:"2px 0 24px",borderRadius:14,background:T.bg3,color:T.txD}}>
        {I.search}
        <input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder={t("more.searchPh")} aria-label={t("more.searchPh")} style={{flex:1,minWidth:0,border:"none",outline:"none",background:"transparent",color:T.txH,fontSize:17}}/>
      </label>
      {shown.length===0&&<div style={{padding:"40px 8px",textAlign:"center",fontSize:16,color:T.txD}}>{t("more.noResults")}</div>}
      {shown.map((s,si)=><section key={si} style={{marginBottom:26}}>
        <Head big={false}>{s.title}</Head>
        <Card>{s.items.map((n,ni)=><Row key={n.id} first={ni===0} lead={<Tile>{n.i}</Tile>} title={n.l} sub={n.d} onClick={()=>setView(n.id)} chevron
          trail={<>{n.lock&&<span style={{color:T.txD,display:"flex"}} aria-label={t("app.loginRequired")}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg></span>}<Badge n={n.b}/></>}/>)}</Card>
      </section>)}
    </div>
  );
  const renderItem=(n)=>(
    <button onClick={()=>setView(n.id)} style={{width:"100%",display:"flex",alignItems:"center",gap:12,padding:"11px 14px",cursor:"pointer",border:"none",background:"transparent",textAlign:"left",font:"inherit"}}>
      <span style={{color:T.txD,display:"flex"}} aria-hidden="true">{n.i}</span>
      <span style={{flex:1,minWidth:0}}>
        <span style={{display:"block",fontSize:14,color:T.txH,fontWeight:500}}>{n.l}</span>
        {n.d&&<span style={{display:"block",fontSize:11,color:T.txD,marginTop:1,lineHeight:1.45}}>{n.d}</span>}
      </span>
      {n.lock&&<span style={{color:T.txD,display:"flex"}} aria-label={t("app.loginRequired")}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg></span>}
      {n.b>0&&<span style={{minWidth:18,height:18,borderRadius:9,background:T.red,color:"#fff",fontSize:10,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",padding:"0 4px"}}>{n.b}</span>}
      <span style={{color:T.txD,display:"flex"}} aria-hidden="true">{I.arr}</span>
    </button>
  );
  return(
    <div style={{flex:1,overflowY:"auto",padding:"12px 12px calc(12px + var(--gnav-pad,0px))"}}>
      <div style={{display:"flex",alignItems:"center",gap:8,padding:"8px 12px",marginBottom:14,borderRadius:10,background:T.bg2,border:`1px solid ${T.bd}`}}>
        <span style={{color:T.txD,display:"flex"}} aria-hidden="true">{I.search}</span>
        <input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder={t("more.searchPh")} aria-label={t("more.searchPh")}
          style={{flex:1,minWidth:0,border:"none",outline:"none",background:"transparent",color:T.txH,fontSize:14}}/>
      </div>
      {shown.length===0&&<div style={{padding:"24px 8px",textAlign:"center",fontSize:13,color:T.txD}}>{t("more.noResults")}</div>}
      {shown.map((s,si)=>(
        <div key={si} style={{marginBottom:16}}>
          <div style={{fontSize:11,fontWeight:700,color:T.txD,letterSpacing:.3,padding:"0 6px 6px",textTransform:"uppercase"}}>{s.title}</div>
          <div style={{borderRadius:12,background:T.bg2,border:`1px solid ${T.bd}`,overflow:"hidden"}}>
            {s.items.map((n,ni)=>(
              <div key={n.id}>
                {ni>0&&<div style={{height:1,background:T.bd,margin:"0 14px"}}/>}
                {renderItem(n)}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export { SideItem, DSide, DChan, MNav, MoreMenu };
