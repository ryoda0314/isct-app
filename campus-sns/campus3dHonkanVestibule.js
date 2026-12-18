// 玄関の東西脇。見付けの推定値は rooms/estimate-foyer-sides.py。
// No textures. The screen, notices, AED and cabinet labels are schematic.
import {foyerBays as bays,portal,entrySlope} from "./campus3dHonkanFoyerPlan.js";

const tau=2*Math.PI;
const south=[-.134036,-.990976,0],up=[0,0,1];
const tint=(c,k)=>[c[0]*k,c[1]*k,c[2]*k,c[3]];

// A single continuous return at either end of the polished handrail. The
// tangent to each bend meets both the post and the sloping straight section.
function handrail({m,P,T,disc,cut},bay){
  const {railX:x,low:a,high:b,h}=bay;
  const radius=.052,angle=Math.atan2(.30,a-b);
  const steel=T("#aba799"),ring=T("#7c7363");
  for(const [y,z] of [[a,0],[b,.3]]){
    if(z<cut)disc(x,y,z+.008,.058,ring);
  }
  const path=[];
  const bend=(y,z,start,end)=>{
    for(let j=0;j<=4;j++){
      const u=start+(end-start)*j/4;
      path.push([y+radius*Math.cos(u),z+radius*Math.sin(u),u]);
    }
  };
  const slope=Math.tan(angle), rise=radius/Math.cos(angle);
  path.push([a,0,0]);
  bend(a-radius,h+radius*slope-rise,0,Math.PI*.5-angle);
  bend(b+radius,h+.3-radius*slope-rise,Math.PI*.5-angle,Math.PI);
  path.push([b,.3,Math.PI]);
  const pt=([y,z,u],v)=>P(x+.022*Math.sin(v),y+.022*Math.cos(v)*Math.cos(u),
    Math.min(cut,z+.022*Math.cos(v)*Math.sin(u)));
  for(let j=1;j<path.length;j++){
    const lo=path[j-1],hi=path[j];
    if(cut<Math.max(lo[1],hi[1])+.022 && lo[2]!==hi[2])continue;
    if(cut<=Math.min(lo[1],hi[1]))continue;
    for(let k=0;k<10;k++){
      const a=tau*k/10,b=tau*(k+1)/10;
      const shine=.98+.29*Math.cos(2*a-.58)+.235*Math.cos(3*a+.11);
      m.quad([pt(lo,a),pt(lo,b),pt(hi,b),pt(hi,a)],null,tint(steel,shine));
    }
  }
}

function cabinet({box,T},s){
  const {x:xs,width:w,y,back,height:z}=bays.cabinet;
  const x=xs[s>0?1:0]-w*.5;
  box(x+.02,y+.015,w-.04,back-y-.03,.004,.078,T("#48443c"));
  box(x,y+.022,w,back-y-.022,.05,z,T("#d4ccbb"));
  for(let j=0;j<2;j++)box(x+.012+j*(w*.5-.002),y,w*.5-.019,.023,.065,z-.013,T("#ece8db"));
  box(x+w*.5+.035,y-.018,.032,.018,.297,.409,T("#403b33"));
  box(x+w*.5-.059,y-.006,.045,.008,.425,.451,T("#6b685f"));
  box(x+w-.365,y-.009,.306,.01,.511,.16+.511,T("#faf7e8"));
  box(x+w-.351,y-.012,.277,.005,.584,.656,T("#9c3622"));
  box(x+w-.326,y-.012,.22,.005,.54,.556,T("#997d6e"));
  if(s<0){
    box(x+.062,y-.009,.214,.01,.468,.159+.468,T("#faf7e8"));
    box(x+.086,y-.012,.152,.004,.567,.597,T("#c46b4e"));
  }
}

