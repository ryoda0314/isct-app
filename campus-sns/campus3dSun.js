// Shared light frame for the DEM tiles, trees and the 3D depth pass.
// Angles in degrees clockwise from north. Map texture coordinates increase
// southwards, while feature coordinates are east/north in metres.
const rad = Math.PI/180;
const clamp = x => Math.min(1,Math.max(0,x));

// The two faces of the main building always show the same Tokyo civil
// time, even for a visitor viewing the map from a different time zone.
export function clockHands(ms) {
  const minutes = Math.floor(ms/60000) + 9*60;
  const h = (minutes%720)*Math.PI/360, m = (minutes%60)*Math.PI/30;
  return [Math.sin(h),Math.cos(h),Math.sin(m),Math.cos(m)];
}

export function sunFrame(env) {
  const {elevation,azimuth} = env.sun;
  // Quantise smoothly moving sky to avoid rebuilding 3D shadow maps & all
  // visible relief tiles for every clock tick. Fade out at the horizon.
  const el = Math.max(12, Math.round(elevation/2)*2);
  const az = Math.round(azimuth/3)*3;
  const strength = Math.round(100*clamp((elevation-1)/12)*(1-.90*clamp(env.weather?.cloud || 0)))/100;
  const s = Math.sin(az*rad), c = Math.cos(az*rad);
  const u = Math.sin(el*rad), v = Math.cos(el*rad);
  return { el, az, strength, key: az+"/"+el, dx:-s*v/u, dy:-c*v/u, light:[s*v,-c*v,u] };
}

// CPU version for geometry tests, expressed in metres on the same frame
// as the shader. x is east, y south. Depth zero is towards the sun.
export function lightMatrix(frame, kx, ky, cx=-85, cy=0, width=1630, height=1630) {
  const [ex,ey,ez] = frame.light;
  const r = Math.hypot(ex,ey);
  const u = [-ey/r, ex/r, 0];
  const v = [-ex*ez/r,-ey*ez/r,r];
  const scales = [1/width, 1/(height*ez+112*r), -1/2300];
  const matrix = new Float32Array(16);
  [u,v,frame.light].forEach(([a,b,c],i)=>{
    matrix[i]=a*scales[i]/kx;
    matrix[i+4]=b*scales[i]/ky;
    matrix[i+8]=c*scales[i];
    matrix[i+12]=.5-(a*cx+b*cy+34*c)*scales[i];
  });
  matrix[15]=1;
  return matrix;
}
