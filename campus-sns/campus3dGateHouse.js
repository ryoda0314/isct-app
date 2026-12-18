// 正門守衛所・情報コーナー。See campus3dGatePlan for the photo fit.
// All of the timber, glass, sashwork and printed matter here is synthetic.
import { gateBody, gateToSite as site, gateSoffit as soffit, wing } from "./campus3dGatePlan.js";
import { up, wallFrame, tintBy } from "./campus3dEnvelope.js";
import { WHITE_METAL, LEAF_SOFFIT, CURTAIN, GLAZING, ROOF } from "./campus3dSunMaterials.js";

const swatch=(r,g,b,finish=1)=>[r/255,g/255,b/255,finish];
const ink=swatch(32,38,40), frame=swatch(49,55,56), seal=swatch(20,23,24);
const brushed=swatch(186,181,172,WHITE_METAL), glint=swatch(221,221,211,WHITE_METAL);
const pale=swatch(242,255,243,GLAZING), frost=swatch(208,229,219,GLAZING);
const clear=swatch(77,107,114,CURTAIN);
const lamp=(r,g,b,light)=>[r*light/255,g*light/255,b*light/255,.5];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const edgeNormal=(p,q)=>{
  const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1;
  return [dy/l,-dx/l,0];
};
const ridge=y=>[0,y];
const radial=([x,y],inset)=>[x*(1-inset/6.12),(y+3.79)*(1-inset/6.75)-3.79];

// Folded leaf with a rolled edge. Keep the lower board slightly recessed,
// leaving both a dark shadow gap and a separate light-catching outer return.
function roof(m,g,night) {
  const pt=(p,z)=>[site(p),g+soffit(p)+z];
  const rim=swatch(221,222,214,WHITE_METAL),top=swatch(208,212,206,ROOF);
  const wood=swatch(188+night*27,143+night*4,107-night*10,LEAF_SOFFIT);
  const section=[
    [.082,0,swatch(96,75,59,WHITE_METAL)], [.075,.027,swatch(139,131,120,WHITE_METAL)],
    [.066,.057,swatch(163,158,148,WHITE_METAL)],[.047,.089,swatch(201,199,189,WHITE_METAL)],
    [.014,.197,rim],[0,.263,glint],[0,.281,rim],[.042,.288,top]
  ];
  for(const sign of [-1,1]) {
    const turn=([x,y])=>[sign*x,y];
    const lip=wing.map(turn);
    const upper=lip.map(p=>radial(p,.042)), lower=lip.map(p=>radial(p,.082));
    const n0=site([0,0]), nx=site([sign*.199,.088]);
    const len=Math.hypot(nx[0]-n0[0],nx[1]-n0[1],1);
    const down=[(nx[0]-n0[0])/len,(nx[1]-n0[1])/len,-1/len];
    const normal=down.map(q=>-q);
    for(let j=0;j<lip.length-1;j++) {
      const a=lip[j],b=lip[j+1], p=lower[j],q=lower[j+1];
      const k=upper[j],l=upper[j+1];
      const edge=sign>0?edgeNormal(site(b),site(a)):edgeNormal(site(a),site(b));
      for(let i=1;i<section.length;i++) {
        const [x0,z0,t0]=section[i-1], [x1,z1,t1]=section[i];
        const n=Array.from(edge); n[2]=(x1-x0)/Math.max(.001,z1-z0);
        const h=Math.hypot(...n);
        m.quadColors([pt(radial(a,x0),z0),pt(radial(b,x0),z0),pt(radial(b,x1),z1),pt(radial(a,x1),z1)],
          n.map(t=>t/h),[t0,t0,[t1[0],t1[1],t1[2],t0[3]],[t1[0],t1[1],t1[2],t0[3]]]);
      }
      // Fans stay on one plane, stopping at the crease even on the two tips.
      const centre=[2.28*sign,-3.83];
      for(const [point,light] of [[centre,1.16+.32*night],[p,.923],[q,.923]])
        m.vert(site(point),g+soffit(point),down,tintBy(wood,light));
      for(const point of [centre,k,l])m.vert(site(point),g+soffit(point)+.288,normal,top);
    }
    const ends=[lower.at(-1)[1],lower[0][1]];
    const centre=[2.28*sign,-3.83];
    for(const [p,light] of [[centre,1.16+.32*night],[ridge(ends[0]),.923],[ridge(ends[1]),.923]])
      m.vert(site(p),g+soffit(p),down,tintBy(wood,light));
    for(const p of [centre,upper.at(-1),upper[0]])m.vert(site(p),g+soffit(p)+.288,normal,top);
    const line=ends.map(y=>[sign*.026,y]);
    m.quad([pt(ridge(ends[0]),-.015),pt(ridge(ends[1]),-.015),pt(line[1],-.015),pt(line[0],-.015)],down,swatch(91,65,45));
  }
}

