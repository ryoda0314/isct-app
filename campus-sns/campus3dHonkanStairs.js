// 本館中央の東西階段。平面・段数は HonkanFoyerPlan、撮影秒数と推定値は
// docs/ookayama-campus/foyer-observations.md。寸法は各階の仕上げ面を基準にする。
import {foyerPoint} from "./campus3dHonkanFoyerPlan.js";

const up=[0,0,1], down=[0,0,-1];
const stone=(c,k=1)=>[c[0]*k,c[1]*k,c[2]*k,78/255];
const tau=Math.PI*2;

// Use stairGeom for each tread and the last riser against the landing.
// Both the width of the nose strip and the joint spacing are estimates.
export function honkanFlight(m,G,T,cutTop) {
  const {zA,riser:R,tread:D,hw,P,u,L,nT}=G;
  const tread=stone(T("#aaa295")), riser=stone(T("#8c7f71"));
  const nose=stone(T("#c8bba6")),line=stone(T("#675e4f")),plaster=stone(T("#eeeae3"));
  const pt=(a,b,z)=>[P(a,b),z];
  const panel=(a,b,l,r,z,c)=>m.quad([pt(a,l,z),pt(b,l,z),pt(b,r,z),pt(a,r,z)],up,c);
  const face=(a,l,r,z,h,c)=>m.quad([pt(a,r,z),pt(a,l,z),pt(a,l,h),pt(a,r,h)],[-u[0],-u[1],0],c);
  const under=x=>zA+G.R*x/L-.45;
  for(let i=0;i<=nT;i++) {
    const a=i*D,b=a+D,z=zA+(i+1)*R;
    if(z>cutTop+.001)return;
    face(a,-hw,hw,z-R,z,riser);
    face(a-.002,-hw,hw,z-.021,z,stone(riser,.81));
    // Narrow metal nosing with a second inset strip, continuous across
    // the joints in IMG_1381 867.050 and 869.635.
    panel(a-.004,a+.036,-hw,hw,z+.008,nose);
    panel(a+.008,a+.014,-hw,hw,z+.009,line);
    face(a-.004,-hw,hw,z-.012,z+.008,stone(nose,.87));
    if(i===nT)break;
    panel(a,b,-hw,hw,z,tread);
    for(let j=1;j<6;j++){
      const d=hw*(j/3-1);
      panel(a+.037,b,d-.0028,d+.0028,z+.001,stone(tread,.73));
      face(a-.001,d-.0028,d+.0028,z-R,z-.02,stone(riser,1.16));
    }
    for(const d of [-hw,hw])
      m.quad([pt(a,d,under(a)),pt(b,d,under(b)),pt(b,d,z),pt(a,d,z)],null,plaster);
  }
  // Inclined plaster soffit with projecting side beams. The marked
  // slope and the central flat plane stay continuous at each return.
  const strip=(a,b,drop,c)=>m.quad([pt(0,a,under(0)-drop),pt(0,b,under(0)-drop),
    pt(L,b,under(L)-drop),pt(L,a,under(L)-drop)],down,c);
  strip(-hw,hw,0,plaster);
  for(const sign of [-1,1]){
    const a=sign*hw,b=sign*(hw-.188);
    strip(a,b,.109,stone(plaster,1.036));
    for(const x of [a,b])m.quad([pt(0,x,under(0)),pt(L,x,under(L)),pt(L,x,under(L)-.109),
      pt(0,x,under(0)-.109)],null,stone(plaster,.96));
  }
}

