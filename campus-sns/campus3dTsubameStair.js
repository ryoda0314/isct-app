// South approach. IMG_1078.MOV, 23.80, 24.58 (foot), 54.533–66.30
// (ascent) and 214.30–229.80 (descent). The two ends are survey
// controls. The flight split and the landing elevation are independent.
import { objectFrame } from "./campus3dJoinery.js";
import { UPPER as drop } from "./campus3dTsubameDatum.js";
import { angle, centre, coord, east, place, plan } from "./campus3dTsubameGrid.js";
import { LAMP, PAINT, RISER, STEEL, paint } from "./campus3dTsubameFinish.js";
import { south } from "./campus3dTsubameSash.js";
import { balcony, balconyFace, balconyFins, roofDrains } from "./campus3dTsubameBalcony.js";

const upper=26,lower=14,h=drop/(upper+lower),going=.3027;
// The end of the cheek extends past the first riser. IMG_1078
// 23.200, 23.867, 24.100 and 24.567 also show the four tiles beyond it.
const top=18.37,toe=31.43,base=31.819;
const left=top+(upper-1)*going,right=toe-(lower-1)*going;
const sourceLine=-10.202,line=-10.783,half=.934,land=-upper*h;
// The rail over the outside wall sits higher on both flights.
const shoulder=.957,grip=.86,cap=1.205,fold=18.70,bladePitch=.102;
const front=-11.968,back=front+.169;
export const southCaps={fold,cap,other:1.122,foot:.739,innerFoot:.632,bladePitch};
export const southGrip={x:18.44,y:grip,bends:[26.18,27.526],end:31.739,
  south:[.811,.841,.831],north:[.735,.765,.731]};
// The outer web runs from the undercroft to the paving almost
// parallel to the cap. IMG_1375 291.467, 294.033, 297.367, 299.867.
const start=18.686,end=27.780,underside=4.472-drop;
const webHeight=.641,crestAt=x=>webHeight-Math.max(0,x-fold)*(webHeight+drop-.204)/(base-fold);
const galleryStart=-23.302,corner=-22.169;
export const southWeb={start,end,top,back,webHeight,front,underside,drop,base,toe,line,half,shoulder};
// The two steel legs are distinct in the eastward walk, 42.767 to
// 43.533. The outer one reappears in the small triangle at 299.867.
export const landingFrame={x:26.871,legs:[-10.273,-11.286],width:.194,
  depth:.173,joint:1.358,cap:1.816};

export function galleryOutline(coords){
  return coords.flatMap(p=>{
    const [s,t]=plan(p);
    if(Math.abs(s-33)<.02 && t< -9)return [coord(balcony.edge,t< -10?balcony.front:south)];
    if(Math.abs(s-20.304)<.02 && t< -9)return [coord(top,t< -10?back+.006:south)];
    if(Math.abs(t+11.5)<.019){
      if(Math.abs(s+23.4)<.02)return [coord(corner,back+.006),p];
    }
    return [p];
  });
}
const metal=paint(0x85858a,STEEL),edge=paint(0xc6c5c0,STEEL),bar=paint(0x5f5b59,STEEL);
const side=paint(0xc5bbb0,PAINT),soffit=paint(0xe0ddd6,PAINT);
const tread=paint(0xd7d4ce,RISER),riser=paint(0xb4afa3,RISER);
const rubber=paint(0xc4c1b4,RISER),mat=paint(0xecebbf),pip=paint(0xf5f4d6);
const between=(n,a,b)=>a<n && n<b;

export function keepGalleryWall(w) {
  const [s,t]=centre(w);
  if(Math.abs(t+11.407)<.02 && Math.abs(s+1.508)<.04 && (w.kind==="bars" || w.kind==="conc"))return false;
  if(w.kind==="dark" && Math.abs(t+9.15)<.02 && Math.abs(s-26.67)<.04)return false;
  if(!between(s,20.3,32.25) || !between(Math.abs(t-sourceLine),.786,1.063))return true;
  return !["rail","conc","bars"].includes(w.kind);
}

