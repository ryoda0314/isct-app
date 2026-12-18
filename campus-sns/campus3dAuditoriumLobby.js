// 70周年記念講堂。図上の軸と雁行するサッシを外観・床・当たり判定で共有。
// 照合箇所は hall-observations.md。大きな面の光は lobbyLight で計算する。
import {toXY,foldedScreenBays} from "./campus3dFeatures.js";
import {lobbyFrame,cloakLayout} from "./campus3dAuditoriumPlan.js";

export function addLobby({m},f,z,T,cutTop) {
  if(!f.hostRef || !f.lobby?.screen)return;
  const {u,v,xy,st}=lobbyFrame(f.hostRef,toXY);
  const up=[0,0,1], east=[...u,0],west=east.map(a=>-a),south=[-v[0],-v[1],0];
  const C=key=>[...T(key).slice(0,3),83/255], limit=Math.min(5.52,cutTop-z);
  const metal=C("#392f2a"),lip=C("#86776b"),base=C("#434139"),top=C("#bab0a1"),mortar=C("#675242");
  // Only the dedicated solid glazing uses a pure blue material marker.
  const frost=[0,0,1,83/255];
  const P=(s,t,h)=>[xy(s,t),z+Math.min(limit,h)];
  const box=(a,b,l,r,lo,hi,c)=>{
    if(lo>=limit)return;
    hi=Math.min(limit,hi);
    m.prism([xy(a,l),xy(b,l)],[xy(a,r),xy(b,r)],[z+lo,z+lo],[z+hi,z+hi],
      {top:c,side:c,bottom:c},{bottom:true});
  };
  // Inside surface of the same pressed glass as on the lawn side.
  // The blade returns have depth. Keep both panes and hardware clear
  // of the existing 45 mm outside rails to prevent coplanar surfaces.
  for(const [A,B,D] of foldedScreenBays(f.lobby.screen)){
    const [a,y]=st(A),[b,t]=st(B),[,d]=st(D);
    const len=Math.hypot(t-y,b-a),dx=(b-a)/len,dy=(t-y)/len;
    const n=[v[0]*dx-u[0]*dy,v[1]*dx-u[1]*dy,0];
    const at=(q,k)=>xy(a+q*dx-k*dy,y+q*dy+k*dx);
    const p=(q,k,h)=>[at(q,k),z+Math.min(limit,h)];
    const trim=(l,r,q,h,w,c)=>{
      if(h>=limit)return;
      const j=z+Math.min(limit,w);
      m.prism([at(l,.032),at(r,.032)],[at(l,q),at(r,q)],[z+h,z+h],[j,j],
        {top:c,side:c,bottom:c},{bottom:true});
    };
    m.quad([p(0,.048,.02),p(len,.048,.02),p(len,.048,5.52),p(0,.048,5.52)],n,frost);
    for(const x of [.004,len-.04])trim(x,x+.04,.10,.015,5.53,metal);
    trim(.037,.052,.091,.01,5.52,lip);
    // 0668: three intermediate rails. The upper one is also visible
    // from the lawn in 0671. Two small catches at the lowest rail.
    for(const h of [.024,1.212,3.006,4.922,5.481]){
      trim(0,len,.103,h-.017,h+.017,metal);
      trim(.032,len-.027,.1035,h+.015,h+.022,lip);
    }
    for(const q of [.25*len,.74*len]){
      trim(q-.021,q+.021,.124,1.207,1.257,metal);
      trim(q-.017,q+.017,.127,1.241,1.253,top);
    }
    box(b-.044,b+.016,d+.008,t+.072,0,5.52,metal);
    box(b-.047,b-.042,d+.07,t-.035,.043,5.43,lip);
    trim(0,len,.154,.013,.043,base);
  }
  // South reveal, low brick dado and framed plaque to the right of
  // the window when facing south. Lettering is illegible in DSC_0668.
  box(-25.48,1.39,110.365,110.426,.002,2.49,mortar);
  box(-25.48,1.39,110.331,110.425,2.478,2.524,top);
  box(-25.48,1.39,110.352,110.42,.004,.079,base);
  box(1.538,1.594,110.38,114.61,.003,2.49,mortar);
  box(1.55,1.639,110.35,114.614,2.478,2.524,top);
  box(1.548,1.612,110.37,114.61,.004,.096,base);
  box(1.54,1.611,110.648,112.643,2.728,4.629,metal);
  box(1.606,1.617,110.695,112.597,2.78,4.578,C("#3a4641"));
  for(const h of [2.76,4.58])box(1.616,1.642,110.668,112.614,h,h+.016,lip);
  for(const t of [110.674,112.594])box(1.616,1.642,t,t+.016,2.76,4.596,lip);
  // Two small prohibition pictograms, as visible on the pier and tile.
  for(const [x,y,isPier] of [[1.601,111.45,false],[4.929,111.119,true]]){
    const plane=(s,h,k=.002)=>P(x+(isPier?s:k),y+(isPier?k:s),1.621+h);
    const n=isPier?[...v,0]:east;
    const flat=(a,b,l,r,c)=>m.quad([plane(a,l),plane(b,l),plane(b,r),plane(a,r)],n,c);
    if(!isPier)box(x-.005,x+.001,y-.09,y+.09,1.443,1.756,C("#c4c0ae"));
    const ink=C("#363534"),red=C("#a44035");
    const point=(j,r)=>plane(Math.cos(j*Math.PI/9)*r,.023+Math.sin(j*Math.PI/9)*r,.004);
    for(let j=0;j<18;j++)m.quad([point(j,.068),point(j+1,.068),point(j+1,.055),point(j,.055)],n,red);
    flat(-.047,.038,.015,.024,ink);
    flat(-.049,.043,-.079,-.061,ink);
    flat(-.062,.06,-.104,-.095,ink);
    m.quad([plane(-.044,.074,.006),plane(.049,-.017,.006),plane(.041,-.026,.006),plane(-.053,.065,.006)],n,red);
  }
  // Three actual timber doorways, set into deep timber linings. The
  // animated leaves, windows and pulls are still handled by Doors.
  let prev=114.61;
  const wall=f.walls.find(w=>w.doorFinish==="timber" && w.doors?.length===3);
  if(wall){
    const [,end]=st(toXY(wall.coords[0]));
    for(const [start,finish] of wall.doors.slice().reverse()){
      const a=end-finish,b=end-start;
      box(1.546,1.576,prev,a-.059,0,.095,base);
      prev=b+.059;
      for(const t of [a-.065,b]){
        box(1.544,1.616,t,t+.065,0,2.278,metal);
        box(1.614,1.623,t+.012,t+.028,0,2.278,lip);
      }
      box(1.545,1.616,a,b,2.20,2.277,metal);
      box(1.558,1.605,a-.05,b+.05,2.272,2.296,lip);
      box(1.555,1.62,a-.058,b+.058,.002,.009,lip);
    }
    box(1.546,1.576,prev,130.446,0,.095,base);
  }
  for(const it of f.items)if(it.lobbyPier){
    const [a,b,,d]=it.coords.map(p=>st(toXY(p)));
    box(a[0]-.009,b[0]+.009,a[1]-.009,d[1]+.009,.003,.108,base);
    box(a[0]-.005,b[0]+.005,a[1]-.005,d[1]+.005,.109,.123,lip);
  }
  // High east glazing above the main entrance. Keep the two exposed
  // courses up to the soffit, including the reveal into the roof void.
  const {a,b,lower,top:head,mid,left}=f.lobby.entrance ||
    {a:122.91,b:133.60,lower:2.794,top:5.403,mid:4.321,left:124.36};
  box(7.143,7.201,108.73,left-.02,.004,.113,base);
  const step=(b-a)/18,high=Math.min(head,limit-.018);
  if(high>lower){
    for(let i=0;i<18;i++){
      const l=a+step*i,r=l+step;
      m.quad([P(7.147,l,lower),P(7.147,r,lower),P(7.147,r,high),P(7.147,l,high)],west,frost);
      box(7.092,7.17,l-.018,l+.018,lower-.02,high+.014,metal);
      if(i===17)box(7.09,7.17,r-.018,r+.02,lower-.02,high+.014,metal);
    }
    for(const h of [lower,mid,high])box(7.083,7.184,a-.015,b+.015,h-.02,h+.02,metal);
  }
  box(7.038,7.182,a,b,lower-.079,lower-.014,top);
  box(7.134,7.203,122.925,left-.037,.113,lower-.084,mortar);
  if(f.lobby.entrance){
    const {right}=f.lobby.entrance;
    // Continuous bronze head above the three swinging pairs. Keep the
    // lower edge clear of the hinges and set it back under the sill.
    box(7.167,7.532,left-.046,right+.046,2.201,2.494,metal);
    box(7.152,7.54,left-.053,right+.053,2.238,2.256,lip);
    box(7.176,7.718,122.936,133.562,2.472,2.539,base);
    box(7.152,7.765,122.936,133.562,2.534,2.568,lip);
  }
  // Projecting sill and termination of the cloakroom counter.
  box(4.485,7.068,130.108,130.19,.843,.880,base);
  box(4.497,7.074,130.116,130.20,.875,.898,lip);
  box(4.479,7.137,130.169,130.279,2.18,2.226,metal);
  if(f.lobby.cloakroom && limit>2.48)cloakroomDetails({m,P,box,C,west,east,up,ticket:f.lobby.ticket});
  // Edge of the raised ceiling along the south strip. Close the gap
  // above the lower ceiling instead of letting the window see its back.
  m.quad([P(1.38,112.76,4.18),P(5.72,112.76,4.18),P(5.72,112.76,5.54),P(1.38,112.76,5.54)],south,C("#c2bcb2"));
  m.quad([P(5.72,112.76,4.18),P(5.72,134,4.18),P(5.72,134,5.54),P(5.72,112.76,5.54)],east,C("#c2bcb2"));
  box(1.383,5.729,112.741,112.86,4.153,4.196,C("#a89983"));
  box(5.635,5.754,112.743,133.96,4.153,4.196,C("#a89983"));
  m.quad([P(-25.52,108.637,5.506),P(7.21,108.637,5.506),P(7.21,110.70,5.506),P(-25.52,110.70,5.506)],
    up.map(x=>-x),C("#c9c4b6"));
  box(-25.55,7.21,108.69,109.11,5.362,5.517,C("#787368"));
  box(-25.48,7.23,109.072,109.136,.016,.055,metal);
}