function sideCentres(f,s){
  return f.alignedSides?.includes(s)?bays.porchSide:bays.doorSide;
}
function triplet({m,P,box,T,cut},s,doorSide){
  const {sill,soffit}=bays;
  const left=doorSide[0]-.28,right=doorSide[2]+.28;
  const stone=T("#e1d3b9"),frame=T("#362f29"),inside=T("#8a765f");
  // Return the inner stone upstand into the existing recess, keeping
  // the exterior sill, the three original apertures and the arch centres.
  const facing=(a,b,lo,hi)=>box(s<0?-b:a,5.443,b-a,.088,lo,hi,stone);
  facing(4.438,8.467,0,sill-.075);
  facing(4.438,left,sill-.075,soffit);
  facing(right,8.467,sill-.075,soffit);
  for(let j=0;j<2;j++)facing(doorSide[j]+.28,doorSide[j+1]-.28,sill-.075,soffit);
  box(s>0?4.443:-8.45,5.42,4.007,.097,.012,.08,inside);
  box(s>0?4.443:-left,5.431,left-4.443,.103,2.255,2.303,inside);
  for(const [j,a] of doorSide.entries()){
    const x=s*a;
    box(x-.28,5.409,.56,.146,sill-.089,sill,stone);
    box(x-.277,5.451,.554,.123,sill,sill+.086,frame);
    box(x-.268,5.448,.536,.083,2.70,2.73,frame);
    for(const u of [-1,1]){
      box(x+u*.248-.032,5.455,.064,.101,sill,2.724,frame);
      box(x+u*.283-.014,5.429,.028,.071,sill-.072,soffit,inside);
    }
    if(cut<2.728)continue;
    // The room-side transom is visible in 99.76 and 887.87. The
    // reveal has depth right round the head, including the spandrel.
    for(let k=0;k<12;k++){
      const v=(i,r,y,z)=>P(x+r*Math.cos(i*Math.PI/12),y,z??(2.72+r*Math.sin(i*Math.PI/12)));
      m.quad([v(k,.215,5.455),v(k+1,.215,5.455),v(k+1,.281,5.455),v(k,.281,5.455)],south,frame);
      m.quad([v(k,.215,5.455),v(k+1,.215,5.455),v(k+1,.215,5.568),v(k,.215,5.568)],null,inside);
      m.quad([v(k,.281,5.455),v(k+1,.281,5.455),v(k+1,.281,5.455,soffit),
        v(k,.281,5.455,soffit)],south,stone);
    }
    // Diffusing glass and two banks of tilted slats seen in backlight.
    const glass=T("#dbeafe");
    box(x-.217,5.489,.434,.005,sill+.085,2.72,glass);
    for(let k=0;k<12;k+=2){
      const v=i=>P(x+.217*Math.cos(i*Math.PI/12),5.489,2.72+.217*Math.sin(i*Math.PI/12));
      m.quad([P(x,5.489,2.72),v(k),v(k+1),v(k+2)],south,glass);
    }
    if(j!==1)for(let i=0;i<17;i++){
      const z=sill+.121+i*.048;
      m.quad([P(x-.219,5.466,z),P(x+.219,5.466,z),P(x+.219,5.485,z+.014),
        P(x-.219,5.485,z+.014)],null,T("#adb7c2"));
    }
  }
}

