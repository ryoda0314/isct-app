import { POLISHED_STEEL } from "./campus3dSunMaterials.js";
import { avenueBed } from "./campus3dSouthWalk.js";

export const brightRail = [.83,.815,.768,POLISHED_STEEL];
const collar = [.61,.603,.56,POLISHED_STEEL];
const oxide = [.26,.255,.233,1];
export function railPost(m,tube,P,d,h,withClip=false) {
  tube(m,P(d,-.075),P(d,h-.008),.038,brightRail,12);
  tube(m,P(d,.014),P(d,.048),.044,collar,10);
  tube(m,P(d,h-.014),P(d,h-.007),.0395,oxide,12);
  tube(m,P(d,h-.007),P(d,h),.040,brightRail,12);
  // IMG_1138.MOV 27.568, 29.133 s. Only the second post has this visible dark fitting.
  if (withClip) {
    const [a,b]=[P(d,0)[0],P(d+1,0)[0]];
    const east=(r,t)=>[[a[0]+(b[1]-a[1])*r,a[1]-(b[0]-a[0])*r],P(d,h-t)[1]];
    const dark=[.081,.079,.09,1];
    tube(m,P(d,h-.106),P(d,h-.101),.040,collar,10);
    tube(m,east(.036,.104),east(.057,.104),.014,dark,6);
    tube(m,east(.047,.108),east(.048,.159),.0037,dark,5);
  }
}

export function railShoe(m, p, q, z0, z1) {
  const len = Math.hypot(q[0]-p[0],q[1]-p[1]);
  const normal = [(q[1]-p[1])/len,(p[0]-q[0])/len];
  const line = d => [p,q].map(v=>[v[0]+d*normal[0],v[1]+d*normal[1]]);
  // Narrow stone sill under the mesh. Its dark inner edge is visible from the lower ramp.
  m.prism(line(.072),line(-.075),[z0-.245,z1-.245],[z0+.025,z1+.025],
    {top:[.41,.398,.368,1],side:[.356,.35,.33,1]}, {caps:false});
}

// Round-over at the top of the middle handrail, one support around the middle
// of the flight and two end returns (the lower end is partly out of frame).
export function workshopHandrail(m, sl, tube) {
  const [[x,y],[u,v]] = sl.xy, length = sl.cum[1];
  const [low,high] = sl.prof.e, rise = (high-low)/length;
  const xy = t => [x+(u-x)*t/length,y+(v-y)*t/length];
  const foot = t => low + rise*t;
  const radius = .116, hand = .903;
  const path = [[.055,foot(.055)-.045]];
  const turn = (cx,cy,a0,a1) => {
    for (let k=0;k<=6;k++) {
      const a = a0 + (a1-a0)*k/6;
      path.push([cx+radius*Math.cos(a),cy+radius*Math.sin(a)]);
    }
  };
  const slope = Math.atan(rise), tangent = Math.PI/2+slope;
  const bend = (t,dir) => {
    const center = t + dir*radius;
    const y = foot(center)+hand-radius/Math.cos(slope);
    if (dir>0) turn(center,y,Math.PI,tangent);
    else turn(center,y,tangent,0);
  };
  bend(.055,1);
  bend(length-.1,-1);
  path.push([length-.1,foot(length)-.013]);
  const pt = ([t,z]) => [xy(t),z];
  for(let i=1;i<path.length;i++) tube(m,pt(path[i-1]),pt(path[i]),.023,brightRail,10);
  const mid = length*.46;
  tube(m,[xy(mid),foot(mid)-.02],[xy(mid),foot(mid)+hand],.021,brightRail,10);
  for(const t of [.055,mid,length-.1]){
    const z = low + (high-low)*Math.ceil(t*8/length)/8;
    tube(m,[xy(t),z],[xy(t),z+.017],.053,collar,12);
  }
}

