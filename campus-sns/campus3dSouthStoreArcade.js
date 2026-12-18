// South 4 pilotis. Old geometry used a luminous slab and a separate
// opaque band across the shop. The cove, channel for the metal track,
// fixed glass and translucent waist film are at distinct depths here.
import { objectFrame } from "./campus3dJoinery.js";
import { shopFace } from "./campus3dShop.js";
import { storeAngle,storeXY,arcadeLights,arcadeSashes,arcadeDoors,passageGlass,passagePost,pierBack } from "./campus3dSouthStorePlan.js";
import { southPrint } from "./campus3dSouthStorePrints.js";
import { storeLobby,westCone } from "./campus3dSouthStoreLobby.js";
import { westPier,courtFitting,courtBayWall } from "./campus3dSouthWest.js";
import { storeColor, SHOP_BRICK, SHOP_SASH, SHOP_SOFFIT, SHOP_PANE, SHOP_FROST, SHOP_LINTEL, SHOP_PARTITION } from "./campus3dSouthStoreMaterials.js";

const metal=v=>storeColor(v,SHOP_SASH);
const brick=storeColor(0x945845,SHOP_BRICK),bronze=metal(0x9b8c74),silver=metal(0xc7c6bb);
const white=metal(0xf8f5ef),steel=metal(0x92979b),dark=metal(0x353131);
const face=storeColor(0xd4cfbc,SHOP_SOFFIT),reveal=storeColor(0xbfbba8,SHOP_SOFFIT);
const lamp=[1,.991,.896,.5];
const opaque=storeColor(0x7c4134,SHOP_BRICK);
const clear=storeColor(0xe1ebe7,SHOP_PANE),frost=storeColor(0xbfb2a6,SHOP_FROST);
const lintel=storeColor(0xc8c6b9,SHOP_LINTEL);

function paper(finishes,G,tile,x0,x1,y,z0,z1) {
  shopFace({finishes},tile,[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]].map(G.pt),G.world([0,-1,0]));
}

// IMG_0728 66.90, 69.20, 76.20 and 109.60. Two continuous edge
// lights with interruptions at the fascia and at the ventilation slot.
function soffit(G){
  // 3.07 m cluster on the acoustic ceiling, 2.62–2.68 m at the glass,
  // 2.42 m at the tracks. The perimeter lights sit above the lintels.
  G.box(76.102,98.35,-150.405,-145.274,3.061,3.664,face);
  G.box(98.338,98.416,-150.401,-145.280,2.677,2.821,lintel);
  G.box(98.298,98.373,-150.415,-144.994,2.821,3.665,lintel);
  for(const [y,side,ranges] of [
    [-145.348,-1,[[78.911,96.161]]],
    [-150.353,1,[[77.351,84.057],[88.160,95.927]]]
  ]){
    const low=y+side*.043,high=y+side*.242;
    const a=Math.min(low,high),b=Math.max(low,high);
    const shelves=side>0?[[77.277,84.178],[88.081,98.35]]:[[77.949,98.35]];
    const z=side>0?2.605:2.61;
    for(const [l,r] of shelves){
      G.box(l,r,a,b,z,2.985,reveal);
      G.box(l,r,a-.005,b+.005,z-.015,z+.007,bronze);
    }
    const edge=y+side*.249;
    for(const [l,r] of ranges){
      G.box(l-.012,r+.012,edge-.012,edge+.012,2.709,2.756,silver);
      G.box(l,r,edge-.022,edge+.022,2.715,2.753,lamp);
      G.box(l,r,a+.02,b-.02,2.986,2.997,lamp);
    }
  }
  G.box(96.266,97.334,-145.601,-145.580,2.717,2.979,dark);
  for(let i=0;i<43;i++){
    const x=96.274+i*.0247;
    G.box(x,x+.008,-145.606,-145.598,2.728,2.972,bronze);
  }
  // Small annular exhausts and white detector covers along the axis.
  for(const x of [80.51,87.149,92.846]){
    const A=G.at(x,-147.869,.191);
    A.turn(0,0,[[2.87,.144],[2.854,.138,white],[2.848,.097,silver],[2.86,.088,dark]],16,dark);
    for(let i=-3;i<=3;i++){
      const w=Math.sqrt(.088**2-(i*.02)**2);
      A.box(-w,w,i*.02-.003,i*.02+.003,2.85,2.856,steel);
    }
  }
  for(const x of [82.81,90.147,96.53]){
    G.turn(x,-147.827,[[3.062,.072],[3.04,.071,white],[3.03,.045,silver],[3.014,.028,white]],10,white);
  }
}

