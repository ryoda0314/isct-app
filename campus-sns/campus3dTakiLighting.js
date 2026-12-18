// The lamp faces are also the light sources read by scripts/ookayama.
// Do not add a second, idealised grid for lighting the floors.
import { plazaSpace, paint, ALLOY, BULB, STRIP, FILAMENT, CEMENT } from "./campus3dTakiSpace.js";
import { cafePendants } from "./campus3dTakiLayout.js";
import { libraryCeiling } from "./campus3dTakiLibrary.js";
import { loungeEnd } from "./campus3dTakiLoungeEnd.js";
import { entranceSoffit } from "./campus3dTakiVestibule.js";
import { kitchenCeiling } from "./campus3dTakiHvac.js";
import { workshopCeiling } from "./campus3dTakiWorkshopShell.js";
import { eventCeiling } from "./campus3dTakiEventCeiling.js";
import { gardenPassage } from "./campus3dTakiGarden.js";
import { glassLine, glassScale, eventLine, upperX } from "./campus3dTakiWellPlan.js";

const track=paint(0x514f4a), wire=paint(0x868481,ALLOY), white=paint(0xfaf9f5);
const beam=paint(0xf2f1ed), grey=paint(0xadaaa4,ALLOY), cement=paint(0x87847f,CEMENT);
const warm=paint(0xfff4cc,FILAMENT), cool=paint(0xfffef5,BULB), long=paint(0xfffef4,STRIP);

function spot(g,x,y,z,dy=0,light=cool) {
  g.box(x-.036,x+.036,y-.025,y+.025,z-.096,z,wire);
  g.tube([x,y,z-.067],[x,y+dy,z-.196],.069,white,light,8);
}

// The cone grazing the beam is smaller than the 25 cm indirect-light
// samples. Store its signed local coordinates on just the illuminated face.
// The lens centre comes from the same row as the fixtures and light solve.
function washSurface(lenses){
  return (m,quad,n,c)=>{
    const [[p],[,top],,[q]]=quad;
    let best=Infinity,light;
    for(const lamp of lenses){
      const dx=lamp.x-(p[0]+q[0])*.5,dy=lamp.y-(p[1]+q[1])*.5;
      const depth=dx*n[0]+dy*n[1];
      if(depth<.009 || depth>.29 || Math.abs(top-lamp.z)>.62)continue;
      const d=dx*dx+dy*dy;
      if(d<best){best=d;light=lamp;}
    }
    if(!light || best>.94)return m.quad(quad,n,c);
    const encode=([a,z])=>{
      const s=(a[0]-light.x)*n[1]-(a[1]-light.y)*n[0];
      return [.5+.36*s,.5+.78*(light.z-z),c[0],41/255];
    };
    m.quadColors(quad,n,quad.map(encode));
  };
}

