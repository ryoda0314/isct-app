// Hardware seen from both the stair and the lane in IMG_1382.MOV.
// All heights follow the high side of the same roadside edge as walking.
import { toXY } from "./campusCoordinates.js";

const paint=[.554,.587,.62,1],rail=[.60,.632,.665,1],zinc=[.765,.769,.76,1];
const dark=[.246,.245,.239,1],kerb=[.504,.492,.453,1],joint=[.355,.354,.332,1];
const up=[0,0,1];
const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);

export function guardPosts(f,groundAt,railGround) {
  const line=f.coords.map(toXY);
  return line.map((p,i)=>{
    const a=line[i-1]||p,b=line[i+1]||p;
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const n=[(b[1]-a[1])/length,(a[0]-b[0])/length];
    const z=railGround(groundAt,p,n);
    return {p,n,z};
  });
}

// Use the same interpolated curve for contact and drawing. A midspan
// ground sample picked the bottom of the trench by the stair.
export function guardSpans(frames,visit) {
  for(let i=0;i<frames.length-1;i++){
    const a=frames[i],b=frames[i+1],c=frames[i-1]||a,d=frames[i+2]||b;
    if(!Number.isFinite(a.z+b.z))continue;
    const smooth=t=>{
      const p=mix(a.p,b.p,t);
      for(let j=0;j<2;j++)p[j]+=.5*t*(1-t)*(
        (1-t)*(2*a.p[j]-b.p[j]-c.p[j])+t*(2*b.p[j]-a.p[j]-d.p[j]));
      return {p,n:mix(a.n,b.n,t),z:a.z+(b.z-a.z)*t};
    };
    const samples=Math.ceil(Math.hypot(b.p[0]-a.p[0],b.p[1]-a.p[1])/.82);
    let prev=a;
    for(let j=1;j<=samples;j++){
      const q=smooth(j/samples),v=smooth(j/samples-.0025);
      visit(prev,q,v,i===0 && j===1,i===frames.length-2 && j===samples);
      prev=q;
    }
  }
}

export function laneGuard(m,f,groundAt,railGround,tube) {
  const frames=guardPosts(f,groundAt,railGround);
  const offset=({p,n,z},d,h)=>[[p[0]+n[0]*d,p[1]+n[1]*d],z+h];
  // Rounded cap, narrow reflector, separate short clamps at the
  // front of the post. 261.833 s shows all three seatings in profile.
  const bars=[.39,.595,.802];
  for(const post of frames){
    if(!Number.isFinite(post.z))continue;
    const at=(h,d=0)=>offset(post,d,h);
    tube(m,at(-.09),at(.888),.058,paint,12);
    tube(m,at(.845),at(.873),.059,[.911,.885,.783,1],12);
    tube(m,at(.873),at(.882),.06,dark,10);
    tube(m,at(.882),at(.898),.061,zinc,12);
    tube(m,at(.898),at(.9),.051,paint,12);
    for(const h of bars){
      tube(m,at(h,.036),at(h,.114),.024,paint,8);
      tube(m,at(h-.025,.068),at(h+.026,.068),.012,zinc,6);
    }
  }
  // Sample the bend, without adding a support at every change in
  // direction. A shallow concrete channel runs alongside the leaf bed.
  guardSpans(frames,(prev,q,v,first,last)=>{
      for(const h of bars){
        const start=offset(prev,.113,h),end=offset(q,.113,h);
        if(first || last){
          const dir=first?-1:1;
          const edge=dir<0?start:end;
          const cap=[edge[0].map((x,k)=>x+(end[0][k]-start[0][k])*dir*.145),edge[1]];
          tube(m,edge,cap,.023,rail,10);
          tube(m,cap,[mix(cap[0],edge[0],-.101),cap[1]],.023,dark,10);
        }
        tube(m,start,end,.022,rail,9);
      }
      const face=(p,r,lo,hi,h,tone)=>m.quad([offset(p,lo,h),offset(r,lo,h),
        offset(r,hi,h),offset(p,hi,h)],up,tone);
      face(prev,v,.201,.32,.071,kerb);
      face(v,q,.201,.32,.069,joint);
      face(prev,q,.32,.595,.009,[.503,.491,.459,1]);
      for(const side of [.201,.32]){
        const k=side<.3?-1:1;
        m.quad([offset(prev,side,-.042),offset(q,side,-.042),
          offset(q,side,.071),offset(prev,side,.071)],[k*q.n[0],k*q.n[1],0],joint);
      }
  });
}

// A common outer bed, three individually bolted lids. The lettering
// on the small cast plaques is not sufficiently clear to reproduce.
export function laneHatch({length,width,at},face,rect,{slot,iron,steel,tone}){
  const base=tone({light:"#aba79e",dark:"#5b5956"});
  const ridges=tone({light:"#79766f",dark:"#3f3f42"});
  rect(0,0,length,width,.013,base);
  rect(.112,.118,length-.112,width-.118,.019,steel);
  rect(.135,.142,length-.135,width-.142,.022,slot);
  const third=(length-.29)/3;
  for(let i=0;i<3;i++){
    const s=.145+i*third+.004,e=s+third-.008,wm=width*.5;
    rect(s,.151,e,width-.151,.0242,iron);
    const pitch=(e-s-.08)/16;
    for(let j=0;j<16;j++){
      const x=s+.04+j*pitch;
      for(let k=0;k<10;k++){
        if((j>=6 && j<10) && (k===4||k===5||k===7||k===8))continue;
        const y=.196+k*(width-.392)/10;
        const shift=k%2 ? .021 : -.021;
        face([at(x,y),at(x+.012,y),at(x+.012+shift,y+.063),at(x+shift,y+.063)],.026,ridges);
      }
    }
    for(const x of [s+.035,e-.035])for(const y of [.173,width-.173]){
      const head=r=>Array.from({length:7},(_,j)=>{
        const a=j*2*Math.PI/7;
        return at(x+r*Math.cos(a),y+r*Math.sin(a));
      });
      face(head(.019),.028,slot);
      face(head(.011),.03,base);
    }
    const centre=(s+e)*.5;
    for(let j=0;j<14;j++){
      const ring=(t,r)=>at(centre+r*Math.cos(t),wm+r*Math.sin(t));
      const a=j*Math.PI/7,b=a+Math.PI/7;
      face([ring(a,.047),ring(a,.056),ring(b,.056),ring(b,.047)],.028,steel);
    }
    rect(centre-.020,wm-.026,centre+.020,wm+.026,.029,ridges);
    rect(centre-.1,wm+.16,centre+.1,wm+.232,.027,steel);
    rect(centre-.093,wm+.167,centre+.093,wm+.225,.029,iron);
  }
}
