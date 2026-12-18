// Open stair beside the co-op. Both mesh and walking height use flightGeom.
import { objectFrame } from "./campus3dJoinery.js";
import { storeColor } from "./campus3dSouthStoreMaterials.js";

const tread=storeColor(0xe2d4bf,123),face=storeColor(0xf1dece,123);
const curb=storeColor(0xece5de,126),edge=storeColor(0xaba497,123);
const metal=storeColor(0xb8b9b8,125),plate=storeColor(0x898b8b,125);
const grip=storeColor(0x423130,123),rib=storeColor(0x85695b,123);

export function circleStair(m,G,cutTop){
  const {A,zA,u,steps,hw,nose,noseAt,R,L,rise}=G;
  const F=objectFrame(m,zA,A,Math.atan2(u[1],u[0]));
  const ceiling=(cutTop ?? Infinity)-zA;
  const walk=hw-.114;
  // An inclined soffit, a flat one at the landing, and two short returns
  // back to the slabs. The inside and outside faces share the same arris.
  const waist=(a,b,h,k,top)=>{
    const dx=b-a,dz=k-h,d=Math.hypot(dx,dz);
    const p=[a,-hw,h],q=[b,-hw,k],r=[b,hw,k],s=[a,hw,h];
    F.face(p,s,r,q,[dz/d,0,-dx/d],curb);
    F.face(p,q,[b,-hw,top],[a,-hw,top],[0,-1,0],curb);
    F.face(s,[a,hw,top],[b,hw,top],r,[0,1,0],curb);
  };
  for(const {s0:a,s1:b,z,land} of steps){
    if(z>ceiling)break;
    const lower=z-R;
    F.face([a,-walk,z],[b,-walk,z],[b,walk,z],[a,walk,z],[0,0,1],tread);
    F.face([a,-walk,lower],[a,-walk,z],[a,walk,z],[a,walk,lower],[-1,0,0],face);
    if(land==null)waist(a,b,Math.max(-.015,lower-.149),z-.149,z);
    else{
      const k=b-G.Tr;
      waist(a,k,lower-.149,lower-.149,z);
      waist(k,b,lower-.149,z-.149,z);
    }
    // Two separate slivers of brass in the wide dark anti-slip strip.
    F.box(a-.008,a+.053,-walk,walk,z-.042,z+.0025,grip);
    for(const x of [a+.006,a+.033])
      F.face([x,-walk,z+.003],[x+.004,-walk,z+.003],[x+.004,walk,z+.003],[x,walk,z+.003],[0,0,1],rib);
    for(const side of [-1,1]){
      const y0=side===1?walk:-hw,y1=y0+.114;
      F.box(a,b,y0,y1,z-R,z+.059,curb);
      F.box(a-.002,a+.023,y0,y1,z+.056,z+.065,edge);
    }
  }
  if(rise<=ceiling+.001){
    F.box(L-.004,L+.002,-hw,hw,rise-R,rise,face);
    F.box(L-.009,L+.044,-walk,walk,rise-.036,rise+.003,grip);
  }
  // The near photograph resolves two tubes and fine vertical infill.
  // The count of pickets behind the pier is estimated at the same pitch.
  for(const side of [-1,1]){
    const y=(hw-.044)*side;
    const lead=-.116;
    const run=[[lead,noseAt(lead)],...nose.slice(2,-1)];
    if(run[run.length-1][0]<L-.001)run.push([L,rise]);
    for(let j=1;j<run.length;j++){
      const [a,h]=run[j-1],[b,k]=run[j];
      const n=Math.max(1,Math.round((b-a)/.124));
      for(let i=0;i<n;i++){
        const x=a+i*(b-a)/n,ref=noseAt(x);
        if(ref>ceiling)break;
        const base=x<0 ? -.065 : G.topAt(...G.P(x+.001,y))-zA;
        const post=i===0 || i%8===0;
        if(post)F.box(x-.033,x+.033,y-.033,y+.033,base+.058,base+.074,plate);
        F.tube([x,y,base+.05],[x,y,Math.min(ceiling,ref+1.273)],post?.019:.008,metal,null,post?7:4);
      }
      for(const [height,r,dy] of [[1.261,.021,0],[.727,.018,-.049*side]]){
        if(h+height>=ceiling)continue;
        const t=k===h?1:Math.min(1,(ceiling-h-height)/(k-h)),end=a+t*(b-a);
        F.tube([a,y+dy,h+height],[end,y+dy,h+height+t*(k-h)],r,metal,metal,8);
        if(j===1){
          const xx=side===1?-.204:-.229;
          F.tube([a,y+dy,h+height],[xx,y+dy,h+height],r,metal,metal,8);
          if(side===1&&dy===0){
            F.tube([xx,y,h+height],[xx,y+.081,h+height],.017,metal,metal,8);
            F.box(xx-.025,xx+.025,y+.061,y+.067,h+height-.079,h+height+.061,plate);
            for(const dz of [-.047,.04])F.tube([xx,y+.067,h+height+dz],[xx,y+.053,h+height+dz],.006,metal,metal,6);
          }else F.tube([xx,y+dy,h+height],[xx,y,h+height-.039],r,metal,metal,7);
        }
        if(dy)for(let i=0;i<n;i+=8){
          const x=a+i*(b-a)/n,z=noseAt(x)+height;
          if(z<ceiling)F.tube([x,y,z],[x,y+dy,z],.011,metal,null,6);
        }
      }
    }
    if(rise+1.26<=ceiling)F.tube([L,y,rise],[L,y,rise+1.26],.021,metal,metal,7);
  }
}