function display({m,P,T,box,cut}){
  const {start:y,end,bottom:z,top}=bays.east,w=end-y;
  const frame=T("#171420"),stone=T("#92826c"),bronze=T("#635349");
  box(8.338,y,.133,w,z,top,frame);
  box(8.207,y-.09,.29,w+.18,.959,z,stone);
  for(const u of [y,y+w-.022])box(8.331,u,.141,.022,z,top,bronze);
  for(const h of [z,top-.017])box(8.331,y,.141,w,h,h+.017,bronze);
  // Retainers, warm stone ledge and two low outlets at the left.
  for(const u of [y+.297,end-.27])box(8.35,u,.05,.061,z,z+.053,bronze);
  for(const u of [3.988,4.16]){
    box(8.452,u,.047,.091,.055,.189,T("#81705d"));
    box(8.439,u+.023,.014,.045,.081,.157,T("#e5d4b6"));
    for(const a of [.032,.052])box(8.437,u+a,.004,.006,.103,.136,frame);
  }
  box(8.458,1.934,.038,.051,.663,.77,stone);
  // The visible 16:9 panel sits inside a wider black surround. Two
  // different slides in the films. Preserve the navigation strip and
  // layout, without actual announcements, type, logos or readable codes.
  if(cut<top-.155)return;
  const face=(x,a,b,h,k,c)=>{
    const f=(u,v)=>P(x,end-.228-u,z+.225+v);
    m.quad([f(a,h),f(b,h),f(b,k),f(a,k)],null,T(c));
  };
  face(8.331,-.023,2.263,-.024,1.283,"#090b13");
  face(8.328,0,2.24,0,1.26,"#f3f7ff");
  face(8.324,0,.502,0,1.26,"#525980");
  for(let i=0;i<7;i++){
    const v=.17+i*.158;
    face(8.32,.038,.061,v,v+.032,"#d1e6fe");
    face(8.32,.08,.436-(i%3)*.043,v+.009,v+.028,"#ccd9ef");
    face(8.32,.08,.375-(i%2)*.079,v-.035,v-.022,"#a6b2d6");
  }
  face(8.324,.502,1.237,.724,1.26,"#92c1e5");
  for(let i=0;i<3;i++)face(8.32,.551,1.013+i*.048,1.103-.094*i,1.146-.094*i,"#f4fbff");
  face(8.32,.553,.895,.788,.826,"#6274aa");
  face(8.324,.587,.857,.337,.607,"#c7d1df");
  for(let i=0;i<3;i++)face(8.32,.629,.821,.393+i*.066,.413+i*.066,"#8299bd");
  for(let k=0;k<20;k++){
    const disk=(i,d)=>P(8.318,2.864+d*Math.cos(i*tau/20),1.792+d*Math.sin(i*tau/20));
    const color=["#4494ca","#416baf","#739bdf","#85b9d2","#73ad9d"];
    m.quad([disk(k,.092),disk(k+1,.092),disk(k+1,.248),disk(k,.248)],null,T(color[Math.floor(k/4)]));
  }
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const u=1.454+i*.25,v=.537+j*.225;
    face(8.322,u,u+.218,v,v+.074,["#ecb54b","#8bc285","#73aace"][(i+j)%3]);
    face(8.322,u+.012,u+.184,v-.049,v-.035,"#84899d");
  }
  for(let i=0;i<2;i++)face(8.322,1.045,2.066-i*.346,.163+i*.058,.182+i*.058,"#96a9be");
  face(8.323,2.024,2.134,.071,.115,"#314b9b");
}

function telephone({m,P,T,box,cut}){
  const {x,y,width:w,depth:d,height:h}=bays.phone;
  const black=T("#272025"),metal=T("#969186"),cream=T("#fff4d7");
  for(const a of [x+.009,x+w-.027])for(const b of [y+.009,y+d-.027]){
    box(a,b,.018,.018,.3,h,metal);
    box(a-.002,b-.002,.022,.022,.3,.314,black);
  }
  for(const z of [h-.327,h]){
    box(x,y,w,d,z-.028,z,black);
    box(x-.002,y,.004,d,z-.01,z,T("#534442"));
  }
  // The handset lies to the left of the keypad. A small strip at the lip
  // of the shelf and the white lead are clear in 122.142 and 887.870.
  box(x+.032,y+.061,.032,.313,h,h+.003,cream);
  box(x+.151,y+.109,.22,.231,h,h+.041,T("#dfd3b7"));
  if(cut<h+.113)return;
  const at=(u,v,z)=>P(x+u,y+v,h+z+.157*(u-.15));
  const top=(u,v,a,b,k,col)=>m.quad([at(u,v,k),at(a,v,k),at(a,b,k),at(u,b,k)],null,col);
  top(.151,.109,.371,.34,.042,cream);
  for(const u of [.151,.371])m.quad([at(u,.109,.006),at(u,.34,.006),
    at(u,.34,.042),at(u,.109,.042)],null,T("#aa9e86"));
  for(const v of [.109,.34])m.quad([at(.151,v,.006),at(.371,v,.006),
    at(.371,v,.042),at(.151,v,.042)],null,T("#c9bba2"));
  top(.301,.134,.355,.243,.043,T("#908e78"));
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const u=.167+j*.034,v=.146+.03*i;
    top(u,v,u+.022,v+.019,.044,T("#988c76"));
  }
  for(const u of [.15,.312])box(x+u,y+.262,.064,.068,h+.05,h+.098,T("#eddfc6"));
  box(x+.16,y+.27,.2,.054,h+.093,h+.113,cream);
  const cord=(t,dy)=>P(x+.162-.084*Math.sin(t*3.14),y+.285-.142*t+dy,
    h+.027+.057*Math.cos(1.57*t)**7+.003*Math.sin(18*t*Math.PI));
  for(let j=0;j<24;j++){
    const a=j/24,b=(j+1)/24;
    m.quad([cord(a,-.005),cord(a,.005),cord(b,.005),cord(b,-.005)],up,cream);
  }
}