export function keepGalleryItem(it) {
  const [s,t]=centre(it);
  // The return at the head is at X8. Avoid a second pipe one sash away.
  if(it.kind==="cyl" && Math.abs(s-20.2)<.04 && t< -9)return false;
  if((it.kind==="dark" || it.kind==="dlight") && t< -7.43 && it.z0===-.71)return false;
  if(it.kind==="dlight" && t< -7.43 && it.z0===-.72)return false;
  if(it.kind==="dlight" && Math.abs(t-sourceLine)<.04 && it.z0>2.9)return false;
  // The lower ceiling, lattice and luminaires now belong to the
  // floor below. Don't leave a duplicate set just over the new faces.
  if(it.z0<=-1.099 && it.z0>=-1.14 && s>33 && t< -7 &&
     ["grey","dark","dlight"].includes(it.kind))return false;
  if(it.z0<-2 && between(s,26.4,28.2) && Math.abs(t-sourceLine)<.1){
    if(it.kind==="platform" && it.z1===-3.27)return false;
    if(it.kind==="box" && it.z0===-3.27)return false;
  }
  return true;
}

export function southApproach(items,stairs,walls) {
  walls.push({coords:[coord(galleryStart,-11.405),coord(corner,line-shoulder),
    coord(top,line-shoulder)],t:.105,z0:0,h:cap,
    kind:"rail",diningGuard:true});
  const run=(a,b,z0,steps)=>({coords:[coord(a,line),coord(b,line)],z0,steps,rise:h*steps,
    kind:"stone",width:half*2,flush:true,rails:["bars","bars"],diningFlight:true,
    railOffset:shoulder-half});
  stairs.push(run(left,top,land,upper),run(toe,right,-drop,lower));
  // Matching headroom and visible web. A pedestrian can still cross
  // the arcade underneath the high end.
  const edgeLine=(front+back)/2;
  // Both rails continue over the flat paving at the first tread.
  for(const k of [-1,1]){
    const t=line+k*shoulder;
    walls.push({coords:[coord(toe,t),coord(base,t)],t:.069,z0:-drop,h:.72,
      kind:"rail",diningGuard:true});
  }
  for(const [a,b,z0,z02] of [[start,end,underside,-drop],[end,base,-drop,-drop]]){
    walls.push({coords:[coord(a,edgeLine),coord(b,edgeLine)],kind:"conc",diningGuard:true,
      t:back-front,z0,z02,h:crestAt(a)-z0,h2:crestAt(b)-z02,diningWeb:true});
  }
  const {x,legs,depth,width,joint,cap:soffit}=landingFrame;
  const member=(a,b,t,z0,h)=>walls.push({coords:[coord(x,a),coord(x,b)],
    kind:"conc",t,z0:z0-drop,h,diningGuard:true,diningFrame:true});
  for(const y of legs)member(y-width/2,y+width/2,depth,0,joint);
  member(line-half,line+half,depth,joint,soffit-joint);
  items.push(place("platform",(left+right)/2,line,right-left,2*half,soffit-drop,land,
    {dining:"galleryLanding",color:"#d8d6d1",color2:"#adaba8"}));
  for(const k of [-1,1]) {
    const y=line+k*shoulder;
    walls.push({coords:[coord(left,y),coord(right,y)],t:.06,z0:land-.23,h:1.42,
      kind:"rail",diningGuard:true});
  }
}

export function keepFlight(s) {
  return !(s.kind==="stone" && s.z0<0 && Math.abs(centre(s)[1]-sourceLine)<.05);
}

// Continuous stringers with folded caps and thin, deep vertical blades.
// A separate polished grip returns to the vertical blade at each end.
function girder(F,a,b,za,zb,y0,y1,lo,hi,col,end=hi) {
  const {face}=F;
  for(const [y,d] of [[y0,-1],[y1,1]]){
    face([a,y,za+lo],[b,y,zb+lo],[b,y,zb+end],[a,y,za+hi],[0,d,0],col);
  }
  for(const [k,j,d] of [[lo,lo,-1],[hi,end,1]]){
    const r=(zb+j-za-k)/(b-a),c=1/Math.hypot(1,r);
    face([a,y0,za+k],[b,y0,zb+j],[b,y1,zb+j],[a,y1,za+k],[-r*c*d,0,c*d],col);
  }
  for(const [x,z,h,d] of [[a,za,hi,-1],[b,zb,end,1]]){
    face([x,y0,z+lo],[x,y1,z+lo],[x,y1,z+h],[x,y0,z+h],[d,0,0],col);
  }
}

