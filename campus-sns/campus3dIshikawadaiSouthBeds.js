// Low, clipped planting at the portals in i9ent1 and iih-ent1-1.
// Terminal leaves grow from the perimeter and crown of each bed.
// A rounded shoulder stays visible from the ramp and from upstairs.
import { tintBy, up } from "./campus3dEnvelope.js";

const foliage=251/255;
const section=[
  [.003,.772,.295],[.224,.925,.448],[.598,1,.708],
  [.806,.972,.912],[.945,.91,1.072],[1,.735,1.264],
];
export function clippedBed(mesh,F,S,random,x0,x1,d0,d1,z,h){
  const {pt}=F;
  const green=S.color(0x5f7632,foliage),dark=S.color(0x2a3a15,foliage);
  const offset=(w=1)=>w*(random()-.5);
  const a=(x1-x0)*.5,b=(d1-d0)*.5,x=x0+a,d=d0+b,H=h-z;
  const scale=Math.min(1,H/.679);
  // Space the samples along a rounded rectangle even in the very long
  // planting strip. The old rectangular centre projected through the ends.
  const n=4*Math.ceil((a+b)*4.62),p=[];
  const polar=angle=>{
    const u=Math.cos(angle),v=Math.sin(angle);
    const m=Math.pow(Math.abs(u)**4.36+Math.abs(v)**4.36,-1/4.36);
    return [u*m,v*m];
  };
  const side=(u,v,r,t)=>{
    const g=Math.min(.64,H*.68);
    return [x+u*(a-(1-r)*Math.min(g,a)),d+v*(b-(1-r)*Math.min(g,b)),z+t*H];
  };
  const height=(u,v)=>scale*(.033*Math.sin(6.78*u+3.34*v)+.057*Math.cos(4.38*u-.883*v));
  const color=(w,light)=>tintBy(w,light*(.782+random()*.397));
  for(let i=0;i<n;i++){
    const [u,v]=polar(2*Math.PI*i/n);
    const shadow=.878+.239*random();
    p.push(section.map(([t,r,s])=>{
      const [j,k,w]=side(u,v,r,t);
      return [pt(j+offset(.063),k+offset(.061),w+height(j,k)*t+offset(.052)*scale),
        color(green,s*shadow)];
    }));
  }
  const center=pt(x,d,h+.046*scale);
  const upcol=tintBy(green,1.304);
  for(let i=0;i<n;i++){
    const u=p[i],v=p[(i+1)%n];
    const last=u.length-1;
    for(let j=0;j<last;j++){
      const ring=[u[j],v[j],v[j+1],u[j+1]];
      const [a0,a1]=ring[0][0],[b0,b1]=ring[1][0];
      const dx=b0[0]-a0[0],dy=b0[1]-a0[1];
      const nx=-dy,ny=dx,nz=Math.hypot(dx,dy,b1-a1)*(.389+j*j*.123);
      const L=Math.hypot(nx,ny,nz)||1;
      mesh.quadColors(ring.map(r=>r[0]),[nx/L,ny/L,nz/L],ring.map(r=>r[1]));
    }
    mesh.quadColors([u[last][0],v[last][0],center,center],up,[u[last][1],v[last][1],upcol,upcol]);
    mesh.quad([u[0][0],v[0][0],pt(x,d,z),pt(x,d,z)],up,dark);
  }
  const shoot=(u,v,w,lum,angle=0)=>{
    const theta=random()*6.283;
    for(let k=0;k<3;k++){
      const t=theta+k*2.095,r=.082+.049*random();
      const u0=r*Math.cos(t)+.038*Math.cos(angle),v0=r*Math.sin(t)+.038*Math.sin(angle);
      const y=.022+.067*random(),root=pt(u,v,w);
      mesh.quadColors([root,pt(u+u0*.524+v0*.268,v+v0*.524-u0*.268,w+.024),
        pt(u+u0,v+v0,w+y),pt(u+u0*.502-v0*.282,v+v0*.502+u0*.282,w+.034)],
        up,[color(green,.524*lum),color(green,lum),color(green,lum*1.281),color(green,lum)]);
    }
  };
  for(let j=0;j<Math.round(154*(a+b)*(.35+.65*scale));j++){
    const angle=random()*2*Math.PI,[u,v]=polar(angle);
    const i=1+Math.floor(random()*(section.length-2)),[t,l]=section[i],[t2,l2]=section[i+1];
    const f=random(),a=t+(t2-t)*f;
    const [b,c,y]=side(u,v,l+(l2-l)*f+.056,a);
    shoot(b+offset(.051),c+offset(.055),y+a*height(b,c),(.536+.968*a)*(.692+.724*random()),angle);
  }
  for(let i=0;i<Math.min(428,202*a*b);i++){
    const [u,v]=polar(2*Math.PI*random()),r=Math.sqrt(random());
    shoot(x+u*r*(a-.082),d+v*r*(b-.082),h+scale*(.039+offset(.096)),1.244+.47*random());
  }
}

