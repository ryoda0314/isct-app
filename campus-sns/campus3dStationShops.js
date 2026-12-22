// 大岡山駅と正門を結ぶ歩道沿い。撮影位置と外形の測定は
// ookayama-station-front-shops / S__47587331, 332, 336, 337。
// 元の看板、寸法、建物の当たりを保ったまま庇や開口に奥行きを与える。
import {ringDirection,wallFrame,tintBy} from "./campus3dEnvelope.js";
import {toXY,toLngLat} from "./campusCoordinates.js";
import {shopStairDetail} from "./campus3dShopStair.js";
import {bankBays} from "./campus3dJunctionBank.js";
import {junctionPrint} from "./campus3dJunctionInk.js";
import {GLAZING} from "./campus3dSunMaterials.js";

const measured={
  "ok-akane":4027153130,"ok-yuri":4033969144,"ok-yuri-bay":2166691303,
  "ok-kyoritsu":3972678175,"ok-tower":3008656905,"ok-tower-s":4012648780,
  "ok-c21-beam-y":3016535437,"ok-mizuho":1198127259,"ok-mizuho-upper":3322663200,
  "mc-point-a":80946596,"mc-bay-n":339741193,"sc-shop":218568113
};
// Place the signs on the correct side from the station, not from
// inside the shop. Text on the long ground-floor fascia is already in
// reading order. Its local axis is opposite to the wall's u axis.
const plates={
  "ok-akane-square":[1130687286,1.126,.197],
  "ok-akane-hifuka":[2260057944,2.775,.206],
  "ok-akane-risu":[3573764637,3.683,.213],
  "ok-yuri-plate":[1799689953,1.13,.218],
  "ok-yuri-kayoi":[104089131,.298,.245]
};
export function shopSigns(features,key){
  const restaurant=features.find(f=>f.id==="sc-shop");
  if(restaurant && key(restaurant.coords)===measured["sc-shop"]){
    const ring=restaurant.coords.map(toXY);
    const e=wallFrame(null,ring[3],ring[0],ringDirection(ring),0);
    // The same two sides in profile (S__47104035) and broadside
    // (S__47104028/32). The small line above the name is unreadable.
    const blades=features.filter(f=>f.id==="sc-sign-blade-n" || f.id==="sc-sign-blade-s");
    if(blades.length===2 && blades.every(f=>f.type==="sign" && f.z===2.72 && f.width===.62 &&
        f.height===1.25 && f.thickness===.06 && f.style==="red" && !f.texts && !f.face &&
        f.lines?.map(l=>l.text).join("")==="四川屋台" &&
        key(f.coords)===(f.bearing===4.2?529838086:f.bearing===184.2?4136455120:0))){
      const panels=[];
      for(let i=0;i<15;i++){
        const pad=Math.max(0,Math.abs(i-7)-3)*.042;
        panels.push([.089+pad,.194+i*.044,.652-2*pad,.044,"#f4f0dc"]);
      }
      features=features.map(f=>f===restaurant?{...f,shopBlade:true}:blades.includes(f)?{...f,coords:[toLngLat(e.at(4.198+(f.bearing===4.2?.074:-.074),1.068))],
        width:.83,height:1.027,thickness:.074,z:2.648,assemblyRef:restaurant.groundRef,face:"#ad2422",
        lines:[],panels,texts:[{t:"四川屋台",x:.415,y:.46,h:.121,b:750,a:"c",c:"#9c2324"}]}:f);
    }
  }
  const signs=features.filter(f=>f.type==="sign"&&plates[f.id]);
  if(!signs.length)return features;
  const hosts=new Map(features.filter(f=>f.id==="ok-akane"||f.id==="ok-yuri-bay").map(f=>[f.id,f]));
  return features.map(f=>{
    const p=plates[f.id];
    if(!p||key(f.coords)!==p[0])return f;
    const host=hosts.get(f.id.startsWith("ok-akane")?"ok-akane":"ok-yuri-bay");
    if(!host||key(host.coords)!==measured[host.id])return f;
    const ring=host.coords.map(toXY);
    const e=wallFrame(null,ring[0],ring[1],ringDirection(ring),0);
    return {...f,coords:[toLngLat(e.at(p[1],p[2]))]};
  });
}

export function streetFront(f,key){
  if(f.stationShop || !measured[f.id] || key(f.coords)!==measured[f.id])return f;
  if(f.id==="sc-shop" && f.height===9.85 && f.material==="stone" &&
      f.carves?.length===2 && key(f.carves.flatMap(c=>[...c.coords,[c.top,c.bottom]]))===1712742091 &&
      f.windows?.length===5 && key(f.windows.flatMap(w=>[...w.coords,[w.top,w.bottom,w.panes??1]]))===2642003930 &&
      f.panels?.length===1 && key([...f.panels[0].coords,f.panels[0].zs])===3933898010){
    return {...f,stationShop:f.id,shopEntry:true};
  }
  // The high pair was a placeholder. The three individually framed
  // lights in slate() follow the diagonal visible in S__47587331.
  // Keep any edited windows and never modify the saved source array.
  if(f.id==="ok-yuri" && f.windows){
    const old=f.windows.filter(w=>w.kind==="dark" && (w.panes??1)===1 && !w.recess && !w.rows &&
      ((w.bottom===12 && w.top===12.9 && key(w.coords)===773729261) ||
       (w.bottom===10.2 && w.top===11 && key(w.coords)===857755236)));
    if(old.length===2)return {...f,stationShop:f.id,windows:f.windows.filter(w=>!old.includes(w))};
    return {...f,stationShop:f.id,editedUpper:true};
  }
  return {...f,stationShop:f.id};
}

const black=[.129,.127,.131,1],rail=[.214,.228,.23,.625],seal=[.248,.274,.296,1],
  steel=[.528,.554,.561,.625],al=[.699,.72,.733,.625],chalk=[.824,.826,.806,1],
  cream=[.862,.837,.776,1],concrete=[.617,.598,.566,1],paint=[.915,.9,.851,1];