function parts(m,Z,T,cutTop,run) {
  const {sign}=run;
  const limit=cutTop-Z;
  const P=(x,y,z)=>[foyerPoint(sign*x,y),Z+Math.min(z,limit)];
  const paint=(hex,k)=>stone(T(hex),k);
  // Cutting a pitched guard sometimes leaves a triangular end face.
  // Split the far edge of that face so both triangles have area.
  const tri=(a,b,c,col)=>m.quad([a,b,[[.5*(b[0][0]+c[0][0]),.5*(b[0][1]+c[0][1])],
    .5*(b[1]+c[1])],c],null,col);
  // A prism with independent bottom and top pitches, running north.
  const slab=(x,w,a,b,l,r,h,k,c)=>{
    if(Math.min(l,r)>=limit-1e-6 || b-a<1e-5 || w<=0)return;
    if(l>limit){
      const k0=(l-limit)/(l-r);
      a+=(b-a)*k0;h+=(k-h)*k0;l=limit;
    }
    if(r>limit){
      const k1=(limit-l)/(r-l);
      b=a+(b-a)*k1;k=h+(k-h)*k1;r=limit;
    }
    if(b-a<1e-5)return;
    if(Math.min(h,k)<limit-1e-5 && Math.max(h,k)>limit+1e-5) {
      const frac=(limit-h)/(k-h),y=a+(b-a)*frac,z=l+(r-l)*frac;
      slab(x,w,a,y,l,z,h,limit,c);
      slab(x,w,y,b,z,r,limit,k,c);
      return;
    }
    const v=[P(x,a,l),P(x+w,a,l),P(x+w,b,r),P(x,b,r)];
    const t=[P(x,a,h),P(x+w,a,h),P(x+w,b,k),P(x,b,k)];
    m.quad(t,up,c);
    m.quad(v,down,stone(c,.81));
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      const col=stone(c,[.952,.934,.963,.92][i]);
      const u=t[i][1]-v[i][1]<1e-6,d=t[j][1]-v[j][1]<1e-6;
      if(u && d)continue;
      if(u)tri(v[i],v[j],t[j],col);
      else if(d)tri(v[j],t[i],v[i],col);
      else m.quad([v[i],v[j],t[j],t[i]],null,col);
    }
  };
  const box=(x,y,w,d,z,h,c)=>slab(x,w,y,y+d,z,z,h,h,c);
  const ivory=paint("#f0eee6"), warm=paint("#d0c5ad"), dark=paint("#86745f");
  const rail=(a,b,r=.021,c=paint("#c6bda5"))=>{
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],D=Math.hypot(dx,dy),L=Math.hypot(D,dz);
    if(D<.0001 || Math.max(a[2],b[2])+r>=limit)return;
    const v=(p,i)=>{
      const q=r*Math.cos(i*tau/8),w=r*Math.sin(i*tau/8);
      return P(p[0]-q*dy/D-w*dx*dz/(D*L),p[1]+q*dx/D-w*dy*dz/(D*L),p[2]+w*D/L);
    };
    for(let i=0;i<8;i++)
      m.quad([v(a,i),v(b,i),v(b,i+1),v(a,i+1)],null,stone(c,[.97,1.26,1.2,.86,.72,.73,.88,.83][i]));
  };
  const along=(x,face,a,b,z,h,n)=>{
    const d=face*.092;
    rail([x+d,a,z],[x+d,b,h]);
    for(let j=0;j<n;j++){
      const t=(j+.46)/n,y=a+(b-a)*t,v=z+(h-z)*t;
      rail([x,y,v-.081],[x+d,y,v-.026],.011,dark);
      box(x-.016,y-.019,.038,.038,v-.114,v-.061,dark);
    }
  };
  const backRail=(x,r,y,z)=>{
    rail([x,y,z],[r,y,z]);
    for(let j=0;j<5;j++){
      const a=x+(r-x)*(.093+.2*j);
      rail([a,y,z-.012],[a,y+.108,z-.081],.013,dark);
    }
  };
  const studs=(x,y,z,count=24)=>{
    if(z+.006>=limit)return;
    const nickel=paint("#dddacc");
    // Slightly domed steel studs in the two warning fields. Their
    // spacing is modelled, not counted individually in the film.
    for(let j=0;j<4;j++)for(let i=0;i<count;i++){
      const a=x+(i-(count-1)/2)*.061, b=y+(j-1.5)*.061;
      const ring=(k,r,h)=>P(a+r*Math.cos(tau*k/6),b+r*Math.sin(tau*k/6),z+h);
      for(let k=0;k<6;k++)m.quad([ring(k,.014,.001),ring(k+1,.014,.001),
        ring(k+1,.01,.006),ring(k,.01,.006)],null,stone(nickel,[1.1,.71,.67,.86,1.13,1.23][k]));
      for(let k=1;k<=3;k+=2)m.quad([ring(0,.01,.006),ring(k,.01,.006),
        ring(k+1,.01,.006),ring(k+2,.01,.006)],up,nickel);
    }
  };
  return {m,P,slab,box,paint,rail,along,backRail,studs,ivory,warm,dark,limit};
}

