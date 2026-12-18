// 裏手の外階段。2011年の附属図書館のパンフレット p.11 では
// 2階の下り口と3階の踊り場が同じ放射線上で重なる。
// 点群を高さごとに切ると一周約3.6m。円筒中心・半径と上の渡りは
// その断面、踏板18°は図面、取付高さは両階の床を優先した。
// Outside the public route network. The upstairs door remains shut.
import { northAisle as A } from "./campus3dLibraryGrid.js";

const x=4.547,y=28.094,radius=1.47,core=.146;
const ground=38.7,deck=42.78,cap=deck+1.076;
const n=20,turn=2*Math.PI/n,step=(deck-ground)/(n+1);
const radial=(j,r=radius)=>[x-r*Math.cos(turn*j),y-r*Math.sin(turn*j)];
const rim=Array.from({length:3*n+1},(_,i)=>radial(i/3));
const height=j=>ground+step*(j+1);
const arc=(a,b,r)=>Array.from({length:Math.round(3*(b-a))+1},(_,i)=>radial(a+i/3,r));
const plates=Array.from({length:n},(_,j)=>({
  top:height(j),
  ring:[...arc(j,j+1,1.409),...arc(j,j+1,.137).reverse()],
}));
// Rails of the tapered bridge meet the cage on spokes 4 and 6.
const left=[3.596,24.466],right=[5.551,24.466];
const top=[...arc(0,4,1.427),left,right,radial(6,1.427),[x+.13,y-.41],[x-.022,y],[x-core,y]];
const bottom=[[x-1.416,y],[x-core,y],[x-core,29.905],[x-1.416,30.01]];
const posts=[...Array(n).keys()];
export const outsideStair={x,y,radius,core,ground,deck,cap,n,turn,step,radial,rim,height,plates,
  left,right,top,bottom,posts};

export function spiralPlan(f,original){
  if(f?.id!=="lib-spiral" || f.kind!=="fence" || f.height!==9.2 || f.thickness!==.06 ||
      f.groundRef || f.base || f.rim || f.top || f.curb || f.coords.length!==25 ||
      original([f])!==1002543416)return f;
  return {...f,coords:rim.map(A.coord),height:cap-ground,librarySpiral:true};
}

// The diamond screen runs between verticals. Omit a lower sector for
// the garden landing, and an upper one for the bridge. Keep their
// openings separate even though their projections overlap the treads.
export function cageLimits(j) {
  return [j>=15?ground+2.291:ground+.042,j>=4 && j<6?deck-.162:cap];
}

export function spiralWalk(solid,edge) {
  const P=p=>A.xy(...p);
  const barrier=(a,b,h,k,r=.019)=>edge(P(a),P(b),h,k,r);
  const floor=(loop,z,d)=>solid(loop.map(P),[],()=>[[z-d,z]],.29,.005);
  for(const plate of plates)floor(plate.ring,plate.top,.064);
  floor(top,deck,.19);
  floor(bottom,ground+.024,.055);
  barrier([x,y],[x,y],ground-.04,cap,core);
  for(const j of posts){
    const [z,h]=cageLimits(j);
    for(let i=0;i<3;i++)barrier(rim[3*j+i],rim[3*j+i+1],z,h,.021);
    barrier(radial(j,.491),radial(j+1,.491),height(j)-.077,height(j)+1.01);
  }
  // Guard the projecting rails and the jamb, including the short
  // return at the lower end of the stair below the final treads.
  for(const [a,b] of [[left,radial(4)],[right,radial(6)],
      [radial(6),[x+.13,y-.41]],[[x+.13,y-.41],[x,y]],[left,right]])
    barrier(a,b,deck-.117,deck+1.125);
  for(const [a,b] of [[bottom[0],bottom[3]],[bottom[1],bottom[2]]])
    barrier(a,b,ground,ground+1.128);
}
