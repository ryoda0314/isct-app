// South Lecture Building, east face. IMG_0729 19.67–22.57,
// IMG_1139 0.02–3.67 and airborne strips 55–57 in 09LD4666/4676.
// s increases to the north from the SE corner, d towards the tunnel.
import { toLngLat } from "./campusCoordinates.js";
import { featureKey } from "./campus3dIshikawadaiSurvey.js";

const a=7.67231*Math.PI/180,c=Math.cos(a),v=Math.sin(a);
export const lectureXY=(s,d)=>[64.188946+v*s+c*d,-266.402045+c*s-v*d];
export const lectureDoor=4.16,lectureLevel=.126;
export const lectureApron=[2.558,5.54,9.309,1.903];
const ll=(s,d)=>toLngLat(lectureXY(s,d));
const shell={main:-525596292,canopy:-1367531870,step:-200243512,
  "rail-n":-638444168,"rail-s":1878448377,sign:2103556990};
const yard={"planter-w":502604994,"planter-w-rail":222202143,
  "planter-w-lawn":[-1069295297,1564402063],"coping-w":-723333147};
const paving={"walk-deck":1534466334,"walk-gate":960506702,
  "border-course-2":[475541563,1044280890]};
const id="s0-main";
export function lectureApproach(features){
  const byID=new Map(),hosts=new Set();
  for(const f of features){
    if(f.id?.startsWith("sg-")||f.id?.startsWith("s0-"))byID.set(f.id,f);
    if(f.host)hosts.add(f.host);
  }
  const intact=(prefix,data)=>Object.entries(data).every(([k,want])=>{
    const f=byID.get(prefix+k);
    return f&&!hosts.has(f.id)&&[want].flat().includes(featureKey(f));
  });
  // Leave a hand edit, or an added room, in the original editor frame.
  if(!intact("s0-",shell)||byID.get(id).lectureFront)return features;
  const planter=intact("sg-",yard);
  const opposite=intact("sg-",{"coping-e":-1285249584,"planter-e":1044451583,
    "planter-e-lawn":[-236917212,1908566272],"planter-e-rail":2046237318});
  const landing=intact("sg-",paving)&&!byID.has("sg-lecture-bond");
  const outer=features.find(f=>f.id==="ud-rail-w");
  const bed=landing&&outer&&featureKey(outer)===603541472&&!hosts.has(outer.id)&&!byID.has("sg-tree-return");
  const object=byID.get(id);
  const change=new Map(Object.keys(shell).map(key=>[byID.get("s0-"+key),null]));
  change.set(object,{...object,windows:[],eave:0,lectureFront:{planter,opposite,landing,bed}});
  if(planter){
    // The planter turns at a right angle by the end of the tiled apron.
    // Move its wall, grass, coping and rail along with the outside corner.
    for(const k of Object.keys(yard)){
      const f=byID.get("sg-"+k),coords=f.coords.slice(),j=f.type==="wall"?0:2;
      coords[j]=ll(2.454,.091);
      coords[j+1]=ll(2.454,1.757);
      change.set(f,{...f,coords});
    }
  }
  const out=[];
  if(bed){
    change.set(outer,{...outer,coords:[...outer.coords.slice(0,2),ll(11.619,7.316)]});
    out.push({...outer,id:"sg-tree-return",coords:[ll(2.743,7.347),...outer.coords.slice(3)]});
  }
  if(landing){
    const deck=byID.get("sg-walk-deck"),brick=byID.get("sg-walk-gate");
    const [a,b]=deck.coords,low=[a,b],high=[ll(11.593,.04),ll(11.593,7.248)];
    // 1139 0.74/1.21/2.36 crosses the deck joint BEFORE the two
    // handrails end. The depressed service strip lies inside its own rail.
    change.set(deck,{...deck,coords:[...high,...deck.coords.slice(2)],
      grade:[31.267,31.267,...deck.grade.slice(2)]});
    out.push({...brick,name:"南講義棟前の灰色のれんがとスロープ取付部",
      id:"sg-lecture-bond",coords:[...low,ll(9.976,7.21),high[1],high[0],ll(9.976,.04)],
      grade:[31.09,31.09,31.19,31.267,31.267,31.19]});
    // 09LD4666/4676. Stem returns s=8.89–9.47, d=7.01–7.30
    // (the crown centre in the previous map lay further north).
    const tree=byID.get("sg-tree-2");
    if(tree&&featureKey(tree)===555015589)change.set(tree,{...tree,coords:[ll(9.16,6.925)]});
    const border=byID.get("sg-border-course-2");
    change.set(border,{...border,coords:[ll(11.59,3.51),ll(11.59,7.07),ll(11.405,7.07),ll(11.405,3.51)]});
  }
  for(const f of features){
    const next=change.has(f)?change.get(f):f;
    if(next)out.push(next);
  }
  return out;
}
