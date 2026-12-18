// IMG_1139 66.93–69.62. The lane runs east between the long north
// opening and the brown service wall. This is the short return at the
// entrance, not the similar parking-side glazing on the west elevation.
import { approach, exteriorPalette } from "./campus3dEntrance.js";
import { THREE_TILE } from "./campus3dIshikawadaiThreeMaterials.js";
import { up, tintBy, wallFrame } from "./campus3dEnvelope.js";
import { toLngLat } from "./campusCoordinates.js";

export const threeNorthLights={start:1.154,end:13.76,count:13,transom:2.58,top:3.478};
const placard=[.166,.878,2.146,2.332];
export function threeEntryPlinth(west,solid){
  const [a,b,c,d]=placard;
  solid([west.at(a,c),west.at(b,c),west.at(b,d),west.at(a,d)],
    west.pt(0,0,-.115)[1],west.pt(0,0,1.713)[1]);
}

function notice(m,F,P,api){
  const {band,face}=F;
  const {label}=approach(m,F,P,api);
  band(.276,.841,1.606,1.956,.003,.027,P.sign);
  face(.279,.838,1.609,1.953,.029,tintBy(P.sign,1.217));
  label(.559,.032,1.819,"建物内禁煙",.089,P.ice,{gap:.01,stroke:.057});
  label(.559,.032,1.735,"NO SMOKING",.046,P.ice,{gap:.006,kx:.98});
  label(.559,.032,1.657,"IN THIS BUILDING",.036,P.ice,{gap:.005,kx:1.023});
}

export function threeNorthBay(m,F,P,api){
  const {band,face}=F,{start:a,end:b,count,top,transom}=threeNorthLights;
  const {line}=approach(m,F,P,api);
  const w=(b-a)/count;
  const trim=tintBy(P.metal,.84);
  notice(m,F,P,api);
  // Two narrow leaves at the eastern end. The images do not confirm
  // public access here. Do not make a shortcut past the west doors.
  const l=a+10*w,r=l+2*w,q=(l+r)/2;
  for(const [u,v] of [[l+.027,q-.009],[q+.009,r-.027]]){
    face(u,v,.188,transom-.017,-.076,P.glass,tintBy(P.reflection,.813));
    for(const s of [u,v-.049])band(s,s+.049,.183,transom,-.079,-.031,trim);
    band(u,v,.181,.291,-.079,-.026,trim);
    face(u,v,transom-.207,transom,-.044,P.fascia);
    band(u,v,transom-.071,transom,-.066,-.021,trim);
    const d=u<q?q-.123:q+.123;
    band(d-.014,d+.014,.928,1.207,-.007,.043,P.silver);
    for(const h of [.949,1.181])band(d-.019,d+.019,h,h+.024,-.051,.021,trim);
  }
  // Continuous sill, rain rail with small clips, two projecting metal
  // fittings at the last jamb. Their exact function is unresolved.
  band(a-.028,b+.028,.129,.178,-.069,.049,trim);
  band(a-.08,b+.084,top+.082,top+.128,.01,.108,P.lip);
  for(let j=0;j<=13;j++){
    const x=a+j*w;
    band(x-.033,x+.036,top+.047,top+.162,.003,.144,P.metal);
  }
  for(const [x,z,d] of [[b+.27,3.167,.496],[b+.353,3.474,.137]]){
    band(x-.076,x+.074,z-.081,z+.075,0,.069,P.silver);
    if(api.addTube)line([x,.048,z],[x,d,z+.137],.024,P.lip);
    band(x-.048,x+.048,z+.111,z+.213,d-.014,d+.218,P.metal);
    band(x-.061,x+.061,z+.193,z+.218,d-.028,d+.239,P.silver);
    face(x-.032,x+.032,z+.136,z+.192,d+.223,P.recess);
  }
}

