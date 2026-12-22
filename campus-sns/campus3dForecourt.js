// Public square at Ookayama. S__47104004, 06 and 20–23, IMG_0719 at
// 11–20 and 40–50 s. Heights of the doors and machines follow the original
// measured groups. Flowers, shutters and the contents of the cases vary.
import { wallFrame, tintBy, ringDirection } from "./campus3dEnvelope.js";
import { objectFrame } from "./campus3dJoinery.js";
import { GLAZING, IVY } from "./campus3dSunMaterials.js";

const color = (night) => (r,g,b,k=1) => tintBy([r/255,g/255,b/255,k],1-.696*night);

// A schematic bus timetable and coloured neighbourhood blocks at the
// scale of the plaza board. No reproduced timetable or raster graphics.
export function streetDirectory(m,at,n,afterDark) {
  const p=color(afterDark?.9:0);
  const fill=(x,y,u,v,d,c)=>m.quad([at(x,y,d),at(u,y,d),at(u,v,d),at(x,v,d)],n,c);
  const frame=p(61,51,45),ink=p(73,83,83),teal=p(22,132,115);
  fill(-.041,-.041,1.842,1.14,.005,frame);
  fill(.013,.029,1.788,1.052,.012,p(224,225,208));
  fill(.014,.884,1.781,1.032,.017,teal);
  for(let k=0;k<3;k++) {
    const x=1.026+k*.251;
    fill(x,.077,x+.219,.837,.021,p(243,243,236));
    fill(x,.732,x+.219,.829,.024,ink);
    for(let i=0;i<15;i++)fill(x+.015,.117+i*.039,x+.204,.124+i*.039,.025,i%4?ink:teal);
  }
  const plots=[p(161,188,167),p(210,185,144),p(186,173,155),p(167,191,194)];
  for(let j=0;j<5;j++)for(let k=0;k<6;k++) {
    const x=.047+.149*k,y=.081+j*.155;
    fill(x,y,x+.125,y+.127,.021,plots[(k+3*j*j)%4]);
  }
  fill(.537,.418,.822,.524,.029,teal);
  fill(.46,.43,.519,.49,.031,p(201,62,45));
  fill(-.052,1.145,1.85,1.192,.068,frame);
}

// Four separate timbers on narrow steel rails. The ring is made from
// straight tapered pieces so both the back and the fascia meet at each
// mitre, even on the slight slope down towards the hospital entrance.
export function treeBench(m,xy,gs,wood,offset,beam,notice=false) {
  const ring=xy.slice(0,-1);
  const loop=d=>{
    const p=offset(ring,ring.map(()=>d));
    return [...p,p[0]];
  };
  const board=(inside,outside,z,h,gain)=>{
    const top=tintBy(wood,gain),side=tintBy(top,.79);
    m.prism(loop(outside),loop(inside),gs.map(t=>t+z),gs.map(t=>t+z+h),
      {top,side,bottom:tintBy(side,.68)},{bottom:true,caps:false});
  };
  // S__47104023, facing end. Three boards on the seat, two courses
  // on the back. Repeat the visible fastening pattern on the far sides.
  for(let k=0;k<3;k++)board(-.226+.154*k,-.085+.154*k,.381,.045,.77-.044*k);
  board(-.211,-.169,.527,.112,.64);
  board(-.241,-.199,.66,.115,.712);
  board(-.387,-.345,-.031,.06,.63);
  const steel=tintBy(wood,.261),bolt=tintBy(wood,1.62);
  for(let i=0;i<ring.length;i++) {
    const p=ring[i],q=xy[i+1];
    const x=q[0]-p[0],y=q[1]-p[1],L=Math.hypot(x,y);
    if(L<.36)continue;
    const pt=(u,v,z)=>[[p[0]+u*x+y*v/L,p[1]+u*y-x*v/L],gs[i]*(1-u)+gs[i+1]*u+z];
    const outer=[y/L,-x/L,0];
    for(const d of [-.15,.144])beam(m,pt(.007,d,.348),pt(.993,d,.348),.054,steel);
    for(const s of [.134,.866]) {
      beam(m,pt(s,-.255,.785),pt(s,-.16,.349),.035,steel);
      beam(m,pt(s,-.161,.346),pt(s,.151,.346),.066,steel);
      beam(m,pt(s,-.096,.358),pt(s,.021,-.01),.058,steel);
      beam(m,pt(s,-.168,.028),pt(s,.159,.028),.057,steel);
      for(const [v,z] of [[-.166,.583],[-.196,.718]])for(const h of [z-.029,z+.029])
        m.quad([pt(s-.006,v,h),pt(s,v,h-.008),pt(s+.006,v,h),pt(s,v,h+.008)],outer,bolt);
      for(let k=0;k<3;k++){
        const v=-.156+.154*k;
        m.quad([pt(s-.006,v,.429),pt(s,v-.008,.429),pt(s+.006,v,.429),pt(s,v+.008,.429)],[0,0,1],bolt);
      }
    }
  }
  const centre=[0,1].map(j=>ring.reduce((v,p)=>v+p[j],0)/ring.length);
  const ground=ring.reduce((v,_,i)=>v+gs[i],0)/ring.length;
  // Tree supports are partly occluded. S__47104021–22 show the pale
  // notice behind the first bench, but its wording cannot be resolved.
  const g=objectFrame(m,ground,centre,Math.atan2(ring[1][1]-ring[0][1],ring[1][0]-ring[0][0]));
  for(const a of [.38,2.47,4.57]){
    const p=g.at(0,0,0,a);
    p.tube([0,-.619,-.02],[0,-.268,.98],.048,steel,tintBy(wood,.66));
    p.tube([0,-.302,.874],[0,-.204,.874],.041,steel);
  }
  if(notice){
    const panel=g.at(.5,0,0);
    panel.box(-.39,-.043,-.738,-.708,.72,1.015,steel);
    panel.plane(-.375,-.058,-.741,.735,1.00,tintBy(wood,1.85));
    const print=tintBy([wood[0]*.61,wood[1]*1.16,wood[2]*1.65,wood[3]],.94);
    for(const z of [.821,.857,.894,.953])
      panel.plane(-.344,z===.953?-.144:-.092,-.744,z,z+.012,print);
  }
}

