// Reconcile the earlier surveyed banks with a later through passage. Keep
// all editor control points intact. Cut in the view used by the DEM, mesh
// and walking world, interpolating the heights on the original triangles.
const banks=new Set(["w9-north-outer-bank-1","w9-north-outer-bank-2","w9-north-bank-end-1","w9-north-bank-end-2"]);
const approach=new Set(["w9-north-lane-17","w9-north-lane-18","w9-north-gutter-10"]);
const rim=new Set(["w9-north-kerb-1","w9-north-verge-1"]);

// The crest of the lawn facing West 6 ends in the middle of the ground
// blend. The DEM is intentionally recessed there, so a vertical skirt
// alone would hang above the parking surface. Complete the grass face
// across the existing walkable ground, keeping the measured crest and
// the underlying heights intact. Sink the free edges into the subgrade.
export function westSixShoulder({f,ring},groundAt,toLngLat) {
  if(f.id!=="w9-north-verge-3" || !f.sections || ring.length!==36 || !f.groundBlend)return [];
  const nodes=[],bands=[];
  for(let i=5;i<=17;i++){
    const a=ring.at(-1-i),b=ring[i],z=f.grade.at(-1-i);
    const length=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(length<.01)return [];
    const end=[...a,z,(a[0]-b[0])/length,(a[1]-b[1])/length];
    const start=nodes.at(-1);
    if(start){
      const n=Math.ceil(Math.hypot(start[0]-a[0],start[1]-a[1])/.48);
      for(let j=1;j<n;j++)nodes.push(start.map((c,k)=>c+(end[k]-c)*j/n));
    }
    nodes.push(end);
  }
  let last;
  for(const t of [0,.12,.25,.4,.58,.76,.92,1.08,1.24]){
    const d=f.groundBlend*t;
    const row=nodes.map(([x,y,z,u,v],i)=>{
      const coords=toLngLat([x+d*u,y+d*v]);
      const edge=Math.min(i,nodes.length-1-i);
      const drop=Math.max(0,(t-.91)*.5,(1-edge/2)*Math.min(t/.18,1)*.57);
      return [coords,d===0?z:groundAt(coords)+.006-drop];
    });
    if(row.some(p=>!Number.isFinite(p[1])))return [];
    if(last){
      const pairs=[...last,...row.slice().reverse()];
      bands.push({type:"surface",sections:true,coords:pairs.map(p=>p[0]),grade:pairs.map(p=>p[1])});
    }
    last=row;
  }
  return bands;
}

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

// Cross sections between the lower fork and the lip of Romance-zaka.
// The bare-earth raster cannot resolve the steep turns on either side
// of the path. An asphalt polygon draped across it climbed the banks.
// Use the toe and crest of each slope; leave the travelled lane open.
function northReturns(out,point) {
  const wing=(id,kind,paving,rows)=>{
    const a=rows.map(r=>r.slice(0,3)),b=rows.map(r=>r.slice(3));
    const strip=(suffix,low,high,kind,paving)=>{
      const pairs=[...low,...high.slice().reverse()];
      out.push({id:"oky-bank-"+id+suffix,name:"北地区の連絡通路脇",type:"surface",
        kind,paving,sections:true,groundBlend:.25,
        coords:pairs.map(([s,v])=>point(s,v)),grade:pairs.map(p=>p[2])});
    };
    // The edging is on the bank side. Keep its reveal out of the lane.
    const edge=a.map(([s,v,h],i)=>{
      const [u,r,z]=b[i],k=Math.min(.19,.19/Math.hypot(u-s,r-v));
      return [s+k*(u-s),v+k*(r-v),h+Math.min(.095,(z-h)*.26)];
    });
    strip("-edge",a,edge,"slab","granite");
    strip("",edge,b,kind,paving);
  };
  wing("west","slab","apronConcrete",[
    [37.61,-3.51,19.89,37.61,-5.42,23.52],
    [38.61,-3.62,19.95,38.67,-5.48,23.25],
    [39.34,-3.83,20.01,39.61,-5.71,22.11],
    [39.88,-4.12,20.2,40.13,-5.85,21.33],
    [40.36,-4.49,20.46,40.73,-6.11,20.77],
    [40.64,-5.06,20.55,40.98,-6.51,20.62]
  ]);
  wing("east","lawn","grass",[
    [37.62,3.54,19.89,37.62,4.94,22.31],
    [38.23,3.4,19.93,39.06,4.94,22.45],
    [38.98,3,19.97,40.45,4.83,22.20],
    [39.54,2.14,20,42.14,3.94,22.01],
    [39.83,1.29,20.03,42.67,3.04,21.91],
    [40.14,.63,20.12,43.11,2.06,21.81],
    [40.56,.03,20.23,43.62,.9,21.69],
    [41.2,-.51,20.32,44.13,-.24,21.57],
    [41.94,-1.21,20.39,44.64,-1.37,21.45],
    [42.76,-2.01,20.53,45.19,-2.57,21.33],
    [43.63,-3.01,20.69,45.71,-3.73,21.21],
    [44.51,-3.99,20.87,45.94,-4.14,21.16]
  ]);
}

