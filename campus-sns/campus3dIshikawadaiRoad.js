// Service lane between Ishikawadai 1 and 4. The survey grid, pavement
// and camera for IMG_1391 all use the axes of the opposite ELSI block.
import { toLngLat } from "./campusCoordinates.js";
import { approach, exteriorPalette } from "./campus3dEntrance.js";
import { wallFrame, tintBy, up } from "./campus3dEnvelope.js";
import { elsiXY } from "./campus3dIshikawadaiEightPlan.js";
import { southWells } from "./campus3dIshikawadaiWells.js";
import { POLISHED_STEEL } from "./campus3dSunMaterials.js";

const TP=27.70;
const height=(groundAt,s,t)=>groundAt(toLngLat(elsiXY(s,t)))-TP;
const level=(groundAt,t)=>height(groundAt,32.08,t);

// Upright tubes, rounded bends and cast anchors. The obstruction extends
// under the bar. It stops at the outside of the posts, leaving the slot
// between the two hoops usable in both directions.
function hoop(mesh,F,K,S,a,b,t,z){
  const bend=.175,top=z+.816;
  K.block(a-.034,b+.034,t-.035,t+.035,z-.06,top+.033);
  if(!mesh)return;
  const steel=S.color(0xc8c8c7,POLISHED_STEEL);
  for(const [s,dir] of [[a,1],[b,-1]]){
    const point=ang=>[s+dir*bend*(1-Math.cos(ang)),t,top-bend*(1-Math.sin(ang))];
    K.line([s,t,z-.041],point(0),.032,steel,10);
    K.line([s,t,z-.037],[s,t,z+.046],.065,S.trim,10);
    K.line([s,t,z+.046],[s,t,z+.081],.041,S.dark,9);
    for(let i=0;i<5;i++)K.line(point(i*Math.PI/10),point((i+1)*Math.PI/10),.032,steel,9);
    F.band(s-.077,s+.077,z-.038,z+.022,t-.071,t+.066,S.trim);
  }
  K.line([a+bend,t,top],[b-bend,t,top],.032,steel,10);
}

function stripes(mesh,F,S,groundAt){
  // Each short stripe is projected on the surveyed slope. At the bottom
  // the line splays into the transverse road in front of the porch.
  const yellow=S.color(0xe9c16a,.5),white=S.color(0xebe6da,.5);
  const tip=(s,t)=>F.pt(s,t,height(groundAt,s,t)+.026);
  function paint(a,b,c,d,width=.132,color=yellow){
    const exposure=1+1.45*S.night/(1+.026*(b-9.712)**2);
    color=tintBy(color,exposure);
    const dx=c-a,dy=d-b,l=Math.hypot(dx,dy),q=width*.5/l;
    const point=(f,r)=>tip(a+f*dx-r*q*dy,b+f*dy+r*q*dx);
    const n=Math.ceil(l/.427);
    for(let i=0;i<n;i++)mesh.quad([point(i/n,-1),point((i+1)/n,-1),point((i+1)/n,1),point(i/n,1)],up,color);
  }
  for(const [s,turn] of [[30.149,-1],[34.053,1]]){
    paint(s,7.424,s,33.939);
    paint(s,7.433,s+.33*turn,6.559);
    paint(s+.33*turn,6.559,s+1.312*turn,5.824);
    for(let i=0;i<17;i++){
      const t=7.987+i*1.535;
      paint(s-.04*turn,t-.51*(turn+1),s-1.011*turn,t-.51*(turn+1)+.734*turn,.136);
    }
    paint(s+.318*turn,6.55,s-.911*turn,5.83);
  }
  paint(27.436,5.825,36.69,5.825,.142);
  for(let t=7.785;t<34.26;t+=3.069)paint(31.943,t,32.28,t,.127,white);
}

