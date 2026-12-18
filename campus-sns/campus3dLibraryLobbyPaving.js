// The dark two-step sill is at the end of the room, not at the
// moving leaf. A single herringbone grid crosses the upper vestibule
// and its barrier-free return on the other side of the lift.
import { objectFrame } from "./campus3dJoinery.js";
import { northAisle as A } from "./campus3dLibraryGrid.js";
import { hallGrade as h, lobbyGrades } from "./campus3dLibraryLobbyPlan.js";
import { guiding, paint, PANEL, SATIN } from "./campus3dLibraryFinish.js";

const gray=paint(0x656260),ash=paint(0x888882);
const stone=[0x7d7a77,0x747370,0x716e6d,0x898784,0x827d7a,0x817e7d].map(q=>paint(q));
const grout=paint(0xbdb7af),joint=paint(0xa29f9a);
const plate=paint(0xe9b862),tactile=paint(0xf0b052),tactileTop=paint(0xf6c879);
const deck=paint(0x908781,PANEL);
const black=paint(0x514c47),sill=paint(0xbdbfbc,SATIN),dim=paint(0x969897,SATIN);

function riser(g,y,z) {
  const x0=h.end,x1=h.east(y)-.036;
  const count=Math.round((x1-x0)/.099),w=(x1-x0)/count;
  const u=y-.305;
  const d=h.rise/2;
  g.face([x0,y,z-d],[x1,y,z-d],[x1,y,z],[x0,y,z],[0,1,0],joint);
  g.face([x0,u,z+.003],[x1,u,z+.003],[x1,y,z+.003],[x0,y,z+.003],g.up,grout);
  for(let i=0;i<count;i++){
    const a=x0+i*w+.002,b=a+w-.004;
    const fill=stone[(i*13+(i%5)+Math.floor(i/7)*3)%stone.length];
    g.face([a,u+.002,z+.005],[b,u+.002,z+.005],[b,y,z+.005],[a,y,z+.005],g.up,fill);
    for(const k of [0,1]){
      const v=z-k*d/2-.001,t=v-d/2+.004;
      const c=k?gray:stone[(i*7+4)%stone.length];
      g.face([a,y+.002,t],[b,y+.002,t],[b,y+.002,v],[a,y+.002,v],[0,1,0],c);
    }
    g.face([a,y-.007,z+.007],[b,y-.007,z+.007],[b,y,z+.007],[a,y,z+.007],g.up,ash);
  }
}

function warning(g,a,b,y,z) {
  const n=Math.round((b-a)/.302),w=(b-a)/n;
  for(let i=0;i<n;i++){
    const x=a+i*w;
    g.face([x+.003,y,z],[x+w,y,z],[x+w,y+.293,z],[x+.003,y+.293,z],g.up,plate);
    // Raised dots with an asymmetric lip. Keep this on the floor in
    // section view, without introducing another tiny walkable tread.
    for(let j=0;j<5;j++)for(let k=0;k<5;k++){
      const u=x+w*(j+.5)/5,v=y+.293*(k+.5)/5;
      const p=[u,v,z+.0058],r=.012;
      g.face([u-r,v,z+.0005],[u,v-r,z+.0005],[u+r,v,z+.0005],p,g.up,tactile);
      g.face([u+r,v,z+.0005],[u,v+r,z+.0005],[u-r,v,z+.0005],p,g.up,tactileTop);
    }
  }
}

function grating(g){
  const w=h.span/2-.005,y=.052;
  g.box(-w,w,y,y+.727,.001,.006,dim);
  for(let k=0;k<43;k++){
    const v=y+k*.0169;
    g.face([-w,v,.008],[w,v,.008],[w,v+.009,.008],[-w,v+.009,.008],g.up,sill);
    g.face([-w,v+.012,.008],[w,v+.012,.008],[w,v+.016,.008],[-w,v+.016,.008],g.up,black);
  }
  g.box(-w-.024,w+.024,.006,y,.002,.012,sill);
  g.box(-w,w,.019,.028,.012,.013,gray);
}

function route(g) {
  const u=h.opening+h.span/2;
  // Lead to the centre of the moving leaf, with a T in front of it.
  const path=[[-5.769,h.apronY],[-5.769,8.637],[-3.221,11.268],h.doorAxis(u,-.224)];
  const {plate:gold,cap:warm,ridge}=guiding;
  function run(line){
    const edges=line.slice(1).map(([x,y],i)=>{
      const dx=x-line[i][0],dy=y-line[i][1],len=Math.hypot(dx,dy);
      return [-dy/len,dx/len];
    });
    // The four ribs share one mitre on a turn. Previously the outside
    // halves stopped short and the inside halves crossed each other.
    const mitres=line.map((_,i)=>{
      const p=edges[i-1]||edges[0],q=edges[i]||edges.at(-1);
      const den=1+p[0]*q[0]+p[1]*q[1];
      return [(p[0]+q[0])/den,(p[1]+q[1])/den];
    });
    for(let i=1;i<line.length;i++) {
      const a=line[i-1],b=line[i],p=mitres[i-1],q=mitres[i];
      const n=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/.3));
      const at=(f,d,z)=>{
        const val=k=>(a[k]+p[k]*d)*(1-f)+(b[k]+q[k]*d)*f;
        const y=val(1);
        return [val(0),y,h.apronAt(y)+z];
      };
      for(let j=0;j<n;j++){
        const t=(j+.006)/n,v=(j+.994)/n;
        const strip=(l,r,z,c)=>g.face(at(t,l,z),at(t,r,z),at(v,r,z),at(v,l,z),g.up,c);
        strip(-.15,.15,.010,gold);
        for(const k of [-.1125,-.0375,.0375,.1125]){
          strip(k-.018,k+.018,.013,ridge);
          strip(k-.011,k+.01,.017,warm);
        }
      }
    }
  }
  run(path);
  run([h.doorAxis(u-.448,-.224),h.doorAxis(u+.448,-.224)]);
}

export function lobbyPaving(M,f,zf,finish) {
  const g=objectFrame(M.m,zf,A.origin,A.angle);
  lobbyGrades((kind,ring,at)=>{
    if(kind==="step")return;
    const top=p=>zf+.002+at(p);
    if(kind==="slope" || kind==="hall")finish([[ring]],top);
    else M.m.polygon([ring],top,g.up,deck);
  });
  riser(g,h.nosing,h.rise);
  riser(g,h.foot,h.rise/2);
  warning(g,-4.012,.243,h.nosing-.603,h.rise+.008);
  warning(g,-4.012,.243,h.foot+.029,.007);
  warning(g,-11.229,-9.897,h.start-.474,h.rise+.008);
  warning(g,-11.229,-9.897,h.finish+.125,.008);
  grating(g.at(...h.axis,h.rise,h.angle));
  if(f.libraryGuide)route(g);
}