// University manual, page 31, k70-120.jpeg and k70-121.jpeg. Compare
// both faces in estimate-cloakroom.py. The boxes and the fixed furniture
// share their footprints with lobbyPlan. The printed marks are schematic.
function cloakroomDetails({m,P,box,C,west,east,up,ticket}) {
  const plate=C("#d6c9a9"),trim=C("#8f856e"),shadow=C("#38302b");
  const black=C("#1c1917"),brass=C("#b89562"),red=C("#b82a1b");
  const chrome=C("#ada898"),lead=C("#4a4541"),border=C("#666051");
  const stone=C("#322c29"),sheet=C("#e9e2cf"),screw=C("#756c5c");
  const hinge=C("#c6bba0"),white=C("#d1cdbf");
  const triangle=(a,b,d,n,c)=>{for(const pt of [a,b,d])m.vert(...pt,n,c)};
  // A polished return is visible at right. The cap continues under the
  // brick, while the upright ends at the rear of the narrow reveal.
  box(4.476,7.137,130.171,130.23,2.139,2.286,C("#ba7650"));
  box(6.951,7.149,130.186,130.215,.079,2.235,C("#a86036"));
  box(6.942,6.964,130.128,130.195,.073,2.141,stone);
  box(4.591,4.64,130.136,130.183,.058,.939,stone);
  box(4.591,4.64,130.136,130.555,.922,2.137,stone);
  box(6.856,6.939,130.136,130.324,.922,2.137,stone);
  box(6.89,7.127,130.32,130.325,.942,2.24,C("#c3c1b5"));
  box(4.61,4.665,130.166,130.583,.94,2.119,lead);
  box(4.61,6.863,130.139,130.485,2.092,2.14,stone);
  box(6.861,6.952,130.139,130.316,2.092,2.14,stone);
  box(4.597,6.952,130.133,130.161,2.128,2.142,C("#73645a"));
  box(4.606,6.942,130.132,130.14,2.095,2.13,C("#635850"));
  box(4.622,6.94,130.129,130.14,2.092,2.097,C("#9b8975"));
  for(const x of [4.602,6.95])box(x-.007,x+.007,130.128,130.142,.079,2.131,border);
  for(const x of [4.637,6.855])box(x,x+.005,130.133,130.144,.94,2.122,lead);
  box(4.627,5.61,130.161,130.178,.102,.633,C("#9e6534"));
  for(let k=0;k<8;k++)box(4.648+.125*k,4.652+.125*k,130.158,130.164,.102,.635,C("#85512a"));
  box(5.552,5.567,130.133,130.16,.424,.581,chrome);
  if(ticket){
    const [a,b,,d]=cloakLayout.ticket;
    const mark=(s,t,h)=>P(a[0]+s*(b[0]-a[0])+t*(d[0]-a[0]),
      a[1]+s*(b[1]-a[1])+t*(d[1]-a[1]),h);
    const cell=(l,r,L,R,h,c)=>m.quad([mark(l,L,h),mark(l,R,h),mark(r,R,h),mark(r,L,h)],up,c);
    cell(0,1,0,1,.948,C("#ceb692"));
    for(let j=0;j<6;j++)for(let i=0;i<7;i++){
      const u=.068+i*.125,v=.083+j*.144;
      cell(u,u+.089,v,v+.103,.95,i<1||i>4?trim:shadow);
    }
  }
  // Shelf edge, joint line and triangular cantilever brackets.
  for(const h of cloakLayout.shelves){
    box(4.657,6.729,132.737,132.743,h+.002,h+.031,C("#99562e"));
    box(4.657,6.729,132.734,132.744,h+.027,h+.033,C("#be8046"));
  }
  for(const x of cloakLayout.uprights.slice(1)){
    for(const k of [-.008,.008]){
      triangle(P(x+k,132.749,.89),P(x+k,132.945,.692),P(x+k,132.945,.89),k>0?east:west,trim);
    }
    box(x-.008,x+.008,132.94,132.995,.692,.897,trim);
  }

  const panel=(x,t,width,z,h,c,depth=.006)=>box(x-depth,x,t-width/2,t+width/2,z,z+h,c);
  const disk=(x,t,z,r,c,n=12)=>{
    const ring=j=>P(x,t+r*Math.cos(Math.PI*2*j/n),z+r*Math.sin(Math.PI*2*j/n));
    for(let j=0;j<n;j++)triangle(P(x,t,z),ring(j+1),ring(j),west,c);
  };
  // A rolled annulus in the t-z plane, around the lock / signal lens.
  const turned=(x,t,z,profile,n=14)=>{
    const point=([d,r],k)=>P(x-d,t+r*Math.cos(2*Math.PI*k/n),z+r*Math.sin(2*Math.PI*k/n));
    for(let i=1;i<profile.length;i++)for(let j=0;j<n;j++){
      m.quad([point(profile[i-1],j),point(profile[i-1],j+1),
        point(profile[i],j+1),point(profile[i],j)],null,profile[i][2]);
    }
  };
  // Folded edges and pale enamel catches, projecting from the wall.
  for(const [,x,a,b,z,h] of cloakLayout.cases){
    const t=(a+b)/2;
    panel(x,t,b-a-.006,z+.003,h-z-.006,border,.003);
    const face=x===7.039?C("#ccc9be"):x===7.031?C("#d1be9b"):C("#d2c6ad");
    panel(x-.0028,t,b-a-.009,z+.005,h-z-.010,face,.0015);
    box(x-.003,x+.016,a+.003,a+.007,z+.007,h-.007,hinge);
    box(x-.006,x+.002,a+.009,b-.009,h-.009,h-.006,white);
    box(x-.006,x+.002,a+.009,b-.009,z+.004,z+.008,trim);
  }
  const [entry,control,screen]=cloakLayout.cases.map(q=>q[1]);
  // Raised four-sided bezel, a recessed dark glass screen, and the
  // switch beside it. The enclosure and the small printed tag sit at
  // different depths and must not merge in the front view.
  const surround=(x,w,h)=>{
    const p=(a,b)=>P(x,130.85+w*a,1.925+h*b);
    return [p(-1,-1),p(-1,1),p(1,1),p(1,-1)];
  };
  const rings=[surround(screen-.004,.1075,.085),surround(screen-.014,.105,.083),
    surround(screen-.014,.0817,.062),surround(screen-.008,.078,.059)];
  for(let k=0;k<3;k++)for(let i=0;i<4;i++){
    const a=rings[k],b=rings[k+1],j=(i+1)%4;
    m.quad([a[i],a[j],b[j],b[i]],k===1?west:null,[shadow,black,lead][k]);
  }
  m.quad(rings[3],west,C("#362722"));
  panel(screen-.006,130.789,.105,1.8,.025,sheet,.002);
  for(let row=0;row<2;row++)for(let j=0;j<8;j++)
    panel(screen-.008,130.744+j*.012,.004+(j%3)*.002,1.805+row*.009,.005,lead,.0013);
  panel(screen-.006,130.853,.071,1.465,.02,black,.005);
  for(let j=0;j<4;j++)panel(screen-.011,130.831+j*.014,.007,1.472,.004,trim,.001);
  // Tapered red cap with a rounded rectangular shoulder and a pin below.
  const hood=(x,w,h)=>{
    const q=(a,b)=>P(x,130.711+a*w,1.95+b*h);
    return [q(-1,-.8),q(-.73,-1),q(.74,-1),q(1,-.76),q(.83,.68),
      q(.7,.93),q(.48,1),q(-.45,1),q(-.72,.94),q(-.86,.68)];
  };
  const cover=[hood(screen-.004,.021,.022),hood(screen-.02,.02,.021),hood(screen-.025,.017,.017)];
  for(let i=0;i<10;i++){
    const [a,b,c]=cover,j=(i+1)%10;
    m.quad([a[i],a[j],b[j],b[i]],null,C("#8e1a0a"));
    m.quad([b[i],b[j],c[j],c[i]],null,i<2?C("#8f190d"):C("#e03a16"));
    triangle(P(screen-.026,130.711,1.95),c[j],c[i],west,red);
  }
  turned(screen-.022,130.711,1.929,[[0,.007],[.006,.006,C("#941e11")]]);
  disk(screen-.028,130.711,1.929,.006,C("#ab230f"));
  panel(screen-.011,130.711,.005,1.907,.027,lead,.018);
  disk(screen-.031,130.711,1.912,.004,chrome,8);
  panel(screen-.006,131.037,.035,1.8035,.038,C("#d3a52f"),.007);
  for(const dir of [-1,1]){
    const v=(a,h)=>P(screen-.014,131.037+dir*a,h);
    m.quad([v(.001,1.834),v(.013,1.815),v(.011,1.815),v(0,1.831)],west,border);
  }
  panel(screen-.013,131.037,.023,1.814,.002,border,.001);
  turned(screen-.004,131.037,1.776,[[0,.011],[.007,.011,screw],[.011,.008,chrome]]);
  disk(screen-.015,131.037,1.776,.008,black);
  panel(screen-.015,131.037,.0025,1.772,.007,chrome,.002);
  // Faded adhesive at the top and the partial notice on the wall.
  const tape=(t,z)=>P(7.033,t,z);
  m.quad([tape(130.696,2.071),tape(130.69,2.084),tape(130.751,2.064),tape(130.757,2.051)],west,C("#c7b798"));
  panel(7.124,130.454,.269,1.293,.618,C("#cbd0d8"));
  for(let i=0;i<11;i++){
    const h=1.393+i*.029;
    const tint=i===4?C("#a84d42"):C("#656683");
    const start=130.329+(i%4)*.018;
    panel(7.117,(start+130.56)*.5,130.56-start,h,.003,tint,.002);
    panel(7.117,130.392,.129-(i%4)*.021,h-.01,.0025,tint,.003);
  }
  for(let j=0;j<3;j++)panel(7.119,130.45,.24,1.819+j*.005,.0037,C("#a54744"));
  for(let j=0;j<4;j++)panel(7.119,130.434,.212-(j%2)*.022,1.852+j*.012,.0035,C("#5d7198"));
  disk(7.114,130.506,1.681,.068,C("#a1251d"),32);
  for(let j=0;j<3;j++)panel(7.113,130.512,.083+j*.005,1.652+j*.012,.0025,sheet,.002);
  for(const t of [130.683,130.83,130.978]){
    panel(7.124,t,.137,1.282,.133,plate,.015);
    panel(7.108,t,.101,1.306,.094,border,.006);
    for(const d of [-.024,.024])panel(7.102,t+d,.016,1.344,.037,shadow);
  }
  // The upper window has two rows of five light labels. The lower
  // recess has dark switches, the grille is flanked by two slotted groups.
  const X=control,H=X-.005,F=X-.012;
  panel(H,131.393,.375,1.636,.179,black,.006);
  panel(H,131.393,.375,1.411,.168,shadow,.006);
  panel(F,131.393,.354,1.423,.143,black,.003);
  panel(H,131.387,.126,1.829,.026,black);
  panel(H,131.396,.124,1.16,.019,black);
  for(let j=0;j<5;j++){
    const t=131.393+.068*(j-2);
    for(const h of [1.674,1.742]){
      panel(F,t,.056,h,.038,plate,.002);
      for(let k=0;k<3;k++)panel(F-.002,t+(k-1)*.01,.005,h+.014,.007,shadow,.001);
    }
    panel(F-.003,t,.05,1.489,.053,C("#26201e"));
    panel(F-.009,t,.029,1.511,.009,j===2?red:trim,.004);
    panel(F-.005,t,.032,1.467,.013,lead);
  }
  panel(F-.01,131.505,.036,1.476,.051,plate);
  panel(F-.004,131.501,.074,1.442,.009,hinge);
  for(const t of [131.217,131.573]){
    panel(H,t,.139,1.198,.147,border,.003);
    for(let i=0;i<10;i++)panel(H-.003,t,.132,1.204+i*.014,.006,trim,.002);
  }
  disk(F,131.394,1.274,.083,C("#a38562"),24);
  for(let i=-9;i<=9;i++){
    const w=Math.sqrt(.084**2-(i*.0085)**2);
    panel(F-.001,131.394,2*w,1.272+i*.0085,.003,C("#867963"),.001);
  }
  for(const t of [131.154,131.655]){
    for(const z of [1.16,1.855])disk(H-.001,t,z,.0045,screw,6);
    box(X+.014,7.13,t-.014,t+.014,1.079,1.141,white);
    triangle(P(X+.014,t,1.079),P(7.124,t,.993),P(7.124,t,1.08),west,plate);
  }
  // Older, smaller cream unit with the vertical receiver on the left.
  const I=entry-.005;
  for(let j=0;j<3;j++)for(let i=0;i<5;i++)
    panel(I,131.802+.083*i,.077,1.589+.042*j,.03,hinge);
  panel(I,131.967,.18,1.532,.044,shadow);
  disk(I-.008,131.922,1.551,.008,red);
  panel(I,131.925,.199,1.268,.142,border);
  for(let j=0;j<7;j++)panel(I-.006,131.929,.181,1.276+.0184*j,.009,trim,.004);
  for(let j=0;j<5;j++)panel(I-.006,132.071,.052,1.305+.026*j,.018,hinge);
  panel(I,132.185,.058,1.24,.366,trim,.031);
  panel(I-.031,132.185,.055,1.263,.316,plate,.034);
  for(const z of [1.252,1.533])panel(I-.051,132.185,.061,z,.061,plate,.037);
  for(const s of [132.13,131.954,131.757])
    panel(I,s,.046,1.178,.019,screw);
  // The close shot separates one narrow vertical pipe and four curved
  // conduits. The far shot confirms their run above the larger cabinet.
  // Smooth-shaded elliptical sections can turn across the back wall.
  function conduit(x,t,z,Z,r,swing=0,colour=plate){
    const band=Math.PI/4;
    const path=swing?[z,1.92,1.957,1.986,2.037,2.072,2.105,2.144,Z]:[z,Z];
    const centre=h=>{
      const k=Math.max(0,Math.min(1,(h-1.925)/.208));
      return t-swing*k*k*(3-2*k);
    };
    const section=(i,j,rad=r)=>P(x+rad*Math.cos(i*band),centre(j)+rad*Math.sin(i*band),j);
    for(let i=0;i<8;i++){
      const a=band*(i+.5);
      const tint=colour.map((k,j)=>j===3?k:k*(.854+.116*Math.sin(a)-.11*Math.cos(a)));
      for(let j=1;j<path.length;j++){
        const l=path[j-1],h=path[j];
        m.quad([section(i,l),section(i+1,l),section(i+1,h),section(i,h)],null,tint);
      }
      for(const y of (z<2?[z,2.157]:[z])){
        const a=r+.0035,b=r+.002;
        m.quad([section(i,y,a),section(i+1,y,a),section(i+1,y+.01,b),section(i,y+.01,b)],null,trim);
        m.quad([section(i,y+.01,b),section(i+1,y+.01,b),section(i+1,y+.013),section(i,y+.013)],null,hinge);
      }
    }
  }
  for(const t of [131.152,131.219,131.283,131.349])conduit(7.079,t,1.876,2.72,.013,.047);
  conduit(7.073,131.451,1.876,2.72,.012,0,white);
  box(7.06,7.127,131.417,131.47,2.132,2.156,trim);
  box(7.061,7.094,131.435,131.465,1.993,2.004,C("#86603f"));
  for(const [i,t] of [131.04,130.976,130.909].entries())conduit(7.079,t,2.119,2.72,i?.023:.013,0,white);
  box(7.098,7.124,131.064,131.391,2.158,2.175,hinge);
  for(const t of [131.081,131.377])disk(7.096,t,2.166,.0054,screw,8);
  // Receiver cord, the long lead down the wall, and the extension at
  // the far end of the desk. A rounded 3-D cable, visible from below.
  const wire=(path,r,c)=>{
    for(let i=1;i<path.length;i++){
      const head=path[i-1],tail=path[i];
      const unit=v=>v.map(q=>q/Math.hypot(...v));
      const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
      const axis=unit(tail.map((q,j)=>q-head[j]));
      const p=unit(cross(axis,Math.abs(axis[2])>.9?[1,0,0]:[0,0,1]));
      const b=cross(axis,p);
      const end=(v,k)=>P(...v.map((q,j)=>q+r*(p[j]*Math.cos(k*Math.PI/3)+b[j]*Math.sin(k*Math.PI/3))));
      for(let k=0;k<6;k++)m.quad([end(head,k),end(head,k+1),end(tail,k+1),end(tail,k)],null,c);
    }
  };
  wire([[6.98,132.193,1.263],[6.945,132.193,1.218],[6.923,132.19,1.184],
    [6.927,132.176,1.157],[6.952,132.153,1.149],[6.982,132.144,1.169],[7.046,132.143,1.245]],.0065,lead);
  wire([[7.084,132.16,1.13],[7.086,132.165,.75],[7.085,132.206,.12]],.006,black);
  // Narrow pull loop below the centre cabinet.
  wire([[7.071,131.53,1.142],[7.067,131.53,.997],[7.067,131.501,.978],
    [7.067,131.307,.978],[7.067,131.281,.997],[7.071,131.281,1.142]],.0094,white);
  wire([[7.076,131.146,1.149],[7.014,131.131,.945],[6.966,131.078,.84],
    [6.917,131.038,.803],[6.872,130.95,.798],[6.803,130.801,.819],
    [6.692,130.594,.905],[6.687,130.52,.984]],.006,black);
  // Black telephone on the cabinet end of the counter. Sloping dial,
  // raised handset and end caps, no lettering or image data.
  const x=6.655,y=130.435;
  box(x-.11,x+.11,y-.084,y+.079,.937,.962,black);
  for(const a of [-.058,.058]){
    box(x+a-.012,x+a+.012,y+.022,y+.068,1.046,1.101,black);
    box(x+a-.013,x+a+.013,y+.057,y+.069,1.08,1.132,black);
  }
  m.prism([P(x-.097,y-.078,0)[0],P(x-.097,y+.071,0)[0]],
    [P(x+.097,y-.078,0)[0],P(x+.097,y+.071,0)[0]],
    [P(x,y,.958)[1],P(x,y,.958)[1]],[P(x,y,1.012)[1],P(x,y,1.086)[1]],
    {top:shadow,side:black,bottom:black},{bottom:true});
  const dial=(j,r,h)=>{
    const a=j*Math.PI/12,u=r*Math.cos(a),v=r*Math.sin(a);
    return P(x+u,y-.025+v,1.041+v*.497+h);
  };
  for(let i=0;i<24;i++){
    m.quad([dial(i,.046,0),dial(i+1,.046,0),dial(i+1,.027,.002),dial(i,.027,.002)],up,i%2?brass:trim);
  }
  for(let j=0;j<10;j++){
    const q=2.4*j;
    m.quad([dial(q-.5,.043,.003),dial(q+.5,.043,.003),
      dial(q+.48,.031,.004),dial(q-.48,.031,.004)],up,black);
  }
  for(let i=0;i<24;i++)triangle(P(x,y-.025,1.046),dial(i,.026,.004),dial(i+1,.026,.004),up,plate);
  for(let j=0;j<12;j++){
    const at=(a,k)=>{
      const r=Math.abs(k)>.073?.033:.016;
      return P(x+k,y+.038+r*Math.cos(a*Math.PI/6),1.105+.017*(1-(k/.126)**2)+r*Math.sin(a*Math.PI/6));
    };
    const ends=[-.126,-.085,-.068,0,.068,.085,.126];
    for(let i=0;i<ends.length-1;i++){
      const a=ends[i],b=ends[i+1];
      m.quad([at(j,a),at(j+1,a),at(j+1,b),at(j,b)],null,j===2?lead:black);
    }
    for(const k of [-.126,.126])triangle(at(j,k),at(j+1,k),P(x+k,y+.038,1.105),k>0?east:west,black);
  }
}
