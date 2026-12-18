// South Lab 4 is visible along the pilotis axis, especially at IMG_0728
// 66.90–68.40. The opening and wall stay with their editable building.
// Preserve its collision volume. The roll shutter is shown closed, as in
// south_lab-bldg4-0.jpg. The dark band in the film is not a public door.
import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle,storeXY } from "./campus3dSouthStorePlan.js";
import { courtDisc } from "./campus3dSouthWestPlan.js";
import { storeColor,SHOP_LINTEL } from "./campus3dSouthStoreMaterials.js";

const finish=n=>storeColor(n,SHOP_LINTEL);
const tin=finish(0x959daa),white=finish(0xdddedd),slot=finish(0x252633);
const lead=finish(0x666872),post=finish(0x494447);

export function courtWall(){
  return finish(0xe5e4df);
}

// Concrete return on the north of South 3. Its blank bays flank the
// projecting core. Use the original outline if the entrance survey
// has been superseded by edits to the building.
export function courtReturn(m,g0,refit=false){
  const G=objectFrame(m,g0,storeXY(0,0),storeAngle);
  const panel=finish(0xbdbab1),stone=finish(0xcfcbbf),base=finish(0x96938c);
  const ends=refit?-152.574:-152.1,core=refit?-150.187:-149.8;
  for(const [l,r,y,count] of [[refit?53.515:53.1,58.987,ends,4],[58.99,65.267,core,4],[65.27,refit?72.612:72.91,ends,5]]){
    G.box(l,r,y-.016,y+.015,.013,33.84,base);
    const width=(r-l)/count;
    for(let j=0;j<count;j++){
      const x=l+j*width;
      G.box(x+.006,x+width-.006,y+.014,y+.032,.395,33.821,j%2?panel:stone);
    }
    G.box(l,r,y+.033,y+.048,.326,.396,base);
  }
  for(const [x,u] of [[58.966,58.989],[65.27,65.293]]){
    G.box(x,u,ends+.011,core+.012,.112,33.796,stone);
    const s=(x+u)*.5+(x>61?.104:-.104);
    G.tube([s,core-.269,.324],[s,core-.269,32.983],.069,tin,lead,9);
    for(let i=0;i<10;i++){
      const z=.578+i*3.364;
      G.box(s-.075,s+.075,core-.351,core-.186,z,z+.043,lead);
    }
  }
}

export function courtShutter(m,g0){
  const A=objectFrame(m,g0,storeXY(44.7,-151.597),storeAngle+Math.PI/2);
  // Separate rails, sill, ribbed curtain and the hood in its recess.
  A.box(0,4,.237,.289,.165,3.171,slot);
  for(const x of [0,3.887]){
    A.box(x,x+.109,.154,.239,.171,3.166,lead);
    A.box(x+.021,x+.09,.148,.159,.178,3.148,tin);
  }
  A.box(.105,3.893,.177,.237,.169,3.075,tin);
  for(let i=0;i<42;i++){
    const h=.175+.0685*i;
    A.face([.113,.158,h],[3.885,.158,h],[3.885,.178,h+.051],[.113,.178,h+.051],[0,-.931,.365],tin);
    A.face([.113,.176,h-.017],[3.885,.176,h-.017],[3.885,.158,h],[.113,.158,h],[0,-.683,-.731],lead);
  }
  A.box(.107,3.893,.076,.174,.834,1.131,post);
  A.box(.107,3.893,.072,.153,2.216,2.537,slot);
  A.box(.106,3.894,.041,.238,3.035,3.17,lead);
  A.box(-.01,4.012,-.294,.244,.084,.177,lead);
  // Conduit serving the shutter motor and grey weatherproof boxes.
  for(const x of [-2.204,7.028]){
    A.box(x-.147,x+.147,-.201,-.007,4.006,4.334,lead);
    A.box(x-.129,x+.129,-.217,-.199,4.029,4.316,tin);
  }
  for(const z of [4.152,4.234])A.tube([-2.197,-.096,z],[7.038,-.096,z],.027,lead,null,6);
  A.tube([7.07,-.069,.097],[7.07,-.069,4.149],.046,lead,null,8);
  A.tube([-.84,-.082,.69],[-.84,-.082,3.334],.041,white,null,7);
  A.box(-1.079,-.45,-.327,-.013,.747,1.976,white);
  A.box(-.981,-.561,-.34,-.313,1.059,1.823,lead);
  A.box(-.918,-.623,-.342,-.338,1.246,1.775,post);
}

// 09LD4666-lp.las. Twelve returns at 3.92–4.06 m on the head.
// The flared base follows the shaft in the view from the pilotis.
export function courtLamp(m,g0,west=false){
  const A=objectFrame(m,g0,west?storeXY(...courtDisc):storeXY(64.858,-149.16),
    storeAngle,west ? .9477 : 1);
  A.turn(0,0,[[-.105,.115],[.103,.118,post],[.168,.083,lead],
    [1.108,.079,post],[1.161,.058,lead],[3.711,.047,post]],12,post);
  A.turn(0,0,[[3.67,.049],[3.745,.117,post],[3.826,.307,[.998,.978,.854,.5]],
    [3.88,.42,[.998,.973,.886,.5]],[3.932,.424,lead],[4.04,.213,post],[4.054,.12,lead]],18,post);
  for(let i=0;i<4;i++){
    const G=A.at(0,0,0,Math.PI*i*.5);
    G.tube([.036,0,3.65],[.338,0,3.884],.011,post,null,5);
  }
}
