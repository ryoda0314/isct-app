// Light scattered by the modelled fixtures. A small planar atlas costs
// one filtered lookup near a light, regardless of the number of fixtures.
// RGB holds irradiance, A is the height of the bulb (metres / 64).
import { toLngLat } from "./campus3dFeatures.js";

const span = 1024, west = -610, north = 506;
const clamp = x => Math.min(1, Math.max(0, x));

export function eveningLight(env) {
  const level = clamp((1 - env.sun.elevation) / 7);
  const hour = ((Number(env.date) / 3600000 + 9) % 24 + 24) % 24;
  // A visual time cue, independent of real room occupancy.
  const late = Number.isFinite(hour) ? clamp((hour < 7 ? hour + 24 : hour) / 4 - 5.25) : 0;
  const dark = level * level * (3 - 2 * level);
  return [dark, dark * (1 - late * .72)];
}

export function fixtureLights(lamps, groundAt) {
  const pts = [];
  for (const l of lamps) {
    if (!l.fixed) continue;
    const z = groundAt(l.ref || toLngLat([l.x,l.y])) + l.h;
    if (Number.isFinite(z)) pts.push({
      x: l.hx - west, y: north - l.hy, z,
      color: l.rgb, power: l.alpha * 1.21, reach: l.r * 1.55,
    });
  }
  return pts;
}

export function lightPixels(pts, size) {
  const out = new Uint8ClampedArray(size * size * 4);
  const scale = size / span;
  for (const {x,y,z,color,power,reach} of pts) {
    const i0 = Math.max(0, Math.floor((x-reach)*scale));
    const j0 = Math.max(0, Math.floor((y-reach)*scale));
    const i1 = Math.min(size, Math.ceil((x+reach)*scale));
    const j1 = Math.min(size, Math.ceil((y+reach)*scale));
    for (let j=j0;j<j1;j++) for (let i=i0;i<i1;i++) {
      const dx=(i+.5)/scale-x, dy=(j+.5)/scale-y;
      const r2=(dx*dx+dy*dy)/(reach*reach);
      if (r2>=1) continue;
      const k=power*(1-r2)**2/(1+7.3*r2);
      const p=(j*size+i)*4;
      const w=k*color[0]/(k*color[0]+out[p]);
      out[p+3] += w*(z*255/64-out[p+3]);
      for (let c=0;c<3;c++) out[p+c]+=k*color[c];
    }
  }
  return out;
}

export function glowAtlas(gl, lite) {
  const tex=gl.createTexture();
  const extent=lite ? 512 : 1024;
  let last=null;
  return {
    bind(program,points,night) {
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D,tex);
      // Provide a complete sampler in daylight without allocating the atlas.
      if (!last || (points!==last && night[0]>.001)) {
        const visible=points.length && night[0]>.001;
        const size=visible ? extent : 1;
        const color=visible ? lightPixels(points,size) : new Uint8Array(4);
        const prior=gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,color);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,prior);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        last=visible || !points.length ? points : [];
      }
      gl.uniform1i(program.loc("u_lampMap"),2);
      gl.uniform2fv(program.loc("u_night"),night);
      gl.uniform3f(program.loc("u_lampRegion"),-west,north,1/span);
      gl.activeTexture(gl.TEXTURE0);
    },
    unbind() {
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D,null);
      gl.activeTexture(gl.TEXTURE0);
    },
    remove() {gl.deleteTexture(tex);},
  };
}
