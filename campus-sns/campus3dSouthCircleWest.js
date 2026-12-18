// Circle 1, west entrance. The handrail, rivets and the entrance
// opening use the same survey as the graded collision plate.
import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle } from "./campus3dSouthStorePlan.js";
import { storeColor } from "./campus3dSouthStoreMaterials.js";
import { circleRamp,rampDrop,westBasin } from "./campus3dSouthCirclePlan.js";

const metal=v=>storeColor(v,125),paint=v=>storeColor(v,126);
const frost=paint(0xebebeb),wall=paint(0xe5e4e1),warm=paint(0xdedcd8);
const cool=metal(0xc3c6c6),steel=metal(0x919597),nickel=metal(0xb5b7b4);
const gasket=metal(0x494743),seal=metal(0x353533),brass=metal(0xae906b);
const frame=(m,h)=>objectFrame(m,h+.09,[0,0],storeAngle);
const {rail:x,head,pitch,upper,lower,edge,stud,door,wall:plane}=circleRamp;

// A low, folded curb with a different level on each side. The two
// short bends are tangent to the sloping top bar and the end posts.
function curb(F,y,t){
  const a=x-.093,b=x+.082,h=rampDrop(y)+.106,k=rampDrop(t)+.106;
  const low=-.227;
  F.face([a,y,h],[b,y,h],[b,t,k],[a,t,k],[0,0,1],frost);
  F.face([a,y,low],[a,y,h],[a,t,k],[a,t,low],[-1,0,0],wall);
  F.face([b,y,low],[b,t,low],[b,t,k],[b,y,h],[1,0,0],wall);
  if(y<head-8*pitch)F.box(a,b,y,y+.009,low,h,warm);
  if(t>head)F.box(a,b,t-.009,t,low,k,warm);
}

export function circleRail(m,h){
  const G=frame(m,h);
  const y0=head-pitch*8;
  const breaks=[y0-.202,-127.313,-125.323,head+.164];
  for(let i=1;i<breaks.length;i++)curb(G,breaks[i-1],breaks[i]);
  const P=y=>[x,y,.803+rampDrop(y)];
  const R=.042;
  for(let i=0;i<=8;i++){
    const y=head-pitch*i,z=rampDrop(y)+.106;
    const end=i===0||i===8,r=end?.018:.0134;
    G.tube([x,y,z-.004],[x,y,z+.697-(end?R:0)],r,steel,null,8);
    G.tube([x,y,z-.002],[x,y,z+.007],r+.007,nickel,nickel,8);
    if(i)G.tube(P(y+(end?R:0)),P(y+pitch-(i===1?R:0)),.0188,nickel,null,9);
    if(!end)continue;
    const pt=a=>[x,y+(i===8?1:-1)*R*(1-Math.cos(a)),z+.697-R+R*Math.sin(a)];
    for(let k=1;k<=5;k++)G.tube(pt((k-1)*Math.PI/10),pt(k*Math.PI/10),r,nickel,null,9);
  }
  // Five lines of twenty bright heads on asphalt. The outer portions
  // of the upper rows are obscured by the rail. Complete at equal pitch.
  for(const row of [lower,upper]){
    const z=row===lower?-.079:0;
    for(let i=0;i<20;i++)for(let j=0;j<5;j++){
      const p=edge-i*stud,t=row-j*stud;
      G.tube([p,t,z-.003],[p,t,z+.006],.0118,steel,cool,6);
    }
  }
}