function counter({m,P,T,box,cut}){
  const {start:y,end,bottom:z,top}=bays.west,w=end-y;
  const walnut=T("#30261f"),edge=T("#584534"),steel=T("#736d63");
  box(-8.47,y-.11,.27,w+.22,.964,z,T("#987c61"));
  box(-8.20,y-.11,.008,w+.22,z-.033,z,T("#b79a7b"));
  // Back of the recess and the filing unit visible through the sash at
  // 90.955–91.598. The number of drawers is a visual approximation.
  box(-8.481,y,.009,w,z,top,T("#c2d0dc"));
  box(-8.47,y+.686,.006,1.187,z,1.995,T("#6c767e"));
  for(let i=0;i<2;i++)for(let j=0;j<5;j++){
    const a=y+.713+i*.574,b=1.076+.179*j;
    box(-8.462,a,.004,.542,b,b+.165,T("#a8b2b2"));
    box(-8.456,a+.146,.005,.204,b+.084,b+.113,T("#535e68"));
    box(-8.456,a+.044,.005,.075,b+.087,b+.141,T("#d2cebc"));
  }
  for(const h of [z,2.201,top-.075]){
    box(-8.451,y,.05,w,h,h+.074,walnut);
    box(-8.40,y,.003,w,h+.058,h+.075,edge);
  }
  for(const a of [y,y+.417,end-.497,end-.076])
    box(-8.447,a,.044,.076,z+.074,top-.075,walnut);
  box(-8.446,y+w*.5-.012,.027,.024,2.275,top-.075,walnut);
  // The opening in the middle is narrower than the upper light. Its
  // horizontal bar stops at the two sliding stiles, not at the wall.
  for(const a of [y+.87,end-.914])box(-8.447,a,.044,.044,z+.072,2.2,walnut);
  box(-8.443,y+.88,.033,w-1.76,1.426,1.466,walnut);
  // AED cabinet, projecting red side badge, glass panel and wall notices.
  const ivory=T("#fff6df"),red=T("#bf4731");
  box(-8.48,1.054,.27,.392,1.353,1.747,ivory);
  box(-8.209,1.121,.005,.261,1.416,1.679,T("#4a3632"));
  box(-8.202,1.159,.004,.178,1.428,1.551,red);
  box(-8.382,1.049,.152,.005,1.368,1.733,red);
  if(cut>1.81){
    const icon=(x,z)=>P(-8.306+x,1.046,1.658+z);
    // Simplified heart and three narrow marks on the red side badge.
    m.quad([icon(-.047,.008),icon(-.026,.035),icon(.026,.035),icon(.047,.008)],south,ivory);
    m.quad([icon(-.047,.008),icon(.047,.008),icon(.006,-.043),icon(-.006,-.043)],south,ivory);
    for(const h of [1.395,1.47,1.545])box(-8.341,1.045,.079,.005,h,h+.031,ivory);
  }
  for(const [a,b,w,h] of [[.249,1.542,.21,.29],[.563,1.356,.318,.49],[1.083,1.849,.215,.237],[4.763,1.349,.135,.179]]){
    box(-8.488,a,.026,w,b,b+h,ivory);
    box(-8.461,a+w*.19,.003,w*.62,b+h*.693,b+h*.816,h>.2?red:steel);
    for(let j=0;j<3;j++)box(-8.461,a+w*.13,.003,w*.67,b+h*(.22+j*.102),b+h*(.25+j*.102),steel);
  }
}