// IMG_0723 00:24, 00:49 and 01:23. The track follows the side of a rib.
// Evaluate the actual structural surface at both ends. In section it falls
// towards the light court, and the spacing increases towards the entrance.
export function addFanTracks(m,C) {
  const {R,G,fromAB,bAt}=C.frame, g=plazaSpace(m,C.g0);
  const washes=new Map();
  for(const [ri,r] of R.entries()) {
    if(r.virt || r.c<14.2 || r.c>26.7)continue;
    const lower=r.c>18.9,lenses=[];
    for(let j=0;j+1<G.length;j++) {
      const x0=Math.max(.52,G[j]+.39),x1=Math.min(34.06,G[j+1]-.38);
      if(x1-x0<1.4 || x1<7 && !lower)continue;
      // 1462 at 249.19, 261.01 and 265.94. Spots are visible on both
      // approaches to the stair. The lights alternate between rib faces.
      const aboveStair=x0>7 && x0<20 && bAt(r,x0)>14.65;
      if(lower && !aboveStair && ri%2===0)continue;
      const side=aboveStair && ri%2?1:-1;
      const y=x=>bAt(r,x)+.224*side;
      const sample=x=>{
        const p=fromAB(x,y(x));
        if(!Number.isFinite(C.at(p)))return null;
        const z=C.soffit(p)-C.g0;
        if(z<(lower?-.46:3.12))return null;
        return z-.07;
      };
      const left=sample(x0),right=sample(x1);
      if(left==null || right==null || sample((x0+x1)*.5)==null)continue;
      // Gallery spots already modelled at the eastern wall.
      if(!lower && x0>27 && r.c<16.4)continue;
      const length=Math.hypot(x1-x0,y(x1)-y(x0)),sn=(y(x1)-y(x0))/length;
      const at=(x,offset,dz)=>g.pt([x-offset*sn,y(x)+offset,left+(right-left)*(x-x0)/(x1-x0)+dz]);
      m.quad([at(x0,-.025,0),at(x1,-.025,0),at(x1,.025,0),at(x0,.025,0)],g.down,track);
      for(const side of [-1,1]) {
        const dy=.025*side;
        m.quad([at(x0,dy,0),at(x1,dy,0),at(x1,dy,.08),at(x0,dy,.08)],g.world([-sn*side,side,0]),track);
      }
      const count=lower&&!aboveStair?2:Math.max(2,Math.round(length/1.83));
      for(let i=0;i<count;i++) {
        const t=(i+.54)/count,x=x0+(x1-x0)*t;
        const drop=left+(right-left)*t,aim=-side*.041;
        spot(g,x,y(x),drop,aim,aboveStair||lower?cool:warm);
        const [px,py]=g.xy(x,y(x)+aim);
        lenses.push({x:px,y:py,z:C.g0+drop-.196});
      }
      // Small recessed detectors between tracks, offset from the flanges.
      if(!lower && j%2 && R.indexOf(r)%2===0) {
        const x=(x0+x1)*.5,b=y(x)-.37,z=sample(x);
        if(z!=null) {
          const top=C.soffit(fromAB(x,b))-C.g0;
          g.tube([x,b,top+.027],[x,b,top-.05],.078,grey,beam);
        }
      }
    }
    if(lenses.length)washes.set(r,washSurface(lenses));
  }
  return washes;
}

function row(g,x0,x1,y,z,n,light=cool) {
  g.box(x0,x1,y-.026,y+.026,z,z+.045,wire);
  for(let i=0;i<n;i++)spot(g,x0+(x1-x0)*(i+.5)/n,y,z,.026,light);
}

function lightLine(g,x0,x1,y,z,t) {
  g.box(x0,x1,y-.045,y+.045,z+.007,z+.057,grey);
  g.face([x0,y-.038,z],[x0,y+.038,z],[x1,y+.038,z],[x1,y-.038,z],g.down,long);
  for(let x=x0+.38;x<x1-.04;x+=2.47) {
    g.box(x-.008,x+.008,y-.011,y+.011,z+.055,t,wire);
  }
}

function duct(g,x,y0,y1,z,r) {
  g.tube([x,y0,z],[x,y1,z],r,grey,wire,10);
  for(let y=y0+.28;y<y1-.1;y+=1.52) {
    g.tube([x,y,z],[x,y+.037,z],r+.009,wire,null,10);
    g.box(x-.014,x+.014,y,y+.026,z+r,z+r+.095,wire);
  }
}

