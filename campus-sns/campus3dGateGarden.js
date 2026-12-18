// Taki Plaza, east of the outdoor stairs. IMG_0382 26.07–35.60 s and
// IMG_0406 56.47–74.40 s. Coordinates denote the actual outside edge,
// not the centreline of a wall. The side under the cantilever is inferred.
export const cafeBed=[
  [116.55,170.55],[117.14,169.82],[117.57,169.79],[120.36,171.04],
  [120.81,171.39],[121.23,174.16],[121.81,178.48],[122.20,182.08],
  [122.43,183.96],[122.37,184.34],[122.14,184.53],[121.78,184.46],
  [120.22,183.84],[119.34,183.39],[118.93,183.14],[119.38,182.52],
  [118.45,181.82],[119.11,180.67],[117.86,179.78],[116.73,173.18]
];

// Tiny pale flower clusters along the front and a few arching blades at
// the end. Distribution, species and the duration of flowering are estimates.
// All geometry shares the existing shrub batch. No upright cards.
export function cafeBorder(m,ring,heightAt,rnd,{bed,shoot,shrub}) {
  const ease=t=>Math.min(1,Math.max(0,t));
  // The clipped line rolls down towards the outer corner. 09LD4656 has a
  // 0.63–0.74 m crest by the wall and much lower returns facing the steps.
  const bottom=p=>heightAt(p)-.098*ease((p[1]-181.45)/2.9)
    -.18*ease((119.37-p[0])/1.38)*ease((p[1]-176.1)/2.9);
  const top=bed(m,ring,bottom,.814,.715,rnd,true,.70);
  m.part(shrub);
  const put=(p,n,level,bloom=0,blade=0)=>m.vert(p,p[2],n,[level,bloom,blade,1]);
  const emit=(x,y,a,r,h)=>[x+r*Math.cos(a),y+r*Math.sin(a),h];
  const normal=a=>[.6*Math.cos(a),.6*Math.sin(a),.8];
  const pos=(x,y)=>top([x,y]);
  // Small branches growing out from the clipped faces. The top surface
  // alone leaves the vertical face almost bare in a walking view.
  for(let i=1;i<13;i++){
    const [x,y]=ring[i], dx=ring[i+1][0]-x,dy=ring[i+1][1]-y;
    const outward=Math.atan2(-dx,dy),n=Math.ceil(Math.hypot(dx,dy)/.076);
    for(let j=0;j<n;j++){
      const t=(j+.14+.72*rnd())/n;
      const [u,v]=emit(x+dx*t,y+dy*t,outward,-.044-.048*rnd(),0);
      const ground=heightAt([u,v]),h=Math.max(.513,pos(u,v)-ground);
      if(!Number.isFinite(h))continue;
      for(let k=0;k<7;k++){
        const level=(k+.17+rnd()*.63)/7;
        const az=outward+1.59*(rnd()-.5),size=.149+.132*rnd();
        shoot(m,[u,v,ground+level*h],az,.164+.49*level+.27*rnd(),size,
          .154+.135*rnd(),.62+.36*level+.34*rnd(),rnd);
      }
    }
  }
  // Three runs of pale flowering shoots reach the front lip and a
  // smaller one wraps around the end. 64.267 / 66 / 67.933 / 69.867 s.
  for(const [x,y,w,r] of [[121.67,176.78,.117,.27],[122.06,180.68,.162,.61],
    [122.19,181.87,.153,.43],[122.12,184.28,.205,.18]]) {
    for(let i=0;i<31;i++) {
      const a=i*2.4,spread=Math.sqrt(rnd());
      const u=x+w*spread*Math.cos(a),v=y+r*spread*Math.sin(a);
      const high=pos(u,v)+.083+.145*rnd();
      if(!Number.isFinite(high))continue;
      const tilt=y>184 ? 1.2 : -.17;
      const base=emit(u,v,tilt,-.126,high-.198);
      shoot(m,base,tilt+.57*(rnd()-.5),.86,.264,.256,.975,rnd);
      // Short racemes from the top of the shoot.
      for(let j=0;j<6;j++) {
        const az=a+j*2.33;
        const end=emit(u,v,tilt,.013*j,high-.03*j);
        const p=emit(end[0],end[1],az,.041*rnd(),end[2]);
        const n=normal(az);
        const rad=.016+.013*rnd();
        for(let k=0;k<4;k++) {
          const th=az+k*Math.PI*.5;
          put(p,n,.63,.55);
          put(emit(p[0],p[1],th-.46,rad,p[2]+.009),n,1,1);
          put(emit(p[0],p[1],th+.46,rad,p[2]+.014),n,.91,.96);
        }
      }
    }
  }
  function blades(x,y,reach,h,low=false) {
    if(!Number.isFinite(h))return;
    for(let j=0;j<(low?14:27);j++) {
      const a=j*2.4+.32*rnd(), w=low?.009+.012*rnd():.008+.009*rnd();
      const c=Math.cos(a),s=Math.sin(a);
      const size=reach*(.58+.48*rnd());
      const bend=low ? .84+.99*rnd() : j<6 ? .54+.43*rnd() : 1.32+.787*rnd();
      const height=t=>h+size*t*(1.48-bend*t);
      let prev;
      for(let i=0;i<=5;i++){
        const t=i/5, width=w*(1-t*t)*(low?.5+.81*Math.sin(Math.PI*t):1);
        const r=t*size*(.11+.47*t);
        const z=height(t),xx=x+c*r,yy=y+s*r;
        const slope=1.48-2*bend*t,flat=.11+.94*t;
        const unit=1/Math.hypot(slope,flat);
        const n=[-c*slope*unit,-s*slope*unit,flat*unit];
        const next=[-1,1].map(side=>[[xx-s*width*side,yy+c*width*side,z],n,.77+t*.23,0,
          (low?.51:.85)+.15*side]);
        if(prev)for(const v of [prev[0],next[0],prev[1],prev[1],next[0],next[1]])put(...v);
        prev=next;
      }
    }
  }
  for(const [x,y,reach] of [[121.75,179.72,.65],[122.23,182.58,.83],[121.55,182.86,.95],
    [121.78,183.48,.54],[122.26,184.17,.42],[122.03,184.46,.38]]) {
    blades(x,y,reach,pos(x,y)-(y>184?.28:.025));
  }
  // The short, broader leaves at the foot of the curved return are
  // visible from both sides (67.933 and 69.867 s). They grow outwards.
  for(let i=0;i<17;i++){
    const a=-.17+i*.146, x=122.064+.413*Math.cos(a), y=184.068+.483*Math.sin(a);
    const z=heightAt([x,y]);
    blades(x,y,.21+.17*rnd(),z+.16+.076*rnd(),true);
  }
}