export function circleSink(m,h){
  const F=frame(m,h);
  const [a,r,c,d]=westBasin;
  const b=r-.193,x=(a+b)*.5,y=(c+d)*.5;
  const silver=paint(0xb9b7af),rim=metal(0xe2e0d9);
  // The white service box sits behind the basin, it isn't part of the
  // bowl. The two front legs are visible between the ramp uprights.
  F.box(b,r,c-.009,d+.003,-.002,1.112,frost);
  F.box(b-.012,r+.003,c-.014,d+.012,1.094,1.128,warm);
  F.box(b-.009,b+.012,c-.011,d+.004,.997,1.004,steel);
  F.box(b,r,c-.013,c-.009,.997,1.004,nickel);
  for(const xx of [a+.037,b-.037])for(const t of [c+.035,d-.038]){
    F.box(xx-.014,xx+.014,t-.014,t+.014,.017,.641,steel);
    F.box(xx-.014,xx-.009,t-.016,t+.015,.057,.564,silver);
    F.box(xx-.017,xx+.017,t-.017,t+.017,-.005,.031,seal);
  }
  F.box(a+.037,b-.046,c+.03,d-.03,.159,.183,steel);
  for(let i=0;i<7;i++){
    const t=c+.044+i*.061;
    F.box(a+.046,b-.042,t,t+.015,.183,.19,nickel);
  }
  F.box(a+.047,b-.043,c+.057,d-.043,.583,.614,gasket);
  for(const t of [c,d-.041]){
    F.box(a,b,t,t+.041,.578,.778,cool);
    F.box(a-.014,b,t-.007,t+.049,.771,.805,rim);
    F.box(a,b,t+.004,t+.035,.561,.584,steel);
  }
  F.box(a,a+.051,c+.029,d-.026,.576,.787,nickel);
  F.box(b-.054,b,c+.007,d-.006,.584,.813,nickel);
  F.box(a-.013,a+.044,c-.003,d+.012,.768,.806,silver);
  F.box(a-.018,a+.044,c-.009,d+.012,.794,.809,rim);
  F.box(b-.054,b,c,d,.793,.915,brass);
  F.box(b-.057,b,c-.004,d+.002,.887,.923,cool);
  F.tube([x,y,.595],[x,y,.621],.052,seal,seal,9);
  // Trap, compression fittings, supply hose and two wall clips.
  for(const [r,h,k,c] of [[.051,.49,.585,steel],[.038,.434,.491,nickel],
    [.029,.287,.434,gasket],[.04,.419,.469,silver],[.036,.276,.321,steel]])
    F.tube([x,y,h],[x,y,k],r,c,c,8);
  F.tube([x,y,.293],[b+.017,y,.293],.026,gasket,null,8);
  F.tube([b-.091,y-.146,.194],[b-.091,y-.146,.689],.019,brass,null,7);
  for(const h of [.257,.436]){
    F.tube([b-.091,y-.146,h],[b+.018,y-.146,h],.027,nickel,steel,7);
  }
  F.tube([b,y,.967],[b-.175,y,.967],.017,nickel,null,8);
  F.tube([b-.172,y,.967],[b-.172,y,.924],.016,nickel,seal,7);
  F.tube([b-.103,y,.961],[b-.103,y,1.004],.022,brass,cool,8);
  F.tube([b-.1,y-.055,1.007],[b-.1,y+.056,1.007],.011,cool,nickel,6);
  F.tube([b+.106,c-.014,.466],[b+.106,c-.046,.466],.039,gasket,cool,9);
  F.box(b+.097,b+.114,c-.054,c-.027,.458,.508,nickel);
}

export function circleWest(m,h,add,guard){
  const F=frame(m,h),[a,b]=door,back=a-(b-a);
  // Flush white lining, three shallow vertical joints, a recessed track
  // and the blank pocket to the right of the glazed moving leaf.
  const veneer=(s,t,z0,z1)=>F.box(67.638,67.697,s,t,z0,z1,wall);
  veneer(-130.796,a,-.203,3.641);
  veneer(b,-118.569,-.175,3.641);
  veneer(a,b,2.065,3.641);
  for(const t of [-129.122,-127.054,-124.879,-122.249,-120.141])
    F.box(67.635,67.64,t,t+.007,-.13,3.621,warm);
  F.box(67.615,67.641,back,a,.014,2.044,frost);
  F.box(67.498,67.699,back-.023,b+.053,2.019,2.216,frost);
  F.box(67.544,67.601,back-.023,b+.053,1.991,2.018,seal);
  for(const y of [back-.021,b+.021])
    F.box(67.542,67.774,y-.024,y+.024,0,2.028,frost);
  F.box(67.42,67.666,back-.007,b+.024,-.012,.004,gasket);
  for(let k=0;k<4;k++)F.box(67.437+k*.028,67.446+k*.028,back-.009,b+.012,.004,.008,steel);
  F.box(67.618,67.897,a,b,.001,.011,nickel);
  add({kind:"single",motif:"circleWest",n:F.world([-1,0,0]).slice(0,2),
    a:F.xy(plane,a),b:F.xy(plane,b),off:0,z0:F.z0+.011,z1:F.z0+2.019});
  // One dark cylinder over the sink, two rectangular fixtures and "1".
  for(const t of guard?[-122.822]:[-122.822,-120.175]){
    F.box(67.523,67.642,t-.239,t+.239,2.395,2.504,cool);
    F.box(67.499,67.542,t-.221,t+.221,2.41,2.487,frost);
  }
  F.tube([67.573,-121.812,2.673],[67.573,-121.812,2.858],.081,gasket,gasket,10);
  F.tube([67.573,-121.812,2.694],[67.573,-121.812,2.655],.058,gasket,seal,8);
  if(guard)return;
  F.box(67.625,67.642,-120.248,-120.222,1.996,2.178,seal);
  F.box(67.625,67.642,-120.222,-120.195,2.137,2.157,seal);
}