// IMG_1139 72.11 and 72.45. Only the three large kana are legible.
// The small block at the lower right has no encoded content.
function cherryTag(m,west,P,api){
  const leaf=wallFrame(m,west.at(.817,6.279),west.at(.973,6.318),1,west.pt(0,0,0)[1]);
  const {band,face}=leaf,{label}=approach(m,leaf,P,api);
  const iron=tintBy(P.seal,.816),white=tintBy(P.ice,.949);
  band(.031,.126,1.667,1.716,-.112,.003,iron);
  band(.007,.153,1.636,1.741,.001,.012,tintBy(P.lip,.658));
  face(.01,.15,1.639,1.738,.014,iron);
  for(const [j,t] of ["サ","ク","ラ"].entries())
    label(.032+.047*j,.015,1.702,t,.014,white,{stroke:.129,paint:true});
  for(const [z,w] of [[1.728,.03],[1.686,.085],[1.68,.073],[1.666,.046],[1.65,.018]])
    face(.019,.019+w,z,z+.0023,.016,tintBy(white,.687));
  face(.111,.139,1.663,1.691,.016,tintBy(white,.651));
  face(.115,.135,1.667,1.687,.017,tintBy(P.lip,.797));
}

// Two different surfaces meet at the sign. Form a single low curb
// around the existing tree trunk; keep the entry walk and lane clear.
export function threeGarden(m,west,P,groundAt,api,hasTag){
  if(hasTag)cherryTag(m,west,P,api);
  const {band,face}=west,{label}=approach(m,west,P,api);
  const [a,b,c,d]=placard;
  const dark=tintBy(P.seal,1.111),cap=tintBy(P.metal,.861),rim=tintBy(P.metal,.736);
  const blue=[P.silver[0]*.636,P.silver[1]*.784,P.silver[2]*.941,.5];
  const earth=[P.lip[0]*.742,P.lip[1]*.64,P.lip[2]*.473,THREE_TILE];
  const q=(x,y,z=.024)=>{
    const p=west.at(x,y);
    return [p,groundAt(toLngLat(p))+z];
  };
  // Engraved metal wall plate and folded left jamb, with shallow
  // removable slats. The oblique shadow follows the sun, not a paint
  // division. June and November must not show an identical triangle.
  const mat=[P.silver[0],P.silver[1],P.silver[2],THREE_TILE];
  const tab=a+.199;
  band(a-.043,b+.043,-.125,.201,c-.044,d+.043,rim);
  band(a,b,.187,1.713,c,d,dark);
  band(a+.018,tab,.193,1.557,d-.004,d+.012,tintBy(P.lip,.813));
  band(a,tab+.065,1.542,1.714,c-.002,d+.014,tintBy(blue,1.127));
  for(const [lo,hi] of [[.197,1.142],[1.146,1.268],[1.272,1.404],[1.408,1.541]])
    face(tab,b,lo,hi,d+.006,mat);
  face(a+.009,a+.022,.2,1.54,d+.016,tintBy(P.silver,.885));
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    const x=tab+.067+.027*i,z=1.178+j*.135;
    face(x,x+.013,z,z+.032,d+.01,tintBy(P.lip,1.16));
  }
  const title="ISHIKAWADAI BLDG 3";
  label((a+b+.265)/2,d+.009,1.653,title,.028,P.ice,{kx:.974,gap:.002});
  label(b-.216,d+.009,1.568,"石川台3号館",.05,P.ice,{stroke:.074});
  // Vertical English line on the folded silver strip, read bottom-up.
  if(api.planeText && api.textWidth){
    const opts={kx:.926,gap:.003,stroke:.137,d0:.001,d1:.004};
    const start=1.485-api.textWidth(title,.036,opts);
    const plane={
      P:(s,t,k)=>west.pt(a+.134-t,d+.016+k,start+s),N:west.n,U:up,
      V:[west.n[1],-west.n[0],0]
    };
    api.planeText(m,plane,title,0,0,.036,opts,P.ice,P.metal);
  }
  const edge=(x,y,X,Y)=>{
    const mid=(x+X)*.5;
    const dx=(X-x),dy=(Y-y),r=.117/Math.hypot(dx,dy);
    const s=r*dy,t=-r*dx;
    const A=q(x,y,.118),B=q(X,Y,.118);
    m.quad([q(x,y,-.069),q(X,Y,-.069),B,A],null,rim);
    m.quad([A,B,q(X+s,Y+t,.118),q(x+s,y+t,.118)],up,tintBy(cap,.94+.052*Math.cos(mid*7+y*5)));
  };
  const points=[[.112,.007],[.112,1.028],[.112,2.014],[.112,3.124],[.112,4.252],[.112,5.28],[.112,6.263],[.112,7.116]];
  for(let j=1;j<=16;j++){
    const t=Math.PI*j/16;
    points.push([1.33-1.218*Math.cos(t),7.116+1.218*Math.sin(t)]);
  }
  points.push([2.548,6.262],[2.548,5.183],[1.655,5.183],[1.655,4.124],[1.655,3.145],[1.655,2.12],[1.655,1.024],[1.655,.007]);
  // A fan crossed the re-entrant bend in the planter and exposed
  // pavement through the soil. Follow each edge of the actual curb.
  for(let i=1;i<points.length;i++)edge(...points[i-1],...points[i]);
  const soil=(x,y)=>q(x,y,.095);
  const fill=(a,b,y,Y)=>{
    const nx=Math.ceil((b-a)/.39),ny=Math.ceil((Y-y)/.382);
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
      const s=a+(b-a)*i/nx,S=a+(b-a)*(i+1)/nx;
      const v=y+(Y-y)*j/ny,V=y+(Y-y)*(j+1)/ny;
      m.quad([soil(s,v),soil(S,v),soil(S,V),soil(s,V)],up,earth);
    }
  };
  fill(.113,1.654,.008,5.19);
  fill(.113,2.547,5.19,7.116);
  const rimPoint=(t,r)=>soil(1.33-r*Math.cos(t),7.116+r*Math.sin(t));
  for(let j=0;j<16;j++){
    const t=Math.PI*j/16,T=t+Math.PI/16;
    for(const r of [0,.4,.8])
      m.quad([rimPoint(t,r),rimPoint(t,r+.4),rimPoint(T,r+.4),rimPoint(T,r)],up,earth);
  }
  // Dry tufts on both sides of the placard. Add only a handful of
  // long seed stalks, leaving the walking route clear at the curb.
  const hay=[P.silver[0]*.81,P.silver[1]*.654,P.silver[2]*.443,.5];
  const grass=[P.silver[0]*.395,P.silver[1]*.492,P.silver[2]*.206,.5];
  let seed=262;
  const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  for(let i=0;i<84;i++){
    const a=rand()*Math.PI*2,top=i<20;
    const s=top?1.328+.87*Math.cos(a):.256+rand()*1.291;
    const d=top?7.106+.921*Math.sin(a):.309+rand()*5.656;
    if(s<.925 && d>2.01 && d<2.418)continue;
    const h=.065+.282*rand();
    for(let j=0;j<8;j++){
      const t=a+j*2.4,x=Math.cos(t),y=Math.sin(t);
      const size=h*(.42+.86*rand()),r=.225+.358*rand();
      const tip=q(s+size*x*r,d+size*y*r,.093+size);
      const c=rand()>.382?hay:grass;
      m.quadColors([q(s-.009*y,d+.009*x,.091),q(s+.005*y,d-.005*x,.091),tip,tip],up,[grass,grass,c,c]);
    }
  }
  // Fall leaf litter, a mix of dry and green ground cover, and the
  // curved segment of grating continuing from the north-wall channel.
  const leaf=[P.lip[0]*1.49,P.lip[1]*1.094,P.lip[2]*.632,.5];
  const darkLeaf=[P.lip[0]*.701,P.lip[1]*.842,P.lip[2]*.387,.5];
  for(let i=0;i<218;i++){
    const t=i*2.39996,dist=Math.sqrt((i+.31)/219);
    let u=1.315+1.084*Math.cos(t)*dist,v=7.129+1.019*Math.sin(t)*dist;
    if(i%3===1){u=.342+1.038*(.5+.5*Math.sin(t));v=.33+6.11*dist;}
    const h=.112+(i%5)*.012;
    const dx=.039*Math.sin(t),dy=.039*Math.cos(t);
    m.quad([q(u-dx,v-dy,h),q(u-dy*.62,v+dx*.62,h+.021),q(u+dx,v+dy,h+.027),
      q(u+dy*.53,v-dx*.53,h+.008)],up,tintBy(i%3?leaf:darkLeaf,.808+.229*Math.sin(i*17.97)));
  }
  const turn=(t,r,z)=>q(1.33-r*Math.cos(t),7.116+r*Math.sin(t),z);
  for(let j=0;j<24;j++){
    const t=j*Math.PI/24,T=t+Math.PI/24;
    for(const [r,R,col] of [[1.257,1.594,rim],[1.287,1.562,P.seal]]){
      const z=r<1.27?.024:.027;
      m.quad([turn(t,r,z),turn(T,r,z),turn(T,R,z),turn(t,R,z)],up,col);
    }
    for(let i=0;i<5;i++){
      const p=t+i*(T-t)/5;
      m.quad([turn(p,1.279,.031),turn(p+.006,1.279,.031),turn(p+.006,1.569,.031),turn(p,1.569,.031)],up,cap);
    }
  }
}

