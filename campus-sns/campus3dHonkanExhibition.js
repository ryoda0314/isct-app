// South wall of the 1F cross passage. Film observations in
// docs/ookayama-campus/rooms/estimate-exhibition.py. The black
// freestanding panel and the cabinet are temporary, November 2026.
const screen={x:41.368,t:2.454,w:1.209,h:1.726};
const showcase={x:37.674,t:2.515,w:1.345,d:.824,h:1.937,sill:.838};
const table={x:36.548,t:2.694,r:.314,h:.731};
const piers=[[43.662,42.659],[40.148,39.132],[36.65,35.61],[33.12,32.081]];
const bays=[
  {x:41.414,t:.841,width:1.84,source:[[40.512,.495,41.663,.494],[42.319,.504,41.17,.495]]},
  {x:37.91,t:.983,width:1.84,source:[[37.007,.749,38.158,.748],[38.814,.758,37.665,.748]]},
  {x:34.383,t:.841,width:1.84,source:[[33.479,.496,34.63,.495],[35.288,.494,34.137,.495]]}
];

export function exhibitionPlan(walls,items,local,ll){
  const same=([s,t],x,y)=>Math.hypot(s-x,t-y)<.018;
  const panels=piers.map(([l,r])=>walls.some(w=>{
    if(w.kind!=="bstone" || w.t!==.15 || w.coords.length!==2 || w.doors?.length || w.wins?.length)return false;
    const [[x,y],[X,Y]]=w.coords.map(local);
    return Math.abs(x-l)<.014 && Math.abs(X-r)<.012 && Math.abs(y-1.173)<.029 && Math.abs(Y-1.173)<.029;
  }));
  // The drawing encoded each pair as two overlapping spans. An exact
  // match is required before replacing those two by a single split pair.
  const stock=([x,y,X,Y],i)=>walls.find(w=>{
    if(w.kind!=="wall" || w.t!==.2 || w.coords.length!==2 ||
       w.hardware || w.auto || w.doorHeight || w.doorFinish || w.wins?.length || w.doors?.length!==1)return false;
    const [d]=w.doors;
    if(d.length!==(i===0?3:2) || d[0]!==0 || d[1]!==1.18 || (!i && d[2]!=="right"))return false;
    return same(local(w.coords[0]),x,y) && same(local(w.coords[1]),X,Y);
  });
  const openings=bays.map(({x,t,width,source},j)=>{
    const [first,last]=source.map(stock);
    if(!panels[j] || !panels[j+1] || !first || !last)return false;
    const s=piers[j][1],end=piers[j+1][0],side=s-x-width/2;
    walls[walls.indexOf(first)]={...first,galleryOverlap:true,coords:[ll(s,t),ll(end,t)],split:.5,
      hardware:j===2?"honkanFrost":"honkanTimber",doorHeight:2.225,
      doors:[[side,side+width,"left"]]};
    walls.splice(walls.indexOf(last),1);
    return true;
  });
  function fixture(kind,x,y,w,d,h){
    const l=x-w*.5,r=x+w*.5,b=y-d*.5,n=y+d*.5;
    if(items.some(it=>it.z0<1.95 && it.coords?.some(q=>{
      const [s,t]=local(q);
      return s>l-.1 && s<r+.1 && t>b-.1 && t<n+.1;
    })))return false;
    items.push({kind:"box",exhibition:kind,z0:0,z1:h,coords:[ll(l,b),ll(r,b),ll(r,n),ll(l,n)]});
    return true;
  }
  const display=openings[1] && fixture("case",showcase.x,showcase.t,showcase.w,showcase.d,showcase.h);
  const desk=display && fixture("round",table.x,table.t,2*table.r,2*table.r,table.h);
  const board=openings[0] && fixture("screen",screen.x,screen.t,screen.w,.411,screen.h);
  const red=panels[0] && panels[3] && [46.036,29.691].map(x=>fixture("cabinet",x,1.021,.326,.172,.857));
  return {panels,openings,display,desk,board,red};
}

