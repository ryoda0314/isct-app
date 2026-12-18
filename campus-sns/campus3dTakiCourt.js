// Materials for the sheltered light well. These surfaces also span the
// draped ground when it is switched off for a trip through the basement.
// Photos S__47112195 / 196 and IMG_0406 from 154.94 to 160.42.
import { plazaSpace, paint } from "./campus3dTakiSpace.js";
import { backWall, glassLine, lowerX } from "./campus3dTakiWellPlan.js";

export const planks=paint(0xb0a492,60), nosing=paint(0xb8b2a7,63);
const plaster=paint(0xecece8,61),stone=paint(0xd8d6ce,61);
const bed=paint(0x474541,63),drip=paint(0x80807b,63);
const steel=paint(0xa2a1a0,63),pipe=paint(0xdededa,61),seal=paint(0x53524d,63);
const slate=paint(0x605e55,63),pale=paint(0xd1cdbd,63),red=paint(0xcf6655,63);

export function courtGlass(fc,palette){
  const tag=fc.motif==="wellScreen"?59:fc.motif==="libraryShades"?62:0;
  return tag?palette.map(c=>[c[0],c[1],c[2],tag/255]):palette;
}

function run(g,pts,r,c){
  // Small mitred joins keep the pipe wall continuous at each elbow.
  for(let i=1;i<pts.length;i++)g.tube(pts[i-1],pts[i],r,c,c,10);
}
function fittings(g){
  // Tie into the drainage already present in the mezzanine recess.
  const w=g.at(-.44,31.758);
  const a=w.at(0,0,0,Math.PI/2);
  const along=w.at(0,0,0,Math.atan2(-2.134,-3.705));
  a.box(.012,3.12,-.026,.021,.012,6.635,plaster);
  along.box(-.008,4.274,-.022,.032,.01,6.629,plaster);
  along.box(-.012,4.256,-.05,.016,0,.082,stone);
  libraryEnd(g);
  g.box(-4.226,-.4,29.631,31.694,6.892,6.906,plaster);
  g.box(-4.244,-3.884,31.676,31.738,6.47,6.899,drip);
  g.box(-.464,-.008,34.76,35.127,.012,6.808,plaster);
  // Sheet flashing on the reveal to the left of the first leaf.
  const face=g.at(0,35.19,0,Math.atan(.8405));
  face.box(-.551,.06,-.041,.068,.012,2.695,slate);
  face.box(-.553,.048,-.059,.071,2.695,6.825,paint(0x738783,63));
  face.box(-.235,-.132,.067,.083,1.351,1.487,pale);
  face.box(-.627,6.343,-.049,.451,2.612,2.668,pipe);
  face.box(-.612,6.352,.431,.469,2.591,2.657,drip);
  // Long suspended pipe underneath the white cross-beam and the
  // two thinner returns from the automatic drain to the service wall.
  // The drain runs on the library side of the web. S__47112195
  // shows the elbow turning into the downpipe in the SW pocket.
  const axis=y=>[-.219-(y-35.08)*.00247,y,6.407+(y-35.08)*.0091];
  g.tube(axis(35.08),axis(48.19),.15,pipe,pipe,18);
  for(const y of [35.82,38.966,42.036,45.121,47.824]){
    const [x,,z]=axis(y);
    g.tube(axis(y),axis(y+.027),.157,steel,null,16);
    g.box(x-.014,x+.016,y-.005,y+.032,z+.145,6.759,steel);
    g.box(x-.012,-.081,y-.005,y+.032,6.736,6.763,steel);
  }
  g.box(-.163,.376,35.267,48.304,7.317,7.36,plaster);
  run(g,[axis(35.08),[-.265,34.91,6.393],[-.604,34.553,6.369],
    [-.727,34.406,6.352],[-.784,34.247,6.333],[-.805,31.94,6.302]],.146,pipe);
  run(g,[[-.805,31.94,6.302],[-.805,31.821,6.276],[-.805,31.742,6.194],
    [-.805,31.702,6.07],[-.805,31.702,5.693]],.112,pipe);
  for(const y of [33.842,32.41]){
    for(const x of [-.959,-.629])g.tube([x,y,6.305],[x,y,6.772],.008,steel);
    g.tube([-.957,y,6.139],[-.631,y,6.139],.013,steel,steel);
    g.tube([-.801,y-.014,6.311],[-.801,y+.014,6.311],.154,steel,null,13);
  }
  // A second collar returns up into the ceiling. The short run
  // in the recess also carries a narrower line on independent hangers.
  run(g,[[-.83,32.335,6.311],[-1.114,32.359,6.311],[-1.231,32.359,6.356],
    [-1.28,32.359,6.419],[-1.301,32.357,6.79]],.092,pipe);
  run(g,[[-.817,31.738,5.587],[-.89,31.746,5.516],[-1.66,31.471,5.516],
    [-2.161,31.525,5.566],[-2.291,31.523,5.612],[-2.32,31.523,5.7],[-2.32,31.523,6.688]],.066,pipe);
  for(const x of [-1.131,-1.705,-2.142]){
    g.tube([x,31.548,5.456],[x,31.549,6.7],.006,steel);
    g.tube([x,31.437,5.454],[x,31.567,5.454],.009,steel);
  }
  const strip=g.at(0,35.19,0,Math.atan(.8405));
  strip.box(-.62,19.361,-.02,.143,6.86,7.942,plaster);
  strip.box(-5.544,-.512,-.066,.181,6.824,7.948,plaster);
  strip.box(-5.575,19.396,.124,.197,7.892,7.962,pipe);
  // From either glass door the pair of small branches and the deeper
  // vertical pipe can be seen against the white corner.
  run(a,[[1.825,.198,.046],[1.825,.198,5.047],[1.812,.196,5.152],
    [1.75,.194,5.22],[1.62,.194,5.245],[.033,.194,5.245],[-.21,.377,5.277]],.044,pipe);
  run(a,[[2.124,.156,.042],[2.124,.156,.846],[2.103,.158,.916],
    [2.037,.163,.963],[1.891,.187,.998],[1.824,.198,1.061]],.042,pipe);
  for(const [y,z] of [[1.825,1.592],[1.825,3.336],[1.825,4.767],[2.124,.777]]){
    a.tube([y,.196,z],[y,.036,z],.022,steel);
    a.tube([y,.196,z-.023],[y,.196,z+.023],.059,steel,steel,9);
    a.box(y-.033,y+.035,.026,.051,z-.066,z+.066,steel);
  }
  for(const x of [1.825,2.124]){
    for(const [z,r] of [[.215,.069],[.43,.096],[.597,.077]]){
      a.tube([x,.184,z-.061],[x,.184,z+.062],r,steel,pipe,10);
    }
    a.tube([x,.218,.426],[x,.32,.426],.076,pipe,steel,12);
    a.tube([x,.319,.426],[x,.331,.426],.061,drip,pale,11);
  }
  for(let i=0;i<3;i++){
    const z=1.283+.056*i,y=.34+.073*i;
    run(a,[[y,.133,.712],[y,.133,z-.132],[y-.039,.132,z-.053],
      [y-.127,.136,z],[-.074,.139,z],[-.16,.218,z],[-.164,.352,z],[-.151,.421,z-.035],
      [-.134,.439,z-.092],[-.132,.449,.892]],.014,slate);
    a.tube([y,.136,1.03],[y,.136,1.07],.026,steel);
  }
  run(a,[[1.188,.148,.817],[1.188,.148,1.025],[1.093,.148,1.138],
    [.512,.148,1.195],[.484,.162,1.37]],.014,drip);
  run(along,[[.344,-.13,.024],[.344,-.13,5.731]],.108,pipe);
  for(const z of [.905,1.11,5.657,5.817]){
    along.tube([.344,-.13,z-.026],[.344,-.13,z+.026],.158,steel,pipe,13);
    for(let j=0;j<7;j++){
      const x=.344+.137*Math.cos(j*.898),y=-.13+.137*Math.sin(j*.898);
      along.tube([x,y,z-.047],[x,y,z+.051],.012,seal,steel,6);
    }
  }
  run(along,[[.34,-.16,.958],[.555,-.16,.958],[.625,-.177,.907],[.625,-.184,.825]],.043,steel);
  along.tube([.614,-.116,.836],[.631,-.293,.836],.121,drip,steel,12);
  along.tube([.634,-.287,.836],[.635,-.313,.836],.091,steel,seal,13);
  for(const z of [.715,.863,1,1.81,3.65,5.465]){
    along.tube([.344,-.13,z-.024],[.344,-.13,z+.025],.132,steel,pipe,12);
    along.box(.185,.515,-.059,-.019,z-.053,z+.053,steel);
  }
  run(along,[[.344,-.178,4.802],[.392,-.178,4.947],[.512,-.178,4.99],
    [3.378,-.178,4.99],[3.462,-.178,5.033],[3.5,-.178,5.154],[3.5,-.178,6.61]],.049,pipe);
  // S__47112195 and 196: the narrow cabinet stands between the pair
  // of valves and the corner. Its door is parallel to the two thin pipes.
  a.box(.535,1.258,.038,.264,.041,.984,pale);
  a.box(.551,1.242,.263,.281,.059,.95,pipe);
  a.tube([.746,.279,.779],[.746,.313,.779],.039,seal,red,10);
  a.box(1.12,1.147,.279,.31,.431,.638,slate);
  a.box(.689,.883,.279,.284,.543,.601,steel);
  for(const p of [.569,1.194])a.box(p,p+.042,.071,.249,0,.043,seal);
}

