// East 1 and 2 use their own entrances, roof profiles and arrays of openings.
// Wall coordinates in metres. S is the district palette at the current hour.
import {roofFrame,serviceBox,tintBy} from "./campus3dEnvelope.js";
import {cap,frontage,panelSign,portal} from "./campus3dDistrictFront.js";
import {eastRise} from "./campus3dEastPairPlan.js";

const rad=180/Math.PI;
function roofPlant(c,e,x,y,w,d,h,top) {
  const {mesh,S,ground}=c;
  const angle=Math.atan2(e.b[1]-e.a[1],e.b[0]-e.a[0])*rad;
  const frame=roofFrame(mesh,e.at(x,y),angle,w,d,ground+top);
  serviceBox(mesh,frame,w,d,h,S.sill,S.shade,S.metal);
  return frame;
}

function rails(e,a,b,h,d,S,n){
  const {band}=e;
  for(const z of [.091,.431,.761,1.044]){
    band(a,b,h+z-.023,h+z+.018,d-.034,d+.047,z>1?S.chalk:S.trim);
  }
  for(let k=0;k<=n;k++){
    const x=a+(b-a)*k/n;
    band(x-.023,x+.026,h-.078,h+1.038,d-.032,d+.032,S.trim);
  }
}

function eastOne(c,h) {
  const {make,S}=c,r=make(0),e=make(5);
  const z=eastRise.one;
  // Keep a narrow louvred level above the regular window grid.
  for(const i of [0,1,2,4,5]){
    const {L,band,face}=make(i);
    const start=.374,end=i===5?L-4.132:L-.374;
    band(-.042,L+.042,h-.621,h-.438,-.039,.154,S.cast);
    band(-.025,L+.025,h-.446,h-.374,-.042,.204,S.metal);
    for(let k=0;k<Math.floor((end-start)/3.741);k++){
      const a=start+.116+k*3.741,b=a+2.996;
      face(a,b,h-1.586,h-1.104,.053,S.shade);
      for(let j=0;j<=4;j++)face(a,b,h-1.575+j*.104,h-1.529+j*.104,.062,S.metal);
    }
    for(let j=1;j<4;j++){
      const f=z+j*4.04;
      face(.04,end,f-.056,f-.024,.039,S.stone);
    }
  }
  // The approach photograph has eight bays along the street, an
  // aluminium return beside the screen and three projecting landings.
  for(let j=0;j<3;j++){
    const y=z+(j+1)*4.04;
    e.band(19.596,22.974,y-.234,y-.069,-.066,1.128,S.cast);
    e.band(19.593,22.978,y-.089,y-.033,1.063,1.163,S.metal);
    rails(e,19.702,22.917,y,1.054,S,3);
    for(const x of [19.701,22.935])for(const t of [.09,.436,.763,1.04])
      e.band(x-.032,x+.032,y+t-.024,y+t+.024,.027,1.047,S.trim);
  }
  r.band(-.011,1.174,.134,h-.034,-.036,.091,S.chalk);
  r.band(1.168,1.208,.293,h-.044,.081,.11,S.metal);
  for(let y=1.381;y<h;y+=1.386)r.face(.068,1.145,y,y+.025,.117,S.frame);
  e.band(22.941,23.37,z-.436,h-.059,-.036,.37,S.chalk);
  e.band(26.765,e.L+.019,.052,h-.029,-.038,.351,S.chalk);
  portal(e,S,20.972,z,{width:2.513,height:2.822,frame:S.trim});
  e.band(19.269,22.752,z+2.944,z+3.103,.067,1.452,S.metal);
  e.band(20.164,21.779,z+2.902,z+2.959,.726,.847,S.lamp);
  panelSign(e,S,22.588,z+1.265,.192,"E1",.711);
  // The concrete upstand facing the lane follows the incline, leaving the
  // original steps, stainless steel landing and purple name board in place.
  e.brace(.88,-.673,19.818,z-.192,2.009,.35,.131,S.cast);
  for(let j=0;j<5;j++){
    const x=3.21+3.973*j;
    e.band(x,x+.312,-1.08,-.562+.083*x,.083,1.946,S.cast);
  }
  e.brace(.88,-.185,19.818,z+.299,2.042,.702,.084,S.sill);
  e.brace(.88,.354,19.818,z+.838,.143,.037,.074,S.metal);
  for(let i=0;i<8;i++){
    const x=1.321+2.521*i,y=.393+.083*x;
    e.band(x-.042,x+.043,y-.068,y+.017,.025,.149,S.trim);
  }
  // Six duct runs, with angled terminal hoods at the east parapet.
  for(let j=0;j<6;j++){
    const s=1.848+3.547*j;
    const unit=roofPlant(c,r,s,-9.549,2.294,5.296,3.719,h);
    unit.band(-.19,2.477,3.796,3.864,-.239,5.479,S.metal);
    r.band(s-.648,s+.645,h+.594,h+1.876,-15.68,-3.49,S.frame);
    for(let k=0;k<3;k++)r.band(s-.686,s+.685,h+.548,h+1.93,-3.598-k*1.26,-3.484-k*1.26,S.trim);
    r.lip(s-.651,s+.652,h+1.237,h+1.861,-2.477,-3.484,S.sill);
    roofPlant(c,r,s,-15.166,2.123,2.744,2.047,h);
  }
  const north=make(5);
  for(let k=0;k<4;k++)roofPlant(c,north,4.614,-2.138-2.947*k,1.476,1.596,1.226,h);
}

