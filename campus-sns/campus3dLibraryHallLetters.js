// Raised individual metal letters on the south face of the lift core.
// IMG_1077 at 613.07 s. The two passes give the width and baseline,
// not the typeface. Centre lines below are traced in cap-height units.
import { paint, SATIN, CAST } from "./campus3dLibraryFinish.js";

const bright=paint(0xaaacaa,SATIN),edge=paint(0x393b3b,SATIN);
const occlusion=paint(0xc4c0ba,CAST);

function arc(x,z,rx,rz,a,b,count){
  return Array.from({length:count+1},(_,i)=>{
    const t=(a+i*(b-a)/count)*Math.PI/180;
    return [x+rx*Math.cos(t),z+rz*Math.sin(t)];
  });
}
const bowl=arc(.311,.344,.26,.351,0,360,18);
const glyphs={
  " ":[.336],
  S:[.749,[[.616,.794],[.573,.888],[.496,.957],[.389,.992],[.264,.984],
    [.154,.941],[.083,.847],[.079,.734],[.121,.644],[.211,.587],[.499,.493],
    [.596,.426],[.647,.334],[.648,.231],[.605,.12],[.508,.044],[.383,.006],
    [.247,.019],[.149,.062],[.077,.143],[.042,.257]]],
  c:[.654,arc(.312,.345,.261,.345,31,332,15)],
  i:[.264,[[.078,0],[.078,.691]],[[.078,.868],[.078,.991]]],
  e:[.697,[[.061,.361],[.568,.361],...arc(.313,.361,.255,.348,8,333,18)]],
  n:[.687,[[.065,0],[.065,.694]],[[.065,.454],[.107,.572],[.203,.675],
    [.331,.706],[.457,.673],[.542,.591],[.563,.49],[.563,0]]],
  T:[.696,[[.008,.949],[.648,.949]],[[.326,.944],[.326,0]]],
  o:[.706,bowl],
  k:[.613,[[.069,0],[.069,1.009]],[[.074,.283],[.504,.693]],[[.224,.435],[.545,0]]],
  y:[.632,[[.023,.69],[.303,-.021]],[[.563,.689],[.231,-.193],[.17,-.26],[.057,-.265]]],
  L:[.665,[[.079,.997],[.079,.044],[.607,.044]]],
  b:[.702,[[.062,1.011],[.062,0]],bowl.map(([x,y])=>[x+.011,y])],
  r:[.439,[[.062,0],[.062,.698]],[[.062,.408],[.118,.566],[.224,.661],[.365,.703]]],
  a:[.684,[[.085,.53],[.14,.63],[.239,.691],[.393,.697],[.478,.669],[.528,.604],
    [.538,.524],[.537,.088],[.57,.035],[.624,.036]],
    [[.53,.454],[.465,.402],[.19,.34],[.094,.291],[.051,.22],[.052,.135],[.098,.05],
     [.202,.005],[.33,.009],[.435,.066],[.524,.171]]],
};

function strip(g,pts,size,x,base,y,thickness) {
  const tangents=pts.slice(1).map(([u,v],j)=>{
    const a=v-pts[j][1],b=pts[j][0]-u,l=Math.hypot(a,b)||1;
    return [a/l,b/l];
  });
  const closed=Math.hypot(pts[0][0]-pts.at(-1)[0],pts[0][1]-pts.at(-1)[1])<.0001;
  const rows=pts.map(([u,v],i)=>{
    const p=tangents[i-1] || (closed?tangents.at(-1):tangents[0]);
    const q=tangents[i] || (closed?tangents[0]:tangents.at(-1));
    const s=.046*size/Math.max(.577,1+p[0]*q[0]+p[1]*q[1]);
    const a=s*(p[0]+q[0]),b=s*(p[1]+q[1]);
    const t=x+u*size,z=base+v*size;
    return [[t-a,y,z-b],[t+a,y,z+b]];
  });
  const behind=([u,,v])=>[u,y+thickness,v];
  const shadow=([u,,v])=>[u+.0055,y+thickness-.0017,v-.023];
  for(let j=1;j<rows.length;j++){
    const [l,r]=rows[j-1],[m,n]=rows[j],p=tangents[j-1];
    g.face(l,m,n,r,[0,-1,0],bright);
    g.face(shadow(l),shadow(m),shadow(n),shadow(r),[0,-1,0],occlusion);
    g.face(l,behind(l),behind(m),m,[-p[0],0,-p[1]],edge);
    g.face(r,n,behind(n),behind(r),[p[0],0,p[1]],edge);
  }
  if(!closed)for(const end of [false,true]){
    const [p,q]=rows.at(end?-1:0),[a,b]=tangents.at(end?-1:0);
    g.face(p,q,behind(q),behind(p),end?[-b,0,a]:[b,0,-a],edge);
  }
}

export function libraryName(g,y){
  const letters=Array.from("Science Tokyo Library",q=>glyphs[q]);
  const width=letters.reduce((s,[w])=>s+w,0);
  const size=2.085/width;
  let x=-1.037;
  for(const [advance,...paths] of letters) {
    for(const path of paths)strip(g,path,size,x,1.458,y-.018,.018);
    x+=advance*size;
  }
}