const blue=[.097,.146,.331,1],red=[.626,.166,.163,1],lit=[1,.945,.799,.5];
const scl=(e,d)=>tintBy(e,d);
const led=(night)=>[.884+night*.081,.844+night*.045,.767-night*.099,.5];

// Local y runs along a frontage, d projects out towards the pavement.
function sash(e,a,b,lo,hi,d,n,metal=steel){
  const {band}=e;
  band(a-.024,b+.024,hi-.066,hi+.024,d-.02,d+.056,metal);
  band(a-.039,b+.039,lo,lo+.065,d-.02,d+.096,metal);
  for(let i=0;i<=n;i++){
    const t=a+i*(b-a)/n;
    band(t-.022,t+.022,lo,hi,d-.016,d+.046,metal);
  }
}
function panel(e,a,b,lo,hi,d,k,night,litRoom=false){
  const tone=litRoom && night>.11?[.548,.456,.294,1]:[.227,.293,.335,1];
  e.face(a,b,lo,hi,d,tone,litRoom && night>.11?[.91,.792,.561,1]:[.439,.516,.538,1]);
  sash(e,a,b,lo,hi,d+.018,k,seal);
}
function officeMullions(e,n,night){
  // Horizontal transoms and short blinds break up the joints of the
  // white tiles. This does not open the upper balcony into the street.
  const {band,face,length:L}=e;
  for(let i=0;i<n;i++){
    const x=(i+.5)*L/n;
    face(x-.345,x+.345,1.61,2.202,.052,scl(steel,.84+.05*(i%3)));
    for(let j=0;j<4;j++)face(x-.34,x+.34,1.681+.119*j,1.707+.119*j,.059,al);
    band(x-.39,x+.39,1.59,1.619,.022,.169,al);
    if(night>.35 && i===n-1)band(x-.27,x+.27,.61,.657,.054,.071,lit);
  }
}

function apartments(frame,isSide,night,glass){
  // On the tower the outer screens and the wall of sliding doors sit
  // about a metre apart. On the street return the balconies step back.
  const count=isSide?10:13,h=isSide?34.4:44.4,base=isSide?3.814:4.5,rise=(h-base-.4)/count;
  function stack(side,l,r,bays,recess,wrap=false){
    const e=frame(side),L=e.length,a=L*l,b=L*r,pitch=(b-a)/bays;
    const {face,band,pt,n}=e;
    // The glass pass supplies transparency. The fourth vertex component
    // selects a finish: .53 would pack to 135 (southern court brick).
    const gl=[.642,.723,.745,1];
    for(let i=0;i<count;i++){
      const z=base+rise*i,H=z+rise;
      const tint=i%5===0?[.333,.393,.394,1]:[.23,.274,.29,1];
      band(a,b,z-.202,z+.039,-.039,recess,cream);
      band(a,b,H-.292,H-.203,.014,recess-.019,concrete);
      band(a,b,z-.21,z-.171,recess-.026,recess+.027,paint);
      for(let j=0;j<bays;j++){
        const u=a+j*pitch+.129,v=a+(j+1)*pitch-.129,width=v-u;
        if(i===0||wrap)band(u-.145,u+.019,z,H,-.012,recess-.091,cream);
        const on=((i*7+j*3+side*2)%11<3) && night>.253;
        face(u,v,z+.028,H-.24,.071,tint,on?[.856,.734,.539,1]:scl(tint,1.247));
        for(let k=1;k<=3;k++){
          const x=u+k*.25*width;
          band(x-.025,x+.025,z+.057,H-.202,.083,.137,seal,false);
        }
        if((i+j*3)%4===0)face(u+.061,u+width*.483,z+.191,H-.267,.123,scl(steel,.7),al);
        if(j===1&&!wrap){
          // The central shadowed bay has an opaque tenant balustrade.
          band(u,v,z+.03,z+1.092,recess-.128,recess-.015,cream);
        }else{
          const t=recess-.075;
          for(let k=0;k<3;k++){
            const x=u+k*width/3,y=x+width/3;
            const q=[pt(x,t,z+.092),pt(y,t,z+.092),pt(y,t,z+1.126),pt(x,t,z+1.126)];
            glass.quad(q,n,gl);
            band(x-.019,x+.019,z+.053,z+1.192,t-.027,t+.028,al);
          }
        }
        band(u-.023,v+.024,z+1.091,z+1.154,recess-.131,recess-.013,al);
      }
    }
    for(let i=0;i<=bays;i++){
      const x=a+i*pitch;
      if(!wrap||i===0)band(x-.151,x+.151,base-.23,h-.311,-.026,recess+.017,cream);
      else band(x-.081,x+.081,base+.13,h-.34,-.022,.21,chalk);
    }
    band(a-.216,b+.211,h-.435,h-.136,-.07,recess+.208,chalk);
    band(a-.21,b+.21,h-.13,h-.027,-.017,recess+.188,cream);
  }
  if(!isSide){
    stack(2,.025,.975,3,1.188);
    stack(0,.021,.535,2,1.406,true);
    stack(3,.052,.906,3,.86,true);
    const corner=frame(1);
    for(let i=0;i<count;i++){
      const z=base+rise*i;
      sash(corner,1.274,3.023,z+.921,z+2.253,.024,2,al);
      corner.band(0,corner.length,z-.051,z+.008,-.02,.057,scl(chalk,.9));
    }
    const e=frame(2);
    e.band(.02,e.length-.1,3.512,3.825,-.014,1.263,concrete);
    for(const i of [1,2,3]){
      const x=i*e.length/4;
      e.band(x-.31,x+.31,.021,3.55,-.028,.884,scl(steel,.87));
      panel(e,x-3.373,x-.37,.247,3.29,.071,3,night);
    }
  }else{
    stack(0,.072,.873,2,1.099,true);
    const e=frame(5);
    for(let i=0;i<count;i++){
      const z=base+rise*i;
      panel(e,1.091,2.715,z+.756,z+2.357,.019,2,night,i%4===0);
      panel(e,3.516,5.461,z+.756,z+2.357,.019,2,night,i%6===0);
    }
  }
}

