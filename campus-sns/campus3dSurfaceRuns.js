// The families map to the preprocessor variants in SunMaterials.
// Read just the material byte of one vertex per triangle, once on upload,
// after any chunk sorting and vertex compaction. Some bands have a tag
// ramp across the triangle, e.g. a head light. All its tags belong to the
// same family. Index offsets and chunk limits are always in vertex units.
import { drawSurface } from "./campus3dIndex.js";
import { FIRST_ROOM, LAST_ROOM, roomProgram } from "./campus3dPublicRooms.js";
import { LECTURE_RENDER, LECTURE_PANE } from "./campus3dSouthLectureMaterials.js";
import { RESIDENCE_COAT } from "./campus3dIshikawadaiResidenceMaterials.js";
import { SOUTH_PAVING, SOUTH_BOND } from "./campus3dIshikawadaiSouthMaterials.js";
import { NINE_WEST, HOUSE_SOUTH } from "./campus3dIshikawadaiSouthGlass.js";
import { TWO_EAST, SIX_NORTH, EIGHT_NORTH, SIX_BAY, SIX_STRIP, SIX_FLANK, EIGHT_STRIP } from "./campus3dIshikawadaiGlazing.js";
import { THREE_TILE, THREE_PANE } from "./campus3dIshikawadaiThreeMaterials.js";
import { PAN_MATERIAL } from "./campus3dSeatPan.js";

// Keep the large reflected-courtyard program out of the common surface
// shader. Preserve the order of overlapping panes through renderRuns.
export const SOUTH_STORE = 8;
export const ISHIKAWADAI = 12;
export const COURT_GLASS = 13;
export const LIBRARY_TILE=14, LIBRARY_PATH=15, LIBRARY_REST=16;
export const libraryPass = family => family===6 || (family>=LIBRARY_TILE && family<=LIBRARY_REST);

// Conservative lower bound on the horizontal distance of each material
// family from an outdoor stop. A run may span several cells, and a single
// cell may have several families. Chunk and run ends are both exclusive
// offsets in the same (possibly indexed) stream. Only computed on upload.
export function familiesNearStop(ch,runs,anchor,radius) {
  if(!ch || !runs || !anchor || !(radius>0))return null;
  const near=new Set([0]);
  let j=0;
  for(let i=0;i<ch.n;i++){
    const o=6*i,b=ch.box;
    const dx=Math.max(b[o]-anchor[0],0,anchor[0]-b[o+3]);
    const dy=Math.max(b[o+1]-anchor[1],0,anchor[1]-b[o+4]);
    if(dx*dx+dy*dy>radius*radius)continue;
    const end=ch.ends[4*i+3];
    if(end<=ch.start[i])continue;
    while(j<runs.ends.length && runs.ends[j]<=ch.start[i])j++;
    for(let k=j;k<runs.ends.length;k++){
      near.add(runs.families[k]);
      if(runs.ends[k]>=end)break;
    }
  }
  return near;
}

const lookup=new Uint8Array(256);
lookup.fill(1,41,58);
lookup.fill(2,46,48);
lookup.fill(3,59,64);
lookup.fill(4,66,69);
for(let id=FIRST_ROOM;id<=LAST_ROOM;id++)lookup[id]=roomProgram(id);
lookup.fill(6,84,98);
lookup[PAN_MATERIAL]=roomProgram(PAN_MATERIAL);
lookup.fill(7,136,148);
lookup.fill(SOUTH_STORE,108,127);
// Do not use a contiguous range. 150 is existing seating and decking.
for(const pane of [SIX_NORTH,TWO_EAST,EIGHT_NORTH,SIX_BAY,SIX_STRIP,EIGHT_STRIP,SIX_FLANK,NINE_WEST,HOUSE_SOUTH])
  lookup[Math.round(pane*255)]=COURT_GLASS;
for(const finish of [SOUTH_PAVING,SOUTH_BOND,RESIDENCE_COAT,LECTURE_RENDER,LECTURE_PANE])lookup[Math.round(finish*255)]=ISHIKAWADAI;
lookup[156]=ISHIKAWADAI; // 6
lookup.fill(ISHIKAWADAI,157,159); // 2
// Leave 159 on the original metallic surface for the Hisho sculpture.
lookup.fill(ISHIKAWADAI,167,171); // 1
lookup.fill(ISHIKAWADAI,174,176); // experimental building
lookup.fill(ISHIKAWADAI,181,185); // 7
for(const finish of [THREE_TILE,THREE_PANE])lookup[Math.round(finish*255)]=ISHIKAWADAI;
const numFamilies=Math.max(...lookup)+1;

