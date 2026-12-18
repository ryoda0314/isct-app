// West elevation of the carriage porch. Each block has its own arris and
// a recessed bed joint. Sections are in (northing from the centre, level
// over the paving) in metres. See estimate-west-arch.py and the field notes.
// The high branches and sign bases conceal some outer joints. The short
// returns at either end of a course are inferred, not measured apertures.
import earcut from "earcut";
import { porch } from "./campus3dHonkanPorchPlan.js";

const spring=porch.crown-porch.radius, r=porch.radius+.004;
const side=porch.outer+.079, bed=side-.009;
const cap=6.383,level=j=>j===0?-.063:j===12?cap:.022+.525*j;
const pitch=.2539,phase=-.048;
const north=12.64-porch.crossing,south=porch.crossing-5.63;
const colour=[
  [176,186,191],[148,155,158],[182,179,177],[148,140,141],
  [134,128,129],[169,174,173],[165,174,178],[190,194,196],
  [156,149,151],[163,158,158],[149,153,154],[157,163,154]
].map(v=>[v[0]/255,v[1]/255,v[2]/255,79/255]);

// Each spoke ends at a bed joint. For the last block on either side
// the intrados reaches the next bed before another full spoke can fit.
export function westBlocks(){
  const blocks=[];
  const put=(k,p)=>blocks.push({colour:colour[k],p});
  const course=(j,edges,tones,s=1)=>{
    for(let i=0;i<tones.length;i++){
      const a=edges[i]*s,b=edges[i+1]*s;
      put(tones[i],[[a,level(j)],[b,level(j)],[b,level(j+1)],[a,level(j+1)]]);
    }
  };
  // Clip the innermost stones to the actual curved aperture. Include
  // all knots of the 32-segment reveal under the basket lights.
  const step=Math.PI/32;
  const arc=(a,b)=>{
    const ends=[a];
    for(let i=Math.floor(a/step)+1;i*step<b-.013;i++)
      if(i*step>a+.013)ends.push(i*step);
    ends.push(b);
    return ends.map(t=>[r*Math.sin(t),spring+r*Math.cos(t)]);
  };
  const tip=(s,k)=>{
    const angle=(k+.5)*pitch+s*phase;
    const z=level(11-k);
    return [s*(z-spring)*Math.tan(angle),z];
  };
  put(0,[tip(1,0),tip(-1,0),...arc(phase-pitch*.5,phase+pitch*.5)]);
  const end=Math.acos((level(6)-spring)/r);
  for(const s of [1,-1]){
    const n=s===1,w=n?north:south;
    const extent=n?[1.655,2.465,2.775,2.935]:[2.135,2.485,2.91,2.682];
    const tones=n?[0,5,1,6,0]:[2,6,0,6,2];
    for(let k=1;k<=5;k++){
      const a=(k-.5)*pitch+s*phase,b=(k+.5)*pitch+s*phase;
      const low=level(11-k),high=level(12-k);
      const x=extent[k-2];
      const outline=k===1?[[s*(low-spring)*Math.tan(a),low]]:
        [tip(s,k-1),[s*x,high],[s*x,low]];
      if(k<5)outline.push(tip(s,k));
      const curve=arc(a,k===5?end:b).reverse().map(([u,z])=>[s*u,z]);
      put(tones[k-1],[...outline,...curve]);
    }
    const z0=level(10),z1=level(11),u=n?1.32:1.517;
    const a=.5*pitch+s*phase;
    put(n?6:5,[[s*u,z0],[s*u,z1],tip(s,0),[s*(z0-spring)*Math.tan(a),z0]]);
    if(n){
      course(10,[u,2.416,w],[4,7]);
      course(9,[extent[0],2.886,w],[3,1]);
      course(8,[extent[1],w],[8]);
      course(7,[extent[2],w],[2]);
      course(6,[extent[3],w],[0]);
    }else{
      course(10,[u,2.637,w],[3,9],s);
      course(9,[extent[0],2.947,w],[9,7],s);
      course(8,[extent[1],w],[1],s);
      course(7,[extent[2],w],[5],s);
      course(6,[extent[3],w],[9],s);
    }
    const joints=n?[2.772,2.361,2.788,3.016,2.524,2.987]:
      [2.438,2.9,2.461,2.69,2.38,2.941];
    const inner=n?[3,0,1,5,2,1]:[11,6,2,0,7,2];
    const outer=n?[11,1,9,8,2,4]:[4,9,6,8,7,5];
    for(let j=0;j<6;j++){
      const y=joints[j];
      course(j,[y,w],[outer[j]],s);
      // A short light stone beside the dark one at the left jamb.
      // The horizontal bed is clear. Its vertical joint is faint.
      if(n && j===3)course(j,[r,2.224,y],[5,3],s);
      else if(j<5)course(j,[r,y],[inner[j]],s);
      else put(inner[j],[[s*r,level(5)],[s*y,level(5)],[s*y,level(6)],
        ...arc(end,Math.PI/2).map(([u,z])=>[s*u,z])]);
    }
  }
  course(11,[-south,-2.54,-1.083,-.124,.861,1.832,2.852,north],[6,2,4,6,0,0,1]);
  return blocks;
}

const area=p=>p.reduce((v,[u,z],i)=>{
  const [x,y]=p[(i+1)%p.length];
  return v+u*y-z*x;
},0)/2;

// Inside offset of a polygon, using the bisector at each change of
// direction. The block outlines are clockwise looking along +x.
function ease(p,width){
  const inward=([x,z],[X,Z])=>{
    const k=1/Math.hypot(X-x,Z-z);
    return [(Z-z)*k,(x-X)*k];
  };
  const n=p.map((q,i)=>inward(q,p[(i+1)%p.length]));
  return p.map(([u,z],i)=>{
    const [a,b]=n[(i+n.length-1)%n.length],[c,d]=n[i];
    const h=width/Math.max(.43,1+a*c+b*d);
    return [u+h*(a+c),z+h*(b+d)];
  });
}
let cached;
export function westAshlar(m,P){
  const face=([u,z],d)=>P(-d,porch.crossing+u,z);
  const joint=[.862,.872,.856,79/255];
  const normal=[-.99097644,.13403617,0];
  if(!cached)cached=westBlocks().map(({p,colour})=>{
    if(area(p)>0)p.reverse();
    const inner=ease(p,.0058);
    return {p,inner,colour,index:earcut(inner.flat())};
  });
  for(const {p,inner,colour,index} of cached){
    const front=inner.map(q=>face(q,side));
    const back=p.map(q=>face(q,bed));
    for(const i of index)m.vert(...front[i],normal,colour);
    for(let i=0;i<p.length;i++){
      const j=(i+1)%p.length;
      m.quad([back[i],back[j],front[j],front[i]],null,joint);
    }
  }
  // Wrap onto the soffit and down both reveals. The visible rolled
  // arris remains in front of the curved joint, clear of the opening.
  const trim=[.672,.67,.641,79/255];
  const line=[[r,level(0)]];
  for(let i=0;i<=32;i++){
    const a=i*Math.PI/32;
    line.push([r*Math.cos(a),spring+r*Math.sin(a)]);
  }
  line.push([-r,level(0)]);
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i];
    m.quad([face(a,bed),face(a,porch.outer-.018),face(b,porch.outer-.018),face(b,bed)],null,trim);
  }
  for(const u of [north,-south]){
    const a=[u,level(0)],b=[u,cap];
    m.quad([face(a,bed),face(a,porch.outer-.004),face(b,porch.outer-.004),face(b,bed)],null,trim);
  }
}