// 1F projection. The two coping stones part behind the rectangular
// newel. A 31 cm slot between them is visible when looking down.
function newel(g,run) {
  const {box,slab,warm,dark,paint}=g;
  const {front:y,turn:t,inner:A}=run;
  const x=A+2.027, lip=y+1.35, low=t-.20;
  const cap=paint("#ab9374"),ochre=paint("#caba97");
  box(x,y-.119,.609,.174,-.014,.84,ochre);
  box(x-.012,y-.136,.633,.201,.008,.105,warm);
  box(x-.023,y-.153,.655,.223,.835,.896,cap);
  slab(x+.456,.152,y,t,-.41,1.59,.924,2.936,warm);
  slab(x+.449,.013,y,t,-.41,1.59,.897,2.909,g.ivory);
  slab(x+.432,.199,y-.024,t+.019,.897,2.91,.966,2.979,cap);
  slab(x+.606,.026,y,t,.012,2.012,.102,2.102,ochre);
  box(x,y-.045,.148,lip-y+.052,-.062,.847,ochre);
  box(x-.019,y-.05,.191,lip-y+.055,.841,.899,cap);
  box(x-.015,y+.046,.024,lip-y-.046,.009,.103,warm);
  slab(x,.15,lip,low,-.081,-1.438,.841,-.492,ochre);
  slab(x-.019,.191,lip,low,.841,-.492,.899,-.434,cap);
  slab(x-.01,.026,lip,low,-.007,-1.344,.104,-1.228,warm);
  // Dark groove in the return, stone slips, stair symbol and a grid
  // under the symbol. No wording is legible in the source.
  box(x+.151,y+.052,.301,lip-y-.04,.012,.04,dark);
  box(x+.263,y-.121,.007,.008,.11,.834,stone(ochre,.77));
  const placard=(x,y,w,z,h,c)=>box(x,y,.005,w,z,z+h,c);
  const blue=paint("#424d66"),black=paint("#282520");
  placard(x-.013,y+.45,.366,.438,.385,paint("#eee9d9"));
  placard(x-.018,y+.463,.34,.45,.187,blue);
  for(let j=1;j<=4;j++)placard(x-.022,y+.463,.34,.449+.037*j,.004,warm);
  for(let j=1;j<=8;j++)placard(x-.022,y+.463+.038*j,.004,.449,.18,warm);
  for(let j=0;j<5;j++) {
    placard(x-.021,y+.54+.037*j,.045,.668+j*.021,.014,black);
    placard(x-.021,y+.574+.037*j,.011,.67+j*.021,.024,black);
  }
}

