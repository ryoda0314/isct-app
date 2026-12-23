import { useState, useEffect, useRef } from "react";
import { T, LK, ACCENT_PRESETS, THEME_MODES } from '../theme.js';
import { Card, Head, Tile, Chev, Switch, Seg } from '../components/LookKit.jsx';
import { t, LANGUAGES, locName } from '../i18n.js';
import { I } from '../icons.jsx';
import { Av } from '../shared.jsx';
import { updateUserPref } from '../hooks/useCurrentUser.js';
import { MatrixInput, COLS, ROWS } from '../components/MatrixInput.jsx';
import { QA_ALL, QA_DEFAULT } from './HomeView.jsx';
import { isNative } from '../capacitor.js';
import { APP_ICONS, isAppIconSupported, getAppIcon, setAppIcon } from '../plugins/appIcon.js';
import { NAV_QUICK_DEFAULT, SPOT_GROUPS } from './NavigationView.jsx';
import { SPOTS, SPOT_CATS } from '../hooks/useLocationSharing.js';
import { TIMEOUT_OPTIONS } from '../hooks/useAppLock.js';
import { SCHOOLS, DEPTS, UNIT_COL } from '../data.js';
import { PrivacyPolicyView } from './PrivacyPolicyView.jsx';
import { TermsOfServiceView } from './TermsOfServiceView.jsx';
import { useAuth, openLogin } from '../authState.js';
import { useCareerVisible } from '../careerAccess.js';
import { AgentAccessPanel } from '../components/AgentAccessPanel.jsx';

/* ─── 画像 → 正方形クロップ → data URI ─── */
const AV_SZ=160;
const cropImg=(file)=>new Promise((res,rej)=>{
  const rd=new FileReader();
  rd.onload=()=>{
    const img=new Image();
    img.onload=()=>{
      const s=Math.min(img.width,img.height);
      const c=document.createElement("canvas");
      c.width=AV_SZ;c.height=AV_SZ;
      c.getContext("2d").drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,AV_SZ,AV_SZ);
      res(c.toDataURL("image/jpeg",0.85));
    };
    img.onerror=()=>rej(t("profile.avImgLoadFail"));
    img.src=rd.result;
  };
  rd.onerror=()=>rej(t("profile.avFileLoadFail"));
  rd.readAsDataURL(file);
});