function pharmacy(e,night,tube){
  const {band,face}=e;
  const cedar=[.39,.277,.218,1],oak=[.514,.361,.261,1];
  face(.016,4.483,3.358,9.891,.027,scl(cedar,.59));
  // Three separately framed banks. Windows are visible through
  // the slat gaps rather than painted onto a brown surface.
  for(const x of [0,1.495,2.99]){
    face(x+.178,x+1.33,5.601,8.613,.051,[.18,.177,.17,1],night>.39?[.65,.45,.273,1]:[.307,.242,.212,1]);
    for(let i=0;i<68;i++){
      const y=3.384+.0946*i;
      band(x+.062,x+1.456,y,y+.045,.065,.103,scl(cedar,.961+.079*(i%4)),false);
    }
    band(x+.006,x+.067,3.36,9.854,.013,.138,oak);
    band(x+.063,x+1.444,5.535,5.582,.064,.119,cedar);
  }
  band(4.423,4.485,3.36,9.854,.013,.138,oak);
  band(-.012,4.523,3.281,3.387,.04,.228,seal);
  band(.007,4.498,2.486,2.562,.04,.246,al);
  for(const x of [.068,1.278,2.205,4.383])band(x-.048,x+.048,.052,2.523,.056,.144,paint);
  // Entry and pharmacy display behind the lit fascia.
  panel(e,1.343,2.141,.019,2.439,.086,1,night,true);
  for(let i=0;i<10;i++)band(2.21+i*.054,2.238+i*.054,.12,2.486,.068,.101,al);
  for(let i=0;i<4;i++){
    const z=.636+i*.36;
    face(.287,1.212,z,z+.039,.099,cream);
    for(let j=0;j<4;j++)face(.324+j*.217,.491+j*.217,z+.045,z+.251,.097,[steel,cream,scl(red,.89),chalk][(i+j)%4]);
  }
  face(3.422,4.243,.04,1.543,.141,TILE);
  band(3.411,4.255,1.536,1.596,.089,.187,al);
  band(1.869,1.897,.822,1.265,.106,.173,steel);
  for(const [x,h,r] of [[4.215,5.345,.075],[2.648,5.942,.183],[3.27,5.765,.143],[2.528,4.067,.111]]){
    tube(e.pt(x,.122,h),e.pt(x,.236,h+.029),r,al,9);
    tube(e.pt(x,.235,h+.029),e.pt(x,.252,h+.032),r*.941,cream,9);
  }
}
const TILE=[.831,.843,.835,1];

function slate(e,front,night,editedUpper){
  const {face,band,length:L}=e;
  const cut=front?[0,.3,.45,.65,.87,.95]:[0,.185,.386,.584,.787,.991];
  const height=x=>front?9.4-4.8*Math.max(0,(x-1.2)/2.5):15.5-4.2*Math.max(0,(x-2.4)/2.3);
  // Dark stone has a fine grid that continues on the triangular reveal.
  for(const t of cut){
    const x=t*L,z=height(x);
    if(z>3.2)face(x,x+.017,3.22,z-.054,.022,[.177,.171,.166,1]);
  }
  if(front){
    const blackStone=[.195,.184,.18,1],granite=[.23,.226,.219,1];
    band(.048,3.627,2.625,2.759,.019,.237,blackStone);
    face(.097,3.648,.088,2.572,.022,black);
    panel(e,.292,1.534,.074,2.344,.051,2,night);
    panel(e,1.638,2.849,.071,2.337,.05,2,night,true);
    for(const x of [0,1.545,2.965,3.566])band(x,x+.081,0,2.653,.063,.208,blackStone);
    for(let i=0;i<3;i++){
      const x=.876+i*.405;
      band(x,x+.329,2.067,2.396,.086,.138,[cream,al,paint][i]);
    }
    // The aperture beneath the rising edge has an arched head and a
    // projecting stone sill. Its profile follows the measured cut.
    const C=[2.053,3.568];
    for(let i=0;i<16;i++){
      const a=Math.PI*i/16,b=Math.PI*(i+1)/16;
      const p=t=>[C[0]+.901*Math.cos(t),C[1]+.892*Math.sin(t)];
      const u=p(a),v=p(b);
      if(u[1]<height(u[0])-.15 && v[1]<height(v[0])-.15)
        e.brace(...u,...v,.123,.147,.154,granite);
    }
    band(1.169,2.967,3.209,3.342,.016,.258,granite);
    band(.057,.202,2.74,8.419,.011,.154,blackStone);
  }else{
    if(!editedUpper)for(let i=0;i<3;i++){
      const x=1.069+i*.78,z=12.08-i*.867;
      panel(e,x,x+.688,z,z+.879,.046,1,night,i===1);
      band(x,x+.705,z-.04,z+.012,.066,.214,rail);
    }
    for(let i=0;i<4;i++)band(.14,.826,4.03+i*1.778,4.13+i*1.778,.047,.154,seal);
  }
}