// The upper and lower landings have separate guard and handrail runs.
// The lower landing sits below the first, not below the public hall.
function lowerLanding(g,run) {
  const {box,slab,paint,rail,along,backRail,studs,warm,dark,ivory}=g;
  const {inner:A,outer:B,front:y,turn:t}=run;
  const edge=y+1.35,low=t-.20,lowZ=-4/3;
  const x=A+.105,back=1.885;
  const grey=paint("#b9b6a9"),cap=paint("#918474");
  // Dado, inclined metal rail and return along the rear wall.
  slab(x-.098,.106,edge,low,-.182,lowZ-.16,.984,lowZ+.975,grey);
  slab(x,.017,edge,low,-.166,lowZ-.141,.046,lowZ+.026,warm);
  box(x-.1,edge-.13,.135,.218,-.03,.98,warm);
  box(x-.127,edge-.153,.201,low-edge+.252,.976,1.026,cap);
  slab(x-.084,.102,edge,low,.981,lowZ+.973,.991,.981,ivory);
  box(x-.119,low,.152,back-low,lowZ+.97,lowZ+1.018,cap);
  box(x-.177,edge-.188,.239,.221,-.028,.98,warm);
  box(x-.182,edge-.192,.247,.246,.006,.099,grey);
  box(x-.207,edge-.201,.279,.244,.977,1.029,cap);
  slab(x-.104,.115,edge,low,.982,lowZ+.971,3.41,2.2,ivory);
  box(x-.103,low,.114,2.653,lowZ,lowZ+.982,grey);
  box(x-.106,low,.116,2.663,lowZ+.98,1.864,ivory);
  box(A+.01,back,B-A-.01,.143,lowZ-.03,lowZ+.99,grey);
  box(A+.01,back,B-A-.01,.143,lowZ+.98,1.582,paint("#b1b1aa"));
  box(A+.01,back-.014,B-A-.01,.023,lowZ+.015,lowZ+.09,ivory);
  box(A+.01,back-.012,B-A-.01,.018,lowZ+.96,lowZ+.991,ivory);
  along(x+.015,1,edge+.132,low-.07,.799,lowZ+.813,4);
  along(x+.015,1,low-.07,back-.098,lowZ+.813,lowZ+.813,3);
  rail([x+.107,edge+.132,.799],[x+.107,edge-.092,.799]);
  rail([x+.107,edge-.092,.799],[x+.015,edge-.092,.799]);
  backRail(x+.107,B-.202,back-.098,lowZ+.813);
  const begin=y-1.16;
  // The sloping stone is in front of the wall carrying the B1F
  // plaque. Continue it round that corner at the first step.
  slab(B-.158,.162,begin,low,-4,lowZ-.012,-3.02,lowZ+.984,grey);
  // In the B1 stair hall the high light belongs above the sloping dado.
  // The whole west sill can be seen at 660.08 / 660.43, while
  // 709.13 / 710.18 give the two ends of the east reveal.
  const edgeZ=v=>-3.02+(v-begin)*(lowZ+4.004)/(low-begin);
  const [L,R,U,V]=run.sign>0?[-2.536,-1.462,-.747,.198]:[-2.752,-1.64,-.82,.125];
  const alum=paint("#28262a");
  for(const [u,v] of [[begin,L],[R,low]])
    slab(B-.128,.136,u,v,edgeZ(u)-.004,edgeZ(v)-.004,1.94,1.94,ivory);
  slab(B-.129,.141,L,R,edgeZ(L)-.004,edgeZ(R)-.005,U,U,ivory);
  box(B-.129,L,.146,R-L,V,1.936,ivory);
  box(B-.168,L-.051,.194,R-L+.101,U-.044,U+.008,cap);
  for(const v of [L-.045,R])box(B-.155,v,.183,.046,U,V+.02,ivory);
  for(const v of [L,R-.061])box(B-.067,v,.066,.061,U,V,alum);
  for(const h of [U+.014,V-.07])box(B-.066,L,.059,R-L,h,h+.056,alum);
  box(B-.028,L+.022,.015,R-L-.045,U+.038,V-.049,paint("#b6cde2"));
  box(B-.071,L+.597,.047,.023,U+.046,V-.031,alum);
  box(B-.118,low,.131,back-low,lowZ+.958,1.888,ivory);
  box(B-.117,low,.12,back-low,lowZ,lowZ+.984,grey);
  // In the downward pan on the east side (709.13) the return
  // runs past the first tread before turning back into the wall.
  if(run.sign>0){
    along(B-.11,-1,begin-.266,low,-3.295,lowZ+.813,6);
    rail([B-.202,begin-.266,-3.295],[B-.202,begin-.501,-3.307]);
    rail([B-.202,begin-.501,-3.307],[B-.004,begin-.501,-3.307]);
    box(B-.044,begin-.519,.047,.047,-3.351,-3.262,dark);
  }else along(B-.11,-1,begin,low,-3.056,lowZ+.813,6);
  along(B-.11,-1,low,back-.098,lowZ+.813,lowZ+.813,3);
  slab(B-2.201,.163,begin,low,-4.29,lowZ-.29,-3.07,lowZ+.93,grey);
  // Narrow bevels below and above the mottled polished coping.
  slab(B-2.216,.193,begin,low,-3.079,lowZ+.921,-3.021,lowZ+.979,cap);
  slab(B-2.222,.204,begin,low,-3.036,lowZ+.964,-3.004,lowZ+.996,paint("#d2c5a2"));
  slab(B-2.217,.195,begin,low,-3.005,lowZ+.995,-2.997,lowZ+1.003,paint("#cbb894"));
  box(B-2.213,begin-.053,.179,.064,-3.992,-3.043,grey);
  box(B-2.224,begin-.058,.209,.071,-3.055,-2.987,cap);
  box(A+2.029,low-.087,.61,.102,lowZ-.41,lowZ+.881,grey);
  box(A+2.021,low-.102,.626,.127,lowZ+.863,lowZ+.925,cap);
  // The white plaster belongs to the underside of the flight. Keep
  // the sight line over the central groove clear all the way through.
  slab(A+1.826,.211,y,t,3.428,1.428,3.806,1.806,ivory);
  box(A+.09,t-.154,B-A-.18,.216,1.373,1.784,ivory);
  // At the west lower landing the jambs belong to the room under
  // this slab. Its walking surface ends flush with the final riser.
  box(A+.019,low+.017,B-A-.048,back-low-.039,lowZ+.001,lowZ+.009,paint("#918e83"));
  studs(A+1.07,low+.241,lowZ+.012,22);
  // Reference widths in 660.08 and 660.43. Only the centre of
  // the corresponding fitting is visible from the east stair.
  const mid=(A+B)/2;
  box(mid-.702,back-.268,1.404,.229,1.353,1.554,ivory);
  box(mid-.631,back-.272,1.262,.21,1.314,1.372,paint("#ffffed"));
}

