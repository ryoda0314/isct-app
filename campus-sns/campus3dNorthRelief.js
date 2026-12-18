// Laser terrain (1 m grid), with feathered margins into the original GSI
// surface. Applied below edited terraces, entrances, slopes and dig volumes.
import relief from "../public/map-3d/ookayama-relief.json" with {type:"json"};
const [west,south,east,north]=relief.bounds;
const width=east-west+1;
let samples;
function decode() {
  const data=atob(relief.delta);
  const out=new Uint8Array(data.length);
  for(let row=0;row<data.length;row+=width){
    let h=0;
    for(let x=0;x<width;x++)out[row+x]=h=(h+data.charCodeAt(row+x))&255;
  }
  return out;
}
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{const k=clamp(x);return k*k*(3-2*k);};

function margin(x,y) {
  if(x<=west || x>=east || y<=south || y>=north) return 0;
  // Protect the surveyed sports field, the West 6 service yard and the
  // underground station's lip while following the open railway cutting.
  const edge=85+28*clamp((x+365)/99)+17*clamp((x+235)/56)+45*clamp((x+179)/118);
  if (y<=edge) return 0;
  const fringe=-53+99*clamp((y-211)/42);
  if(x>=fringe) return 0;
  return smooth(Math.min(x-west,fringe-x,north-y,y-edge)/14);
}
export function northernSurface(x,y,previous) {
  const k=margin(x,y);
  if (!k)return previous;
  samples ||= decode();
  const px=x-west, py=y-south, ix=Math.floor(px), iy=Math.floor(py);
  const t=px-ix, w=py-iy, i=iy*width+ix;
  const a=samples[i]*(1-t)+samples[i+1]*t;
  const b=samples[i+width]*(1-t)+samples[i+width+1]*t;
  const h=relief.base+(a*(1-w)+b*w)*relief.unit;
  return previous+(h-previous)*k;
}

export const northRelief={box:relief.bounds,burn:northernSurface};

// Small directional relief layer for the north, where the old low-resolution
// hillshade lies below the path and lawn paint. One shared 1 m stencil per
// solar angle. Tiles read the stencil with bilinear filtering.
export function slopeLight([eastLight,southLight,upLight]) {
  const height=north-south+1;
  const c=typeof OffscreenCanvas==="function"?new OffscreenCanvas(width,height):document.createElement("canvas");
  c.width=width;c.height=height;
  const ctx=c.getContext("2d");
  const plane=ctx.createImageData(width,height),pixels=plane.data;
  samples ||= decode();
  for(let row=1;row<height-1;row++) {
    const y=south+row;
    for(let col=1;col<width-1;col++) {
      const x=west+col,edge=margin(x,y);
      if(!edge)continue;
      const i=row*width+col,j=((height-1-row)*width+col)*4;
      const a=relief.unit*(samples[i+1]-samples[i-1])*.5;
      const b=relief.unit*(samples[i+width]-samples[i-width])*.5;
      const ds=(upLight-eastLight*a+southLight*b)/Math.sqrt(1+a*a+b*b)-upLight;
      const warm=ds>0;
      pixels[j]=warm?253:32;pixels[j+1]=warm?236:43;pixels[j+2]=warm?201:51;
      pixels[j+3]=Math.min(183,Math.abs(ds)*296)*edge;
    }
  }
  ctx.putImageData(plane,0,0);
  return {canvas:c,left:west-.5,top:north+.5,width,height};
}
