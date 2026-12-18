// 石川台3号館。外壁と西玄関の納まりを既存の測量座標に合わせる。
// 根拠と座標は docs/ookayama-campus/ishikawadai-3.md を参照。
import { wallFrame, tintBy, down, up } from "./campus3dEnvelope.js";
import { toXY, toLngLat } from "./campus3dFeatures.js";
import { THREE_PANE } from "./campus3dIshikawadaiThreeMaterials.js";
import { approach } from "./campus3dEntrance.js";
import { featureKey } from "./campus3dIshikawadaiSurvey.js";
import { threeShift } from "./campus3dIshikawadaiThreePlan.js";
import { threeFixtures, threeHall } from "./campus3dIshikawadaiThreeVestibule.js";
import { SEVEN_CLEAR } from "./campus3dIshikawadaiSevenMaterials.js";
import { threeNorthLights, threeNorthBay, threeEntryPlinth, threeGarden, threeHighRoom } from "./campus3dIshikawadaiThreeNorth.js";
import { GLAZING, SILL_LIGHT, HEAD_LIGHT } from "./campus3dSunMaterials.js";

const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.03;
function originalPorch(f, ring) {
  if(f.id!=="i3-canopy-w" || ring.length!==4 || f.base!==3.14 || f.height!==3.44 ||
     f.material!=="steel" || f.members?.length!==2) return false;
  const front=wallFrame(null,ring[2],ring[1],1,0);
  return Math.abs(front.length-4)<.03 && near(ring[0],front.at(4,2.8)) && near(ring[3],front.at(0,2.8)) &&
    f.members.every((a,i)=>a.size===.14 && a.zs?.[0]===0 && a.zs[1]===3.14 && !a.kind &&
      a.coords.length===2 && a.coords.every(ll=>near(toXY(ll),front.at(i ? .35 : 3.65,2.5))));
}

// The original two steel members were visible but had no walk collision.
// Use the same cylindrical posts for the renderer and the walking world.
export function i3PorchPosts(f, ring) {
  if (!originalPorch(f, ring)) return [];
  const front = wallFrame(null, ring[2], ring[1], 1, 0);
  return [-.573, 3.007].map(s => ({ p:front.at(s,1.167), r:.075 }));
}

// Keep the vestibule with the shell even before the room stream arrives.
// The side glass extends 50 mm past the outside door's centre line.
export function i3Vestibule(f, part) {
  const walls=f.walls || [];
  const jambs=walls.filter(w=>w.kind==="glass" && w.auto).flatMap(w=>w.coords.map(toXY));
  const onJamb=([x,y])=>jambs.some(([a,b])=>Math.hypot(a-x,b-y)<.09);
  const entry=w=>w.kind==="glass" && (w.auto || w.coords.map(toXY).every(onJamb));
  const selected=walls.flatMap(w=>{
    if(!entry(w))return part==="shell" ? [] : [w];
    if(part==="inside")return [];
    return [{...w,frame:w.frame || "aluminum",motif:w.motif || "i3Entry"}];
  });
  return {...f,walls:selected,wallsOnly:part==="shell"};
}

function palette(night) {
  const k=1-.69*night;
  const paint=(r,g,b,finish=1)=>[k*r,k*g,k*b,finish];
  return {
    metal:paint(.766,.746,.708), silver:paint(.84,.835,.796),
    fascia:paint(.655,.648,.647), lip:paint(.52,.517,.527),
    seal:paint(.19,.192,.204), recess:paint(.119,.125,.135),
    sign:paint(.743,.19,.138), ice:paint(.85,.85,.81),
    glass:paint(.262,.282,.288,GLAZING), reflection:paint(.562,.596,.61,GLAZING),
    upper:paint(.448,.474,.476,GLAZING), sky:paint(.738,.775,.771,GLAZING),
    blind:paint(.812,.799,.737,.5)
  };
}

