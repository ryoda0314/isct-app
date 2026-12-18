// Short herbs and windrows of leaves in the worn turf behind the
// two lawn seats. Work in the frame of the actual seat. No additional
// foliage draw call per tuft, individual leaves use the cherry season.
import { toLngLat, toXY } from "./campusCoordinates.js";

const green=[.277,.431,.098,1], moss=[.451,.546,.175,1],dry=[.637,.537,.283,1];
const turn=2*Math.PI;
function tuft(m,u,v,h,rnd,herb,scale=1) {
  if(!Number.isFinite(h))return;
  m.part(herb,rnd());
  const r=scale*(.022+rnd()*.038),c=rnd()<.28?dry:rnd()<.53?green:moss;
  const n=4+Math.floor(3*rnd());
  for(let j=0;j<n;j++){
    const theta=turn*(j+rnd())/n,cs=Math.cos(theta),sn=Math.sin(theta);
    const w=.004+.006*rnd(),rise=r*(.63+.78*rnd()),reach=r*(.45+.88*rnd());
    const normal=[-.60*cs,-.60*sn,.80];
    m.vert([u-w*sn,v+w*cs],h-.009,normal,c);
    m.vert([u+w*sn,v-w*cs],h-.009,normal,c);
    m.vert([u+reach*cs,v+reach*sn],h+rise,normal,c);
  }
}

// IMG_1382.MOV 238–259 s. The dense bed on the landing is above
// the road. Outside the curb the leaves collect in a narrow channel,
// thinning out steadily towards the stairs at West 9.
function laneLeaves(m,f,groundAt,rnd,herb){
  const pts=f.coords.map(toXY);
  const leaf=(x,y,z,up)=>{
    if(!Number.isFinite(z))return;
    const w=.075+.062*rnd();
    m.shoot("fallenLeaf",[x,y,z],turn*rnd(),up*(rnd()-.38),up*(rnd()-.5),
      w,w*.84,w*.78,.73+.28*rnd(),rnd(),"litter");
  };
  if(f.bankLitter) {
    // The bank is more heavily littered than the travelled road.
    // Fit a leaf to its own soil plane instead of draping a photograph.
    const bend=f.id==="deck-south-bank-roots";
    for(let j=0;j<pts.length/2-1;j++){
      const [x,y]=pts[j],dx=pts[j+1][0]-x,dy=pts[j+1][1]-y,L=Math.hypot(dx,dy);
      const p=pts[pts.length-1-j],q=pts[pts.length-2-j];
      for(let k=0;k<Math.round((bend?87:234)*L);k++){
        const u=rnd(),v=.94-.93*rnd()**1.56;
        const a=(1-v)*(x+u*dx)+v*(p[0]+u*(q[0]-p[0]));
        const b=(1-v)*(y+u*dy)+v*(p[1]+u*(q[1]-p[1]));
        const g=groundAt(toLngLat([a,b]));
        if(rnd()<.185)tuft(m,a,b,g+.006,rnd,herb,1.1);
        leaf(a,b,g+.012+.015*rnd(),.51);
      }
    }
    return;
  }
  if(f.lanePlanter){
    const [a,b,,d]=pts,z=groundAt(f.groundRef)+f.height;
    if(!Number.isFinite(z))return;
    const at=(s,t)=>a.map((v,i)=>v+(d[i]-v)*s+(b[i]-v)*t);
    m.part(herb,0);
    const corners=[at(.02,.11),at(.02,.92),at(.993,.92),at(.993,.11)];
    for(const i of [0,1,2,2,3,0])m.vert(corners[i],z+.004,[0,0,1],[.247,.198,.159,1]);
    for(let i=0;i<461;i++){
      const [x,y]=at(.024+.956*rnd(),.1+.81*rnd());
      leaf(x,y,z+.016+.027*rnd(),.61);
      if(rnd()<.11)tuft(m,x,y,z+.01,rnd,herb,.81);
    }
    return;
  }
  for(let i=1;i<pts.length;i++){
    const [x,y]=pts[i-1],dx=pts[i][0]-x,dy=pts[i][1]-y,l=Math.hypot(dx,dy);
    if(l<.01)continue;
    const n=Math.round(l*(i<9 ? 79 : i<11 ? 24 : 4));
    for(let j=0;j<n;j++){
      const s=(j+rnd())/n;
      // A few carry over onto the traffic lane. Avoid a stripe with a
      // straight edge and do not spill any across the lower stair void.
      const d=rnd()<.133 ? .62+rnd()**2*4.66 :
        .31+.042*Math.sin((i+s)*4.3)+.421*rnd()**1.81;
      const u=x+dx*s+dy*d/l,v=y+dy*s-dx*d/l;
      const h=groundAt(toLngLat([u,v]));
      const lift=d<.33?.084:d<.60?.027:.018;
      leaf(u,v,h+lift+rnd()*(d>.70?.007:.027),d>.7?.19:.47);
    }
  }
}

