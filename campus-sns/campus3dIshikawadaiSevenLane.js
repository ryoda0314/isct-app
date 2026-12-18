// South of the service room, across the lane from Ishikawadai 3.
// Ground is the survey anchor of elsi-bikeshed. The opening below the
// roof faces the building. The rear wall closes the view from the lane.
import { approach } from "./campus3dEntrance.js";
import { up, tintBy } from "./campus3dEnvelope.js";
import { toLngLat } from "./campusCoordinates.js";
import { hutSouth, hutEast, shedEnd, laneBikes, laneBikeXY } from "./campus3dIshikawadaiSevenLanePlan.js";
import { SEVEN_CAST } from "./campus3dIshikawadaiSevenMaterials.js";

function fittings(F,S,line){
  const {face,band}=F,d=hutSouth;
  const frame=S.color(0x9f9b8b,.5),dark=S.color(0x4e4137,.5);
  const pale=S.color(0xd7d4c0,.5),light=S.night>.14?S.warm:pale;
  // One circular cover near the corner, two protruding hoods in the
  // shaded section and the low rectangular vent (IMG_1139 67.55, 68.23).
  line([51.104,d,2.642],[51.104,d-.049,2.642],.118,dark,12);
  line([51.104,d-.049,2.642],[51.104,d-.105,2.642],.094,light,12);
  for(const a of [58.285,59.511]){
    band(a-.143,a+.143,2.357,2.624,d-.042,d,dark);
    band(a-.102,a+.102,2.399,2.581,d-.166,d-.034,frame);
    band(a-.109,a+.109,2.438,2.601,d-.243,d-.164,tintBy(frame,.835));
    face(a-.076,a+.073,2.454,2.574,d-.245,light);
    line([a,d-.058,2.29],[a,d-.062,2.391],.025,dark);
  }
  band(53.25,53.555,.763,1.054,d-.037,d+.001,frame);
  for(let j=0;j<6;j++){
    const z=.801+j*.035;
    face(53.28,53.527,z,z+.017,d-.044,dark);
    F.lip(53.273,53.533,z+.016,z+.023,d-.058,d-.044,pale);
  }
}

function covers(mesh,F,S,g,api){
  const {line}=approach(mesh,F,S,api);
  for(const b of laneBikes){
    const kind=b[4];
    if(!kind)continue;
    const hood=kind==="hood";
    const color=S.color(hood?0x473937:kind==="silver"?0xc0c1bc:0x828993,.5);
    const [x,t]=laneBikeXY(b,0,0);
    const h=api.groundAt(toLngLat(F.at(x,t)))-g;
    if(!Number.isFinite(h))continue;
    // Fold a low-poly cover over the saddle and basket. Keep the wheels
    // visible below the hem. The near hood only spans the child seat.
    const path=hood?[[-.823,.16,1.156],[-.767,.207,1.397],[-.468,.231,1.563],[-.292,.204,1.497]]:
      [[-.891,.129,.713],[-.666,.226,.976],[-.201,.207,1.022],[.325,.302,1.135],[.66,.272,1.102],[.879,.101,.778]];
    const sections=path.map(([a,w,z])=>{
      const base=hood?.708:.306;
      return [[-w*.85,base],[-w,z-.162],[-w*.72,z-.034],[0,z],[w*.72,z-.042],[w,z-.173],[w*.84,base+.026]]
        .map(([v,u])=>[...laneBikeXY(b,a,v),u+h]);
    });
    const cloth=(a,b,c,d,tint)=>mesh.quad([a,b,c,d].map(q=>F.pt(...q)),null,tintBy(color,tint));
    for(let i=1;i<sections.length;i++){
      const left=sections[i-1],right=sections[i];
      for(let j=1;j<left.length;j++)
        cloth(left[j-1],left[j],right[j],right[j-1],.93+.056*Math.sin(i*7+j*1.631));
    }
    for(const end of [sections[0],sections.at(-1)]){
      if(!hood || end===sections[0]){
        for(let j=0;j<2;j++)cloth(end[j],end[j+1],end[5-j],end[6-j],.897+.042*j);
      }
      for(let j=0;j<end.length-1;j++)line(end[j],end[j+1],.009,tintBy(color,1.19),4);
    }
    if(hood)for(const [j,side] of [[0,1],[6,5]]){
      const a=sections.at(-1)[j],q=sections.at(-1)[side];
      line(a,q,.014,S.trim);
      line(q,sections.at(-1)[3],.013,S.rim);
    }
  }
}