// IMG_1078 54.533, 56.500, 214.300 and 224.000: the cap spans
// across the landing in one inclined line. Only the grip flattens out.
const pitch=h/going,datum=x=>(top-x)*pitch;
const height=x=>x<=left?datum(x)-h:x<right?land:x<toe?land-(x-right)*pitch:-drop;

function blade(F,x,y,lo,hi,width=.008){
  const s=width/2,r=.038;
  // The narrow edges catch light. The broad faces are brushed metal.
  F.plane(x-s,x+s,y-r,lo,hi,edge);
  F.face([x-s,y+r,lo],[x+s,y+r,lo],[x+s,y+r,hi],[x-s,y+r,hi],[0,1,0],edge);
  for(const d of [-1,1]){
    const a=x+s*d;
    F.face([a,y-r,lo],[a,y+r,lo],[a,y+r,hi],[a,y-r,hi],[d,0,0],metal);
  }
}

function screen(F,k) {
  const y=k*shoulder,south=k<0;
  const levelCap=south?cap:southCaps.other;
  const lowCap=(south?southCaps.foot:southCaps.innerFoot)-drop;
  const crest=x=>levelCap+(lowCap-levelCap)*Math.max(0,x-fold)/(base-fold);
  const curb=x=>south?crestAt(x):height(x)+.088;
  if(south) {
    const y0=front-line,y1=back-line;
    const low=x=>underside-(underside+drop)*(x-start)/(end-start);
    for(const [a,b,h,p] of [[start,fold,underside,low(fold)],
      [fold,end,low(fold),-drop],[end,base,-drop,-drop]]){
      girder(F,a,b,h,p,y0,y1,0,curb(a)-h,side,curb(b)-p);
      girder(F,a,b,curb(a),curb(b),y0,y1,-.011,.005,soffit);
    }
  }
  for(const [a,b] of [[top,fold],[fold,left],[left,right],[right,toe],[toe,base]]){
    const z=height(a)-.306,t=height(b)-.306;
    girder(F,a,b,z,t,y-.054,y+.054,0,curb(a)-z,south?side:metal,curb(b)-t);
    if(south)girder(F,a,b,curb(a),curb(b),y-.052,y+.055,-.025,.002,edge);
  }
  // The cap reaches the change in pitch after the uppermost
  // nosing, 65.600–66.700 and 212.567–214.733 in IMG_1078.
  girder(F,top,fold,levelCap,levelCap,y-.038,y+.038,-.023,.001,edge);
  girder(F,fold,base,levelCap,lowCap,y-.038,y+.038,-.023,.001,edge);
  const count=Math.round((base-fold)/bladePitch);
  const dx=(base-fold)/count;
  for(let j=-3;j<=count;j++){
    const x=fold+j*dx;
    blade(F,x,y,curb(x)-.003,crest(x)-.014,j%10===0?.013:.008);
  }
  // The round grip bends twice over the landing. Both ends turn
  // down. Its folds are distinct from the folds of the blade cap.
  const {x:first,bends:[a,b],end:last}=southGrip;
  const [run,rise,stop]=south?southGrip.south:southGrip.north;
  const hand=k*grip,level=land+rise,bottom=stop-drop;
  const points=[[first,hand,run-.074],[first,hand,run],[a,hand,level],[b,hand,level],
    [last,hand,bottom],[last,hand,bottom-.082]];
  for(let j=1;j<points.length;j++)F.tube(points[j-1],points[j],.018,edge,edge,9);
  for(let j=0;j<=10;j++){
    const x=first+(last-first)*j/10;
    const u=x<=a?run+(level-run)*(x-first)/(a-first):
      x<b?level:level+(bottom-level)*(x-b)/(last-b);
    if(crest(x)<u){
      F.tube([x,hand,u-.009],[x,y,crest(x)-.021],.011,metal,null,6);
    }else{
      F.tube([x,hand,u-.084],[x,y,u-.084],.012,metal,null,7);
      F.tube([x,hand,u-.094],[x,hand,u-.012],.012,metal,null,7);
      if(south)F.box(x-.024,x+.024,y+.035,y+.073,u-.327,u-.058,bar);
    }
  }
}