export function lawnEdge(m,f,groundAt,rnd,herb) {
  if(f.laneGuard || f.lanePlanter || f.bankLitter)return laneLeaves(m,f,groundAt,rnd,herb);
  if(f.turfJoints){
    for(const [x,y,dx,dy,nx,ny,gap] of f.turfJoints){
      const count=Math.floor(Math.hypot(dx,dy)*21);
      const z0=groundAt(toLngLat([x,y])),z1=groundAt(toLngLat([x+dx,y+dy]));
      for(let i=0;i<count;i++){
        if(rnd()<.18)continue;
        const k=(i+rnd())/count,d=gap*(.12+.74*rnd());
        tuft(m,x+dx*k+nx*d,y+dy*k+ny*d,z0+(z1-z0)*k,rnd,herb,.79);
      }
    }
    return;
  }
  const [x,y]=toXY(f.groundRef);
  const [a,b]=f.coords.map(toXY),l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(!(l>.25))return;
  const dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l;
  function at(s,t) {
    const u=x+dx*s-dy*t, v=y+dy*s+dx*t;
    const h=groundAt(toLngLat([u,v]));
    return [u,v,h];
  }
  if(f.streetFixture==="deckWingPlaque"){
    // Short grass in IMG_0727 at 34–39 s. Keep the flagstones,
    // pedestal and the deck free of upright grass.
    for(let i=0;i<890;i++){
      const s=rnd()*5.15-2.99,t=rnd()*3.13-1.09;
      if(Math.abs(s)<.48 && Math.abs(t)<.47)continue;
      const [u,v,h]=at(s,t);
      tuft(m,u,v,h,rnd,herb,.81);
      if(i%5===0 && Number.isFinite(h))m.shoot("fallenLeaf",[u,v,h+.012],turn*rnd(),.03,.01,.062,.052,.057,
        .78+.2*rnd(),rnd(),"litter");
    }
    return;
  }
  for(let i=0;i<1280;i++){
    // The flat foot and the depressed strip beyond the rolled ends
    // are bare. Leave the central walking line and timber lip free.
    const s=(rnd()-.5)*3.85,t=rnd()*3.19-1.63;
    if(Math.abs(s)<.85 && t>-.29 && t<.92)continue;
    const [u,v,h]=at(s,t);
    tuft(m,u,v,h,rnd,herb,.78);
    if(rnd()<.159 && Number.isFinite(h))
      m.shoot("fallenLeaf",[u,v,h+.014],turn*rnd(),.03,.01,.046,.032,.052,
        .63+.37*rnd(),rnd(),"litter");
  }
  for(let i=0;i<348;i++){
    const s=(rnd()-.5)*4.5,t=i<160 ? -1.59+.39*rnd() : 1.82-3.3*rnd();
    if(Math.abs(s)<.78 && t>-.04)continue;
    const [u,v,h]=at(s,t);
    if(!Number.isFinite(h))continue;
    const size=.044+rnd()*.058;
    m.shoot("fallenLeaf",[u,v,h+.013],turn*rnd(),rnd()*.38-.16,.18*rnd(),size,size,size,
      .71+.26*rnd(),rnd(),"litter");
  }
}