// Full-width transom above the two lower bays. Mullions end at different
// elevations where the soffit cuts the glass. Side returns use a single seam.
const head=2.38;
function clerestory(m,glass,frame0,h1,h2,i) {
  const {pt,band,n,length:L}=frame0;
  const height=s=>h1+(h2-h1)*s/L;
  const pane=(s,t,low,high,d,color,mesh=m)=>{
    mesh.quad([pt(s,d,height(s)+low),pt(t,d,height(t)+low),
      pt(t,d,height(t)+high),pt(s,d,height(s)+high)],n,color);
  };
  const splits=i===0?3:i===1?2:2;
  glass.quad([pt(0,0,head),pt(L,0,head),pt(L,0,h2),pt(0,0,h1)],n,clear);
  pane(0,L,-.043,.002,.008,ink);
  for (let k=1;k<splits;k++) {
    const s=L*k/splits,top=height(s);
    if (i===1)continue;
    const bar=i===0?.012:.016;
    band(s-bar,s+bar,head+.03,top-.016,-.039,.009,frame);
  }
  band(-.018,L+.018,head-.045,head+.043,-.14,.065,frame);
  band(0,L,head+.039,head+.054,-.064,.069,brushed);
  band(0,L,head-.061,head-.039,-.11,.052,seal);
  band(-.04,.056,-.12,h1,-.118,.027,ink);
  band(.055,.076,head+.05,h1-.015,-.092,.018,frame);
}

function glazing(glass,w,s,t,lo,hi) {
  const {pt,n}=w;
  glass.quad([pt(s,-.022,lo),pt(t,-.022,lo),pt(t,-.022,hi),pt(s,-.022,hi)],n,clear);
}
function opal(w,s,t,lo,hi,night=0) {
  w.face(s,t,lo,hi,-.008,tintBy(pale,1-.28*night),tintBy(frost,1-.19*night));
  w.band(s+.002,s+.022,lo,hi,-.051,.007,frame);
  w.band(t-.023,t,lo,hi,-.048,.003,ink);
  w.band(s,t,lo,lo+.039,-.08,.005,brushed);
}

function information(glass,w,night) {
  const {band,length:L}=w;
  const left=.385,right=1.794;
  opal(w,.035,left,0,head-.045,night);
  opal(w,right,L-.042,0,head-.045,night);
  band(left-.06,left+.014,0,head-.038,-.135,.037,frame);
  band(right-.014,right+.046,0,head-.038,-.138,.037,frame);
  band(left,right,head-.105,head-.045,-.146,.028,ink);
  // Recessed clear door and its steel kick plate.
  glazing(glass,w,left,right,.052,head-.102);
  band(left+.02,right-.02,.044,.135,-.114,-.008,glint);
  band(left+.045,left+.076,.118,head-.102,-.08,-.005,brushed);
  band(right-.073,right-.042,.118,head-.102,-.08,-.005,brushed);
  band(left-.019,right+.024,.026,.049,-.27,.074,brushed);
  band(left+.05,right-.05,1.015,1.024,-.025,-.008,brushed);
  for(let j=0;j<6;j++) {
    const x=left+.18+j*.204;
    w.face(x,x+.027,1.12,1.147,-.002,glint);
  }
  const x=right-.41;
  w.face(x,x+.31,.845,1.08,-.035,swatch(234,227,204));
  w.face(x+.021,x+.237,1.01,1.03,-.033,ink);
  w.face(x+.032,x+.282,.942,.951,-.033,frame);
  w.face(x+.079,x+.242,.901,.913,-.033,frame);
}