function credit(e,night,tube){
  const {length:L,band,face,pt}=e;
  const lip=[.49,.508,.479,.625],green=[.237,.462,.231,1];
  // Long narrow lites and structural returns to the smooth projecting box.
  for(const x of [.02,1.088,L-1.107,L-.119]){
    const top=x<.1||x>L-.25?10.703:9.374;
    band(x,x+.102,2.715,top,-.014,.248,chalk);
    band(x+.025,x+.075,2.771,top-.04,.236,.27,al);
  }
  for(const z of [2.935,4.298,5.552,6.806,8.06,9.331,10.661]){
    band(.016,L-.019,z-.045,z+.025,.003,.226,al);
    band(.109,L-.09,z-.086,z-.048,.051,.184,steel);
  }
  for(let i=0;i<5;i++){
    const h=3.842+i*1.251;
    for(const k of [1.51,3.072,4.633,6.183])face(k-.377,k+.394,h,h+.041,.074,night>.16?led(night):TILE);
    face(1.313,L-1.263,h-.512,h-.472,.067,lip);
  }
  band(.037,L-.038,2.872,2.959,.023,.527,steel);
  band(.07,L-.087,2.842,2.873,.445,.515,seal);
  for(const x of [.465,L-.517])tube(pt(x,.183,.012),pt(x,.183,2.68),.157,chalk,12);
  panel(e,2.417,4.566,.015,2.291,.078,2,night,true);
  for(let i=0;i<3;i++){
    const x=2.671+.632*i;
    face(x,x+.339,.815,.951,.131,green);
  }
  band(1.627,1.738,.051,2.541,.001,.13,lip);
  band(1.752,2.255,.471,1.615,.024,.137,al);
  face(1.793,2.207,.903,1.341,.148,seal);
  band(4.991,7.514,.024,.201,.061,.173,concrete);
}

function surveyedBank(frame,roof,night,tube,m,finishes){
  const e=frame(0),side=frame(3);
  const {length:L,band,face,pt}=e;
  if(roof){
    // The two bare poles stand in front of the raised white storey.
    for(const x of [6.17,8.524]){
      tube(pt(x,.128,10.55),pt(x,.128,14.719),.042,steel,8);
      tube(pt(x,.128,14.707),pt(x,.128,14.814),.081,steel,8);
      band(x-.068,x+.068,11.161,11.234,.027,.152,seal);
    }
    for(const x of [9.92,11.12,12.446]){
      band(x-.193,x+.193,10.304,10.67,.034,.24,concrete);
      face(x-.143,x+.142,10.333,10.494,.246,seal);
    }
    band(-.057,L+.058,12.126,12.231,-.048,.112,al);
    return;
  }
  // Smooth white panels with only two visible horizontal joints in 37.
  for(const z of [4.046,6.882]){
    face(.09,L-.093,z-.008,z+.008,.011,al);
    side.face(.06,side.length-.01,z-.008,z+.008,.012,concrete);
  }
  band(-.034,L+.043,8.53,8.62,-.17,.127,al);
  for(let i=0;i<=94;i++){
    const x=.682+i*(L-1.41)/94;
    band(x-.014,x+.014,8.59,9.048,-.31,-.28,steel,false);
  }
  band(.64,L-.684,9.013,9.064,-.328,-.265,steel);
  // Nine intervals, including the partly hidden last pane. The widths
  // of the three larger panes remain independent from those of the six
  // narrower ones. The sills and divider fins cast their own shadows.
  band(9.308,22.67,4.997,5.065,.005,.108,al);
  band(9.313,22.674,6.789,6.893,.016,.174,seal);
  for(const [i,x] of bankBays.entries()){
    band(x-.029,x+.029,5.044,6.797,.008,.117,i%3?steel:seal);
    if(!i)continue;
    const a=bankBays[i-1]+.025,b=x-.024;
    face(a,b,5.061,6.789,.069,scl([.703,.806,.843,GLAZING],.94+(i%4)*.019),[.887,.932,.976,GLAZING]);
    const k=Math.round((b-a)/.083);
    for(let j=0;j<k;j++)face(a+j*(b-a)/k,a+j*(b-a)/k+.011,5.066,6.767,.073,steel);
  }
  for(const x of [12.89,22.253])band(x-.115,x+.115,7.19,7.528,.022,.212,steel);
  for(const z of [4.81,7.943])band(22.168,22.283,z,z+.154,.006,.461,steel);
  for(const [a,b,n] of [[.297,2.665,2],[2.665,6.253,3],[12.87,18.26,3]]){
    sash(e,a,b,.06,2.547,.062,n,seal);
    face(a+.011,b-.014,.131,2.482,.069,[.51,.59,.556,GLAZING],[.717,.783,.733,GLAZING]);
    band(a-.061,b+.069,2.62,2.701,-.009,.199,seal);
  }
  // Clear triangle in the frosted film at the south end, S__47587337.
  m.quad([pt(14.122,.078,.145),pt(16.871,.078,.145),pt(15.593,.078,2.463),pt(15.467,.078,2.463)],
    e.n,[.256,.327,.336,1]);
  band(14.95,16.127,.512,1.483,.079,.104,blue);
  for(const z of [.762,.88,1.037,1.245])face(15.112,15.968,z,z+.029,.107,al);
  // The vestibule contains a pair of sliding leaves, a deeper central
  // joint, and a shallow projection above the blue entrance band.
  const entry=night>.62?[.421,.328,.207,GLAZING]:[.186,.236,.263,GLAZING];
  face(6.604,11.94,.031,2.458,.078,entry,scl(entry,1.934));
  sash(e,6.604,11.94,.031,2.458,.098,4,seal);
  for(const x of [6.604,9.642]){
    band(x,x+2.248,.936,1.019,.097,.146,rail);
    band(x,x+2.248,1.763,1.791,.097,.146,steel);
  }
  band(8.873,9.641,.024,2.391,.095,.151,concrete);
  band(6.381,12.238,.018,.086,.009,.282,steel);
  band(6.23,12.39,2.794,2.92,.924,.999,steel);
  band(6.438,12.253,3.234,3.324,.03,.106,steel);
  for(const x of [6.468,8.36,10.265,12.225]){
    tube(pt(x,.06,3.287),pt(x,.948,2.942),.019,steel);
    band(x+.025,x+.378,2.778,2.798,.58,.7,led(night));
  }
  for(const x of [7.145,10.655]){
    band(x-.184,x+.184,1.037,1.317,.134,.166,blue);
    face(x-.13,x+.128,1.199,1.235,.168,chalk);
  }
  for(const x of [3.132,5.474]){
    band(x-.622,x+.619,.73,1.714,.086,.133,steel);
    face(x-.57,x+.569,.791,1.652,.135,[.051,.221,.365,1],[.286,.518,.686,1]);
    for(const z of [1.41,1.49])face(x-.006,x+.484,z,z+.034,.137,chalk);
    band(x-.021,x+.02,.07,.763,.106,.139,steel);
  }
  // Two shuttered service windows beneath a common canopy. In the
  // photograph one is deeper and the sill on its right projects farther.
  for(const [a,b,lo] of [[19.26,20.22,.72],[20.79,21.84,.62]]){
    face(a,b,lo,1.838,.059,seal,[.142,.198,.218,1]);
    sash(e,a,b,lo,1.84,.066,1,steel);
    band(a-.051,b+.06,lo-.045,lo+.032,.054,.236,al);
    for(let i=0;i<6;i++)face(a+.08,b-.083,1.51+i*.042,1.524+i*.042,.069,steel);
  }
  band(18.974,22.19,2.303,2.774,.021,.106,chalk);
  band(19.067,22.361,2.035,2.161,.023,.741,al);
  const label={pt:([x,y,z])=>pt(x,-y,z),world:()=>e.n};
  if(finishes)for(const [x,key] of [[19.87,"numbers"],[21.28,"lotto"]])
    junctionPrint(finishes,label,key,x,-.109,2.528,.957,.28,night);
  // Three long external pipes behind the service fence with two return
  // elbows above the lower parapet. The cable loop hangs under the box.
  const S=side.length;
  for(const [d,h] of [[1.23,2.804],[2.9,2.877],[3.147,2.83]]){
    const x=S-d;
    tube(side.pt(x,.156,h),side.pt(x,.156,8.812),.058,steel,8);
    tube(side.pt(x,.156,8.812),side.pt(x,-.298,8.812),.055,steel,8);
    for(const z of [2.928,5.019,7.936])side.band(x-.095,x+.089,z,z+.051,.015,.218,steel);
  }
  side.band(S-5.808,S-.13,4.796,4.894,.035,.142,concrete);
  side.band(S-.471,S-.198,4.517,4.82,.043,.293,seal);
  const loop=[[.292,4.58],[.14,4.38],[.21,4.216],[.41,4.196],[.632,4.561],[1.048,4.772]];
  for(let i=1;i<loop.length;i++){
    const point=([x,z])=>side.pt(S-x,.138,z);
    tube(point(loop[i-1]),point(loop[i]),.022,black);
  }
  for(let i=0;i<5;i++){
    const x=S-4.051-i*3.737;
    side.band(x-.135,x+.135,.143,8.57,.028,.274,concrete);
    if(i>0)panel(side,x-.905,x-.282,5.029,6.803,.024,1,night);
  }
  side.band(.01,S,8.53,8.631,-.072,.147,al);
}

