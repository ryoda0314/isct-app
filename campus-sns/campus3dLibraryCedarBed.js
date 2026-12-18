// The cedar is on a raised oval of reddish ground sloping toward
// the stone apron. Keep a sparse patch under the trunk. From the
// museum the two banks only cover the lower part of the cones.
import { paint,LINO } from "./campus3dLibraryFinish.js";
import { crown,foliage } from "./campus3dLibraryBrush.js";
import { tuft } from "./campus3dLibraryEastLane.js";
import { stacks as H } from "./campus3dLibraryGrid.js";

const mulched=paint(0x614275,LINO),bark=paint(0x4a3830,188);
const tau=Math.PI*2;
const blend=(a,b,u)=>a.map((v,i)=>v+u*(b[i]-v));
const at=[35.063,38.484];
const zbank=(ground,x,y)=>{
  const d=Math.hypot((x-at[0])/3.968,(y-at[1])/2.988);
  return ground(x,y)+.039+.124*Math.max(0,1-d*d)+.009*Math.cos(x*5+y*4);
};
function patch(g,ground,points) {
  // Sample across the curved transition as well as along it. Use
  // the same datum to anchor the individual plants and dark ground.
  const pt=(p,u)=>{
    const [x,y]=blend(at,p,u);
    const h=zbank(ground,x,y);
    return [x,y,h];
  };
  const ring=[];
  for(const [i,p] of points.entries()) {
    const q=points[(i+1)%points.length];
    const n=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])/.37);
    for(let j=0;j<n;j++){
      const t=blend(p,q,j/n);
      // The wider end laps over the old dirt verge. Keep the
      // fan-shaped joints and east path clear.
      const width=t[0]>39?1.231:t[1]<37?1.16:1.101;
      ring.push(Array.from({length:13},(_,k)=>pt(t,k*width/12)));
    }
  }
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length];
    for(let j=1;j<a.length;j++)
      g.face(a[j-1],b[j-1],b[j],a[j],g.up,mulched);
  }
}

function grass(g,rnd,x,y,z,s) {
  const phi=rnd()*tau;
  for(let j=0;j<10;j++){
    const a=phi+2.39*j,u=Math.cos(a),v=Math.sin(a);
    const w=.0036+.007*rnd(),l=s*(.314+.694*rnd());
    const h=s*(1.19-l/s*.431);
    const at=(k,m,d)=>[x+l*u*k-v*d*w,y+l*v*k+u*d*w,z+h*m];
    const col=foliage((j%2)+4,.761+.474*rnd());
    g.face(at(0,-.409,-.65),at(.462,.886,-1),at(.462,.886,1),at(0,-.409,.65),[-u*.72,-v*.72,.69],col);
    const end=at(1,.292+.594*rnd(),0);
    g.face(at(.462,.886,-1),end,end,at(.462,.886,1),[u*.4,v*.4,.91],col);
  }
}

function broadleaf(g,rnd,x,y,h,s) {
  for(let j=0;j<17;j++){
    const a=tau*rnd(),p=[x,y,h-.054];
    const u=s*(.218+.342*rnd())*Math.cos(a),v=s*(.193+.368*rnd())*Math.sin(a);
    const q=[x+u,y+v,h+s*(.651+.371*rnd())];
    g.tube(p,q,.007,bark,null,3);
    for(let k=0;k<6;k++) {
      const yaw=a+1.979*k;
      const root=blend(p,q,.294+.751*rnd());
      const point=[root[0]+.098*Math.cos(yaw),root[1]+.098*Math.sin(yaw),root[2]-.017];
      const b=g.at(...point,yaw);
      const l=s*(.174+.153*rnd());
      g.tube(root,point,.0031,bark,null,3);
      const rib=[.489*l,0,-.169*l],tip=[.678*l,0,-.896*l];
      const col=foliage(k%2?4:1,.789+.498*rnd());
      for(const d of [-1,1]){
        const a=[.112*l,d*.412*l,-.037*l],u=[.453*l,d*.398*l,-.395*l];
        const n=[.501,d*.342,.785];
        b.face([0,0,0],a,u,rib,n,col);
        b.face(rib,u,tip,tip,[.856,d*.317,.407],col);
      }
    }
  }
}