function sash(g,x,a,b,z,h,east) {
  const {box,paint,ivory,dark}=g;
  const frame=paint("#25242a"),glass=paint(east?"#8dabc4":"#bfd3db");
  box(x-.297,a-.053,.29,b-a+.106,z-.062,z,dark);
  for(const y of [a-.058,b])box(x-.278,y,.266,.058,z,h+.022,ivory);
  box(x-.278,a,.244,b-a,h,h+.083,ivory);
  for(const y of [a,b-.065])box(x-.126,y,.064,.065,z,h,frame);
  const split=z+.61*(h-z);
  for(const p of [z,split,h-.071])box(x-.124,a,.068,b-a,p,p+.071,frame);
  box(x-.115,(a+b)*.5-.018,.042,.036,z+.03,split,frame);
  box(x-.079,a+.003,.012,b-a-.006,z+.012,h-.028,glass);
}

// IMG_1380 144.51–149.25. This wall faces the open landing. The
// hood, pinboard and papers have separate depths. Only the groupings
// are reproduced. The type is too small to recover accurately.
function westBoard(g) {
  const {box,paint,ivory,dark}=g;
  const x=11.896,y=-7.829,L=3.53;
  const steel=paint("#656054"),paper=paint("#fff9ec"),ink=paint("#766955");
  box(11.735,y-.094,4.216,.062,.006,3.38,paint("#ded4bd"));
  box(x-.04,y-.034,L+.076,.044,.86,2.236,steel);
  box(x,y,L,.021,.88,2.202,paint("#b9ae8a"));
  box(x-.048,y-.037,L+.096,.176,2.174,2.368,steel);
  box(x+.015,y+.044,L-.03,.081,2.148,2.18,paint("#ffffde"));
  box(x+1.414,y+.136,.72,.009,2.205,2.336,paper);
  box(x+.023,y+.022,.472,.01,1.955,2.115,paper);
  box(x-.024,y+.015,L+.052,.02,.825,.87,paint("#b6ac94"));
  for(const off of [.023,1.761,3.394])box(x+off,y-.036,.083,.029,.711,.828,dark);
  // Main notices and a denser set of smaller ones at the far end.
  function sheet(offset,h,w,d,accent){
    const a=x+offset;
    box(a,y+.022,w,.007,h-d,h,paper);
    box(a+w*.38,y+.031,w*.24,.004,h-.027,h-.022,ink);
    box(a+.035,y+.03,w-.07,.005,h-.093,h-.055,accent);
    for(let j=0;j<3;j++){
      const z=h-.132-(d-.19)*j*.419;
      box(a+.029,y+.03,w*(j===2?.54:.78),.005,z-.009,z,ink);
    }
  }
  for(const h of [1.927,1.461])sheet(.035,h,.421,.442,h>1.5?ink:paint("#935967"));
  for(let i=0;i<3;i++){
    sheet(.571+i*.46,2.074,.422,.388,ink);
    if(i>0)sheet(.571+i*.46,1.647,.422,.389,ink);
  }
  for(let i=0;i<2;i++)for(let j=0;j<3;j++)
    sheet(2.654+i*.399,2.088-j*.373,.354,.351,j?steel:paint(i?"#555769":"#eacc56"));
  // Stone frame, smoke shutter guides and a flush threshold leading
  // to the narrower western corridor. Do not close the clear width.
  for(const t of [-7.93,-6.071]){
    box(15.803,t,.213,.135,.003,3.35,ivory);
    box(15.795,t+.037,.018,.021,.015,3.24,steel);
  }
  box(15.815,-7.842,.312,1.842,2.775,3.45,ivory);
  box(15.716,-7.79,.134,1.746,.003,.009,steel);
  box(15.717,-7.788,.111,1.741,.007,.011,paint("#c8b99f"));
  box(11.194,-6.02,4.632,.29,2.921,3.435,ivory);
  box(11.162,-7.927,4.67,2.045,3.01,3.06,paint("#d8d1bf"));
  for(const s of [12.02,14.126]){
    box(s,-6.974,.108,.108,2.994,3.011,paint("#fffee3"));
    box(s-.016,-6.99,.14,.14,3.004,3.02,ivory);
  }
  box(11.86,-5.881,1.33,.102,2.862,2.926,steel);
  box(11.894,-5.885,1.262,.083,2.851,2.869,paper);
  // Blue plate beside the ascent, separate from the lower plate.
  box(15.637,-5.206,.032,.339,.792,1.027,paper);
  box(15.63,-5.199,.013,.327,.8,.915,paint("#48536e"));
  for(let j=0;j<4;j++)box(15.631,-5.111+j*.036,.012,.04,.921+.02*j,.941+.02*j,ink);
}