// Both 146/147 timber pairs have a dark raised border, inset panels
// and a single latch. The western pair has four opaque frost lights
// per leaf. beam() is in the moving frame of the door, also when open.
export function passageLeaf(beam,s0,s1,z,H,hinge,frost){
  const timber=[.204,.138,.101,.5],edge=[.112,.071,.065,.5];
  const black=[.037,.045,.063,.5],steel=[.677,.593,.419,.5];
  const latch=hinge<=s0?s1-.069:s0+.069;
  const jamb=hinge<=s0?s0+.014:s1-.014;
  if(frost){
    beam(s0,s1,z,H,0,.042,black);
    for(let j=0;j<4;j++) {
      const lo=z+.15+j*.504,hi=lo+.342;
      const val=.575+j*.089;
      for(const side of [-1,1]){
        const pale=[val,val*1.041,val*1.079,.5];
        beam(s0+.096,s1-.102,lo,hi,side*.021,.004,[.218,.239,.248,.5]);
        beam(s0+.105,s1-.111,lo+.007,hi-.008,side*.023,.004,pale);
      }
    }
    if(hinge===0){
      beam(s0+.217,s1-.13,z+1.213,z+1.654,.029,.006,[.924,.926,.903,.5]);
      beam(s0+.235,s1-.153,z+1.502,z+1.571,.033,.004,[.411,.453,.43,.5]);
    }
    return;
  }
  const stain=[.165,.116,.083,.5],lipping=[.259,.182,.115,.5];
  beam(s0,s1,z,H,0,.046,timber);
  for(let j=0;j<4;j++) {
    const lo=z+.106+j*.49;
    for(const side of [-1,1]){
      beam(s0+.094,s1-.092,lo,lo+.408,side*.024,.005,edge);
      beam(s0+.099,s1-.097,lo+.015,lo+.414,side*.028,.007,lipping);
      beam(s0+.105,s1-.103,lo+.021,lo+.41,side*.032,.006,stain);
    }
  }
  for(const side of [-1,1]){
    for(const k of [.188,1.064,1.804])
      beam(jamb-.012,jamb+.012,z+k,z+k+.151,side*.029,.019,edge);
    if(hinge===0){
      beam(latch-.042,latch+.042,z+.904,z+1.149,side*.032,.012,steel);
      beam(latch-.035,latch+.035,z+.978,z+1.127,side*.041,.019,edge);
      beam(latch-.018,latch+.017,z+.972,z+1.016,side*.07,.082,steel);
      beam(latch-.013,latch+.114,z+.975,z+1.006,side*.106,.034,steel);
    }
  }
}


