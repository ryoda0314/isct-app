// IMG_0728 29.97, 52.72, 53.71, 54.81, 58.55, 60.30. Retain the
// surveyed canopy extent and slope. The joints are at I-section beams,
// with the glass seated above the top flange and the rods below it.
import { objectFrame } from "./campus3dJoinery.js";
import { storeXY, storeAngle, eastFace,firstStay,upperPitch } from "./campus3dSouthStorePlan.js";
import { SHOP_SKYLIGHT, SHOP_SASH, storeColor } from "./campus3dSouthStoreMaterials.js";

const metal=v=>storeColor(v,SHOP_SASH);
const zinc=metal(0x939294),toe=metal(0x514f51),web=metal(0x727072);
const foot=metal(0x444247),seal=metal(0x292932),cap=metal(0xafaead);
// At 51.49 / 52.72 the near corner of the leading section is at
// s ~= 101.06. Laser returns include the outer lip and edge scatter.
const wall=eastFace+.012,edge=101.004;
const top=x=>3.949-.106*(x-wall)/(edge-wall);
export const canopyDivisions=32;
const at=i=>firstStay+upperPitch*i/4;
const from=at(0),to=at(canopyDivisions);

// Extrude a pitched rectangular strip between flanges. Drop the hidden
// end against the wall. z is relative to the top of the steel.
function strip(G,y,w,z0,z1,side,upper,lower){
  const a=top(wall),b=top(edge),l=y-w,r=y+w;
  const A=[wall,l,a+z0],B=[edge,l,b+z0],C=[edge,r,b+z0],D=[wall,r,a+z0];
  const E=[wall,l,a+z1],F=[edge,l,b+z1],H=[edge,r,b+z1],I=[wall,r,a+z1];
  G.face(A,B,F,E,[0,-1,0],side);
  G.face(C,D,I,H,[0,1,0],side);
  if(upper)G.face(E,F,H,I,[.04,0,.9992],upper);
  if(lower)G.face(D,C,B,A,[-.04,0,-.9992],lower);
}

function beam(G,y,i){
  const a=top(wall),b=top(edge);
  G.box(wall-.043,wall+.016,y-.101,y+.101,a-.293,a+.01,toe);
  G.box(wall+.016,wall+.034,y-.095,y+.095,a-.284,a-.012,web);
  for(const l of [-.062,.062]){
    G.tube([wall+.034,y+l,a-.249],[wall+.049,y+l,a-.249],.012,foot,zinc,6);
  }
  strip(G,y,.053,-.017,-.003,foot,toe,foot);
  strip(G,y,.006,-.166,-.017,web);
  strip(G,y,.055,-.18,-.166,toe,web,foot);
  G.box(edge-.078,edge-.006,y-.009,y+.009,b-.166,b-.016,toe);
  for(const x of [edge-.141,edge-.215]){
    G.tube([x,y-.013,top(x)-.098],[x,y+.018,top(x)-.098],.011,foot,zinc,6);
  }
  if(i%4===0){
    const x=(wall+edge)*.5;
    G.box(x-.009,x+.009,y-.046,y+.046,top(x)-.167,top(x)-.016,toe);
  }
}

function stays(G){
  // IMG_0728 21.40 and 53.70, counted from the south wall. Hidden
  // endpoints of the pair at the passage are inferred from symmetry.
  for(const [i,j] of [[0,4],[12,16],[16,20],[28,32]]){
    for(const [k,l] of [[i,j],[j,i]]){
      const y=at(k),v=at(l);
      const anchor=[wall+.074,y,top(wall)-.209];
      const pocket=[edge-.1,v,top(edge)-.202];
      G.box(wall+.025,wall+.126,y-.033,y+.033,top(wall)-.237,top(wall)-.18,toe);
      G.box(edge-.146,edge-.034,v-.053,v+.053,top(edge)-.23,top(edge)-.177,foot);
      G.tube(anchor,pocket,.0085,toe,null,5);
    }
  }
  for(let i=0;i<=canopyDivisions;i+=4){
    const y=at(i);
    const base=wall+.071,end=edge-.121;
    const point=f=>[base+(end-base)*f,y,5.328-1.446*f];
    G.tube(point(0),point(1),.019,cap,null,7);
    G.tube(point(.028),point(.117),.032,zinc,null,7);
    G.tube(point(.873),point(.994),.036,zinc,null,7);
    G.box(wall-.024,wall+.031,y-.081,y+.081,5.16,5.484,cap);
    G.box(wall+.031,wall+.126,y-.02,y+.02,5.258,5.403,zinc);
    for(const h of [5.216,5.439])for(const l of [-.046,.046])
      G.tube([wall+.03,y+l,h],[wall+.047,y+l,h],.012,toe,web,6);
    G.tube([base,y-.051,5.328],[base,y+.051,5.328],.022,toe,zinc,6);
  }
}

export function storeCanopy(m,glass,z0){
  const G=objectFrame(m,z0,storeXY(0,0),storeAngle);
  const V=objectFrame(glass,z0,storeXY(0,0),storeAngle);
  const pane=storeColor(0xd3d5d0,SHOP_SKYLIGHT);
  G.box(wall-.121,wall-.009,from-.093,to+.09,3.586,3.952,metal(0xbab9b1));
  G.box(wall-.04,wall+.027,from-.04,to+.04,3.903,3.968,seal);
  const b=top(edge);
  G.box(edge-.09,edge+.047,from-.052,to+.052,b-.194,b-.172,foot);
  G.box(edge-.011,edge+.013,from-.052,to+.052,b-.172,b-.018,toe);
  G.box(edge-.079,edge+.063,from-.056,to+.056,b-.018,b+.002,foot);
  for(let i=0;i<=canopyDivisions;i++)beam(G,at(i),i);
  for(let i=0;i<canopyDivisions;i++){
    const l=at(i)+.006,r=at(i+1)-.006;
    const x=wall+.025,u=edge+.048;
    V.face([x,l,top(x)+.01],[u,l,top(u)+.01],
      [u,r,top(u)+.01],[x,r,top(x)+.01],[.04,0,.9992],pane);
    strip(G,l-.006,.017,.003,.027,seal,zinc,null);
    G.box(u-.007,u+.012,l,r,b+.001,b+.018,zinc);
  }
  strip(G,to,.018,0,.026,seal,zinc,null);
  stays(G);
}
