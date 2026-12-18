// IMG_1077, looking out across the mat (614.14–615.37) and returning
// down the steps (640.13–642.63). Keep a clear aperture at shoulder
// height. The screen on the west side is much darker than the doors.
import { objectFrame } from "./campus3dJoinery.js";
import { northAisle as A } from "./campus3dLibraryGrid.js";
import { entranceDoor as door } from "./campus3dLibraryApproach.js";
import { paint, PANEL, SATIN, CAST, PAPER } from "./campus3dLibraryFinish.js";
import { nickel, glint } from "./campus3dLibraryDesks.js";

const concrete=paint(0xf7f5ec,CAST);
const shade=paint(0x4b4e4d,SATIN),lintel=paint(0xb8ada0,PANEL);
const soffit=paint(0xe8e6e0,PANEL),hairline=paint(0x928e86,PAPER);
const glass=paint(0x6d7573,PANEL),ink=paint(0x343a39);
const cut=door.ceiling-.007;

function apron(g) {
  // Thin joints on a brushed soffit, in three bays from the lintel to
  // the sliding door. Clip the outer panels to the walls on both sides.
  const left=b=>-11.935-(b-7.534)*.057;
  const right=b=>-6.301+(b-7.525)*.4754;
  for(let k=0;k<3;k++){
    const a=7.521+k*1.483,b=a+1.485;
    g.face([left(a),a,cut],[left(b),b,cut],[right(b),b,cut],[right(a),a,cut],g.down,soffit);
    if(k>0)g.box(left(a),right(a),a-.005,a+.005,cut-.003,cut+.001,hairline);
  }
  for(let i=0;i<5;i++) {
    const x=-10.713+i*1.273;
    const from=Math.max(7.543,7.563+(x+6.301)/.4754);
    g.box(x-.003,x+.003,from,11.948,cut-.003,cut+.001,hairline);
  }
  // Concrete nibs either side of the open flight, brick header outside.
  g.box(-11.939,-11.354,7.508,7.562,-.03,cut,concrete);
  g.box(-7.584,-6.29,7.507,7.561,-.03,cut,concrete);
  g.line(-6.328,7.53,-4.213,11.974,.005,cut,.043,concrete);
  g.box(-11.377,-7.562,7.504,7.554,cut,4.523,lintel);
  g.box(-11.365,-7.579,7.502,7.573,cut-.012,cut+.022,shade);
  // Three dark panes, with a narrow metal shoe.
  const length=4.391;
  const west=g.at(-11.896,7.549,0,Math.PI/2+.057);
  west.plane(0,length,0,.013,cut,glass);
  west.box(0,length,-.023,.006,.009,.041,shade);
  for(let i=0;i<4;i++){
    const x=i*length/3;
    west.box(x-.01,x+.01,-.024,0,.017,cut,shade);
    west.box(x-.01,x-.006,-.026,-.024,.018,cut,glint);
  }
}

function jamb(g){
  const at=g.at(-7.433,11.952,0,.00735);
  const x=(door.right-door.left)*.5,z=door.head;
  // Continuous transom. Fixed side lights have only a shoe and an
  // edge strip. The stiles at the centre move with the two panels.
  at.box(-4.731,3.235,-.059,.062,z,cut,shade);
  at.box(-4.725,3.228,-.044,.062,z+.011,cut,glint);
  at.box(-4.725,3.228,-.067,-.052,z+.014,cut-.005,nickel);
  for(const [a,b,i] of [[-4.713,-x,3],[x,3.195,2]]){
    at.box(a,b,-.038,.014,.01,.044,nickel);
    at.box(a,b,-.04,-.037,.031,.042,glint);
    for(let j=0;j<=i;j++){
      const u=a+j*(b-a)/i,w=(j===0||j===i)?.022:.009;
      at.box(u-w,u+w,-.039,.016,.017,z,nickel);
      at.box(u-w,u-w+.005,-.041,-.039,.028,z,glint);
    }
  }
  // Recessed threshold and proximity sensor.
  at.box(-x,x,-.049,.125,.006,.013,nickel);
  for(const y of [-.041,.007,.033,.087])at.box(-x,x,y,y+.009,.013,.015,shade);
  at.box(-.174,.174,-.069,-.049,z+.015,z+.082,shade);
  at.box(-.144,.144,-.081,-.067,z+.022,z+.074,ink);
  at.box(-.123,.114,-.082,-.081,z+.033,z+.038,nickel);
}

export function libraryPorch(m){
  const g=objectFrame(m,door.sill,A.origin,A.angle);
  apron(g);
  jamb(g);
}
