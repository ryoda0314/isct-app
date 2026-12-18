// North-west court. The outside slope and the building have different
// height origins. Follow the existing walkable gradient beyond b=28.94.
// All dimensions are metres in the north aisle frame.
import { northAisle as A } from "./campus3dLibraryGrid.js";
import { objectFrame } from "./campus3dJoinery.js";
import { paint, PANEL, SATIN, LENS } from "./campus3dLibraryFinish.js";

const pave=paint(0x82695f,PANEL),stone=paint(0xc7c6c0,PANEL);
const bond=paint(0xdac9ba,PANEL),top=paint(0xadad9e,PANEL);
const polished=paint(0xbcbeba,SATIN),frame=paint(0x7c8083,SATIN);
const black=paint(0x35383c),lamp=paint(0xfff2ce,LENS);
const offset=b=>.62*Math.max(0,Math.min(1,(b-28.935)/(45.63-28.935)));

export function hood(m,base,cn) {
  const {depth:d,thickness:h}=cn;
  const [u,v]=cn.coords.map(A.plan);
  const g=objectFrame(m,base+cn.z,A.origin,A.angle).at(u[0],u[1]);
  const w=v[0]-u[0];
  g.box(0,w,.001,d,-h,0,frame);
  g.box(.027,w-.027,.006,d-.027,-h-.002,-h+.012,polished);
  g.box(.01,w-.01,-.003,d+.002,-.021,.002,polished);
  g.box(.005,w-.005,d-.009,d+.006,-h+.002,-h+.02,black);
  g.box(.003,w-.003,d-.011,d+.006,-h+.021,-.033,frame);
  for(const r of [1/3,2/3]) {
    const x=w*r;
    g.box(x-.002,x+.002,.007,d-.03,-h-.003,-h,black);
  }
  for(const x of [.021,w-.036])g.box(x,x+.014,.002,d-.024,-.003,.023,frame);
}

export function roofCourt(m,zf,longRun){
  const g=objectFrame(m,zf,A.origin,A.angle);
  const slab=(l,r,y,t,a=.023,b=.023)=>{
    g.face([l,y,a],[r,y,a],[r,t,b],[l,t,b],[0,(a-b)/(t-y),1],pave);
  };
  slab(-13.823,-12.129,23.149,24.473);
  slab(-13.823,-8.382,24.473,28.939);
  slab(-12.061,-8.382,28.939,29.127);
  if(longRun)slab(-13.823,-12.304,28.939,45.455,.023,.023-offset(45.455));
  const sides=(x,y,t,h0,h1,s,c)=>{
    const a=-offset(y),b=-offset(t);
    g.face([x,y,a],[x,t,b],[x,t,h1],[x,y,h0],[s,0,0],c);
  };
  const end=longRun?45.518:28.936;
  const west=-13.803,east=-12.329;
  sides(west,23.137,28.938,1.197,1.197,1,stone);
  if(longRun)sides(west,28.938,end,1.197,.534,1,stone);
  const p=(y,t,z,u)=>{
    g.face([west-.277,y,z],[west+.01,y,z],[west+.01,t,u],[west-.277,t,u],
      [0,(z-u)/(t-y),1],top);
  };
  p(23.134,28.938,1.205,1.205);
  if(longRun)p(28.938,end,1.205,.542);
  // Concrete return along the blind western corner. Catch the strip
  // of light from the landing on the rail immediately below the cap.
  g.box(-14.047,-12.128,24.063,24.302,-.037,1.191,stone);
  g.box(-14.061,-12.114,24.051,24.312,1.196,1.213,top);
  const bar=(a,b,z,v)=>{
    const x=west+.021;
    g.tube([x,a,z],[x,b,v],.017,polished,frame,9);
    for(let k=0;k<Math.ceil((b-a)/1.57);k++){
      const t=(k+.47)/Math.ceil((b-a)/1.57),y=a+t*(b-a),u=z+(v-z)*t;
      g.box(west-.004,x+.01,y-.01,y+.01,u-.044,u,frame);
    }
  };
  bar(24.309,28.938,.86,.86);
  if(longRun)bar(28.938,end,.86,.198);

  // Brick end. The leading face fills the height between 26.84 and
  // the start of the ramp. The cap follows the sloping wall beyond.
  for(const [x,s] of [[east,-1],[-12.004,1]]){
    sides(x,26.834,29.134,1.24,1.24,s,bond);
    if(longRun)sides(x,29.134,end,1.24,.592,s,bond);
  }
  g.box(east,-12.004,26.826,26.84,-.027,1.24,bond);
  g.box(east-.003,-12.001,26.824,29.135,1.239,1.261,top);
  if(longRun)g.face([east-.003,29.135,1.261],[-12.001,29.135,1.261],
    [-12.001,end,.613],[east-.003,end,.613],[0,.04,1],top);

  // Paver edge, grated drainage and the small guide light opposite
  // the doorway. A metal sill bridges the level change at the track.
  g.box(-11.997,-8.468,29.033,29.111,.021,.031,black);
  for(let i=0;i<3;i++)g.box(-11.996,-8.469,29.04+i*.026,29.047+i*.026,.029,.033,frame);
  for(let i=0;i<75;i++){
    const x=-11.955+i*.047;
    g.box(x-.004,x+.004,29.036,29.108,.03,.034,polished);
  }
  g.turn(-9.894,29.095,[[.028,.072],[.045,.07,frame],[.097,.051,black],
    [.158,.051,lamp],[.166,.066,frame],[.182,.067,frame],[.193,.053,polished]],14,frame);
  g.box(-10.991,-9.845,24.412,24.57,.006,.052,polished);
  g.box(-10.991,-9.845,24.565,24.59,.012,.049,frame);
  g.box(-11.018,-9.836,24.59,24.605,.017,.027,black);
}
