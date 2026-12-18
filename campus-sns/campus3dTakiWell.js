// B2 public stair. From IMG_1462 at 164.01, 167.82 and 171.94, and
// IMG_0723 at 275.1 and 277.8. The screen and the moving leaves have
// the same centre line. S increases towards the top of the stair.
import { plazaSpace, paint, ALLOY } from "./campus3dTakiSpace.js";
import { frontDoors, glassScale, upperX } from "./campus3dTakiWellPlan.js";

const alloy=paint(0x9e9990,ALLOY),cap=paint(0xbab6ac,ALLOY),liner=paint(0x696963,ALLOY);
const seal=paint(0x46453f),rim=paint(0xc9c4bb,ALLOY);
const end=upperX*glassScale;
const slope=Math.atan(.8405);
export function wellScreen(m,z,head,height){
  const g=plazaSpace(m,z,[0,35.19],slope);
  const last=frontDoors.at(-1)[1]+.0625;
  g.box(.087,end,-.133,.072,height-.097,height,liner);
  g.box(last,end,-.05,.067,.006,.082,alloy);
  const cols=[.099,...frontDoors.map(pair=>pair[1]+.0625)];
  for(let s=last+2.063;s<end-.4;s+=2.063)cols.push(s);
  cols.push(end-.044);
  for(const [i,x] of cols.entries()){
    const w=i<=3?.061:.048;
    g.box(x-w,x+w,-.138,.058,.003,height-.04,alloy);
    g.box(x-w-.004,x+w+.004,-.149,-.131,.003,height-.04,cap);
    g.box(x-w-.005,x+w+.005,.056,.068,.003,height-.04,liner);
    g.plane(x-w+.013,x-w+.02,-.15,.004,height-.064,seal);
    if(i>3)g.box(x-.006,x+.006,-.152,-.149,.082,height-.048,liner);
    // Small stainless clips to a horizontal tension cable.
    g.box(x-.017,x+.018,-.212,-.149,3.688,3.722,liner);
  }
  g.box(.075,last,-.139,.066,head,head+.207,cap);
  g.box(.087,last,-.143,.071,head-.012,head+.002,seal);
  g.tube([.061,-.207,3.705],[end-.04,-.207,3.705],.007,alloy,rim,6);
  for(const [a,b] of frontDoors){
    g.box(a,b,-.126,.144,.021,.03,alloy);
    for(const y of [-.094,.078])g.box(a,b,y,y+.009,.03,.032,liner);
    for(const x of [a+.043,b-.043]){
      g.box(x-.042,x+.042,-.121,.119,.031,.035,rim);
      g.tube([x,.012,.034],[x,.012,.056],.022,liner,liner);
    }
  }
}