// Separate polished studs, not dots painted on a surface. Five rows
// counted in 99.760 and 116.700; the pitch and hidden ends are estimates.
export const entryStuds=[
  [-8.01,1.304,0,48],[-.25,1.304,0,29],
  [-6.72,4.145,0,10],[-6.72,4.445,0,10],
  [-3.445,4.136,0,9],[-3.445,4.436,0,9],[-3.301,4.736,0,10,true],
  [6.48,3.23,0,25],[6.48,3.53,0,9,true],
  [-8.006,.272,.303,36],[-4.607,.272,.303,101],[6.337,1.785,.303,27]
];
function warningStrips({m,P,box,T,cut},fitted){
  const light=T("#fff9da"),mid=T("#b2aba0"),shade=T("#706758");
  const offsets=Array.from({length:6},(_,j)=>[.014*Math.cos(j*tau/6),.014*Math.sin(j*tau/6)]);
  const stud=(x,y,z)=>{
    const peak=P(x,y,z+.009);
    const v=offsets.map(([dx,dy])=>P(x+dx,y+dy,z+.0018));
    m.quad([peak,v[0],v[1],v[2]],null,light);
    m.quad([peak,v[2],v[3],v[4]],null,shade);
    m.quad([peak,v[4],v[5],v[0]],null,mid);
  };
  const band=(x,y,z,count,turn=false)=>{
    if(cut<z+.01)return;
    for(let i=0;i<count;i++)for(let j=0;j<5;j++)
      stud(x+(turn?j:i)*.06,y+(turn?i:j)*.06,z);
  };
  const strip=T("#9b9280");
  if(fitted){
    // IMG_1380 99.76, 103.31, 104.84, 106.28, 111.24, 116.70.
    // Follow the step, then turn back to the *west* door. There is
    // no crosswise stripe across the middle mat. Separate the studs
    // beside the upper pier from those across the open stair.
    for(const [x,y,z,count,turn] of entryStuds)band(x,y,z,count,turn);
    for(let i=0;i<4;i++){
      const d=.071*i;
      box(-5.141,1.323+d,4.835,.018,.001,.006,strip);
      box(-6.685+d,1.608,.018,2.473,.001,.006,strip);
      box(-6.311,4.325+d,2.802,.018,.001,.006,strip);
    }
  }else{
    band(-8.01,1.67,0,142);
    band(-7.385,1.97,0,16,true);
    band(6.25,3.161,0,28);
    band(6.25,3.461,0,10,true);
    band(-.128,2.935,0,5);
    band(-8.006,.272,.303,139);
    band(6.337,1.785,.303,27);
    for(let i=0;i<4;i++){
      const y=2.937+i*.071,x=-.122+i*.071;
      box(-7.38,y,7.19,.018,.001,.006,strip);
      box(.173,y,6.018,.018,.001,.006,strip);
      box(x,3.232,.018,.873,.001,.006,strip);
    }
  }
  const first=fitted?[entrySlope.west,entrySlope.front,entrySlope.start-entrySlope.west,entrySlope.going]:
    [-8.486,1.515,8.917,.403];
  for(const [x,y,width,run] of [first,[6.559,2.919,1.74,.409]]){
    for(let i=0;i<2;i++){
      const z=.15*(i+1);
      const t=y-i*run;
      if(fitted){
        // Pale speckled riser and a chamfer shadow below each nosing.
        box(x,t-.011,width,.016,z-.15,z+.001,T("#d1cbbf"));
        box(x,t-.034,width,.045,z-.012,z+.004,T("#c3baaa"));
        box(x,t+.005,width,.0019,z-.018,z-.012,T("#887d6f"));
      }else{
        box(x,t-.039,width,.051,z-.045,z+.008,T("#9f8d76"));
        box(x,t+.005,width,.004,z-.118,z-.052,T("#6c5947"));
      }
    }
  }
}

