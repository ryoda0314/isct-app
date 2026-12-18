// The sports field has a lower datum than the W6 parking court.
// All components are geometry, including the two cabinet fronts.
import { objectFrame } from "./campus3dJoinery.js";
import { inscription } from "./campus3dWestEight.js";
import { six, club, sixCheek, stairEdges } from "./campus3dWestFieldPlan.js";
import { ASHLAR, POLISHED_STEEL, SILL_LIGHT, PORCH_GRANITE } from "./campus3dSunMaterials.js";

const half=Math.PI/2, silver=[.682,.678,.679,POLISHED_STEEL],dark=[.146,.159,.177,1];
const concrete=[.714,.695,.668,ASHLAR], light=[.852,.833,.791,1],ivory=[.94,.928,.899,1];
const granite=[.714,.689,.669,PORCH_GRANITE],brass=[.744,.576,.342,POLISHED_STEEL];
const red=[.734,.171,.131,1], white=[.95,.951,.914,1],enamel=[.855,.841,.814,1];
const grey=[.491,.502,.512,1],slate=[.267,.28,.307,1], steel=[.558,.563,.583,POLISHED_STEEL];
const warm=[1,.896,.685,SILL_LIGHT], cool=[.827,.907,.996,SILL_LIGHT];
const local=(m,g,F)=>objectFrame(m,g,F.origin,F.angle);