function service(m,glass,w,night) {
  const {band,face,pt,n,length:L}=w;
  // Brushed stainless apron. A soft vertical variation catches the metal
  // at low incidence, in addition to the geometric folded returns.
  const shade=swatch(131,126,120,WHITE_METAL);
  const tones=[.12,.31,.64,.76,.62,.49,.64,.31,.24,.14,.28,.4,.21];
  for(let j=0;j<tones.length-1;j++) {
    const x=.041+(L-.083)*j/(tones.length-1),y=x+(L-.083)/(tones.length-1)+.0003;
    const a=mix(shade,glint,tones[j]),b=mix(shade,glint,tones[j+1]);
    m.quadColors([pt(x,.027,.034),pt(y,.027,.034),pt(y,.027,.94),pt(x,.027,.94)],n,
      [tintBy(a,.91),tintBy(b,.91),b,a]);
  }
  band(0,L,.887,.965,-.48,.072,brushed);
  band(.024,L-.024,.962,.975,-.42,.081,glint);
  band(.028,L-.03,.023,.075,-.148,.037,shade);
  band(.028,L-.03,1.31,1.378,-.184,.061,brushed);
  band(.039,L-.03,1.362,1.381,-.192,.065,glint);
  glazing(glass,w,.036,L-.035,.975,1.341);
  for(const s of [.038,L*.48,L-.065])band(s,s+.033,.975,1.32,-.052,.004,brushed);
  for(let i=0;i<2;i++)opal(w,i*.5*L+.026,(i+1)*.5*L-.013,1.368,head-.048,night);
  band(L*.5-.018,L*.5+.026,1.365,head-.041,-.053,.016,frame);
  for(const [s,size,h] of [[.468,.29,.159],[1.17,.27,.204],[1.91,.39,.291],[2.47,.302,.143]]) {
    face(s-.009,s+size+.011,1.374,1.395+h,.022,frame);
    face(s,s+size,1.387,1.384+h,.024,swatch(228,230,208));
    for(let j=0;j<3;j++) face(s+.03,s+size*(j===1?.69:.92),1.391+h*(.21+j*.22),1.405+h*(.21+j*.22),.026,
      j===2?swatch(57,106,111):frame);
  }
  band(L-.337,L-.147,1.006,1.257,-.092,-.049,swatch(178,76,69));
  face(L-.28,L-.196,1.113,1.204,-.046,glint);
  face(L-.303,L-.174,1.06,1.075,-.046,glint);
}

// Only the visible display and low fittings. No conjectural room plan.
function display(m,g,night,door,desk) {
  const back=swatch(86,72,60),stile=swatch(171,120,75,WHITE_METAL);
  const {band,face,lip}=door;
  const light=lamp(254,201,133,.64+night*.31);
  band(-.5,3.69,.03,2.47,-2.93,-2.81,back);
  band(-.54,3.7,2.39,2.48,-2.83,-2.61,stile);
  band(-.53,3.65,2.41,2.47,-2.61,-2.55,light);
  for(let i=0;i<34;i++) {
    const x=-.46+i*.122;
    band(x,x+.063,.068,2.413,-2.81,-2.676,tintBy(stile,.87+(i*13%23)*.009));
  }
  band(.03,2.58,.08,.743,-2.212,-1.732,frame);
  band(.01,2.61,.74,.789,-2.253,-1.721,brushed);
  // Three tilted rows of leaflets in the visitor information display.
  const book=[swatch(239,230,210),swatch(102,132,150),swatch(163,76,53),swatch(200,175,129)];
  for(let j=0;j<3;j++) {
    const z=.79+.201*j, b=-1.802-.117*j;
    band(.116,2.48,z,z+.023,b-.189,b+.028,frame);
    for(let i=0;i<9;i++) {
      const x=.169+i*.254;
      lip(x,x+.226,z+.015,z+.257,b,b-.085,book[(i+2*j)%book.length]);
      lip(x+.015,x+.131,z+.183,z+.225,b-.05,b-.068,book[(i+2*j+1)%book.length]);
    }
    face(.116,2.48,z+.003,z+.043,b+.027,brushed);
  }
  desk.band(-.02,3.37,.12,1.73,-2.02,-1.88,back);
  desk.band(-.02,3.32,1.71,1.776,-2.03,-1.78,stile);
  desk.band(.24,3.15,.061,.943,-1.4,-.23,ink);
  for(const [x,b] of [[.41,-.98],[1.18,-1.11],[1.79,-.83],[2.78,-.825]]) {
    desk.band(x,x+.235,.943,1.11,b-.1,b,swatch(217,215,201));
    desk.band(x+.018,x+.178,1.11,1.26,b-.041,b-.008,frame);
  }
}