function planter(m,ring,g,f,night) {
  const p=color(night),stone=p(110,111,101);
  const n=ringDirection(ring),wall=i=>wallFrame(m,ring[i],ring[(i+1)%4],n,g);
  if(f.stationPot==="case") {
    for(let i=0;i<4;i++) {
      const {band,face,length}=wall(i);
      face(0,length,-.032,.5,.013,tintBy(stone,.51),tintBy(stone,1.048));
      band(-.039,length+.039,.454,.527,-.032,.042,stone);
      band(0,length,.049,.084,-.018,.018,tintBy(stone,.66));
    }
    return;
  }
  const leaf=[[78,114,48],[98,127,49],[124,143,67],[83,105,40],[91,121,59]];
  const colors=[[225,184,69],[235,232,218],[168,71,93]];
  const width=wall(0).length, depth=wall(1).length;
  const {pt,band}=wallFrame(m,ring[0],ring[1],-n,g);
  let seed=(Math.round(ring[0][0]*31)+19)>>>0;
  const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  band(0,width,.547,.553,0,depth,p(75,71,47));
  for(let k=0;k<54;k++) {
    const x=width*rand(),y=depth*rand(),h=.631+.155*rand();
    const a=rand()*6.283,rad=.058+.108*rand();
    const c=p(...leaf[Math.floor(rand()*leaf.length)],(IVY+4)/255);
    const top=pt(x,y,h+.023);
    for(let i=0;i<4;i++){
      const point=j=>pt(x+Math.cos(a+j*Math.PI/2)*rad,y+Math.sin(a+j*Math.PI/2)*rad,.54);
      const normal=[Math.sin(a+i*Math.PI/2)*.8,Math.cos(a+i*Math.PI/2)*.8,.6];
      const b=tintBy(c,.715+.278*rand());
      for(const [q,z] of [point(i),point(i+1)])m.vert(q,z,normal,b);
      m.vert(top[0],top[1],normal,c);
    }
    if(k%3===1) {
      const col=p(...colors[k%4===1?1:k%4===2?2:0]);
      const at=(t,z)=>pt(x+.036*Math.cos(t+a),y+.036*Math.sin(t+a),h+z);
      m.quad([at(0,.037),at(1.571,.049),at(3.14,.053),at(4.71,.012)],null,col);
    }
  }
}

