// 本館玄関。下段の御影石の床を高さ 0 とする。IMG_1380 63.287/84.5、
// IMG_1381 867.8/883–892 の照合と推定範囲は foyer-observations.md。
import {foyerPoint,foyerLocal,exhibit,portal,entranceHinges} from "./campus3dHonkanFoyerPlan.js";
import {foyerClock} from "./campus3dHonkanClock.js";
import {honkanLeaf} from "./campus3dHonkanLeaf.js";
import {addHallScreen} from "./campus3dHonkanSlider.js";
import {addFoyerSides} from "./campus3dHonkanVestibule.js";
import {toXY} from "./campus3dFeatures.js";

export function foyerReplacement(f,it){ return f.foyer && !!it.foyerStyle; }

const shade=(c,k)=>[c[0]*k,c[1]*k,c[2]*k,c[3]];
const up=[0,0,1], down=[0,0,-1];
const north=[.134036,.990976,0], south=[-.134036,-.990976,0];
const tau=Math.PI*2;

// One solid and one glass pane per opening. The west pair stays shut
// until approached. In a cut model without the moving door layer show
// the same leaves at rest.
function entranceLeaves(G,f,doors){
  const {m,glassy,T,P}=G;
  const base=P(0,0,0)[1];
  for(const it of f.items){
    if(it.foyerStyle!=="leaf")continue;
    if(doors && it.entranceLeaf<2){
      if(it.entranceLeaf===0){
        const {half,depth}=entranceHinges,x=portal.axes[0];
        doors.push({kind:"room",hardware:"honkanWestPortal",glazed:true,off:0,width:2*half,
          a:foyerPoint(x+half,depth),b:foyerPoint(x-half,depth),n:south.slice(0,2),
          z0:base+it.z0,z1:base+it.z1});
      }
      continue;
    }
    const [a,b,c,d]=it.coords.map(toXY);
    const mid=(p,q)=>[(p[0]+q[0])*.5,(p[1]+q[1])*.5];
    const notice=it.entranceLeaf===5?2:it.entranceLeaf===4 || it.entranceLeaf<2?1:0;
    honkanLeaf(m,glassy,mid(a,d),mid(b,c),base+it.z0,base+it.z1,T,notice);
  }
}

function fittings(M,base,T,cutTop){
  const {m,glassy}=M;
  const P=(x,y,z)=>[foyerPoint(x,y),base+z];
  const box=(x,y,w,d,z,h,c)=>{
    if(base+z>=cutTop || h<=z)return;
    const a=P(x,y,z),b=P(x+w,y,z),e=P(x+w,y+d,z),f=P(x,y+d,z);
    const l=[a,b,e,f],r=l.map(([q])=>[q,Math.min(cutTop,base+h)]);
    m.quad(l,down,shade(c,.78));m.quad(r,up,c);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      m.quad([l[i],l[j],r[j],r[i]],null,shade(c,[.95,.82,.96,.87][i]));
    }
  };
  const disc=(x,y,z,r,col)=>{
    const v=i=>P(x+r*Math.cos(tau*i/12),y+r*Math.sin(tau*i/12),z);
    for(let i=1;i<11;i+=2)m.quad([v(0),v(i),v(i+1),v(i+2)],down,col);
  };
  // Half-round opal shades, stepped bronze covers and open lower rings.
  const sconce=(x,y,z,dx,dy,k=1)=>{
    if(base+z+.3>cutTop)return;
    const v=(a,r,h)=>P(x+k*r*(dx*Math.cos(a)+dy*Math.sin(a)),
      y+k*r*(dy*Math.cos(a)-dx*Math.sin(a)),z+h*k);
    const rim=[[-.266,.167,"#443626"],[-.236,.203,"#8d7655"],[-.217,.184,"#52402d"],
      [-.193,.183,"#fff6c5"],[.136,.184,"#493a28"],[.152,.195,"#8c7450"],
      [.179,.205,"#44382c"],[.186,.225,"#685844"],[.208,.234,"#382e25"],
      [.229,.259,"#8c7961"],[.258,.26]];
    for(let i=0;i<12;i++){
      const a=(i/12-.5)*Math.PI,b=a+Math.PI/12;
      for(let j=1;j<rim.length;j++){
        const [lo,r,c]=rim[j-1],[hi,s]=rim[j];
        m.quad([v(a,r,lo),v(b,r,lo),v(b,s,hi),v(a,s,hi)],null,
          shade(T(c),.87+.125*Math.cos(a+.27)));
      }
      m.quad([v(a,.167,-.266),v(b,.167,-.266),v(b,.111,-.266),v(a,.111,-.266)],down,T("#443729"));
      if(i%2===0){
        const d=b+Math.PI/12;
        m.quad([v(a,.111,-.266),v(b,.111,-.266),v(d,.111,-.266),v(a,0,-.266)],down,T("#fff1bd"));
        m.quad([v(a,.26,.258),v(b,.26,.258),v(d,.26,.258),v(a,0,.258)],up,T("#6f604e"));
      }
    }
  };
  return {m,glassy,P,T,box,disc,sconce,cut:cutTop-base};
}

