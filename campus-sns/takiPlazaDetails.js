// Optional close-up pass for the Taki Plaza guide. The base PLY is complete
// for the overview and the cut planes. Decode directly into typed arrays
// only after a visitor asks to enter the building or zooms in.
import * as THREE from "three";

const linear=Float32Array.from({length:256},(_,i)=>
  new THREE.Color().setRGB(i/255,0,0,THREE.SRGBColorSpace).r);

export function detailMesh(data,key) {
  const a=new Uint8Array(data),view=new DataView(a.buffer,a.byteOffset,a.byteLength);
  if(a.length<16 || view.getUint32(0,false)!==0x54504431 ||
     view.getUint32(12,true)!==parseInt(key,16))throw new Error("Unexpected plaza detail file");
  const n=view.getUint32(4,true),m=view.getUint32(8,true);
  let cursor=16+n*9;
  if(!n || n>2000000 || !m || m%3 || m>5000000 || cursor+m>a.length)
    throw new Error("Incomplete plaza detail counts");
  const vertex=new Float32Array(3*n),rgb=new Float32Array(3*n),faces=new Uint32Array(m);
  for(let j=0;j<3;j++){
    const lo=16+2*j*n,hi=lo+n,c=16+(6+j)*n;
    let v=0;
    for(let i=0;i<n;i++){
      v=((v+a[lo+i]+(a[hi+i]<<8))<<16)>>16;
      vertex[i*3+j]=v*.002;
      rgb[i*3+j]=linear[(a[c+i]+(j===1?0:a[16+7*n+i]))&255];
    }
  }
  let last=-1;
  for(let j=0;j<m;j++){
    const d=a[cursor++];
    let index;
    if(d===255){
      index=view.getUint32(cursor,true);cursor+=4;
      last=Math.max(last,index);
    }else if(d===0)index=++last;
    else index=last+1-d;
    if(!(index>=0 && index<n))throw new Error("Invalid plaza detail index");
    faces[j]=index;
  }
  if(cursor!==a.length)throw new Error("Invalid plaza detail stream length");
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(vertex,3));
  geo.setAttribute("color",new THREE.BufferAttribute(rgb,3));
  geo.setIndex(new THREE.BufferAttribute(faces,1));
  return geo;
}

// Combine for one opaque pass and a final glass pass. The original rim and
// ground range stay first, so zooming never changes the camera framing.
export function finePlaza(base,bytes){
  const fine=detailMesh(bytes,base.userData.tourKey);
  const g=new THREE.BufferGeometry(),offset=base.attributes.position.count;
  for(const name of ["position","color"]){
    const p=base.attributes[name].array,q=fine.attributes[name].array;
    const values=new Float32Array(p.length+q.length);
    values.set(p);values.set(q,p.length);
    g.setAttribute(name,new THREE.BufferAttribute(values,3));
  }
  const glass=base.userData.glassStart,i=base.index.array,j=fine.index.array;
  const order=new Uint32Array(i.length+j.length);
  order.set(i.subarray(0,glass));
  for(let k=0;k<j.length;k++)order[k+glass]=j[k]+offset;
  order.set(i.subarray(glass),glass+j.length);
  g.setIndex(new THREE.BufferAttribute(order,1));
  g.userData={...base.userData,glassStart:glass+j.length};
  g.computeBoundingBox();
  g.computeBoundingSphere();
  fine.dispose();
  return g;
}
