// The two short crossings are different. S__47104075/76 show single
// flags, while 56/58/59 show three slim dark pieces between grass joints.
// Distances in the deck frame. See docs/ookayama-openair/field-notes.md.
import { toXY, toLngLat } from "./campusCoordinates.js";

const oldA=[[.868,-.149],[.95,-.089],[.95,.093],[.893,.15],
  [-.868,.15],[-.95,.09],[-.95,-.093],[-.892,-.15]];
const oldB=[[-.668,-.149],[-.717,-.238],[-.64,-.403],[-.564,-.431],
  [.668,.148],[.717,.237],[.639,.402],[.564,.429]];

// South to north. Keep the cutout round the brick branch and flare out
// for the tee at the end of row A. The last flag meets the existing stair.
// The old and replacement outlines guard against trampling editor changes.
const longitudinal=[
  ["deck-brick-s",.560,
    [[27.95,-19.55],[4.51,-19.42],[4.49,-21.32],[27.02,-21.45],[27.02,-20.50],
      [28.88,-20.50],[28.89,-21.44],[30.02,-21.45],[31.33,-19.78],[31.72,-19.53]],
    [[28.97,-19.33],[27.04,-19.33],[26.57,-19.79],[4.51,-19.77],[4.49,-21.61],
      [27.02,-21.69],[27.02,-20.50],[28.88,-20.50],[28.89,-21.67],[29.72,-21.67],
      [30.78,-19.72],[29.42,-19.72]]],
  ["deck-lawn-stones-2",.562,
    [[59.15,-21.10],[60.58,-19.4],[60.33,-19.4],[60.52,-19.19],[35.27,-19.5],[33.43,-21.42]],
    [[58.69,-21.68],[60.24,-19.82],[34.62,-19.79],[32.85,-21.69]]],
  ["deck-lawn-stones-3",.562,
    [[63.63,-21.08],[63.37,-20.54],[62.84,-19.54],[61.86,-20.71],[61.55,-21.08]],
    [[63.87,-21.67],[63.37,-20.54],[62.97,-19.79],[61.86,-20.71],[61.11,-21.67]]],
  ["deck-lawn-stones-4",.5625,
    [[97.09,-21.35],[97.11,-19.45],[64.67,-19.19],[64.96,-19.73],[65.61,-21.09]],
    [[97.09,-21.35],[97.11,-19.45],[92.86,-19.91],[64.99,-19.81],[65.88,-21.68],[92.86,-21.69]]],
];

function trim(edge, ring) {
  const out=[];
  for (let i=0; i<ring.length; i++) {
    const p=ring[i], q=ring[(i+1)%ring.length];
    const u=edge(...p), v=edge(...q);
    if(u<=0)out.push(p);
    if((u<0 && v>0) || (u>0 && v<0)){
      const t=u/(u-v);
      out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);
    }
  }
  return out;
}