function entrance(G,f,doors){
  const {box,T,m,P,sconce,cut}=G;
  const dark=T("#332f2c"),silver=T("#a79983"),chalk=T("#eee7d5");
  entranceLeaves(G,f,doors);
  const survey=f.fittedPortal,frame=survey?portal:
    {leaf:2.65,rail:.083,arch:.9,top:3.584,lamp:3.99,sill:6.174,offset:.433,width:.54,head:6.699};
  const {leaf,rail,sill,offset,width,head}=frame,spring=frame.top-frame.arch;
  for(const x of portal.axes){
    // The rise of the arch is not the full height of the fanlight.
    // 59.085: the four narrow stiles extend below the start of the curve.
    for(let i=0;i<20 && cut>spring;i++){
      const a=i*Math.PI/20,b=a+Math.PI/20;
      const v=(a,r,y=5.353)=>P(x+Math.cos(a)*r,y,spring+r*Math.sin(a));
      m.quad([v(a,.883),v(b,.883),v(b,.96),v(a,.96)],south,dark);
      m.quad([v(a,.883),v(b,.883),v(b,.883,5.486),v(a,.883,5.486)],null,T("#544e4a"));
      if(survey){
        const at=(angle,z)=>P(x+Math.cos(angle)*.885,5.447,z);
        m.quad([at(a,leaf+rail-.015),at(b,leaf+rail-.015),v(b,.885,5.447),v(a,.885,5.447)],south,T("#d5e4ed"));
      }
    }
    if(survey){
      for(const r of [-.6,-.2,.2,.6]){
        const z=spring+.894*Math.sqrt(1-r*r);
        box(x+.896*r-.022,5.382,.044,.069,leaf+rail-.006,z,dark);
        box(x+.896*r-.023,5.378,.009,.005,leaf+rail,z,shade(silver,.63));
      }
      // Small internally illuminated sign over each pair of leaves.
      const h=leaf+.055;
      box(x-.088,5.313,.176,.057,h,h+.151,T("#c6b698"));
      box(x-.078,5.307,.156,.009,h+.009,h+.142,T("#6fb66c"));
      box(x-.043,5.304,.067,.005,h+.025,h+.122,T("#eff9dc"));
      for(const a of [-.89,.89])box(x+a-.021,5.363,.042,.078,leaf,spring,dark);
    }
    for(const side of [-1,1])box(x+side*.933-.03,5.351,.06,.162,0,spring+.006,dark);
    box(x-.92,5.344,1.84,.12,leaf,leaf+rail,dark);
    box(x-.92,5.345,1.84,.154,.008,.021,silver);
    if(!f.items.some(it=>it.foyerStyle==="threshold")){
      for(let i=0;i<37;i++)box(x-.792+i*.043,4.13,.009,1.21,.02,.024,T("#555452"));
    }
  }
  for(const it of f.items){
    if(it.foyerStyle!=="threshold")continue;
    const [[l,k],,[r,y]]=it.coords.map(q=>foyerLocal(toXY(q)));
    const black=T("#393739");
    box(l,y,r-l,k-y,.002,.020,black);
    const grooves=Math.round((r-l)/.024);
    for(let i=0;i<grooves;i++){
      const s=l+(r-l)*(i+.5)/grooves;
      box(s-.006,y+.013,.012,k-y-.026,.020,.022,T("#48474b"));
    }
  }
  for(const s of [-1,1]){
    sconce(1.76*s,5.38,frame.lamp,0,-1,survey?1.21:1);
    // The balcony parapet crosses the outer side of this pier. Both lights
    // face into the void, on the 4.81 m return visible in IMG_1380 63.287.
    sconce(4.81*s,-.37,4.86,-s,0);
    if(cut>6){
      const r=width/2,curve=survey?.126:.10,shoulder=head-curve;
      for(const x of portal.axes){
        const cx=x+s*offset;
        box(cx-r-.043,5.366,width+.086,.194,sill-.057,sill,silver);
        for(const j of [-1,1])box(cx+j*(r-.015)-.022,5.38,.044,.17,sill,shoulder+.002,dark);
        if(cut>head-.01)for(let j=0;j<12;j++){
          const v=(i,d,h)=>P(cx+Math.cos(i*Math.PI/12)*d,5.399,shoulder+Math.sin(i*Math.PI/12)*h);
          m.quad([v(j,r+.006,curve),v(j+1,r+.006,curve),v(j+1,r-.036,curve-.039),v(j,r-.036,curve-.039)],south,dark);
          const pt=(i,t)=>P(cx+Math.cos(i*Math.PI/12)*(r-.032),5.431,
            sill-.002+t*(shoulder-sill+.004+Math.sin(i*Math.PI/12)*(curve-.033)));
          m.quad([pt(j,0),pt(j+1,0),pt(j+1,1),pt(j,1)],south,T("#e6edfb"));
        }
      }
      box(s*5.02-.045,.14,.093,5.32,5.46,5.504,silver);
      // Pleated pale blinds behind the front bays of the side galleries.
      for(let j=0;j<76;j++) {
        const q=i=>s*(5.31+.032*(i%2)), y=i=>.12+.071*i;
        m.quad([P(q(j),y(j),5.49),P(q(j+1),y(j+1),5.49),
          P(q(j+1),y(j+1),7.49),P(q(j),y(j),7.49)],null,shade(chalk,.93+.035*(j%2)-.03*Math.sin(j*.53)));
      }
    }
    // Brown floor inlay at the column feet. The inner ramp and its two
    // risers are shared with the walking model.
    box(5.28*s-.62,.164,1.24,.116,.301,.306,T("#947f67"));
  }
  addFoyerSides(G,f);
}