function cabinet(F,post=false){
  if(post){
    F.box(-.21,.21,-.144,-.006,.232,.982,grey);
    F.plane(-.202,.202,-.148,.251,.974,silver);
    F.box(-.042,.042,-.162,-.151,.811,.852,dark);
  }else{
    F.box(-.223,.223,-.364,-.016,0,.115,slate);
    F.box(-.231,.231,-.38,0,.092,.726,enamel);
  }
  const Q=post?F.at(0,-.012,1.284):F.at(0,-.199,.383);
  Q.box(-.224,.224,-.178,.013,0,.537,enamel);
  Q.plane(-.143,.16,-.181,.089,.412,[.216,.264,.278,.5]);
  Q.plane(-.106,.125,-.184,.142,.352,[.143,.143,.167,1]);
  Q.box(-.101,.105,-.203,-.187,.123,.176,[.785,.408,.146,1]);
  Q.box(-.19,-.165,-.205,-.172,.152,.329,slate);
  Q.box(-.221,.221,-.189,-.026,.422,.537,red);
  inscription(Q,"AED",.025,-.194,.441,.079,white,.254);
  for(const side of [-1,1]){
    const H=Q.at(side*.223,-.087,0,side*half);
    H.plane(-.066,.066,-.004,.039,.503,red);
    for(let i=0;i<3;i++)inscription(H,"AED"[i],0,-.009,.328-i*.119,.098,white,.102);
  }
}
function bins(F){
  F.box(-.514,.514,.019,.488,.014,.835,ivory);
  F.box(-.493,.493,.024,.49,0,.052,slate);
  F.box(-.007,.007,.011,.03,.048,.831,grey);
  for(const [x,c] of [[-.256,[.644,.163,.058,1]],[.256,[.888,.572,.141,1]]]){
    F.box(x-.204,x+.204,-.006,.021,.443,.64,c);
    F.box(x-.15,x+.15,-.014,.003,.524,.594,dark);
    F.box(x-.135,x+.133,-.017,-.012,.475,.489,white);
  }
}
function sixDoor(G){
  // Looking west. A light aggregate finish wraps the angled pavement
  // into the two rounded returns of the 1F recess.
  const F=G.at(71.4,7.9,.2,half);
  for(const side of [-1,1]){
    const curve=sixCheek(side);
    for(let i=1;i<curve.length;i++){
      const a=curve[i-1],b=curve[i],t=(i-.5)*half/10;
      F.face([...a,0],[...b,0],[...b,2.55],[...a,2.55],
        [-side*Math.cos(t),-Math.sin(t),0],granite);
    }
    const x=side*1.098;
    F.box(x-.009,x+.009,.618,1.497,0,2.552,granite);
    F.box(x-.277*side-.025,x-.277*side+.025,1.416,1.542,.011,2.366,slate);
    const lo=side>0?.818:-1.094,hi=side>0?1.094:-.818;
    F.box(lo,hi,1.431,1.516,.066,2.274,[.206,.226,.236,1]);
    F.box(lo,hi,1.393,1.456,.018,.093,steel);
  }
  F.box(-1.73,1.73,.003,1.522,2.528,2.554,[.319,.316,.312,1]);
  F.box(-1.072,1.072,1.411,1.518,2.33,2.55,slate);
  F.plane(-.79,.79,1.405,2.355,2.484,cool);
  F.box(-1.702,1.702,.003,1.486,-.034,.014,[.821,.802,.764,1]);
  F.box(-.814,.814,1.304,1.55,.011,.026,silver);
  F.box(-.867,.867,1.568,2.702,.002,.014,[.131,.217,.238,1]);
  const key=F.at(1.075,1.043,0,-half);
  key.box(-.096,.096,-.052,-.001,1.111,1.455,silver);
  key.plane(-.058,.058,-.054,1.236,1.398,dark);
  key.plane(-.044,.043,-.056,1.247,1.276,[.28,.712,.436,.5]);
  inscription(F,"W6",2.319,-.029,1.539,.191,brass,.424);
  // Notice on the parking side wall and three recessed balconies.
  F.box(6.619,7.123,-.032,.005,1.129,1.722,ivory);
  for(let i=0;i<5;i++)F.plane(6.721,7.022,-.039,1.519-i*.052,1.534-i*.052,grey);
  for(const [l,r] of [[-4.372,-3.093],[1.514,10.796]]){
    const n=Math.ceil((r-l)/1.04);
    for(let i=0;i<n;i++){
      const x=l+i*(r-l)/n;
      F.box(x+.006,x+(r-l)/n-.007,-.945,-.028,2.858,14.357,
        [i%2===0?.799:.813,.795,.782,1]);
    }
  }
  F.box(-3.094,1.534,-.945,-.02,13.118,14.357,concrete);
  F.box(-4.379,10.798,-.981,-.937,14.351,14.423,grey);
  for(const z of [3.55,6.85,10.15]){
    F.box(-3.105,1.512,-.958,.011,z-.227,z+.003,concrete);
    F.box(-3.111,1.527,-.966,-.935,z-.046,z+.018,silver);
    for(const x of [-2.036,.313])F.box(x-.024,x+.024,-.91,-.864,z,z+1.05,silver);
    const g=F.at(.72,-.145,z);
    g.box(-.31,.31,-.136,.01,1.916,2.496,[.682,.687,.655,1]);
    g.tube([0,-.143,2.21],[0,-.158,2.21],.202,grey,slate,14);
    for(let h=-3;h<=3;h++)
      g.box(-.209,.209,-.174,-.154,2.202+h*.055,2.212+h*.055,grey);
  }
  // DSCN4010-1: the transfer strip is parallel to the facade.
  const P=G.at(71.986,10.318,0);
  const paint=[.948,.934,.913,1],L=7.81,W=1.116;
  for(const x of [0,W])P.box(x-.044,x+.044,0,L,.019,.033,paint);
  for(const y of [0,L])P.box(-.044,W+.044,y-.046,y+.046,.019,.033,paint);
  for(let j=0;j<7;j++){
    const y=.124+j*1.086;
    P.line(0,y,W,y+.72,.02,.033,.196,paint);
  }
}
function liftBay(G){
  // Align to the measured 2.4 m lift opening. The blockwork, call
  // panel and bins are on the north face, clear of the moving leaves.
  const F=G.at(64,3.24,.2,Math.PI);
  for(const [l,r] of [[-2.885,-.711],[.711,1.954],[-.711,.711]]){
    const lo=l<-.7 && r>.7?2.344:0;
    for(let j=0;j<15;j++){
      const z=.219*j;
      if(z<lo)continue;
      for(let x=l-(j%2)*.237;x<r;x+=.474){
        const value=.693+Math.sin(135*x+17*j)*.031;
        const a=Math.max(x+.003,l),b=Math.min(x+.471,r);
        if(b-a>.006)F.plane(a,b,-.055,z+.003,z+.216,[value,value*.993,value*.981,ASHLAR]);
      }
    }
  }
  for(const x of [-.731,.731])F.box(x-.068,x+.068,-.087,.043,0,2.375,silver);
  F.box(-.799,.799,-.087,.024,2.313,2.402,silver);
  F.box(.714,.813,-.114,-.068,1.051,1.396,slate);
  F.plane(.739,.794,-.12,1.278,1.339,[.84,.227,.163,.5]);
  F.box(-1.154,-.861,-.082,-.047,1.224,1.606,ivory);
  F.plane(-1.13,-.88,-.087,1.509,1.571,[.924,.74,.255,1]);
}

