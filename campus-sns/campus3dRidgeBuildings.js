// 緑が丘3〜6号館・ハウス・倉庫と軒下の通路。
// 方位は地理座標。入口図の上を北と決めず、階段室と翼棟を照合する。
import {finish} from "./campus3dSunMaterials.js";
import {tintBy,wallFrame} from "./campus3dEnvelope.js";
import {frontage,glazing,portal,panelSign,cap,array} from "./campus3dDistrictFront.js";

const concrete=(S,k=1)=>tintBy(S.cast,k);
function windowBay(e,S,a,b,z,h,d=.344,n=2) {
  const q=concrete(S),k=tintBy(q,.83);
  e.face(a-.142,b+.142,z-.204,h+.159,.052,k);
  glazing(e,S,a,b,z,h,n,.142,0,.445);
  for(const x of [a-.133,b])e.band(x,x+.132,z-.11,h+.146,.029,d,q);
  e.band(a,b,z-.115,z,.092,d,q);
  e.band(a,b,h,h+.149,.079,d,k);
}

function courtCanopy({make,S,mesh}) {
  const e=make(3),{band,face}=e;
  // A slim support, a sign and the ramp run down the side, not across
  // this narrow link. Leave the neighbouring passage unobstructed.
  e.solid(6.87,6.952,1.225,1.298,-.352,3.967,S?.metal);
  e.solid(5.48,6.396,.221,.454,-.22,1.968,S?.frame);
  if(!mesh)return;
  const q=finish(tintBy(S.sky,1.21),.86);
  for(let j=0;j<7;j++){
    const a=.357+j*1.603,b=a+1.6;
    band(a,b,3.97,4.026,.07,6.498,q);
    band(a-.035,a+.041,3.824,4.068,.018,6.525,S.trim);
    band(a+.711,a+.778,3.912,3.959,.708,5.784,S.frame);
  }
  for(const d of [.18,1.259,3.387,6.348])band(.286,11.613,3.851,4.089,d,d+.076,S.trim);
  for(let j=0;j<3;j++){
    const a=.441+3.982*j;
    band(a,a+2.28,3.807,3.845,1.35,1.416,S.lamp);
  }
  face(5.495,6.378,.521,1.943,.466,S.sill);
  panelSign(e,S,5.933,1.612,.478,"M3",.907);
  face(5.495,6.378,.504,.531,.486,S.trim);
  portal(e,S,8.774,.361,{width:2.991,height:2.732,frame:S.trim});
}

