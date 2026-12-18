// West 1 double return. The six exposed nosings fan out as they go
// down (IMG_1382.MOV 168.867, 175.267, 210.738, 216.647). Reuse the
// stair landings, step heights, roof planes and original feature IDs.
import { toXY } from "./campusCoordinates.js";

const centre=28.481;
const front0=80.199, run=.319;
const edges=i=>{
  const d=front0+i*run,x=1.099+.128*i;
  const half=[1.916,2.475,2.703,2.911,3.112,3.321][i];
  const join=Math.max(79.193,d+x-half);
  return [[half,79.19],[half,join],[x,d],[-x,d],[-half,join],[-half,79.19]];
};

export function westFan({get,at,ll,patch,place}){
  const landing=get("w1st-landing"),steps=Array.from({length:5},(_,i)=>get("w1st-fan-"+(i+1)));
  const ends=[80.388,80.736,81.083,81.439,81.786];
  if(landing?.height!==.98 || landing.coords.length!==10 || !at(landing.coords[0],29.686,-77.587) ||
     !steps.every((f,i)=>f?.material==="granite" && f.coords.length===12 &&
       at(f.coords[2],29.523,-ends[i]) && f.height===[.82,.65,.49,.33,.16][i]))return;
  const pts=i=>edges(i).map(([u,d])=>ll(centre+u,-d));
  patch(landing,{westFan:0,coords:[...landing.coords.slice(0,2),...pts(0),...landing.coords.slice(8)]});
  steps.forEach((f,j)=>patch(f,{westFan:j+1,coords:[...pts(j+1),...pts(j).reverse()]}));

  // A ramp of terrain below the suspended flights filled the recess
  // with an opaque wedge. Keep a level base beneath the inclined slab.
  for(const end of ["n1","s1","nu","su"]){
    const fill=get("w1st-fill-"+end),flight=get("w1st-"+end);
    if(!flight?.westChecks || flight.width!==1.1 || flight.fixedHeights ||
       fill?.type!=="slope" || fill.fixedHeights || fill.walls!==false ||
       fill.z?.[0]!== (end[1]==="1"?.7:2.35))continue;
    patch(fill,{fixedHeights:fill.coords.map(()=>23.865)});
    patch(flight,{fanOverhang:true});
  }
  for(const k of [-1,1]){
    const pts=[[2.252,77.125],[5.147,77.125],[5.147,79.626],[2.252,79.626]];
    place({id:k<0?"deck-fan-soil-s":"deck-fan-soil-n",name:"張り出した階段の下の土",
      type:"surface",kind:"soil",paving:"rootBed",groundBlend:.13,
      coords:pts.map(([x,d])=>ll(centre+k*x,-d)),grade:[23.892,23.829,23.872,23.897]});
  }

  // Brick joints on the central wall are about half the previous
  // spacing. All four outer corners are undercut, including the flat
  // part under the turning landings. Walking uses the same opening.
  for(const id of ["c","wn","ws","en","es","xn","xs"]){
    const f=get("w1st-wall-"+id);
    if(f?.material!=="beige" || f.tiles?.[0]!==.15 || f.tiles[1]!==.45 ||
       !at(f.groundRef,28.477,-80.727))continue;
    const part={tiles:[.074,.231],westWing:id};
    if(f.height===3.76 && f.carves?.length===1 && f.carves[0].top===1.73){
      const sign=id[1]==="n"?1:-1;
      const pt=(x,d)=>ll(centre+sign*x,-d);
      const cut=id[0]==="w"
        ? [[2.24,79.29,1.035],[2.24,78.58,1.035],[3.67,78.58,2.071],
           [4.91,78.58,2.071],[4.91,79.29,2.071],[3.67,79.29,2.071]]
        : [[4.617,79.29,2.071],[4.617,77.527,2.071],[5.28,77.527,2.071],[5.28,79.29,2.071]];
      part.carves=[{bottom:-.3,top:2.071,coords:cut.map(([x,d])=>pt(x,d)),ceils:cut.map(v=>v[2])}];
    }
    patch(f,part);
  }
}