// Exposed concrete above the two flights and the white portal at the
// B1 landing. The soffit continues behind the frame to the vestibule.
// Long form joints and two lighting rails follow the diagonal glazing.
function wellLights(g) {
  const z=6.843,X=upperX,root=eventLine(X)-.12;
  const strip=(a,b,l,r,h,c)=>{
    const p=(x,t)=>[x,glassLine(x)-t,h];
    g.face(p(a,r),p(a,l),p(b,l),p(b,r),g.down,c);
  };
  const line=paint(0x7c766e,CEMENT),warmGrey=paint(0xa7a295,CEMENT);
  g.face([.008,eventLine(0),z],[.008,glassLine(0),z],
    [X,glassLine(X),z],[X,eventLine(X)-.01,z],g.down,warmGrey);
  const a=[.008,eventLine(0),z],b=[X,eventLine(X)-.01,z];
  g.face(a,b,[b[0],b[1],7.674],[a[0],a[1],7.674],[.629,-.778,0],beam);
  g.box(X-.01,16.189,root,47.656,z,7.642,warmGrey);
  for(let k=1;k<=5;k++)strip(.048,X,1.472*k-.004,1.472*k+.004,z-.002,line);
  for(let i=1;i<9;i++){
    const x=1.73*i;
    strip(x-.004,x+.004,.13,8.3,z-.002,line);
  }
  const len=X*glassScale;
  const f=g.at(0,35.19,0,Math.atan(.8405));
  for(const d of [1.258,4.498]){
    const start=.19-d*.8405,stop=len-.489-d*.8405;
    f.box(start,stop,-d-.031,-d+.031,z-.053,z+.001,grey);
    f.box(start,stop,-d-.012,-d+.012,z-.055,z-.052,track);
    f.tube([start,-d+.254,z-.021],[stop+.124,-d+.254,z-.021],.019,grey,grey);
    for(let i=0;i<9;i++){
      const x=start+(i+.472)*(stop-start)/9;
      spot(f,x,-d,z-.051,i%2?.039:-.057);
      f.box(x-.014,x+.014,-d+.215,-d+.296,z-.044,z,grey);
    }
  }
  // White support against the curtain wall, and three spots grazing
  // the near face of the beam. Keep their lenses independent emitters.
  g.box(X-.245,X+.238,root,47.414,6.409,z+.04,beam);
  g.box(X-.321,X-.247,root+.16,47.228,6.733,z+.006,wire);
  for(let j=0;j<3;j++){
    const y=40.371+2.812*j;
    const p=g.at(X-.336,y,0,-Math.PI/2);
    spot(p,0,0,6.742,.037);
    const x=X-.247,h=6.545;
    const q=(s,v)=>[g.xy(x,y+s),g.z0+v];
    g.m.quadColors([q(-1.376,6.41),q(-1.376,z),q(1.376,z),q(1.376,6.41)],g.world([-1,0,0]),
      [[-1.376,6.41],[-1.376,z],[1.376,z],[1.376,6.41]].map(([s,v])=>[.5+.36*s,.5+.78*(h-v),beam[0],41/255]));
  }
  for(const y of [40.391,42.809,45.723,47.29]){
    g.tube([15.113,y,6.798],[16.157,y,6.798],.016,wire);
    g.box(15.831,15.862,y-.023,y+.023,6.777,z+.005,grey);
  }
}

// Looking from the last seat on the courtyard side, 027.57 and 029.20.
// The rear beam passes above the yellow boards. The oblique front one
// sits over the glazing, clear of the last two tables and the well.
function counterCeiling(g){
  const z=3.172;
  g.box(20.74,27.50,39.172,50.2,z,z+.022,cement);
  g.face([20.77,36.375,z],[20.77,39.172,z],[25.537,39.172,z],
    [25.537,39.065,z],g.down,cement);
  g.box(20.49,20.921,36.437,43.263,2.674,3.233,beam);
  g.line(20.811,36.568,25.688,39.28,2.694,3.214,.354,beam);
  g.box(25.347,25.86,39.041,39.383,2.704,3.221,beam);
  g.box(20.8,27.479,44.688,44.936,2.805,3.214,beam);
  g.box(20.753,27.481,48.4,48.83,2.671,3.202,beam);
  g.box(25.85,27.482,40.774,41.053,2.73,3.215,beam);
  // Both visible tracks run in the depth direction in the approach view.
  for(const y of [42.546,46.523]){
    g.box(20.953,27.389,y-.022,y+.022,3.102,3.156,track);
    for(let i=0;i<4;i++)spot(g,21.477+1.663*i,y,3.101,i%2?.065:-.024);
  }
  const p=g.at(20.915,36.784,0,.507);
  p.box(.018,5.33,.394,.447,3.094,3.149,wire);
  for(const x of [1.42,3.466,5.14])spot(p,x,.416,3.095,.09);
  p.tube([.07,.796,3.021],[5.31,.796,3.021],.039,grey,wire,8);
  for(const x of [.893,3.071,4.883]){
    p.tube([x,.796,3.174],[x,.796,3.039],.011,wire,null,5);
    p.tube([x,.796,3.021],[x+.04,.796,3.021],.049,wire,grey,8);
  }
  g.tube([20.811,43.169,3.058],[27.456,43.169,3.058],.034,grey,wire,8);
  for(const x of [21.475,23.956,26.433]){
    g.tube([x,43.169,3.067],[x,43.169,3.181],.011,wire,null,5);
    g.tube([x,43.174,3.05],[x,44.51,3.05],.022,grey,null,6);
  }
  for(const x of [21.443,24.64]){
    g.tube([x,41.109,z],[x,41.109,3.023],.117,white,beam,10);
    g.tube([x,41.109,3.027],[x,41.109,2.995],.037,wire,track,7);
  }
  for(const y of [45.479,47.745])lightLine(g,20.956,25.792,y,3.061,3.181);
  g.tube([25.18,44.216,2.821],[25.18,44.216,3.183],.011,track,null,6);
  g.box(27.416,27.47,39.197,50.19,3.078,3.214,beam);
}