function galleryBay(F,a,b,y0,y1){
  const d=b-a;
  F.line(a,y0,b,y1,-.286,.626,.105,side);
  F.line(a,y0,b,y1,.621,webHeight,.112,edge);
  F.line(a,y0,b,y1,cap-.023,cap,.076,edge);
  const n=Math.round(d/bladePitch),plates=Math.round(d/1.018);
  for(let i=0;i<n;i++)blade(F,a+d*i/n,y0+(y1-y0)*i/n,.637,cap-.021,.009);
  for(let i=0;i<=plates;i++){
    const x=b-i*d/plates,y=y1+(y0-y1)*i/plates;
    F.box(x-.037,x+.037,y+.064,y+.121,.246,.646,bar);
    F.box(x-.041,x+.041,y+.104,y+.128,.283,.613,metal);
    for(const h of [.375,.568])F.tube([x,y+.127,h],[x,y+.137,h],.012,edge,edge,6);
    F.box(x-.004,x+.004,y+.064,y+.067,0,.628,bar);
  }
}

function galleryRail(F){
  const y=shoulder;
  galleryBay(F,galleryStart,corner,-11.405-line,-shoulder);
  galleryBay(F,corner,top,-shoulder,-shoulder);
  // The face of the gallery and the sloping web are continuous. Only
  // the very narrow drip runs below the bottom of the rendered face.
  const t=front-line;
  F.box(corner,start,t,back-line,underside,.625,side);
  F.box(corner,start,t+.008,t+.096,underside-.017,underside,metal);
  F.box(corner,start,t+.015,-.604,underside+.013,underside+.108,soffit);
  // Seen end-on at 214.067: a short return towards the wall,
  // with the rainwater pipe behind the screen.
  const r=southCaps.other,x=top+.047,out=-9.521-line;
  F.box(top,x+.066,y-.035,y+.036,r-.021,r,edge);
  F.box(x-.034,x+.034,y,out,r-.021,r,edge);
  for(const v of [y,y+.102,y+.204,out-.009])
    F.box(x-.036,x+.036,v-.006,v+.006,.003,r-.019,metal);
}

function landingSteel(F){
  const {x,legs,depth,width,joint,cap}=landingFrame;
  const a=x-depth/2,b=x+depth/2;
  const web=paint(0xa6a6a3,STEEL),flange=paint(0x686869,STEEL);
  const edge=paint(0xb8b6b3,STEEL);
  for(const c of legs){
    const l=c-line-width/2,r=l+width;
    F.box(x-.009,x+.009,l,r,-drop,joint-drop,web);
    for(const u of [l,r-.016])F.box(a,b,u,u+.016,-drop,joint-drop,flange);
    F.box(a-.01,b+.01,l-.008,r+.008,joint-drop-.022,joint-drop,edge);
    F.box(a-.009,b+.009,l-.008,r+.008,-drop+.012,-drop+.024,flange);
  }
  F.box(x-.009,x+.009,-half,half,joint-drop,cap-drop,web);
  for(const z of [joint,cap-.023])F.box(a-.01,b+.01,-half,half,z-drop,z-drop+.023,flange);
  for(const k of [-1,1]){
    const y=k*(half-.059);
    F.box(b,right,y-.014,y+.014,joint-drop,cap-drop,web);
    F.box(b,right,y-.061,y+.061,joint-drop,joint-drop+.018,flange);
  }
  // The return view at 43.167 shows a transverse stiffener above
  // the bearing. Estimate the size of the cleats from its flanges.
  F.box(x-.843,x-.782,-half,half,land-.263,land-.081,flange);
  for(const y of legs){
    const t=y-line;
    F.box(a-.031,a+.006,t-.081,t+.081,joint-drop,joint-drop+.083,web);
    for(const sign of [-1,1]){
      const p=t+.05*sign,h=joint-drop+.038;
      F.tube([a-.027,p,h],[a-.044,p,h],.012,edge,edge,6);
    }
  }
}

function undercarriage(F,L,R,hw,count,t) {
  // Steel channels below both edges of the run. Individual bolt
  // locations and plating thickness are estimates. The flight itself
  // still has its own continuous lower plane for head clearance.
  const steel=paint(0x797777,STEEL),web=paint(0xa6a49f,STEEL);
  const lower=-.238;
  girder(F,0,L,0,R,-hw+.102,hw-.102,lower+.039,-.012,soffit);
  for(const k of [-1,1]){
    const y=k*(hw-.061);
    girder(F,0,L,0,R,y-.013,y+.013,lower,.003,web);
    girder(F,0,L,0,R,y-.071,y+.071,lower,lower+.014,steel);
    girder(F,0,L,0,R,y-.070,y+.071,-.022,-.005,web);
    for(let j=2;j<count;j++){
      const x=(j+.22)*t,h=R*x/L-.139;
      F.tube([x,y-k*.013,h],[x,y-k*.032,h],.012,web,steel,6);
    }
  }
}