// Trunk and two ranks of folded blades on each petiole of the fan
// palm in the narrow bed to the right of the entrance.
export function fanPalm(mesh,F,S,line,random,x,d,base){
  const {pt}=F;
  const leaf=S.color(0x6d8038),rim=S.color(0x899741),trunk=S.color(0x564434);
  line([x,d,base],[x+.067,d-.041,base+.55],.044,trunk,7);
  for(let k=0;k<10;k++){
    const t=2.4*k,r=.103+.151*random(),c=Math.cos(t),s=Math.sin(t);
    const a=x+.067+c*r,b=d-.04+s*r,z=base+.48+.333*random();
    line([x+.049,d-.028,base+.412],[a,b,z],.01,tintBy(leaf,.77),5);
    const p=(u,f,g=0)=>pt(a+c*f-s*u,b+s*f+c*u,z+f*.745+g);
    for(let j=-5;j<6;j++){
      const w=.033*j,L=.174+.103*random()-.051*Math.abs(j)/5;
      const h=.14*L-.009*Math.abs(j);
      mesh.quad([p(w*.1,0),p(w-.014,L-.012,h),p(w,L+.017,h+.015),
        p(w+.014,L-.018,h)],null,tintBy(j%2?leaf:rim,.887+.236*random()));
    }
  }
}

export function pottedLeaves(mesh,F,S,line,seed,x,y,z,balcony){
  const {pt}=F;
  const wood=S.color(0x614a2c),leaf=S.color(balcony?0x98903d:0x668746,foliage);
  const base=z-.013;
  const blades=balcony?6:9;
  for(let i=0;i<blades;i++){
    const a=i*2.399,c=Math.cos(a),s=Math.sin(a),r=.158+.129*seed(),b=.49+.319*seed();
    const crown=base+b+(balcony?.189:.063);
    const xy=t=>[x+c*r*t*t,y+s*r*t*t,base+(crown-base)*t];
    line(xy(0),xy(.57),.009,wood,4);
    line(xy(.57),xy(1),.008,tintBy(leaf,.654),4);
    for(let j=0;j<8;j++){
      const [u,v,h]=xy(.313+.095*j);
      const t=a+(j%2?1:-1)*(.938+.31*seed()),m=Math.cos(t),o=Math.sin(t);
      const size=.088+.133*seed(),w=size*(.241+.168*seed()),rise=.221+.943*j/8;
      const p=(d,y,z)=>pt(u+d*m-y*o,v+d*o+y*m,h+z);
      const k=tintBy(leaf,.694+.63*seed());
      const root=p(0,0,0),tip=p(size,0,rise*size*.644),mid=p(size*.576,.002,rise*size*.741);
      for(const f of [-1,1]){
        mesh.quad([root,p(size*.414,w*f,rise*size*.54),tip,mid],up,
          tintBy(k,1.+.113*f));
      }
    }
  }
}