// Small drain by the corner, second drain below the blue bicycle,
// narrow pipe on the south face, and the turn in the painted border.
// All heights are sampled in the same frame as the rendered ground.
function laneGrates(mesh,F,S,api){
  const top=(x,t,d=.025)=>{
    const p=F.at(x,t);
    return [p,api.groundAt(toLngLat(p))+d];
  };
  const paint=S.color(0xe3e1d3,.5),iron=S.color(0x4a4842,.5);
  const rim=S.color(0x979582,.5);
  const quad=(a,b,c,d,color)=>mesh.quad([a,b,c,d],up,color);
  const rect=(x,X,t,T,p,h)=>quad(top(x,t,h),top(X,t,h),top(X,T,h),top(x,T,h),p);
  for(const [x,t,l,w] of [[49.552,.566,.498,.482],[49.824,-5.485,.734,1.197]]){
    const a=x-l*.5,b=x+l*.5,c=t-w*.5,d=t+w*.5;
    rect(a,b,c,d,rim,.026);
    rect(a+.026,b-.026,c+.023,d-.023,iron,.029);
    for(let u=a+.041;u<b-.029;u+=.042)rect(u,u+.012,c+.021,d-.021,rim,.032);
    for(let v=c+.061;v<d-.027;v+=.148)rect(a+.022,b-.022,v,v+.012,rim,.033);
  }
  const line=(x,t,u,v)=>{
    const scale=.049/Math.hypot(v-t,u-x),a=(u-x)*scale,b=(v-t)*scale;
    quad(top(x-b,t+a),top(x+b,t-a),top(u+b,v-a),top(u-b,v+a),paint);
  };
  line(48.41,.19,48.41,-1.14);
  line(48.41,-1.14,48.41,-3.21);
  line(48.41,-3.21,48.41,-4.033);
  for(let i=0;i<9;i++){
    const q=i*Math.PI/18,r=(i+1)*Math.PI/18;
    const p=(u,v)=>top(48.918-v*Math.cos(u),-4.033-v*Math.sin(u));
    quad(p(q,.46),p(q,.558),p(r,.558),p(r,.46),paint);
  }
  line(48.918,-4.542,49.333,-4.542);
}

export function sevenLane(mesh,F,S,g,api,f){
  const {box,line}=approach(mesh,F,S,api);
  const {band,face}=F;
  const t=hutSouth;
  const wall=S.color(0xa87953,SEVEN_CAST),soffit=S.color(0x877c6c,.5);
  const edge=S.color(0xc5c6bd,.5),seal=S.color(0x454746,.5),rim=S.color(0x878985,.5);
  box(hutEast-.004,shedEnd,t,t+.168,-.37,3.102,wall);
  box(shedEnd-.156,shedEnd,t+.164,-.328,-.37,3.125,wall);
  box(hutEast-.012,shedEnd,t,-.309,2.981,3.175,soffit);
  // Three support positions from the editor survive inside the wall.
  for(const [x,v] of [[51.42,-3.892],[56.43,-3.976],[61.32,-4.059]])
    box(x-.05,x+.05,v-.05,v+.05,-.328,3.006,seal);
  if(!mesh)return;
  band(hutEast-.006,shedEnd+.007,-.247,.069,t-.009,t+.166,rim);
  band(hutEast-.01,shedEnd+.012,3.168,3.196,t-.024,-.303,edge);
  face(hutEast,shedEnd,2.938,3.172,t-.004,wall,tintBy(wall,.72));
  // Two narrow raised covers over the roof. Slot below, folded metal
  // returns above. Heights and centres are constrained by the LAS.
  for(const x of [54.62,58.95]){
    band(x-1.443,x+1.443,3.195,3.493,t+.222,-.644,seal);
    for(const y of [x-1.382,x-.481,x+.481,x+1.318])
      band(y,y+.066,3.196,3.492,t+.155,t+.315,rim);
    for(const h of [3.24,3.326,3.412])F.lip(x-1.424,x+1.424,h-.021,h+.018,t+.152,t+.223,rim);
    band(x-1.558,x+1.558,3.477,3.552,t-.079,-.417,edge);
    face(x-1.558,x+1.558,3.506,3.557,t-.081,edge);
  }
  fittings(F,S,line);
  if(f.laneBikes)covers(mesh,F,S,g,api);
  laneGrates(mesh,F,S,api);
}