// IMG_0382 26–34/44–48 s, IMG_0406 72–88 s. The low evergreen
// mat, stalks and seed heads have different profiles. Sample the exposed
// strips of the existing inclined roof. Never plant through a higher tread.
// 09LD4656: median returns above each panel in four zones from front
// to back (exclude the outer 8% at both ends), followed by the 88th
// percentile for the whole strip. Dimensions and keys in centimetres.
// Paired panels share a rounded profile. Cap high returns near metalwork.
const profiles={
  83:[29,38,59,75,94],129:[42,46,49,63,63],175:[40,49,65,87,93],
  221:[47,52,61,77,76],268:[50,79,96,108,107],314:[50,49,55,63,69],
  360:[47,51,58,64,64],410:[45,52,61,71,74],459:[41,47,51,53,60],
  509:[40,46,56,65,80],559:[41,46,51,60,66],609:[37,42,46,55,60],
  659:[35,40,43,62,65],708:[35,41,47,56,89],758:[39,49,60,68,69],
  808:[33,40,53,63,64],857:[26,35,37,53,58],907:[24,30,33,40,51],
  957:[18,28,32,47,58],1007:[17,26,31,36,40],1057:[19,32,55,74,79],
  1106:[13,23,25,27,49],1156:[12,15,19,22,42],1206:[2,14,17,18,19],1256:[0,12,20,22,22]
};