export function addExhibition(g,f) {
  const {T,box,face,white,ceiling,print,hatch,cut,cap}=g;
  const tile=T("#ddd4bb"),band=T("#b7aa90");
  const paint=T("#ede8dc");
  // Four stone piers. Only the three nearest the western end have
  // sconces. The blank eastern pilaster is visible in 131.420 s.
  for(let i=0;i<4;i++){
    if(!f.panels[i])continue;
    const [L,R]=piers[i];
    const l=i===0?L+.073:L,r=i===3?R-.071:R;
    box(r-.004,.286,l+.004,1.272,.001,2.195,band);
    for(let j=0;j<5;j++){
      const h=.013+j*.437;
      box(r-.014,.315,l+.012,1.277,h,h+.432,j%3?tile:T("#ded4be"));
    }
    box(r-.033,.446,l+.028,1.314,2.175,2.211,band);
    box(r-.011,.581,l+.01,1.278,2.211,3.45,white);
    if(i)sconce(g,(L+R)*.5,1.279);
  }
  bays.forEach(({x,t,width},i)=>{
    if(!f.openings[i])return;
    const l=x-width*.5,r=x+width*.5,S=piers[i+1][0],N=piers[i][1];
    const trim=i===2?T("#282729"):T("#4e3927");
    const y=t+.178;
    for(const [s,e,u] of [[S,l,l],[r,N,r]]) {
      box(s,t-.106,e,y,.009,2.21,tile);
      for(let j=1;j<5;j++)face(s,y+.002,e,j*.437,j*.437+.006,band);
      box(u-.027,t-.119,u+.027,t+.057,.01,2.229,trim);
      box(u-.005,t+.054,u+.015,y+.013,.011,2.206,T("#e3d9bd"));
    }
    box(S-.005,t-.104,N+.005,y+.01,2.226,3.45,white);
    box(l-.046,t-.107,r+.046,t+.062,2.205,2.236,trim);
    box(S-.006,t+.056,N+.005,y+.023,2.195,2.217,band);
    box(l,t-.093,r,y+.018,.002,.017,T("#b8ae9a"));
    if(i===2){
      box(l-.034,1.094,r+.014,1.981,.008,.022,T("#305a39"));
      box(l+.03,1.148,r-.047,1.931,.02,.024,T("#284d32"));
    }
    // Number stencils only where they can be read across frames.
    if(i!==1){
      const s=l-(l-S)*.49;
      box(s-.104,y+.001,s+.104,y+.015,1.851,1.944,T("#292326"));
      if(i===0)print(s,y+.021,1.855,.072,"146",white);
    }
    if(!cut && cap>3.17){
      box(S+.069,1.376,N-.069,1.482,3.084,3.15,T("#f0f6ff"));
      box(S+.064,1.412,N-.068,1.512,3.044,3.084,white);
    }
  });
  if(f.panels.every(Boolean)){
    sideWalls(g,f,tile,paint,band);
    ceiling(29.314,.39,46.488,1.87,3.161,T("#f2efe4"));
    ceiling(29.318,1.815,46.498,3.671,2.718,T("#e2d9c3"));
    box(29.33,1.787,46.476,1.841,2.716,3.17,white);
    for(const x of [33.66,37.107,40.566,44.043]){
      hatch(x-.245,2.832,.464,.441,2.718);
      if(!cut)box(x-.083,1.117,x+.084,1.816,2.979,3.179,white);
    }
    // Polished stone around a continuous, lower gloss runner. The
    // runner is south of the rail of brass studs (IMG_1380 133.46).
    box(29.373,.912,46.493,3.796,.001,.012,T("#d8ccb2"));
    box(29.351,3.191,46.484,4.212,.006,.016,T("#bdb398"));
  }
  if(f.board)noticeStand(g);
  if(f.display)displayCase(g);
  if(f.desk)writingTable(g);
}

// Different from the suspended globes under the exterior arcade.
// IMG_1380.MOV 135.41 and 138.94 give the curved opal front, narrow
// rim at the bottom, clear downlight and the flat dark back plate.
function sconce({T,box,dial,m,pt,cap},x,y){
  if(cap<2.777)return;
  const black=T("#302d29"),steel=T("#716856"),cream=T("#fdf7d7");
  box(x-.144,y,x+.144,y+.038,2.289,2.732,T("#514c42"));
  box(x-.127,y+.032,x+.127,y+.061,2.307,2.716,steel);
  const t=y+.081;
  const p=(i,r,h)=>pt(x+r*Math.cos(i*Math.PI/14),t+r*Math.sin(i*Math.PI/14),h);
  const line=[[.124,2.275],[.149,2.284],[.149,2.305],[.133,2.313],
    [.133,2.704],[.149,2.712],[.149,2.733],[.124,2.742]];
  for(let i=0;i<14;i++){
    for(let j=0;j<line.length-1;j++){
      const [r,h]=line[j],[R,H]=line[j+1];
      const c=j===3?cream:j===0||j===5?steel:black;
      m.quad([p(i,r,h),p(i+1,r,h),p(i+1,R,H),p(i,R,H)],null,c);
    }
    for(const [j,n] of [[0,-1],[7,1]]){
      const [r,h]=line[j];
      for(const v of [p(i,r,h),p(i+1,r,h),pt(x,t,h)])m.vert(...v,[0,0,n],black);
    }
  }
  box(x-.132,y+.057,x+.132,t,2.31,2.71,cream);
  dial(2,x,t+.049,2.281,.069,-.012,black,T("#fffadf"),16);
}

