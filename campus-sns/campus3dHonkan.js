// 本館。座標は編集用の建物に追従させる。基準面 T.P.33.88m。
// 写真から読んだ意匠を、実測した躯体・屋根・窓の上に組み立てる。
import { wallFrame, tintBy, ringDirection } from "./campus3dEnvelope.js";
import { CLOCK, GLAZING, FOYER } from "./campus3dSunMaterials.js";
import { toXY, toLngLat } from "./campus3dFeatures.js";
import { honkanDiningWindow } from "./campus3dHonkanClassPlan.js";
import { diningPitch } from "./campus3dHonkanLoggia.js";
import { porchCornice } from "./campus3dHonkanPorch.js";

const faceIds = new Set(["hon-block-19","hon-block-23","hon-block-24","hon-block-25","hon-block-26"]);
const opening = (w,p) => ({...w, ...p, honSash:true});

// Apply only to the rendered copy. The openings used by the indoor map,
// existing editable panel positions and wall collision data stay unmodified.
export function honkanOpenings(f,ring) {
  if(f.id?.startsWith("hon-v-warch-"))return honkanDiningWindow(f);
  if(f.id==="hon-tower-upper") return {...f, windows:f.windows?.map(w=>
    opening(w,{arch:.445,recess:.22,rows:[34.26,35.14,35.71]}))};
  if(f.id==="hon-tower") return {...f,
    windows:f.windows?.map(w=>opening(w,{recess:.215,rows:[w.bottom+.53,w.top-.43]})),
    panels:f.panels?.filter(p=>p.kind==="wall")};
  const front=faceIds.has(f.id) && ring.length===4;
  if(!front && !f.id.startsWith("hon-wing-") && !f.id.startsWith("hon-block-")) return f;
  if(!f.windows?.length) return f;
  const e=front?wallFrame(null,ring[2],ring[3],ringDirection(ring),0):null;
  const windows=f.windows.map(w=>{
    if(f.id==="hon-block-24" && w.arch===.9 && w.kind==="glass")return opening(w,{panes:5});
    if(w.kind!=="glass" || w.top2!=null || w.round || w.bottom<1 || w.bottom>14.1) return w;
    if(w.top-w.bottom<1.7) return front ? opening(w,{}) : w;
    const q=w.coords.map(toXY);
    const onFace=front && q.every(v=>Math.abs((v[0]-e.a[0])*e.n[0]+(v[1]-e.a[1])*e.n[1])<.055);
    // A pair of lights either side of the central block actually extends
    // across its party wall. Cut each shell, draw one uninterrupted frame.
    const shared=onFace && (f.id==="hon-block-23" || f.id==="hon-block-25");
    return opening(w,{honSpan:shared,recess:onFace?.177:.119,sill:.047,rows:w.rows?.length?w.rows:[w.top-.43]});
  });
  if(f.id==="hon-block-24"){
    // Endpoints of the neighbouring lights come from the original survey.
    // Limit the tiny return openings to the portion inside this wall.
    for(const bottom of [9.92,13.92]) {
      for(const [a,b] of [[0,.521],[e.length-.284,e.length]]) {
        windows.push({kind:"opening", bottom, top:bottom+1.85,
          coords:[a,b].map(t=>toLngLat(e.at(t,0)))});
      }
    }
  }
  return {...f,windows,panels:f.id==="hon-block-24"?f.panels?.filter(p=>p.kind!=="wall"):f.panels};
}

export function honkanGlass(look,w) {
  const night=look.districtNight||0;
  const [x,y]=toXY(w.coords[0]);
  const variation=.93+.17*Math.sin(x*1.937+y*6.44+w.top*12.1);
  const glass=[[.133,.118,.105,GLAZING],[.294,.245,.211,GLAZING]].map(c=>tintBy(c,variation*(1-night*.51)));
  return {...look,pane:null,glass,dark:glass[0],mullion:tintBy([.129,.12,.11,1],1-night*.39)};
}

