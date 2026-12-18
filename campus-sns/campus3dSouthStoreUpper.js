// South 4 east elevation. The metal brow, exposed reveal, glazing,
// lower light and two sliding lights are separate pieces. IMG_0728
// 16.91, 18.33, 52.72. The sill levels also show up in 09LD4666-lp.
import { objectFrame } from "./campus3dJoinery.js";
import { eastFace,firstStay,upperPitch,upperSills,storeXY,storeAngle } from "./campus3dSouthStorePlan.js";
import { SHOP_SASH,SHOP_PANE,SHOP_LINTEL,storeColor } from "./campus3dSouthStoreMaterials.js";

const metal=value=>storeColor(value,SHOP_SASH);
const trim=metal(0xdadbd7),runner=metal(0xb8b9b4),reveal=metal(0x646461);
const blade=metal(0x95948c),shadow=metal(0x383635),gasket=metal(0x555758);
const plaster=storeColor(0xdeddd9,SHOP_LINTEL);

export function storeUpperWall(m,z0){
  const G=objectFrame(m,z0,storeXY(0,0),storeAngle);
  // The horizontal groove turns the corner onto the exposed return.
  for(const h of upperSills){
    G.box(eastFace-.008,eastFace+.009,-164.41,-137.49,h-.243,h-.23,reveal);
    G.box(92.5,eastFace,-137.505,-137.491,h-.243,h-.23,reveal);
    G.box(92.5,eastFace,-164.417,-164.402,h-.243,h-.23,reveal);
  }
  for(let i=0;i<=8;i++){
    const t=firstStay+i*upperPitch;
    G.box(eastFace-.004,eastFace+.006,t-.005,t+.005,4.256,16.21,runner);
  }
  G.box(eastFace-.061,eastFace+.034,-164.408,-137.5,16.20,16.265,runner);
  return plaster;
}

export function storeUpperSash(m,w,g0){
  const [row,i,t]=w.storeSash;
  // Face out along s. The frame origin is the back of the wall reveal.
  const G=objectFrame(m,g0+w.bottom,storeXY(eastFace-w.recess,t),storeAngle+Math.PI/2);
  const l=-1.065,r=1.065,top=w.top-w.bottom,head=top-.478;
  const divider=row===0 ? .781 : .718;
  const pane=storeColor(row===0 && i>=6?0xbeccc3:0x9faec4,SHOP_PANE);
  G.plane(l,r,.005,0,head,pane);
  G.plane(l,r,.003,head,top,shadow);
  G.box(l,l+.046,-.042,.005,0,head,runner);
  G.box(r-.046,r,-.042,.005,0,head,runner);
  G.box(l,r,-.064,.009,0,.039,runner);
  G.box(l,r,-.058,.007,head-.035,head+.023,trim);
  G.box(l+.043,r-.043,-.015,-.001,divider-.066,divider+.054,gasket);
  G.box(l,r,-.069,-.01,divider-.05,divider+.039,runner);
  G.box(l,r,-.073,-.066,divider+.012,divider+.036,trim);
  G.box(-.035,.012,-.025,.001,.038,divider-.046,runner);
  G.box(-.04,.004,-.022,.002,divider+.037,head-.036,runner);
  G.box(.004,.043,-.046,.001,divider+.037,head-.036,trim);
  // Five visible leading edges at the near end. The hidden depth and
  // spacing of the blades are estimated from the lower opening.
  for(let k=0;k<5;k++){
    const h=head+.062+.081*k;
    G.face([l,-.079,h],[r,-.079,h],[r,.002,h+.047],[l,.002,h+.047],[0,-.502,.865],blade);
    G.plane(l,r,-.08,h-.019,h,runner);
  }
}