// The editor's low planting is bounded separately. In the surveyed 3D
// scene the taller growth behind the mesh projects above its top rail
// (IMG_0406 72.467 / 74.333 / 82.333 s), then breaks into pale grass
// visible from the stair end (89.267 s). Heights are estimates above
// the substrate. Neither the foliage count nor individual stalks are
// observations. Keep open treads, structure and the flight free of plants.
const autumnBands={
  83:[1.29,1.66,.25],129:[1.26,1.69,.35],175:[1.18,1.81,.46],
  221:[1.14,1.71,.62],268:[1.19,1.85,.53],314:[1.04,1.51,.55],
  360:[.94,1.46,.58],410:[.86,1.39,.5],459:[.82,1.31,.55],
  509:[.83,1.23,.4],559:[.81,1.25,.45],609:[.84,1.28,.54],
  659:[.72,1.08,.47],708:[.73,1.12,.38],758:[.72,1.05,.49],
};
function perennials(m,b,panels,higher,heightAt,rnd,part,shoot,distToRing) {
  const band=autumnBands[Math.round(b.top*100)];
  if(!band)return;
  const [a,u,v,d]=b.ring;
  const length=Math.hypot(u[0]-a[0],u[1]-a[1]);
  const count=Math.ceil(length/(b.top<3.61?.191:.248));
  const tx=(u[0]-a[0])/length,ty=(u[1]-a[1])/length;
  const clearance=q=>{
    if(panels.at(q)!==b)return 0;
    let space=distToRing(...q,b.ring);
    for(const other of higher)space=Math.min(space,distToRing(...q,other.ring));
    return space;
  };
  const draw=(pts,n,c)=>{for(const p of pts)m.vert(p,p[2],n,c);};
  for(let i=0;i<count;i++){
    const e=(i+.28+.44*rnd())/count;
    const at=t=>a.map((x,k)=>(x+(u[k]-x)*e)*(1-t)+(d[k]+(v[k]-d[k])*e)*t);
    // Find the exposed part of this cross section. The next deck often
    // covers the rear quarter of the planting and the bed tapers at its ends.
    let p,margin=0;
    for(let step=1;step<=7;step++){
      const q=at(step/9);
      const space=clearance(q);
      if(space>margin){p=q;margin=space;}
    }
    if(margin<.09)continue;
    const base=heightAt(p);
    if(!Number.isFinite(base))continue;
    m.base=base;
    // IMG_0406 82.33 / 89.27 s. Low, trailing leaves near the first
    // corner show through below clumps of taller pale grass one tier up.
    const along=e*length;
    const mound=.5+.25*Math.sin(1.7*along+1.24*b.top)+.25*Math.cos(4.6*along-2.03*b.top);
    const bank=b.top===1.29 ? 1-.71*Math.max(0,Math.min(1,(e-.568)*5.5)) : 1;
    const mass=band[0]*(.54+.55*mound)*(.92+.19*rnd())*bank;
    const grassy=rnd()<band[2]+.32*Math.sin(2.77*along+3.19*b.top);
    const floret=band[1]*(.54+.52*mound)*(.88+.20*rnd())*bank;
    const reach=Math.min(margin-.024,.31),az=6.283*rnd();
    const near=(a,r,h)=>[p[0]+r*Math.cos(a),p[1]+r*Math.sin(a),base+h];
    const top=mass*(grassy?.72:.88);
    // An irregular ring of leaf-bearing stems around each woody core.
    // Darker undersides close off the space below the foliage.
    const sides=6,values=[];
    m.part(part.thicket,rnd());
    const lime=rnd()*.18+.19*mound;
    for(let j=0;j<sides;j++){
      const angle=az+j*2*Math.PI/sides;
      const radius=reach*(.47+.24*rnd());
      values.push([near(angle,radius*.6,.21),near(angle,radius,top*(.62+.24*rnd())),
        near(angle,radius*.55,top*(.9+.2*rnd()))]);
    }
    const tip=near(az,.027,top*1.03);
    for(let j=0;j<sides;j++){
      const angle=az+(j+.5)*2*Math.PI/sides;
      const [a0,a1,a2]=values[j],[b0,b1,b2]=values[(j+1)%sides];
      const c=Math.cos(angle),s=Math.sin(angle);
      const light=.79+.26*rnd(),f=lime*light;
      draw([a0,b0,a1,b0,b1,a1],[c,s,.07],[.29+.55*f,.367+.57*f,.146+.29*f,1]);
      draw([a1,b1,a2,b1,b2,a2],[.86*c,.86*s,.51],[.375+.81*f,.546+.61*f,.21+.39*f,1]);
      draw([a2,b2,tip],[.38*c,.38*s,.92],[.511+.85*f,.635+.71*f,.214+.46*f,1]);
    }
    const size=Math.min(.258,margin*.569);
    for(let j=0;j<(grassy?13:21);j++){
      const a=az+j*2.39996;
      const root=near(a,reach*(.4+.102*rnd()),top*(.39+.63*rnd()));
      shoot(m,root,a,.08+1.4*rnd(),size,size*(.93+.46*rnd()),1.34+.51*rnd(),rnd);
    }
    // The tuft forks on either side of the stem and bends back towards
    // the stair. Straw-coloured panicles appear in late summer and autumn.
    // The deep narrow troughs leave more room along the row. Trace
    // both directions before allowing blades to fan out over the bed.
    const lateral=sign=>{
      let room=0;
      for(let k=1;k<=4;k++){
        const step=k*.09*sign;
        if(clearance([p[0]+step*tx,p[1]+step*ty])<.052+.52*reach)break;
        room=step;
      }
      return room;
    };
    const front=lateral(1),back=lateral(-1);
    for(let j=0;j<(grassy?20:8);j++){
      const angle=az+2.39996*j, c=Math.cos(angle),s=Math.sin(angle);
      const lateralCos=c*tx+s*ty;
      const drift=Math.abs(lateralCos)*(lateralCos>0?front:back);
      const w=.0038+.006*rnd(),r=reach*(.62+.35*rnd());
      const h=grassy?floret*(.53+.45*rnd()):mass*(.64+.39*rnd());
      const arc=(t,z)=>{
        const v=near(angle,r*t*(drift?.52:.9),z);
        v[0]+=drift*tx*t;v[1]+=drift*ty*t;
        return v;
      };
      const root=near(angle,reach*.29,top*.47),knee=arc(.46,h*.88);
      const end=arc(1,h*(.54+.38*rnd()));
      const shift=(p,w)=>[p[0]-s*w,p[1]+c*w,p[2]];
      const a0=shift(root,-w),b0=shift(root,w),a1=shift(knee,-w*.7),b1=shift(knee,w*.7);
      const n=[-.72*c,-.72*s,.69],fresh=.33+.327*rnd()+.076*mound;
      const color=grassy && j%4===2 ? [.827,.766,.539,1] : [fresh,.17+.83*fresh,.139+.47*fresh,1];
      m.part(part.herb,rnd());
      draw([a0,a1,b0,b0,a1,b1,a1,end,b1],n,color);
      if(j>2 || (!grassy && rnd()>.143)) continue;
      const high=arc(.868,Math.max(mass,floret*(.82+.22*rnd())));
      const plume=Math.min(1,(high[2]-base)*1.42);
      const mid=arc(.632,high[2]-base-.148*plume);
      const left=shift(mid,-.009),right=shift(mid,.009);
      const foot=arc(.564,high[2]-base-.25*plume);
      const d0=shift(root,-.003),d1=shift(root,.003);
      m.part(part.panicle,rnd());
      draw([d0,d1,mid,foot,left,right,left,high,right],n,[.898,.831,.623,1]);
      for(let k=0;k<5;k++){
        const root=arc(.604+.044*k,foot[2]-base+.032*k*plume);
        const side=k%2?-1:1;
        const tip=shift(arc(.839,root[2]-base+(.054+.048*rnd())*plume),side*(.013+.026*rnd()));
        draw([shift(root,-.004),tip,shift(root,.004)],n,[.968,.928,.797,1]);
      }
    }
  }
}