// The LAS strip extends north of the old canopy. Retain its measured core.
// Add only the missing end and leading edge, finish the underside separately.
function porch(m,f,ring,g0,P) {
  const front=wallFrame(m,ring[2],ring[1],1,g0);
  const {band,face,pt}=front, a=-1.49, b=4.09;
  const d=Math.hypot(ring[0][0]-ring[1][0],ring[0][1]-ring[1][1]);
  const h=f.height, low=f.base;
  band(a,0,low,h,0,d,P.fascia);
  band(4,b,low,h,0,d,P.fascia);
  band(a,b,low-.101,h+.044,d,3.02,P.fascia);
  for (const s of [a,b-.05]) band(s,s+.05,low-.101,h+.044,0,d,P.fascia);
  for (const s of [a+.5,a+2.79,b-.5]) face(s-.009,s+.009,low-.101,h+.044,3.027,P.seal);
  // IMG_0729 138.7–139.1 s. Longitudinal slots in a charcoal soffit.
  const under=(x,y,z,c)=>m.quad([pt(x,0,z),pt(x,3,z),pt(y,3,z),pt(y,0,z)],down,c);
  under(a+.05,b-.05,low-.015,P.recess);
  for(let s=a+.065;s<b-.086;s+=.064) under(s,s+.024,low-.067,P.lip);
  // Round tube centres and radius are shared with the walk collision edges.
  // The downpipe is painted dark grey, the posts are lighter aluminium.
  for(const {p,r} of i3PorchPosts(f,ring)) {
    const theta=Math.PI/6;
    const rim=t=>[p[0]+r*Math.cos(t),p[1]+r*Math.sin(t)];
    for(let j=0;j<12;j++) {
      const x=rim(j*theta),y=rim((j+1)*theta), angle=(j+.5)*theta;
      const n=[Math.cos(angle),Math.sin(angle),0];
      m.quadColors([[x,g0-.21],[y,g0-.21],[y,g0+low],[x,g0+low]],n,
        [P.silver,P.silver,P.lip,P.lip]);
    }
  }
  const drain=[[4.052,.45,low-.064],[4.25,.098,2.68],[4.25,.098,-.07]];
  const members=[{kind:"pipe",size:.076,coords:drain.map(([s,t])=>toLngLat(front.at(s,t))),zs:drain.map(v=>v[2])}];
  for (const z of [.18,1.66,2.64]) band(4.191,4.309,z,z+.047,0,.153,P.lip);
  return {...f,members};
}

// Preserve additions after the original block. If an opening in the old
// grid has been edited, leave the user's revised facade in full control.
function originalGrid(f,ring) {
  const shift=f.threeHall ? threeShift : 0;
  if (ring.length!==4 || f.height!==22.19 || f.material!=="tile" || !(f.windows?.length>=76)) return false;
  const [a,b,c,d]=ring, west=wallFrame(null,d,a,1,0);
  if (Math.abs(west.length-44.8)>.03 || !near(b,west.at(44.8,-27.8)) || !near(c,west.at(0,-27.8))) return false;
  return f.windows.slice(0,76).every((w,i)=>{
    const [u,v]=w.coords.map(toXY);
    if (i===71) return w.kind==="opening" && w.bottom===.09 && w.top===3.09 &&
      near(u,west.at(5.9+shift,0)) && near(v,west.at(2.5+shift,0));
    if (i===74 || i===75 || [11,29,47,65].includes(i)) return true;
    const low=i>=66, level=low ? 0 : Math.floor((i+6)/18);
    const j=low ? (i<71?i-66:i-60) : i<6 ? i : (i+6)%18;
    const base=level===1 && j>=6 && j<12 ? 10.81 : [5.31,9.73,14.15,18.57][level];
    const head=[7.71,12.13,16.55,20.97][level];
    if (w.recess || w.frame!=="light" || w.panes!==(j===16?8:6)) return false;
    if (low ? w.kind!=="frost" || w.bottom!==.19 || w.top!==3.24 :
              w.kind!=="dark" || w.bottom!==base || w.top!==head ||
              w.rows?.length!==1 || Math.abs(w.rows[0]-head+.45)>.01) return false;
    if (j<12) {
      const s=37.5-6.4*(j%6), offset=j<6?0:-27.8;
      return near(u,west.at(s,offset)) && near(v,west.at(s-4.6,offset));
    }
    const s=j===16?44.8:0, offset=j===16?1.2:1.175+6.95*(j-12);
    return near(u,west.at(s,-offset)) && near(v,west.at(s,-offset-(j===16?9:4.6)));
  });
}