// Both sides of the same arch. Below the portico the large stone
// blocks turn into a deep reveal. Inside, the lining is nearly flush
// with the jambs. No painted opening or photograph behind the doors.
function entranceReveals(G,f){
  const {m,P,T,box,cut}=G;
  const {axes,top,arch}=portal,spring=top-arch;
  const trim=T("#c0b49e"),wall=T("#eee7d9"),sand=T("#ada28d"),black=T("#39383a");
  const surface=(y,a,b,lower,upper,c)=>{
    if(cut<=lower || upper<=lower)return;
    const k=Math.min(cut,upper);
    m.quad([P(a,y,lower),P(b,y,lower),P(b,y,k),P(a,y,k)],y<5.62?south:[.134036,.990976,0],c);
  };
  const archway=(x,y,z,r,lip,to,steps,soffit,col,back)=>{
    if(cut<=z+r+lip)return;
    for(let i=0;i<steps;i++){
      const at=(j,r,d,h)=>P(x+Math.cos(j*Math.PI/steps)*r,d,h??(z+r*Math.sin(j*Math.PI/steps)));
      const a=i,b=i+1,R=r+lip;
      const tone=tint(back,.81+.22*Math.sin(i*Math.PI/steps));
      m.quad([at(a,r,y),at(b,r,y),at(b,r,to),at(a,r,to)],null,tone);
      m.quad([at(a,r,y),at(b,r,y),at(b,R,y),at(a,R,y)],null,back);
      m.quad([at(a,R,y),at(b,R,y),at(b,R,y,soffit),at(a,R,y,soffit)],null,col);
    }
  };
  const porchFace=5.808,band=1.846,inner=5.397;
  // Wall between the arches and over the lintels. Stop below the six
  // clerestory sills. The ceiling and wall of floor 2 continue above.
  let prev=-4.93;
  for(const x of axes){
    surface(inner,prev,x-.957,0,6.829,wall);
    prev=x+.957;
    archway(x,inner,spring,.958,.008,5.531,24,6.829,wall,trim);
    box(x-1.755,inner-.023,3.51,.031,5.031,5.062,trim);
  }
  surface(inner,prev,4.93,0,6.829,wall);
  if(!f.porchFinish)return;
  // IMG_1380 54.100, 56.800, 59.085. The shallow outer lip and
  // reveal use the same spring line as the interior bronze moulding.
  const front=(a,b)=>{
    surface(porchFace,a,b,0,band,trim);
    surface(porchFace,a,b,band,5.231,wall);
  };
  const actual=1.027;
  let last=-5.552;
  for(const x of axes){
    front(last,x-actual);
    last=x+actual;
    archway(x,porchFace,spring,.943,.084,5.611,24,5.231,wall,sand);
    // The outer glass is bronze from the street, with stronger sky
    // reflections on its upper part. Cap the horizontal joint between
    // the straight jamb and the curved stone at the same depth.
    for(let i=0;i<24;i++){
      const v=(j,h)=>P(x+.908*Math.cos(j*Math.PI/24),5.689,
        h??(spring+.909*Math.sin(j*Math.PI/24)));
      const low=portal.leaf+portal.rail;
      m.quad([v(i,low),v(i+1,low),v(i+1),v(i)],null,T("#665744"));
    }
    for(const r of [-.6,-.2,.2,.6]){
      const x0=x+r*.909;
      box(x0-.019,5.686,.038,.037,portal.leaf+portal.rail-.03,
        spring+.91*Math.sqrt(1-r*r),black);
    }
    box(x-.926,5.672,1.852,.034,portal.leaf-.017,portal.leaf+portal.rail,black);
    for(const s of [-1,1]){
      const l=s<0?x-actual:x+.91;
      box(l,5.548,actual-.91,.27,.008,spring,sand);
      box(l+.022,5.814,.074,.012,.01,spring,trim);
    }
    box(x-.926,5.561,1.852,.412,.004,.018,T("#aca599"));
    box(x-.913,5.619,1.826,.021,.017,.025,T("#d1c8b8"));
  }
  front(last,5.552);
  for(const s of f.foyerSides||[]){
    const side=(l,r,a,b,c)=>surface(porchFace,s>0?l:-r,s>0?r:-l,a,b,c);
    side(5.552,9.486,0,band,trim);
    let left=5.552;
    for(const x of sideCentres(f,s)){
      const a=x*s;
      side(left,x-.271,band,5.231,wall);
      left=x+.271;
      const steel=T("#393a40"),edge=T("#595a60");
      archway(a,porchFace,2.953,.223,.048,5.712,12,5.231,wall,sand);
      if(cut>3.176){
        // A second arch, recessed behind the dressed stone. The head
        // glass stops on the horizontal rail above the circular grille.
        const v=(i,r,y)=>P(a+r*Math.cos(i*Math.PI/12),y,2.953+r*Math.sin(i*Math.PI/12));
        for(let i=0;i<12;i++){
          m.quad([v(i,.159,5.785),v(i+1,.159,5.785),v(i+1,.223,5.785),v(i,.223,5.785)],null,steel);
          m.quad([v(i,.159,5.785),v(i+1,.159,5.785),v(i+1,.159,5.76),v(i,.159,5.76)],null,black);
          if(i%2===0)m.quad([P(a,5.759,2.953),v(i,.159,5.759),v(i+1,.159,5.759),
            v(i+2,.159,5.759)],null,T("#686667"));
        }
      }
      for(const d of [-1,1]){
        box(a+.246*d-.025,5.669,.05,.142,band,2.955,sand);
        box(a+.192*d-.033,5.749,.066,.036,band+.031,2.953,steel);
        box(a+.167*d-.009,5.779,.018,.02,band+.071,2.914,edge);
      }
      box(a-.246,5.784,.492,.037,band,band+.037,trim);
      box(a-.18,5.746,.36,.039,band+.034,band+.096,steel);
      box(a-.177,5.746,.354,.041,2.892,2.953,steel);
      box(a-.17,5.785,.34,.014,band+.079,band+.094,edge);
      box(a-.17,5.785,.34,.014,2.894,2.911,edge);
      surface(5.776,a-.159,a+.159,band+.094,2.894,T("#85898e"));
    }
    side(left,9.486,band,5.231,wall);
    // Small paired plates in 53.250 / 57.500, also seen looking
    // towards the other entrance at 29.320. The print is unresolved.
    const plaque=(x,z,w,h,border,paper)=>{
      const u=s*x-w*.5;
      box(u,5.808,w,.015,z,z+h,border);
      surface(5.825,u+.012,u+w-.012,z+.012,z+h-.012,paper);
    };
    plaque(4.838,1.652,.337,.146,T("#b6aaa1"),T("#c3685d"));
    plaque(4.932,.698,.358,.206,T("#60645c"),T("#97aea0"));
    for(const j of [0,1]){
      const a=s*4.838-.117+.029*j;
      surface(5.826,a,a+.234-j*.058,1.731-.037*j,1.751-.041*j,T("#f8edda"));
      const b=s*4.932-.099+.014*j;
      surface(5.826,b,b+.198-j*.028,.812-.045*j,.828-.046*j,T("#59766a"));
    }
  }
  if(f.archPorch)return;
  // Thin underside finish and four returns on the existing portico beams.
  box(-8.296,5.799,16.592,5.588,5.15,5.17,T("#f5f1e5"));
  for(const s of [-1,1])box(s<0?-9.482:8.292,5.798,1.19,5.59,5.143,5.175,T("#f1e9de"));
  for(const x of [-7.04,-3.52,0,3.52,7.04])box(x-1.568,8.414,3.136,.211,4.965,5.17,T("#eeeae1"));
  for(const x of [-5.28,-1.76,1.76,5.28])
    box(x-.177,5.804,.354,5.578,4.846,5.17,T("#eeeae1"));
}