function plazaLamp(m,ring,g,night) {
  const p=color(night),w=wallFrame(m,ring[0],ring[1],-1,g),dark=p(62,43,35);
  const {band}=w;
  band(-.066,.205,-.06,.14,-.059,.192,p(97,98,89));
  band(-.03,.167,.097,.903,-.027,.155,dark);
  band(-.018,.153,5.373,5.421,-.021,.154,dark);
  band(.07,.615,4.946,5.029,.034,.095,dark);
  band(.065,.182,4.814,5.171,-.028,.16,dark);
  band(.465,1.157,4.957,5.071,-.095,.231,dark);
  band(.491,1.135,4.934,4.958,-.073,.211,p(172,170,163));
  band(.527,1.09,4.918,4.935,-.055,.19,night>.15?[1,.866,.611,.5]:p(207,213,201));
}

// Sides of the fair-faced concrete station police box. White formwork
// panels are punctuated by a sparse grid of recessed form-tie holes.
function formwork(m,w,high,p) {
  const {face,length:L,band,pt}=w;
  const joint=p(182,183,177),tie=p(126,128,123);
  const nx=Math.max(1,Math.round(L/1.58));
  face(0,L,.022,high,.008,p(197,198,193),p(236,235,227));
  for(let i=0;i<=nx;i++) {
    const x=L*i/nx;
    face(x,x+.01,.05,high,.014,joint);
  }
  for(let j=0;j<7;j++) {
    const lo=.063+j*1.197;
    face(0,L,lo,lo+.012,.018,joint);
    for(let i=0;i<2*nx;i++){
      const x=L*(i+.5)/(nx*2);
      for(const h of [lo+.257,lo+.925]) {
        m.quad([pt(x-.025,.02,h),pt(x,.02,h-.023),pt(x+.025,.02,h),pt(x,.02,h+.023)],w.n,tie);
      }
    }
  }
  band(-.012,L+.012,high-.032,high+.042,-.141,.032,p(204,207,202));
  band(.005,L-.005,-.17,.12,.001,.034,p(131,132,124));
}

function sash(w,x,y,z,h,curtain,p,slide=false,grille=false) {
  const {face,band}=w;
  const steel=p(164,163,154),seal=p(67,70,69);
  const side=y-x,n=Math.max(1,Math.round(side/(curtain?.52:.88)));
  face(x-.04,y+.043,z-.038,h+.043,.043,seal);
  for(let i=0;i<n;i++) {
    const a=x+side*i/n,b=x+side*(i+1)/n;
    const d=.077+.014*(i%2);
    const glass=curtain?p(166,184,178,GLAZING):p(99,110,109,GLAZING);
    face(a+.021,b-.019,z+.016,h-.026,d,tintBy(glass,.44),tintBy(glass,1.28));
    if(curtain)for(let k=0;k<5;k++) {
      const u=a+.035+(k+.18)*(b-a-.071)/5;
      face(u,u+.028,z+.094,h-.051,d+.005,p(121,136,133),p(179,186,181));
    }
    if(grille)for(let k=0;k<8;k++) {
      const u=a+.027+(k+.4)*(b-a-.056)/8;
      band(u,u+.017,z+.016,h-.031,.099,.116,steel,false);
    }
    if(slide) {
      face(a+.025,b-.025,z+.023,z+.783,d+.009,p(177,172,159),p(211,207,193));
      band(b-.119,b-.058,z+.878,z+1.358,.107,.155,seal);
    }
    band(a-.016,a+.021,z,h,.047,.099,steel);
  }
  band(y-.021,y+.016,z,h,.047,.099,steel);
  for(const a of [z,h])band(x-.03,y+.03,a-.027,a+.027,.046,.127,steel);
}

function koban(m,ring,g,night) {
  const p=color(night);
  const edge=i=>wallFrame(m,ring[i],ring[(i+1)%ring.length],1,g);
  for(let i=0;i<ring.length;i++)formwork(m,edge(i),8.4,p);
  const west=edge(3),south=edge(4);
  sash(west,1.614,2.925,.88,2.516,false,p,false,true);
  sash(west,3.493,5.611,.041,2.281,false,p,true);
  sash(west,3.789,4.485,6.792,7.51,false,p);
  sash(edge(1),.591,3.608,4.138,5.654,true,p);
  sash(south,.043,3.991,.78,2.292,false,p);
  sash(south,.057,1.797,3.789,5.653,true,p);
  sash(edge(5),.451,2.594,.903,2.203,false,p);
  sash(edge(5),2.754,3.778,.895,2.161,false,p,false,true);
  const white=p(230,228,219), trim=p(115,108,99);
  // Slightly projecting header wraps around the corner up to the bay.
  for(const [w,lo,hi,d] of [[west,3.274,5.77,.156],[south,-.168,4.554,.133]]){
    w.band(lo,hi,2.293,3.694,-.01,d,white);
    w.band(lo,hi,2.263,2.32,-.014,d+.056,trim);
    for(const z of [2.415,3.59])w.face(lo,hi,z,z+.013,d+.007,p(174,178,171));
  }
  west.band(3.283,5.712,2.253,2.323,.092,.937,white);
  west.band(3.292,5.693,2.226,2.256,.918,.95,trim);
  south.band(-.064,1.827,3.695,3.765,-.118,.128,p(149,151,144));
  // return of the corner sash
  south.band(-.072,.031,.013,2.291,-.139,.114,trim);
  const small=edge(2);
  sash(small,.396,.916,6.83,7.493,false,p);
}