function bank(frame,roof,night,tube){
  const e=frame(0),side=frame(3);
  const {length:L,band,face,pt}=e;
  if(roof){
    // Flag masts and the low rail are visible against the sky in 337.
    for(const x of [4.139,6.11,8.107]){
      tube(pt(x,.046,12.375),pt(x,.046,14.883),.033,steel,7);
      band(x-.066,x+.066,11.691,12.758,.061,.127,steel);
    }
    for(let i=0;i<3;i++){
      const x=10.268+i*1.012;
      band(x-.226,x+.226,11.029,11.454,.026,.247,concrete);
      band(x-.139,x+.139,11.076,11.327,.251,.258,seal);
    }
    return;
  }
  band(.103,L-.094,.036,.162,.011,.186,steel);
  band(-.043,L+.034,9.546,9.669,-.127,.142,al);
  for(let j=0;j<=15;j++){
    const x=.352+j*(L-.716)/15;
    band(x-.027,x+.027,9.6,10.342,-.33,-.284,steel);
  }
  for(const z of [9.951,10.31])band(.356,L-.356,z,z+.032,-.35,-.274,steel);
  for(const [a,b] of [[.91,4.294],[4.609,8.007],[14.201,18.473]]){
    sash(e,a,b,.412,3.297,.046,2,steel);
    face(a+.037,b-.034,.534,3.218,.073,[.429,.505,.486,1],[.537,.605,.586,1]);
    band(a-.048,b+.047,3.285,3.349,-.01,.236,seal);
  }
  // Vestibule with two lines of aluminium, a newspaper rail and a shallow hood.
  panel(e,8.677,13.611,.087,3.078,.062,4,night,true);
  band(8.352,13.991,.041,.103,.048,.274,concrete);
  band(8.381,13.971,2.543,2.715,.054,.226,rail);
  for(const x of [10.09,12.291]){
    band(x-.173,x+.173,1.267,1.548,.161,.203,blue);
    band(x-.15,x+.15,1.413,1.495,.201,.211,TILE);
  }
  for(let i=0;i<2;i++){
    const a=4.989+1.464*i;
    band(a-.023,a+1.095,1.108,2.41,.076,.137,al);
    face(a+.024,a+1.058,1.168,2.331,.14,i?blue:chalk);
    face(a+.103,a+.953,1.993,2.072,.151,i?chalk:blue);
    for(let j=0;j<3;j++)face(a+.108,a+.751,1.469+j*.104,1.507+j*.104,.151,steel);
  }
  band(8.277,13.996,3.535,3.84,1.485,1.555,steel);
  for(const x of [8.731,13.453]){
    tube(pt(x,.028,4.492),pt(x,1.408,3.829),.019,steel);
  }
  for(let j=0;j<4;j++)band(8.873+j*1.348,9.423+j*1.348,3.551,3.58,.685,.822,led(night));
  // After-hours service recess with two separate inset monitors.
  for(const x of [19.783,20.938]){
    band(x-.548,x+.548,.078,2.576,.019,.216,chalk);
    band(x-.49,x+.49,2.099,2.287,.219,.24,blue);
    band(x-.35,x+.37,1.137,1.69,.222,.236,seal);
    band(x-.348,x+.364,1.055,1.139,.203,.295,steel);
    band(x-.104,x+.115,.885,.932,.211,.246,seal);
  }
  band(19.106,21.713,2.558,2.732,.064,.684,chalk);
  band(19.167,21.636,2.551,2.634,.661,.71,al);
  // Upper storey screens are separated by deeper mullions.
  sash(e,12.49,21.91,5.221,6.998,.033,8,steel);
  for(let i=0;i<8;i++){
    const x=12.56+i*1.171;
    face(x,x+1.042,5.335,6.857,.064,[.513,.621,.63,1],scl([.692,.734,.752,1],.927+i%3*.029));
    for(let j=0;j<6;j++)face(x,x+1.045,6.69-j*.056,6.702-j*.056,.071,scl(al,.87));
  }
  // Rainwater pipes around the north service bay (not a public entrance).
  for(const x of [side.length-1.32,side.length-1.83,side.length-6.18]){
    const h=7.94+(x%1);
    tube(side.pt(x,.198,.073),side.pt(x,.198,h),.064,steel);
    tube(side.pt(x,.198,h),side.pt(x-.519,.197,h+.543),.063,steel);
    tube(side.pt(x-.519,.197,h+.543),side.pt(x-.519,.197,9.671),.063,steel);
    for(let j=0;j<4;j++)side.band(x-.104,x+.106,j*2+.615,j*2+.679,.022,.252,al);
  }
  for(let j=0;j<5;j++){
    const x=side.length-4.051-j*3.737;
    side.band(x-.135,x+.135,.143,9.637,.028,.274,concrete);
    if(j>0)panel(side,x-.905,x-.282,5.33,6.996,.022,1,night);
  }
  side.band(.01,side.length,9.537,9.63,-.052,.167,al);
  band(11.526,11.771,6.164,6.397,.032,.188,steel);
}