export function surfaceRuns({count,col,index}) {
  if(!col || !count)return null;
  const scale=col.BYTES_PER_ELEMENT===1?1:255;
  const ends=[],families=[];
  let last=-1;
  for(let j=0;j<count;j+=3){
    const mat=(col[4*(index?index[j]:j)+3]*scale+.5)|0;
    const family=lookup[mat]||0;
    if(family!==last) {
      if(last>=0)ends.push(j);
      families.push(family);
      last=family;
    }
  }
  if(families.length===1 && !last)return null;
  ends.push(count);
  return {ends, families,lists:Array(numFamilies).fill(null)};
}

// Building the full library shader can stall the first frame facing the
// hill even after KHR reports completion. Split only the visible-pass
// ranges. The original layout remains available for mirror extraction,
// shadows, indoor tours and drivers without background linking.
export function outdoorRuns({col,index},runs){
  if(!col || !runs?.families.includes(6))return runs;
  const scale=col.BYTES_PER_ELEMENT===1?1:255;
  const tag=j=>(col[4*(index?index[j]:j)+3]*scale+.5)|0;
  const ends=[],families=[];
  function append(family,end){
    if(families.at(-1)===family)ends[ends.length-1]=end;
    else {families.push(family);ends.push(end);}
  }
  for(let i=0;i<runs.ends.length;i++){
    const end=runs.ends[i],family=runs.families[i];
    if(family!==6){append(family,end);continue;}
    for(let j=i?runs.ends[i-1]:0;j<end;j+=3){
      const id=tag(j);
      // A tag ramp must keep all dynamic branches.
      append(tag(j+1)!==id || tag(j+2)!==id ? 6 :
        id===88 ? LIBRARY_TILE : id===94 ? LIBRARY_PATH : LIBRARY_REST,j+3);
    }
  }
  return {ends,families,lists:Array(LIBRARY_REST+1).fill(null)};
}

// Draw all visible spans in a single submission per opaque material
// family where available. The underlying triangle stream is never
// changed, including in the shadow pass. Preserve exact order for
// overlapping glass, mesh, haze and other depth-read-only surfaces.
export function renderRuns(gl, multi, b, ranges, ordered, bind) {
  if(!ranges.length)return;
  if(!b.runs) {
    bind(0);
    for(let j=0;j<ranges.length;j+=2)drawSurface(gl,b,ranges[j],ranges[j+1]);
    return;
  }
  const {ends,families,lists}=b.runs;
  let i=0,active=-1;
  for(let j=0;j<ranges.length;j+=2){
    let start=ranges[j],end=start+ranges[j+1];
    while(start<end){
      while(ends[i]<=start)i++;
      const stop=Math.min(ends[i],end),f=families[i];
      if(ordered){
        if(active!==f){bind(f);active=f;}
        drawSurface(gl,b,start,stop-start);
      }else{
        let list=lists[f];
        if(!list || list.count===list.sizes.length){
          const before=list;
          const size=before?before.count*2:16;
          list=lists[f]={count:before?.count||0,first:new Int32Array(size),sizes:new Int32Array(size)};
          if(before){list.first.set(before.first);list.sizes.set(before.sizes);}
        }
        list.first[list.count]=b.index?4*start:start;
        list.sizes[list.count++]=stop-start;
      }
      start=stop;
    }
  }
  if(ordered)return;
  for(let f=0;f<lists.length;f++){
    const list=lists[f];
    if(!list?.count)continue;
    bind(f);
    const {first,sizes,count}=list;
    list.count=0;
    if(multi && count>1){
      if(b.index)multi.multiDrawElementsWEBGL(gl.TRIANGLES,sizes,0,gl.UNSIGNED_INT,first,0,count);
      else multi.multiDrawArraysWEBGL(gl.TRIANGLES,first,0,sizes,0,count);
    }else{
      for(let k=0;k<count;k++)drawSurface(gl,b,b.index?first[k]/4:first[k],sizes[k]);
    }
  }
}