// A small bevel belongs to the geometry, including on the outer corners
// of each group. The central seams are much narrower than the turf gaps.
function flag(centre,u,v,half,depth,worn,i) {
  return [[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([s,t],j)=>{
    const at=(x,y)=>[centre[0]+u[0]*s*x+v[0]*t*y,centre[1]+u[1]*s*x+v[1]*t*y];
    const bevel=worn*(.81+.075*((i*3+j*7)%6));
    const q=[at(half-bevel,depth),at(half,depth-bevel*.82)];
    return s===t?q.reverse():q;
  });
}

function rowA(i) {
  // The first flag follows the second silver nosing. A 0.578 m signal
  // in the LP intensity agrees with the pitch from the two photographs.
  return flag([28.08+.012*Math.cos(i*2.8),-11.94-.578*i],[1,0],[0,1],
    .838+.009*Math.sin(2*i),.183+.006*Math.cos(i*5),.065,i);
}

const phi=26.1*Math.PI/180, c=Math.cos(phi), s=Math.sin(phi);
const slopeEdge=(a,o)=>a-60.33-(72.966-60.33)*(o+19.402)/(19.402-5.192)+.023;
function rowB(i,part) {
  const d=.603*i+.174*(part-1);
  const ring=flag([60.04+d*s,-12.106-d*c],[c,s],[s,-c],.541,.082,.016,i*3+part);
  // IMG_0727.MOV 80.670 s. End at the slanting deck edge rather than
  // laying a rectangular stone on top of the ramp.
  return trim(slopeEdge,ring);
}

export function lawnPaths(out,point) {
  const ids=new Map();
  for(let i=0;i<out.length;i++) if(out[i].id?.startsWith("deck-"))ids.set(out[i].id,i);
  const get=id=>out[ids.get(id)];
  const ll=([a,o])=>toLngLat(point(a,o));
  const matches=(f,shape)=>f?.coords?.length===shape.length && f.coords.every((q,i)=>{
    const [x,y]=toXY(q),[u,v]=point(...shape[i]);
    return Math.hypot(x-u,y-v)<.022;
  });
  function untouched(f,original,a,o) {
    return f?.type==="surface" && f.kind==="slab" && f.paving==="roughStone" &&
      // normalizeFeature rounds the 24 mm lip to centimetres.
      f.pavingBearing===0 && (f.stoneLip===.02 || f.stoneLip===.024) && !f.stepping && !f.grade &&
      matches(f,original.map(([x,y])=>[a+x,o+y]));
  }
  const a=Array.from({length:14},(_,i)=>get("deck-slab-a"+(i+1)));
  const b=Array.from({length:9},(_,i)=>get("deck-slab-b"+(i+1)));
  const reviseA=a.every((f,i)=>untouched(f,oldA,28,-11.9-.55*i));
  for(const [id,pitch,old,shape] of longitudinal) {
    const f=get(id);
    if (f?.kind!=="slab" || f.paving!=="roughStone" || f.pavingBearing!==0 || f.grade ||
        (f.stoneLip!==.025 && f.stoneLip!==.03) || !f.stepping ||
        Math.abs(f.stepping[0]-7.9)>.001 || f.stepping[1]!==.49 || f.stepping[2]!==.08 ||
        !matches(f,old) || (id==="deck-brick-s" && !reviseA))continue;
    const end=id==="deck-lawn-stones-4" && get("deck-steps-wing-s")?.wingLanding;
    const ring=end ? [[96.86,-21.36],[96.86,-19.48],...shape.slice(2)] : shape;
    out[ids.get(id)]={...f,coords:ring.map(ll),stepping:[7.9,pitch-.076,.076],
      pavingBearing:97.9,lawnFlag:"walk"};
  }
  if (reviseA) {
    for(let i=0;i<13;i++)out[ids.get(a[i].id)]={...a[i],coords:rowA(i).map(ll),
      pavingBearing:7.9, lawnFlag:"single"};
  }
  if (b.every((f,i)=>untouched(f,oldB,60.174+.235*i,-11.9-.4975*i)) &&
      !Array.from(ids.keys()).some(id=>/^deck-slab-b(10|\d+-part)/.test(id)) &&
      matches(get("deck-s1-w"),[[63.008,-19.399],[75.63,-5.205],[73.995,-5.198],
        [72.966,-5.192],[60.33,-19.402]])) {
    for(let i=0;i<10;i++) for(let part=0;part<3;part++) {
      const coords=rowB(i,part).map(ll);
      if(coords.length<3)continue;
      const id="deck-slab-b"+(i+1)+(part ? "-part"+(part+1) : "");
      const f={...(b[i]||b[8]),id,coords,pavingBearing:34,lawnFlag:"triple"};
      if(ids.has(id))out[ids.get(id)]=f;
      else out.push(f);
    }
  }
  // Preserve the original order and never remove an individually edited
  // slab, even if another section of the walk still matches the survey.
  if(reviseA)out.splice(ids.get(a[13].id),1);
  // Each crossing is a single planting job. Never grow a tuft in the
  // hairline joints between the three stones of a group.
  for(const kind of ["single","triple"]){
    const strip=out.filter(f=>f.lawnFlag===kind);
    if(!strip.length || strip[0].turfJoints)continue;
    const turfJoints=[];
    for(const f of strip){
      const triple=kind==="triple";
      if(triple && f.id.endsWith("-part2"))continue;
      const pts=f.coords.map(toXY);
      const centre=pts.reduce(([x,y],[a,b])=>[x+a/pts.length,y+b/pts.length],[0,0]);
      for(const [i,a] of pts.entries()){
        const b=pts[(i+1)%pts.length], dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
        if(d<.66)continue;
        const flip=dx*(centre[1]-a[1])-dy*(centre[0]-a[0])>0 ? -1 : 1;
        const x=-dy*flip/d,y=dx*flip/d;
        if(triple && (f.id.endsWith("-part3") ? x>0 : x<0))continue;
        turfJoints.push([...a,dx,dy,x,y,triple?.053:.119]);
      }
    }
    const index=out.indexOf(strip[0]);
    out[index]={...strip[0],turfJoints};
  }
}