function sideWalls({box,T,face,dial,white,rim},f,tile,paint,band){
  for(const [j,x,s] of [[0,46.376,-1],[1,29.38,1]]){
    const a=s<0?43.632:x,b=s<0?x:32.098;
    box(a,.866,b,.958,.014,3.171,tile);
    for(let k=0;k<5;k++){
      box(a,.943,b,.964,.436*k,.436*k+.004,band);
      for(let i=1;i<=2;i++){
        const X=a+(b-a)*i/3;
        face(X-.002,.965,X+.002,.436*k,.436*(k+1),band);
      }
    }
    box(a,.924,b,.978,2.172,2.207,band);
    box(a,.917,b,.975,2.207,3.205,white);
    const l=s>0?x-.074:x,r=l+.074;
    box(l,.852,r,3.726,.017,2.719,T("#79725f"));
    for(let i=0;i<4;i++)for(let k=0;k<3;k++){
      const t=.917+i*.702,h=k*.903;
      box(l-.008,t,r+.008,t+.694,h+.018,h+.914,paint);
    }
    box(l-.013,3.152,r+.013,3.243,.132,.256,rim);
    if(j===0){
      box(l-.01,2.296,r,2.79,.937,1.576,T("#dfd4b5"));
      box(l-.018,2.317,r,2.778,.954,1.558,paint);
      dial(0,l-.018,2.552,1.454,.058,-.046,T("#9b301b"),T("#e44626"));
      dial(0,l-.018,2.552,1.202,.076,-.016,T("#794332"));
    }
    if(!f.red?.[j])continue;
    const u=j===0?46.036:29.691;
    box(u-.154,.93,u+.154,1.118,.146,.829,T("#922820"));
    face(u-.141,1.12,u+.143,.159,.815,T("#b8392a"));
    face(u-.066,1.122,u+.066,.42,.738,T("#602722"));
    face(u-.052,1.124,u+.053,.397,.544,white);
    for(let k=0;k<3;k++)face(u-.047,1.125,u+.047,.421+.031*k,.428+.031*k,T("#a13326"));
  }
}

// Free-standing board with wide feet and four small casters. The
// purple reverse is what can be seen from both camera paths.
function noticeStand({box,T,dial,rim}){
  const {x,t,w,h}=screen,l=x-w/2,r=x+w/2;
  box(l,t-.025,r,t+.025,.114,h,T("#241925"));
  box(l+.008,t+.024,r-.008,t+.033,.132,h-.006,T("#382635"));
  for(const u of [l+.036,r-.036]){
    box(u-.017,t-.218,u+.017,t+.218,.037,.068,T("#b2a99b"));
    box(u-.017,t-.024,u+.017,t+.024,.061,.118,rim);
    for(const y of [t-.186,t+.186])dial(0,u-.012,y,.032,.021,.024,T("#424141"),rim,8);
  }
  box(l,t-.029,r,t+.029,.088,.119,T("#a7a093"));
}

function writingTable({box,T,dial,rim,white}){
  const {x,t,r,h}=table;
  dial(2,x,t,.055,.024,h-.055,rim);
  box(x-.263,t-.018,x+.263,t+.018,.04,.061,rim);
  box(x-.017,t-.261,x+.017,t+.261,.04,.061,rim);
  for(const i of [-1,1]){
    for(const [s,y] of [[x,t+.249*i],[x+.249*i,t]])
      dial(0,s-.011,y,.034,.021,.022,T("#413c36"),rim,8);
  }
  dial(2,x,t,h-.028,r,.028,T("#bcb6a5"),white,22);
  box(x-.041,t+.072,x+.113,t+.081,h,h+.012,T("#383039"));
  box(x+.092,t+.072,x+.119,t+.081,h,h+.014,T("#a8a095"));
}