function narrowStair(e,tube){
  const {band,pt,brace}=e;
  const yellow=[.867,.575,.057,1];
  for(let k=0;k<8;k++){
    const d=-.35-k*.46,z=.36*(k+1);
    band(.255,1.743,z-.033,z+.012,d-.047,d+.026,k%2?scl(yellow,.92):yellow);
    band(.26,1.747,z-.08,z-.053,d,d+.012,seal);
    if(k%2===0)tube(pt(1.783,d,z-.318),pt(1.783,d,z+.823),.027,yellow,6);
  }
  for(const x of [.239,1.807]){
    tube(pt(x,-.343,1.116),pt(x,-3.572,3.621),.042,yellow,8);
    tube(pt(x,-.346,.062),pt(x,-3.576,2.539),.063,rail,8);
  }
  for(const x of [1.873,3.881]){
    band(x-.089,x+.089,.037,2.864,-.713,-.573,yellow);
    band(x-.11,x+.11,.026,.192,-.756,-.502,rail);
  }
  panel(e,2.117,4.08,.056,2.521,-.978,3,0);
  for(let j=0;j<4;j++)band(.483+1.145*j,.836+1.145*j,2.485,2.578,-.231,-.137,lit);
  for(const d of [-.033,-3.961]){
    brace(.092,5.686,4.37,6.992,d,.054,.066,steel);
    brace(4.401,5.697,.163,6.992,d,.054,.066,steel);
    for(let i=0;i<2;i++){
      brace(.078+i*4.39,8.66,4.453-i*4.39,9.603,d,.036,.055,al);
    }
  }
  for(const x of [.163,4.441])tube(pt(x,-.103,8.741),pt(x,-.103,9.711),.044,rail,8);
  band(.131,4.52,6.895,7.015,-.365,.018,rail);
  band(.124,4.533,8.761,8.821,-.329,.077,black);
}

// S__47104032/34/35. The four contrasting edges at centre belong to
// the restaurant, not to the independent, paler stair on its right.
// Tread lengths and the concealed landing are estimated. Geometry
// and foot contact share the exact same upper edges and frame.
function restaurantSteps(put){
  for(const [left,right,front,pitch,rise,back,pale] of [
    [1.57,3.24,.21,.248,.152,-.983,false],
    [.14,1.244,.069,.269,.146,-1.476,true]
  ]){
    for(let i=0;i<4;i++){
      const lip=front-pitch*i;
      put(left,right,i===3?back:lip-pitch,lip,(i+1)*rise,pale);
    }
  }
}
export function restaurantContact(ring,add){
  const {at}=wallFrame(null,ring[3],ring[0],ringDirection(ring),0);
  const solid=(l,r,a,b,z,tread=false)=>add([at(l,a),at(r,a),at(r,b),at(l,b)],z,tread);
  restaurantSteps((l,r,a,b,z)=>solid(l,r,a,b,z,true));
  // A prolonged press into the angled door slides the capsule towards
  // the counter. Neither the menu case nor the low cheek is a step.
  solid(3.24,4.3,-.932,.061,1.448);
  solid(1.383,1.571,-.936,.212,.863);
  solid(1.568,4.251,-1.02,-.96,2.659);
  solid(.12,1.26,-1.553,-1.476,2.666);
}

