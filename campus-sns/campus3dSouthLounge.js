// S7's soft stools are individual curved sectors with a timber plinth.
// The arc is on the inside of each group, toward the small central gap.
import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle } from "./campus3dSouthStorePlan.js";
import { tiled,gun,steel,nickel,enamel,snow,alloy } from "./campus3dSouthPorch.js";
import { padSide } from "./campus3dSouthLoungePlan.js";

const pi=Math.PI,teal=enamel(0x14646a),deep=enamel(0x123f44),caster=alloy(0x363536);
const rim=enamel(0xb29973),timber=enamel(0xc6ad89);
function ottoman(m,F,lime){
  const a=padSide*.5,r=.49,k=.046;
  const pale=lime?enamel(0xbaca79):enamel(0xf6b367);
  const cloth=lime?enamel(0xa0bc5e):enamel(0xe88d41);
  const welt=lime?enamel(0x8f9e54):enamel(0xc8773b);
  const path=[];
  for(const [x,y,R,b,n] of [[a-k,k-a,k,-pi/2,3],[a-r,a-r,r,0,9],[k-a,a-k,k,pi/2,3],[k-a,k-a,k,pi,3]]){
    for(let j=0;j<=n;j++){
      const q=b+pi*.5*j/n;
      path.push([x,y,R,Math.cos(q),Math.sin(q)]);
    }
  }
  // Round upper and lower seams. Moving along the contour normal
  // retains the tangent between the cushion's flat and curved panels.
  let previous;
  for(const [z,d,col] of [[.016,.038,null],[.062,.038,rim],[.067,.021,timber],[.084,.005,welt],
    [.109,.0,cloth],[.361,.001,cloth],[.39,.006,cloth],[.405,.018,pale],[.412,.041,pale]]){
    const row=path.map(([x,y,R,u,v])=>[x+(R-d)*u,y+(R-d)*v,z]);
    if(previous)for(let i=0;i<row.length;i++){
      const j=(i+1)%row.length,[x,y]=row[i],[u,v]=row[j];
      const w=Math.hypot(u-x,v-y),h=z-previous[i][2],moved=previous[i][0]-x,delta=previous[i][1]-y;
      const nz=((v-y)*moved-(u-x)*delta)/w;
      const l=Math.hypot(h,nz);
      F.face(previous[i],previous[j],row[j],row[i],[(v-y)*h/(l*w),(x-u)*h/(l*w),nz/l],col);
    }
    previous=row;
  }
  for(let i=1;i<previous.length-1;i++)for(const j of [0,i,i+1])m.vert(...F.pt(previous[j]),[0,0,1],pale);
}
function chair(F){
  for(const x of [-.216,.216])for(const y of [-.208,.208]){
    F.tube([x,y,.048],[x*.893,y*.887,.418],.012,steel,null,6);
    F.tube([x-.02,y,.035],[x+.021,y,.035],.033,caster,caster,7);
  }
  F.box(-.221,.221,-.212,.228,.372,.397,deep);
  F.box(-.209,.209,-.215,.212,.395,.446,teal);
  F.tube([-.211,.212,.419],[.211,.212,.419],.027,teal,teal,8);
  for(const x of [-.174,.174])F.tube([x,-.172,.379],[x,-.238,.671],.014,nickel,null,6);
  F.box(-.196,.196,-.244,-.199,.528,.749,teal);
  F.tube([-.194,-.222,.749],[.194,-.222,.749],.023,teal,teal,8);
  for(const x of [-.196,.196])F.tube([x,-.222,.538],[x,-.222,.749],.023,teal,teal,7);
}
function pedestal(F){
  F.tube([0,0,.031],[0,0,.677],.036,snow,null,10);
  for(let i=0;i<4;i++){
    const G=F.at(0,0,0,i*pi*.5+.34);
    G.box(-.023,.024,.016,.43,.028,.063,snow);
    G.box(-.017,.018,.386,.429,.009,.028,gun);
  }
  F.turn(0,0,[[.643,.113,null],[.671,.153,nickel],[.676,.473,timber],
    [.681,.488,rim],[.695,.488,timber],[.703,.479,enamel(0xddcda7)]],24,enamel(0xe6d5b0));
}
export function southLounge(m,it,z){
  const [x,y,angle]=it.loungePose;
  const F=objectFrame(m,z,[0,0],storeAngle).at(x,y,0,angle);
  if(it.southLobby==="caster")return chair(F);
  if(it.southLobby==="pedestal")return pedestal(F);
  return ottoman(m,F,it.southLobby==="lime");
}
export function liftWall(F){
  // The monitor hangs on the front of the existing lift core. Its black
  // screen is blank in the reference. Keep the full corridor clear.
  const P=F.at(-1.55,-155.593,.06);
  P.box(-.005,3.105,-.027,.033,.006,2.975,tiled(0xb9a88e));
  P.box(.982,2.314,-.122,-.028,1.642,2.534,gun);
  P.plane(1.015,2.277,-.127,1.68,2.503,enamel(0x151823));
  P.box(1.499,1.777,-.134,-.123,1.534,1.751,snow);
  P.box(.441,.768,-.059,-.019,1.614,1.867,alloy(0x99845c));
  P.box(2.589,3.041,-.059,-.017,.321,1.957,enamel(0xe4decd));
  P.box(2.601,2.647,-.085,-.047,.924,1.026,zincColor);
  const J=F.at(-5.29,-162.57,.06,pi/2);
  J.box(.062,2.533,-.079,.009,1.037,2.164,nickel);
  J.plane(.118,2.475,-.084,1.09,2.118,enamel(0x36483b));
  for(const x of [.139,.487,.973,1.418])
    J.plane(x,x+.313,-.089,1.287,1.932,snow);
  J.box(-.037,2.56,-.106,.009,.854,.898,nickel);
}
const zincColor=alloy(0x85847e);