// A low tongue of soil reaches the broad-leaved shrub on the otherwise
// hard apron. The outer rim dies into the stone instead of a vertical
// edge. Use the same centre as the small contact shadow.
function lowBed(g,rnd){
  const pt=(i,d,h)=>{
    const a=i*tau/17;
    const u=Math.cos(a),v=Math.sin(a);
    const noise=1+.086*Math.sin(a*11)+.057*Math.cos(a*8);
    return [37.819+u*d*.923*noise,35.711+v*d*.792*noise,
      .023-.026*u*d+.033*v*d+h];
  };
  for(let j=0;j<17;j++){
    g.face(pt(j,0,.136),pt(j,.514,.103),pt(j+1,.514,.103),pt(j+1,0,.136),g.up,mulched);
    g.face(pt(j,.514,.103),pt(j,1,-.042),pt(j+1,1,-.042),pt(j+1,.514,.103),g.up,mulched);
  }
  broadleaf(g,rnd,37.89,35.429,.109,.923);
  broadleaf(g,rnd,37.661,35.411,.106,.674);
  for(let i=0;i<9;i++){
    const [x,y,z]=pt(i+8,.536,.104);
    tuft(g,rnd,x,y,z,.192+.128*rnd());
  }
}

export function cedarBed(g,rnd,ground,coords) {
  patch(g,ground,coords.map(H.plan));
  const h=(x,y)=>zbank(ground,x,y);
  for(let i=0;i<296;i++) {
    const a=rnd()*tau,r=Math.sqrt(rnd());
    const x=at[0]+4.31*Math.cos(a)*r,y=at[1]+3.22*Math.sin(a)*r;
    if(r<.266 || (r<.517 && rnd()<.761))continue;
    if(i%6===0)tuft(g,rnd,x,y,h(x,y)-.011,.168+.097*rnd(),i%24===6);
    else grass(g,rnd,x,y,h(x,y)-.017,.071+.105*rnd());
  }
  const bank=(x,y,rx,ry,d,k,detail=false)=>crown(g,rnd,x,y,ground(x,y)+.027,rx,ry,d,k,detail);
  for(const [x,y,w,d,z,k] of [
    [31.791,39.914,.381,.434,.314,1],[32.14,39.29,.372,.451,.418,2],
    [32.401,38.764,.493,.419,.222,5],[32.717,38.142,.426,.505,.282,3],
    [32.606,37.776,.344,.411,.329,5],[33.419,37.112,.463,.303,.227,4],
    [34.786,36.444,.481,.518,.689,6],[35.114,36.471,.373,.306,.436,7],
    [36.007,36.114,.346,.41,.314,4],[37.106,36.293,.549,.344,.321,0],
    [38.516,36.673,.516,.345,.309,10],[38.531,37.141,.472,.349,.261,0],
  ])bank(x,y,w,d,z,k,true);
  lowBed(g,rnd);
  broadleaf(g,rnd,34.723,36.425,h(34.723,36.425),.687);
  broadleaf(g,rnd,32.13,39.217,h(32.13,39.217),.608);
  for(let i=0;i<17;i++){
    const x=32.861+rnd()*6.24,y=40.464+1.082*rnd();
    tuft(g,rnd,x,y,h(x,y)-.017,.178+.146*rnd(),i%6===1);
  }
  // Short shrubs staggered on the museum side of the markers.
  for(let i=0;i<10;i++){
    const y=33.371+i*.733,x=40.724-.31*Math.max(0,i-6)+.437*rnd();
    bank(x,y,.474,.627,.319+.289*rnd(),[0,3,2,4,2,5,4,0,1,5][i],true);
    bank(x+.773,y+.087,.651,.645,i<2?.982:.368+.123*rnd(),[1,3,2,5,4][i%5]);
  }
  for(let i=0;i<7;i++){
    const x=40.48-.408*i,y=39.814+.41*i;
    bank(x,y,.717,.654,.443+.113*rnd(),i%4,true);
  }
  // Mottled low strip between the north shoulder and the return.
  for(let i=0;i<16;i++){
    const x=31.664+i*.438,y=41.96+1.413*Math.sin(i*.187);
    const z=ground(x,y);
    crown(g,rnd,x,y,z-.067,.435+.11*rnd(),.48,.343+.149*rnd(),i%4,false,.043);
    if(i%3===2)tuft(g,rnd,x,y-.247,z,.327,true);
  }
  for(let i=0;i<43;i++){
    const x=40.294+rnd()*1.879,y=35.667+4.121*rnd();
    grass(g,rnd,x,y,ground(x,y),.079+.129*rnd());
  }
}