function signStand({m,P,box,T}){
  // Inclined white label, folded dark back and triangular foot.
  const board=T("#edeeeb"), edge=T("#888c85"), metal=T("#696860");
  const {labelX:x,labelY:y,labelTop:top}=exhibit;
  const p=(s,z,b=0)=>P(x+s,y+.20*(top-z)+b,z);
  box(x-.195,y-.017,.39,.35,.301,.322,metal);
  for(const d of [0,-.019])
    m.quad([p(-.195,.324,d),p(.195,.324,d),p(.195,top,d),p(-.195,top,d)],north,d?edge:board);
  for(const a of [-.195,.195])m.quad([p(a,.324),p(a,.324,-.019),p(a,top,-.019),p(a,top)],null,edge);
  m.quad([P(x,y-.01,.32),p(0,.32),p(0,.95),p(0,.95,-.018)],null,metal);
  const mark=(a,b,z,h,c,k=.004)=>m.quad([p(a,z,k),p(b,z,k),p(b,z+h,k),p(a,z+h,k)],north,T(c));
  for(let i=0;i<21;i++){
    const z=top-.093-i*.031, right=i===0?.045:.146-.025*(i%3);
    if(i<6 || i>11)mark(-.14,right,z,.006,i?"#c5c6c1":"#989d99");
  }
  mark(-.173,.169,top-.763,.053,"#686970");
  mark(-.138,.143,top-.373,.084,"#d8d7c2");
  for(const a of [-.156,.156])for(const h of [top-.763,top-.048])mark(a-.009,a+.009,h,.017,"#7b7b77",.008);
}