export function addFoyerSides(G,f){
  const {box,T,disc,sconce}=G;
  const {east,west,soffit:z}=bays;
  if(f.fittedPortal)entranceReveals(G,f);
  if(f.items.some(it=>it.foyerStyle==="guide"))warningStrips(G,f.entrySlope);
  for(const s of f.foyerSides||[]){
    const bay=s>0?east:west;
    cabinet(G,s);
    triplet(G,s,sideCentres(f,s));
    // Low plaster ceiling. Open dark service slot over its inner edge,
    // and sparse hangers as seen across the foyer at 90.955 and 114.26.
    box(s>0?4.99:-8.48,.016,3.49,5.46,z,z+.108,T("#f0e8dc"));
    box(s>0?4.98:-5.26,.12,.28,5.28,z+.11,3.225,T("#968e7d"));
    box(s>0?5.076:-8.48,.018,3.404,5.448,3.701,3.79,T("#41392f"));
    for(const y of [1.02,2.83,4.71]){
      box(5.33*s-.012,y,.024,.023,z+.095,3.75,T("#9d9a92"));
      if(G.cut>z){
        disc(6.88*s,y,z-.007,.113,T("#776b5e"));
        disc(6.88*s,y,z-.011,.077,T("#fff6d9"));
      }
    }
    // Return trims and a slight proud edge at the foot of each wall.
    for(const [y,d] of [[-.78,bay.start+.78],[bay.end,5.461-bay.end]]){
      box(s>0?8.439:-8.52,y,.081,d,2.256,2.295,T("#998369"));
      box(s>0?8.46:-8.52,y,.06,d,2.296,z,T("#eee3ce"));
    }
    box(s>0?8.436:-8.51,.002,.074,5.45,.013,.355,T("#cdbc9e"));
    box(s>0?8.427:-8.51,.003,.083,5.446,.018,.064,T("#98846a"));
    sconce(8.46*s,bay.lamp,s===1?2.67:2.66,-s,0,.844);
  }
  for(const w of f.walls)if(w.foyerHandrail)handrail(G,w.railSide>0?east:west);
  if(f.items.some(it=>it.foyerStyle==="counter"))counter(G);
  if(f.items.some(it=>it.foyerStyle==="screen"))display(G);
  if(f.items.some(it=>it.foyerStyle==="phone"))telephone(G);
}