export function roofMeadow(m,b,panels,heightAt,rnd,{cover,shoot,part,distToRing,tall}) {
  const profile=profiles[Math.round(b.top*100)];
  if(!profile || b.ring.length!==4)return false;
  const [a,u,v,d]=b.ring;
  const ux=u[0]-a[0],uy=u[1]-a[1],area=ux*(d[1]-a[1])-uy*(d[0]-a[0]);
  if(Math.abs(area)<.01)return false;
  const upper=profile[4]/100;
  const depthAt=p=>{
    const t=((p[1]-a[1])*ux-(p[0]-a[0])*uy)/area;
    const k=Math.max(0,Math.min(3,4*t-.5)),i=Math.min(2,Math.floor(k));
    const rise=(profile[i]+(profile[i+1]-profile[i])*(k-i))/100;
    return Math.max(.145,Math.min(.608,rise));
  };
  // Allow the low shrubs to fill the back behind the tread. Only the
  // grass and its flower heads interrupt the skyline above this cover.
  const topAt=cover(m,b.ring,heightAt,.421,.835,depthAt);
  const higher=panels.list.filter(q=>q.top>b.top && q.box[0]<=b.box[2] &&
    q.box[2]>=b.box[0] && q.box[1]<=b.box[3] && q.box[3]>=b.box[1]);
  const rows=Math.max(1,Math.round(Math.hypot(a[0]-d[0],a[1]-d[1])/.332));
  const cols=Math.max(1,Math.round(Math.hypot(u[0]-a[0],u[1]-a[1])/.367));
  const radial=(p,c,s,r,h)=>[p[0]+c*r,p[1]+s*r,p[2]+h];
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const e=(i+.16+.68*rnd())/cols,t=(j+.16+.68*rnd())/rows;
    const p=a.map((x,k)=>(x+(u[k]-x)*e)*(1-t)+(d[k]+(v[k]-d[k])*e)*t);
    if(panels.at(p)!==b)continue;
    let margin=distToRing(...p,b.ring);
    for(const other of higher)margin=Math.min(margin,distToRing(...p,other.ring));
    if(margin<.073)continue;
    const base=heightAt(p),z=topAt(p);
    if(!Number.isFinite(base+z))continue;
    const az=6.283*rnd(), variation=.5+.5*Math.sin(.81*p[0]+.93*p[1]+.41*b.top);
    // Some of the highest laser returns belong to metalwork. Constrain
    // the entire tuft, including its tips, to the roof planting envelope.
    const root=[...p,Math.max(base+.064,z-.079)];
    const room=base+.689-root[2];
    const peak=Math.min(.687,Math.max(upper,depthAt(p)+.143)+.081*variation);
    const h=Math.min(room/1.25,Math.max(.151,base+peak-root[2])*(.62+.47*rnd()));
    for(let n=0;n<3;n++){
      const tilt=.8+.75*rnd(),angle=az+n*2.3999;
      const size=Math.min(margin*.83,.23+.095*rnd(),room*.86);
      shoot(m,root,angle,tilt,size,Math.min(size,h*.72),.87+.43*rnd(),rnd);
    }
    if(rnd()<.24-.15*variation)continue;
    // An upright tuft has arched, tapering blades, not circular clumps.
    // The grass uses the seasonal colour and wind carried by herb vertices.
    m.base=base;
    m.part(part.herb,rnd());
    for(let k=0;k<4;k++) {
      const angle=az+2.39996*k,c=Math.cos(angle),s=Math.sin(angle);
      const length=h*(.78+.38*rnd()),spread=Math.min(margin-.056,length*(.17+.67*rnd()));
      const w=.011+.014*rnd(),b0=radial(root,c,s,.034,0);
      const mid=radial(b0,c,s,spread*.27,length*.76);
      const tip=radial(b0,c,s,spread,length*(.69+.38*rnd()));
      const a0=radial(b0,-s,c,-w,0),b1=radial(b0,-s,c,w,0);
      const a1=radial(mid,-s,c,-w*.85,0),b2=radial(mid,-s,c,w*.85,0);
      const n=[-.759*c,-.759*s,.65],fresh=.31+.22*rnd()+.08*variation;
      const green=[fresh,.157+fresh*.83,.132+.29*fresh,1];
      for(const x of [a0,a1,b1,b1,a1,b2,a1,tip,b2])m.vert(x,x[2],n,green);
    }
    if(rnd()<.22 && upper>.45){
      // Seed heads sit just above a subset of the taller tufts.
      const c=Math.cos(az),s=Math.sin(az),tip=radial(root,c,s,Math.min(margin-.022,.18),h*1.24);
      const left=radial(tip,-s,c,-.018,-.109),right=radial(tip,-s,c,.018,-.105);
      const n=[.6*c,.6*s,.8];
      m.part(part.panicle,rnd());
      for(const x of [root,left,right,left,tip,right])m.vert(x,x[2],n,[.805,.735,.479,1]);
    }
  }
  if(tall)perennials(m,b,panels,higher,heightAt,tall,part,shoot,distToRing);
  return true;
}
