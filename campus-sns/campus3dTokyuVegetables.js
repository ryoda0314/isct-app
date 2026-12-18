// Individual pieces are reused across the tomato, salad and allium tables.
// Dimensions below are normalized per pack. Only the front facing layer gets
// the seams of the bag, the tie, the small sticker and the mesh sleeve.
import { orchard } from "./campus3dTokyuGreens.js";
const green="#47763e", chalk="#fff7e6", light="#dded91", dark="#38523b";
const {PI,cos,sin}=Math;
function sleeve(m,tall=false) {
  if(!m.detail)return;
  const sections=tall?
    [[.018,.367,.253],[.529,.459,.321],[.925,.487,.431],[.993,.493,.415]]:
    [[.014,.389,.412],[.328,.485,.479],[.629,.434,.405],[.792,.132,.102],[.991,.341,.301]];
  const edges=sections.map(([z,w,d],j)=>m.ring(0,0,z,w,d,9)
    .map(([x,y,h],k)=>[x+.019*sin(3*k+j),y+.026*cos(k+6*j),h+.021*sin(j*k*4.7)]));
  // Folded, partly open mouth. No opaque proxy for the wrapping.
  for(let j=1;j<edges.length;j++)for(let i=0;i<9;i++){
    const n=(i+1)%9;
    m.face([edges[j-1][i],edges[j-1][n],edges[j][n],edges[j][i]],"clear");
  }
  if(!tall)m.turned(0,0,[[.778,.132],[.812,.148]],"#ceb358",7);
  m.box(.086,tall?-.321:-.459,.284,.294,.023,.181,chalk);
  m.box(.096,tall?-.34:-.478,.393,.252,.016,.055,tall?green:"#ad6547");
  for(let j=0;j<5;j++)m.box(.041+j*.03,tall?-.341:-.478,.292,.013,.015,.068,dark);
}
function paprika(m) {
  const n=m.detail?16:8;
  m.loft([[.012,.216],[.143,.407],[.649,.446],[.819,.422],[.898,.218],[.813,.09]].map(
    ([z,r])=>m.ring(0,0,z,r,r,n).map(([x,y,h],i)=>{
      const t=1+.094*cos(8*PI*i/n);
      return [x*t+.083*(h-.514),y*t,h+.052*(t-1)];
    })),[2,1,1,2,1]);
  if(!m.detail)return;
  m.tube([[.02,0,.799],[.064,-.01,.935],[.166,.058,.988]],[.104,.073,.045],green,6);
  for(let i=0;i<4;i++){
    const a=i*PI*.5;
    m.tube([[.073,0,.868],[.212*cos(a),.204*sin(a),.917]],[.063,.011],green,4);
  }
}
function pear(m,net=false) {
  const profile=[[.021,.168],[.104,.361],[.318,.456],[.482,.431],[.788,.288],[.949,.183],[.979,.063]];
  m.turned(0,0,profile,[1,1,2,1,2,1],m.detail?11:7);
  if(m.detail) {
    m.oval(0,0,.975,.07,.072,.026,"#825d32",6,3);
    m.oval(.021,-.43,.469,.139,.046,.101,"#e1b7d7",7,3);
    m.box(.044,-.474,.438,.102,.009,.06,"#4e5539");
  }
  if(!net)return;
  m.turned(0,0,[[.019,.282],[.174,.446],[.421,.471],[.701,.403]],"#e4eb85",m.detail?13:8);
  if(m.detail)for(let i=0;i<12;i++)for (const s of [-1,1]) {
    const a=i*PI/6;
    const loop=[[.204,.454],[.438,.481],[.693,.417]].map(([z,r],j)=>[
      r*cos(a+s*.334*j),r*sin(a+s*.334*j),z]);
    m.tube(loop,.021,"#f8f8b3",4);
  }
}
function broccoli(m){
  m.tube([[-.013,-.319,.194],[.008,-.127,.344],[0,.066,.49]],
    [.086,.128,.166],["#d4e0aa","#719d57"],7);
  m.oval(0,.119,.541,.446,.389,.411,1,m.detail?10:6,5);
  if(!m.detail)return;
  for(let i=0;i<16;i++){
    const a=i*2.4,h=(i+.5)/16,r=.341*Math.sqrt(1-h*h);
    const x=cos(a)*r,y=.096+sin(a)*r;
    m.oval(x,y,.483+h*.36,.151,.14,.146,i%3?2:1,6,4);
    if(i%2===0){
      const b=[0,-.178,.166],p=[cos(a)*.469,sin(a)*.413,.372];
      m.face([b,[p[0]-.15,p[1]+.084,.245],p,[p[0]+.181,p[1]-.091,.354]],i%4?green:dark,[0,0,1]);
    }
  }
}
function celery(m,upright) {
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.202,v=i%2;
    const pts=[[x*.71,-.479,.214],[x*.786,-.149,.276],[x*.913,.178,.391],[x,.391,.629]];
    const f=([u,y,z])=>upright?[u,(z-.38)*.723,y+.531]:[u,y,z];
    m.tube(pts.map(f),[.143,.111,.076,.053],[chalk,light,2],m.detail?7:4);
    if(m.detail) {
      const p=f(pts[3]),lift=upright?.067:.157;
      m.oval(...p,.144,upright?.21:.091,lift,v?1:2,7,3);
    }
  }
  if(upright)sleeve(m,true);
  else if(m.detail){
    m.loft([m.rect(0,-.018,.082,.749,.873),m.rect(0,-.023,.28,.952,.951),
      m.rect(0,.063,.727,.886,.819)],"clear");
    m.box(0,-.386,.285,.764,.134,.124,"#f5f5ea");
    m.box(.064,-.387,.409,.251,.088,.011,green);
  }
}
function aubergines(m) {
  for(let i=-1;i<=1;i++){
    const x=i*.291,y=i===0?.109:-.14;
    m.tube([[x,y-.274,.123],[x+.018,y-.176,.194],[x,y+.041,.379],[x-.038,y+.225,.626]],
      [.059,.153,.149,.084],[2,1,2],m.detail?8:5);
    m.tube([[x-.037,y+.197,.587],[x-.01,y+.259,.67],[x-.055,y+.31,.729]],
      [.092,.052,.021],dark,5);
  }
  sleeve(m);
}
function cucumber(m) {
  m.tube([[.016,-.47,.173],[.046,-.346,.242],[.053,-.053,.44],[-.01,.31,.766],[-.082,.486,.822]],
    [.236,.338,.362,.327,.168],[2,1,1,2],m.detail?9:5);
  if (m.detail) for(let i=0;i<7;i++) {
    const h=i*.117;
    m.oval(i%2?.229:-.155,-.387+h,.346+h*.813,.026,.013,.013,"#a4c575",4,2);
  }
}
function trussTomato(m) {
  orchard(m,0,0,.012,.486,.477,.946,false);
  if(!m.detail)return;
  for(let i=0;i<5;i++){
    const a=i*1.257,x=cos(a),y=sin(a);
    m.face([[-.074*y,.074*x,.943],[.297*x,.297*y,.86],[.075*y,-.075*x,.946]],green,[0,0,1]);
  }
}
const individual=draw=>({size:[1,1,1],draw});
export const produceCrateModels={
  avocado:individual(m=>pear(m)), protectedFruit:individual(m=>pear(m,true)),
  bellPepper:individual(paprika), broccoli:individual(broccoli),
  celery:individual(m=>celery(m,false)),scallions:individual(m=>celery(m,true)),
  eggplants:individual(aubergines),cucumber:individual(cucumber),looseTomato:individual(trussTomato)
};