// Apertures cut through the shell and the engine returns the jambs and sills.
// Set the window inside that pocket. The coloured vertices are procedural
// glass and lit-window materials and keep working under a change of time.
function windowRun(m,windows,P,edge,a,b,lo,hi,n,seed,options={}) {
  const {at,pt,face,band}=edge;
  const depth=.139, offset=-depth+.01;
  windows.push({kind:"opening",recess:depth,sill:.036,bottom:lo,top:hi,
    coords:[toLngLat(at(a,0)),toLngLat(at(b,0))]});
  const width=(b-a)/n;
  const light=seed%7===1 && !options.blinds;
  const low=light?[...P.upper.slice(0,3),SILL_LIGHT]:lo<2?P.glass:P.upper;
  const high=light?[...P.sky.slice(0,3),HEAD_LIGHT]:lo<2?P.reflection:P.sky;
  const sash=(x,y,l,h)=>band(x,y,l,h,offset-.004,-.054,P.metal,lo<2);
  for (let i=0;i<n;i++) {
    const x=a+width*i, y=a+width*(i+1);
    const k=.902+.18*Math.abs(Math.sin(seed*37.77+i*.53));
    if(!options.clear)face(x,y,lo,hi,offset,tintBy(low,k),tintBy(high,k));
    if (options.louver && i===n-1) {
      for (let z=lo+.068;z<hi-.07;z+=.085)
        edge.lip(x+.022,y-.028,z,z+.051,-.039,-.09,P.fascia);
    } else if (options.blinds && !(options.blinds==="lane" && (i===10 || i===11))) {
      // Folded vertical vanes set at two different angles in the two bays.
      const lane=options.blinds==="lane";
      const w=(width-.074)/8, fold=lane?.957:options.blinds==="closed" ? .81 : .38;
      for(let j=0;j<8;j++) {
        const l=x+.037+j*w, r=l+w*fold;
        const blade=tintBy(P.blind,
          (lane?1.107:options.blinds==="closed"?.986:.729)+(lane?.082:.15)*Math.sin(j*1.7+seed+i));
        const left=lane?-.072:-.11,right=lane?-.101:-.066;
        const c=pt(l,left,lo+.077), d=pt(r,right,lo+.077);
        m.quadColors([c,d,pt(r,right,hi-.044),pt(l,left,hi-.044)],edge.n,
          [tintBy(blade,lane?.856:.74),tintBy(blade,.87),blade,tintBy(blade,lane?.947:.84)]);
      }
    }
    if(i) {
      face(x-.047,x+.047,lo,hi,offset+.006,P.seal);
      sash(x-.03,x+.03,lo,hi);
    }
  }
  for(const x of [a,b-.054]) sash(x,x+.054,lo,hi);
  for(const z of [lo,hi-.065,...(options.transom?[options.transom]:[])]) sash(a,b,z,z+.065);
  face(a,b,hi-.095,hi-.065,-.082,P.seal);
}

function entry(m,west,detail,P,glass,shift,api) {
  const {band,face}=west;
  // Fixed sidelights flank the sliding pair on the shared opening.
  for (const [a,b] of [[1.09,2.50+shift],[5.90+shift,6.22]]) {
    if(detail && glass){
      const k=(u,z)=>west.pt(u,.018,z);
      glass.quad([k(a,.09),k(b,.09),k(b,2.51),k(a,2.51)],west.n,[.244,.269,.233,THREE_PANE]);
    }else face(a,b,.09,2.51,.018,P.glass,tintBy(P.reflection,.59));
    band(a,b,.083,.187,.012,.079,P.metal);
    for (const s of [a,b-.061]) band(s,s+.061,.121,2.55,.021,.092,P.metal);
  }
  if (!detail) {
    face(2.5+shift,5.9+shift,.083,2.51,.018,P.glass,tintBy(P.reflection,.61));
    for (const s of [3.35,4.2,5.05]) band(s-.034+shift,s+.034+shift,.08,2.51,.017,.083,P.metal);
    band(2.5+shift,5.9+shift,.081,.193,.01,.073,P.metal);
    for(const x of [4.11,4.29]) face(x-.052+shift,x+.052+shift,1.132,1.174,.047,P.ice);
  }
  // Motor housing, recessed sensor with a small lens, and the first aid sign.
  band(1.036,6.28,2.49,3.15,-.071,.182,P.seal);
  band(1.064,6.251,2.466,2.493,-.07,.193,P.lip);
  band(4.049+shift,4.351+shift,2.526,2.585,.18,.218,P.recess);
  face(4.171+shift,4.191+shift,2.546,2.556,.223,P.silver);
  const cx=5.56+shift;
  face(cx-.109,cx+.109,1.54,1.759,.049,P.ice);
  const heart=tintBy(P.sign,1.117), ink=tintBy(P.recess,.917);
  const q=(x,y,v=.055)=>west.pt(cx+x,v,y);
  // Small AED heart and bolt on the right fixed pane.
  for(const s of [-1,1]){
    const arc=(j)=>q(s*(.045+.045*Math.cos(j*Math.PI/8)),1.684+.043*Math.sin(j*Math.PI/8));
    for(let j=0;j<8;j++)m.quad([q(0,1.598),arc(j),arc(j+1),q(0,1.598)],west.n,heart);
  }
  m.quad([q(.011,1.731,.062),q(.026,1.731,.062),q(-.012,1.668,.062),q(-.024,1.666,.062)],west.n,P.ice);
  m.quad([q(-.024,1.666,.064),q(.02,1.674,.064),q(.013,1.662,.064),q(-.018,1.656,.064)],west.n,P.ice);
  m.quad([q(.02,1.674,.066),q(.009,1.661,.066),q(-.017,1.615,.066),q(-.02,1.615,.066)],west.n,P.ice);
  if(api.planeText){
    const {label}=approach(m,west,P,api);
    label(cx,.057,1.548,"AED",.041,ink,{stroke:.164,gap:.011});
  }
}