function stairThreshold(g,run) {
  const {box,paint}=g;
  // Separate granite apron, narrower matt strip and edge courses.
  // This veneer follows the surveyed level. It is not a walking slab.
  box(9.584,-7.857,6.21,1.827,.001,.005,paint("#d1c4a9"));
  box(9.595,-7.626,6.104,1.347,.004,.008,paint("#bbb29c"));
  box(11.338,-6.03,4.426,1.90,.001,.006,paint("#cabb9e"));
  box(11.409,-4.137,1.914,1.347,.002,.006,paint("#cabb9e"));
  if(run.board)westBoard(g);
}

function topLanding(g,run,upper,eastPortal,screenBay) {
  const {box,slab,paint,rail,along,backRail,studs,warm,dark,ivory}=g;
  const {inner:A,outer:B,front:y,turn:t,sign}=run;
  const x=B-.274,back=1.913;
  const stone=paint("#d2c8b3"), cap=paint("#ab9374");
  if(!upper){
    newel(g,run);
    stairThreshold(g,run);
  }
  else {
    // At the second floor the two flights part at the same line.
    // Leave the slot open between the opposing flights.
    box(A+2.023,y-.124,.617,.17,-.37,.891,warm);
    box(A+2.005,y-.147,.653,.216,.873,.947,cap);
    slab(A+2.482,.154,y,t,-.44,1.56,.924,2.936,warm);
    slab(A+2.461,.197,y-.024,t+.017,.899,2.91,.965,2.977,cap);
  }
  // Full depth of the splayed window reveals is inferred from the old
  // wall. Keep the sill above the ascending rail in both flights.
  // IMG_1381 864.70, 865.23 and 865.693 show a clear sight line to
  // the glazed partition past the north leaf. Recess only the first
  // floor east reveal with its matching wall in passagePlan.
  const nose=eastPortal && sign>0 && !upper ? 1.436 : 1.96;
  box(x,y-nose,.24,nose+.003,.004,1.04,stone);
  slab(x,.244,y,t,-.022,1.938,1.041,3.043,stone);
  slab(x-.017,.04,y,t,.01,2.017,.12,2.127,warm);
  const a2=.203,b2=1.574;
  box(x,t,.248,a2-t,1.988,3.048,stone);
  box(x,b2,.248,back-b2,1.988,3.048,stone);
  box(x,a2,.248,b2-a2,1.988,2.211,stone);
  for(const y of [a2-.161,b2])box(x-.017,y,.29,.161,2.192,4.661,ivory);
  const line=v=>1.04+2*(v-y)/(t-y);
  const a1=-2.726,b1=-1.581;
  slab(x+.002,.24,y-nose,y,1.037,1.037,3.48,3.52,ivory);
  slab(x+.002,.24,y,a1,1.037,line(a1),3.52,5.12,ivory);
  slab(x+.002,.24,a1,b1,line(a1),line(b1),2.54,2.54,ivory);
  box(x+.002,a1,.24,b1-a1,4.331,5.90,ivory);
  slab(x+.002,.24,b1,t,line(b1),3.037,5.90,6.30,ivory);
  box(x,t,.244,a2-t,3.043,6.30,ivory);
  box(x,b2,.244,back-b2,3.043,6.30,ivory);
  box(x,a2,.244,b2-a2,4.405,6.30,ivory);
  box(A+.038,back,B-A-.098,.114,1.99,3.04,stone);
  box(A+.038,back,B-A-.098,.114,3.041,6.13,ivory);
  box(A+.054,back-.011,B-A-.114,.017,2.012,2.112,warm);
  // The windows are set in the outer wall. Their bars and lower
  // central mullion can be seen best looking west at 147.220 s.
  // Keep the glazing just inside the edge of the slab above. The east
  // return projects farther past the sill than the west one.
  sash(g,B-.018,a2,b2,2.236,4.405,sign>0);
  // Deep returns around the lower landing light, revealed behind
  // the rail at 147.220 s. Leave a narrower slit in the east view.
  for(const b of [a2-.087,b2])box(x,b,.268,.087,2.185,4.513,ivory);
  if(sign>0)box(x-.069,t+.034,.081,a2-t-.034,2.09,5.902,ivory);
  box(x,a2,.269,b2-a2,2.165,2.229,cap);
  box(x,a2,.269,b2-a2,4.405,4.50,ivory);
  sash(g,B+.022,a1,b1,2.543,4.331,sign>0);
  along(x,-1,y+.074,t-.015,.834,2.837,5);
  along(x,-1,t-.015,back-.107,2.837,2.837,3);
  rail([x-.092,y+.074,.834],[x-.092,y-.218,.834]);
  rail([x-.092,y-.218,.834],[x-.017,y-.218,.834]);
  backRail(A+.209,x-.092,back-.107,2.837);
  const a=A+.088;
  slab(A+2.03,.155,y,t,3.54,1.54,4.906,2.906,ivory);
  slab(A+2.012,.194,y,t,4.904,2.904,4.963,2.963,cap);
  if(upper){
    box(A+2.026,y-.115,.612,.162,3.542,4.887,warm);
    box(A+2.009,y-.132,.646,.198,4.874,4.957,cap);
  }
  box(A+2.029,t-.043,.607,.072,1.984,2.923,warm);
  box(A+2.014,t-.066,.636,.116,2.907,2.977,cap);
  slab(a-.064,.084,y,t,5.049,3.029,6.3,6.32,ivory);
  box(a-.068,t,.082,back-t,3.036,6.30,ivory);
  slab(a-.069,.081,y,t,3.94,1.947,5.05,3.03,stone);
  box(a-.067,t,.081,back-t,1.968,3.038,stone);
  along(a+.029,1,y,t,4.842,2.837,5);
  along(a+.029,1,t,back-.107,2.837,2.837,3);
  // The lamps are below the concrete beams, with a separate metal
  // casing, lower diffuser and end caps. The underside is visible.
  const lamp=paint("#fffeee");
  box(A+.013,back-.238,B-A-.053,.244,4.758,5.078,ivory);
  box(A+.017,back-.118,B-A-.04,.126,5.06,6.48,ivory);
  box(A+1.635,back-.18,1.404,.151,4.233,4.444,ivory);
  box(A+1.66,back-.216,1.354,.064,4.247,4.412,lamp);
  box(A+.03,y-.315,B-A-.028,.388,3.235,3.642,ivory);
  box(A+1.595,y-.27,1.451,.223,3.13,3.238,ivory);
  for(const off of [.027,.129])
    box(A+1.634,y-.26+off,1.373,.078,3.108,3.155,lamp);
  // Narrow board over the start of the down flight, tactile dots,
  // and the two distinct pieces of floor flush with the tread edges.
  const lip=upper?y:y+1.35;
  for(const [cx,edge] of [[A+1.05,lip],[B-1.05,y]]) {
    box(cx-.954,edge-.418,1.906,.414,.004,.013,paint("#c9bfab"));
    studs(cx,edge-.61,.015);
  }
  box(A+.065,t+.012,B-A-.111,back-t-.026,2.003,2.011,paint("#beb5a3"));
  if(!upper && run.service){
    // The east utility doorway abuts the lower rail. Keep the side
    // access from the hall. The sign is symbolic, with no text.
    const p=10.14;
    box(p-.136,lip-.091,.128,screenBay?.141:.24,.002,3.396,ivory);
    box(p-.063,lip-.177,1.186,.223,screenBay?1.979:2.169,3.394,ivory);
    box(p+.939,lip-.268,.252,.277,.998,3.389,ivory);
    box(p+.94,lip-.269,.251,.279,-.007,1.01,ivory);
    box(p-.725,lip-.176,.81,.193,.003,3.393,ivory);
    box(p+.939,lip-.167,.199,.176,.003,3.393,ivory);
    box(p-.007,lip-.101,.087,.184,.007,2.208,warm);
    box(p+.939,lip-.101,.088,.184,.007,2.208,warm);
    box(p+.108,lip-.28,.226,.116,2.688,2.899,paint("#b0bdac"));
    box(p+.12,lip-.292,.20,.019,2.701,2.888,paint("#83d9a7"));
    box(p+.176,lip-.304,.073,.018,2.716,2.858,lamp);
  }
}

