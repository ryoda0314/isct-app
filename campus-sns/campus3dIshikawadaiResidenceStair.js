// Exterior stairs behind the gate in iih-v1-11 and the reverse view
// iih-v1-22. Height from the slab edges. Individual risers are estimates.
import { tintBy, wallFrame } from "./campus3dEnvelope.js";
import { galleryRail } from "./campus3dIshikawadaiResidenceFront.js";
import { approach } from "./campus3dEntrance.js";

function waist(F,S,line,a,b,lo,hi,d) {
  const {brace}=F;
  brace(a,lo-.146,b,hi-.146,d,.27,.126,S.ceramic);
  brace(a,lo+.376,b,hi+.376,d,.856,.124,S.panel);
  line([a,d,lo+.902],[b,d,hi+.902],.024,S.rail);
  for(let i=0;i<4;i++){
    const x=a+i*(b-a)/3,z=lo+i*(hi-lo)/3;
    line([x,d,z+.74],[x,d,z+.907],.016,S.rail);
  }
}

function flight(F,S,line,a,b,l,h,d,e,count) {
  const {band}=F;
  const dz=(h-l)/count, dx=(b-a)/count;
  for(let i=0;i<count;i++){
    const x=a+i*dx,y=x+dx,z=l+(i+1)*dz;
    band(Math.min(x,y),Math.max(x,y),z-dz-.161,z,d,e,tintBy(S.sill,.803));
    band(x-.014,x+.015,z-.023,z+.004,d,e,S.alum,false);
  }
  F.brace(a,l-.196,b,h-.196,(d+e)*.5,.192,e-d,S.ceramic);
  waist(F,S,line,a,b,l,h,e+.026);
}

// Local x runs east along the face, y towards the approach.
export function familyStair(mesh,F,S,z,path,api) {
  const {box,block,line}=approach(mesh,F,S,api);
  // Backing pier and a glazed opening behind the stairs.
  box(1.111,2.153,-.134,1.189,z-.946,z+8.618,S.tile);
  box(-1.984,-1.771,-.096,.536,z-.952,z+8.631,S.tile);
  // First flight comes down to the drive. The white panel above it
  // and the red cone mark the limit of the public access.
  for(let i=0;i<6;i++){
    const x=4.171-i*.2485,l=path+(i+1)*(z-path)/6;
    box(x-.2485,x,1.018,2.337,path-.293,l,S.sill);
    if(mesh)F.band(x-.026,x+.01,l-.021,l+.012,1.011,2.328,S.alum);
  }
  box(1.141,2.681,-.157,2.392,path-.314,z,S.concrete);
  block(-1.974,2.981,-.467,2.481,z+.008,z+8.625);
  block(2.617,4.18,2.302,2.454,path-.16,z+.923);
  // The board faces the lane, not the long axis of the stairs.
  const P=wallFrame(mesh,F.at(1.421,3.132),F.at(2.143,2.585),-1,F.pt(0,0,path)[1]);
  const fixture=approach(mesh,P,S,api);
  fixture.block(0,.891,-.14,.12,.003,1.418);
  block(2.632,3.041,2.565,2.979,path-.052,path+.682);
  if(!mesh)return;
  const {band}=F;
  waist(F,S,line,4.171,2.681,path,z,2.388);
  F.brace(4.17,path-.132,2.67,z-.134,2.39,.378,.122,S.panel);
  band(1.486,2.681,z-.43,z+.808,2.314,2.467,S.panel);
  line([1.531,2.387,z+.903],[2.682,2.387,z+.903],.026,S.rail);
  for(let j=0;j<2;j++){
    const l=z+2.804*j,h=l+1.402;
    // Flat bottom, sloping waist, return at half-height.
    flight(F,S,line,1.526,-.577,l,h,1.284,2.349,8);
    band(-1.929,-.573,h-.244,h,-.202,2.427,tintBy(S.light,.863));
    band(-1.954,-.552,h-.201,h+.84,2.346,2.482,S.ceramic);
    line([-1.932,2.409,h+.916],[-.571,2.409,h+.916],.022,S.rail);
    flight(F,S,line,-.581,1.692,h,l+2.804,.053,1.144,8);
    band(1.682,2.974,l+2.59,l+2.804,-.394,2.467,S.ceramic);
    galleryRail(F,S,1.671,2.97,l+2.803,{offset:2.391,height:.954});
  }
  band(-1.946,2.978,z+8.284,z+8.544,-.281,2.531,S.ceramic);
  band(-1.967,2.997,z+8.544,z+8.617,-.286,2.548,S.sill);
  for(const h of [z+1.901,z+4.717,z+7.526])
    band(1.817,1.899,h,h+.452,1.189,1.308,S.tube);
  for(let i=0;i<3;i++){
    const l=z+2.804*i;
    band(2.158,2.631,l+.026,l+2.203,-.21,.074,S.frame);
    F.face(2.189,2.592,l+.054,l+2.107,.077,tintBy(S.glass,.542));
    band(2.18,2.623,l+.835,l+.879,.079,.124,S.rail,false);
    band(1.962,2.092,l+1.495,l+1.751,1.181,1.228,S.alum);
    for(let j=0;j<7;j++){
      const h=l+1.5+j*.033;
      F.face(1.984,2.066,h,h+.009,1.231,S.sill);
    }
  }

  // Freestanding notices, weighted feet and cone. Copy on the
  // notices is too small to recover from the walk-through photographs.
  for(const x of [.042,.832]){
    fixture.line([x,0,.091],[x,0,1.436],.018,S.trim);
    P.band(x-.105,x+.112,.023,.124,-.211,.221,S.alum);
    P.band(x-.087,x+.083,.116,.139,-.094,.107,S.light);
    P.band(x-.046,x+.046,.136,.155,-.049,.049,S.sill);
  }
  P.band(.024,.863,.391,1.429,-.034,.025,S.trim);
  P.face(.068,.822,.435,1.381,.031,S.ceramic);
  const red=S.color(0xb6361d),blue=S.color(0x2e477b);
  for(let i=0;i<14;i++){
    const t=i*Math.PI/7,u=t+Math.PI/7;
    for(const h of [1.184,.671]){
      const q=(a,r)=>P.pt(.446+r*Math.cos(a),.038,h+r*Math.sin(a));
      mesh.quad([q(t,.127),q(u,.127),q(u,.001),q(t,.001)],P.n,h>1?red:blue);
    }
    const cone=(a,r,h)=>F.pt(2.837+r*Math.cos(a),2.772+r*Math.sin(a),h+path);
    mesh.quad([cone(t,.149,.058),cone(u,.149,.058),cone(u,.021,.706),cone(t,.021,.706)],null,red);
  }
  P.face(.354,.539,1.162,1.202,.043,S.ceramic);
  P.brace(.367,.758,.533,.585,.046,.027,.005,red);
  for(const k of [.501,.829,.91,.999,1.327])P.face(.237,.648,k,k+.019,.042,S.sill);
  band(2.631,3.042,path+.013,path+.061,2.564,2.979,S.frame);
}
