// Reconcile the earlier surveyed banks with a later through passage. Keep
// all editor control points intact. Cut in the view used by the DEM, mesh
// and walking world, interpolating the heights on the original triangles.
const banks=new Set(["w9-north-outer-bank-1","w9-north-outer-bank-2","w9-north-bank-end-1","w9-north-bank-end-2"]);

function clip(pts,dist) {
  const out=[];
  for(let i=0;i<pts.length;i++) {
    const a=pts[i],b=pts[(i+1)%pts.length], d=dist(a),e=dist(b);
    if(d>=0) out.push(a);
    if((d>0&&e<0)||(d<0&&e>0)) {
      const t=d/(d-e);
      out.push(a.map((v,j)=>v+t*(b[j]-v)));
    }
  }
  return out;
}

// The south-east staircase and the stepped planter were surveyed in
// separate passes. At the last five bays the stair already occupies about
// half the depth of the planter. Keep the faces against the upper path,
// scaling each bay and its plants across the stair's local normal.
function stairRecess(features,toXY,toLngLat) {
  const stair=features.find(f=>f.id==="w9-stair-se");
  if(!stair || stair.coords.length<2)return features;
  const [x,y]=toXY(stair.coords[0]), [u,v]=toXY(stair.coords.at(-1));
  const span=Math.hypot(u-x,v-y);
  if(span<1)return features;
  const nx=(v-y)/span,ny=(x-u)/span;
  const dist=([a,b])=>(a-x)*nx+(b-y)*ny;
  const along=([a,b])=>(b-y)*nx-(a-x)*ny;
  const outer=stair.width/2+.19;
  return features.map(f=>{
    if(!/^film-crib-(bay-n|plant-)/.test(f.id))return f;
    const pts=f.coords.map(toXY);
    if(pts.every(p=>along(p)<-1.75)||pts.every(p=>along(p)>span+.15)||
        pts.every(p=>dist(p)>2.6)||pts.every(p=>dist(p)<-.35))return f;
    if(f.streetFixture==="retainingCells" && pts.every(p=>dist(p)>=outer))return f;
    const coords=pts.map(p=>{
      const d=dist(p),shift=outer+(2.32-outer)*d/2.32-d;
      return toLngLat([p[0]+nx*shift,p[1]+ny*shift]);
    });
    // The later West 9 survey may place the staircase beyond these
    // cells altogether. Keep the original depth for that view.
    return {...f,coords,untrimmedCrib:f.coords};
  });
}

export function openNorthPortal(features,toXY,toLngLat) {
  features=stairRecess(features,toXY,toLngLat);
  const cut=features.find(f=>f.id==="oky-rail-passage");
  if(!cut?.sections || cut.coords.length<4)return features;
  const path=cut.coords.map(toXY);
  const midpoint=i=>path[i].map((v,k)=>(v+path[path.length-i-1][k])*.5);
  const [x,y]=midpoint(0), [x1,y1]=midpoint(path.length/2-1);
  const n=Math.hypot(x1-x,y1-y)||1,dx=(x1-x)/n,dy=(y1-y)/n;
  const w=Math.hypot(x-path[0][0],y-path[0][1])-.32;
  const side=([a,b])=>(a-x)*dy-(b-y)*dx;
  const along=([a,b])=>(a-x)*dx+(b-y)*dy;
  const parts=[p=>side(p)-w,p=>-side(p)-w,p=>-along(p)];
  return features.flatMap(f=>{
    // The pavement owns the subway lining and its collision shell. The
    // surveyed grade alone is an invisible control, even in detail view.
    if(f.id==="oky-rail-lane")return {...f,portalSection:cut};
    if (!banks.has(f.id) || !f.sections || !f.grade) return f;
    const v=f.coords.map((p,i)=>[...toXY(p),f.grade[i]]);
    if (parts.some(dist=>v.every(p=>dist(p)>=0))) return f;
    const result=[];
    function keep(pts,sections=false) {
      if(pts.length<3) return;
      const id=result.length?f.id+"-edge-"+result.length:f.id;
      result.push({...f,id,sections,coords:pts.map(toLngLat),grade:pts.map(p=>p[2])});
    }
    function crop(tri) {
      let rest=tri;
      for(const dist of parts) {
        keep(clip(rest,dist));
        rest=clip(rest,p=>-dist(p));
      }
    }
    let first=-1;
    const end=i=>{
      if(first!==-1) keep([...v.slice(first,i+1),...v.slice(v.length-1-i,v.length-first)],true);
      first=-1;
    };
    for(let i=0,j=v.length-1;i+1<j-1;i++,j--) {
      const a=v[i],b=v[i+1],c=v[j-1],d=v[j];
      if(parts.some(dist=>[a,b,c,d].every(p=>dist(p)>=0))) {
        if(first===-1)first=i;
      } else {
        end(i);
        crop([a,b,c]);
        crop([a,c,d]);
      }
    }
    end(v.length/2-1);
    return result;
  });
}