// B2, camera moving from kitchen past tatami towards the workshop.
// IMG_1063 00:00–00:27, IMG_1462 00:00–00:12, 02:05 and IMG_0723 08:10.
function basement(g,f) {
  const z=3.20;
  // Exposed slab, paint on the beam faces, visible cable trays and pipe.
  // Leave the full stair and the projecting wall of the court clear.
  g.box(20.9,27.54,13.64,25.51,z-.026,z-.009,cement);
  g.box(25.92,27.53,.14,13.55,z-.026,z-.009,cement);
  eventCeiling(g,spot,washSurface);
  g.box(20.416,20.844,13.63,36.22,2.69,3.21,beam);
  g.box(27.366,27.794,13.63,20.39,2.69,3.21,beam);
  g.box(27.366,27.794,20.39,27.12,2.88,3.21,beam);
  for(const y of [13.69,20.25])g.box(20.65,34.63,y-.21,y+.21,2.745,3.215,beam);
  // Lower tracks over the two movable mats and the serving island.
  for(let j=0;j<6;j++) {
    const y=14.16+j*2.17;
    g.box(20.82,25.58,y-.10,y+.10,2.826,3.21,beam);
    row(g,20.89,25.56,y+.295,3.09,3);
  }
  kitchenCeiling(g,lightLine);
  duct(g,26.36,.2,25.5,2.971,.17);
  duct(g,26.77,.2,25.5,2.99,.111);
  for(const x of [25.88,27.23])g.box(x-.036,x+.036,.32,25.49,2.798,2.924,wire);
  for(let y=.86;y<25.12;y+=2.11)spot(g,27.16,y,2.86);
  if(f.dryGarden)gardenPassage(g,spot);
  if(f.workshopCeiling)workshopCeiling(g,lightLine);
  else for(let i=0;i<7;i++){
    const y=.74+i*2.035;
    lightLine(g,14.16,25.51,y+.19,3.042,3.196);
    if(i%2===0)g.tube([19.44,y+.66,z],[19.44,y+.66,z-.136],.137,white,beam,10);
  }
  // The panelled ceiling above the doorway into the student office.
  for(const y of [37.2,39.52,41.72])row(g,16.52,20.36,y,3.095,2);
  if(f.gardenerDoors)counterCeiling(g);
  else row(g,21.14,27.13,39.79,3.095,3);
}

// The long view down the two halves of the staff corridor. The duct
// sections in the lift wing are rectangular; the run to the Global
// Lounge changes to a pipe beside a narrow rail. 0723 329–366 & 379.
function backPassage(g){
  g.box(26.58,26.691,.68,25.28,3.336,3.437,wire);
  for(let y=1.13;y<24.86;y+=2.13)spot(g,26.643,y,3.341);
  for(let j=0;j<7;j++){
    const y=.178+j*2.404;
    g.box(26.213,27.097,y,y+2.374,3.572,4.177,grey);
    for(const d of [.033,1.196,2.311]){
      const v=y+d;
      g.box(26.188,27.121,v,v+.032,3.551,4.139,wire);
    }
    g.box(26.612,26.633,y+.113,y+.144,3.416,3.683,white);
    if(j%2===0){
      for(const x of [26.308,26.947]){
        g.tube([x,y+.652,3.804],[x+(x>26.5?.526:-.489),y+.652,3.665],.099,wire,null,10);
      }
    }
  }
  duct(g,26.033,.223,25.97,3.808,.131);
  duct(g,27.194,1.013,27.293,3.973,.156);
  duct(g,26.956,17.181,27.297,3.651,.127);
  g.box(26.163,26.21,17.261,27.05,3.994,4.151,wire);
  for(let y=17.276;y<26.8;y+=1.961)g.box(26.604,26.648,y,y+.04,3.401,4.179,wire);
  const n=g.at(26.574,27.293);
  n.box(-.058,.062,-1.96,11.694,3.171,3.279,white);
  n.box(-.63,.81,-.272,.068,2.772,3.532,beam);
  n.box(-.618,.731,11.644,11.889,3.094,3.749,beam);
  duct(n,.397,-.497,11.816,3.67,.117);
  for(let k=0;k<5;k++){
    const v=k*2.674;
    n.box(.123,.609,v,Math.min(v+2.626,11.825),3.736,4.031,grey);
    n.box(.099,.616,v+.063,v+.105,3.707,4.108,wire);
    n.box(-.034,.026,v+.516,v+.541,3.228,4.144,wire);
    if(k>0)n.tube([-.536,v+.084,3.581],[.437,v+.084,3.581],.108,grey,null,9);
  }
  for(let y=-1.293;y<11.644;y+=1.717)spot(n,0,y,3.166,0,day);
}