function eastTwo(c,h){
  const {S,make,mesh}=c;
  const w=make(0),n=make(3),z=eastRise.two;
  // The western elevation has a pair of deep openings followed by a
  // flush pair. The guard rails stay at the outer lip of the deep pair.
  for(let j=1;j<=5;j++){
    const y=6.241+(j-1)*4.405;
    w.face(.057,w.L-.043,y-.038,y-.007,.034,S.stone);
    for(let k=0;k<8;k++){
      const x=2.155+k*2.918;
      w.face(x-1.32,x-1.291,y-.032,y+4.33,.029,S.frame);
      if(k%4<2)rails(w,x-.914,x+.914,y+.496,-.085,S,2);
      else {
        w.band(x-.923,x+.922,y+.287,y+.962,.014,.063,S.chalk);
        for(let l=0;l<3;l++)w.face(x-.943,x+.944,y+3.37+l*.078,y+3.417+l*.078,.081,S.metal);
      }
    }
  }
  // Deep entrance. Finish only the inside faces, preserving the physical
  // recess in the shell and the stepped deck used by the walking player.
  const a=.936,b=5.752,back=-5.127,top=5.925;
  const south=[(w.b[0]-w.a[0])/w.L,(w.b[1]-w.a[1])/w.L,0];
  for(const x of [a,b]){
    const N=x===a?south:south.map(v=>-v);
    const tile=(t,p,q,color)=>mesh.quad([w.pt(t,back,p),w.pt(t,.009,p),w.pt(t,.009,q),w.pt(t,back,q)],N,color);
    tile(x,.097,top,tintBy(S.joint,.77));
    for(let k=0;k<28;k++)tile(x+(x===a?.01:-.01),.21+k*.203,.222+k*.203,S.shade);
  }
  w.face(a,b,z-.12,top,back,S.reveal);
  portal(w,S,3.349,z,{width:4.167,height:2.896,at:back+.055,depth:.203,frame:S.shade});
  w.band(a,b,top-.034,top,back,.041,S.cast);
  for(const d of [-1.026,-2.51,-4.116])for(const x of [1.846,3.335,4.833]){
    w.band(x-.085,x+.085,top-.069,top-.031,d-.09,d+.09,S.trim);
    w.band(x-.062,x+.062,top-.074,top-.068,d-.065,d+.065,S.lamp);
  }
  w.rail(1.839,1.839,-2.825,.113,z+.892,1.356,S.metal,.055);
  for(const d of [-2.749,-1.474,-.019]){
    const y=z+(d+2.825)*(1.356-z-.892)/2.938;
    w.band(1.819,1.862,y-.151,y+.896,d-.033,d+.031,S.metal);
  }
  w.band(1.165,5.518,z+.006,z+.033,-3.459,-3.206,S.stone);
  for(let j=0;j<39;j++){
    const s=1.165+j*.111;
    w.band(s,s+.037,z+.033,z+.052,-3.411,-3.341,S.cast);
  }
  w.band(6.115,7.506,.305,1.659,.09,.468,S.frame);
  w.band(6.128,7.521,1.646,1.808,.082,.504,S.shade);
  w.ink(6.842,.517,1.674,"E2",.095,S.chalk);
  portal(n,S,15.608,z,{width:1.876,height:2.451,frame:S.shade});
  n.band(14.338,16.875,z+2.623,z+2.738,.049,1.245,S.metal);
  // Protective cheeks along the return ramp, with tubular handrails on
  // both sides. The landing at the bend has room for a full change of direction.
  for(let k=0;k<7;k++) {
    const x=3.619+k*1.722;
    n.band(x,x+.202,-.313,1.011+.076*(x-3.61),.064,1.593,S.stone);
  }
  n.band(14.237,16.823,-.266,z-.195,.043,1.776,S.cast);
  n.band(1.54,3.524,-.216,.927,.204,3.479,S.cast);
  n.brace(3.502,1.422,17.079,.446,3.465,.697,.089,S.cast);
  n.brace(3.51,1.412,14.227,z+.278,1.869,.685,.093,S.sill);
  n.band(1.532,3.514,1.014,1.925,3.458,3.613,S.cast);
  n.band(1.515,1.634,1.088,2.053,.048,3.539,S.cast);
  n.band(14.224,16.894,z-.164,z+.917,1.778,1.901,S.sill);
  n.band(16.786,16.908,z-.139,z+.908,.053,1.854,S.sill);
  for(const [x,y,t] of [[3.379,1.012,2.104],[16.852,.04,2.932]]){
    n.band(x-.054,x+.054,y,t,.016,.148,S.trim);
  }
  // Raised metal plant screens enclose the ventilation towers. The
  // antenna support is a separate light framework above the main duct.
  for(const i of [0,1,2,3]){
    const e=make(i);
    e.band(.052,e.L-.057,h+.144,h+1.008,-.297,-.164,S.cast);
    for(let k=0;k<13;k++)e.face(.131,e.L-.124,h+1.007+k*.188,h+1.118+k*.188,-.148,S.metal);
    for(let x=.185;x<e.L-.1;x+=2.618)e.band(x-.051,x+.05,h+.094,h+3.446,-.216,-.07,S.trim);
    e.band(-.012,e.L+.015,h+3.394,h+3.468,-.366,-.022,S.chalk);
  }
  for(const [x,y,wid,depth,high] of [
    [4.06,-4.922,5.687,5.178,2.682],[3.963,-15.391,5.224,3.513,2.853],
    [13.798,-6.023,8.716,2.915,2.577],[16.477,-13.987,9.141,2.107,1.756],
    [18.219,-16.132,6.418,1.619,1.531]
  ])roofPlant(c,w,x,y,wid,depth,high,h);
  for(let k=0;k<6;k++)roofPlant(c,w,8.852+k*2.425,-2.107,1.326,1.712,1.827,h);
  for(const d of [-13.847,-14.96])for(const x of [14.08,15.218])
    w.band(x,x+.089,h+.12,h+8.527,d,d+.099,S.frame);
  for(let k=0;k<4;k++){
    const y=h+1.476+k*1.79;
    for(const d of [-13.797,-14.91]){
      w.brace(14.108,y,15.246,y+1.738,d,.078,.076,S.frame);
      w.brace(15.246,y,14.108,y+1.738,d,.078,.076,S.trim);
    }
  }
  w.band(14.64,14.767,h+4.851,h+10.076,-14.421,-14.284,S.metal);
}
export function eastPairBuildings(mesh,f,ring,g,palette,api){
  const c=frontage(mesh,ring,g,palette,api);
  cap(mesh,ring,g,f.height,c.S,c.make);
  if(f.eastPair==="one")eastOne(c,f.height);
  if(f.eastPair==="two")eastTwo(c,f.height);
}
