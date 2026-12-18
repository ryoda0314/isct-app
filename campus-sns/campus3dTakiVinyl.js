// Wall vinyl at the kitchen. Draw outlines and filled shapes in the
// plane of the wall. Coordinates are in metres, positive Z upwards.
// IMG_1063 at 1.76, 3.43, 9.65 s. No photographic textures.
import { paint, ALLOY } from "./campus3dTakiSpace.js";
import { lettering } from "./campus3dTakiLetters.js";

const charcoal=paint(0x29272b),metal=paint(0x7b7b79,ALLOY);
const wall=paint(0xf4f2ec),title=paint(0x888984,ALLOY);
const tau=2*Math.PI,normal=[0,-1,0];
export function decal(g){
  const n=g.world(normal),point=([x,z],y)=>[x,y,z];
  const fill=(pts,col=charcoal,y=0)=>{
    for(let j=1;j<pts.length-1;j++)for(const p of [pts[0],pts[j],pts[j+1]])
      g.m.vert(...g.pt(point(p,y)),n,col);
  };
  const line=(pts,d=.0045,col=charcoal,y=0)=>{
    for(let i=1;i<pts.length;i++){
      const [x,z]=pts[i-1],[a,b]=pts[i];
      const dx=a-x,dz=b-z,k=d*.5/(Math.hypot(dx,dz)||1);
      const p=(x,z,s,t)=>[x+k*(dz*s+dx*t),y,z+k*(-dx*s+dz*t)];
      g.face(p(x,z,1,-.44),p(a,b,1,.44),p(a,b,-1,.44),p(x,z,-1,-.44),normal,col);
    }
  };
  const oval=(x,z,w,h,d=0,col=charcoal,y=0,s=15)=>{
    const curve=Array.from({length:s},(_,j)=>[x+Math.cos(j*tau/s)*w,z+Math.sin(j*tau/s)*h]);
    if(d>0)line([...curve,curve[0]],d,col,y);
    else fill(curve,col,y);
  };
  return {line,oval,fill};
}

export function kitchenName(g){
  lettering(g.at(.017,-.001,.175),"KITCHEN",.445,.079,title,.0056);
  const {oval,line,fill}=decal(g);
  // Frying pan, slotted spatula, fish and cup below the brushed letters.
  oval(-.232,.047,.042,.042,.012);
  oval(-.232,.047,.011,.011);
  line([[-.203,.076],[-.168,.112]],.016);
  oval(-.169,.111,.004,.004,0,wall,-.001);
  line([[-.077,.055],[-.035,.119]],.006);
  line([[-.053,.091],[-.036,.12]],.016);
  fill([[-.122,.037],[-.094,.066],[-.067,.047],[-.084,.01]]);
  for(let j=0;j<3;j++)line([[-.111+.01*j,.035-.007*j],[-.095+.01*j,.056-.007*j]],.004,wall,-.001);
  fill([[.036,.071],[.058,.085],[.087,.092],[.116,.089],[.138,.076],[.121,.063],[.093,.055],[.064,.059]]);
  fill([[.048,.071],[.018,.095],[.027,.071],[.018,.048]]);
  oval(.105,.075,.009,.009,0,wall,-.001);
  fill([[.17,.086],[.254,.086],[.233,.036],[.194,.036]]);
  oval(.248,.061,.021,.013,.0043);
  line([[.166,.016],[.261,.016]],.006);
  oval(.208,.124,.011,.012);
  line([[.206,.121],[.219,.098]],.0031);
}

function butterfly(g,s,green=0){
  const {line,fill}=decal(g);
  const wing=green?paint(0x44958b):charcoal;
  const p=(x,z)=>[s*x,s*z];
  fill([p(.12,.06),p(-.26,.45),p(-.34,.85),p(.02,.62),p(.14,.24)],wing);
  fill([p(.12,.06),p(.38,.78),p(.52,.65),p(.46,.28)],wing);
  fill([p(.12,.06),p(-.12,.19),p(-.25,-.18),p(.08,-.16)],wing);
  line([p(.28,-.13),p(-.03,.33)],.005,metal,-.001);
  if(!green)line([p(-.33,-.09),p(-.64,-.18),p(-.89,-.17),p(-1.29,.064)],.004);
}

