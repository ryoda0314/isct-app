// IMG_1488.MOV, 37.000 and 51.767. Powder-coated tubular frames,
// a dipped four-part pan and two bowed slats with a gap at the back.
import { STEEL, paint } from "./campus3dTsubameFinish.js";

const steel=paint(0x354a40,STEEL), enamel=paint(0x476052,STEEL);
const bevel=paint(0x536d5f,STEEL), dark=paint(0x273c31,STEEL);
const glider=paint(0xafada2,STEEL);
const sides=[-1,1];

export function patioChair({tube,face,box},h) {
  for(const k of sides) {
    const u=k*.229;
    const at=(y,z)=>[u,y,z];
    const bent=(points,r=.011)=>{
      for(let j=1;j<points.length;j++)tube(points[j-1],points[j],r,steel,null,5);
    };
    for(const j of sides) {
      const p=[.242*k,j*.237,0],q=[u,j*.176,.368];
      const foot=[p[0],p[1],.008];
      tube(p,foot,.0115,glider,null,5);
      bent([foot,q,at(.166*j,.393),at(.137*j,.403)]);
    }
    tube(at(-.14,.403),at(.14,.403),.011,steel,null,5);
    bent([at(-.141,.404),at(-.166,.427),at(-.173,.464),at(-.217,h)]);
    // The slim rectangular arm top ends short of the front bend.
    bent([at(.156,.402),at(.177,.558),at(.154,.587),at(-.129,.587),at(-.184,.608)],.009);
    box(u-.026,u+.026,-.124,.144,.593,.599,bevel);
  }
  for(let j=0;j<4;j++) {
    const a=-.157+j*.091,b=a+.083;
    const seat=(t,y)=>[.227*t,y,.432+.023*t*t-.206*y*y];
    const under=p=>[p[0],p[1],p[2]-.009];
    for(let i=0;i<4;i++) {
      const u=i/2-1,v=u+.5;
      const A=seat(u,a),B=seat(v,a),C=seat(v,b),D=seat(u,b);
      const n=[-.203*(u+.25),.412*(a+.0415),.989];
      face(A,B,C,D,n,enamel);
      face(under(D),under(C),under(B),under(A),n.map(x=>-x),dark);
      face(under(A),under(B),B,A,[0,-1,0],steel);
      face(C,D,under(D),under(C),[0,1,0],steel);
    }
  }
  for(const z of [h-.164,h-.081]){
    const point=(t,x)=>[.231*t,-.248+.037*t*t-.105*(z+x-h),z+x];
    const front=p=>[p[0],p[1]+.008,p[2]];
    for(let i=0;i<6;i++) {
      const u=i/3-1,v=u+1/3;
      const a=point(u,0),b=point(v,0),c=point(v,.07),d=point(u,.07);
      const n=[.32*(u+1/6),-.977,-.105];
      face(a,b,c,d,n,enamel);
      face(front(d),front(c),front(b),front(a),n.map(x=>-x),enamel);
      face(d,c,front(c),front(d),[0,0,1],bevel);
      if(!i)face(a,d,front(d),front(a),[-1,0,0],steel);
      if(i===5)face(c,b,front(b),front(c),[1,0,0],steel);
    }
  }
}

// A folded rim remains continuous around the six drainage slots.
// The four legs meet near the centre of a single low square foot.
export function patioTable(F,w,d,h) {
  const {tube,face,box}=F;
  const rounded=(x,y,z,r)=>{
    const ring=[];
    for(let i=0;i<4;i++)for(let j=0;j<=3;j++){
      const t=(i+j/3)*Math.PI*.5;
      ring.push([(i===0||i===3?x-r:r-x)+r*Math.cos(t),
        (i<2?y-r:r-y)+r*Math.sin(t),z]);
    }
    return ring;
  };
  const side=(a,b,col)=>{
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      const dx=a[j][0]-a[i][0],dy=a[j][1]-a[i][1];
      const l=Math.hypot(dx,dy);
      const up=Math.hypot(a[i][0]-b[i][0],a[i][1]-b[i][1])>.001;
      const scale=up?.707:1;
      face(a[i],a[j],b[j],b[i],[dy/l*scale,-dx/l*scale,up?.707:0],col);
    }
  };
  const cap=(ring,col)=>{
    for(let i=1;i<ring.length-1;i++)for(const p of [ring[0],ring[i],ring[i+1]])F.m.vert(...F.pt(p),F.up,col);
  };
  const foot=rounded(.216,.216,.021,.029),inner=rounded(.209,.209,.028,.022);
  side(rounded(.216,.216,.003,.029),foot,dark);
  side(foot,inner,enamel);
  cap(inner,steel);
  for(const k of sides)for(const j of sides){
    const p=(r,z)=>[r*k,r*j,z];
    tube(p(.038,.027),p(.038,h-.15),.016,steel,null,7);
    tube(p(.038,h-.15),p(.068,h-.083),.016,steel,null,6);
    tube(p(.068,h-.083),p(.222,h-.042),.015,steel,null,6);
  }
  const x=w/2,y=d/2;
  const low=rounded(x,y,h-.027,.061),rim=rounded(x,y,h-.006,.061);
  const top=rounded(x-.006,y-.006,h,.055);
  side(low,rim,steel);side(rim,top,bevel);
  // Cut through to the underside. Short returns at either end of each
  // slot leave the outside frame and rounded corners intact.
  const slot=x-.046;
  for(let i=0;i<7;i++){
    const a=-y+(i?i*d/7+.0028:.006),b=y-(i<6?(6-i)*d/7+.0028:.006);
    if(!i || i===6){
      const l=i===6?0:8, edge=i===6?a:b;
      const points=[...top.slice(l,l+8),[i===6?.006-x:x-.006,edge,h],[i===6?x-.006:.006-x,edge,h]];
      cap(points,enamel);
    } else face([-(x-.006),a,h],[(x-.006),a,h],[(x-.006),b,h],[-(x-.006),b,h],[0,0,1],enamel);
    if(i===6)break;
    face([-slot,b,h-.023],[slot,b,h-.023],[slot,b,h],[-slot,b,h],[0,1,0],dark);
    for(const k of sides){
      const l=slot*k,r=(x-.006)*k;
      face([l,b,h],[r,b,h],[r,b+.0056,h],[l,b+.0056,h],[0,0,1],enamel);
    }
  }
  for(const u of [-.228,.228])box(u-.012,u+.012,-.347,.347,h-.047,h-.017,steel);
}