function third(c,h) {
  const {make,mesh,S}=c;
  courtCanopy(c);
  if(!mesh)return;
  for(const i of [2,4]) {
    const e=make(i),t=(e.L-.289)/6;
    e.face(.014,e.L-.012,-.474,h-.228,.038,concrete(S));
    for(let k=0;k<6;k++) {
      for(let j=0;j<5;j++) {
        const y=.321+j*3.476;
        windowBay(e,S,t*k+.472,t*(k+1)-.223,y+1.066,y+3.071,.276,3);
      }
      const x=t*k+.152;
      e.band(x-.193,x+.193,-.378,h-.193,.063,.42,S.cast);
    }
    // The courtyard elevation has an extra external frame only at
    // the lower three floors. The upper two storeys remain unobstructed.
    const outer=i===2?.972:.619;
    const lo=i===2?.389:.485;
    const l=i===2?3:5,r=6;
    const start=l*t+.128,end=r*t-.18,span=(end-start)/2;
    for(let j=0;j<3;j++){
      const z=lo+j*3.449;
      e.band(start-.224,end+.189,z-.104,z+.185,.276,outer+.127,S.chalk);
      for(let k=0;k<2;k++){
        const a=start+k*span,b=a+span,apex=(a+b)*.5;
        e.brace(a,z+.119,apex,z+3.485,outer,.263,.187,S.chalk);
        e.brace(apex,z+3.485,b,z+.119,outer,.263,.187,S.chalk);
      }
    }
    for(const t of [start,(start+end)*.5,end])e.band(t-.111,t+.111,lo-.23,lo+10.456,.574,outer+.15,S.chalk);
    e.band(start-.2,end+.2,lo+10.277,lo+10.523,.322,outer+.177,S.chalk);
  }
  for(const i of [3,5,7]){
    const e=make(i);
    for(let j=0;j<5;j++) {
      const z=.45+3.466*j;
      if(i===3&&j===0)continue;
      glazing(e,S,1.051,e.L-1.079,z+1.096,z+2.849,Math.round(e.L/2),.131);
      e.band(.036,e.L-.033,z+.123,z+.282,.061,.38,S.sill);
    }
    for(const x of [.366,e.L-.338])e.band(x-.066,x+.061,-.336,h-.07,.141,.267,S.frame);
  }
  const s=make(4);
  for(const [a,b,w,d,z] of [[.45,-15.46,5.478,14.663,3.216],[24.098,-13.115,5.51,8.494,1.703]]) {
    s.band(a,a+w,h+.022,h+z,b,b+d,S.cast);
    s.band(a-.12,a+w+.12,h+z,h+z+.174,b-.087,b+d+.11,S.sill);
    s.face(a+.625,a+w-.625,h+.173,h+z-.254,b+d+.036,S.trim);
  }
  for(let i=0;i<6;i++) {
    const x=6.82+i*2.411;
    s.band(x,x+1.945,h+.093,h+1.103,-12.617,-9.78,S.frame);
    s.band(x+.192,x+1.758,h+1.1,h+1.135,-12.361,-10.016,S.joint);
    for(let j=0;j<5;j++)s.band(x+.168+j*.33,x+.229+j*.33,h+1.132,h+1.17,-12.443,-9.956,S.frame,false);
  }
  s.band(5.421,26.164,h+.338,h+.832,-6.987,-6.312,S.metal);
}

function fourth(c,h) {
  const {make,S,mesh}=c;
  if(!mesh)return;
  const e=make(1),span=(e.L-.276)/5;
  for(let i=0;i<5;i++){
    const a=.139+i*span,b=a+span;
    const d=i===4?.412:.374;
    // The easternmost ground bay opens into the recess at Entrance 1.
    windowBay(e,S,a+.343,b-.34,4.394,6.751,d,4);
    if(i===0)windowBay(e,S,3.424,b-.312,.704,3.156,d,3);
    else if(i===4)windowBay(e,S,a+.321,e.L-3.124,.704,3.156,d,3);
    else windowBay(e,S,a+.312,b-.312,.704,3.156,d,4);
    for(const x of [a+.881,b-.861]){
      e.band(x-.027,x+.027,3.291,3.879,.085,.533,S.trim);
      e.band(x-.085,x+.085,3.334,3.451,.447,.654,S.frame);
      e.band(x-.076,x+.075,3.316,3.335,.455,.634,S.lamp);
    }
  }
  const north=make(3);
  for(let i=0;i<5;i++){
    const a=.139+i*span,b=a+span;
    windowBay(north,S,a+.35,b-.35,4.568,6.803,.321,4);
    for(let k=0;k<18;k++){
      const x=a+.43+k*(span-.88)/18;
      north.brace(x,4.584,x+.303,6.783,.423,.093,.064,S.frame);
    }
  }
  // Walkable corner voids, with the door on the wall that is set back.
  const side=make(2);
  const east=wallFrame(mesh,side.at(0,-2.816),side.at(side.L,-2.816),1,c.ground);
  portal(east,S,3.051,.031,{width:2.348,leaf:true,height:2.512});
  for(const i of [0,2]){
    const w=make(i);
    const x=i===0?12.33:6.55;
    w.band(x-.121,x+.126,i===0?-.78:-.16,3.507,.084,.281,S.cast);
  }
  const west=make(0);
  windowBay(west,S,3.178,13.892,4.163,6.979,.494,6);
  const g=wallFrame(mesh,west.at(0,-3.16),west.at(west.L,-3.16),1,c.ground);
  portal(g,S,14.558,.12,{width:2.528,leaf:true,frame:S.trim});
  for(const [s,a,b] of [[west,12.33,16.677],[side,0,6.481]]) {
    s.band(a,b,3.26,3.396,-.249,.226,S.cast);
    for(const d of [-2.154,-.921])s.band(a+.641,b-.641,3.181,3.226,d,d+.094,S.lamp);
  }
  array(e,S,2.877,-13.106,33.714,2,18,h,{pitch:3.335,depth:2.385});
  array(e,S,.976,-6.497,35.611,2,19,h,{pitch:3.335,depth:2.385});
  e.band(7.924,10.967,h+.021,h+1.051,-15.878,-12.91,S.frame);
  e.band(7.982,10.916,h+1.048,h+1.137,-15.812,-12.965,S.trim);
}

