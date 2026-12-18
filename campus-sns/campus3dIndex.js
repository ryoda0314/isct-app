// Preserve triangle order, surface tags, chunk spans, texture seams and the
// exact position bits used by the shadow pass. A hit needs *all* attributes
// to match. A hash collision merely loses a possible reuse. Memory stays
// bounded regardless of scene size, unlike string-keyed vertex maps.
const SLOT_COUNT = 16384;
const MIN_COUNT = 12288;

function compact(n,stride,hashMatch) {
  const slots = new Uint32Array(SLOT_COUNT);
  const index = new Uint32Array(n);
  let unique = 0;
  for (let i=0;i<n;i++) {
    const k=hashMatch(slots,i);
    index[i] = k<0 ? unique++ : index[k];
  }
  // Leave single-use vertices (or tiny savings) in their linear format.
  if (unique*stride+index.byteLength >= n*stride*.965) return null;
  return { index, unique };
}

export function indexWood(solid) {
  if (!solid || solid.index || solid.count<MIN_COUNT || solid.buf?.byteLength!==solid.count*28) return solid;
  const words = new Uint32Array(solid.buf);
  const hit=compact(solid.count,28,(slots,i)=>{
    const a=i*7;
    const h=Math.imul(words[a],0x85ebca6b)^Math.imul(words[a+1],0xc2b2ae35)^words[a+2]^words[a+3];
    const slot=(h^(h>>>16))&(SLOT_COUNT-1);
    const k=slots[slot]-1;
    slots[slot]=i+1;
    if (k<0) return -1;
    for (let u=0;u<7;u++) if (words[a+u]!==words[k*7+u]) return -1;
    return k;
  });
  if (!hit) return solid;
  const {index,unique}=hit;
  const out=new Uint32Array(unique*7);
  for(let i=0,j=0;i<index.length;i++) {
    if (index[i]!==j) continue;
    for(let u=0;u<7;u++)out[j*7+u]=words[i*7+u];
    j++;
  }
  solid.buf=out.buffer;
  solid.index=index;
  return solid;
}

export function indexSurface(mesh) {
  if (!mesh || mesh.index || mesh.count<MIN_COUNT ||
    !(mesh.pos instanceof Float32Array) || !(mesh.col instanceof Uint8Array) ||
    !(mesh.nrm instanceof Int8Array) || mesh.col.byteOffset%4!==0) return mesh;
  const {pos,nrm,col,count}=mesh;
  if(pos.length!==3*count || nrm.length!==3*count || col.length!==4*count) return mesh;
  const xyz=new Uint32Array(pos.buffer,pos.byteOffset,pos.length);
  const rgba=new Uint32Array(col.buffer,col.byteOffset,count);
  const hit=compact(count,19,(slots,i)=>{
    const a=3*i;
    const h=Math.imul(xyz[a],0x85ebca6b)^Math.imul(xyz[a+1],0xc2b2ae35)^xyz[a+2]^rgba[i];
    const slot=(h^(h>>>16))&(SLOT_COUNT-1);
    const k=slots[slot]-1;
    slots[slot]=i+1;
    if(k<0 || rgba[k]!==rgba[i])return -1;
    const b=3*k;
    return xyz[a]===xyz[b] && xyz[a+1]===xyz[b+1] && xyz[a+2]===xyz[b+2] &&
      nrm[a]===nrm[b] && nrm[a+1]===nrm[b+1] && nrm[a+2]===nrm[b+2] ? k : -1;
  });
  if (!hit) return mesh;
  const {index,unique}=hit;
  const p=new Uint32Array(unique*3),n=new Int8Array(unique*3),c=new Uint32Array(unique);
  for(let i=0,j=0;i<count;i++) {
    if (index[i]!==j) continue;
    c[j]=rgba[i];
    for(let u=0;u<3;u++) {
      p[j*3+u]=xyz[i*3+u];
      n[j*3+u]=nrm[i*3+u];
    }
    j++;
  }
  mesh.pos=new Float32Array(p.buffer);
  mesh.nrm=n;
  mesh.col=new Uint8Array(c.buffer);
  mesh.index=index;
  return mesh;
}

export function drawSurface(gl,buffer,first,count) {
  if(buffer.index)gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,first*4);
  else gl.drawArrays(gl.TRIANGLES,first,count);
}
