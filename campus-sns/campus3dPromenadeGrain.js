// Generate repeatable material samples, in straight-alpha RGBA. No camera
// imagery, terrain screenshots, or colour sampled from orthophotos. Black
// grain absorbs the underlying colour and pale grain picks up the skylight.
const widths={
  deckComposite:512, deckTimber:512, rootBed:256, roughStone:256,
  apronConcrete:256, grass:256, groundcover:256, lawnPatches:128, westGrass:256,
  aggregate:256, asphalt:256,
};
export const grainSize=name=>Object.hasOwn(widths,name) ? widths[name] : 0;
export const grainNames=Object.keys(widths);
const smooth=u=>u*u*(3-2*u);
const clip=u=>Math.max(0,Math.min(1,u));
const tau=2*Math.PI;
function field(random,nx,ny=nx) {
  const v=Float32Array.from({length:nx*ny},()=>random()-.5);
  return (s,t)=>{
    const x=s*nx, y=t*ny;
    const i=Math.floor(x), j=Math.floor(y);
    const a=(i+nx)%nx, b=(a+1)%nx, c=((j+ny)%ny)*nx, d=(c+nx)%(ny*nx);
    const u=smooth(x-i), w=smooth(y-j);
    return (v[a+c]*(1-u)+v[b+c]*u)*(1-w)+(v[a+d]*(1-u)+v[b+d]*u)*w;
  };
}
function plank(resin,noise,random) {
  const grain=noise(6,232), long=noise(2,86), knots=noise(6,34), wear=noise(53,141);
  const tones=Array.from({length:12},()=>random()-.5);
  const length=resin?2.88:3.12, pitch=resin?.14:.12;
  return (u,v)=>{
    const course=v*12, board=Math.floor(course), y=course-board;
    const fibre=v+(resin?0:.0047*knots(u,v)+.0019*long(u,v));
    const tooth=Math.sin(tau*(course*(resin?17:9)+.13*grain(u,fibre)));
    let light=(resin?14:31)*tones[board]+(resin?7:25)*grain(u,fibre)+
      (resin?5:19)*long(u,fibre)+(resin?9:13)*wear(u,v)+tooth*2.8+(random()-.5)*15;
    // The photographs show paired, recessed metal fasteners along a common
    // support. Countersink and rim have different radii. Wood joints stagger.
    const dx=Math.abs(((u*4+.5)%1)-.5)*length*.25;
    const dy=Math.abs((y%.5)-.25)*pitch;
    if(dx<.014 && dy<.014){
      const r=Math.hypot(dx,dy);
      light+=-83*clip((.010-r)*400)+57*clip((.0062-r)*530)
        -39*clip((.0031-r)*680)+17*clip(1-480*Math.abs(r-.010));
    }
    const end=Math.abs((u+(resin?.5:(board%4)*.25))%1-.5)*length;
    const joint=Math.min(y,1-y)*pitch;
    const gap=clip((.0041-joint)*480);
    light-=gap*(resin?79:115)+clip((.0033-end)*340)*46;
    if (y<.063 || y>.937) light+=14*(1-gap)*(y>.5?1:-.45);
    return light;
  };
}

function earth(name,noise,random){
  const lawn=name==="grass",leaf=name==="groundcover",soil=name==="rootBed";
  const worn=name==="lawnPatches",aggregate=name==="aggregate";
  const asphalt=name==="asphalt",stone=name==="roughStone";
  const broad=noise(4), patches=noise(17), specks=noise(80), blades=noise(171,105);
  return (u,v)=>{
    const l=broad(u,v), m=patches(u,v);
    if(worn)return 34*l+22*m+11*specks(u,v);
    const n=specks(u,v),grain=random()-.5;
    if(lawn||leaf){
      const point=blades(u+.025*l,v+.018*m);
      return 27*l+28*m+35*n+(leaf?68:42)*point+(leaf?65:54)*grain;
    }
    if(soil){
      const flake=blades(u,v);
      return 28*l+39*m+62*n+45*grain+(flake>.25?32:0)-(flake<-.28?27:0);
    }
    if(asphalt||aggregate)
      return 18*l+16*m+28*n+grain*(asphalt?48:34)+(grain>.456?31:grain<-.458?-22:0);
    return (stone?32:17)*l+21*m+31*n+(stone?37:28)*grain+(grain>.47?22:0);
  };
}

// Mixed cool clover patches, clipped grass, dry stalks and dark gaps in
// the sward. Periodic fields keep the clusters continuous across tiles.
function westGrass(pixels,size,noise,random) {
  const patch=noise(9,13),tuft=noise(44,67),tip=noise(157,127),dry=noise(74,45);
  const tones=[[47,55,38],[89,74,49],[62,125,54],[112,172,95],
    [174,203,113],[226,189,123],[240,216,162],[246,238,201]];
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=(x+.5)/size,v=(y+.5)/size,s=(y*size+x)*4;
    const a=patch(u,v),t=tuft(u,v),stem=tip(u+.02*t,v+.03*a);
    const wear=dry(u,v)+a*.82-t*.54;
    const l=.37*t+.32*stem+.11*a+.56*(random()-.5);
    const k=l<-.237 ? (wear>.015?1:0) : l>.327 ? 7 :
      wear>.21 ? (l>.079?6:5) : l<-.09 ? 2 : l>.05 ? 4 : 3;
    const [r,g,b]=tones[k];
    pixels[s]=r;pixels[s+1]=g;pixels[s+2]=b;
    pixels[s+3]=4*Math.min(48,Math.round(9+Math.abs(l)*61+random()*7));
  }
}

export function fillGrain(name,pixels){
  const size=grainSize(name);
  if(!size || pixels.length!==size*size*4)throw new RangeError("Unexpected paving sample dimensions");
  let seed=3523;
  for(const ch of name)seed=Math.imul(seed,31)+ch.charCodeAt(0);
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const noise=(nx,ny)=>field(random,nx,ny);
  if(name==="westGrass")return westGrass(pixels,size,noise,random);
  const level=name==="deckComposite" || name==="deckTimber" ?
    plank(name==="deckComposite",noise,random) : earth(name,noise,random);
  const plant=name==="grass" || name==="groundcover" || name==="lawnPatches";
  const wood=name==="rootBed" || name==="deckTimber";
  const hi=plant?[201,213,132]:wood?[205,183,152]:[231,228,221];
  const lo=plant?[43,58,25]:wood?[29,22,17]:[26,26,29];
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const index=(y*size+x)*4;
    const shade=level((x+.5)/size,(y+.5)/size), c=shade<0?lo:hi;
    pixels[index]=c[0];pixels[index+1]=c[1];pixels[index+2]=c[2];
    pixels[index+3]=4*Math.min(54,Math.round(Math.abs(shade)*(shade<0?2.1:2.35)*.25));
  }
}