// At the two upper exits and B1, finish only the solid apron outside
// the measured stair void. The central seam and stud pitch follow 1F
// by analogy. They add no step or collision slab to the surveyed floor.
function exitFinish(g,run,level) {
  const {box,paint,studs}=g;
  const {inner:A,outer:B,front:y}=run;
  const edge=level<0?y-1.16:y;
  const border=paint("#928673");
  if(level<0){
    // The basement checker floor continues past the stairs. Restrict
    // the stone apron to the bottom step and its warning strip.
    box(B-2.096,edge-.803,2.062,.797,.001,.008,paint("#ddd8c9"));
    box(B-2.096,edge-.808,2.062,.024,.005,.012,border);
    for(const side of [B-2.096,B-.056])box(side,edge-.79,.022,.788,.005,.012,border);
  }else{
    box(A+.022,-7.698,B-A-.056,edge+7.692,.001,.005,paint("#d1c5af"));
    box(A+.024,-7.59,B-A-.062,1.346,.004,.008,paint("#bfb59f"));
    for(const end of [-7.62,-6.243])box(A+.025,end,B-A-.063,.022,.006,.011,border);
  }
  if(run.guard){
    // The stock end post is buried in the wall face. Seat a pair of
    // uprights on the slab, just inside the reveal and at midspan.
    const steel=paint("#aaaba5");
    for(const x of [B-1.029,B-.178]){
      box(x-.063,y-.118,.126,.119,.002,.035,paint("#817f75"));
      box(x-.043,y-.084,.086,.084,.034,.088,steel);
      box(x-.022,y-.041,.044,.049,.079,1.101,steel);
      for(const h of [.55,1.094])box(x-.034,y-.047,.068,.07,h-.024,h+.023,steel);
    }
    box(B-.074,y-2.061,.041,2.106,.001,.144,paint("#a79c88"));
    box(B-.08,y-2.062,.046,2.108,.141,.158,border);
  }
  if(level!==2){
    const x=level<0?B-1.048:A+1.048;
    box(x-.954,edge-.418,1.906,.414,.006,.013,paint("#c9bfab"));
    studs(x,edge-.602,.011);
  }
  // The host floor already has a 1.20 m fluorescent fitting here.
  // Shallow metal return and tubes beneath its opaque housing.
  if(run.lampX==null)return;
  const x=run.lampX;
  box(x-.628,-6.364,1.256,.209,3.312,3.385,paint("#acaba1"));
  for(const row of [-6.326,-6.245])
    box(x-.58,row,1.16,.046,3.293,3.314,paint("#fffff4"));
}

export function addHonkanStairs(m,f,zf,T,cutTop=Infinity) {
  if(!f.foyerStairs)return;
  const level=({"hon-int-b1":-1,"hon-int-1f":1,"hon-int-2f":2,"hon-int-3f":3})[f.id];
  for(const run of f.foyerStairs){
    if(level!==1)exitFinish(parts(m,zf,T,cutTop,run),run,level);
    if(level===3)continue;
    const lower=level===-1;
    const g=parts(m,zf+(lower?4:0),T,cutTop,run);
    if(lower)lowerLanding(g,run);
    else topLanding(g,run,level===2,f.honkanGallery?.passage?.east,
      run.service && f.walls.some(w=>w.screenBay));
  }
}