/* ─── プリセットアバター SVG ─── */
const sv=(body,bg)=>`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><rect width="160" height="160" rx="80" fill="${bg}"/>${body}</svg>`)}`;
const PERSON='<circle cx="80" cy="62" r="26" fill="#fff" opacity=".85"/><ellipse cx="80" cy="128" rx="40" ry="30" fill="#fff" opacity=".85"/>';
const PRESETS=[
  sv(PERSON,"#6375f0"), sv(PERSON,"#3dae72"), sv(PERSON,"#e5534b"),
  sv(PERSON,"#7c3aed"), sv(PERSON,"#0ea5e9"), sv(PERSON,"#ec4899"),
  // 猫
  sv('<circle cx="80" cy="82" r="30" fill="#fff" opacity=".9"/><circle cx="68" cy="76" r="4" fill="#333"/><circle cx="92" cy="76" r="4" fill="#333"/><ellipse cx="80" cy="86" rx="5" ry="3" fill="#f9a"/><polygon points="58,50 54,20 76,44" fill="#fff" opacity=".9"/><polygon points="102,50 106,20 84,44" fill="#fff" opacity=".9"/>',"#f59e0b"),
  // 犬
  sv('<circle cx="80" cy="82" r="30" fill="#fff" opacity=".9"/><circle cx="68" cy="76" r="4" fill="#333"/><circle cx="92" cy="76" r="4" fill="#333"/><ellipse cx="80" cy="88" rx="6" ry="3.5" fill="#333"/><ellipse cx="52" cy="58" rx="14" ry="22" fill="#fff" opacity=".8" transform="rotate(-15 52 58)"/><ellipse cx="108" cy="58" rx="14" ry="22" fill="#fff" opacity=".8" transform="rotate(15 108 58)"/>',"#92400e"),
  // ロボ
  sv('<rect x="54" y="52" width="52" height="48" rx="10" fill="#fff" opacity=".9"/><rect x="66" y="66" width="10" height="10" rx="2" fill="#333"/><rect x="84" y="66" width="10" height="10" rx="2" fill="#333"/><rect x="70" y="84" width="20" height="5" rx="2.5" fill="#333"/><rect x="74" y="38" width="12" height="16" rx="4" fill="#fff" opacity=".7"/>',"#6366f1"),
  // 星
  sv('<polygon points="80,30 92,62 128,62 100,84 110,118 80,98 50,118 60,84 32,62 68,62" fill="#fff" opacity=".9"/>',"#eab308"),
  // 木
  sv('<rect x="73" y="100" width="14" height="32" rx="3" fill="#92400e"/><circle cx="80" cy="68" r="34" fill="#22c55e" opacity=".9"/><circle cx="66" cy="56" r="18" fill="#4ade80" opacity=".6"/>',"#bbf7d0"),
  // 山
  sv('<polygon points="80,34 126,116 34,116" fill="#fff" opacity=".85"/><polygon points="108,56 140,116 76,116" fill="#fff" opacity=".6"/><polygon points="80,34 90,50 70,50" fill="#e2e8f0"/>',"#3b82f6"),
];

/* ─── 共通パーツ ─── */
const Toggle=({on,onTog})=>{
  const h=e=>{e.stopPropagation();onTog();};
  if(LK)return <Switch on={on} onChange={h}/>;
  return <div onClick={h} style={{width:42,height:24,borderRadius:12,background:on?T.green:T.bg4,cursor:"pointer",padding:2,transition:"background .2s",flexShrink:0}}>
    <div style={{width:20,height:20,borderRadius:10,background:"#fff",transform:on?"translateX(18px)":"translateX(0)",transition:"transform .2s",boxShadow:"0 1px 4px rgba(0,0,0,.25)"}}/>
  </div>;
};

const GHead=({children})=>LK?<Head big={false} style={{paddingTop:24}}>{children}</Head>:(
  <div style={{fontSize:12,fontWeight:600,color:T.txD,textTransform:"uppercase",letterSpacing:.5,padding:"16px 4px 6px"}}>{children}</div>
);

// グループカード — iOS設定風に複数行をまとめる
const GCard=({children})=>LK?<Card>{children}</Card>:(
  <div style={{borderRadius:12,background:T.bg2,border:`1px solid ${T.bd}`,overflow:"hidden"}}>{children}</div>
);

const GRow=({icon,label,sub,right,onClick,last,danger})=>LK?(
  <div role={onClick?"button":undefined} tabIndex={onClick?0:undefined} onClick={onClick} style={{display:"flex",alignItems:"stretch",minHeight:sub?62:52,paddingLeft:16,cursor:onClick?"pointer":"default"}}>
    {icon&&<span style={{display:"flex",alignItems:"center",paddingRight:14}}><Tile color={danger?T.red:undefined}>{icon}</Tile></span>}
    <div style={{flex:1,minWidth:0,display:"flex",alignItems:"center",gap:10,padding:"9px 16px 9px 0",borderBottom:last?"none":`.5px solid ${T.bdL}`}}>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:17,lineHeight:1.35,letterSpacing:"-.01em",color:danger?T.red:T.txH}}>{label}</div>
        {sub&&<div style={{fontSize:13.5,lineHeight:1.4,color:T.txD,marginTop:1}}>{sub}</div>}
      </div>
      {right}{onClick&&!right&&<Chev/>}
    </div>
  </div>
):(
  <div onClick={onClick}
    style={{display:"flex",alignItems:"center",gap:10,padding:"11px 14px",cursor:onClick?"pointer":"default",transition:"background .1s",...(!last?{borderBottom:`1px solid ${T.bd}`}:{})}}
    onMouseEnter={e=>{if(onClick)e.currentTarget.style.background=T.hover;}}
    onMouseLeave={e=>{e.currentTarget.style.background="transparent";}}>
    {icon&&<span style={{color:danger?T.red:T.txD,display:"flex",flexShrink:0}}>{icon}</span>}
    <div style={{flex:1,minWidth:0}}>
      <div style={{fontSize:14,color:danger?T.red:T.txH,fontWeight:danger?600:400}}>{label}</div>
      {sub&&<div style={{fontSize:11,color:T.txD,marginTop:1}}>{sub}</div>}
    </div>
    {right}
    {onClick&&!right&&<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.txD} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>}
  </div>
);

const Badge=({ok,label})=>(
  <span style={{fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:10,background:ok?`${T.green}18`:`${T.orange}18`,color:ok?T.green:T.orange}}>{label}</span>
);

const Inp=({label,hint,...props})=>(
  <div>
    <div style={{fontSize:11,fontWeight:600,color:T.txD,marginBottom:4}}>{label}</div>
    <input {...props} style={{width:"100%",padding:"9px 11px",borderRadius:8,border:`1px solid ${T.bd}`,background:T.bg3,color:T.txH,fontSize:13,outline:"none",...(props.style||{})}}/>
    {hint&&<div style={{fontSize:10,color:T.txD,marginTop:3}}>{hint}</div>}
  </div>
);

const PwInp=({label,hint,show,onTogShow,...props})=>(
  <div>
    <div style={{fontSize:11,fontWeight:600,color:T.txD,marginBottom:4}}>{label}</div>
    <div style={{position:"relative"}}>
      <input {...props} type={show?"text":"password"} style={{width:"100%",padding:"9px 11px",paddingRight:38,borderRadius:8,border:`1px solid ${T.bd}`,background:T.bg3,color:T.txH,fontSize:13,outline:"none",...(props.style||{})}}/>
      <button onClick={e=>{e.stopPropagation();onTogShow();}} style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:show?T.accent:T.txD,cursor:"pointer",display:"flex",padding:2}}>{I.eye}</button>
    </div>
    {hint&&<div style={{fontSize:10,color:T.txD,marginTop:3}}>{hint}</div>}
  </div>
);

/* ─── 認証フォーム（共通化） ─── */
const CredForm=({form,setForm,showPw,showTotp,setShowPw,setShowTotp,onSave,saving,btnLabel})=>(
  <div style={{display:"grid",gap:10,padding:"12px 14px"}}>
    <Inp label="Science Tokyo ID" value={form.userId} onChange={e=>setForm(p=>({...p,userId:e.target.value}))} placeholder={t("profile.idPlaceholder")} autoComplete="username"/>
    <PwInp label={t("profile.password")} value={form.password} onChange={e=>setForm(p=>({...p,password:e.target.value}))} placeholder={t("profile.portalPwPlaceholder")} autoComplete="current-password" show={showPw} onTogShow={()=>setShowPw(p=>!p)}/>
    <PwInp label={t("profile.totpSecretKey")} value={form.totpSecret} onChange={e=>setForm(p=>({...p,totpSecret:e.target.value.replace(/\s/g,"").toUpperCase()}))} placeholder={t("profile.totpSecretPlaceholder")} show={showTotp} onTogShow={()=>setShowTotp(p=>!p)} style={{fontFamily:"monospace"}} hint={t("profile.totpSecretHint")}/>
    <button onClick={onSave} disabled={saving}
      style={{padding:"10px 0",borderRadius:8,border:"none",background:T.accent,color:"#fff",fontSize:13,fontWeight:600,cursor:saving?"wait":"pointer",opacity:saving?.6:1,transition:"opacity .15s"}}>
      {saving?t("profile.connecting"):btnLabel}
    </button>
  </div>
);

/* ─── メイン ─── */
export const ProfileView=({mob,togTheme,dark,themePref="dark",setThemePref,accentPref="default",setAccentPref,langPref="ja",setLangPref,sitelenPref=false,setSitelenPref,asgn,courses=[],user={},notifEnabled,setNotifEnabled,notifSettings,setNotifSettings,onLogout,appLock,blocks=[],unblockUser,mutes=[],unmuteUser,setView,agentAccess,barPref="standard",setBarPref,feelPref="standard",setFeelPref,lookPref="standard",setLookPref})=>{
  const careerOn=useCareerVisible(user?.isAdmin);
  // ログイン任意化: ゲストには表示設定・所属（端末に保存）・アカウント欄（ログイン）だけを出す。
  // 接続設定・セキュリティ・データ管理・ログアウトはアカウントのときだけ。
  const isAcct=useAuth().status==="account";
  const done=asgn.filter(a=>a.st==="completed").length;
  const total=asgn.length;

  const [credOpen,setCredOpen]=useState(false);
  const [notifOpen,setNotifOpen]=useState(false);
  const [ygOpen,setYgOpen]=useState(false);
  const [deptOpen,setDeptOpen]=useState(false);
  const [deptSchool,setDeptSchool]=useState(()=>user.myDept?DEPTS[user.myDept]?.school||null:null);
  const [unitOpen,setUnitOpen]=useState(false);
  const [unitInput,setUnitInput]=useState(()=>user.myUnit?user.myUnit.split("-")[1]||user.myUnit:"");
  const [unitYg,setUnitYg]=useState(()=>user.myUnit?user.myUnit.split("-")[0]||user.yearGroup||"":"");
  const [cacheCleared,setCacheCleared]=useState(false);
  const [showPrivacy,setShowPrivacy]=useState(false);
  // 時間割例（/api/timetable-examples）{ optOut: 収集オフ, share: 他の学生に公開 }。
  // null = 未取得（ゲスト・デモ・通信失敗）→ 行を出さない
  const [ttEx,setTtEx]=useState(null);
  useEffect(()=>{if(!isAcct)return;let live=true;fetch("/api/timetable-examples").then(r=>r.ok?r.json():null).then(d=>{if(live&&d?.settings)setTtEx(d.settings);}).catch(()=>{});return()=>{live=false;};},[]);
  const saveTtEx=async(patch)=>{
    const prev=ttEx;
    // サーバーと同じ連動: 収集オフ → 公開もオフ、公開オン → 収集もオン
    setTtEx({...prev,...patch,...(patch.optOut?{share:false}:{}),...(patch.share?{optOut:false}:{})});
    try{const r=await fetch("/api/timetable-examples",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(patch)});if(!r.ok)throw new Error();setTtEx((await r.json()).settings);}
    catch{setTtEx(prev);alert(t("profile.ttExFail"));}
  };
  // 旧T2SCHOLA（2024年度以前）の時間割も時間割例に加える。2025年度以降の入学者には過去分が無いので出さない
  const ttExEntry=Number(user.yearGroup?.slice(0,2))||null;
  const ttExHasT2=!ttExEntry||2000+ttExEntry<=2024;
  const [ttExPast,setTtExPast]=useState(null); // null | "loading" | { ok, msg }
  const collectPastTt=async()=>{
    if(ttExPast==="loading")return;
    setTtExPast("loading");
    try{
      const r=await fetch("/api/data/timetable-past?year=2024&collect=1");
      const d=await r.json().catch(()=>({}));
      const c=d.collected;
      if(!r.ok||!c)setTtExPast({ok:false,msg:d.needsToken?t("profile.ttExPastNeedsPortal"):t("profile.ttExPastFail")});
      else setTtExPast({ok:true,msg:c.rows?t("profile.ttExPastDone",{years:c.years.map(y=>t("tte.yearN",{y})).join("・"),n:c.rows}):t("profile.ttExPastNone")});
    }catch{setTtExPast({ok:false,msg:t("profile.ttExPastFail")});}
  };
  const [showTerms,setShowTerms]=useState(false);
  const [showLangPage,setShowLangPage]=useState(false);
  const [showThemePage,setShowThemePage]=useState(false);
  // App lock PIN setup
  const [pinSetup,setPinSetup]=useState(null); // null | {phase:"new"} | {phase:"confirm",first:string}
  const [pinInput,setPinInput]=useState("");
  const [pinError,setPinError]=useState("");
  const [avEdit,setAvEdit]=useState(false);
  const [uploading,setUploading]=useState(false);
  const [bioDraft,setBioDraft]=useState(user.bio||"");
  const fileRef=useRef(null);
  const isImgAv=user.av&&(user.av.startsWith("data:")||user.av.startsWith("http")||user.av.startsWith("/"));

  const handleFile=async(e)=>{
    const f=e.target.files?.[0];
    if(!f)return;
    if(!f.type.startsWith("image/")){alert(t("profile.selectImageFile"));return;}
    setUploading(true);
    try{
      const uri=await cropImg(f);
      updateUserPref({av:uri});
    }catch(err){alert(typeof err==="string"?err:err.message);}
    setUploading(false);
    if(fileRef.current)fileRef.current.value="";
  };

  // 認証情報
  const [credStatus,setCredStatus]=useState(null);
  const [credForm,setCredForm]=useState({userId:"",password:"",totpSecret:""});
  const [credSaving,setCredSaving]=useState(false);
  const [credMsg,setCredMsg]=useState(null);
  const [credDeleting,setCredDeleting]=useState(false);
  const [showPw,setShowPw]=useState(false);
  const [showTotp,setShowTotp]=useState(false);

  // TOTPコードビューア
  const [totpVisible,setTotpVisible]=useState(false);
  const [totpCode,setTotpCode]=useState(null);
  const [totpLeft,setTotpLeft]=useState(30);
  const totpTimer=useRef(null);
  const fetchTotpCode=async()=>{
    try{
      const r=await fetch("/api/auth/totp-code");
      if(!r.ok)return;
      const{code,remaining}=await r.json();
      setTotpCode(code);setTotpLeft(remaining);
    }catch{}
  };
  useEffect(()=>{
    if(!totpVisible){setTotpCode(null);clearInterval(totpTimer.current);return;}
    fetchTotpCode();
    const iv=setInterval(()=>{
      setTotpLeft(p=>{
        if(p<=1){fetchTotpCode();return 30;}
        return p-1;
      });
    },1000);
    totpTimer.current=iv;
    return()=>clearInterval(iv);
  },[totpVisible]);

  // Portal認証情報
  const [portalOpen,setPortalOpen]=useState(false);
  const [portalForm,setPortalForm]=useState({userId:"",password:"",matrix:{}});
  const [portalSaving,setPortalSaving]=useState(false);
  const [portalMsg,setPortalMsg]=useState(null);
  const [portalDeleting,setPortalDeleting]=useState(false);
  const [showPortalPw,setShowPortalPw]=useState(false);
  const [portalMatrixEdit,setPortalMatrixEdit]=useState(false);

  // メールアドレス連携
  const [emailOpen,setEmailOpen]=useState(false);
  const [agentOpen,setAgentOpen]=useState(false);
  const [emailForm,setEmailForm]=useState({email:"",password:""});
  const [emailSaving,setEmailSaving]=useState(false);
  const [emailMsg,setEmailMsg]=useState(null);
  const [emailDeleting,setEmailDeleting]=useState(false);
  const [showEmailPw,setShowEmailPw]=useState(false);
  const [emailVerifyStep,setEmailVerifyStep]=useState(false); // コード入力ステップ
  const [verifyCode,setVerifyCode]=useState("");
  const [verifying,setVerifying]=useState(false);
  const [pendingEmail,setPendingEmail]=useState("");

  // 表示設定
  const [fontSize,setFontSize]=useState(()=>{try{return localStorage.getItem("fontSize")||"medium";}catch{return "medium";}});
  const saveFontSize=v=>{setFontSize(v);try{localStorage.setItem("fontSize",v);}catch{}};

  // アプリアイコン（iOS の代替アイコン。対応端末でのみセクションを表示）
  const [iconSupported,setIconSupported]=useState(false);
  const [currentIcon,setCurrentIcon]=useState("default");
  const [iconBusy,setIconBusy]=useState(false);
  useEffect(()=>{
    (async()=>{
      if(!isNative())return;
      if(!(await isAppIconSupported()))return;
      setIconSupported(true);
      setCurrentIcon(await getAppIcon());
    })();
  },[]);
  const chooseIcon=async(name)=>{
    if(iconBusy||name===currentIcon)return;
    setIconBusy(true);
    // iOS の確認アラート後に実際に切り替わるため、成功時のみ選択状態を更新
    const ok=await setAppIcon(name);
    if(ok)setCurrentIcon(await getAppIcon());
    setIconBusy(false);
  };

  // クイックアクセス設定
  const [qaIds,setQaIds]=useState(()=>{try{const v=localStorage.getItem("quickAccess");return v?JSON.parse(v):QA_DEFAULT;}catch{return QA_DEFAULT;}});
  const [qaOpen,setQaOpen]=useState(false);
  const saveQa=ids=>{setQaIds(ids);try{localStorage.setItem("quickAccess",JSON.stringify(ids));}catch{}};

  // マップ よく使う場所
  const navSpots=SPOTS.filter(s=>s.id&&s.lat!=null);
  const [navQIds,setNavQIds]=useState(()=>{try{const v=localStorage.getItem("navQuickSpots");return v?JSON.parse(v):NAV_QUICK_DEFAULT;}catch{return NAV_QUICK_DEFAULT;}});
  const [navQOpen,setNavQOpen]=useState(false);
  const [navQCat,setNavQCat]=useState(null);
  const saveNavQ=ids=>{setNavQIds(ids);try{localStorage.setItem("navQuickSpots",JSON.stringify(ids));}catch{}};

  useEffect(()=>{
    if(isAcct)(async()=>{try{const r=await fetch("/api/auth/status");if(r.ok)setCredStatus(await r.json());}catch{}})();
  },[]);

  const handleCredSave=async()=>{
    const {userId,password,totpSecret}=credForm;
    if(!userId||!password||!totpSecret){setCredMsg({type:"err",text:t("profile.errAllFields")});return;}
    setCredSaving(true);setCredMsg(null);
    try{
      const r=await fetch("/api/auth/setup",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({userId,password,totpSecret})});
      const d=await r.json();
      if(!r.ok)throw new Error(d.detail||d.error||t("profile.errSaveFail"));
      setCredMsg({type:"ok",text:t("profile.credSaved")});
      setCredStatus({hasCredentials:true,isAuthenticated:true});
      setCredForm({userId:"",password:"",totpSecret:""});
      setCredOpen(false);
    }catch(e){setCredMsg({type:"err",text:e.message});}
    setCredSaving(false);
  };

  const handleCredDelete=async()=>{
    if(!confirm(t("profile.confirmDeleteCred")))return;
    setCredDeleting(true);setCredMsg(null);
    try{
      await fetch("/api/auth/credentials",{method:"DELETE"});
      setCredStatus({hasCredentials:false,isAuthenticated:false});
      setCredMsg({type:"ok",text:t("profile.credDeleted")});
    }catch{setCredMsg({type:"err",text:t("profile.errDeleteFail")});}
    setCredDeleting(false);
  };

  // 設定済みの場合: 入力した項目だけ更新（空欄は現状維持）
  const handlePortalUpdate=async()=>{
    const {userId,password,matrix}=portalForm;
    const body={};
    if(userId.trim())body.portalUserId=userId.trim();
    if(password)body.portalPassword=password;
    if(portalMatrixEdit){
      if(!COLS.every(c=>ROWS.every(r=>matrix[c]?.[r]))){setPortalMsg({type:"err",text:t("profile.errMatrixIncomplete")});return;}
      body.matrix=matrix;
    }
    if(!Object.keys(body).length){setPortalMsg({type:"err",text:t("profile.errNothingToUpdate")});return;}
    setPortalSaving(true);setPortalMsg(null);
    try{
      const r=await fetch("/api/auth/credentials",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
      const d=await r.json().catch(()=>({}));
      if(!r.ok)throw new Error(d.error||t("profile.errSaveFail"));
      setPortalMsg({type:"ok",text:t("profile.portalCredUpdated")});
      setPortalForm({userId:"",password:"",matrix:{}});
      setPortalMatrixEdit(false);
      setCredStatus(p=>({...p,_portalEditing:false}));
    }catch(e){setPortalMsg({type:"err",text:e.message});}
    setPortalSaving(false);
  };

  const handlePortalSave=async()=>{
    if(credStatus?.hasPortal)return handlePortalUpdate();
    const {userId,password,matrix}=portalForm;
    const hasMatrix=COLS.every(c=>ROWS.every(r=>matrix[c]?.[r]));
    if(!userId||!password||!hasMatrix){setPortalMsg({type:"err",text:t("profile.errAllFields")});return;}
    setPortalSaving(true);setPortalMsg(null);
    try{
      const r=await fetch("/api/auth/setup",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({portalUserId:userId,portalPassword:password,matrix})});
      const d=await r.json();
      if(!r.ok)throw new Error(d.detail||d.error||t("profile.errSaveFail"));
      setPortalMsg({type:"ok",text:t("profile.portalCredSaved")});
      setCredStatus(p=>({...p,hasPortal:true}));
      setPortalForm({userId:"",password:"",matrix:{}});
      setPortalOpen(false);
    }catch(e){setPortalMsg({type:"err",text:e.message});}
    setPortalSaving(false);
  };

  const handlePortalDelete=async()=>{
    if(!confirm(t("profile.confirmDeletePortal")))return;
    setPortalDeleting(true);setPortalMsg(null);
    try{
      await fetch("/api/auth/credentials",{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"portal"})});
      setCredStatus(p=>({...p,hasPortal:false}));
      setPortalMsg({type:"ok",text:t("profile.portalCredDeleted")});
    }catch{setPortalMsg({type:"err",text:t("profile.errDeleteFail")});}
    setPortalDeleting(false);
  };

  const handleEmailLink=async()=>{
    const {email,password}=emailForm;
    if(!email||!password){setEmailMsg({type:"err",text:t("profile.errEmailPwRequired")});return;}
    if(password.length<8){setEmailMsg({type:"err",text:t("profile.errPwMinLen")});return;}
    setEmailSaving(true);setEmailMsg(null);
    try{
      const r=await fetch("/api/auth/email/link",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
      const d=await r.json();
      if(!r.ok)throw new Error(d.error||t("profile.errSendFail"));
      setPendingEmail(email.toLowerCase());
      setVerifyCode("");
      setEmailVerifyStep(true);
      setEmailMsg({type:"ok",text:t("profile.codeSentTo",{email})});
    }catch(e){setEmailMsg({type:"err",text:e.message});}
    setEmailSaving(false);
  };

  const handleVerifyCode=async()=>{
    if(!verifyCode||verifyCode.length!==6){setEmailMsg({type:"err",text:t("profile.errCode6Digit")});return;}
    setVerifying(true);setEmailMsg(null);
    try{
      const r=await fetch("/api/auth/email/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:pendingEmail,code:verifyCode})});
      const d=await r.json();
      if(!r.ok)throw new Error(d.error||t("profile.errVerifyFail"));
      setEmailMsg({type:"ok",text:t("profile.emailLinked")});
      setCredStatus(p=>({...p,hasEmail:true}));
      setEmailForm({email:"",password:""});
      setEmailVerifyStep(false);
      setVerifyCode("");
      setPendingEmail("");
      setEmailOpen(false);
    }catch(e){setEmailMsg({type:"err",text:e.message});}
    setVerifying(false);
  };

  const handleEmailUnlink=async()=>{
    if(!confirm(t("profile.confirmUnlinkEmail")))return;
    setEmailDeleting(true);setEmailMsg(null);
    try{
      const r=await fetch("/api/auth/email/link",{method:"DELETE"});
      let d;try{d=await r.json();}catch{d={};}
      if(!r.ok)throw new Error(d.error||t("profile.errUnlinkFailCode",{status:r.status}));
      setCredStatus(p=>({...p,hasEmail:false}));
      setEmailMsg({type:"ok",text:t("profile.emailUnlinked")});
    }catch(e){setEmailMsg({type:"err",text:e.message||t("profile.errUnlinkFail")});}
    setEmailDeleting(false);
  };

  const handleClearCache=()=>{
    try{
      localStorage.clear();
      setCacheCleared(true);setTimeout(()=>setCacheCleared(false),2000);
    }catch{}
  };

  const mw=mob?undefined:520;

  return(
    <div style={{flex:1,overflowY:"auto",WebkitOverflowScrolling:"touch"}}>
      <div style={{maxWidth:mw,margin:"0 auto",padding:mob?"12px 14px":"20px 24px"}}>

        {/* ═══ プロフィールカード ═══ */}
        <div style={{padding:"20px 16px",borderRadius:14,background:T.bg2,border:`1px solid ${T.bd}`,marginBottom:12}}>
          <div style={{display:"flex",alignItems:"center",gap:14}}>
            {/* アバター — タップで編集 */}
            <div style={{position:"relative",cursor:"pointer",flexShrink:0}} onClick={()=>setAvEdit(p=>!p)}>
              <Av u={user} sz={56} st/>
              <div style={{position:"absolute",bottom:-2,right:-2,width:20,height:20,borderRadius:10,background:T.accent,border:`2px solid ${T.bg2}`,display:"flex",alignItems:"center",justifyContent:"center"}}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
              </div>
            </div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:18,fontWeight:700,color:T.txH}}>{user.name||(isAcct?t("profile.defaultName"):t("app.guestName"))}</div>
              <div style={{fontSize:12,color:T.txD,marginTop:2}}>
                {isAcct?[user.dept,user.yr?`B${user.yr}`:null,user.moodleId].filter(Boolean).join(" · "):t("profile.guestSub")}
              </div>
            </div>
          </div>

          {/* ── アバター編集パネル ── */}
          {avEdit&&<div style={{marginTop:14,borderTop:`1px solid ${T.bd}`,paddingTop:14}}>
            <input ref={fileRef} type="file" accept="image/*" style={{display:"none"}} onChange={handleFile}/>

            {/* 現在のアバタープレビュー */}
            <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:14}}>
              <Av u={user} sz={72}/>
              <div style={{flex:1}}>
                <div style={{fontSize:13,fontWeight:600,color:T.txH,marginBottom:6}}>{t("profile.changeIcon")}</div>
                <div style={{display:"flex",gap:6}}>
                  <button onClick={()=>fileRef.current?.click()} disabled={uploading}
                    style={{padding:"6px 14px",borderRadius:8,border:`1px solid ${T.accent}`,background:"transparent",color:T.accent,fontSize:12,fontWeight:600,cursor:uploading?"wait":"pointer",opacity:uploading?.5:1}}>
                    {uploading?t("profile.processing"):t("profile.uploadImage")}
                  </button>
                  {isImgAv&&<button onClick={()=>updateUserPref({av:""})}
                    style={{padding:"6px 10px",borderRadius:8,border:`1px solid ${T.bd}`,background:"transparent",color:T.txD,fontSize:12,cursor:"pointer"}}>
                    {t("common.delete")}
                  </button>}
                </div>
                <div style={{fontSize:10,color:T.txD,marginTop:4}}>{t("profile.imageFormatHint")}</div>
              </div>
            </div>

            {/* プリセット画像 */}
            <div style={{fontSize:11,fontWeight:600,color:T.txD,marginBottom:8}}>{t("profile.chooseFromPreset")}</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(52px,1fr))",gap:6,marginBottom:14}}>
              {PRESETS.map((src,i)=>{
                const sel=user.av===src;
                return <button key={i} onClick={()=>updateUserPref({av:src})}
                  style={{width:"100%",aspectRatio:"1",borderRadius:"50%",border:`3px solid ${sel?T.accent:"transparent"}`,background:T.bg3,cursor:"pointer",padding:0,overflow:"hidden",transition:"border .12s, transform .12s",transform:sel?"scale(1.08)":"scale(1)",outline:"none"}}
                  onMouseEnter={e=>{if(!sel)e.currentTarget.style.borderColor=T.bdL;}}
                  onMouseLeave={e=>{if(!sel)e.currentTarget.style.borderColor="transparent";}}>
                  <img src={src} style={{width:"100%",height:"100%",borderRadius:"50%",objectFit:"cover",display:"block"}} alt=""/>
                </button>;
              })}
            </div>

            {/* フォールバック色（画像なし時のイニシャル背景色） */}
            {!isImgAv&&<>
              <div style={{fontSize:11,fontWeight:600,color:T.txD,marginBottom:6}}>{t("profile.colorForInitial")}</div>
              <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:10}}>
                {["#6375f0","#3dae72","#e5534b","#d4843e","#c6a236","#7c3aed","#0ea5e9","#ec4899","#14b8a6","#f97316","#6b7280"].map(c=>(
                  <div key={c} onClick={()=>updateUserPref({col:c})}
                    style={{width:28,height:28,borderRadius:"50%",background:c,cursor:"pointer",border:user.col===c?`3px solid ${T.txH}`:"3px solid transparent",transition:"all .12s",transform:user.col===c?"scale(1.1)":"scale(1)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                    {user.col===c&&<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                  </div>
                ))}
              </div>
            </>}

            {/* 自己紹介 (bio) */}
            <div style={{fontSize:11,fontWeight:600,color:T.txD,marginBottom:6}}>{t("profile.bioLabel")}</div>
            <textarea value={bioDraft} onChange={e=>setBioDraft(e.target.value.slice(0,300))}
              onBlur={()=>{if((bioDraft||"")!==(user.bio||""))updateUserPref({bio:bioDraft});}}
              placeholder={t("profile.bioPlaceholder")} rows={3}
              style={{width:"100%",boxSizing:"border-box",padding:"10px 12px",borderRadius:10,border:`1px solid ${T.bd}`,background:T.bg3,color:T.txH,fontSize:13,outline:"none",fontFamily:"inherit",resize:"vertical",lineHeight:1.6,marginBottom:4}}/>
            <div style={{fontSize:10,color:T.txD,textAlign:"right",marginBottom:14}}>{bioDraft.length}/300</div>

            <button onClick={()=>{if((bioDraft||"")!==(user.bio||""))updateUserPref({bio:bioDraft});setAvEdit(false);}}
              style={{width:"100%",padding:"9px 0",borderRadius:8,border:"none",background:T.accent,color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer"}}>
              {t("profile.done")}
            </button>
          </div>}

          {/* ミニ統計 */}
          {!avEdit&&<div style={{display:"flex",gap:0,marginTop:14,borderTop:`1px solid ${T.bd}`,paddingTop:12}}>
            {[
              {v:`${done}/${total}`,l:t("profile.statAssignments"),c:T.green},
              {v:courses.length,l:t("profile.statCourses"),c:T.orange},
            ].map((s,i,arr)=>(
              <div key={i} style={{flex:1,textAlign:"center",...(i<arr.length-1?{borderRight:`1px solid ${T.bd}`}:{})}}>
                <div style={{fontSize:18,fontWeight:700,color:s.c}}>{s.v}</div>
                <div style={{fontSize:10,color:T.txD,marginTop:1}}>{s.l}</div>
              </div>
            ))}
          </div>}
        </div>

        {/* ═══ アカウント（ゲスト） ═══ */}
        {!isAcct&&<>
        <GHead>{t("profile.account")}</GHead>
        <GCard>
          <GRow icon={I.user1} label={t("app.loginSignup")} sub={t("profile.guestLoginSub")} onClick={()=>openLogin({})} last/>
        </GCard>
        </>}
        {isAcct&&<>
        {/* ═══ 接続設定 ═══ */}
        <GHead>{t("profile.connSettings")}</GHead>
        <GCard>
          <GRow icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>}
            label="ISCT LMS" sub={credStatus?.hasCredentials?t("profile.lmsConfigured"):t("profile.notSetTapToConfig")}
            onClick={()=>setCredOpen(p=>!p)}
            right={credStatus&&<Badge ok={credStatus.hasCredentials} label={credStatus.hasCredentials?t("profile.connected"):t("profile.notConnected")}/>}/>
          <GRow icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>}
            label="Titech Portal" sub={credStatus?.hasPortal?t("profile.portalConfigured"):t("profile.notSetTapToConfig")}
            onClick={()=>setPortalOpen(p=>!p)}
            right={credStatus&&<Badge ok={credStatus.hasPortal} label={credStatus.hasPortal?t("profile.connected"):t("profile.notConnected")}/>}/>
          <GRow icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>}
            label={t("profile.emailLink")} sub={credStatus?.hasEmail?t("profile.emailLoginAvailable"):t("profile.notSetTapToConfig")}
            onClick={()=>setEmailOpen(p=>!p)}
            right={credStatus&&<Badge ok={credStatus.hasEmail} label={credStatus.hasEmail?t("profile.linked"):t("profile.notLinked")}/>}/>
          <GRow last icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 8V4M9 13v2M15 13v2M2 13v3M22 13v3"/></svg>}
            label={t("agent.title")} sub={agentAccess?.agents?.length?t("agent.count",{n:agentAccess.agents.length}):t("agent.sub")}
            onClick={()=>setAgentOpen(p=>!p)}/>
        </GCard>

        {agentOpen&&agentAccess&&<AgentAccessPanel access={agentAccess} hasEmail={!!credStatus?.hasEmail}/>}

        {credOpen&&<div style={{marginTop:6,borderRadius:12,background:T.bg2,border:`1px solid ${T.bd}`,overflow:"hidden"}}>
          {credMsg&&<div style={{margin:"10px 14px 0",padding:"8px 10px",borderRadius:8,background:credMsg.type==="ok"?`${T.green}14`:`${T.red}14`,color:credMsg.type==="ok"?T.green:T.red,fontSize:12,fontWeight:500}}>{credMsg.text}</div>}

          {credStatus?.hasCredentials&&!credStatus._editing?<div style={{padding:"14px"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,padding:10,borderRadius:8,background:`${T.green}08`,border:`1px solid ${T.green}20`,marginBottom:10}}>
              <div style={{width:8,height:8,borderRadius:4,background:T.green,flexShrink:0}}/>
              <span style={{fontSize:12,color:T.green,fontWeight:600}}>{t("profile.lmsConnected")}</span>
            </div>
            <div style={{fontSize:12,color:T.txD,marginBottom:12,lineHeight:1.5}}>{t("profile.credEncrypted")}</div>
            {/* TOTPコードビューア */}
            <div style={{marginBottom:12,borderRadius:8,border:`1px solid ${T.bd}`,overflow:"hidden"}}>
              <button onClick={()=>setTotpVisible(p=>!p)} style={{
                width:"100%",padding:"10px 12px",background:T.bg3,border:"none",cursor:"pointer",
                display:"flex",alignItems:"center",justifyContent:"space-between",
              }}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
                  <span style={{fontSize:12,fontWeight:600,color:T.txH}}>{t("profile.oneTimeCode")}</span>
                </div>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.txD} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{transform:totpVisible?"rotate(180deg)":"none",transition:"transform .2s"}}><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              {totpVisible&&<div style={{padding:"12px",borderTop:`1px solid ${T.bd}`,textAlign:"center"}}>
                {totpCode?<>
                  <div style={{fontSize:28,fontWeight:700,fontFamily:"monospace",letterSpacing:6,color:T.txH,marginBottom:6}}>
                    {totpCode.slice(0,3)} {totpCode.slice(3)}
                  </div>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
                    <div style={{width:40,height:4,borderRadius:2,background:`${T.accent}20`,overflow:"hidden"}}>
                      <div style={{height:"100%",borderRadius:2,background:totpLeft<=5?T.red:T.accent,width:`${(totpLeft/30)*100}%`,transition:"width 1s linear"}}/>
                    </div>
                    <span style={{fontSize:11,color:totpLeft<=5?T.red:T.txD,fontWeight:600,fontVariantNumeric:"tabular-nums"}}>{totpLeft}s</span>
                  </div>
                  <div style={{fontSize:10,color:T.txD,marginTop:8,lineHeight:1.4}}>{t("profile.totpInstruction")}</div>
                </>:<div style={{fontSize:12,color:T.txD}}>{t("common.loading")}</div>}
              </div>}
            </div>
            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>setCredStatus(p=>({...p,_editing:true}))}
                style={{flex:1,padding:"9px 0",borderRadius:8,border:`1px solid ${T.bd}`,background:T.bg3,color:T.txH,fontSize:13,fontWeight:600,cursor:"pointer"}}>
                {t("profile.reconfigure")}
              </button>
              <button onClick={handleCredDelete} disabled={credDeleting}
                style={{flex:1,padding:"9px 0",borderRadius:8,border:`1px solid ${T.red}30`,background:`${T.red}08`,color:T.red,fontSize:13,fontWeight:600,cursor:credDeleting?"wait":"pointer",opacity:credDeleting?.5:1}}>
                {credDeleting?t("profile.deleting"):t("common.delete")}
              </button>
            </div>
          </div>:<>
            {credStatus?.hasCredentials&&<div style={{padding:"10px 14px 0"}}>
              <button onClick={()=>setCredStatus(p=>({...p,_editing:false}))}
                style={{background:"none",border:"none",color:T.txD,fontSize:12,cursor:"pointer",padding:0}}>← {t("common.back")}</button>
            </div>}
            <CredForm form={credForm} setForm={setCredForm} showPw={showPw} showTotp={showTotp} setShowPw={setShowPw} setShowTotp={setShowTotp} onSave={handleCredSave} saving={credSaving} btnLabel={credStatus?.hasCredentials?t("profile.updateCred"):t("profile.loginConnect")}/>
            {!credStatus?.hasCredentials&&<div style={{padding:"0 14px 12px",fontSize:10,color:T.txD,lineHeight:1.5}}>{t("profile.localEncryptNote")}</div>}
          </>}
        </div>}

        {portalOpen&&<div style={{marginTop:6,borderRadius:12,background:T.bg2,border:`1px solid ${T.bd}`,overflow:"hidden"}}>
          {portalMsg&&<div style={{margin:"10px 14px 0",padding:"8px 10px",borderRadius:8,background:portalMsg.type==="ok"?`${T.green}14`:`${T.red}14`,color:portalMsg.type==="ok"?T.green:T.red,fontSize:12,fontWeight:500}}>{portalMsg.text}</div>}

          {credStatus?.hasPortal&&!credStatus._portalEditing?<div style={{padding:"14px"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,padding:10,borderRadius:8,background:`${T.green}08`,border:`1px solid ${T.green}20`,marginBottom:10}}>
              <div style={{width:8,height:8,borderRadius:4,background:T.green,flexShrink:0}}/>
              <span style={{fontSize:12,color:T.green,fontWeight:600}}>{t("profile.portalConnected")}</span>
            </div>
            <div style={{fontSize:12,color:T.txD,marginBottom:12,lineHeight:1.5}}>{t("profile.credEncrypted")}</div>
            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>setCredStatus(p=>({...p,_portalEditing:true}))}
                style={{flex:1,padding:"9px 0",borderRadius:8,border:`1px solid ${T.bd}`,background:T.bg3,color:T.txH,fontSize:13,fontWeight:600,cursor:"pointer"}}>
                {t("profile.reconfigure")}
              </button>
              <button onClick={handlePortalDelete} disabled={portalDeleting}
                style={{flex:1,padding:"9px 0",borderRadius:8,border:`1px solid ${T.red}30`,background:`${T.red}08`,color:T.red,fontSize:13,fontWeight:600,cursor:portalDeleting?"wait":"pointer",opacity:portalDeleting?.5:1}}>
                {portalDeleting?t("profile.deleting"):t("common.delete")}
              </button>
            </div>
          </div>:<>
            {credStatus?.hasPortal&&<div style={{padding:"10px 14px 0"}}>
              <button onClick={()=>{setCredStatus(p=>({...p,_portalEditing:false}));setPortalMatrixEdit(false);setPortalForm({userId:"",password:"",matrix:{}});setPortalMsg(null);}}
                style={{background:"none",border:"none",color:T.txD,fontSize:12,cursor:"pointer",padding:0}}>← {t("common.back")}</button>
            </div>}
            <div style={{display:"grid",gap:10,padding:"12px 14px"}}>
              {credStatus?.hasPortal&&<div style={{fontSize:11,color:T.txD,lineHeight:1.5}}>{t("profile.portalPartialNote")}</div>}
              <Inp label={t("profile.portalAccount")} value={portalForm.userId} onChange={e=>setPortalForm(p=>({...p,userId:e.target.value}))} placeholder={credStatus?.hasPortal?t("profile.keepBlankPlaceholder"):t("profile.studentId")}/>
              <PwInp label={t("profile.portalPassword")} value={portalForm.password} onChange={e=>setPortalForm(p=>({...p,password:e.target.value}))} placeholder={credStatus?.hasPortal?t("profile.newPwPlaceholder"):t("profile.portalPwPlaceholder")} show={showPortalPw} onTogShow={()=>setShowPortalPw(p=>!p)}/>
              {credStatus?.hasPortal&&!portalMatrixEdit
                ?<button onClick={()=>setPortalMatrixEdit(true)}
                  style={{padding:"8px 0",borderRadius:8,border:`1px dashed ${T.bd}`,background:"transparent",color:T.txD,fontSize:12,cursor:"pointer"}}>
                  {t("profile.changeMatrix")}
                </button>
                :<MatrixInput matrix={portalForm.matrix} setMatrix={m=>setPortalForm(p=>({...p,matrix:typeof m==='function'?m(p.matrix):m}))}/>}
              {credStatus?.hasPortal&&portalMatrixEdit&&<button onClick={()=>{setPortalMatrixEdit(false);setPortalForm(p=>({...p,matrix:{}}));}}
                style={{background:"none",border:"none",color:T.txD,fontSize:11,cursor:"pointer",padding:0,justifySelf:"start"}}>{t("profile.keepMatrix")}</button>}
              <button onClick={handlePortalSave} disabled={portalSaving}
                style={{padding:"10px 0",borderRadius:8,border:"none",background:T.accent,color:"#fff",fontSize:13,fontWeight:600,cursor:portalSaving?"wait":"pointer",opacity:portalSaving?.6:1,transition:"opacity .15s"}}>
                {portalSaving?t("profile.connecting"):(credStatus?.hasPortal?t("profile.updateCred"):t("profile.loginConnect"))}
              </button>
            </div>
            {!credStatus?.hasPortal&&<div style={{padding:"0 14px 12px",fontSize:10,color:T.txD,lineHeight:1.5}}>{t("profile.localEncryptNote")}</div>}
          </>}
        </div>}

        {emailOpen&&<div style={{marginTop:6,borderRadius:12,background:T.bg2,border:`1px solid ${T.bd}`,overflow:"hidden"}}>
          {emailMsg&&<div style={{margin:"10px 14px 0",padding:"8px 10px",borderRadius:8,background:emailMsg.type==="ok"?`${T.green}14`:`${T.red}14`,color:emailMsg.type==="ok"?T.green:T.red,fontSize:12,fontWeight:500}}>{emailMsg.text}</div>}

          {credStatus?.hasEmail&&!credStatus?._emailEditing?<div style={{padding:"14px"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,padding:10,borderRadius:8,background:`${T.green}08`,border:`1px solid ${T.green}20`,marginBottom:10}}>
              <div style={{width:8,height:8,borderRadius:4,background:T.green,flexShrink:0}}/>
              <span style={{fontSize:12,color:T.green,fontWeight:600}}>{t("profile.emailLinkedStatus")}</span>
            </div>
            <div style={{fontSize:12,color:T.txD,marginBottom:12,lineHeight:1.5}}>{t("profile.emailLoginNote")}</div>
            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>{setCredStatus(p=>({...p,_emailEditing:true}));setEmailVerifyStep(false);setEmailMsg(null);setEmailForm({email:"",password:""});}}
                style={{flex:1,padding:"9px 0",borderRadius:8,border:`1px solid ${T.bd}`,background:T.bg3,color:T.txH,fontSize:13,fontWeight:600,cursor:"pointer"}}>
                {t("profile.reconfigure")}
              </button>
              <button onClick={handleEmailUnlink} disabled={emailDeleting}
                style={{flex:1,padding:"9px 0",borderRadius:8,border:`1px solid ${T.red}30`,background:`${T.red}08`,color:T.red,fontSize:13,fontWeight:600,cursor:emailDeleting?"wait":"pointer",opacity:emailDeleting?.5:1}}>
                {emailDeleting?t("profile.unlinking"):t("profile.unlink")}
              </button>
            </div>
          </div>:<>
            {credStatus?._emailEditing&&<div style={{padding:"10px 14px 0"}}>
              <button onClick={()=>{setCredStatus(p=>({...p,_emailEditing:false}));setEmailVerifyStep(false);setEmailMsg(null);}}
                style={{background:"none",border:"none",color:T.txD,fontSize:12,cursor:"pointer",padding:0}}>← {t("common.back")}</button>
            </div>}
            {emailVerifyStep?<div style={{display:"grid",gap:10,padding:"12px 14px"}}>
              <div style={{fontSize:12,color:T.txD,lineHeight:1.5}}><strong>{pendingEmail}</strong> {t("profile.enterCodeSentSuffix")}</div>
              <Inp label={t("profile.verifyCode")} type="text" inputMode="numeric" maxLength={6} value={verifyCode}
                onChange={e=>setVerifyCode(e.target.value.replace(/\D/g,"").slice(0,6))} placeholder="123456"
                style={{letterSpacing:6,fontSize:20,textAlign:"center",fontWeight:700}}/>
              <button onClick={handleVerifyCode} disabled={verifying||verifyCode.length!==6}
                style={{padding:"10px 0",borderRadius:8,border:"none",background:T.accent,color:"#fff",fontSize:13,fontWeight:600,cursor:verifying?"wait":"pointer",opacity:(verifying||verifyCode.length!==6)?.6:1,transition:"opacity .15s"}}>
                {verifying?t("profile.verifying"):t("profile.sendVerifyCode")}
              </button>
              <button onClick={()=>{setEmailVerifyStep(false);setEmailMsg(null);}}
                style={{background:"none",border:"none",color:T.txD,fontSize:12,cursor:"pointer",padding:0}}>{t("profile.changeEmail")}</button>
            </div>:<>
              <div style={{display:"grid",gap:10,padding:"12px 14px"}}>
                <Inp label={t("profile.emailAddress")} type="email" value={emailForm.email} onChange={e=>setEmailForm(p=>({...p,email:e.target.value}))} placeholder="example@m.isct.ac.jp"/>
                <PwInp label={t("profile.passwordMin8")} value={emailForm.password} onChange={e=>setEmailForm(p=>({...p,password:e.target.value}))} placeholder={t("profile.setLoginPwPlaceholder")} show={showEmailPw} onTogShow={()=>setShowEmailPw(p=>!p)}/>
                <button onClick={handleEmailLink} disabled={emailSaving}
                  style={{padding:"10px 0",borderRadius:8,border:"none",background:T.accent,color:"#fff",fontSize:13,fontWeight:600,cursor:emailSaving?"wait":"pointer",opacity:emailSaving?.6:1,transition:"opacity .15s"}}>
                  {emailSaving?t("profile.sending"):t("profile.sendVerifyCode")}
                </button>
              </div>
              <div style={{padding:"0 14px 12px",fontSize:10,color:T.txD,lineHeight:1.5}}>{t("profile.verifyEmailNote")}</div>
            </>}
          </>}
        </div>}

        </>}
        {/* ═══ ホーム画面 ═══ */}
        <GHead>{t("profile.homeScreen")}</GHead>
        <GCard>
          <GRow icon={I.home} label={t("profile.quickAccess")} sub={t("profile.shortcutsShown",{n:qaIds.length})}
            onClick={()=>setQaOpen(p=>!p)}/>
          {qaOpen&&<div style={{padding:"8px 14px 12px"}}>
            <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
              {QA_ALL.filter(q=>(isNative()||!(q.id==="portal"||q.id==="isctportal"))&&(q.id!=="career"||careerOn)).map(q=>{
                const on=qaIds.includes(q.id);
                const full=!on&&qaIds.length>=4;
                const portalIcon=<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>;
                return(
                  <button key={q.id} onClick={()=>{if(on)saveQa(qaIds.filter(x=>x!==q.id));else if(!full)saveQa([...qaIds,q.id]);}}
                    style={{display:"flex",alignItems:"center",gap:4,padding:"6px 10px",borderRadius:8,
                      border:`1px solid ${on?T.accent+"30":T.bd}`,background:on?`${T.accent}14`:"transparent",
                      color:on?T.accent:full?T.txD:T.txH,fontSize:12,fontWeight:on?600:500,
                      cursor:full&&!on?"default":"pointer",opacity:full&&!on?.4:1}}>
                    <span style={{display:"flex",color:on?T.accent:T.txD}}>{q.icon||portalIcon}</span>
                    {t(q.labelKey)}
                  </button>
                );
              })}
            </div>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:8}}>
              <span style={{fontSize:10,color:T.txD}}>{t("profile.selectedCount",{n:qaIds.length})}</span>
              <button onClick={()=>saveQa(QA_DEFAULT)} style={{background:"none",border:"none",color:T.txD,fontSize:10,cursor:"pointer",padding:0}}>{t("profile.reset")}</button>
            </div>
          </div>}
        </GCard>

        {/* ═══ マップ ═══ */}
        <GHead>{t("profile.map")}</GHead>
        <GCard>
          <GRow icon={I.map} label={t("profile.favPlaces")} sub={t("profile.placesRegistered",{n:navQIds.length})}
            onClick={()=>setNavQOpen(p=>!p)}/>
          {navQOpen&&<div style={{padding:"8px 14px 12px"}}>
            {/* 登録済みタグ */}
            {navQIds.length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:10}}>
              {navQIds.map(id=>{
                const xBtn=<button onClick={()=>saveNavQ(navQIds.filter(x=>x!==id))} style={{background:"none",border:"none",color:T.txD,cursor:"pointer",display:"flex",padding:0,marginLeft:1}}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>;
                if(id.startsWith("cat:")){const cat=SPOT_CATS.find(c=>c.id===id.slice(4));if(!cat)return null;return(
                  <div key={id} style={{display:"flex",alignItems:"center",gap:4,padding:"4px 8px",borderRadius:6,background:`${T.accent}14`,border:`1px solid ${T.accent}30`}}>
                    <span style={{fontSize:11,fontWeight:600,color:T.accent}}>{cat.label}</span>{xBtn}
                  </div>);}
                if(id.startsWith("grp:")){const g=SPOT_GROUPS.find(x=>x.prefix===id.slice(4));if(!g)return null;return(
                  <div key={id} style={{display:"flex",alignItems:"center",gap:4,padding:"4px 8px",borderRadius:6,background:`${g.col}18`,border:`1px solid ${g.col}30`}}>
                    <span style={{fontSize:11,fontWeight:600,color:g.col}}>{g.label}</span>{xBtn}
                  </div>);}
                const s=navSpots.find(x=>x.id===id);if(!s)return null;return(
                  <div key={id} style={{display:"flex",alignItems:"center",gap:4,padding:"4px 8px",borderRadius:6,background:`${s.col}18`,border:`1px solid ${s.col}30`}}>
                    <span style={{fontSize:8,fontWeight:700,color:s.col}}>{s.short}</span>
                    <span style={{fontSize:11,fontWeight:600,color:T.txH}}>{s.label}</span>{xBtn}
                  </div>);
              })}
            </div>}
            {/* カテゴリ追加 */}
            <div style={{fontSize:10,fontWeight:600,color:T.txD,marginBottom:5}}>{t("profile.areaCategory")}</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:10}}>
              {SPOT_CATS.filter(c=>navSpots.some(s=>s.cat===c.id)).map(c=>{
                const cid="cat:"+c.id;const on=navQIds.includes(cid);
                return <button key={cid} onClick={()=>{if(on)saveNavQ(navQIds.filter(x=>x!==cid));else saveNavQ([...navQIds,cid]);}}
                  style={{padding:"5px 10px",borderRadius:8,border:`1px solid ${on?T.accent+"30":T.bd}`,background:on?`${T.accent}14`:"transparent",
                    color:on?T.accent:T.txH,fontSize:12,fontWeight:on?600:500,cursor:"pointer"}}>
                  {c.label}{on&&<span style={{marginLeft:3,display:"inline-flex",color:T.accent}}>{I.chk}</span>}
                </button>;
              })}
            </div>
            {/* スポットグループ追加 */}
            <div style={{fontSize:10,fontWeight:600,color:T.txD,marginBottom:5}}>{t("profile.spotType")}</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:10}}>
              {SPOT_GROUPS.map(g=>{
                const gid="grp:"+g.prefix;const on=navQIds.includes(gid);
                return <button key={gid} onClick={()=>{if(on)saveNavQ(navQIds.filter(x=>x!==gid));else saveNavQ([...navQIds,gid]);}}
                  style={{display:"flex",alignItems:"center",gap:4,padding:"5px 10px",borderRadius:8,
                    border:`1px solid ${on?g.col+"40":T.bd}`,background:on?`${g.col}14`:"transparent",
                    color:on?g.col:T.txH,fontSize:12,fontWeight:on?600:500,cursor:"pointer"}}>
                  <div style={{width:8,height:8,borderRadius:2,background:g.col,opacity:on?1:.5}}/>
                  {g.label}{on&&<span style={{marginLeft:3,display:"inline-flex",color:g.col}}>{I.chk}</span>}
                </button>;
              })}
            </div>
            {/* 個別スポット */}
            <div style={{fontSize:10,fontWeight:600,color:T.txD,marginBottom:5}}>{t("profile.addIndividually")}</div>
            <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:6}}>
              {SPOT_CATS.filter(c=>navSpots.some(s=>s.cat===c.id)).map(c=>{
                const on=navQCat===c.id;
                return <button key={c.id} onClick={()=>setNavQCat(on?null:c.id)}
                  style={{padding:"3px 8px",borderRadius:6,border:`1px solid ${on?T.accent:T.bd}`,background:on?`${T.accent}14`:"transparent",color:on?T.accent:T.txD,fontSize:10,fontWeight:on?700:500,cursor:"pointer"}}>{c.label}</button>;
              })}
            </div>
            {navQCat&&<div style={{maxHeight:160,overflowY:"auto",display:"flex",flexDirection:"column",gap:2}}>
              {navSpots.filter(s=>s.cat===navQCat).map(s=>{
                const on=navQIds.includes(s.id);
                return <button key={s.id} onClick={()=>{if(on)saveNavQ(navQIds.filter(x=>x!==s.id));else saveNavQ([...navQIds,s.id]);}}
                  style={{display:"flex",alignItems:"center",gap:6,padding:"6px 8px",borderRadius:6,border:`1px solid ${on?T.accent+"30":T.bd}`,background:on?`${T.accent}10`:"transparent",cursor:"pointer",textAlign:"left"}}>
                  <div style={{width:18,height:18,borderRadius:4,background:on?s.col:`${s.col}40`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    <span style={{fontSize:7,fontWeight:700,color:on?"#fff":s.col}}>{s.short}</span>
                  </div>
                  <span style={{fontSize:12,fontWeight:on?600:400,color:on?T.txH:T.tx,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{s.label}</span>
                  {on&&<span style={{display:"flex",color:T.accent}}>{I.chk}</span>}
                </button>;
              })}
            </div>}
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:8}}>
              <span style={{fontSize:10,color:T.txD}}>{t("profile.placesGroupsSummary",{places:navQIds.filter(id=>!id.startsWith("grp:")).length,groups:navQIds.filter(id=>id.startsWith("grp:")).length})}</span>
              <button onClick={()=>saveNavQ(NAV_QUICK_DEFAULT)} style={{background:"none",border:"none",color:T.txD,fontSize:10,cursor:"pointer",padding:0}}>{t("profile.reset")}</button>
            </div>
          </div>}
        </GCard>

        {/* ═══ 一般 ═══ */}
        <GHead>{t("profile.general")}</GHead>
        <GCard>
          <GRow icon={I.users} label={t("profile.yearGroup")} sub={t("profile.yearGroupSub")}
            onClick={()=>setYgOpen(p=>!p)}
            right={<span style={{fontSize:13,fontWeight:600,color:user.yearGroup?T.accent:T.txD}}>{user.yearGroup||t("profile.notSet")}</span>}/>
          {ygOpen&&<div style={{padding:"8px 14px 12px",display:"flex",flexDirection:"column",gap:8}}>
            <div>
              <div style={{fontSize:11,color:T.txD,marginBottom:6,fontWeight:500}}>{t("profile.admissionYear")}</div>
              <div style={{display:"flex",gap:6}}>
                {["22","23","24","25","26"].map(y=>{const sel=user.yearGroup&&user.yearGroup.slice(0,-1)===y;return(
                  <button key={y} onClick={e=>{e.stopPropagation();const t=user.yearGroup?user.yearGroup.slice(-1):"B";updateUserPref({yearGroup:sel?null:y+t});}}
                    style={{flex:1,padding:"8px 0",borderRadius:8,border:`1px solid ${sel?T.accent:T.bd}`,background:sel?`${T.accent}14`:"transparent",color:sel?T.accent:T.txD,fontSize:13,fontWeight:sel?700:500,cursor:"pointer",transition:"all .12s"}}>
                    {y}
                  </button>
                );})}
              </div>
            </div>
            <div>
              <div style={{fontSize:11,color:T.txD,marginBottom:6,fontWeight:500}}>{t("profile.degreeType")}</div>
              <div style={{display:"flex",gap:6}}>
                {[["B",t("profile.degreeBachelor")],["M",t("profile.degreeMaster")],["D",t("profile.degreeDoctor")],["R",t("profile.degreeResearch")]].map(([k,l])=>{const sel=user.yearGroup&&user.yearGroup.endsWith(k);return(
                  <button key={k} onClick={e=>{e.stopPropagation();if(!user.yearGroup)return;updateUserPref({yearGroup:user.yearGroup.slice(0,-1)+k});}}
                    style={{flex:1,padding:"8px 0",borderRadius:8,border:`1px solid ${sel?T.accent:T.bd}`,background:sel?`${T.accent}14`:"transparent",color:sel?T.accent:T.txD,fontSize:13,fontWeight:sel?700:500,cursor:user.yearGroup?"pointer":"default",opacity:user.yearGroup?1:.4,transition:"all .12s"}}>
                    {l}
                  </button>
                );})}
              </div>
            </div>
          </div>}
          {(()=>{
            // コースから学院・学系を自動検出（初期値として使用、ユーザー手動設定を優先）
            const courseDeptPrefixes=[...new Set((courses||[]).map(c=>c.code?.split('.')[0]).filter(Boolean))];
            const courseDepts=courseDeptPrefixes.filter(p=>DEPTS[p]).map(p=>({prefix:p,...DEPTS[p]}));
            const courseSchoolKeys=[...new Set(courseDepts.map(d=>d.school))];
            const courseSchools=courseSchoolKeys.filter(k=>SCHOOLS[k]).map(k=>({key:k,...SCHOOLS[k]}));
            // 学系: 手動設定 > コース自動検出
            const deptKey=user.myDept||(courseDepts.length===1?courseDepts[0].prefix:null)||null;
            const deptInfo=deptKey?DEPTS[deptKey]:null;
            // 学院: 手動設定した学系から逆引き > student ID > コース自動検出
            const schoolKey=(deptInfo?deptInfo.school:null)||user.school||(courseSchools.length===1?courseSchools[0].key:null);
            const schoolInfo=schoolKey?SCHOOLS[schoolKey]:null;
            const isAutoDetected=!user.myDept&&courseDepts.length===1;
            return<>
          <GRow icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v3"/></svg>}
            label={t("profile.mySchool")} sub={isAutoDetected?t("profile.autoDetectedTapChange"):t("profile.tapToChange")}
            onClick={()=>{setDeptOpen(p=>!p);if(!deptSchool){setDeptSchool(schoolKey||(courseSchools[0]?.key)||null);}}}
            right={schoolInfo?<span style={{fontSize:13,fontWeight:600,color:schoolInfo.col}}>{locName(schoolInfo)}</span>:<span style={{fontSize:13,fontWeight:600,color:T.txD}}>{t("profile.notSet")}</span>}/>
          <GRow icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>}
            label={t("profile.myDept")} sub={isAutoDetected?t("profile.autoDetectedTapChange"):t("profile.tapToChange")}
            onClick={()=>{setDeptOpen(p=>!p);if(!deptSchool){setDeptSchool(schoolKey||(courseSchools[0]?.key)||null);}}}
            right={deptInfo?<span style={{fontSize:13,fontWeight:600,color:deptInfo.col||T.accent}}>{locName(deptInfo)}</span>:<span style={{fontSize:13,fontWeight:600,color:T.txD}}>{t("profile.notSet")}</span>}/>
          </>;})()}
          {deptOpen&&<div style={{padding:"8px 14px 12px"}}>
            <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
              {Object.entries(SCHOOLS).map(([sk,sv])=>{
                const on=deptSchool===sk;
                const hidden=deptSchool&&!on;
                const ds=on?Object.entries(DEPTS).filter(([,d])=>d.school===sk):[];
                return(
                <div key={sk} style={{display:"flex",flexWrap:"wrap",gap:5,transition:"flex-basis .3s cubic-bezier(.4,0,.2,1)",flexBasis:on?"100%":"auto"}}>
                  <button onClick={e=>{e.stopPropagation();if(on){setDeptSchool(null);updateUserPref({myDept:null});}else setDeptSchool(sk);}}
                    style={{padding:"7px 14px",borderRadius:8,border:`1px solid ${on?sv.col:T.bd}`,background:on?sv.col:"transparent",color:on?"#fff":T.txH,fontSize:12,fontWeight:on?700:500,cursor:"pointer",
                      transition:"all .25s cubic-bezier(.4,0,.2,1)",
                      maxWidth:hidden?0:200,opacity:hidden?0:1,padding:hidden?"7px 0":"7px 14px",margin:hidden?"0 -2.5px":0,overflow:"hidden",whiteSpace:"nowrap"}}>
                    {locName(sv)}{on?" ▾":""}
                  </button>
                  {ds.map(([prefix,d],i)=>{const sel=user.myDept===prefix;return(
                    <button key={prefix} onClick={e=>{e.stopPropagation();updateUserPref({myDept:prefix});}}
                      style={{padding:"7px 14px",borderRadius:8,border:`1px solid ${sel?d.col:T.bd}`,background:sel?`${d.col}20`:"transparent",color:sel?d.col:T.txH,fontSize:12,fontWeight:sel?700:500,cursor:"pointer",
                        animation:"deptPop .28s cubic-bezier(.34,1.56,.64,1) both",animationDelay:`${i*50}ms`}}>
                      {locName(d)}
                    </button>
                  );})}
                </div>
              );})}
            </div>
            <div style={{display:"flex",alignItems:"center",justifyContent:"flex-end",marginTop:8}}>
              {user.myDept&&<button onClick={()=>{setDeptSchool(null);updateUserPref({myDept:null});}} style={{background:"none",border:"none",color:T.txD,fontSize:10,cursor:"pointer",padding:0}}>{t("profile.resetToAutoDetect")}</button>}
            </div>
            <style>{`@keyframes deptPop{from{opacity:0;transform:scale(.5)}to{opacity:1;transform:scale(1)}}`}</style>
          </div>}
          {/* ── ユニット設定 ── */}
          {(()=>{const autoYg=user.yearGroup||"";const effectiveYg=unitYg||autoYg;const hasUnit=!!user.myUnit;const unitParts=hasUnit?user.myUnit.split("-"):[];return<>
          <GRow icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>}
            label={t("profile.unit")} sub={t("profile.unitSub")}
            onClick={()=>{setUnitOpen(p=>!p);if(!unitYg&&autoYg)setUnitYg(autoYg);}}
            right={hasUnit?<span style={{fontSize:13,fontWeight:600,color:UNIT_COL}}>{unitParts[0]} / U{unitParts[1]}</span>:<span style={{fontSize:13,fontWeight:600,color:T.txD}}>{t("profile.notSet")}</span>}/>
          {unitOpen&&<div style={{padding:"10px 14px 14px"}}>
            {!autoYg&&<>
              <div style={{fontSize:11,color:T.txD,marginBottom:8,fontWeight:500}}>{t("profile.yearGroup")}</div>
              <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}>
                {["23B","24B","25B","26B"].map(yg=>{const sel=unitYg===yg;return(
                  <button key={yg} onClick={e=>{e.stopPropagation();setUnitYg(sel?"":yg);}}
                    style={{padding:"7px 16px",borderRadius:8,border:`1px solid ${sel?UNIT_COL:T.bd}`,background:sel?`${UNIT_COL}14`:"transparent",color:sel?UNIT_COL:T.txD,fontSize:13,fontWeight:sel?700:500,cursor:"pointer",transition:"all .12s"}}>
                    {yg}
                  </button>
                );})}
              </div>
            </>}
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{padding:"9px 14px",borderRadius:8,background:`${UNIT_COL}10`,border:`1px solid ${UNIT_COL}30`,color:UNIT_COL,fontSize:14,fontWeight:700,flexShrink:0}}>{effectiveYg||"?"}</div>
              <span style={{fontSize:16,color:T.txD,fontWeight:300}}>/</span>
              <div style={{display:"flex",alignItems:"center",gap:6,flex:1}}>
                <span style={{fontSize:13,color:T.txD,fontWeight:500,flexShrink:0}}>{t("profile.unit")}</span>
                <input type="text" inputMode="numeric" pattern="[0-9]*" placeholder={t("profile.number")} value={unitInput} onChange={e=>{const v=e.target.value.replace(/[^0-9]/g,"");setUnitInput(v);}}
                  onKeyDown={e=>{if(e.key==="Enter"&&effectiveYg&&unitInput){updateUserPref({myUnit:`${effectiveYg}-${unitInput}`});setUnitOpen(false);}}}
                  style={{width:56,padding:"9px 0",borderRadius:8,border:`1px solid ${T.bd}`,background:T.bg3,color:T.txH,fontSize:16,fontWeight:700,textAlign:"center",outline:"none"}}/>
              </div>
              <button onClick={()=>{if(effectiveYg&&unitInput){updateUserPref({myUnit:`${effectiveYg}-${unitInput}`});setUnitOpen(false);}}}
                style={{padding:"9px 18px",borderRadius:8,border:"none",background:effectiveYg&&unitInput?UNIT_COL:T.bg4,color:effectiveYg&&unitInput?"#fff":T.txD,fontSize:13,fontWeight:600,cursor:effectiveYg&&unitInput?"pointer":"default",transition:"all .15s",flexShrink:0}}>
                {t("profile.set")}
              </button>
            </div>
            {hasUnit&&<div style={{marginTop:8,display:"flex",justifyContent:"flex-end"}}>
              <button onClick={()=>{setUnitInput("");setUnitYg("");updateUserPref({myUnit:null});}} style={{background:"none",border:"none",color:T.txD,fontSize:11,cursor:"pointer"}}>{t("profile.reset")}</button>
            </div>}
          </div>}
          </>;})()}
          {/* ── 言語（タップでページ遷移） ── */}
          <GRow icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>}
            label={t("settings.language")}
            onClick={()=>setShowLangPage(true)}
            right={<span style={{fontSize:13,fontWeight:600,color:T.accent}}>{(LANGUAGES.find(l=>l.id===langPref)||{}).name||langPref}</span>}/>
          {/* ── テーマ（タップでページ遷移） ── */}
          <GRow icon={dark?I.moon:I.sun}
            label={t("profile.theme")}
            onClick={()=>setShowThemePage(true)}
            right={(()=>{const all=[...THEME_MODES.base,...THEME_MODES.brand,...THEME_MODES.soft,...THEME_MODES.season,...THEME_MODES.fun];const cur=all.find(m=>m.id===themePref);return <span style={{fontSize:13,fontWeight:600,color:cur?.col||T.accent}}>{cur?t(cur.nameKey):themePref}</span>;})()}/>
          {/* ── デザイン・下のバー・操作感（試用。管理者と開発時だけ。すでに新しい方にしている人には、戻せるように必ず出す） ── */}
          {mob&&setBarPref&&(user?.isAdmin||barPref==="glass"||feelPref==="smooth"||lookPref==="new"||process.env.NODE_ENV==="development")&&
          [["デザイン",lookPref,setLookPref,[["standard","標準"],["new","新しい"]]],["下のバー",barPref,setBarPref,[["standard","標準"],["glass","ガラス"]]],["操作感",feelPref,setFeelPref,[["standard","標準"],["smooth","なめらか"]]]].map(([name,cur,set,opts])=>
          LK?<GRow key={name} label={`${name}（試用）`} right={<Seg label={name} value={cur} onChange={set} items={opts.map(([id,l])=>({id,l}))} style={{width:186}}/>}/>:
          <div key={name} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 14px",borderBottom:`1px solid ${T.bd}`}}>
            <span style={{flex:1,fontSize:14,color:T.txH}}>{name}（試用）</span>
            <div role="group" aria-label={name} style={{display:"flex",padding:3,borderRadius:10,background:T.bg4}}>
              {opts.map(([id,l])=><button key={id} type="button" aria-pressed={cur===id} onClick={()=>set(id)}
                style={{minWidth:72,height:38,padding:"0 6px",border:"none",borderRadius:8,background:cur===id?T.bg2:"transparent",color:T.txH,fontSize:13,fontWeight:cur===id?700:500,cursor:"pointer"}}>{l}</button>)}
            </div>
          </div>)}
          {/* ── アクセントカラーセクション ── */}
          <div style={{padding:"10px 14px",borderBottom:`1px solid ${T.bd}`}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
              <span style={{color:T.txD,display:"flex"}}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="13.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="10.5" r="2.5"/><circle cx="8.5" cy="7.5" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12a10 10 0 005.012 8.662"/></svg></span>
              <span style={{fontSize:13,fontWeight:600,color:T.txH}}>{t("profile.themeColor")}</span>
              {["titech","tmdu","scitokyo","sakura","shinryoku","koyo","yuki","lavender","mint","sky","peach","lemon","coral","mizukumori"].includes(themePref)&&
                <span style={{fontSize:10,color:T.txD,fontStyle:"italic"}}>{t("profile.fixedForBrandTheme")}</span>}
            </div>
            <div style={{display:"flex",flexWrap:"wrap",gap:8,opacity:["titech","tmdu","scitokyo","sakura","shinryoku","koyo","yuki","lavender","mint","sky","peach","lemon","coral","mizukumori"].includes(themePref)?0.4:1,pointerEvents:["titech","tmdu","scitokyo","sakura","shinryoku","koyo","yuki","lavender","mint","sky","peach","lemon","coral","mizukumori"].includes(themePref)?"none":"auto",transition:"opacity .15s"}}>
              {ACCENT_PRESETS.map(p=>{
                const sel=accentPref===p.id;
                return <button key={p.id} onClick={e=>{e.stopPropagation();setAccentPref?.(p.id);}}
                  style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,padding:"8px 6px",borderRadius:10,border:sel?`2px solid ${p.col}`:`2px solid transparent`,background:sel?`${p.col}14`:"transparent",cursor:"pointer",minWidth:56,transition:"all .15s"}}>
                  <div style={{width:28,height:28,borderRadius:"50%",background:p.col,boxShadow:sel?`0 0 12px ${p.col}50`:"none",transition:"box-shadow .15s"}}/>
                  <span style={{fontSize:10,fontWeight:sel?700:400,color:sel?p.col:T.txD,whiteSpace:"nowrap"}}>{t(p.nameKey)}</span>
                </button>;
              })}
            </div>
          </div>
          {/* ── アプリアイコンセクション（iOS のみ） ── */}
          {iconSupported&&(
            <div style={{padding:"10px 14px",borderBottom:`1px solid ${T.bd}`}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                <span style={{color:T.txD,display:"flex"}}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg></span>
                <span style={{fontSize:13,fontWeight:600,color:T.txH}}>{t("profile.appIcon")}</span>
                {iconBusy&&<span style={{fontSize:10,color:T.txD}}>…</span>}
              </div>
              <div style={{display:"flex",flexWrap:"wrap",gap:10,opacity:iconBusy?0.5:1,pointerEvents:iconBusy?"none":"auto",transition:"opacity .15s"}}>
                {APP_ICONS.map(ic=>{
                  const sel=currentIcon===ic.name;
                  return <button key={ic.name} onClick={e=>{e.stopPropagation();chooseIcon(ic.name);}}
                    style={{display:"flex",flexDirection:"column",alignItems:"center",gap:5,padding:0,border:"none",background:"none",cursor:"pointer"}}>
                    <img src={ic.thumb} alt={ic.label} width={56} height={56}
                      style={{width:56,height:56,borderRadius:13,objectFit:"cover",border:sel?`2.5px solid ${T.accent}`:`1px solid ${T.bd}`,boxShadow:sel?`0 0 10px ${T.accent}40`:"none",transition:"all .15s"}}/>
                    <span style={{fontSize:10,fontWeight:sel?700:400,color:sel?T.accent:T.txD,whiteSpace:"nowrap"}}>{ic.label}</span>
                  </button>;
                })}
              </div>
            </div>
          )}
          <GRow icon={I.bell} label={t("profile.notifications")} onClick={()=>setNotifOpen(p=>!p)}
            right={<Toggle on={notifEnabled} onTog={()=>setNotifEnabled(p=>!p)}/>}/>
          {notifOpen&&notifEnabled&&<>
            {[
              {k:"course",l:t("profile.notifCourse")},
              {k:"deadline",l:t("profile.notifDeadline")},
              {k:"dm",l:t("common.dm")},
              {k:"event",l:t("profile.notifEvent")},
            ].map((n,i,arr)=>(
              <div key={n.k} style={{display:"flex",alignItems:"center",padding:"9px 14px 9px 44px",...(i<arr.length-1?{borderBottom:`1px solid ${T.bd}`}:{})}}>
                <span style={{flex:1,fontSize:13,color:T.tx}}>{n.l}</span>
                <Toggle on={notifSettings[n.k]} onTog={()=>setNotifSettings(p=>({...p,[n.k]:!p[n.k]}))}/>
              </div>
            ))}
            {typeof Notification!=="undefined"&&<div style={{padding:"8px 14px 10px 44px",borderTop:`1px solid ${T.bd}`}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{flex:1,fontSize:12,color:T.txD}}>
                  {Notification.permission==="granted"?t("profile.desktopNotifGranted"):Notification.permission==="denied"?t("profile.desktopNotifBlocked"):t("profile.desktopNotifEnable")}
                </span>
                {Notification.permission==="default"&&<button onClick={()=>Notification.requestPermission().then(()=>setNotifOpen(p=>p))}
                  style={{padding:"4px 12px",borderRadius:6,border:`1px solid ${T.accent}`,background:`${T.accent}14`,color:T.accent,fontSize:11,fontWeight:600,cursor:"pointer"}}>{t("profile.allow")}</button>}
                {Notification.permission==="granted"&&<span style={{color:T.green,fontSize:11,fontWeight:600}}>✓</span>}
                {Notification.permission==="denied"&&<span style={{color:T.red,fontSize:11,fontWeight:600}}>✕</span>}
              </div>
            </div>}
          </>}
          <GRow last icon={I.eye} label={t("profile.fontSize")}
            right={<div style={{display:"flex",gap:4}}>
              {[{id:"small",l:t("profile.fontSmall")},{id:"medium",l:t("profile.fontMedium")},{id:"large",l:t("profile.fontLarge")}].map(f=>(
                <button key={f.id} onClick={e=>{e.stopPropagation();saveFontSize(f.id);}}
                  style={{padding:"4px 12px",borderRadius:6,border:`1px solid ${fontSize===f.id?T.accent:T.bd}`,background:fontSize===f.id?`${T.accent}14`:"transparent",color:fontSize===f.id?T.accent:T.txD,fontSize:12,fontWeight:fontSize===f.id?700:500,cursor:"pointer",transition:"all .12s"}}>
                  {f.l}
                </button>
              ))}
            </div>}/>
        </GCard>

        {isAcct&&<>
        {/* ═══ セキュリティ ═══ */}
        <GHead>{t("profile.security")}</GHead>
        <GCard>
          <GRow icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>}
            label={t("profile.appLock")}
            sub={appLock?.enabled?t("profile.appLockOnSub"):t("profile.off")}
            right={<Toggle on={!!appLock?.enabled} onTog={()=>{
              if(!appLock)return;
              if(!appLock.enabled){
                if(!appLock.pinSet){setPinSetup({phase:"new"});setPinInput("");setPinError("");}
                else appLock.setEnabled(true);
              }else{appLock.setEnabled(false);}
            }}/>}/>
          {appLock?.enabled&&<>
            <GRow icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>}
              label={t("profile.lockTimeout")}
              right={<select value={appLock.timeout} onChange={e=>appLock.setLockTimeout(Number(e.target.value))}
                style={{padding:"4px 8px",borderRadius:6,border:`1px solid ${T.bd}`,background:T.bg3,color:T.txH,fontSize:12,cursor:"pointer",outline:"none"}}>
                {TIMEOUT_OPTIONS.map(o=><option key={o.id} value={o.id}>{t(o.labelKey)}</option>)}
              </select>}/>
            <GRow icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>}
              label={t("profile.changePasscode")}
              onClick={()=>{setPinSetup({phase:"new"});setPinInput("");setPinError("");}}/>
            {appLock?.biometricAvailable&&<GRow icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 11c0-1.1.9-2 2-2s2 .9 2 2v1"/><path d="M8 11V9a4 4 0 018 0"/><path d="M6 11V8a6 6 0 0112 0v3"/><path d="M12 14v3"/><rect x="4" y="11" width="16" height="10" rx="2"/></svg>}
              label={t("profile.biometric")}
              sub={appLock.biometricEnabled?t("profile.biometricOnSub"):t("profile.off")}
              right={<Toggle on={!!appLock.biometricEnabled} onTog={()=>appLock.setBiometricEnabled(!appLock.biometricEnabled)}/>}/>}
            <GRow last icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>}
              label={t("profile.lockNow")}
              onClick={()=>appLock.lockNow()}/>
          </>}
          {!appLock?.enabled&&appLock?.pinSet&&<GRow last
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>}
            label={t("profile.deletePasscode")} danger
            onClick={()=>{if(confirm(t("profile.confirmDeletePasscode")))appLock.removePin();}}/>}
        </GCard>
        {/* PIN setup modal */}
        {pinSetup&&<div style={{position:"fixed",inset:0,zIndex:10002,background:T.bg,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",fontFamily:"'Inter',-apple-system,BlinkMacSystemFont,'Hiragino Sans','Segoe UI',sans-serif"}}>
          <button onClick={()=>setPinSetup(null)} style={{position:"absolute",top:"calc(16px + env(safe-area-inset-top))",left:16,background:"none",border:"none",color:T.txD,cursor:"pointer",fontSize:14}}>{t("common.cancel")}</button>
          <div style={{fontSize:16,fontWeight:600,color:T.txH,marginBottom:4}}>{pinSetup.phase==="new"?t("profile.enterNewPasscode"):t("profile.reenterPasscode")}</div>
          {pinError&&<div style={{fontSize:12,color:T.red,marginTop:4}}>{pinError}</div>}
          <div style={{display:"flex",gap:14,margin:"24px 0 32px"}}>
            {[0,1,2,3].map(i=><div key={i} style={{width:14,height:14,borderRadius:7,border:`2px solid ${pinInput.length>i?T.accent:T.txD}`,background:pinInput.length>i?T.accent:"transparent",transition:"all .1s"}}/>)}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,76px)",gap:10}}>
            {[1,2,3,4,5,6,7,8,9,null,0,"del"].map((k,i)=>{
              if(k===null)return <div key={i}/>;
              if(k==="del")return <button key="del" onClick={()=>setPinInput(p=>p.slice(0,-1))} style={{width:76,height:52,borderRadius:12,border:"none",background:"transparent",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:T.txD}}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 4H8l-7 8 7 8h13a2 2 0 002-2V6a2 2 0 00-2-2z"/><line x1="18" y1="9" x2="12" y2="15"/><line x1="12" y1="9" x2="18" y2="15"/></svg>
              </button>;
              return <button key={k} onClick={()=>{
                if(pinInput.length>=4)return;
                const next=pinInput+k;
                setPinInput(next);
                if(next.length===4){
                  if(pinSetup.phase==="new"){
                    setPinSetup({phase:"confirm",first:next});setPinInput("");setPinError("");
                  }else{
                    if(next===pinSetup.first){
                      appLock.setPin(next).then(()=>{appLock.setEnabled(true);setPinSetup(null);});
                    }else{
                      setPinError(t("profile.passcodeMismatch"));setPinInput("");setPinSetup({phase:"new"});
                    }
                  }
                }
              }} style={{width:76,height:52,borderRadius:12,border:`1px solid ${T.bd}`,background:T.bg2,cursor:"pointer",fontSize:24,fontWeight:300,color:T.txH,transition:"background .1s"}}
                onMouseDown={e=>e.currentTarget.style.background=T.bg3} onMouseUp={e=>e.currentTarget.style.background=T.bg2} onMouseLeave={e=>e.currentTarget.style.background=T.bg2}>{k}</button>;
            })}
          </div>
        </div>}

        {/* ═══ データ管理 ═══ */}
        <GHead>{t("profile.dataManagement")}</GHead>
        <GCard>
          <GRow icon={I.dl} label={t("profile.dataExport")}
            sub={t("profile.dataExportSub")}
            onClick={()=>{
              const data={exportedAt:new Date().toISOString(),user:{name:user.name,dept:user.dept,yearGroup:user.yearGroup},assignments:asgn,courses:courses.map(c=>({id:c.id,code:c.code,name:c.name})),settings:{notifEnabled,notifSettings,fontSize}};
              const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
              const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`sciencetokyo-export-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(url);
            }}/>
          <GRow icon={I.reset} label={cacheCleared?t("profile.cacheCleared"):t("profile.clearCache")}
            sub={t("profile.clearCacheSub")}
            onClick={handleClearCache}
            right={cacheCleared&&<span style={{color:T.green,display:"flex"}}>{I.chk}</span>}/>
          <GRow last danger
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>}
            label={t("profile.deleteAccount")}
            sub={t("profile.deleteAccountSub")}
            onClick={()=>{
              if(!confirm(t("profile.confirmDeleteAccount"))) return;
              if(!confirm(t("profile.confirmDeleteAccountFinal"))) return;
              (async()=>{
                try{
                  await fetch('/api/auth/credentials',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'all'})});
                  try{localStorage.removeItem("privacyAgreed");}catch{}
                  onLogout();
                }catch{ alert(t("profile.deleteAccountFail")); }
              })();
            }}/>
        </GCard>

        </>}
        {/* ═══ ブロックリスト ═══ */}
        {blocks.length>0&&<>
          <GHead>{t("profile.blockedUsers",{n:blocks.length})}</GHead>
          <GCard>
            {blocks.map((b,i)=><GRow key={b.id}
              last={i===blocks.length-1}
              icon={<Av u={{name:b.name,av:b.avatar,col:b.color}} sz={24}/>}
              label={b.name}
              sub={b.dept||t("profile.blocked")}
              onClick={()=>{
                if(confirm(t("profile.confirmUnblock",{name:b.name}))){
                  unblockUser&&unblockUser(b.blockedId);
                }
              }}
              right={<span style={{fontSize:11,fontWeight:500,color:T.txD,padding:"4px 10px",borderRadius:6,border:`1px solid ${T.bd}`}}>{t("profile.unblockBtn")}</span>}
            />)}
          </GCard>
        </>}

        {/* ═══ ミュートリスト ═══ */}
        {mutes.length>0&&<>
          <GHead>{t("profile.mutedUsers",{n:mutes.length})}</GHead>
          <GCard>
            {mutes.map((m,i)=>{const p=m.profiles||{};return <GRow key={m.muted_id}
              last={i===mutes.length-1}
              icon={<Av u={{name:p.name||`User ${m.muted_id}`,av:p.avatar_url,col:'#888'}} sz={24}/>}
              label={p.name||`User ${m.muted_id}`}
              sub={t("profile.muted")}
              onClick={()=>{
                if(confirm(t("profile.confirmUnmute",{name:p.name||t("profile.thisUser")}))){
                  unmuteUser&&unmuteUser(m.muted_id);
                }
              }}
              right={<span style={{fontSize:11,fontWeight:500,color:T.txD,padding:"4px 10px",borderRadius:6,border:`1px solid ${T.bd}`}}>{t("profile.unmuteBtn")}</span>}
            />;})}
          </GCard>
        </>}

        {/* ═══ その他 ═══ */}
        <GHead>{t("profile.other")}</GHead>
        <GCard>
          <GRow icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>}
            label={t("support.menuLabel")}
            sub={t("support.menuSub")}
            onClick={()=>setView?.("support")}/>
          <GRow icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>}
            label={t("profile.termsOfService")}
            sub={t("profile.termsSub")}
            onClick={()=>setShowTerms(true)}/>
          <GRow icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>}
            label={t("profile.privacyPolicy")}
            sub={t("profile.privacySub")}
            onClick={()=>setShowPrivacy(true)}/>
          {ttEx&&<>
            <GRow icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="17" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="4" x2="9" y2="21"/></svg>}
              label={t("profile.ttExCollect")}
              sub={t("profile.ttExCollectSub")}
              right={<Toggle on={!ttEx.optOut} onTog={()=>saveTtEx({optOut:!ttEx.optOut})}/>}/>
            <GRow icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>}
              label={t("profile.ttExShare")}
              sub={t("profile.ttExShareSub")}
              right={<Toggle on={!!ttEx.share} onTog={()=>saveTtEx({share:!ttEx.share})}/>}/>
            {!ttEx.optOut&&ttExHasT2&&<GRow icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/></svg>}
              label={t("profile.ttExPast")}
              sub={!credStatus?.hasPortal?t("profile.ttExPastNeedsPortal"):ttExPast==="loading"?t("profile.ttExPastLoading"):ttExPast?ttExPast.msg:t("profile.ttExPastSub")}
              onClick={credStatus?.hasPortal?collectPastTt:undefined}
              right={ttExPast&&ttExPast!=="loading"&&<span style={{color:ttExPast.ok?T.green:T.red,display:"flex"}}>{ttExPast.ok?I.chk:"!"}</span>}/>}
          </>}
          {isAcct&&<GRow
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>}
            label={t("profile.logout")} last danger
            onClick={()=>{if(confirm(t("profile.confirmLogout"))){onLogout({wipeDevice:confirm(t("profile.logoutWipeConfirm"))});}}}/>}
        </GCard>

        {/* フッター */}
        <div style={{textAlign:"center",padding:"24px 0 36px",color:T.txD,fontSize:11}}>
          <div style={{fontWeight:500}}>ScienceTokyo App v1.0.0</div>
          <div style={{marginTop:2}}>© 2026 Institute of Science Tokyo</div>
        </div>

        {/* ═══ 利用規約 モーダル ═══ */}
        {showTerms&&<div style={{position:"fixed",inset:0,zIndex:10001,background:T.bg,display:"flex",flexDirection:"column"}}>
          <div style={{paddingTop:"env(safe-area-inset-top)",borderBottom:`1px solid ${T.bd}`,background:T.bg2,flexShrink:0}}>
            <div style={{height:46,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 12px"}}>
              <button onClick={()=>setShowTerms(false)} style={{background:"none",border:"none",color:T.txD,cursor:"pointer",display:"flex",padding:4}}>{I.back}</button>
              <span style={{fontSize:16,fontWeight:700,color:T.txH}}>{t("profile.termsOfService")}</span>
              <div style={{width:28}}/>
            </div>
          </div>
          <TermsOfServiceView mob={mob} embedded={false}/>
        </div>}
        {/* ═══ プライバシーポリシー モーダル ═══ */}
        {showPrivacy&&<div style={{position:"fixed",inset:0,zIndex:10001,background:T.bg,display:"flex",flexDirection:"column"}}>
          <div style={{paddingTop:"env(safe-area-inset-top)",borderBottom:`1px solid ${T.bd}`,background:T.bg2,flexShrink:0}}>
            <div style={{height:46,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 12px"}}>
              <button onClick={()=>setShowPrivacy(false)} style={{background:"none",border:"none",color:T.txD,cursor:"pointer",display:"flex",padding:4}}>{I.back}</button>
              <span style={{fontSize:16,fontWeight:700,color:T.txH}}>{t("profile.privacyPolicy")}</span>
              <div style={{width:28}}/>
            </div>
          </div>
          <PrivacyPolicyView mob={mob} embedded={false}/>
        </div>}
        {/* ═══ 言語 モーダル ═══ */}
        {showLangPage&&<div onClick={()=>setShowLangPage(false)} style={{position:"fixed",inset:0,zIndex:10001,background:"rgba(0,0,0,0.5)",display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
          <div onClick={e=>e.stopPropagation()} style={{width:"100%",maxWidth:400,maxHeight:"82vh",overflowY:"auto",borderRadius:16,background:T.bg2,border:`1px solid ${T.bd}`,padding:24,boxShadow:"0 8px 32px rgba(0,0,0,0.3)"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
              <span style={{color:T.accent,display:"flex"}}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg></span>
              <span style={{fontSize:15,fontWeight:700,color:T.txH}}>{t("settings.language")}</span>
              <div style={{flex:1}}/>
              <button onClick={()=>setShowLangPage(false)} style={{background:"none",border:"none",color:T.txD,cursor:"pointer",display:"flex"}}>{I.x}</button>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {LANGUAGES.map(l=>{
                const sel=langPref===l.id;
                return <button key={l.id} onClick={()=>setLangPref?.(l.id)}
                  style={{display:"flex",alignItems:"center",gap:10,width:"100%",padding:"13px 16px",borderRadius:12,border:`1.5px solid ${sel?T.accent:T.bd}`,background:sel?`${T.accent}14`:T.bg3,color:sel?T.accent:T.txH,fontSize:15,fontWeight:sel?700:500,cursor:"pointer",transition:"all .12s",textAlign:"left"}}>
                  <span>{l.flag}</span><span style={{flex:1}}>{l.name}</span>
                  {sel&&<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                </button>;
              })}
            </div>
            {/* toki pona のとき: sitelen pona(表語文字)表示トグル */}
            {langPref==="tp"&&(
              <div onClick={()=>setSitelenPref?.(!sitelenPref)}
                style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:16,padding:"13px 16px",borderRadius:12,border:`1px solid ${T.bd}`,background:T.bg3,cursor:"pointer"}}>
                <span style={{fontSize:15,color:T.txH}}>{t("settings.sitelenPona")}</span>
                <span style={{width:42,height:24,borderRadius:12,background:sitelenPref?T.accent:T.bd,position:"relative",transition:"background .15s",flexShrink:0}}>
                  <span style={{position:"absolute",top:2,left:sitelenPref?20:2,width:20,height:20,borderRadius:"50%",background:"#fff",transition:"left .15s"}}/>
                </span>
              </div>
            )}
          </div>
        </div>}
        {/* ═══ テーマ モーダル ═══ */}
        {showThemePage&&<div onClick={()=>setShowThemePage(false)} style={{position:"fixed",inset:0,zIndex:10001,background:"rgba(0,0,0,0.5)",display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
          <div onClick={e=>e.stopPropagation()} style={{width:"100%",maxWidth:440,maxHeight:"82vh",overflowY:"auto",borderRadius:16,background:T.bg2,border:`1px solid ${T.bd}`,padding:24,boxShadow:"0 8px 32px rgba(0,0,0,0.3)"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
              <span style={{color:T.accent,display:"flex"}}>{dark?I.moon:I.sun}</span>
              <span style={{fontSize:15,fontWeight:700,color:T.txH}}>{t("profile.theme")}</span>
              <div style={{flex:1}}/>
              <button onClick={()=>setShowThemePage(false)} style={{background:"none",border:"none",color:T.txD,cursor:"pointer",display:"flex"}}>{I.x}</button>
            </div>
            {/* ベーステーマ */}
            <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
              {THEME_MODES.base.map(m=>{
                const sel=themePref===m.id;
                return <button key={m.id} onClick={()=>setThemePref?.(m.id)}
                  style={{padding:"9px 18px",borderRadius:10,border:`1.5px solid ${sel?T.accent:T.bd}`,background:sel?`${T.accent}14`:T.bg3,color:sel?T.accent:T.txD,fontSize:13,fontWeight:sel?700:500,cursor:"pointer",transition:"all .12s"}}>
                  {t(m.nameKey)}
                </button>;
              })}
            </div>
            {/* Science Tokyo ブランド */}
            <div style={{marginTop:18,marginBottom:6}}>
              <span style={{fontSize:11,fontWeight:600,color:T.txD,letterSpacing:"0.03em"}}>Science Tokyo</span>
            </div>
            <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
              {THEME_MODES.brand.map(m=>{
                const sel=themePref===m.id;
                return <button key={m.id} onClick={()=>setThemePref?.(m.id)}
                  style={{padding:"9px 18px",borderRadius:10,border:`1.5px solid ${sel?m.col:T.bd}`,background:sel?`${m.col}18`:T.bg3,color:sel?m.col:T.txD,fontSize:13,fontWeight:sel?700:500,cursor:"pointer",transition:"all .12s"}}>
                  {t(m.nameKey)}
                </button>;
              })}
            </div>
            {/* ソフトテーマ */}
            <div style={{marginTop:18,marginBottom:6}}>
              <span style={{fontSize:11,fontWeight:600,color:T.txD,letterSpacing:"0.03em"}}>{t("profile.themeSoft")}</span>
            </div>
            <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
              {THEME_MODES.soft.map(m=>{
                const sel=themePref===m.id;
                return <button key={m.id} onClick={()=>setThemePref?.(m.id)}
                  style={{padding:"9px 18px",borderRadius:10,border:`1.5px solid ${sel?m.col:T.bd}`,background:sel?`${m.col}18`:T.bg3,color:sel?m.col:T.txD,fontSize:13,fontWeight:sel?700:500,cursor:"pointer",transition:"all .12s"}}>
                  <span style={{display:"inline-block",width:8,height:8,borderRadius:"50%",background:m.col,marginRight:6,verticalAlign:"middle"}}/>{t(m.nameKey)}
                </button>;
              })}
            </div>
            {/* 季節テーマ */}
            <div style={{marginTop:18,marginBottom:6}}>
              <span style={{fontSize:11,fontWeight:600,color:T.txD,letterSpacing:"0.03em"}}>{t("profile.themeSeason")}</span>
            </div>
            <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
              {THEME_MODES.season.map(m=>{
                const sel=themePref===m.id;
                return <button key={m.id} onClick={()=>setThemePref?.(m.id)}
                  style={{padding:"9px 18px",borderRadius:10,border:`1.5px solid ${sel?m.col:T.bd}`,background:sel?`${m.col}18`:T.bg3,color:sel?m.col:T.txD,fontSize:13,fontWeight:sel?700:500,cursor:"pointer",transition:"all .12s"}}>
                  <span style={{marginRight:4}}>{m.emoji}</span>{t(m.nameKey)}
                </button>;
              })}
            </div>
            {/* おふざけテーマ */}
            <div style={{marginTop:18,marginBottom:6}}>
              <span style={{fontSize:11,fontWeight:600,color:T.txD,letterSpacing:"0.03em"}}>{t("profile.themeFun")}</span>
            </div>
            <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
              {THEME_MODES.fun.map(m=>{
                const sel=themePref===m.id;
                return <button key={m.id} onClick={()=>setThemePref?.(m.id)}
                  style={{padding:"9px 18px",borderRadius:10,border:`1.5px solid ${sel?m.col:T.bd}`,background:sel?`${m.col}18`:T.bg3,color:sel?m.col:T.txD,fontSize:13,fontWeight:sel?700:500,cursor:"pointer",transition:"all .12s"}}>
                  <span style={{marginRight:4}}>{m.emoji}</span>{t(m.nameKey)}
                </button>;
              })}
            </div>
          </div>
        </div>}
      </div>
    </div>
  );
};