const blend=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const up=[0,0,1];
export function fanStep(m,f,ring,g0,c){
  const idx=f.westFan,top=g0+f.height;
  const edge=idx?ring.slice(0,6):ring.slice(2,8);
  const light=(x,y,z)=>[x,y,z,c[3]];
  const granite=light(.671,.647,.617),lip=light(.746,.723,.703),joint=light(.325,.31,.292);
  // Broad treads, five narrow joints around the sloped sides.
  m.polygon([ring],top,up,granite);
  for(let i=0;i<5;i++){
    const a=edge[i],b=edge[i+1],dx=b[0]-a[0],dy=b[1]-a[1];
    const len=Math.hypot(dx,dy);
    if(len<.001)continue;
    const normal=[dy/len,-dx/len,0];
    const at=(t,d)=>[a[0]+t*dx+normal[0]*d,a[1]+t*dy+normal[1]*d];
    const line=(s,e,d,h,l,col)=>m.quad([[at(s,d),top-h],[at(e,d),top-h],
      [at(e,d),top-l],[at(s,d),top-l]],normal,col);
    line(0,1,0,idx===5?.422:.2,0,joint);
    const n=Math.max(1,Math.round(len/1.09));
    for(let j=0;j<n;j++){
      const start=j/n+.004/len,end=(j+1)/n-.004/len;
      if(start>=end)continue;
      const k=.047*Math.sin(j*3.49+i*5+idx);
      line(start,end,.003,.189,.035,light(.45+k,.432+k,.402+k));
      line(start,end,.011,.026,0,lip);
      m.quad([[at(start,.011),top],[at(end,.011),top],
        [at(end,-.018),top+.003],[at(start,-.018),top+.003]],up,lip);
      if(j && i>0 && i<4){
        const point=(t,e)=>blend(at(t,0),idx?blend(ring[11-i],ring[10-i],t):at(t,-.444),e);
        const lo=start-.01/len;
        m.quad([[point(lo,0),top+.004],[point(start,0),top+.004],
          [point(start,1),top+.004],[point(lo,1),top+.004]],up,joint);
      }
    }
  }
  // Close the cheeks behind the outer two sides, including the short
  // return of the central landing against the rising tiled wall.
  for(const [i,k] of (idx?[[0,11],[5,6]]:[[0,1],[1,2],[7,8],[8,9],[9,0]])){
    const a=ring[i],b=ring[k];
    m.quad([[a,g0-.05],[b,g0-.05],[b,top],[a,top]],null,granite);
  }
}

// Profile of the stone along the steps and the tile return behind it.
// The shoulders are visible obliquely from opposite ends of the road.
export function wingDetails(m,f,g0,tube){
  const [u,v]=toXY(f.groundRef);
  const sn=Math.sin(7.9*Math.PI/180),cs=Math.cos(7.9*Math.PI/180);
  const at=(x,d,z)=>{
    const a=x+.004,o=80.727-d;
    return [[u+sn*a+cs*o,v+cs*a-sn*o],g0+z];
  };
  const cream=[.716,.681,.617,1],stone=[.569,.548,.52,1],shade=[.371,.349,.302,1];
  const back=[-cs,sn,0],silver=[.747,.739,.72,1],black=[.153,.139,.131,1];
  if(f.westWing==="c"){
    // Three visible drains in the middle. The handrail continues on
    // both sides as the existing railsFlight of the two stair flights.
    for(const x of [-.81,0,.81]){
      tube(m,at(x,77.56,1.114),at(x,77.629,1.114),.049,stone,12);
      tube(m,at(x,77.625,1.114),at(x,77.634,1.114),.037,black,12);
    }
    tube(m,at(-1.245,77.697,1.949),at(1.245,77.697,1.949),.022,silver,10);
    for(const x of [-.666,.666]){
      tube(m,at(x,77.551,1.871),at(x,77.629,1.871),.032,shade,10);
      tube(m,at(x,77.628,1.871),at(x,77.697,1.871),.011,stone,7);
      tube(m,at(x,77.697,1.871),at(x,77.697,1.949),.009,silver,7);
    }
    return;
  }
  const side=f.westWing==="wn"?1:f.westWing==="ws"?-1:0;
  if(!side)return;
  const q=(x,d,z)=>at(side*x,d,z);
  const along=[side*sn,side*cs,0];
  // Shaded tiled wall at the back of the recess.
  const face=(x,l,d,h)=>m.quad([q(x,d,-.12),q(l,d,-.12),q(l,d,h),q(x,d,h)],back,shade);
  face(2.235,5.135,77.633,2.135);
  for(let i=0;i<28;i++){
    const z=i*.074;
    m.quad([q(2.244,77.64,z),q(5.13,77.64,z),
      q(5.13,77.64,z+.065),q(2.244,77.64,z+.065)],back,
      [.435-.003*i,.403-.003*i,.361-.003*i,1]);
  }
  const ceiling=x=>Math.min(2.071,1.035+.7245*(x-2.24));
  for(const [a,b] of [[2.236,3.67],[3.67,5.155]]){
    const part=x=>q(x,77.55,ceiling(x)-.007);
    const end=x=>q(x,79.193,ceiling(x)-.007);
    m.quad([part(a),part(b),end(b),end(a)],null,shade);
  }
  const ledge=(x,d,k=0)=>q(x,d,.989-.759*(x-2.236)+k);
  m.quad([ledge(2.236,77.516),ledge(2.236,79.215),ledge(3.535,79.215),ledge(3.535,77.516)],null,stone);
  m.quad([ledge(2.236,79.215),ledge(3.535,79.215),ledge(3.535,79.215,-.072),ledge(2.236,79.215,-.072)],back,cream);
  m.quad([q(2.233,77.544,-.04),q(2.233,79.202,-.04),q(2.233,79.202,1.039),q(2.233,77.544,1.039)],along,black);
  for(let k=0;k<3;k++){
    const x=3.838+.604*k;
    tube(m,q(x,77.63,.074),q(x,77.674,.074),.04,black,10);
  }
  // Projecting header tiles follow the bottom of the soffit.
  for(const [a,b] of [[2.24,3.67],[3.67,5.15]]){
    const n=Math.round((b-a)/.079);
    for(let j=0;j<n;j++){
      const p=a+(b-a)*j/n,r=p+(b-a)/n-.006;
      const point=(x,z)=>q(x,79.216,z+ceiling(x));
      m.quad([point(p,0),point(r,0),point(r,.066),point(p,.066)],back,cream);
    }
  }
}