// Looking back through the glass corner, two short suspended light
// bars, a track per wall in the poster passage, and the low crosshead.
const day=paint(0xfff8e5,BULB);
function meetingLights(g){
  g.box(20.376,20.79,16.986,20.481,2.585,4.2,beam);
  for(const y of [17.59,19.773]){
    g.box(20.739,25.782,y-.029,y+.027,3.252,3.34,wire);
    for(const x of [21.167,22.898,24.789]){
      spot(g,x,y,3.25,y<19?-.115:.044);
      g.box(x-.007,x+.007,y-.007,y+.007,3.338,4.206,grey);
    }
  }
  const rear=g.at(20.837,18.348,0,-Math.PI/2);
  duct(rear,0,0,5.91,3.801,.189);
  duct(rear,-.469,0,4.801,3.969,.091);
  for(const x of [21.31,23.499])lightLine(g,x,x+1.747,21.783,2.702,4.132);
  for(const y of [21.018,22.787]){
    row(g,20.798,25.421,y,3.21,2);
    for(const x of [21.703,24.49])g.box(x-.008,x+.008,y-.011,y+.011,3.246,4.174,grey);
  }
  for(const x of [27.923,31.291]){
    lightLine(g,x,x+2.096,21.91,2.903,4.161);
    lightLine(g,x,x+2.096,24.489,2.903,4.161);
  }
  lightLine(g,21.006,24.352,24.297,3.036,4.168);
  for(let x=7.965;x<16.772;x+=2.128){
    g.box(x-.08,x+.08,16.22,20.234,3.013,4.202,beam);
  }
  g.box(7.272,11.605,16.166,16.471,2.953,4.204,beam);
}

// The ceiling above the far end of the Global Lounge ends along the
// oblique structure. It does not continue over the map or the stair.
function globalLighting(g){
  const x=20.414,y=43.46,h=3.223;
  const corners=[[x,y],[26.862,48.698],[26.862,51.797],[24.64,51.797],
    [20.598,48.537],[x,48.537]];
  const slab=corners.map(([a,b])=>[a,b,h]);
  for(let i=1;i<slab.length-1;i++){
    for(const p of [slab[0],slab[i+1],slab[i]])g.m.vert(...g.pt(p),g.down,cement);
  }
  const a=Math.atan2(5.238,6.448),p=g.at(x,y,0,a);
  p.box(0,8.288,-.03,.066,h,3.586,beam);
  p.box(.015,8.253,.064,.073,h+.009,h+.032,wire);
  // Back projection of the four lenses in IMG_1462 at 192.055 s,
  // checked at 190.747 s and from the front at IMG_0723 389.28 s.
  for(const [d,lo,hi,lights] of [[1.168,1,9.11,[1.994,3.869,5.791,7.713]],
    [3.053,2.525,9.202,[3.804,5.807,7.666]]]){
    p.box(lo,hi,d-.018,d+.018,h-.041,h,white);
    for(const u of lights){
      p.box(u-.029,u+.029,d-.022,d+.022,h-.078,h-.028,grey);
      p.tube([u,d,h-.064],[u,d,h-.162],.071,white,cool,10);
      p.tube([u,d,h-.078],[u,d,h-.061],.074,wire,null,10);
    }
  }
  for(const [u,d] of [[3.079,2.347],[4.611,2.012],[4.947,2.249],[6.541,2.263]]){
    p.tube([u,d,h+.001],[u,d,h-.044],.08,grey,white,10);
    p.tube([u,d,h-.041],[u,d,h-.057],.048,white,grey,9);
  }
  const pipe=paint(0xa29d91,ALLOY);
  p.tube([2.812,3.403,3.00],[9.128,3.403,3.00],.027,pipe,pipe);
  p.tube([3.535,3.419,3.04],[3.535,2.001,3.04],.024,grey,pipe);
  p.tube([3.535,2.001,3.039],[3.535,2.001,h],.016,grey);
  for(const u of [3.4,4.59,6.323,7.735,9.04]){
    p.tube([u,3.403,3.001],[u+.044,3.403,3.001],.038,wire,grey,8);
    p.tube([u,3.403,3.034],[u,3.403,h],.008,wire,null,5);
  }
  for(const [a,b,c,d] of [[20.509,47.054,20.509,46.318],[25.41,51.702,26.784,51.702],[26.78,51.685,26.78,50.274]]){
    g.tube([a,b,3.001],[c,d,3.001],.031,pipe,wire);
    g.tube([c,d,3.001],[c,d,2.836],.031,pipe,grey);
    g.tube([c,d,2.888],[c,d,2.853],.043,wire,wire);
  }
  g.tube([25.012,51.717,2.929],[25.012,51.703,2.851],.071,grey,blackLens,10);
}
const blackLens=paint(0x55524e);