function insetRestaurant({band,face,brace},night,blade){
  const iron=[.202,.184,.175,1],tile=[.62,.373,.30,1],plaster=[.891,.686,.576,1];
  const wall=[.427,.317,.254,1],trim=[.32,.219,.199,1];
  const glass=[.256,.274,.287,.5],blind=[.677,.672,.611,.5];
  restaurantSteps((l,r,a,b,h,pale)=>{
    band(l,r,-.084,h,a,b,pale?chalk:iron);
    band(l,r,h-.035,h+.004,b-.036,b+.014,pale?steel:al);
    const width=(r-l)/(pale?5:7);
    for(let i=1;i*width<r-l-.001;i++)
      face(l+i*width-.003,l+i*width+.003,h-.146,h-.037,b+.003,pale?steel:black);
  });
  // Dark glazed sliding doors above a tiled cheek wall and a separate
  // freestanding menu case. The top of the counter clears the steps.
  band(1.384,1.571,-.135,.855,-.943,.212,tile);
  band(1.37,1.584,.846,.867,-.95,.223,trim);
  band(3.24,4.30,-.092,.994,-.932,.061,wall);
  band(3.21,4.324,.968,1.011,-.939,.085,trim);
  band(3.288,4.265,1.012,1.448,-.264,-.096,iron);
  face(3.341,4.203,1.067,1.385,-.089,[.81,.709,.537,.5]);
  face(3.364,4.184,1.256,1.299,-.085,red);
  for(let i=0;i<4;i++)face(3.406+.175*i,3.508+.175*i,1.133,1.181,-.08,wall);
  for(const d of [[1.568,4.251,-.96],[.14,1.24,-1.451]]){
    const [l,r,t]=d;
    face(l,r,.584,2.659,t,[.131,.121,.112,.5],glass);
    // Reflected fascia, two-part sliding screen and kick plate.
    face(l,r,.74,1.302,t+.002,[.24,.232,.224,.5],[.113,.114,.123,.5]);
    face(l,r,1.47,2.204,t+.002,glass,[.161,.17,.174,.5]);
    band(l,r,.596,.733,t+.004,t+.021,iron);
    band(l,r,1.292,1.319,t+.006,t+.024,trim);
    for(const x of [l,(l+r)/2,r])band(x-.025,x+.025,.59,2.688,t+.005,t+.047,iron);
    band(l,r,2.263,2.337,t+.013,t+.048,iron);
    band(l+.101,l+.14,.892,1.626,t+.024,t+.104,steel);
  }
  // S__47104035. Paper notices taped to the recessed glass, and
  // striped fabric at the adjacent jamb. Small print is unresolved.
  for(const [s,z,w,h] of [[2.202,1.54,.227,.307],[2.455,1.552,.24,.29],[2.543,2.087,.337,.107]]){
    face(s,s+w,z,z+h,-.948,[.711,.687,.629,.5],[.891,.871,.805,.5]);
    for(let j=0;j<6;j++){
      const y=z+h*(.128+j*.14);
      face(s+w*.101,s+w*(j%3===1?.78:.910),y,y+h*(j===5?.069:.022),-.945,j===5?red:wall);
    }
    for(const t of [.025,.975])face(s+w*t-.012,s+w*t+.012,z+h-.021,z+h+.014,-.942,cream);
  }
  for(const s of [2.787,2.969]){
    band(s-.015,s+.015,1.159,1.701,-.868,-.823,al);
    for(const z of [1.182,1.68])band(s-.015,s+.015,z-.016,z+.014,-.946,-.845,steel);
  }
  for(let i=0;i<6;i++){
    const z=.798+i*.231;
    band(1.636,1.968,z,z+.234,-.731,-.67,i%2===0?red:blue);
    brace(1.651,z+.026,1.954,z+.105,-.666,.014,.008,iron);
  }
  // Separate freestanding board and folded rail to the right of the stairs.
  band(.107,.201,.014,2.554,.02,.128,tile);
  band(.076,.168,1.192,1.783,.122,.294,steel);
  band(-.18,.342,1.042,1.72,.279,.334,al);
  face(-.148,.309,1.08,1.693,.341,cream);
  for(let j=0;j<5;j++){
    const z=1.151+j*.108;
    face(-.105,.271,z,z+.03,.349,j<4?seal:blue);
  }
  for(let i=0;i<7;i++){
    const x=1.442+i*.413;
    band(x,x+.017,2.346,2.514,1.195,1.227,scl(cream,.78));
  }
  for(const s of [1.495,3.174,4.127]){
    band(s-.023,s+.023,2.309,2.344,.089,1.212,steel);
    band(s-.054,s+.054,2.266,2.638,.061,.172,iron);
  }
  band(1.46,4.312,2.581,2.624,-.749,-.611,led(night));
  for(const x of [1.459,3.281,4.246])band(x-.044,x+.044,.847,2.803,-.089,-.019,trim);
  // Two rows, each divided into three groups. In 47104034/35
  // the middle group splits into two panes below the transom.
  if(blade)for(const z of [2.802,3.569])band(4.16,4.237,z,z+.048,.047,.811,al);
  band(0,4.451,9.157,9.85,-.042,.122,plaster);
  for(const x of [0,4.322])band(x,x+.128,4.604,9.784,.001,.124,tile);
  for(const s of [.145,.511,1.076,1.866,2.394,3.225,3.875,4.297])
    face(s,s+.009,9.183,9.837,.124,trim);
  band(.098,4.332,6.233,7.062,.028,.107,[.37,.275,.22,1]);
  for(const z of [4.712,6.239,7.081,8.536,9.166])band(.048,4.398,z-.045,z+.05,.054,.163,trim);
  for(let i=0;i<4;i++){
    const x=.088+1.073*i;
    face(x,x+1.072,7.119,9.135,.087,blind,[.564,.558,.506,.5]);
    face(x,x+1.072,4.759,6.171,.085,[.343,.322,.30,.5],[.20,.187,.185,.5]);
    if(i===1 || i===2){
      face(x+.055,x+1.041,4.759,6.156,.089,[.219,.234,.248,.5],[.428,.437,.433,.5]);
      const u=x+(i===1?.557:.483);
      band(u-.014,u+.014,4.733,6.212,.093,.112,steel);
    }
    for(let j=0;j<22;j++)face(x,x+1.072,7.14+j*.089,7.149+j*.089,.089,[.425,.426,.394,.5]);
    if(i===2){
      band(x-.02,x+.022,4.703,6.225,.093,.139,trim);
      band(x-.018,x+.023,7.034,9.241,.093,.139,trim);
    }else band(x-.047,x+.057,4.703,9.241,.101,.168,trim);
    band(x+.011,x+.024,9.222,9.84,.122,.127,wall,false);
  }
  band(4.346,4.417,4.676,9.216,.097,.169,trim);
  for(let i=0;i<6;i++)face(.493+.017*i,.687-.017*i,8.975-.019*i,8.996-.019*i,.099,red);
  for(const x of [1.383,2.836,4.286])band(x-.012,x+.012,2.363,2.438,.151,1.37,steel);
}
function restaurant(e,night){
  const {band,face}=e;
  // Furniture display just behind the two existing openings.
  for(const z of [4.667,6.239,7.081,9.166])band(.052,4.411,z-.049,z+.037,.016,.119,rail);
  for(let j=0;j<5;j++)band(.058+j*1.075,.127+j*1.075,4.703,9.241,.037,.153,seal);
  for(let i=0;i<3;i++){
    const x=2.858+i*.539;
    band(x-.196,x+.196,.013,.648,-.496,-.394,[.461,.409,.324,1]);
    face(x-.153,x+.153,.158,.492,-.379,cream);
    for(let j=0;j<3;j++)band(x-.11,x-.056,.701+j*.118,.772+j*.118,-.83,-.791,red);
  }
  band(2.625,4.256,.64,.768,-.841,-.349,chalk);
  band(1.45,4.312,2.573,2.617,-.729,-.611,led(night));
  for(const x of [1.406,2.731,4.248])band(x-.032,x+.032,.736,2.692,-.367,-.309,steel);
  for(let j=0;j<18;j++)band(.04,1.11,j*.128,j*.128+.022,-.624,-.586,seal);
}

