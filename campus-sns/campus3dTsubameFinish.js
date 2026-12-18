// Reserve a continuous material range for the W5 dining hall. No special
// colour values on the editor records, so saving a draft is lossless.
export const MATTE=136, BIRCH=137, MELAMINE=138, GALVANIZED=139, OPAL=140;
export const PAINT=141, PLANK=142, GLASS=143, LAMP=144, PANEL=145, STEEL=146, RISER=147;
export const paint=(value,code=MATTE)=>[(value>>16)/255,(value>>8&255)/255,(value&255)/255,code/255];
export function stampDining(mesh,start) {
  const {col,n}=mesh.s;
  const unlit=mesh.packed?128:.5, base=mesh.packed?MATTE:MATTE/255;
  // Other surfaces (signs, display light and glass) retain their own IDs.
  for(let i=start*4+3;i<4*n;i+=4)if(col[i]===unlit)col[i]=base;
}