// The blue-grey field grilles stand in front of the two rows of
// windows. Keep the different end bays from the measured footprint.
function louvres(G,f){
  for(const w of f.windows){
    if(w.kind!=="grille")continue;
    const p=w.coords.map(club.local);
    if(!p.every(([,v])=>-v>8.66))continue;
    const l=Math.min(p[0][0],p[1][0]),r=Math.max(p[0][0],p[1][0]);
    const F=G.at(r,8.733,w.bottom,Math.PI),L=r-l,H=w.top-w.bottom;
    const n=Math.round(L/.115);
    for(const z of [0,H-.036])F.box(.004,L-.004,-.072,.022,z,z+.036,steel);
    F.plane(.01,L-.01,.012,.03,H-.033,[.348,.355,.374,1]);
    for(let j=0;j<=n;j++){
      const x=(L-.036)*j/n+.018;
      const a=x-.021,b=x+.017;
      F.face([a,-.082,.018],[b,-.021,.018],[b,-.021,H-.018],[a,-.082,H-.018],
        [.848,-.529,0],grey);
      F.plane(a-.006,a+.011,-.082,.01,H-.01,silver);
    }
  }
  // Round wall unit above the arcade in wext3-1.
  const F=G.at(52.112,8.746,7.518,Math.PI);
  F.tube([0,.014,0],[0,-.163,0],.372,slate,light,24);
  F.tube([0,-.166,0],[0,-.176,0],.316,silver,ivory,24);
  for(let j=0;j<12;j++){
    const t=j*Math.PI/6,s=Math.sin(t),c=Math.cos(t);
    F.tube([s*.246,-.18,c*.246],[s*.289,-.18,c*.289],.011,slate,null,4);
  }
  // No readable time in the image: leave it as a dial without hands.
  G.box(.04,66.2,8.693,8.852,2.434,2.551,light);
}
function arcadeSkin(F,f){
  const coating=[.854,.84,.789,1], skirting=[.405,.412,.407,1];
  for(const [x0,x1,y] of [[0,16.81,8.71],[16.8,62.204,6.5],[62.194,66.202,6.85]]){
    const W=F.at(x1,y+.035,0,Math.PI);
    function fill(a,b,u,v,c=coating){
      if(b-a<.005 || v-u<.005)return;
      W.box(x1-b,x1-a,.002,.072,u,v,c);
    }
    const holes=f.windows.map(w=>{
      const [a,b]=w.coords.map(club.local);
      if(!b || Math.abs(a[1]+y)>.06 || Math.abs(b[1]+y)>.06)return;
      return [Math.min(a[0],b[0]),Math.max(a[0],b[0]),w.bottom,w.top];
    }).filter(Boolean).sort((a,b)=>a[0]-b[0]);
    let s=x0;
    for(const [a,b,z,h] of holes){
      fill(s,a,-.03,2.498);
      fill(a,b,-.03,z);
      fill(a,b,h,2.498);
      fill(s,z>.21?b:a,.023,.104,skirting);
      s=b;
    }
    fill(s,x1,-.03,2.498);
    fill(s,x1,.023,.104,skirting);
  }
  F.box(16.775,16.849,6.475,8.723,0,2.47,coating);
  F.box(62.186,62.232,6.516,6.852,.025,2.457,coating);
  F.box(16.788,66.21,6.493,8.705,-.009,.02,[.334,.34,.352,1]);
  for(let i=0;i<36;i++){
    const x=16.796+1.373*i;
    F.box(x,x+.008,6.536,8.682,.019,.022,dark);
  }
}
function arcade(F){
  for(let i=0;i<7;i++){
    const x=20.327+7.01*i;
    F.box(x-.413,x+.413,7.097,7.34,2.365,2.461,slate);
    F.box(x-.38,x+.38,7.111,7.329,2.356,2.367,cool);
    F.box(x-.546,x+.546,9.408,9.804,.001,.013,concrete);
    for(let j=-4;j<=4;j++)F.box(x-.332,x+.331,9.594+.028*j,9.606+.028*j,.015,.021,grey);
  }
  // The camera looks along the pitch. Keep drainage, covers and the
  // strip of green grating level with the black path.
  for(let i=0;i<21;i++){
    const x=2.13+i*3;
    F.box(x+.007,x+2.997,10.674,10.951,.002,.023,[.292,.633,.533,1]);
    for(let h=0;h<3;h++)F.box(x+.012,x+2.992,10.702+h*.094,10.717+h*.094,.023,.027,[.145,.378,.312,1]);
    F.box(x,x+3,10.58,10.672,.002,.023,concrete);
  }
  for(const x of [18.16,25.21,32.27,39.33,46.28,49.83,53.44,60.19]){
    const A=F.at(x,6.559,.05,Math.PI);
    A.box(-.59,.59,.001,.095,2.132,2.205,silver);
    A.box(.495,.671,.002,.07,1.227,1.376,steel);
    A.plane(.51,.648,-.005,1.264,1.33,light);
  }
  // The through route under the north landing is clear.
  F.box(66.175,69.223,6.835,8.389,-.012,.014,[.567,.561,.549,1]);
  for(const x of [66.258,69.101]){
    F.box(x-.034,x+.034,7.022,8.366,2.789,2.879,light);
    F.box(x-.611,x-.136,7.552,7.746,2.739,2.774,warm);
  }
}
function metalStair(G){
  for(const {a,b,lo,hi} of stairEdges()){
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const H=G.at(a[0],a[1],lo,Math.atan2(b[1]-a[1],b[0]-a[0]));
    const rise=hi-lo;
    for(const z of [.134,.937,1.029])
      H.tube([0,0,z],[length,0,z+rise],z>1?.033:.018,steel,null,6);
    const n=Math.round(length/.114);
    for(let i=0;i<=n;i++){
      const x=length*i/n,z=rise*i/n;
      H.tube([x,0,z-.128],[x,0,z+1.109],i%6===0?.021:.014,steel,null,5);
    }
    // Fascia along the sloping stringer and each return landing.
    const l=-.254,h=.037;
    for(const y of [-.052,.052]){
      const A=[0,y,l],B=[length,y,l+rise],C=[length,y,h+rise],D=[0,y,h];
      if(y<0)H.face(A,B,C,D,[0,-1,0],light);
      else H.face(B,A,D,C,[0,1,0],light);
    }
    H.face([0,-.052,h],[length,-.052,h+rise],[length,.052,h+rise],[0,.052,h],
      [-rise/length,0,1],concrete);
  }
  for(const z of [3,6]){
    G.box(66.197,69.20,6.788,8.398,z-.287,z-.029,light);
    G.box(66.196,69.221,1.99,3.583,z-1.773,z-1.504,light);
    for(const [x,y,h] of [[67.26,7.67,z-.31],[67.55,2.418,z-1.79]]){
      G.tube([x,y,h+.026],[x,y,h-.009],.107,slate,warm,12);
    }
  }
  // Deep white folded roof, with the underside visible on the way up.
  // The original generic outer frame would otherwise add steel legs
  // and a second flight that cuts through the real landing.
  G.box(66.196,69.22,5.8,8.443,8.911,9.122,ivory);
  for(let i=0;i<2;i++){
    const a=1.985,b=5.817,h=7.704+i*.187,t=9.107+i*.187;
    const x0=66.157,x1=69.237;
    if(i)G.face([x0,a,h],[x1,a,h],[x1,b,t],[x0,b,t],[0,-.344,.939],light);
    else G.face([x1,a,h],[x0,a,h],[x0,b,t],[x1,b,t],[0,.344,-.939],ivory);
  }
  G.box(66.17,69.239,1.936,2.023,7.679,7.92,ivory);
  G.box(66.276,66.463,2.194,3.46,.01,7.696,light);
  G.box(66.207,66.547,6.846,7.097,.027,8.916,light);
  for(const [x,y,h] of [[67.261,7.682,8.905],[67.661,2.334,7.825]]){
    G.tube([x,y,h+.015],[x,y,h-.044],.121,slate,warm,12);
  }
  const x=69.239;
  for(const [s,t,a,b] of [[1.99,5.8,7.878,9.257],[5.8,8.414,9.092,9.092]]){
    G.face([x,s,a-.172],[x,t,b-.172],[x,t,b+.023],[x,s,a+.023],[1,0,0],ivory);
  }
}
function sixCorner(P){
  // Perforated return turns the SE corner instead of exposing the
  // narrow ends of the screened gallery.
  P.plane(-8.984,-4.357,-.026,3.053,16.182,[.679,.715,.759,1]);
}
export function fieldPiece(m,f,g,look){
  const id=f.westPiece;
  const G=local(m,g,six),C=local(m,g,club);
  switch(id){
    case "six":{
      sixDoor(G);
      liftBay(G);
      if(look.screen)sixCorner(local(look.screen,g,six).at(71.42,7.9,0,half));
      for(let i=0;i<4;i++){
        const y=-1.04+i*1.519;
        G.box(71.416,71.479,y-.034,y+.031,3.049,16.223,steel);
      }
      G.box(71.397,71.455,-1.083,3.522,3.015,3.095,steel);
      G.box(71.385,71.47,-1.083,3.522,16.134,16.202,silver);
      return false;
    }
    case "sixAED": cabinet(G.at(62.444,3.288,.2,Math.PI));return true;
    case "sixBins": bins(G.at(65.997,3.739,.2,Math.PI));return true;
    case "clubBox": cabinet(C.at(59.131,8.092),true);return true;
    case "club": arcadeSkin(C,f);arcade(C);return false;
    case "clubStair":metalStair(C);return true;
    case "clubShade":louvres(C,f);return false;
    case "pitchPier":{
      const [u,v]=club.local(f.coords[0]);
      C.box(u-.006,u+.615,-v-.006,-v+.614,.006,.077,slate);
      C.box(u-.039,u+.642,-v-.027,-v+.624,2.38,2.50,light);
      C.box(u-.036,u+.631,6.545,8.66,2.288,2.465,light);
      return false;
    }
    default:return false;
  }
}