function parapet(mesh,F,K,S,groundAt){
  const steel=S.color(0xb6b8b8,POLISHED_STEEL);
  const post=34.476;
  const knots=[10.576,12.793,15.241,17.681,19.921,22.42,24.814,27.095,29.659,32.062,34.435];
  const base=t=>level(groundAt,t);
  for(let j=1;j<knots.length;j++){
    const a=knots[j-1],b=knots[j],l=base(a),h=base(b);
    K.block(34.407,34.974,a,b,-.31,Math.max(l,h)+1.115);
    if(!mesh)continue;
    const point=(s,t,z)=>F.pt(s,t,z);
    const ridge=(t,z)=>point(34.393,t,z+.147);
    const top=[ridge(a,l),ridge(b,h),point(34.605,b,h+.147),point(34.605,a,l+.147)];
    mesh.quad(top,up,S.concrete);
    for(const [p,q] of [[0,1],[2,3],[1,2],[3,0]])
      mesh.quad([[top[p][0],TP-.124],[top[q][0],TP-.124],top[q],top[p]],null,S.joint);
    for(const r of [.475,.721,1.123])K.line([post,a,l+r],[post,b,h+r],r>1?.023:.013,steel,7);
    K.line([post,a,l+.141],[post,a,l+1.126],.021,steel,8);
    if(j===knots.length-1)K.line([post,b,h+.141],[post,b,h+1.126],.021,steel,8);
  }
  for(const t of [knots[0],knots.at(-1)]){
    const z=base(t);
    K.rail([post,t,z+.128],[35.45,t,z+.128],{posts:2,radius:.019,bars:[.347,.593,.995],paint:steel});
  }
  const t=33.89,z=base(t);
  K.box(34.237,34.538,t-.315,t+.313,z-.176,z+1.616,S.trim);
  if(!mesh)return;
  const P=wallFrame(mesh,F.at(34.226,t+.306),F.at(34.226,t-.306),1,TP);
  P.face(.002,.61,z+.143,z+1.605,.011,S.concrete);
  P.face(.004,.606,z+1.425,z+1.592,.023,S.frame);
  P.face(0,.206,z+1.425,z+1.595,.025,S.color(0x2088b6));
  P.face(.261,.528,z+1.519,z+1.543,.03,S.concrete);
  P.face(.261,.436,z+1.47,z+1.482,.03,S.concrete);
  F.face(34.225,34.538,z+1.425,z+1.595,t+.32,S.color(0x2088b6));
}

export function westLane(mesh,night,api){
  const {groundAt}=api;
  if(!groundAt)return;
  const S=exteriorPalette(night*.723);
  const F=wallFrame(mesh,elsiXY(0,0),elsiXY(1,0),-1,TP);
  const K=approach(mesh,F,S,api);
  for(const [a,b,t] of [[30.724,31.524,8.72],[32.556,33.39,8.72],[30.434,31.286,32.99],[32.557,33.411,32.99]]){
    hoop(mesh,F,K,S,a,b,t,level(groundAt,t));
  }
  parapet(mesh,F,K,S,groundAt);
  if(mesh)stripes(mesh,F,S,groundAt);
}

// Curb and slender post just south of the bank of grilles. The tip
// of the post is outside the film. The fixture is a lighting estimate.
function corner(mesh,F,S,K,api){
  const arc=[[17.903,7.371],[28.224,7.371]];
  for(let j=1;j<=9;j++)arc.push([28.224+1.292*Math.sin(j*Math.PI/18),8.663-1.292*Math.cos(j*Math.PI/18)]);
  arc.push([29.516,11.19]);
  const line=api.wells ? [[17.903,8.85],...arc,[21.016,11.19],[21.016,8.85]] :
    [[17.903,11.19],...arc];
  api.solid?.(line.map(q=>F.at(...q)),TP-.15,TP+.121);
  K.block(28.223,28.419,7.512,7.708,-.079,5.633);
  if(!mesh)return;
  const curb=S.color(0x736d60),grit=S.color(0x807f68,.5);
  for(let j=1;j<arc.length;j++){
    const a=arc[j-1],b=arc[j],wa=b[0]-a[0],w=b[1]-a[1],r=.136/Math.hypot(wa,w);
    const p=F.pt(...a,.119),q=F.pt(...b,.119);
    mesh.quad([F.pt(...a,-.15),F.pt(...b,-.15),q,p],null,S.dark);
    const l=F.pt(a[0]-w*r,a[1]+wa*r,.125),h=F.pt(b[0]-w*r,b[1]+wa*r,.125);
    mesh.quad([p,q,h,l],up,curb);

  }
  const inside=F.pt(21.862,api.wells?8.26:10.949,.119);
  for(let j=0;j<line.length-2;j+=2)
    mesh.quad([inside,F.pt(...line[j],.119),F.pt(...line[j+1],.119),F.pt(...line[j+2],.119)],up,grit);
  mesh.quad([inside,F.pt(...line.at(-1),.119),api.wells?F.pt(19.4,8.85,.119):F.pt(23.4,11.19,.119),
    F.pt(...line[0],.119)],up,grit);
  const point=h=>[28.321,7.61,h];
  K.line(point(.094),point(1.762),.077,S.dark,10);
  K.line(point(1.733),point(5.475),.056,S.trim,10);
  for(const z of [.127,.221,1.729,5.399])K.line(point(z),point(z+.059),z<1?.108:.082,S.trim,9);
  K.line(point(5.463),point(5.536),.224,S.night>.4?S.lamp:S.concrete,16);
  K.line(point(5.532),point(5.599),.229,S.dark,16);
}