// End of the boardwalk and high-level brick return, S__47112195.
// The end cheek tapers back towards the upper sill. Its foot is flush
// with the stonework, leaving the narrow bed of stones visible.
function libraryEnd(g){
  const a=g.at(-7.862,27.829,0,Math.atan2(1.795,3.717));
  const brick=paint(0xc4bdab,61);
  a.box(.006,4.154,-.037,.106,.008,7.948,brick);
  a.box(.005,4.167,.031,.158,7.932,7.984,stone);
  const slat=paint(0x494640,63);
  a.box(.011,1.441,.106,.15,.094,6.401,slate);
  a.box(.051,1.417,.147,.154,.108,6.362,paint(0x4e5452,63));
  for(const x of [.043,.766,1.384]){
    a.box(x-.031,x+.031,.15,.224,.121,6.402,slat);
    a.box(x-.011,x+.012,.223,.23,.111,6.392,steel);
  }
  for(const z of [.094,2.384,6.425])
    a.box(.006,1.438,.142,.213,z-.047,z+.042,steel);
  a.box(.003,1.524,.074,.26,6.46,6.538,stone);
  a.box(1.407,1.562,.11,.243,.086,6.482,stone);
  a.box(1.615,1.821,.081,.247,.086,.69,slate);
  run(a,[[1.721,.252,.428],[1.721,.259,.125],[1.785,.262,.081],[2.013,.25,.081]],.023,drip);
  const l=1.927,r=4.227,t=6.303;
  a.box(2.979,r,.103,.296,.01,t,stone);
  a.face([l,.292,.016],[2.902,.292,t],[r,.292,t],[r,.292,.016],[0,1,0],plaster);
  a.face([l,.106,.016],[2.902,.106,t],[2.902,.292,t],[l,.292,.016],[-.988,0,.154],stone);
  a.box(2.884,4.165,.106,.312,t-.011,t+.031,stone);
  a.box(4.089,5.441,.103,.324,5.566,t,plaster);
  a.box(4.046,4.112,.134,.312,.005,5.574,plaster);
  // Keep the cheek's small projecting sill clear of the overhead pipe.
  g.box(-4.257,-4.155,29.663,31.669,6.455,6.801,stone);
  g.box(-4.24,-4.114,29.613,31.242,6.017,6.563,plaster);
  const west=g.at(-7.862,27.829,0,Math.PI/2+.0025);
  west.box(0,16.452,-.064,.002,7.013,7.937,brick);
  west.box(0,16.44,-.079,.011,7.93,7.971,stone);
}

