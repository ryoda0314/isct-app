// node docs/ookayama-campus/rooms/visibility.mjs r11
// Estimate the geometry submitted for sampled camera poses, not frame rate.
// Run on the same inputs as walk.mjs. No vertex sorting or camera changes.
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {sampleSite} from "../../../scripts/ookayama/ground-test.mjs";
import {buildMesh,worldOf,setMeshPacking} from "../../../campus-sns/campus3dMesh.js";
import {roomChunks} from "../../../campus-sns/campus3dRoomChunks.js";
import {chunkRanges} from "../../../campus-sns/campus3dChunks.js";
import clip from "polygon-clipping";

const site=await sampleSite({detail:true});
setMeshPacking(true);
const k=Math.hypot(...worldOf([1,0]));
const run=process.argv[2]||"latest";
assert.match(run,/^[a-zA-Z0-9_-]+$/);
const path=new URL("../../../out/ookayama-study/rooms-walk/"+run+"/",import.meta.url);
const shots=group=>JSON.parse(readFileSync(new URL(group+"/trace.json",path))).steps;
const [live,lecture]=[shots("rooms-day"),shots("lecture-day")];
const frame=(list,label)=>list.find(s=>s.label===label);
function planesAt({point,z,yaw,pitch,fov,rect:[,,w,h]}){
  const eye=[...worldOf(point),z],a=yaw*Math.PI/180,b=pitch*Math.PI/180,t=Math.tan(fov*Math.PI/360);
  const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  const D=[sa*sb,-ca*sb,-cb],R=[ca,sa,0],U=[sa*cb,-ca*cb,sb];
  const plane=(axis,r)=>{const p=D.map((s,i)=>(r*s+axis[i])/(i===2?1:k));
    return [...p,-p.reduce((a,v,i)=>a+v*eye[i],0)]};
  const pair=(axis,r)=>[plane(axis,r),plane(axis.map(x=>-x),r)];
  return [...pair(R,t*w/h),...pair(U,t),plane([0,0,0],1)];
}
const groups=[
  [["hon-block-24","hon-lect-core"],["foyer","dining","lecture"].map(n=>frame(live,n))
    .concat(["107-west","104-front","104-east","101-rear","seated-mb101","westHall","eastHall"].map(n=>frame(lecture,n)))],
  [["k70-body"],["lobby","start","stage","seated-auditorium"].map(n=>frame(live,n))]
];
for(const [hosts,samples] of groups){
  const mesh=buildMesh(site.features,{inside:new Set(hosts),onlyInside:true,
    groundAt:site.groundAt,clip,trees:false,plantings:false});
  const parts=[mesh,mesh.cull].filter(d=>d?.count);
  const start=performance.now();
  const boxes=parts.map(d=>roomChunks(d,k));
  const total=parts.reduce((n,d)=>n+d.count/3,0);
  console.log(hosts.join(", "),total,"opaque triangles",Math.round(performance.now()-start),"ms to bound");
  const ratios=[];
  for(const shot of samples){
    assert.ok(shot);
    const planes=planesAt(shot);
    let spans=0,draw=0;
    for(const [i,ch] of boxes.entries()){
      const {count,pos}=parts[i];
      const r=ch?chunkRanges(ch,planes,null,k,{}):[0,count];
      spans+=r.length/2;
      let j=0;
      for(let o=0;o<r.length;o+=2){
        assert.ok(r[o]>=j && r[o+1]>0 && r[o]+r[o+1]<=count && r[o]%3===0 && r[o+1]%3===0);
        j=r[o]+r[o+1];draw+=r[o+1]/3;
      }
      // Independent of the range data: every culled triangle must lie
      // wholly outside at least one of the camera's clipping planes.
      if(process.env.CHECK_TRIANGLES==="1"){
        let offset=0;
        for(let v=0;v<count;v+=3){
          if(r[offset]===v){v+=r[offset+1]-3;offset+=2;continue}
          let safe=false;
          for(let u=0;u<planes.length;u++){
            const p=planes[u];
            let n=0;
            for(let a=3*v;a<3*v+9;a+=3)
              if(pos[a]*p[0]+pos[a+1]*p[1]+pos[a+2]*p[2]+p[3]<0)n++;
            if(n===3){safe=true;break}
          }
          assert.ok(safe,shot.label);
        }
      }
    }
    console.log(shot.label,draw,(100*draw/total).toFixed(1)+"% submitted",spans,"ranges");
    ratios.push(draw/total);
  }
  assert.ok(ratios.some(v=>v<.75) && ratios.every(v=>v>0 && v<=1));
}