// IMG_1138 15.752 and 16.735. The ground-plane separation of diagonal
// slots is about 23 mm. Only the part on the workshop side is fully seen.
const satin = [.617,.604,.567,POLISHED_STEEL];
const pitch = .032; // .02263 m measured normal to a 45 degree slot

// Clip a strip of the grating to the panel. The slots stay open above
// a darker plate even when the material program is still loading.
function bars(x0,y0,x1,y1,slope,face) {
  const corners = [[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  const d = ([x,y]) => x+slope*y;
  const cut = (polygon,limit,side) => {
    const result = [];
    let a=polygon[polygon.length-1];
    for (const b of polygon) {
      const da=(d(a)-limit)*side, db=(d(b)-limit)*side;
      if (da*db<0) {
        const u=da/(da-db);
        result.push([a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])]);
      }
      if (db>=0) result.push(b);
      a=b;
    }
    return result;
  };
  const span = corners.map(d);
  const lo = Math.floor(Math.min(...span)/pitch), hi=Math.max(...span)/pitch;
  for (let i=lo; i<hi; i++) {
    const bottom=cut(corners, i*pitch+.0016, 1);
    const polygon=cut(bottom, (i+1)*pitch-.0016, -1);
    if (polygon.length>=3) face(polygon,.024,satin);
  }
}

export function avenueGrate(m, f, ground, soil) {
  const {left,right,hl,hx,hy,radius:r,point} = avenueBed(f.avenueGrate,ground);
  const up = [0,0,1];
  const face = (pts,h,c) => {
    const v=pts.map(([x,y])=>point(x,y,h));
    if (v.length===4) return m.quad(v,up,c);
    for(let j=2;j<v.length;j++) {
      for(const [xy,z] of [v[0],v[j-1],v[j]]) m.vert(xy,z,up,c);
    }
  };
  const box = (x,y,u,v,h,c) => face([[x,y],[u,y],[u,v],[x,v]],h,c);
  // Shared reflection on the inset metal helps subpixel slots merge with
  // the bars at walking distance. R below .4 identifies the recessed face.
  box(left,-hl,right,hl,.009,[.227,.212,.187,POLISHED_STEEL]);
  box(-hx,-hy,hx,hy,.017,soil);
  const x0=left+.014, x1=right-.014, l=hl-.014;
  for(const sign of [-1,1]) {
    const xRange = sign<0?[x0,-hx]:[hx,x1];
    const yRange = sign<0?[-l,-hy]:[hy,l];
    bars(x0,yRange[0],x1,yRange[1],sign,face);
    // The chevrons reverse across the centre and the two nearest seams.
    const edges=[-hy,-.512,-.256,0,.256,.512,hy];
    for(let j=1;j<edges.length;j++) {
      const angle=j<=3?-1:1;
      bars(xRange[0],edges[j-1]+.001,xRange[1],edges[j]-.001,
        sign*(j===3 || j===4?angle:-angle),face);
    }
    const cx=sign*(hx-r), cy=hy-r;
    const rim=(u,v,a,b) => box(Math.min(u,a),Math.min(v,b),Math.max(u,a),Math.max(v,b),.027,collar);
    rim(left,sign*hl,right,sign*l);
    rim(sign<0?left:right,-l,sign<0?x0:x1,l);
    rim(-hx+r,sign*hy,hx-r,sign*(hy+.013));
    rim(sign*hx,-hy+r,sign*(hx+.013),hy-r);
    for(const sy of [-1,1]) {
      const arc = (i,dr=0) => {
        const a=i*Math.PI/16;
        return [cx+sign*(r+dr)*Math.cos(a),sy*(cy+(r+dr)*Math.sin(a))];
      };
      for(let i=0;i<8;i++) {
        const corner=[[sign*hx,sy*hy],arc(i),arc(i+1)];
        const lip=[arc(i),arc(i,.013),arc(i+1,.013),arc(i+1)];
        face(sign===sy?corner.reverse():corner,.024,satin);
        face(sign===sy?lip:lip.reverse(),.027,collar);
      }
    }
  }
}