function corner(frame,night){
  for(const i of [2,3,4]){
    const {band,face,length:L}=frame(i);
    const n=i===4?5:2;
    for(const z of [3.513,4.474,7.269,8.167,10.419]){
      band(.008,L-.008,z,z+.076,.029,.102,rail);
    }
    for(let j=0;j<=n;j++){
      const x=L*j/n;
      band(x-.026,x+.026,3.617,10.562,.038,.121,seal);
      if(j<n)for(const y of [5.47,9.342]){
        const p=x+L/n*.5;
        face(p-.051,p+.051,y,y+.023,.073,led(night));
        face(p-.15,p+.151,y-.803,y-.743,.072,scl(concrete,.917));
      }
    }
  }
  const e=frame(4);
  sash(e,.044,3.87,.051,3.166,.076,4,rail);
  e.band(.04,3.881,2.687,2.813,.102,.269,black);
  e.band(.095,3.808,2.644,2.679,.205,.233,lit);
  for(let i=0;i<2;i++)e.band(.936+i*.208,.986+i*.208,.769,1.512,.143,.228,al);
}

export function stationShops(m,f,ring,g0,look,addTube){
  const dir=ringDirection(ring),frame=i=>wallFrame(m,ring[i],ring[(i+1)%ring.length],dir,g0);
  const night=look.districtNight||0;
  const tube=(a,b,r,c,n=7)=>addTube(m,a,b,r,c,n);
  switch(f.stationShop){
    case "ok-tower":
    case "ok-tower-s": apartments(frame,f.stationShop.endsWith("-s"),night,look.glassy||m);break;
    case "ok-yuri":
    case "ok-yuri-bay":slate(frame(0),f.stationShop.endsWith("-bay"),night,f.editedUpper);break;
    case "ok-akane":pharmacy(frame(0),night,tube);break;
    case "ok-kyoritsu":credit(frame(0),night,tube);break;
    case "ok-c21-beam-y":
      if(f.shopFlight)shopStairDetail(frame(0),tube,f.shopCanopy);
      else narrowStair(frame(0),tube);
      break;
    case "ok-mizuho":
    case "ok-mizuho-upper":
      if(f.bankSurvey)surveyedBank(frame,f.stationShop.endsWith("upper"),night,tube,m,look.finishes);
      else bank(frame,f.stationShop.endsWith("upper"),night,tube);
      break;
    case "mc-point-a":corner(frame,night);break;
    case "mc-bay-n":{
      officeMullions(frame(3),1,night);
      if(!f.pointATile)break;
      const e=frame(0);
      // 47587331, 47104028. Narrow red-framed directory to the
      // right of the recessed entrance, with a partly glazed header.
      e.band(1.022,2.819,.006,.064,-.186,.094,seal);
      e.band(1.057,2.784,2.196,2.676,-.137,-.061,black);
      e.face(1.088,2.751,.064,2.196,-.042,[.197,.208,.209,1],[.33,.291,.25,1]);
      for(const x of [1.715,1.949])e.band(x-.017,x+.017,.833,1.434,-.029,.037,al);
      e.face(1.086,2.774,2.247,2.601,-.059,[.354,.322,.294,1],[.498,.363,.23,1]);
      for(const x of [1.076,1.835,2.752])e.band(x-.024,x+.024,.078,2.684,-.151,.014,seal);
      e.band(.145,.967,.481,2.672,.014,.149,red);
      e.face(.207,.903,.566,2.58,.152,chalk);
      e.face(.581,.886,.626,2.492,.156,[.178,.34,.414,1]);
      for(let j=0;j<9;j++){
        e.face(.66,.736,2.146-j*.142,2.233-j*.142,.16,cream);
        e.face(.258,.476,.715+.173*j,.776+.173*j,.16,j===7?red:al);
      }
      for(const [a,b,z] of [[1.202,2.006,7.39],[1.792,2.297,10.572]]){
        e.band(a-.025,b+.028,z-.021,z+.022,-.131,.062,steel);
        e.face(a+.024,b-.024,z+.038,z+(z>10?.644:1.535),-.087,[.195,.213,.23,.5],
          z>10?[.323,.359,.415,.5]:[.457,.363,.272,.5]);
      }
      break;
    }
    case "sc-shop":
      if(f.shopEntry)insetRestaurant(frame(3),night,f.shopBlade);
      else restaurant(frame(3),night);
      break;
  }
}