function sixth(c,h) {
  const {make,S,mesh}=c;
  const east=make(1),garden=make(0);
  // South-east pilotis at the foot of the ramp. Corner column and return.
  for(const a of [37.79,45.81])east.solid(a-.217,a+.217,-.524,-.053,-.898,5.534,S?.cast);
  if(!mesh)return;
  const shade=concrete(S,.906);
  // Exposed concrete frames. The taller edge faces the central lawn a full
  // storey above the car park on the other side of the short wing.
  for(let i=0;i<6;i++){
    const e=make(i),n=Math.max(2,Math.round(e.L/4.51));
    const unit=e.L/n;
    const from=i===0?1:0;
    for(let j=from;j<4;j++){
      const h0=j===0?-.305:3.043+(j-1)*3.836;
      const top=j===0?2.843:h0+3.575;
      for(let k=0;k<n;k++){
        if((i===1&&k>=n-2||i===2&&k<2)&&j<2)continue;
        if(i===0&&k===n-2)continue;
        const a=unit*k,b=unit*(k+1);
        const deep=(i===0&&j===3&&k%2===0)||(i===4&&j===3)||(i===5&&k===1)||(i===2&&k===n-1);
        const l=a+(deep?.39:.87),r=b-(deep?.454:.77);
        const base=j===1&&i===0?h0+.032:h0+(deep?.263:.926);
        windowBay(e,S,l,r,base,top-.12,deep?.637:.239,2);
        if(deep) {
          e.band(l,r,base+.087,base+.238,.021,.682,shade);
          e.band(l,r,base+.76,base+.811,.348,.69,S.trim);
          for(const x of [l+.138,(l+r)*.5,r-.138])e.band(x-.023,x+.024,base+.22,base+.765,.56,.612,S.trim);
        }
      }
      if(j>0)e.face(.038,e.L-.038,h0-.12,h0-.072,.051,S.trim);
    }
    // Recessed windows above the top occupied storey at the ends of the roof.
    if(i===0||i===1||i===2||i===5){
      for(let k=0;k<n;k+=2){
        const a=unit*k+.36,b=unit*(k+1)-.386;
        e.face(a,b,14.648,17.011,.039,S.joint,S.shade);
        e.band(a-.194,a,14.523,17.257,.048,.478,S.cast);
        e.band(b,b+.191,14.523,17.257,.048,.478,S.cast);
        e.band(a,b,17.011,17.257,.035,.478,S.cast);
        e.band(a,b,14.446,14.699,.026,.478,S.cast);
      }
    }
  }
  const x=garden.L*(1-1.5/7);
  portal(garden,S,x,3.108,{width:2.94,height:2.904,depth:.74,frame:S.trim});
  for(let j=0;j<2;j++)glazing(garden,S,x-1.365,x+1.394,6.188+j*3.683,9.826+j*3.683,2,.143,0,1.131);
  const f=wallFrame(mesh,east.at(0,-5.04),east.at(east.L,-5.04),-1,c.ground);
  portal(f,S,42.11,1.52,{width:2.782,height:2.725});
  for(let j=0;j<3;j++){
    const a=38.436+j*3.334;
    east.band(a,a+.327,5.093,5.396,-5.099,.047,shade);
    east.band(a+.421,a+1.472,5.264,5.353,-2.597,-2.524,S.lamp);
  }
  // Roof plant grouped around the L-shaped parapet. Two distinct grids
  // and a short solar bank can be distinguished in the aerial reference.
  array(east,S,18.673,-12.79,5.58,3,4,h,{pitch:2.13,depth:1.752});
  for(const [s,d,w,v,b] of [[2,-25.6,6.17,3.11,1.351],[2,-14,2.436,10.31,1.241],
    [10,-24,3.1,8.715,1.21],[24.985,-12,4.1,3.115,1.818],
    [30.25,-11,11.118,3.107,1.458],[38,-14.4,6.113,2.325,1.326]]){
    east.band(s,s+w,h+.033,h+b,d,d+v,S.cast);
    east.band(s-.052,s+w+.052,h+b,h+b+.09,d-.061,d+v+.061,S.frame);
    if(w>5)for(let j=0;j<3;j++){
      const a=s+(j+.23)*w/3;
      east.band(a,a+.184*w,h+b+.088,h+b+.247,d+.321,d+v-.316,S.trim);
    }
  }
}