function displayRails({m,box,T,P},rails){
  const metal=T("#a7a7a1"),edge=T("#e0e0d5"),lead=T("#686965");
  const post=(x,y)=>{
    box(x-.012,y-.012,.024,.024,.309,1.114,metal);
    box(x-.012,y+.012,.007,.002,.309,1.115,edge);
    box(x+.008,y+.012,.005,.002,.309,1.115,lead);
    for(let j=0;j<10;j++){
      const pt=(k,r,h)=>P(x+r*Math.cos(k*tau/10),y+r*Math.sin(k*tau/10),h);
      const lo=.30;
      m.quad([pt(j,.118,lo+.006),pt(j+1,.118,lo+.006),pt(j+1,.028,lo+.019),pt(j,.028,lo+.019)],up,
        shade(metal,.82+.26*Math.cos(j*tau/10)));
      m.quad([pt(j,.118,lo),pt(j+1,.118,lo),pt(j+1,.118,lo+.006),pt(j,.118,lo+.006)],null,lead);
    }
  };
  for(const it of rails){
    const [a,b,c,d]=it.coords.map(p=>foyerLocal(toXY(p)));
    const x=(a[0]+d[0])*.5,y=(a[1]+d[1])*.5,r=(b[0]+c[0])*.5,t=(b[1]+c[1])*.5;
    if(Math.abs(x-r)>1){
      for(let i=0;i<=3;i++)post(x+(r-x)*i/3,y);
      box(x,y-.008,r-x,.016,1.074,1.111,metal);
      box(x,y-.009,r-x,.018,1.108,1.113,edge);
    }else{
      post(r,t);
      box(r-.008,t,.016,y-t,1.074,1.111,metal);
      box(r-.009,t,.018,y-t,1.109,1.113,edge);
    }
  }
}

