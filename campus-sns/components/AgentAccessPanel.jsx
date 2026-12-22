import React, { useEffect, useState } from "react";
import { T } from "../theme.js";
import { t } from "../i18n.js";
import { isNative } from "../capacitor.js";
import { showToast } from "../hooks/useToast.js";

// プロフィール → 接続設定 → AIエージェント連携: 頼み方の文と、連携中のエージェントの一覧・解除。

const day=iso=>{const d=new Date(iso);return `${d.getFullYear()}/${d.getMonth()+1}/${d.getDate()}`;};
const specUrl=()=>`${isNative()?"https://sciencetokyo.app":window.location.origin}/api/agent/v1/openapi.json`;

export const AgentAccessPanel=({access,hasEmail})=>{
  const {agents,refresh,revoke}=access;
  const [busy,setBusy]=useState(null);
  useEffect(()=>{refresh();},[refresh]);

  const copy=async()=>{try{await navigator.clipboard.writeText(t("agent.prompt",{url:specUrl()}));showToast(t("cal.feedCopied"));}catch{showToast(t("feed.copyFailed"));}};
  const onRevoke=async a=>{
    if(!confirm(t("agent.revokeConfirm",{name:a.client_name})))return;
    setBusy(a.id);
    if(!(await revoke(a.id)))showToast(t("cal.feedError"));
    setBusy(null);
  };
  const note={fontSize:12,color:T.txD,lineHeight:1.6,margin:0};

  return(
    <div style={{marginTop:6,borderRadius:12,background:T.bg2,border:`1px solid ${T.bd}`,padding:14,display:"grid",gap:12}}>
      <p style={{...note,color:T.tx}}>{t("agent.desc")}</p>
      {!hasEmail?<p style={{...note,color:T.orange}}>{t("agent.needEmail")}</p>:<>
        <div style={{padding:"10px 12px",borderRadius:8,border:`1px solid ${T.bd}`,background:T.bg3,color:T.txH,fontSize:12,lineHeight:1.6,overflowWrap:"anywhere"}}>{t("agent.prompt",{url:specUrl()})}</div>
        <button onClick={copy} style={{padding:"10px 0",borderRadius:8,border:"none",background:T.accent,color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer"}}>{t("agent.copyPrompt")}</button>
      </>}
      {agents?.map(a=>(
        <div key={a.id} style={{display:"flex",alignItems:"center",gap:10,paddingTop:12,borderTop:`1px solid ${T.bd}`}}>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:14,color:T.txH,overflowWrap:"anywhere"}}>{a.client_name}</div>
            <div style={{fontSize:11,color:T.txD,marginTop:1}}>{a.last_used_at?t("agent.lastUsed",{d:day(a.last_used_at)}):t("agent.neverUsed")} ・ {t("agent.expires",{d:day(a.expires_at)})}</div>
          </div>
          <button onClick={()=>onRevoke(a)} disabled={busy===a.id} style={{flexShrink:0,padding:"7px 12px",borderRadius:8,border:`1px solid ${T.red}30`,background:`${T.red}08`,color:T.red,fontSize:12,fontWeight:600,cursor:"pointer",opacity:busy===a.id?.5:1}}>{t("profile.unlink")}</button>
        </div>
      ))}
      <p style={note}>{t("agent.note")}</p>
    </div>
  );
};