// Number strokes are in drawing units, 6 wide x 10 high. Bronze numerals
// sit proud of the stone. Only the two pointers are updated by the GPU.
const digits=[
  [[1,1,3,0,5,1,6,3,6,7,5,9,3,10,1,9,0,7,0,3,1,1]],
  [[.6,8.1,3.4,10,3.4,0],[1,0,5.7,0]],
  [[0,7.4,1,9.4,3,10,5,9.5,6,8,5.6,6.3,0,0,6,0,6,1.4]],
  [[0,8.6,1.4,9.8,3.8,10,5.7,8.8,5.5,6.5,3.2,5.1,5.6,4,6,2,4.5,.3,2,0,0,1.4],[1.8,5,3.3,5]],
  [[4.5,0,4.5,10,0,3,6,3]],
  [[6,10,1,10,.5,5,3,6,5.3,5,6,3,5.4,1.1,3.6,0,1.6,.2,0,1.7]],
  [[5.7,9.2,4,10,2,9.6,.5,7.4,0,4,1,1.2,3,0,5,.5,6,2.7,5.3,5.2,3,6.2,.35,4.9]],
  [[0,8.35,0,10,6,10,1.6,0]],
  [[3,5,1,6.4,.5,8.2,1.4,9.6,3,10,4.6,9.6,5.5,8.2,5,6.4,3,5,.7,3.9,0,2,1,.55,3,0,5,.55,6,2,5.3,3.9,3,5]],
  [[.3,.8,2,0,4,.4,5.5,2.6,6,6,5,8.8,3,10,1,9.5,0,7.3,.7,4.8,3,3.8,5.65,5.1]]
];
function timepiece(m,e,stone,night) {
  const x=e.length*.5, z=30.87, depth=.396;
  e.band(x-1.54,x+1.54,z-1.54,z+1.55,-.015,.262,stone);
  e.band(x-1.415,x+1.415,z-1.415,z+1.415,.25,.385,tintBy(stone,.86));
  e.band(x-1.56,x+1.56,z-1.55,z-1.433,.24,.46,tintBy(stone,.85));
  const p=(dx,dz)=>e.pt(x+dx,depth,z+dz);
  const dial=(s,t)=>[s,t,1-.364*night,CLOCK];
  m.quadColors([p(-1.35,-1.35),p(1.35,-1.35),p(1.35,1.35),p(-1.35,1.35)],
    e.n,[dial(0,0),dial(1,0),dial(1,1),dial(0,1)]);
  const bronze=[.118,.092,.069,1];
  for(let n=1;n<=12;n++){
    const a=n*Math.PI/6, px=x+Math.sin(a)*1.066, pz=z+Math.cos(a)*1.066;
    const label=String(n);
    for(let k=0;k<label.length;k++){
      const x0=px+(k-(label.length-1)*.5)*.168-.066;
      for(const stroke of digits[Number(label[k])]){
        for(let i=2;i<stroke.length;i+=2){
          const x1=x0+stroke[i-2]*.022, y1=pz+(stroke[i-1]-5)*.024;
          const x2=x0+stroke[i]*.022, y2=pz+(stroke[i+1]-5)*.024;
          const dx=(x2-x1)*.052,dy=(y2-y1)*.052;
          e.brace(x1-dx,y1-dy,x2+dx,y2+dy,.431,.044,.039,bronze);
        }
      }
    }
  }
  // The thin round pier continues below the clock, between the two lights.
  e.band(x-.095,x+.095,19.28,29.34,.005,.205,stone);
  for(const s of [-1,1]) {
    e.band(x+1.418*s-.082,x+1.418*s+.082,19.28,33.35,.116,.244,stone);
  }
}

