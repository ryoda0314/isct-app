// Lighting for the software / cutaway companion. Recover the actual
// albedo where the live renderer carries lamp positions in the RGB slots.
// Sample the existing volume, so a wall and a chair near a window respond
// to the same daylight. No textures or photographs enter this export.
import { gunzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
import { decodeIrradiance } from "../../campus-sns/campus3dTakiLightMap.js";
import { plazaAB } from "../../campus-sns/campus3dTakiSpace.js";

const [field]=decodeIrradiance(gunzipSync(readFileSync("public/map-3d/taki-irradiance-detail.bin")));
const level=(value,limit)=>Math.max(0,Math.min(limit,value));
function brightness(x,y,z) {
  const a=level((x+5.5)*4-.5,162.999);
  const b=level((y+1)*4-.5,238.999);
  const h=level((z+8.25)*4-.5,86.999);
  const i=Math.floor(a),j=Math.floor(b),k=Math.floor(h);
  let intensity=.26;
  for(let m=0;m<2;m++){
    const layer=k+m;
    const u=(layer%11)*164+i,v=Math.floor(layer/11)*240+j;
    let sum=0;
    for(let r=0;r<=1;r++){
      const left=((v+r)*field.w+u)*2;
      const t=field.data;
      const lo=t[left]/144+t[left+1]/282,hi=t[left+2]/144+t[left+3]/282;
      sum+=(lo+(hi-lo)*(a-i))*(r?b-j:j+1-b);
    }
    intensity+=sum*(m?h-k:k+1-h);
  }
  return Math.max(.52,Math.min(1.28,intensity));
}

export function lightFixture(part,index,position,origin,l,small){
  const c=index*4,n=index*3;
  const t=part.col,kind=Math.round(255*t[c+3]);
  if(kind<41 || kind>57)return;
  const [x,y,z]=position;
  const [a,b]=plazaAB([x+origin[0]+.158*part.nrm[n],origin[1]-z-.158*part.nrm[n+1]]);
  let r=t[c],g=t[c+1],blue=t[c+2];
  if(kind===41 || (kind===42 && a>15.9 && a<25.64 && b<12.8 && y< -6.96)){
    r=blue;g=blue*.995;
  }
  if(kind>=53 && kind<=55)return kind===55?[255,249,216]:[253,253,251];
  const gain=kind===47?1:brightness(a,b,y+.158*part.nrm[n+2]);
  const lum=small ? (.813+.231*l)*Math.round((.64+.36*gain)*6)/6
    : Math.round((.28+.72*gain)*(.906+.164*l)*16)/16;
  const paint=(x,k)=>Math.round(255*level((x*.946+.039)*lum*k,1));
  return [paint(r,1),paint(g,.995),paint(blue,.987)];
}
