import { toLngLat, toXY } from "./campusCoordinates.js";

// IMG_0406 82.33, 89.27 and 92.20 s, S__47112196. On the five low
// courses the planted recess continues past the ends traced on the old
// aerial view. The front and back distances to the foliage are estimates.
// Shorten the adjoining timber by the same amount. The outer perimeter,
// recess depth and number of boards stay fixed, including in collision.
const ends = [
  // soil z, offsets along the two edges, three original junctions
  [.83,2.65,2.82,[139.684688,35.6063547],[139.6846928,35.606349],[139.6846955,35.6063458]],
  [1.29,4.86,5.38,[139.684675,35.6063361],[139.68468,35.6063302],[139.6846821,35.6063276]],
  [1.75,4.48,5.05,[139.6846615,35.6063174],[139.6846672,35.6063104],[139.6846682,35.6063092]],
  [2.21,4.03,4.36,[139.6846517,35.606303],[139.6846565,35.6062964],[139.6846585,35.6062936]],
  [2.68,3.63,4.10,[139.6846473,35.6062911],[139.6846523,35.6062839],[139.6846543,35.6062811]]
];

const same=(a,b)=>a?.[0]===b[0] && a[1]===b[1];
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const mix=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
const cross=(p,a,b)=>(p[0]-a[0])*(b[1]-a[1])-(p[1]-a[1])*(b[0]-a[0]);

export function gardenEnds(f) {
  if(f.id!=="bmvj4e1wfjq0s" || f.boardStyle!=="openFrame" || !f.boards)return f;
  const replace=new Map();
  const fix=(b,index,p)=>{
    if(!replace.has(b))replace.set(b,{...b,coords:b.coords.slice()});
    replace.get(b).coords[index]=p;
  };
  for(const [z,front,back,start,middle,end] of ends){
    // Only stitch the recorded common edge. Respect a user-edited joint,
    // a changed level or an independently moved building.
    const match=(kind,i,a,j,b)=>f.boards.find(q=>
      (q.kind||"deck")===kind && Math.abs(q.top-z-(kind==="deck"?.25:0))<.001 &&
      !q.tops && q.coords.length===4 && same(q.coords[i],a) && same(q.coords[j],b));
    const green=match("green",1,start,2,middle);
    const side=match("deck",3,start,2,end),rim=match("deck",3,middle,0,end);
    if(!green || !side || !rim)continue;
    const [a,b,c,d]=side.coords.map(toXY);
    const l=length(d,a),r=length(c,b);
    if(l<front+1 || r<back+1)continue;
    const u=mix(d,a,front/l),v=mix(c,b,back/r);
    // Keep the rear edge collinear with BOTH old boards. Copying the
    // original depth ratio to the wider end of the fan opens a wedge.
    const x=toXY(green.coords[3]),y=toXY(rim.coords[2]);
    const t=cross(u,x,y)/(cross(u,x,y)-cross(v,x,y));
    if(!(t>.4 && t<.98))continue;
    const A=toLngLat(u),B=toLngLat(mix(u,v,t)),C=toLngLat(v);
    fix(green,1,A); fix(side,3,A);
    fix(green,2,B); fix(rim,3,B);
    fix(side,2,C); fix(rim,0,C);
  }
  return stairTreads(replace.size?{...f,boards:f.boards.map(b=>replace.get(b)||b)}:f);
}

// At IMG_0406 89.267 s the leading edges from the corner of the
// lower screen to the landing number 19 (18 rises). In the original
// fan, one 1.31 m board covered two 15 cm steps at the foot of this run.
// The extra narrow board is confined to the opening between the screens.
function stairTreads(f) {
  const i=f.boards.findIndex(b=>b.top===1.31 && !b.tops && (b.kind||"deck")==="deck" &&
    b.coords.length===4 && same(b.coords[0],[139.6846572,35.6063365]) &&
    same(b.coords[1],[139.6844961,35.6062481]));
  if(i<0)return f;
  const boards=f.boards.slice();
  boards[i]={...boards[i],top:1.39};
  boards.push({kind:"deck",top:1.23,coords:[
    [101.613,168.722],[93.634,163.234],[93.988,162.700],[101.978,168.172]
  ].map(toLngLat)});
  return {...f,boards};
}

// The two outside rails are already present in the editor as steel
// panels. Identify the full assemblies before refining them in the walk
// view. If either has been moved, keep that geometry and its collisions.
function railPanels(f,a,b,count) {
  // normalizeFeature rounds the original 55 / 45 mm to 60 / 50 mm.
  const bar=f.panels.find(p=>p.kind==="steel" && (p.thickness===.055 || p.thickness===.06) &&
    same(p.coords[0],a) && same(p.coords[1],b) && p.zs[1]===1.98);
  if(!bar)return null;
  const start=toXY(a),end=toXY(b),len=length(start,end);
  const parts=f.panels.filter(p=>{
    if(p.kind!=="steel" || (p.thickness!==.045 && p.thickness!==.05) || p.coords.length!==4)return false;
    const c=mix(toXY(p.coords[0]),toXY(p.coords[1]),.5);
    const t=(length(start,c)-.093)/(len-.186);
    const i=Math.round(t*(count-1));
    if(i<0 || i>=count)return false;
    const u=(i*(len-.186)/(count-1)+.093)/len;
    return length(mix(start,end,u),c)<.019;
  });
  return parts.length===count?[bar,...parts]:null;
}

// S__47112195/196, IMG_0406 89.267, 92.2, 95.8, 98.2 and 110.126 s.
// The two mesh runs and the lower return share corner posts. The
// central handrail is open underneath and has five floor attachments.
export function stairRails(f,boards,g0,fence) {
  if(!f.detailShell || !f.panels || !fence)return [];
  const left=railPanels(f,[139.6845817,35.6062421],[139.6846264,35.6063205],8);
  const right=railPanels(f,[139.6845076,35.606216],[139.6845341,35.6062701],6);
  if(!left || !right)return [];
  const run=(a,b,n,z0,z1,options,positions)=>{
    const points=[];
    for(let i=0;i<=n;i++){
      const t=positions ? positions[i] : i/n;
      const p=mix(a,b,t),floor=boards.at(p);
      if(floor?.kind!=="deck")return null;
      const bottom=g0+floor.zAt(p),top=g0+z0+(z1-z0)*t/(positions?.[n]||1);
      if(top-bottom<.68 || top-bottom>1.34)return null;
      points.push({p,top,bottom});
    }
    return {points,...options};
  };
  const corner=toXY(right[0].coords[1]);
  const rails=[
    // Position along each existing alignment. The stairs fan out, so
    // equal distances along the rail do not land on every third tread.
    run(fence.points.at(-1).p,toXY(left[0].coords[0]),6,2.34,4.97,
      {net:true,signs:[.193,.959],shareStart:true,panels:left},
      [0,.140,.308,.466,.617,.767,.941]),
    // The 98.2 s close-up puts the posts three treads apart, leaving
    // six rises above the last one to cross between the two flights.
    run([98.035,166.399],[95.764,161.36],4,2.015,3.865,{handrail:true}),
    run(corner,toXY(right[0].coords[0]),6,2.34,4.975,
      {net:true,signs:[],panels:right},
      [0,.144,.309,.475,.623,.767,.951]),
    // The final two bays beyond this point are lw-fence-taki-keepout.
    run(corner,[87.015,158.559],7,2.34,2.325,
      {net:true,signs:[.043],shareStart:true,shared:true})
  ];
  return rails.every(Boolean)?rails:[];
}