export function openNorthPortal(features,toXY,toLngLat) {
  features=stairRecess(features,toXY,toLngLat);
  const cut=features.find(f=>f.id==="oky-rail-passage");
  if(!cut?.sections || cut.coords.length<4)return features;
  const path=cut.coords.map(toXY);
  const midpoint=i=>path[i].map((v,k)=>(v+path[path.length-i-1][k])*.5);
  const [x,y]=midpoint(0), [x1,y1]=midpoint(path.length/2-1);
  const n=Math.hypot(x1-x,y1-y)||1,dx=(x1-x)/n,dy=(y1-y)/n;
  // The visible lining begins 29 cm in from the survey edge. Let the
  // cut bank terminate inside the solid part of the wall.
  const w=Math.hypot(x-path[0][0],y-path[0][1])-.16;
  const side=([a,b])=>(a-x)*dy-(b-y)*dx;
  const along=([a,b])=>(a-x)*dx+(b-y)*dy;
  const parts=[p=>side(p)-w,p=>-side(p)-w,p=>-along(p)];
  // The old curved kerb ends across the new road. Splice only the roads
  // that reach this opening. The section down the middle of the tunnel
  // stays a survey control so its white markings remain visible.
  const splice=cut.terrainOnly && path.length>=6 && cut.grade &&
    features.some(f=>f.id==="oky-rail-lane") &&
    [...approach].every(id=>{
      const f=features.find(q=>q.id===id);
      if(!f?.sections || !f.grade)return false;
      const pts=f.coords.map(toXY);
      return pts.some(p=>along(p)<0)&&pts.some(p=>along(p)>0 && Math.abs(side(p))<w);
    });
  const seam=[];
  const opened=features.flatMap(f=>{
    // The pavement owns the subway lining and its collision shell. The
    // surveyed grade alone is an invisible control, even in detail view.
    if(f.id==="oky-rail-lane")return {...f,portalSection:cut};
    if (!(banks.has(f.id)||splice&&(approach.has(f.id)||rim.has(f.id))) || !f.sections || !f.grade) return f;
    const v=f.coords.map((p,i)=>[...toXY(p),f.grade[i]]);
    if (parts.some(dist=>v.every(p=>dist(p)>=0))) return f;
    const result=[];
    function keep(pts,sections=false) {
      if(pts.length<3) return;
      if(splice && approach.has(f.id))for(const p of pts){
        if(Math.abs(along(p))<.0001 && Math.abs(side(p))<=w)seam.push([side(p),p[2]]);
      }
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
  if(splice && seam.length>1){
    // Retain the exact transverse fall of the approach (including its
    // gutter), then carry each break point to the first level crossfall.
    const start=seam.sort((a,b)=>a[0]-b[0]).filter(([t],i,q)=>!i||t-q[i-1][0]>.0001);
    if(start[0][0]>-w+.001)start.unshift([-w,start[0][1]]);
    if(start.at(-1)[0]<w-.001)start.push([w,start.at(-1)[1]]);
    const endS=along(midpoint(1)),endZ=(cut.grade[1]+cut.grade.at(-2))*.5;
    const point=(s,v)=>toLngLat([x+dx*s+dy*v,y+dy*s-dx*v]);
    opened.push({id:"oky-rail-apron",name:"連絡通路の南すりつけ",type:"surface",kind:"road",
      grade:[...start.map(q=>q[1]),...start.map(()=>endZ)],groundBlend:.16,sections:true,
      paving:"campusAsphalt",pavingBearing:97.7,
      coords:[...start.map(([v])=>point(0,v)),...start.map(([v])=>point(endS,v)).reverse()]});
    opened.find(f=>f.id==="oky-rail-lane").apronEnd=[endS,endZ];
    const rail=features.find(f=>f.id==="oky-land-romance-rail");
    // These returns describe this survey only. If either road moves in
    // the editor, fall back to the new terrain immediately.
    if(Math.abs(n-39.777)<.045 && Math.abs(cut.grade[path.length/2-1]-19.99)<.02 &&
       rail?.coords.some(ll=>Math.hypot(along(toXY(ll))-42.25,side(toXY(ll))-4.04)<.08) &&
       features.some(f=>f.id==="oky-land-portal-fork"))northReturns(opened,point);
  }
  return opened;
}

// A coarse DEM triangle can connect the railway bank to the lane
// *through* the lining. Carry the measured road grade under the wall
// by one terrain cell. Only display tiles need this shoulder. Footing,
// the walkable surface and the rail bed stay surveyed.
export function portalSubgrade(features,toXY) {
  const cut=features.find(f=>f.id==="oky-rail-passage");
  if(!cut?.terrainOnly || !cut.sections || !cut.grade || cut.coords.length<6 ||
      cut.coords.length%2 || cut.grade.length!==cut.coords.length)return null;
  const path=cut.coords.map(toXY),n=path.length/2;
  const mid=i=>path[i].map((u,k)=>(u+path[2*n-1-i][k])*.5);
  const [x,y]=mid(0),[X,Y]=mid(n-1),L=Math.hypot(X-x,Y-y);
  if(L<6)return null;
  const a=(X-x)/L,b=(Y-y)/L;
  const apron=features.some(f=>f.id==="oky-rail-apron"&&f.grade);
  const sections=[];
  for(let i=0;i<n;i++){
    const [p,q]=mid(i),j=2*n-1-i;
    const s=(p-x)*a+(q-y)*b;
    if(i && s<=sections[i-1].s)return null;
    sections.push({s,h:(cut.grade[i]+cut.grade[j])*.5,w:Math.hypot(p-path[i][0],q-path[i][1])});
  }
  const pad=Math.max(...sections.map(k=>k.w))+1.3;
  const box=[Math.min(x,X)-pad,Math.min(y,Y)-pad,Math.max(x,X)+pad,Math.max(y,Y)+pad];
  return {box,burn(px,py,z) {
    const s=(px-x)*a+(py-y)*b;
    if(s<0 || s>=L-2)return z;
    const v=Math.abs((px-x)*b-(py-y)*a);
    if(v>pad)return z;
    let i=1;
    while(i<n-1 && sections[i].s<s)i++;
    const u=sections[i-1],r=sections[i],t=(s-u.s)/(r.s-u.s);
    const edge=u.w+t*(r.w-u.w),h=u.h+t*(r.h-u.h);
    // A textured asphalt apron sits on top of the older terrain-only
    // survey. Clear the interpolated DEM underneath it, easing back up
    // to the flush drain at the first cross section.
    if(apron && s<sections[1].s+.18 && v<edge+.3){
      const k=Math.max(0,Math.min(1,(sections[1].s+.18-s)/.52));
      z=Math.min(z,h-.155*k);
    }
    if(v<edge-.86 || v>edge+1.21 || z<=h)return z;
    const k=Math.min(1,(edge+1.21-v)/.4,s/.8,(L-2-s)/.8);
    return z+(h-z)*k;
  }};
}