function back(g){
  const a=-5.18,b=27.505,y=x=>backWall(x)-.026;
  const wall=(lo,hi,h0,h1,v,c)=>{
    const p=(x,z)=>[x,y(x)+v,z];
    g.face(p(lo,h0),p(hi,h0),p(hi,h1),p(lo,h1),[.448,-.894,0],c);
  };
  wall(a,b,.013,7.976,-.007,plaster);
  wall(a,b,7.929,8.011,-.023,pipe);
  g.line(a,y(a),b,y(b),7.97,8.012,.118,pipe);
  // Recessed deck lights just off the white retaining wall, visible
  // between the pairs of doors in the night walk at 167.8 seconds.
  for(let x=-4.479;x<5.12;x+=1.538){
    const t=y(x)-.368;
    g.tube([x,t,.023],[x,t,.039],.092,steel,slate,12);
    g.tube([x,t,.039],[x,t,.041],.058,slate,paint(0xfff8da,63),10);
  }
}

// The 90 cm planted ledge follows the concrete coping, not the DEM at
// its inner edge (there the height can be that of the bottom of the pit).
// IMG_0406 at 154.9, IMG_0382 at 36.4. It has low loose clumps, tall straw-coloured
// stems and greener arching blades in front of a longer clipped hedge.
export function rimGarden(m,rnd,tint){
  const g=plazaSpace(m,33.9,[-4.664,backWall(-4.664)],Math.atan(.5014));
  const len=35.49;
  const earth=tint(paint(0x645742,187));
  g.box(0,len,.042,.989,-.138,.035,earth);
  const colors=[0x787446,0x767b49,0x888942,0x565f2c,0x7a8546,0x596633,0x555c32];
  const blades=[0x807332,0xc1a45f,0x827d31,0xa3a14b,0x719034,0x7a8a37,0x647739].map(c=>tint(paint(c,187)));
  const dry=tint(paint(0xb89c68,187));
  const root=(p,a,r,h)=>[p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r,p[2]+h];
  const normal=a=>[Math.cos(a)*.627,Math.sin(a)*.627,.779];
  const tri=(p,q,r,n,c)=>{
    const v=g.world(n);
    m.vert(...g.pt(p),v,c);
    m.vert(...g.pt(q),v,c);
    m.vert(...g.pt(r),v,c);
  };
  for(let i=0;i<249;i++){
    const u=(i+.3+.4*rnd())/249;
    const p=[.159+u*(len-.36),.26+.384*(i%2)+rnd()*.14,.029];
    const r=.131+.134*rnd(), h=.06+.194*rnd()+.048*Math.sin(u*28.1);
    const col=tint(paint(colors[Math.floor(rnd()*colors.length)],165));
    // Irregular, tilted growing tips. The same cutout material as the
    // vines on campus keeps the small gaps open between the leaflets.
    for(let j=0;j<5;j++){
      const a=i*2.4+j*Math.PI*.4,b=a+Math.PI*.4;
      const l=root(p,a,r*.7,0),t=root(p,a,r,h*(.73+.3*rnd()));
      const x=root(p,b,r*.7,0),y=root(p,b,r,h*(.71+.33*rnd()));
      const top=root(p,a+.54,r*.23,h*1.321);
      const n=normal(a+.628);
      g.face(l,x,y,t,n,col);
      tri(t,y,top,n,col);
    }
    const tall=u>.42 && u<.964 && rnd()<.36;
    for(let j=0;j<(tall?7:4);j++){
      const a=i*1.3+j*2.394,w=.008+.014*rnd();
      const start=root(p,a,r*.44,.006);
      const spike=tall && j<3;
      const peak=h+(.065+.166*rnd())+(spike?.42+.31*rnd():0);
      const mid=root(start,a,.023+(.031+rnd()*.054),peak*.68);
      const tip=root(start,a,(spike?.08:.158)+rnd()*.161,peak*(spike?.99:.77+.25*rnd()));
      const s=root(mid,a+1.571,w,0),t=root(mid,a-1.571,w,0);
      const shade=blades[Math.floor(rnd()*blades.length)],n=normal(a);
      tri(start,t,s,n,shade);
      tri(s,t,tip,n,spike && j%2?dry:shade);
      if(spike){
        const d=root(tip,a,.018,.081);
        tri(root(tip,a+1.57,.013,-.043),root(tip,a-1.57,.013,-.043),d,n,dry);
        g.face(mid,s,root(mid,a+2.68,.138,.079),root(mid,a+2.432,.113,.063),n,shade);
      }
    }
  }
}

