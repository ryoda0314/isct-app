// The cutaway remains a standard PLY file. For a close walk we need
// several hundred thousand additional small triangles. Store their three
// coordinate deltas by byte plane and all colours by channel, then gzip.
// This changes no geometry beyond the same 2 mm rounding as the cutaway.
import { gzipSync } from "node:zlib";
import { createHash } from "node:crypto";

export function packTourDetails(points,faces){
  const n=points.length,m=faces.length*3,head=16;
  const data=Buffer.alloc(head+n*9+5*m);
  data.write("TPD1");
  data.writeUInt32LE(n,4);
  data.writeUInt32LE(m,8);
  for(let i=0;i<n;i++){
    const pt=points[i],last=i?points[i-1]:null;
    for(let axis=0;axis<3;axis++){
      const d=pt[axis]-(last?last[axis]:0);
      data[head+2*axis*n+i]=d&255;
      data[head+(2*axis+1)*n+i]=(d>>>8)&255;
      // Red and blue are usually close to green on timber and painted frames.
      data[head+(6+axis)*n+i]=(pt[axis+3]-(axis===1?0:pt[4]))&255;
    }
  }
  // Most faces reuse the preceding few vertices. 255 introduces a full index.
  let end=head+9*n,last=-1;
  for(const tri of faces)for(const index of tri){
    const value=last-index;
    if(value>=0 && value<254)data[end++]=value+1;
    else if(index===last+1){data[end++]=0;last++;}
    else{data[end++]=255;data.writeUInt32LE(index,end);end+=4;last=Math.max(last,index);}
  }
  const key=createHash("sha256").update(data.subarray(head,end)).digest("hex").slice(0,8);
  data.writeUInt32LE(parseInt(key,16),12);
  const packed=gzipSync(data.subarray(0,end),{level:9});
  return {packed,key};
}