function fixedGlass(G,V,finishes,i){
  const [l,r]=arcadeLights[i],jambs=i===2?arcadeSashes:[l,r];
  const depth=passageGlass,head=i===2?2.712:2.492;
  const y=depth;
  V.face([r,y,.062],[l,y,.062],[l,y,head],[r,y,head],[0,1,0],clear);
  if(i===2){
    // Lower film stops before the small clear pane behind the waste bins.
    for(const side of [-1,1]){
      const t=y+side*.006;
      V.face([r,t,.058],[jambs[1],t,.058],[jambs[1],t,1.147],[r,t,1.147],[0,side,0],frost);
    }
  }
  G.box(l,r,y-.04,y+.04,.011,.055,steel);
  G.box(l,r,y-.041,y+.049,.052,.069,silver);
  G.box(l,r,y-.013,y+.013,1.089,1.186,[.941,.923,.89,.5]);
  G.box(l,r,y-.076,y+.052,head-.074,head+.04,steel);
  // The first clear light is narrower than the three behind the film.
  for(const x of jambs){
    const thin=i===2 ? .945 : 1;
    G.box(x-.032*thin,x+.032*thin,y-.036,y+.042,.064,head,dark);
    G.box(x-.027,x+.027,y-.044,y+.048,.042,head,silver);
    G.box(x-.021,x+.02,y+.047,y+.05,.061,head,steel);
    G.box(x-.024,x-.017,y+.05,y+.053,.061,head,white);
  }
  const count=Math.round((r-l)/.151);
  const A=G.at(l,y,0),B=G.at(r,y,0,Math.PI);
  for(let j=0;j<count;j++){
    const x=(j+.5)*(r-l)/count;
    if(jambs.some(u=>Math.abs(x+l-u)<.041))continue;
    for(const P of [A,B])paper(finishes,P,54,x-.043,x+.043,-.016,1.093,1.181);
  }
  if(i!==2){
    // Small printed cards on the fixed sides, not on the moving leaves.
    const W=r-l;
    paper(finishes,B,i?39:38,.13,W-.108,-.024,1.174,1.747);
    paper(finishes,B,i?37:40,.19,W-.174,-.024,.491,1.023);
    paper(finishes,B,i?36:41,.202,W-.19,-.024,.202,.47);
    paper(finishes,A,i?39:38,.13,W-.108,-.02,1.174,1.747);
  }else{
    // IMG_0728 70.50 s reads from the passage. IMG_1393 11.86–12.02 s
    // shows the unprinted paper back from the stools.
    for(const [name,x] of [["fast",96.143-l],["mobile",94.219-l]]){
      A.box(x-.386,x+.386,-.017,-.009,1.36,1.645,[.895,.881,.881,.5]);
      southPrint(finishes,B,name,r-l-x-.386,r-l-x+.386,.005,1.36,1.645,[.86,.842,.763,.065]);
    }
  }
}