// The return toward Taki Plaza has a narrow clerestory over unpainted
// concrete, clearly visible on the reverse shot IMG_0406 at 40.25 s.
function rearPanels(w) {
  const {length:L,band,face}=w;
  const cement=swatch(200,198,191), joint=swatch(155,151,143);
  const count=Math.round(L/.89);
  for(let j=0;j<count;j++) {
    const a=L*j/count,b=L*(j+1)/count;
    face(a,b,-.082,head,.007,joint);
    face(a+.004,b-.005,-.049,head-.047,.011,tintBy(cement,.975+(j*7%5)*.009),cement);
    for(const x of [a+.176,b-.176])for(const z of [.28,.87,1.46,2.05]) {
      const y=.019;
      face(x-y,x+y,z-y,z+y,.019,swatch(126,123,118));
      face(x-y,x+y,z-y,z-.012,.021,swatch(213,209,201));
    }
  }
  band(.01,L-.02,.018,.154,-.013,.031,swatch(168,166,158));
  band(-.014,L+.014,head-.086,head-.041,-.094,.063,ink);
}

// Recessed outdoor unit seen at IMG_0382 24.42s. Fan and protective
// grille are real layers behind the low parapet.
function serviceReturn(m,g,ring) {
  const w=wallFrame(m,ring[0],ring[1],-1,g);
  const {length:L,band,face,pt,n}=w;
  const stone=swatch(176,174,167);
  band(-.025,L+.033,-.13,.091,-1.72,.044,stone);
  for(const j of [0,L-.042])band(j,j+.042,.09,1.115,-1.69,.005,stone);
  band(-.01,L+.019,1.113,1.149,-1.708,.02,brushed);
  band(.065,L-.064,.101,.854,-.62,-.127,swatch(215,212,197));
  face(.102,.61,.169,.744,-.103,frame);
  const cx=.358,cz=.456;
  for(let i=0;i<24;i++) {
    const v=(k,r)=>pt(cx+r*Math.cos(k*Math.PI/12),-.091,cz+r*Math.sin(k*Math.PI/12));
    m.quad([v(i,.099),v(i+1,.099),v(i+1,.247),v(i,.247)],n,i%4===0?frame:seal);
  }
  for(let j=0;j<17;j++) {
    const z=.178+.035*j;
    face(.098,.619,z,z+.011,-.084,brushed);
  }
  for(let j=0;j<11;j++)face(.119+.044*j,.126+.044*j,.171,.75,-.082,brushed);
}

export function gateHouse(m,piece,g,{glassy,districtNight:night=0},corners) {
  if(piece==="leaf")return roof(m,g,night);
  if(piece==="return")return serviceReturn(m,g,corners);
  const ring=gateBody.map(site);
  m.polygon([ring],g+.039,up,swatch(169,156,140));
  const walls=ring.map((a,i)=>{
    const j=(i+1)%ring.length,b=ring[j],w=wallFrame(m,a,b,1,g),L=w.length;
    const h1=soffit(gateBody[i]), h2=soffit(gateBody[j]);
    w.band(0,L,-.43,.04,-.093,.012,frame);
    clerestory(m,glassy,w,h1,h2,i);
    if(i===0)information(glassy,w,night);
    else if(i===1)service(m,glassy,w,night);
    else if(i>=3 && i<=5)rearPanels(w);
    else {
      const n=L>3.64?3:2;
      for(let k=0;k<n;k++)opal(w,.039+(L-.079)*k/n,.038+(L-.079)*(k+1)/n,.035,head-.046,night);
    }
    // Box columns inside the glazing, with a visible reveal.
    w.band(.018,.161,.05,h1-.015,-.245,-.11,frame);
    return w;
  });
  display(m,g,night,walls[0],walls[1]);
}