function lowerGallery(g) {
  // Only the covered parts of level B1 get a flat services ceiling.
  // The galleries around the stairs are open to the sloping roof.
  for(const y of [1.38,4.14,7.17,10.15,13.2,15.45]) {
    lightLine(g,9.2,25.47,y,3.46,4.19);
  }
  for(let i=0;i<4;i++) {
    const x=10.42+i*4.51;
    g.box(x-.108,x+.108,16.39,21.37+(x-10.42)*.33,3.72,4.216,beam);
    const end=20.82+(x-10.42)*.33;
    g.box(x+.21,x+.26,16.73,end,4.066,4.186,track);
    for(let y=17.73;y<end;y+=1.98)spot(g,x+.24,y,4.067);
  }
  backPassage(g);
  meetingLights(g);
}

function entrance(g) {
  // Concrete soffit over the west exit under the terrace (01:02, 01:07).
  // It extends only to the open edge. Stop at the glass on the west.
  g.box(.23,6.89,13.72,18.99,3.495,3.55,cement);
  for(const x of [1.456,4.756]) {
    g.box(x-.023,x+.023,13.83,18.92,3.474,3.504,wire);
    for(const y of [14.75,16.14,17.53]) {
      g.tube([x,y,3.422],[x,y,3.398],.074,grey,warm,10);
    }
  }
  g.box(.36,6.91,7.945,13.37,3.453,3.53,beam);
  for(let y of [8.65,10.47,12.06]) {
    row(g,.49,6.65,y,3.42,5,warm);
  }
  lightLine(g,.84,6.1,8.55,2.823,3.46);
  for(const x of cafePendants) {
    g.tube([x,12.78,2.265],[x,12.78,2.202],.071,warm,warm,10);
  }
  for(let y of [2.2,5.1,8.07,11.52])lightLine(g,7.68,25.14,y,3.14,3.56);
  for(let x of [8,14.21,21.18])lightLine(g,x,x>20?25.11:x+5.47,12.753,2.435,2.46);
  // The floor to ceiling opening at the end of the gallery has no lintel.
  for(let x of [28.1,30.5,33])spot(g,x,14.37,3.55);
}