// 70.25–70.58 s. Seven grille faces visible on the long housing. The
// photograph does not resolve the number of separate machines inside it.
export function serviceOne(mesh,night,api){
  const {groundAt}=api;
  if(!groundAt)return;
  const S=exteriorPalette(night*.704);
  const F=wallFrame(mesh,elsiXY(0,0),elsiXY(1,0),-1,TP);
  const K=approach(mesh,F,S,api);
  const wall=wallFrame(mesh,F.at(0,0),F.at(1,0),1,TP);
  const top=.157;
  if(api.wells)southWells(mesh,TP,S,api);
  K.box(api.wells?21.016:17.923,28.481,8.923,11.237,-.27,top,S.joint);
  K.box(21.19,28.404,9.166,11.215,top,1.797,S.concrete);
  if(!api.wells)K.box(17.994,20.944,9.138,11.193,top,1.294,S.concrete);
  corner(mesh,F,S,K,api);
  // The white tiled guard hides a drop behind the right corner of I1.
  for(const [a,b] of [[11.135,12.085],[12.085,13.665],[13.665,15.342]]){
    const l=level(groundAt,a)+.412,h=level(groundAt,b)+.412;
    K.block(29.542,29.72,a,b,-.19,h+.571);
    K.rail([29.673,a,l],[29.673,b,h],{bars:[.256,.578],posts:2,radius:.021});
    if(!mesh)continue;
    const vertices=[F.pt(29.54,a,l),F.pt(29.728,a,l),F.pt(29.728,b,h),F.pt(29.54,b,h)];
    mesh.quad(vertices,up,S.concrete);
    for(let j=0;j<4;j++){
      const u=vertices[j],v=vertices[(j+1)%4];
      mesh.quad([[u[0],TP-.246],[v[0],TP-.246],v,u],null,S.ivory);
    }
  }
  if(!mesh)return;
  const mat=S.color(0x767a78),vent=S.color(0x44494d);
  wall.band(api.wells?21.026:17.87,28.568,-.028,.182,-9.164,-8.895,mat);
  wall.band(21.198,28.416,.192,.354,-9.545,-9.109,vent);
  wall.band(21.181,28.424,1.768,1.813,-11.196,-9.096,S.rim);
  for(const [x,r,n] of [[21.231,25.228,4],[25.366,28.369,3]]){
    wall.band(x,r,.272,.341,-9.25,-9.102,mat);
    for(let i=0;i<n;i++){
      const a=x+(r-x)*i/n,b=a+(r-x)/n;
      wall.band(a+.022,b-.017,.363,1.743,-9.186,-9.116,S.rim);
      wall.face(a+.081,b-.079,.426,1.687,-9.109,tintBy(vent,.872+.085*(i%2)),vent);
      for(let j=0;j<19;j++){
        const z=.436+j*.068;
        wall.lip(a+.061,b-.059,z,z+.016,-9.086,-9.106,mat);
      }
      for(const dx of [.196,.514,.812])wall.face(a+dx,a+dx+.013,.417,1.702,-9.084,S.trim);
    }
  }
  if(!api.wells){
    for(let i=0;i<16;i++)wall.lip(18.044,20.894,.209+.066*i,.26+.066*i,-9.095,-9.156,S.trim);
    wall.band(17.987,20.95,1.285,1.332,-11.178,-9.064,S.rim);
  }
  wall.band(21.031,21.234,.156,2.396,-11.174,-9.16,S.ivory);
  wall.band(28.475,28.637,.036,2.673,-11.192,-10.92,S.ivory);
}