// IMG_0729 138.76. The north windows are visible through the upper
// west glazing. Project the three identifiable disks and the slotted
// diffusers onto a single ceiling. No inferred repeat of a fourth lamp.
export function threeHighRoom(m,F,P,api,night){
  const {band}=F;
  const {line}=approach(m,F,P,api);
  const S=exteriorPalette(night*.75);
  const lid=S.color(0xc4c3bc,.5),rim=S.color(0x92918b,.5),seal=S.color(0x514f4d,.5);
  const body=S.color(0xa6a59d,.5),floor=S.color(0x65605d,.5);
  band(.167,12.947,8.466,8.548,-13.997,-.057,lid);
  band(.167,12.947,4.372,4.523,-13.997,-.057,floor);
  band(.114,12.947,4.449,8.511,-14.196,-13.994,body);
  band(12.945,13.011,4.49,8.511,-14.001,-.056,body);
  for(const [x,d] of [[.693,-.727],[6.766,-.622],[12.919,-.619],[6.718,-13.825]]){
    band(x-.202,x+.19,4.517,8.472,d-.214,d+.332,tintBy(lid,.931));
  }
  const lamp=night>.123?[.953,.875,.724,.5]:tintBy(lid,1.21);
  if(api.addTube)for(const [x,d] of [[2.768,-3.058],[2.793,-6.612],[7.138,-6.431]]){
    line([x,d,8.446],[x,d,8.472],.213,seal,16);
    line([x,d,8.433],[x,d,8.451],.198,rim,16);
    line([x,d,8.426],[x,d,8.441],.163,lamp,16);
  }
  for(const [a,b] of [[2.213,3.937],[4.891,6.427]]){
    band(a-.023,b+.023,8.451,8.474,-2.382,-2.136,rim);
    for(let j=0;j<6;j++){
      const t=-2.346+j*.034;
      band(a,b,8.439,8.454,t,t+.018,seal);
    }
  }
  band(1.118,1.354,8.452,8.474,-7.431,-5.789,rim);
  for(let i=0;i<6;i++){
    const x=1.141+i*.033;
    band(x,x+.017,8.439,8.455,-7.412,-5.812,seal);
  }
  // Mild occlusion behind the head and light-catching blade edges.
  for(const d of [-3.93,-7.893,-11.81])band(.23,12.91,8.449,8.47,d,d+.022,tintBy(rim,1.091));
}