function cornice(e,length,height,stone,metal,projection,start=0) {
  const a=start,b=start+length;
  e.band(a,b,height-.24,height-.16,.012,projection*.52,metal);
  e.band(a-.048,b+.048,height-.16,height-.07,-.04,projection,metal);
  e.band(a-.075,b+.075,height-.074,height+.008,-.055,projection+.032,tintBy(metal,1.25));
  const count=Math.round(length/.249),width=length/count;
  for(let i=0;i<count;i++){
    const x=a+width*(i+.22);
    e.band(x,x+width*.53,height-.346,height-.192,-.014,projection*.82,stone,false);
  }
}

export function addHonkan(m,f,ring,g0,c,night,glassy) {
  if(ring.length!==4)return;
  const edge=i=>wallFrame(m,ring[i],ring[(i+1)%4],ringDirection(ring),g0);
  const stone=tintBy([.945,.897,.79,1],1-night*.65);
  const metal=tintBy([.23,.212,.194,1],1-night*.57);
  if(f.diningVendor){
    westCabinet(edge(3),f.diningVendor,night);
  }else if(f.diningPlinth || f.landingRise) {
    const e=edge(3),h=f.height;
    const trim=tintBy(stone,.794),joint=tintBy(metal,1.289);
    if(f.diningPlinth) {
      e.band(.003,e.length-.003,h-.135,h+.001,-.008,.041,trim);
      for(const z of [h-.915,h-.51]){
        e.face(.001,e.length-.001,z,z+.397,.013,[.423,.389,.36,.5]);
        for(let s=z<.1?.58:1.18;s<e.length;s+=1.181)e.face(s,s+.009,z,z+.397,.015,joint);
      }
      for(let s=.542;s<e.length;s+=1.178)e.face(s,s+.008,h-.134,h,.043,joint);
    }else{
      e.band(.0,e.length,h-.027,h+.001,-.07,.015,trim);
      e.face(.0,e.length,h-f.landingRise,h-.026,.004,tintBy(trim,.729),trim);
      for(let s=.68;s<e.length;s+=1.221)e.face(s,s+.007,h-f.landingRise,h,.016,joint);
    }
  }else if(f.surveyedLoggia){
    const e=edge(3),trim=tintBy(stone,.64);
    // Thin projecting archivolt and stone sill at each opening.
    for(let i=-4;i<=4;i++){
      const mid=e.length/2+i*diningPitch;
      for(const sign of [-1,1]){
        const t=mid+sign*1.563;
        e.band(t-.048,t+.048,-3.32,-1.105,-.01,.026,trim);
      }
      for(let k=-12;k<12;k++){
        const arc=a=>[mid+1.563*Math.sin(a),-1.105+1.563*Math.cos(a)];
        const a=k*Math.PI/24,b=(k+1)*Math.PI/24;
        e.brace(...arc(a),...arc(b),.016,.093,.034,tintBy(trim,1+.019*(k%4)));
      }
      if(i<2 && i!==1)e.band(mid-1.48,mid+1.48,-3.325,-3.243,-.725,-.263,trim);
    }
  }else if(f.id==="hon-tower") {
    for(const i of [0,2]) timepiece(m,edge(i),stone,night);
    for(let i=0;i<4;i++){
      const e=edge(i);
      e.band(-.055,e.length+.055,33.27,33.42,-.04,.245,stone);
      e.face(.01,e.length-.01,33.195,33.26,.038,tintBy(stone,.75));
    }
  }else if(f.id==="hon-tower-upper"){
    for(let i=0;i<4;i++){
      const e=edge(i),x=e.length*.5;
      e.band(x-2.79,x+2.79,33.585,33.73,-.13,.13,tintBy(stone,.79));
      for(const s of [-1,1]){
        const t=x+4.345*s;
        e.band(t-.43,t+.43,33.42,36.02,0,.29,c);
        e.band(t-.49,t+.49,36.02,36.14,-.03,.315,stone);
      }
    }
  }else if(f.id==="hon-block-24"){
    const e=edge(2),x=e.length*.5;
    // Ambient light in the three recesses. This is part of the translucent
    // pass. The six existing leaves are held ajar, the openings stay walkable.
    if(glassy) {
      const shade=wallFrame(glassy,ring[2],ring[3],ringDirection(ring),g0);
      for(const w of f.windows||[]){
        if(w.kind!=="opening" || w.bottom>.5)continue;
        const [a,b]=w.coords.map(v=>Math.hypot(...toXY(v).map((p,i)=>p-e.a[i]))).sort((u,v)=>u-v);
        shade.face(a-.028,b+.028,w.bottom,w.top,-.16,[.087,.075,.068,FOYER],[.027,.026,.031,FOYER]);
      }
    }
    for(const s of [-5.28,-1.76,1.76,5.28]) {
      e.band(x+s-.484,x+s+.484,7.12,16.655,-.032,.418,c);
      e.band(x+s-.505,x+s+.505,16.466,16.684,.15,.459,stone);
    }
    for(const s of [-7.04,-3.52,0,3.52,7.04]){
      const t=x+s;
      e.band(t-.133,t+.133,7.12,16.726,-.02,.254,stone);
      e.band(t-.185,t+.185,16.364,16.676,.10,.326,stone);
    }
    e.band(x-8.626,x+8.626,16.58,16.812,-.043,.539,stone);
    e.band(x-8.679,x+8.679,16.812,16.934,-.064,.612,tintBy(stone,.791));
    e.band(x-8.676,x+8.676,16.935,17.03,-.012,.555,stone);
    // Return the projecting cornice over the thicker corner piers too.
    cornice(e,33.77,19.44,stone,metal,.725,x-16.885);
  }else if(f.id==="hon-porch"){
    for(const i of [1,2,3]){
      const e=edge(i);
      if(f.porchCornice)porchCornice(m,e,i,night);
      else cornice(e,e.length,7.185,tintBy(stone,.56),metal,.218);
    }
  }
}

