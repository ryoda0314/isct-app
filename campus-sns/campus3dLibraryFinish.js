// Material bytes used by the library pass. Untagged glass and the marked
// hemispheres on the lift and gate equipment retain their own renderer.
export const READING=84, PLY=85, SATIN=86, CLEARCOAT=87, LINO=88, CAST=89;
export const LENS=90, LINEAR=91, PAPER=92, SCREEN=93, PANEL=94;
export const FRIT=95, CLEAR=96, WINDOW=97;
export const paint=(hex,tag=READING)=>[(hex>>16)/255,(hex>>8&255)/255,(hex&255)/255,tag/255];

export const guiding={
  plate:paint(0xc79242,PANEL),ridge:paint(0xe5a753,PANEL),cap:paint(0xf3c57c,PANEL),
};

export const castWall=paint(0xf4f2ea,CAST);
export const readingGlass={
  frit:paint(0xedf1eb,FRIT),plain:paint(0xe5eae8,CLEAR),outer:paint(0xe7ebed,WINDOW),
};

export function tagLibrary(mesh,start) {
  const {col,n}=mesh.s;
  const flat=mesh.packed?128:.5;
  const ink=mesh.packed?READING:READING/255;
  for(let i=start*4+3;i<n*4;i+=4) {
    if(col[i]===flat)col[i]=ink;
  }
}
