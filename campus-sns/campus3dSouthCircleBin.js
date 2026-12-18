// Two collection cabinets. Reference photos c1-side and c1-back in
// the campus refuse guide. The lipped cover rolls back above the
// perforated face. Sign is massed in bands since the text is illegible.
import {objectFrame} from "./campus3dJoinery.js";
import {storeAngle} from "./campus3dSouthStorePlan.js";
import {storeColor} from "./campus3dSouthStoreMaterials.js";

const steel=v=>storeColor(v,125),coating=v=>storeColor(v,126);
const handle=steel(0xa3a09f),edge=steel(0x91877e),shadow=steel(0x4a4645);
const skin=steel(0xc9cacd),top=steel(0xe0e2e3),panel=storeColor(0xd6d7da,123);
const trim=steel(0xac9486),hinge=steel(0x93796b),feet=steel(0x6c645e);
const paper=coating(0xfbfbf7),ink=coating(0xaaa5a5),rule=coating(0xdebc57),tape=coating(0xc2af9a);

export function collectionBox(m,g,west){
  const [s,t,a,w,d,z]=west?[64.197,-122.441,Math.PI,1.712,.973,-.093]:
    [80.467,-132.151,-Math.PI/2,1.814,1.009,-.083];
  const G=objectFrame(m,g+z,[0,0],storeAngle).at(s,t,0,a);
  const mid=w*.5;
  G.box(.028,w-.028,.05,d-.01,.084,1.675,skin);
  G.box(.036,w-.036,.024,.051,.069,1.68,shadow);
  for(const x of [.018,w-.018]){
    for(const y of [.025,d-.041]){
      G.tube([x,y,-.066],[x,y,.098],.016,feet,edge,7);
      G.tube([x,y,.018],[x,y,-.012],.034,handle,feet,8);
    }
    G.box(x-.017,x+.017,.007,d,.035,1.648,trim);
    // Rolled brown edging around a recessed pair of light grey
    // side panels. Keep the panels proud of the folded backplate.
    for(const [l,h] of [[.071,.856],[.863,1.647]])
      G.box(x-.019,x+.019,.047,d-.044,l,h,skin);
    G.box(x-.017,x+.017,.002,.019,.031,1.638,edge);
    for(const h of [.091,.876,1.55])G.tube([x,.006,h],[x,-.007,h],.007,trim,feet,6);
  }
  // Rounded cap with two folded ends, a narrow slot below the lid.
  const roll=(l,r,c)=>{
    let y=.002,h=1.634;
    for(let i=1;i<=6;i++){
      const q=i*Math.PI/12,v=.151-.149*Math.cos(q),k=1.634+.149*Math.sin(q);
      G.face([l,y,h],[r,y,h],[r,v,k],[l,v,k],[0,-Math.cos(q-.131),Math.sin(q-.131)],c);
      for(const x of [l,r])G.face([x,y,h],[x,v,k],[x,v,1.631],[x,y,1.631],
        [x===l?-1:1,0,0],x===0||x===w?trim:skin);
      y=v;h=k;
    }
  };
  roll(0,.03,trim);roll(.03,w-.03,top);roll(w-.03,w,trim);
  G.box(0,w,.151,d,1.621,1.783,skin);
  G.box(.031,w-.031,.003,.024,1.601,1.633,handle);
  for(const [l,r,c] of [[.066,.487,skin],[.494,.904,panel],[.921,1.593,panel]])
    G.box(.037,w-.037,.008,.044,l,r,c);
  G.box(.043,w-.043,.002,.008,.119,.132,handle);
  for(const x of [.038,w-.109]){
    G.box(x,x+.07,-.006,.023,.899,.937,hinge);
    G.box(x,x+.07,-.004,.012,.085,.122,edge);
  }
  for(const x of [mid-.239,mid+.239])
    G.box(x-.014,x+.014,-.064,.027,.929,.949,handle);
  G.tube([mid-.253,-.063,.936],[mid+.253,-.063,.936],.014,handle,shadow,9);
  G.box(mid-.159,mid+.161,-.011,.023,1.057,1.295,tape);
  G.plane(mid-.14,mid+.137,-.014,1.079,1.268,paper);
  G.plane(mid-.137,mid+.133,-.016,1.222,1.259,rule);
  for(const x of [mid-.114,mid+.013])
    for(let i=0;i<3;i++)G.plane(x,x+.106,-.017,1.122+i*.033,1.135+i*.033,ink);
  G.plane(w-.217,w-.071,-.002,1.529,1.554,handle);
}