// Above the two rows of desks. The rectangular shoes alternate with
// lengths of round duct. The diffuser on each box is recessed, with
// individual blades visible from the stair. IMG_0723 165.64 and 181.68.
function atticDucts(g) {
  const silver=paint(0xbdbcb7,ALLOY),foil=paint(0xd7d7d2,ALLOY);
  const seam=paint(0x9e9d9b,ALLOY),vent=paint(0x44454a),rib=paint(0x808187,ALLOY);
  const y=12.071;
  g.tube([7.325,y,3.23],[25.921,y,3.23],.151,silver,null,10);
  for(let k=0;k<11;k++){
    const x=8.102+1.695*k;
    for(const d of [-.403,.403]){
      g.tube([x+d,y,3.23],[x+d+.029,y,3.23],.161,foil,null,10);
      g.box(x+d-.008,x+d+.008,y-.162,y+.162,3.065,3.084,seam);
    }
    const a=g.at(x,y);
    a.box(-.366,.366,-.27,.27,2.971,3.404,silver);
    a.box(-.348,.348,-.246,.246,2.938,2.982,foil);
    a.box(-.29,.29,-.206,.206,2.79,2.945,seam);
    a.box(-.308,.308,-.215,.215,2.773,2.8,silver);
    a.box(-.28,.28,-.192,.192,2.77,2.777,vent);
    for(let l=-5;l<=5;l++){
      const b=.034*l;
      a.face([-.28,b-.013,2.768],[-.28,b-.003,2.754],[.28,b-.003,2.754],
        [.28,b-.013,2.768],[0,-.81,-.58],rib);
    }
    for(const s of [-1,1]){
      const b=s*.289;
      a.box(-.348,.348,b-.009,b+.009,2.981,3.004,seam);
      a.tube([.18,b,2.981],[.18,b,3.49],.007,wire,null,5);
    }
  }
  for(let k=0;k<6;k++) {
    const x=8.74+k*3.405;
    g.box(x-.157,x+.157,11.349,12.776,3.032,3.485,beam);
    g.box(x-.058,x+.058,12.976,13.146,2.81,3.492,beam);
  }
  g.box(7.08,27.408,12.927,13.403,2.782,3.492,beam);
  // Folding partition track over the piers and its shallow open rebate.
  g.box(7.402,27.421,13.432,13.516,2.756,2.805,silver);
  g.box(7.402,27.421,13.466,13.483,2.747,2.768,vent);
  g.box(7.329,27.374,11.307,11.417,2.943,3.468,beam);
  lightLine(g,7.572,25.252,12.764,2.821,3.476);
  // Square bends on the east run toward the service corridor.
  for(const y of [5.663,8.992,12.349]){
    const a=g.at(26.74,y);
    a.box(-.095,.883,-.218,.214,2.893,3.271,foil);
    a.box(.593,.63,-.234,.231,2.873,3.298,silver);
    for(let i=0;i<5;i++){
      const p=(i/5)*Math.PI/2,q=((i+1)/5)*Math.PI/2;
      const r=(t,k)=>[-.11-.48*Math.sin(t),.214-.48*Math.cos(t),k];
      a.face(r(p,2.893),r(q,2.893),r(q,3.301),r(p,3.301),
        [-Math.sin((p+q)/2),-Math.cos((p+q)/2),0],i%2?foil:silver);
      a.face(r(p,2.893),r(q,2.893),[-.109,.213,2.893],[-.109,.214,2.893],a.down,silver);
    }
  }
  for(const x of [26.089,26.176]){
    g.tube([x,1.384,3.237],[x,12.81,3.237],.023,silver,null,7);
  }
  // Exposed service runs over the low partitions and the mat edge.
  for(const x of [8.346,17.154,22.908]){
    duct(g,x,6.541,10.93,3.253,.124);
    g.box(x-.44,x+.44,8.42,9.284,2.915,3.232,beam);
    g.box(x-.509,x+.509,8.354,9.352,2.872,2.932,white);
    g.box(x-.44,x+.44,8.42,9.284,2.859,2.874,rib);
    g.box(x-.348,x+.348,8.514,9.192,2.836,2.869,white);
    for(const s of [-1,1]){
      g.box(x-.513,x+.513,8.854+.39*s-.017,8.854+.39*s+.017,2.851,2.862,vent);
    }
  }
}

function study(g) {
  atticDucts(g);
  // Slightly recessed continuous diffusers below the existing linear fixtures.
  for(const y of [2.397,5.2,8,10.79]) {
    lightLine(g,8.04,26.97,y,3.192,3.48);
  }
  for(const y of [3.73,9.39]) {
    g.box(7.02,27.32,y-.13,y+.13,3.12,3.5,beam);
  }
  for(const y of [12.36,12.59])g.tube([7.3,y,3.28],[27.04,y,3.28],.046,grey,null,6);
  for(let y=1.44;y<12.9;y+=1.68)spot(g,26.08,y,3.23);
  for(const y of [8.54,10.82])lightLine(g,1.14,6.62,y,2.624,3.462);
  lightLine(g,2.063,7.974,2.397,3.192,3.476);
  for(const y of [1.71,3.598,5.905])spot(g,1.104,y,3.463,0,warm);
}

export function addRoomServices(m,f,z) {
  const g=plazaSpace(m,z);
  if(f.order===-2)basement(g,f);
  if(f.wellStair)wellLights(g);
  if(f.order===-1)lowerGallery(g);
  if(f.takiLibrary){
    libraryCeiling(g);
    globalLighting(g);
    loungeEnd(g);
    entranceSoffit(g);
  }
  if(f.order===0)entrance(g);
  if(f.order===1)study(g);
}