function innerHall(G,doors,screens,service){
  const {m,P,box,T,disc,sconce,cut}=G;
  const dark=T("#584f43"),steel=T("#bbae99"),stone=T("#e4daca");
  signStand(G);
  for(const s of [-1,1]){
    sconce(s*1.754,-4.969,5.12,0,1);
    const x=5.28*s;
    // Inlaid border where the raised granite floor meets the piers.
    box(x-.625,-.966,1.25,.164,.303,.309,T("#8b7060"));
    for(const side of [-1,1])box(x+.54*side-.074,-.824,.15,.96,.303,.309,T("#917963"));
    box(s>0?4.88:-8.55,-2.77,3.67,2.772,3.676,3.755,stone);
    if(screens?.includes(s))addHallScreen(G,s,doors,service);
    else {
      for(const y of [-1.31,-3.58,-5.06])disc(s*6.65,y,3.66,.092,T("#fff2c0"));
      // Stainless steel rails and recessed ceiling track for the return glass.
      box(s*4.78-.027,-5.09,.055,2.319,.312,.39,steel);
      box(s*4.78-.03,-5.09,.06,2.319,3.112,3.183,steel);
      box(s*4.78-.037,-2.836,.074,.072,.30,3.99,steel);
      box(s>0?4.75:-9.4,-2.831,4.65,.064,3.106,3.203,dark);
      box(s>0?5.75:-7.35,-2.844,1.60,.092,3.093,3.22,steel);
      // Glass door safety marks to either side of the throughway.
      for(const j of [5.191,7.805]){
        const u=j*s;
        box(u-.14,-2.831,.28,.015,1.445,1.723,T("#f3eddf"));
        box(u-.106,-2.84,.212,.038,1.449,1.499,T("#7a8291"));
        for(let i=0;i<12;i++){
          const v=(a,r)=>P(u+r*Math.cos(a),-2.807,1.599+r*Math.sin(a));
          const a=i*tau/12,b=(i+1)*tau/12;
          m.quad([v(a,.071),v(b,.071),v(b,.058),v(a,.058)],north,T("#973c39"));
        }
      }
    }
    box(s*5.026-.041,-5.083,.082,4.22,5.477,5.513,steel);
    box(s*5.027-.054,-5.084,.108,4.245,7.26,7.617,T("#ede3d3"));
    box(s*5.14-.215,-5.07,.43,4.23,3.694,3.97,dark);
    // Shadow pocket between the two separate ceiling heights.
    box(s>0?5.04:-8.6,-2.82,3.56,2.90,3.771,3.969,T("#52483c"));
    for(let i=0;i<3;i++){
      const y=-1.07-i*1.47;
      box(s>0?5.11:-7.21,y,2.10,.086,3.722,3.88,T("#918675"));
    }
  }
  if(cut<3.8)return;
  if(cut>7.51){
    // A continuous dropped ceiling behind the upper gallery. The warm
    // lining runs through both corner bays and conceals the raw slab.
    box(-8.46,-10.122,16.92,4.89,7.604,7.708,T("#c2aa83"));
    for(const s of [-1,1]){
      box(s>0?5.12:-8.46,-5.261,3.34,10.68,7.602,7.668,T("#c5ae8b"));
      for(const y of [-3.77,-1.79])disc(s*6.173,y,7.593,.108,T("#fff4ce"));
    }
  }
  for(const x of [-3.51,0,3.51]){
    box(x-1.24,-5.243,2.48,.087,5.463,5.51,steel);
    box(x-1.27,-5.343,2.54,.159,7.27,7.335,dark);
    box(x-1.27,-5.391,2.54,.258,7.334,7.698,stone);
    box(x-1.244,-5.314,2.488,.168,3.914,4.013,steel);
    box(x-1.204,-5.826,2.408,.671,3.678,3.77,T("#fff7da"));
    for(let i=0;i<=5;i++)box(x-1.205+i*.48,-5.858,.017,.713,3.665,3.771,steel);
    // Round spots in the upper gallery, a square return vent set further back.
    if(cut>7.51){
      disc(x,-6.114,7.596,.181,steel);
      disc(x,-6.114,7.591,.126,T("#fff5cc"));
      box(x+.68,-7.237,.45,.445,7.596,7.619,T("#957d63"));
      box(x+.706,-7.212,.40,.389,7.584,7.606,T("#c4b08a"));
    }
  }
  // Broad warm soffit behind the glass. Avoid a band of unrelated
  // corridor strip lights shining through the display.
  box(-8.52,-10.25,17.04,4.47,3.385,3.824,T("#efe8d7"));
  box(-8.52,-10.217,17.04,.396,3.363,3.404,T("#fff8de"));
  for(let x=-7.25;x<=7.25;x+=1.81){
    disc(x,-7.33,3.378,.107,steel);
    disc(x,-7.33,3.373,.075,T("#fffae5"));
  }
}

export function addHonkanFoyer(M,f,zf,T,cutTop=Infinity,doors,clocks){
  if(!f.foyer)return;
  const entry=f.id==="hon-int-1f-ent";
  const G=fittings(M,zf-(entry?0:.30),T,cutTop);
  if(entry){
    entrance(G,f,doors);
    if(f.entryClock)foyerClock(G,clocks);
  }
  else {
    innerHall(G,doors,f.honkanGallery?.passage?.screens,f.walls.some(w=>w.screenBay));
    displayRails(G,f.items.filter(it=>it.foyerStyle==="exhibitRail"));
    for(const q of f.items)if(q.foyerStyle==="inlay" && G.cut>.303){
      G.m.quad(q.coords.map(c=>[toXY(c),zf+.003]),up,[.562,.48,.44,79/255]);
    }
  }
}
