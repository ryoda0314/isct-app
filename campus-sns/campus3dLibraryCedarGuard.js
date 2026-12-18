// Three rails, low cones, ribbed sleeves and the small prohibition
// pictogram. Placed in metres in the same grid as the paving and bed.
import { tuft } from "./campus3dLibraryEastLane.js";
import { rubble } from "./campus3dLibraryShore.js";
import { paint,SATIN } from "./campus3dLibraryFinish.js";
import { markers,railStations } from "./campus3dLibraryEastPlan.js";

const graphite=paint(0x25282b,188),cobalt=paint(0x134489,188);
const dark=paint(0x153565,188),blue=paint(0x1658ac,188);
const steel=paint(0x85878a,SATIN),silver=paint(0xc3c7c4,SATIN);
const card=paint(0xe1d4ba,188),red=paint(0xb23732,188),stripe=paint(0xe8e8e1,188);

function pedestrian(g){
  // Front is the museum side. Short up-turned corner to the right.
  const p=(x,z)=>[x,.012-.106*z,z];
  g.tube([-.149,0,0],[.149,0,0],.017,card,null,7);
  g.face(p(-.148,.004),p(.149,.004),p(.148,-.159),p(-.148,-.16),[0,1,.107],card);
  g.face(p(-.148,-.16),p(.148,-.159),p(.094,-.231),p(-.141,-.213),[0,1,.109],card);
  for(let j=0;j<16;j++){
    const pt=k=>{
      const a=k*Math.PI/8;
      return [.067*Math.cos(a),.031-.007*Math.sin(a),-.102+.067*Math.sin(a)];
    };
    g.tube(pt(j),pt(j+1),.007,red,null,4);
  }
  const end=(x,y)=>[x,.031-.106*y,y-.102];
  const stroke=(a,b,c,d,h=.007)=>g.tube(end(a,b),end(c,d),h,graphite,null,4);
  stroke(-.012,.034,-.012,.04,.011);
  stroke(-.011,.022,.001,-.012,.011);
  stroke(-.006,.018,.027,.002);
  stroke(-.009,.016,-.033,-.003);
  stroke(0,-.012,-.021,-.047);
  stroke(0,-.012,.026,-.037);
  g.tube([-.048,.039,-.056],[.048,.051,-.148],.006,red,null,5);
  for(const x of [-.097,.097])
    g.tube([x,-.008,-.008],[x,.022,-.007],.017,stripe,null,6);
}
function barrier(g) {
  for(const [j,[x,y,z]] of markers.entries()){
    const b=g.at(x,y,z,-.458+j*.194);
    b.box(-.143,.143,-.143,.143,-.022,.021,dark);
    b.box(-.134,.134,-.133,.132,.02,.03,blue);
    b.turn(0,0,[[.023,.115],[.039,.114,cobalt],[.055,.106,blue],[.172,.083,cobalt],
      [.227,.069,stripe],[.32,.051,blue],[.388,.038,stripe],[.426,.032,cobalt],
      [.438,.029,blue]],12,dark);
    if(j!==2)b.turn(0,0,[[.302,.051],[.315,.079,dark],[.336,.076,cobalt],[.349,.053,dark]],10);
  }
  const [u,v,z]=markers[0],[x,y,h]=markers[1];
  const b=g.at(u,v,z+.324,Math.atan2(y-v,x-u));
  const len=Math.hypot(x-u,y-v);
  const at=d=>[len*d,0,(h-z)*d];
  for(let j=0;j<13;j++)b.tube(at(j/13),at((j+1)/13),.014,j%2?stripe:blue,null,7);
  pedestrian(b.at(...at(.44),Math.PI));
}


// Narrow strip of basalt at the feet of the posts. There is a band
// of small radial end stones between the loose stone and the fan.
function drain(g,rnd){
  const coal=paint(0x393737,188),mortar=paint(0x4f4943,188);
  for(let j=2;j<railStations.length;j++){
    const [x,y,z]=railStations[j-1],[u,v,h]=railStations[j];
    const len=Math.hypot(u-x,v-y),nx=(y-v)/len,ny=(u-x)/len;
    const at=(f,d,w)=>[x+(u-x)*f+nx*d,y+(v-y)*f+ny*d,z+(h-z)*f+w];
    const strip=(a,b,l,r,w,c)=>g.face(at(a,l,w),at(b,l,w),at(b,r,w),at(a,r,w),g.up,c);
    strip(-.007,1.007,-.386,.311,.038,coal);
    strip(-.007,1.007,.136,.482,.057,mortar);
    const count=Math.max(1,Math.round(len/.154));
    for(let i=0;i<count;i++){
      const a=i/count,b=(i+1)/count;
      strip(a+.006,b-.006,.142,.477,.061,paint(i%3?0x97938b:0x8c8984,188));
      for(let k=0;k<5;k++){
        const [t,q,w]=at(a+rnd()*(b-a),-.328+.097*k+.061*rnd(),.069+rnd()*.011);
        rubble(g,rnd,t,q,w);
      }
    }
    if([3,4,9,12].includes(j)){
      const [x,y,z]=at(.386,-.174,.038);
      tuft(g,rnd,x,y,z,j>8?.158:.221);
    }
  }
}

export function cedarGuard(g,rnd){
  drain(g,rnd);
  barrier(g);
  // The bent portion follows the edge stones at the lower end.
  for(let j=0;j<railStations.length;j++){
    const [x,y,z]=railStations[j];
    g.tube([x,y,z-.189],[x,y,z+1.036],.0161,steel,silver,8);
    g.tube([x,y,z-.052],[x,y,z+.048],.043,graphite,steel,8);
    if(!j)continue;
    const [u,v,h]=railStations[j-1];
    for(const d of [.314,.672,1.019]){
      const p=[u,v,h+d],q=[x,y,z+d];
      g.tube(p,q,d>1?.015:.013,d>1?silver:steel,null,8);
    }
  }
}
