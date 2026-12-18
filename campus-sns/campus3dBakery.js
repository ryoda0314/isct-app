// North arcade display as seen from the station. S__47104006–07 and
// IMG_0719 (10–19 s). Beyond the glazing the fixtures are an estimate.
import { wallFrame, tintBy } from "./campus3dEnvelope.js";

const rgb=(r,g,b)=>[r/255,g/255,b/255,.5];
const warm=rgb(255,239,194),milk=rgb(235,228,204),amber=rgb(202,145,80);
const oak=rgb(133,78,48),cherry=rgb(86,48,32),edge=rgb(65,55,46);
const alu=rgb(163,158,143),seal=rgb(52,54,54),steel=rgb(116,113,104);

// Low polygon rolls, laid out in changing groups on the sloping trays.
// Each roll has a darker crust on its underside and a light scored top.
function bun(m,w,x,d,z,num) {
  const shades=[[216,137,54],[243,180,88],[188,109,44],[235,153,65],[173,82,34]];
  const bread=rgb(...shades[num%5]);
  const h=.058+.008*(num%4),r=.058+.011*(num%3);
  const a=.17*num;
  const center=w.pt(x,d,z+h);
  const point=i=>{
    const t=a+i*Math.PI/3;
    return w.pt(x+Math.cos(t)*r,d+Math.sin(t)*.082,z+.011);
  };
  for(let i=0;i<6;i++) {
    const n=[w.n[0]*.63,w.n[1]*.63,.776];
    const k=.59+.273*Math.cos(a+i*Math.PI/3);
    for(const [p,t] of [point(i),point(i+1)])m.vert(p,t,n,tintBy(bread,k));
    m.vert(center[0],center[1],n,tintBy(bread,1.13));
  }
}

function casework(m,w,x,len,d,n,low=.53) {
  const {band,face}=w;
  band(x,x+len,.017,low,d-.388,d+.014,cherry);
  face(x+.02,x+len-.02,.082,low-.055,d+.019,oak,amber);
  const bays=Math.max(1,Math.round(len/.83));
  for(let j=0;j<=bays;j++){
    const a=x+(.024+(len-.048)*j/bays);
    band(a-.022,a+.022,.023,low+n*.312,d-.397,d-.332,oak);
    face(a-.017,a+.018,.05,low-.027,d+.024,oak);
  }
  for(let j=0;j<n;j++) {
    const z=low+j*.312;
    const top=d+.058-.057*j;
    band(x-.025,x+len+.024,z-.038,z+.027,top-.486,top,amber);
    face(x-.019,x+len+.017,z-.017,z+.033,top+.005,oak);
    face(x+.032,x+len-.032,z+.026,z+.04,top-.008,warm);
    for(let k=0;k<bays;k++) {
      const a=x+k*len/bays,dx=len/bays/4;
      for(let r=0;r<4;r++) {
        const u=a+dx*(r+.5);
        bun(m,w,u,top-.106,z+.034,r+2*k+7*j);
        if((r+3*k+j)%3)bun(m,w,u,top-.268,z+.032,8+r+j);
      }
      face(a+.057,a+.173,z-.022,z+.049,top+.014,milk);
    }
  }
}

export function bakeryFront(m,plan,z,notice,cut) {
  const front=wallFrame(m,plan(0,10.645),plan(1,10.645),1,z);
  const side=wallFrame(m,plan(3.394,0),plan(3.394,1),-1,z);
  const {band,face}=front;
  // A warm back wall behind the two-sided vitrine.
  band(3.371,6.061,-.067,.011,-5.32,.026,oak);
  for(let i=0;i<22;i++) {
    const x=3.397+i*.12;
    band(x,x+.115,.011,.019,-5.298,-.016,tintBy(amber,.709+.066*(i%5)),false);
  }
  side.face(10.657,15.933,.009,2.961,-2.64,cherry,milk);
  face(3.397,6.037,.009,2.961,-5.206,cherry,amber);
  for(let i=0;i<8;i++) {
    const x=10.75+i*.651;
    side.face(x,x+.629,1.775,2.35,-2.612,i%3?amber:oak);
    side.face(x+.025,x+.601,1.824,2.29,-2.582,i%3?milk:warm);
  }
  casework(m,front,3.591,1.786,-.54,3);
  casework(m,side,11.742,2.122,-2.099,4,.437);
  casework(m,side,14.472,1.144,-.486,3,.426);
  // Hairline steel around the frameless corner and the second set of leaves.
  for(const [w,lo,hi,breaks] of [[front,3.359,6.02,[3.394,4.747,5.99]],
    [side,10.598,15.926,[10.652,11.75,12.916,13.97,14.874,15.888]]]) {
    w.band(lo,hi,.008,.162,.079,.127,steel);
    w.band(lo,hi,2.308,2.437,.053,.137,alu);
    w.band(lo,hi,2.442,2.546,.057,.159,edge);
    w.face(lo,hi,2.359,2.394,.141,milk);
    for(let j of breaks) {
      w.band(j-.025,j+.024,.166,2.352,.006,.103,seal);
      w.face(j-.021,j+.017,.185,2.326,.111,alu);
      w.face(j-.016,j-.009,.21,2.336,.121,milk);
    }
  }
  for(const s of [13.862,14.063]) {
    side.band(s-.018,s+.018,.828,1.435,.138,.169,steel);
    for(const h of [.872,1.386])side.band(s-.019,s+.019,h,h+.034,.025,.145,steel);
  }
  // Shop poster, community notice and the little umbrella stand on the
  // corner, out of the tactile route to the ticket machines.
  side.face(10.791,11.475,.942,1.924,.074,rgb(223,167,47),rgb(243,213,112));
  side.face(10.886,11.335,1.437,1.799,.091,oak,amber);
  for(let i=0;i<5;i++)side.face(10.836,11.323-(i%2)*.065,1.084+.041*i,1.093+.041*i,.087,cherry);
  band(5.713,6.453,.036,2.932,-.087,.172,milk);
  band(5.726,6.443,.004,.151,.174,.198,steel);
  notice(front,5.828,1.37,.501,.839,.186,2);
  band(5.763,6.388,.123,.841,.182,.501,alu);
  front.lip(5.752,6.396,.837,1.14,.526,.192,steel);
  for(let j=0;j<4;j++)front.lip(5.774+j*.144,5.906+j*.144,.873,1.114,.505,.253,j===2?amber:milk);
  const aqua=rgb(16,111,131);
  band(3.154,3.671,.021,.881,.125,.497,milk);
  face(3.186,3.644,.057,.739,.504,aqua);
  face(3.248,3.58,.611,.644,.511,milk);
  band(3.183,3.642,.873,.915,.147,.444,edge);
  for(let i=0;i<7;i++) {
    const x=3.216+.059*i;
    band(x,x+.018,.906,1.039+.034*(i%3),.301,.326,steel);
    band(x,x+.044,1.026+.034*(i%3),1.051+.034*(i%3),.299,.326,seal);
  }
  if(cut)return;
  band(3.351,6.087,2.94,3.016,-5.362,.028,rgb(167,130,90));
  for(let i=0;i<4;i++){
    const y=-.611-i*1.326;
    band(3.635,5.97,2.887,2.932,y-.082,y+.092,warm);
    band(3.658,5.951,2.86,2.913,y-.048,y+.051,rgb(255,250,228));
  }
}