function displayCase({T,box,m,pt,white,face,glassy,cap,cut}){
  const {x,t,w,d,h:H,sill:Z}=showcase,L=x-w/2,R=x+w/2,B=t-d/2,F=t+d/2;
  const iron=T("#504c3d"),brass=T("#ac9d74"),paper=T("#fbf6df"),velvet=T("#2c2536");
  box(L+.044,B+.047,R-.044,F-.048,.009,.105,T("#261c13"));
  box(L,B,R,F,.103,Z-.031,T("#c6a15e"));
  box(L-.012,B-.01,R+.012,F+.01,Z-.045,Z,iron);
  box(L+.016,B+.019,R-.016,F-.014,Z-.015,Z+.013,velvet);
  for(const s of [L,R])for(const y of [B,F]){
    box(s-.012,y-.012,s+.012,y+.012,Z,H,iron);
    box(s-.014,y-.014,s+.014,y+.014,Z,Z+.049,brass);
  }
  // Dry glazing in four channels. Keep the case transparent when
  // passing its side, with a real shelf and tilted objects behind it.
  if(glassy && cap>Z+.03){
    const z=Math.min(H,cap);
    const a=.990976,b=.134036;
    for(const [s,y,S,Y,n] of [[L,F,R,F,[b,a,0]],[R,B,L,B,[-b,-a,0]],
        [R,F,R,B,[a,-b,0]],[L,B,L,F,[-a,b,0]]]){
      glassy.quad([pt(s,y,Z),pt(S,Y,Z),pt(S,Y,z),pt(s,y,z)],n,[.716,.795,.766,78/255]);
    }
  }
  if(!cut && cap>H){
    box(L-.014,B-.013,R+.014,F+.013,H-.015,H+.008,brass);
    box(L+.013,B+.009,R-.014,F-.012,H-.024,H-.013,T("#ece6c7"));
  }
  // Recreate the density and colours of the November installation
  // with solid cards and relief. No video or photograph enters a mesh.
  const plum=T("#927394"),leaf=T("#b7c778"),ink=T("#85786b");
  face(L+.124,F+.002,R-.117,.321,.769,paper);
  face(L+.124,F+.003,R-.117,.698,.769,plum);
  for(let j=0;j<4;j++) {
    const s=L+.149+.262*j;
    face(s,F+.004,s+.219,.346,.465,ink);
    for(let k=0;k<3;k++)face(s,F+.004,s+.19+k*.012,.525+.046*k,.536+.046*k,ink);
  }
  box(L-.01,F-.016,R+.01,F+.01,H-.004,H+.143,paper);
  face(L+.07,F+.014,R-.08,H+.109,H+.127,plum);
  for(let i=0;i<9;i++){
    const s=L+.144+.122*i;
    face(s,F+.013,s+.083,H+.039,H+.063,i%3?ink:leaf);
  }
  box(L+.012,B+.027,R-.016,B+.077,Z+.014,H-.022,T("#dfdac5"));
  face(L+.024,B+.08,R-.024,Z+.095,1.733,plum);
  for(let j=0;j<3;j++){
    const s=L+.073+.411*j;
    face(s,B+.085,s+.391,Z+.214,1.702,paper);
    face(s+.015,B+.088,s+.376,1.646,1.681,j===1?leaf:brass);
    for(let k=0;k<9;k++){
      const z=1.102+k*.05;
      face(s+.029,B+.088,s+.336-(k%3)*.023,z,z+.009,ink);
    }
    if(j!==1)face(s+.024,B+.09,s+.369,1.109,1.325,leaf);
    for(let k=0;k<3;k++)face(s+.019+.119*k,B+.089,s+.124+.119*k,1.529,1.618,k===1?iron:brass);
  }
  // Thin inclined risers, an open folio, a smaller upright card and
  // separate labels lying flat on the dark fabric.
  function slope(s,w,y,d,h,rise,c,border){
    if(cap<h+rise)return;
    const p=(u,v,a=0)=>pt(s+u,y-v,h+rise*v/d+a);
    const q=(u,v,U,V,a,col)=>m.quad([p(u,v,a),p(U,v,a),p(U,V,a),p(u,V,a)],null,col);
    q(0,0,w,d,0,border);
    q(.012,.011,w-.012,d-.011,.003,c);
    for(const u of [0,w])m.quad([p(u,0),p(u,d),p(u,d,-rise),p(u,0,-.009)],null,iron);
    if(w>.52)q(.5*w-.004,0,.5*w+.004,d,.005,ink);
  }
  slope(x-.282,.71,F-.264,.305,Z+.076,.141,T("#dfbd76"),brass);
  slope(x-.539,.196,F-.268,.117,Z+.022,.236,T("#e3ca94"),iron);
  for(const [s,w] of [[L+.065,.238],[x-.112,.403],[R-.232,.148]]){
    box(s,F-.214,s+w,F-.054,Z+.015,Z+.022,white);
    for(let j=0;j<3;j++)box(s+.024,F-.191+j*.034,s+w-.036,F-.185+j*.034,Z+.022,Z+.024,ink);
  }
}