// White lines and the lidded channel follow the local terrain. The first
// line projects to s=7.56..7.59 in the 77.5 s view. Pitch is estimated.
function paving(m,groundAt,west,north,P) {
  const strip=(edge,a,b,d,e,color,lift=.027)=>{
    const corner=(s,t)=>{
      const p=edge.at(s,t);
      return [p,groundAt(toLngLat(p))+lift];
    };
    const q=[corner(a,d),corner(b,d),corner(b,e),corner(a,e)];
    if(q.every(v=>Number.isFinite(v[1])))m.quad(q,up,color);
  };
  const cement=tintBy(P.metal,.8);
  for(let j=0;j<=4;j++) {
    const x=7.57+2.52*j;
    strip(west,x-.052,x+.052,1.28,3.38,P.ice);
    strip(west,x-.052,x+.052,3.38,5.14,P.ice);
    if(j===4)break;
    for(const s of [x+.52,x+2.00]) {
      const z=groundAt(toLngLat(west.at(s,.96)))-west.pt(s,.96,0)[1];
      if(Number.isFinite(z))west.band(s-.247,s+.247,z-.034,z+.095,.886,1.066,cement);
    }
  }
  for (const [edge,start,n,d] of [[west,6.9,19,5.14],[north,.14,23,.064]]) {
    for(let j=0;j<n;j++) {
      const s=start+j*.59;
      strip(edge,s,s+.579,d,d+.31,j%5===2?tintBy(cement,.89):cement,.033);
      for(const x of [s+.082,s+.456])strip(edge,x,x+.043,d+.105,d+.205,P.seal,.04);
    }
  }
}

export function i3Contacts(f,ring,g0,solid){
  if(f.id!=="i3-main" || !originalGrid(f,ring))return;
  const west=wallFrame(null,ring[3],ring[0],1,g0);
  threeEntryPlinth(west,solid);
  if(f.threeHall && f.detailShell){
    const local=wallFrame(null,west.at(threeShift,0),west.at(threeShift+1,0),1,g0);
    threeFixtures(null,local,0,{solid});
    threeHall(null,local,0,{solid});
  }
}