// Drinks beneath the red canopy at 325.75 and 328.32 s. Shelf
// distances and product colours are estimated. No added brand images.
function westCabinet(e,i,night){
  const paint=(r,g,b)=>tintBy([r,g,b,.5],1-night*.56);
  const white=paint(.93,.917,.865),dark=paint(.129,.128,.135);
  const tone=i<=3?paint(.189,.287,.581):white;
  const w=e.length,ticket=i===4,stock=i===8;
  e.face(0,w,.961,2.778,.007,tone);
  e.face(.042,w-.042,.965,1.032,.01,dark);
  e.face(.067,w-.102,1.209,1.38,.011,paint(.445,.441,.448));
  e.face(.083,w-.117,1.236,1.364,.012,dark);
  const palette=[[.865,.473,.228],[.783,.257,.246],[.459,.672,.781],[.796,.815,.663],[.954,.829,.433],[.464,.714,.419]];
  const x0=.041,x1=stock?w*.607:w-.05;
  const low=stock?1.432:1.95;
  e.face(x0,x1,low,2.715,.013,tintBy(white,1+night*.95));
  const rows=ticket?6:stock?5:3,columns=ticket?4:stock?3:10;
  for(let r=0;r<rows;r++) {
    const h=low+(2.692-low)*r/rows,g=(2.692-low)/rows;
    e.face(x0,x1,h+.006,h+.019,.018,dark);
    for(let j=0;j<columns;j++){
      const pitch=(x1-x0)/columns,x=x0+(j+.16)*pitch;
      const rgb=palette[(r*7+j+i+(j%4===0?2:0))%palette.length];
      e.face(x,x+pitch*.70,h+.044,h+g*.807,.016,[...rgb,.5]);
      if(!ticket)e.face(x,x+pitch*.69,h+.102,h+.117,.019,white);
    }
  }
  const x=stock?w*.74:w*.666;
  e.band(x,x+.151,1.607,1.863,.01,.042,tintBy(white,.62));
  e.face(x+.02,x+.131,1.773,1.823,.044,dark);
  if(!stock)e.face(x-.159,x-.046,1.662,1.765,.018,dark);
}