function pendant(g,broad){
  const {line,fill,oval}=decal(g);
  const w=broad?.121:.061;
  line([[0,.195],[0,.588]],.0062);
  line([[0,.2],[0,.254]],.022);
  if(broad){
    fill([[-.022,.194],[.022,.194],[.029,.106],[-.029,.106]]);
    fill([[-.107,.012],[-.094,.072],[-.024,.111],[.024,.111],[.093,.072],[.108,.012]]);
  }else fill([[-w,0],[-.056,.098],[-.035,.155],[0,.167],[.035,.155],[.056,.098],[w,0]]);
  oval(0,0,w,.028,0,wall,-.0015);
  oval(0,0,w,.029,.006,charcoal,-.002);
  line([[-.026,.019],[-.023,-.005],[-.011,-.023],[0,-.026],[.016,-.016],[.024,.017]],.004,charcoal,-.0025);
}
function shelf(g){
  const {line,oval,fill}=decal(g);
  line([[0,0],[0,.031],[.813,.031],[.813,0],[0,0],[.597,.019],[.098,.031]]);
  line([[.066,-.077],[.764,-.077]]);
  for(const x of [.022,.753])line([[x,0],[x,-.11],[x+.029,-.11],[x+.04,-.08],[x+.04,0]]);
  for(let k=0;k<3;k++){
    const x=.17+.207*k;
    const p=(u,v)=>[x+.813*u+.58*v,-.119-.58*u+.813*v];
    line([p(-.045,.064),p(.046,.064),p(.048,-.048),p(.03,-.061),p(-.031,-.061),p(-.045,-.046),p(-.045,.064)],.006);
    oval(x+.053,-.053,.022,.025,.0045);
    if(k===1)for(const [a,b] of [[-.027,-.016],[.023,.022],[.023,-.045]]){
      const [u,v]=p(a,b);oval(u,v,.012,.015);
    }
    else for(let j=0;j<=2;j++)line([p(-.039,.051-.031*j),p(.041,.021-.031*j)],.011);
  }
  // Two plates ornamented with a ring and twelve dots, a potted sprig,
  // the cup and the curved outline of the teapot.
  for(const [x,z,r] of [[.695,.179,.151],[.382,.139,.106]]){
    oval(x,z,r*.78,r,.008);
    oval(x,z,r*.752,r*.95,.003);
    oval(x,z,r*.515,r*.648,.0047);
    if(x>.5)for(let i=0;i<12;i++){
      const a=i*tau/12;
      oval(x+r*.638*Math.cos(a),z+r*.81*Math.sin(a),.006,.0069,0,charcoal,0,7);
    }
  }
  line([[.49,.094],[.555,.094],[.547,.077],[.537,.031],[.506,.031],[.493,.094]]);
  line([[.523,.093],[.523,.177],[.51,.202]],.005);
  for(const [x,z,s] of [[.512,.129,-1],[.529,.148,1],[.512,.166,-1],[.525,.192,1]])
    fill([[x,z],[x+s*.019,z+.016],[x+s*.023,z+.003],[x+.003*s,z-.005]]);
  const cup=[[.285,.145],[.402,.143],[.387,.075],[.365,.036],[.32,.036],[.301,.075],[.285,.145]];
  fill(cup,wall,-.002);line(cup,.005,charcoal,-.003);oval(.343,.147,.057,.012,.004,charcoal,-.003);
  oval(.407,.111,.019,.033,.004);oval(.324,.089,.006,.017,0,charcoal,-.004);
  oval(.079,.142,.039,.066,.005);
  line([[.121,.074],[.106,.112],[.107,.165],[.125,.2],[.224,.2],[.24,.153],[.274,.207],[.29,.203],[.252,.116],
    [.232,.096],[.213,.055],[.192,.04],[.146,.038],[.121,.074]],.006);
  oval(.175,.246,.012,.016,.004);
  line([[.128,.21],[.14,.228],[.175,.235],[.209,.228],[.223,.21],[.128,.21]]);
  line([[.169,.05],[.165,.112],[.14,.157]],.004);
  oval(.15,.114,.009,.016);oval(.182,.084,.014,.008);oval(.175,.126,.008,.015);
}

export function pantryVinyl(g){
  pendant(g.at(.092,0,1.966),true);pendant(g.at(1.149,0,1.992),false);
  shelf(g.at(.274,0,1.614));
  for(const [x,z,s] of [[.28,2.158,.085],[.088,1.745,.103],[1.164,1.763,.081]])
    butterfly(g.at(x,0,z),s);
  for(const [x,z,s] of [[-1.012,1.873,.068],[-.755,1.626,.081],[-.549,1.694,.056],[-.367,1.773,.053]])
    butterfly(g.at(x,0,z),s,1);
}