function mainFacade(m,f,ring,g0,P,groundAt,api,night) {
  const edge=(a,b,sign=1)=>wallFrame(m,ring[a],ring[b],sign,g0);
  const west=edge(3,0), south=edge(0,1), north=edge(3,2,-1), east=edge(2,1,-1);
  const windows=f.windows.filter((w,i)=>i>=76 || !["dark","frost"].includes(w.kind));
  const run=(...v)=>windowRun(m,windows,P,...v);
  if(f.threeHall && f.detailShell){
    const local=wallFrame(m,west.at(threeShift,0),west.at(threeShift+1,0),1,g0);
    threeFixtures(m,local,night,api);
    threeHall(m,local,night,api);
    const portal=windows.indexOf(f.windows[71]);
    if(portal>=0)windows[portal]={...windows[portal],
      coords:[toLngLat(west.at(6.22,0)),toLngLat(west.at(1.09,0))]};
  }
  entry(m,west,f.detailShell,P,f.threeHall?api.glass:null,f.threeHall?threeShift:0,api);
  if(groundAt){
    paving(m,groundAt,west,north,P);
    threeGarden(m,west,P,groundAt,api,f.cherryNameplate);
  }
  // IMG_1139 75.5/77.5 and IMG_0729 139 s. Two full-height bays, then the
  // opaque services core. Sills rise by about a metre south of that core.
  run(west,7.29,12.51,.175,3.61,6,0,{blinds:"open"});
  run(west,13.55,18.82,.175,3.61,6,1,{blinds:"closed",louver:true});
  west.band(6.5,25.55,3.68,3.712,.016,.1,P.lip,false);
  for(let x=7.39;x<25.54;x+=1.09) west.band(x-.034,x+.034,3.642,3.746,-.004,.144,P.metal);
  // North return. The long uninterrupted glazed strip runs up to the
  // blank tiled eastern half. Low transom and narrow mullions in the clip.
  const strip=threeNorthLights;
  run(north,strip.start,strip.end,.174,strip.top,strip.count,3,{blinds:"lane",transom:strip.transom});
  threeNorthBay(m,north,P,api);
  const frontSheet=(a,b,lo,hi)=>{
    if(!api.glass)return;
    const point=(x,z)=>west.pt(x,-.042,z);
    api.glass.quad([point(a,lo),point(b,lo),point(b,hi),point(a,hi)],west.n,[.377,.398,.401,SEVEN_CLEAR]);
  };
  frontSheet(7.29,12.51,.18,3.61);
  frontSheet(13.55,18.82,.18,3.61);
  const upper=[4.85,9.55,13.75,17.95], lab=[5.81,10.49,14.7,18.9];
  const through=!!(api.glass && f.threeHall);
  if(through)threeHighRoom(m,west,P,api,night);
  for(let i=0;i<4;i++) {
    const lower=upper[i], top=i ? lower+2.72 : 8.42;
    const high=lab[i], cap=i ? high+2.54 : 8.55;
    if(!i)run(west,1.07,6.20,lower,top,6,4,{transom:7.84,clear:through});
    else run(west,1.79,2.88,high,cap,1,18+i);
    run(west,7.29,12.51,lower,top,6,8+i,{clear:through && !i});
    run(west,13.55,18.82,lower,top,6,13+i);
    if(!i){
      frontSheet(1.07,6.2,lower,top);
      frontSheet(7.29,12.51,lower,top);
      frontSheet(13.55,18.82,lower,top);
    }
    run(north,1.03,13.76,i?high:lower,i?cap:top,14,24+i,{clear:through && !i});
    if(!i && through){
      const pane=(s,z)=>north.pt(s,-.091,z);
      api.glass.quad([pane(1.031,lower),pane(13.76,lower),pane(13.76,top),pane(1.031,top)],
        north.n,[.467,.486,.51,.5]);
    }
    run(south,1.02,11.35,high,cap,12,22+i);
    if(i) {
      run(north,25.04,26.26,high,cap,1,37+i);
      run(south,25.04,26.26,high,cap,1,45+i);
    }
  }
  for(let i=0;i<5;i++) {
    const lo=i?lab[i-1]:1.136, hi=i?lo+(i===1?2.74:2.54):3.61;
    run(west,26.07,31.22,lo,hi,6,2*i+6);
    run(west,32.27,37.56,lo,hi,6,2*i+7);
  }
  // The LAS includes seven separate, regularly spaced sill bands along
  // the east elevation. The first two floors abut a separate lower block.
  for(let i=1;i<4;i++) for(let j=0;j<7;j++) {
    const x=.592+6.4*j;
    run(east,x,x+5.23,i===1?10.81:lab[i],lab[i]+2.54,6,51+7*i+j);
  }
  return {...f,windows};
}

export function ishikawadaiThree(m, f, ring, g0, night, groundAt, api={}) {
  if (originalPorch(f,ring)) return porch(m,f,ring,g0,palette(night));
  if (f.id==="i3-main" && originalGrid(f,ring)) return mainFacade(m,f,ring,g0,palette(night),groundAt,api,night);
  return f;
}

// The ungraded court normally lives on the terrain texture. Drape just
// the west entrance over that surface so the canopy and the two posts
// can shade the asphalt. Keep the road stamp's origin and bearing.
export function westCourtPaving(front,f,ground){
  if(!front?.threeHall||front.id!=="i3-main"||f.id!=="elsi-asphalt-park"||
      f.paving!=="campusAsphalt"||f.grade||featureKey(f)!==2125753588)return;
  const ring=front.coords.map(toXY);
  const wall=wallFrame(null,ring[3],ring[0],1,0);
  const cell=(i,j)=>wall.at(-.98+i*1.09,.12+j*1.14);
  const cache=new Map(),area=[];
  const height=q=>{
    if(!cache.has(q))cache.set(q,ground(toLngLat(q))+.012);
    return cache.get(q);
  };
  let row=Array.from({length:11},(_,j)=>cell(0,j));
  for(let i=1;i<=19;i++){
    const next=row.map((_,j)=>cell(i,j));
    for(let j=0;j<10;j++){
      const face=[row[j],next[j],next[j+1],row[j+1]];
      if(face.every(q=>Number.isFinite(height(q))))area.push([face]);
    }
    row=next;
  }
  if(area.length)return {area,height};
}