function house(c,id,h) {
  const {make,S,mesh}=c;
  if(!mesh)return;
  if(id==="m_soko"){
    // The former lecture hall shares this footprint in the older guide.
    const e=make(0);
    portal(e,S,7.226,-.069,{leaf:true,width:2.182,frame:S.ink});
    e.band(6.114,8.46,2.766,2.94,-.09,1.311,S.sill);
    for(const x of [1.4,4.4])glazing(e,S,x,x+1.59,2.92,4.156,2,.121);
    const f=make(3);
    for(const x of [2.44,5.975]){
      f.band(x,x+1.421,-.215,1.782,.14,.731,S.frame);
      f.face(x+.144,x+1.272,.493,1.661,.743,S.joint);
      for(let j=0;j<9;j++)f.face(x+.108,x+1.313,.575+j*.12,.606+j*.12,.751,S.trim);
    }
    return;
  }
  for(const i of [1,2,4]){
    const e=make(i),n=Math.round(e.L/3.789),w=e.L/n;
    for(let j=0;j<3;j++){
      const z=.035+j*3.746;
      for(let k=0;k<n;k++) {
        const a=w*k;
        if(i===1&&k===1&&j===0)continue;
        windowBay(e,S,a+.53,a+w-.573,z+(j===0&&i!==4?1.81:.71),z+3.124,.196,2);
        if(i===4){
          e.band(a+.315,a+w-.309,z+.026,z+.182,.082,.828,S.sill);
          e.band(a+.32,a+w-.312,z+.178,z+.995,.774,.843,S.frame);
          e.band(a+.296,a+w-.282,z+.994,z+1.046,.73,.872,S.trim);
        }
      }
    }
  }
  portal(make(1),S,5.469,1.817,{height:2.469,frame:S.trim,width:2.28});
  const top=make(4);
  for(let j=0;j<9;j++){
    const s=1.974+j*4.062;
    top.band(s,s+1.83,h+.024,h+.941,-5.27,-4.106,S.frame);
    top.band(s+.132,s+1.682,h+.936,h+1.018,-5.168,-4.193,S.trim);
  }
}

export function midoriBuildings(mesh,f,ring,g,S,api) {
  const id=f.ridgeSite;
  if(!id||!id.startsWith("m"))return false;
  const c=frontage(mesh,ring,g,S,api);
  if(mesh)cap(mesh,ring,g,f.height,c.S,c.make);
  if(id==="m3")third(c,f.height);
  else if(id==="m4")fourth(c,f.height);
  else if(id==="m6")sixth(c,f.height);
  else house(c,id,f.height);
  return true;
}