export function lightWell(m,z) {
  const g=plazaSpace(m,z);
  const front=[[-6.458,28.505],[-4.145,29.624],[-.44,31.758],[-.44,34.82]];
  const ring=[...front,[lowerX,glassLine(lowerX)],[lowerX,backWall(lowerX)],[-6.497,backWall(-6.497)]];
  const deck=(loop,h,col)=>m.polygon([loop.map(p=>g.xy(...p))],z+h,g.up,col);
  deck(ring,.029,planks);
  deck([[-7.862,27.829],front[0],ring.at(-1),[-7.897,44.285]],.018,bed);
  const p=g.at(-6.475,28.51,0,.0025);
  p.box(-.017,.017,.003,16.463,.004,.046,steel);
  p.box(.145,.221,.132,16.433,.029,.032,drip);
  for(let k=0;k<4;k++)p.box(.152+k*.018,.157+k*.018,.123,16.434,.032,.034,steel);
  g.box(lowerX-.092,lowerX,glassLine(lowerX)+.021,backWall(lowerX)-.021,.029,.032,slate);
  // The thin trim at each riser and gallery column uses the same A axis.
  const x=lowerX;
  for(let j=1;j<=3;j++)g.box(x-.024*j,x-.024*j+.009,glassLine(x)+.021,backWall(x)-.034,.032,.036,steel);
  back(g);
  fittings(g);
}