function warning(F,x,y,z) {
  // Four 300 mm panels across. The bump count and colour are estimates.
  for(let j=0;j<4;j++){
    const u=y-.60+j*.30;
    F.box(x-.149,x+.149,u+.001,u+.299,z,z+.006,mat);
    for(let a=0;a<5;a++)for(let b=0;b<5;b++) {
      const cx=x+(a-2)*.057,t=u+.15+(b-2)*.057;
      F.tube([cx,t,z+.006],[cx,t,z+.011],.012,mat,pip,5);
    }
  }
}

export function southFlight(m,G,cutTop) {
  const {zA,tread:t,nT,riser:r,hw,L,R}=G;
  if(zA>cutTop)return;
  const F=objectFrame(m,zA,G.A,angle+Math.PI);
  const full=zA+R<=cutTop;
  for(let i=0;i<=nT;i++) {
    const x=i*t,z=(i+1)*r;
    if(zA+z-r>cutTop)break;
    if(i<nT)F.box(x,x+t,-hw,hw,z-r-.064,Math.min(z,cutTop-zA),tread);
    if(zA+z>cutTop)break;
    F.box(x-.002,x+.01,-hw,hw,z-r,z-.016,riser);
    F.box(x-.003,x+.048,-hw,hw,z-.018,z+.002,edge);
    for(const a of [.009,.027])F.box(x+a,x+a+.008,-hw,hw,z+.002,z+.003,rubber);
  }
  // The last riser is flush with the slab or the intermediate landing.
  // Flush flights finish on a riser. Keep the sloping soffit below
  // the last tread as well as the first one.
  if(zA<29)undercarriage(F,L,R-r,hw,nT,t);
  else girder(F,0,L,0,R-r,-hw,hw,-.302,-.028,soffit);
  if(!full)return;
  if(zA<29)warning(F,-.524,0,.018);
  else warning(F,L+.414,0,R+.002);
}

// Pairs above the gallery. Use these same centres in the light bake.
export const gallerySpots=Array.from({length:9},(_,i)=>2.62+(i-3)*8.06)
  .flatMap(x=>[x-1.51,x+1.51]).filter(x=>x<43.33).map(x=>[x,-10.70,3.022]);

function overhead(F) {
  const x0=-23.47,x1=43.33;
  const ledge=paint(0xe0dcd2,PAINT),joint=paint(0x807e79,STEEL);
  const P=F.at(0,-10.70,.077);
  P.box(x0,x1,-1.32,1.659,2.962,3.012,ledge);
  P.box(x0,x1,-1.347,-1.248,2.934,3.028,edge);
  P.box(x0,x1,-1.245,-1.218,2.952,2.97,joint);
  P.box(x0,x1,1.481,1.569,2.944,2.973,joint);
  const rim=paint(0xdbd6cc,STEEL),bulb=paint(0xfff7e8,LAMP);
  for(const [x,y,z] of gallerySpots) {
    F.tube([x,y,z+.020],[x,y,z+.005],.079,rim,rim,12);
    F.tube([x,y,z+.006],[x,y,z],.059,rim,bulb,12);
  }
}

export function galleryFixtures(m,z,cutTop=Infinity) {
  const F=objectFrame(m,z,east(0,line),angle);
  landingSteel(F);
  for(const k of [-1,1])screen(F,k);
  for(const x of [left+.413,right-.413])warning(F,x,0,land+.003);
  galleryRail(F);
  // The band of cement board under the sill follows the first-floor
  // overhang, not the slope of the stair. Retain the drip edge.
  const lower=objectFrame(m,z-drop,east(0,0),angle);
  balconyFace(lower);
  balconyFins(lower);
  roofDrains(lower,Math.min(drop+2.968,cutTop-z+drop));
  const y=balcony.wall-line+.026;
  F.box(top,balcony.x+.07,y,south+.063-line,balcony.bottom-drop,-.005,paint(0xd7d4cd,PAINT));
  F.box(top,balcony.x+.07,y-.006,y+.026,balcony.bottom-drop-.012,balcony.bottom-drop+.006,metal);
  if(z+3.07<cutTop)overhead(objectFrame(m,z,east(0,0),angle));
}