function shopWall(G,V,finishes) {
  G.box(77.253,arcadeLights[0][0],-150.754,-150.351,-.152,3.069,brick);
  for(let i=0;i<3;i++)fixedGlass(G,V,finishes,i);
  for(const [a,b] of [[84.209,passagePost[0]],[passagePost[1],arcadeSashes[1]]]){
    G.box(a,b,-150.710,-150.288,2.424,2.812,steel);
    G.box(a,b,-150.690,-150.314,2.379,2.44,bronze);
    G.box(a,b,-150.691,-150.313,2.8,3.067,face);
  }
  G.box(arcadeSashes[1],arcadeLights[2][1],-150.709,-150.289,2.657,3.065,steel);
  G.box(arcadeSashes[1],arcadeLights[2][1],-150.71,-150.306,2.638,2.668,silver);
  for(const [i,[l,r]] of arcadeDoors.entries()){
    for(const x of [l,r])G.box(x-.022,x+.022,-150.686,-150.537,0,2.439,silver);
    const track=i?-150.688:-150.528;
    G.box(l,r,track-.069,track+.094,.013,.029,silver);
    G.box(l,r,track+.047,track+.054,.028,.03,dark);
    G.box(l,r,-150.704,-150.295,2.141,2.28,steel);
    G.box(l,r,-150.711,-150.289,2.25,2.285,silver);
    const x=(l+r)/2;
    G.box(x-.093,x+.093,-150.298,-150.256,2.146,2.201,dark);
    G.box(x-.057,x+.057,-150.257,-150.251,2.156,2.177,bronze);
    if(!i){
      G.box(l+.034,r-.034,-150.482,-149.523,.036,.047,metal(0x504c45));
      G.box(l+.05,r-.05,-150.474,-149.532,.047,.049,metal(0x686157));
      for(let k=0;k<14;k++){
        const u=x-.78+k*.12;
        G.box(u,u+.004,-150.454,-149.549,.049,.051,shadowRib);
      }
    }
  }
  for(const x of [88.484,89.147]){
    G.box(x-.15,x+.15,-150.167,-149.831,.022,.107,white);
    G.box(x-.14,x+.14,-150.184,-149.817,.031,.092,white);
    G.turn(x,-150.000,[[.095,.071],[.123,.053,white],[.149,.019,white]],10,silver);
  }
  G.turn(84.049,-150.170,[[.007,.111],[.272,.109,opaque],[.286,.112,bronze],
    [.292,.096,metal(0xa37355)],[.287,.031,dark]],16,dark);
}
const shadowRib=metal(0x524e48);

// West-facing jamb of the east pier returns as a single brick wall.
function endPier(G){
  G.box(arcadeLights[2][1],pierBack,-151.057,-150.286,-.143,2.868,brick);
  G.box(pierBack,98.35,-151.55,-150.286,2.677,2.865,brick);
  G.box(arcadeLights[2][1],98.354,-150.753,-150.286,2.861,3.666,lintel);
  G.box(98.342,98.395,-150.885,-150.756,.292,.415,silver);
  G.box(98.393,98.422,-150.875,-150.765,.354,.426,greyHood);
}
const greyHood=metal(0x8e897a);

export function storeArcade(m,f,g0,look,addDoor){
  const F=objectFrame(m,g0,storeXY(0,0),storeAngle);
  const V=objectFrame(look.glassy,g0,storeXY(0,0),storeAngle);
  if(f.storeArcade==="front")shopWall(F,V,look.storePrints);
  if(f.storeArcade==="return")endPier(F);
  if(f.storeArcade==="post"){
    F.box(...passagePost,-151.053,-150.343,-.08,3.069,brick);
    F.box(89.360,89.440,-150.344,-150.290,.173,.254,silver);
    // The brick return stops at the frame. White sheet lining is
    // visible behind the umbrellas when facing the cafe, 8.55 s.
    const inside=storeColor(0xeae6e2,SHOP_PARTITION);
    F.box(88.071,89.548,-151.065,-151.050,.019,2.58,inside);
    F.box(89.545,89.556,-151.054,-150.692,.019,2.58,inside);
  }
  if(f.storeArcade==="ceiling")soffit(F);
  if(f.storeArcade==="north"){
    storeLobby(F,V,look.storePrints,addDoor,f.courtBay);
    if(f.courtBay)courtBayWall(F);
  }
  if(f.storeArcade==="fitting")courtFitting(F);
  if(f.storeArcade==="cone")westCone(F);
  if(f.storeArcade==="westPier")westPier(F,f.westPier);
}
