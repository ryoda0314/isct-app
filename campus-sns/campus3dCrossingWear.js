// The field of view at an ordinary walking height resolves the cracks in
// IMG_1549 192.045, 199.923, 201.892 and S__47104042. Their individual
// paths are estimated. The camera and zoom never enter the random seed.
// Work in the paving tile's metric frame (+Y south), once per outline.
const randomSource = seed => () => ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

function makeStrip(rings,metres,kind,seed) {
  const path=new Path2D();
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  const first=rings[0].map(metres);
  for(const [i,ring] of rings.entries()){
    for(const [j,[x,y]] of (i?ring.map(metres):first).entries()){
      if(j)path.lineTo(x,y);else path.moveTo(x,y);
      if(!i){
        x0=Math.min(x0,x);x1=Math.max(x1,x);
        y0=Math.min(y0,y);y1=Math.max(y1,y);
      }
    }
    path.closePath();
  }
  const strip={x0,y0,x1,y1,path,kind};
  if(kind!=="white")return strip;
  // crossingFinish emits both long edges in opposite order. Use their
  // midpoints to recover the local axis even beside a utility cover.
  const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const end=(first.length-1)/2;
  const a=mid(first[0],first.at(-2)),b=mid(first[end-1],first[end]);
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(length<.122)return strip;
  const u=(b[0]-a[0])/length,v=(b[1]-a[1])/length;
  const rng=randomSource(seed),point=(s,t)=>[a[0]+s*u-t*v,a[1]+s*v+t*u];
  const cracks=new Path2D(),hair=new Path2D();
  // Short staggered fractures have a few branches. Keep the same path
  // at either side of a tile seam, including on the long diagonal bars.
  for(let s=.048+.2*rng();s<length;s+=.099+.338*rng()) {
    const main=rng()<.34 ? cracks : hair;
    const drift=rng()*.019-.0095,cut=rng()<.62;
    let x=s, t=cut ? rng()*.29-.17 : -.243;
    main.moveTo(...point(x,t));
    while(t<.24){
      x+=drift+(rng()-.5)*.024;
      t+=.008+rng()*.03;
      main.lineTo(...point(x,t));
      if(rng()<.104) {
        const step=rng()<.5 ? -.017 : .017;
        let u0=x,v0=t;
        hair.moveTo(...point(x,t));
        const count=3+rng()*12;
        for(let k=0;k<count;k++){
          u0+=step*(.41+rng());
          v0+=(rng()-.5)*.033;
          hair.lineTo(...point(u0,v0));
        }
        if(main===hair)hair.moveTo(...point(x,t));
      }
    }
  }
  return {...strip,cracks,hair};
}

// Alpha here is the fraction of asphalt cleared to reveal the coloured
// vector fill underneath. The grain is independent of the light cycle.
function grain(canvas,strong) {
  const n=192,c=canvas(n),ctx=c.getContext("2d"),data=ctx.createImageData(n,n);
  const rng=randomSource(54563);
  for(let i=3;i<data.data.length;i+=4){
    const n=rng();
    data.data[i]=strong ? n<.028 ? 17 : 225+30*rng() : n<.47 ? 0 : 85+170*rng();
  }
  ctx.putImageData(data,0,0);
  return c;
}

export function crossingWear(features,metres,canvas) {
  const strips=[];
  for(const {geometry,properties} of features){
    const polygons=geometry.type==="Polygon" ? [geometry.coordinates] : geometry.coordinates;
    for(const rings of polygons)strips.push(makeStrip(rings,metres,properties.junctionStripe,131+strips.length*179));
  }
  const grains=[];
  return (ctx,left,top,right,bottom,scale)=>{
    // Avoid pattern setup and state changes for unrelated campus tiles.
    const visible=strips.filter(s=>s.x0<=right && s.x1>=left && s.y0<=bottom && s.y1>=top);
    if(!visible.length)return;
    const patterns=[];
    ctx.save();
    for(const {path,kind,cracks,hair} of visible){
      const ink=kind==="white" ? 1 : 0;
      ctx.globalCompositeOperation="destination-out";
      if(scale>=32){
        if(!patterns[ink]){
          const image=grains[ink] ||= grain(canvas,ink);
          const p=ctx.createPattern(image,"repeat");
          const step=ink ? .009 : .014;
          p.setTransform(new DOMMatrix([step,0,0,step,0,0]));
          patterns[ink]=p;
        }
        ctx.fillStyle=patterns[ink];
        ctx.globalAlpha=ink || kind==="edge" ? 1 : .77;
      }else{
        ctx.fillStyle="#000";
        ctx.globalAlpha=ink ? .924 : kind==="edge" ? .4 : .29;
      }
      ctx.fill(path,"evenodd");
      if(!cracks || scale<32)continue;
      ctx.save();
      ctx.clip(path,"evenodd");
      ctx.globalCompositeOperation="source-over";
      ctx.strokeStyle="#474958";
      ctx.lineWidth=.009;
      ctx.globalAlpha=.8;
      ctx.stroke(cracks);
      ctx.lineWidth=.005;
      ctx.globalAlpha=.71;
      ctx.stroke(hair);
      ctx.restore();
    }
    ctx.restore();
  };
}