function bay(m,ring,g,night) {
  const p=color(night);
  for(const i of [0,2,3]) {
    const w=wallFrame(m,ring[i],ring[(i+1)%4],1,g);
    sash(w,.023,w.length-.026,3.814,5.642,true,p);
    for(const h of [3.749,5.651])w.band(-.027,w.length+.026,h,h+.064,-.113,.143,p(163,166,163));
  }
}

function drinks(m,ring,g,f,night) {
  const w=wallFrame(m,ring[1],ring[2],1,g),p=color(night);
  const {face,band,length:L}=w;
  const shell=p(229,229,219),al=p(165,163,151),dark=p(42,44,48);
  const id=Number(f.id.slice(-1));
  const accent=[null,[25,108,144],[56,117,89],[44,81,134],[172,35,25],[215,61,21]][id];
  const label=p(...accent);
  const glow=(r,g,b)=>[r/255,g/255,b/255,.5];
  const drinks=[[63,123,158],[173,44,33],[101,144,69],[224,173,58],[227,229,214],
    [82,111,73],[219,119,30],[61,71,92],[189,209,200],[110,58,34]];
  face(-.004,L+.004,.008,1.832,.008,al,shell);
  band(.015,L-.017,.112,.845,.011,.042,id>3?label:shell);
  band(.036,L-.032,.94,1.753,.005,.077,al);
  face(.055,L-.049,.991,1.738,.082,glow(179,184,176),glow(244,244,237));
  for(let j=0;j<3;j++) {
    const z=1.01+.23*j;
    const spacing=(L-.128)/10;
    for(let k=0;k<10;k++) {
      const x=.064+spacing*k, sz=k%3===1?.105:.151;
      const col=glow(...drinks[(id*7+2*j+Math.floor(k*.86))%drinks.length]);
      face(x+.012,x+spacing-.012,z+.034,z+.034+sz,.094,col);
      face(x+.02,x+spacing-.02,z+.069,z+.092,.102,glow(231,230,212));
      if(sz>.12)face(x+.028,x+spacing-.029,z+.181,z+.205,.092,col);
      face(x+.027,x+spacing-.026,z+.001,z+.021,.107,glow(23,89,143));
    }
    face(.063,L-.052,z-.019,z+.03,.097,glow(215,221,221));
  }
  face(.009,L-.011,.843,.926,.049,label);
  band(.644,L-.062,.486,.808,.043,.084,dark);
  face(.689,L-.118,.688,.778,.088,glow(144,195,160));
  band(.687,.812,.554,.612,.083,.105,al);
  face(.135,.602,.516,.779,.052,label);
  face(.143,.533,.657,.689,.058,shell);
  band(.123,L-.128,.19,.393,.043,.071,dark);
  face(.159,L-.17,.222,.368,.082,p(89,89,87),dark);
  const s=wallFrame(m,ring[0],ring[1],1,g);
  s.face(.025,s.length-.025,.126,1.764,.036,shell);
  s.face(.026,s.length-.024,.143,.262,.052,label);
  for(let i=0;i<8;i++)s.face(.082,.73,.285+i*.033,.301+i*.033,.053,al);
  for(let j=0;j<3;j++) {
    const x=.105+.176*j;
    s.face(x,x+.117,.87+.236*Math.sin(id+j),1.207+.171*Math.cos(j),.063,label);
  }
}

export function forecourtDetail(m,f,ring,g,night) {
  if(f.stationBox)koban(m,ring,g,night);
  if(f.stationBay)bay(m,ring,g,night);
  if(f.stationPot)planter(m,ring,g,f,night);
  if(f.stationLamp)plazaLamp(m,ring,g,night);
  if(f.stationDrinks)drinks(m,ring,g,f,night);
}
