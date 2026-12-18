// South elevation of Circle 2. Original survey frame in circle-building-2
// measurements, east along the eaves and north into the club rooms.
// The previously surveyed west facade is installed by circleWest first.
import { entranceFrame,directory } from "./campus3dWestEntryPlan.js";
export const hut=entranceFrame([-8.15,160.54],98.07);
const at=(s,t)=>hut.at(s,-t);
const box=(a,b,c,d)=>[at(a,c),at(b,c),at(b,d),at(a,d)];
const doorSpans=[[.282,1.442],[9.90,11.60]];
const lights=[[1.49,3.1],[7.3,9.282]];
const upstairs=[[1.692,3.365],[3.464,5.124],[6.474,8.152],[8.283,10.086]];
const onSouth=w=>w?.coords?.length===2 && w.coords.every(c=>Math.abs(hut.local(c)[1]+.55)<.026);

function shell(host,leaf){
  let glass=0,high=0,door=0;
  const windows=host.windows.map(w=>{
    if(!onSouth(w))return w;
    const shift=([l,r])=>[at(l-.3,.55),at(r-.3,.55)];
    if(w.kind==="door" && door<2){
      const coords=shift(doorSpans[door++]);
      return {...w,kind:"glassdoor",coords,bottom:.05,top:2.153,frame:"dark",leafFloor:leaf?"cr2-1f":undefined};
    }
    if(w.kind==="glass" && w.bottom>3 && high<4)
      return {...w,coords:shift(upstairs[high++]),bottom:3.878,top:5.344,recess:.104,frame:"dark"};
    if(w.kind==="glass" && w.bottom<2 && glass<2)
      return {...w,coords:shift(lights[glass++]),bottom:.871,top:2.16,recess:.117,frame:"dark"};
    return w;
  });
  return {...host,windows,westPiece:"clubSouth",joints:[1.015,.914,.049],westFinish:[.802,.688,.637,1]};
}

function room(f){
  const low=f.id==="cr2-1f",w=f.walls?.[0];
  if(w?.kind!=="ext" || !onSouth(w) || (low && w.doors?.length!==2))return f;
  const wins=(low?lights:upstairs).map(([a,b])=>[a,b,(low?.871:3.878)-f.z,(low?2.16:5.344)-f.z]);
  const first={...w,wins};
  if(low){
    // The thin metal jambs leave a useful width on the narrow west
    // porch. Both physical apertures and the leaves share these limits.
    Object.assign(first,{doorFinish:"glass",hardware:"clubSouth",doorHeight:2.103,
      doors:doorSpans.map(([a,b])=>[a,b,"left"])});
  }
  return {...f,walls:[first,...f.walls.slice(1)]};
}

function paving(add){
  // The old pad (30.85) covered the internal floor by 10 cm. Keep
  // the eaves datum at the measured point in the garden bed. Break
  // each approach at the outer row of posts, not inside the doorway.
  const lane=(id,left,right,kind="road",paving="campusAsphalt",terrainOnly=false)=>{
    const q=left.concat([...right].reverse());
    add({id:"cr2-south-"+id,name:"サークル棟2 南の出入口",type:"surface",kind,paving,terrainOnly,
      coords:q.map(([s,t])=>at(s,t)),grade:q.map(a=>a[2]),sections:true,groundBlend:.168,pavingBearing:98.07});
  };
  lane("bed",[[-.299,.55,30.691],[-.299,9.725,30.691]],
    [[11.62,.55,30.691],[11.62,9.725,30.691]],"road","campusAsphalt",true);
  const W=-.274,E=2.05;
  lane("west",[[W,.56,30.749],[W,-1.512,30.741],[W,-1.698,30.733]],
    [[E,.56,30.749],[E,-1.512,30.741],[E,-1.698,30.733]],"slab","apronConcrete");
  lane("west-return",[[W,-1.698,30.733],[W,-2.36,30.562],[W,-3.17,30.28],[W,-4.2,30.153]],
    [[E,-1.698,30.733],[E,-2.36,30.596],[E,-3.17,30.44],[E,-4.2,30.349]]);
  lane("east",[[9.251,.56,30.749],[9.251,-1.524,30.79],[9.251,-1.891,30.814]],
    [[11.77,.56,30.749],[11.77,-1.524,30.788],[11.77,-1.891,30.815]],"slab","apronConcrete");
  lane("east-return",[[9.251,-1.891,30.814],[9.251,-3.57,30.915],[9.251,-4.24,30.915]],
    [[11.77,-1.891,30.815],[11.77,-3.57,31.074],[11.77,-4.24,31.114]]);
  lane("side",[[11.62,.56,30.749],[11.62,2.6,30.757],[11.62,5.2,30.786],[11.62,9.72,30.819]],
    [[13.252,.56,30.795],[13.252,2.6,30.795],[13.252,5.2,30.802],[13.252,9.72,30.815]]);
}

export function clubSouth(features){
  const host=features.find(f=>f.id==="cr2-main");
  if(!host || host.westPiece || host.windows?.filter(onSouth).length!==8 ||
    !features.some(f=>f.id==="cr2-porch-e"))return features;
  const floor=features.some(f=>f.id==="cr2-1f"),extra=[],add=f=>extra.push(f);
  paving(add);
  for(const [i,x,y,h] of [[0,4.27,5.23,1.46],[1,5.12,6.538,.976],[2,6.59,8.932,1.144]])
    add({id:"cr2-south-hedge-"+i,type:"wall",kind:"hedge",name:"サークル棟2南の植え込み",
      height:h,thickness:.918,coords:[at(x,-.302),at(y,-.302)]});
  add({id:"cr2-south-bush",type:"tree",kind:"broad",name:"玄関脇の低木",
    coords:[at(4.808,-.767)],height:2.939,crown:2.173});
  const equipment=(id,label,a,b,c,d,h,piece)=>add({
    id:"cr2-south-"+id,name:label,type:"building",westPiece:piece,coords:box(a,b,c,d),
    groundRef:at((a+b)*.5,(c+d)*.5),height:h,material:"rust"});
  equipment("light","サークル棟2前の外灯",3.427,3.561,-1.36,-1.195,4.79,"clubLight");
  equipment("tap","サークル棟2の水栓",2.736,3.031,-.879,-.585,.665,"clubTap");
  equipment("cabinet","サークル棟2東脇の消火設備",11.795,12.053,-.604,-.25,.71,"clubRed");
  add({...directory("cr2-south-directory",hut,8.421,1.21,null,"サークル棟2",.342),
    boardText:["Club 2","サークル棟２"]});
  return features.map(f=>{
    if(f===host)return shell(host,floor);
    if(f.id==="cr2-1f" || f.id==="cr2-2f")return room(f);
    if(/^cr2-porch-[ew]$/.test(f.id))return {...f,westPiece:"clubGable"};
    if(/^cr2-porch-[ew]-post-[12]$/.test(f.id))
      return {...f,westPiece:"clubPost",westFinish:[.606,.381,.326,1]};
    if(f.id==="cr2s-bed")return {...f,kind:"green",coords:box(2.203,9.128,-1.394,.452)};
    if(f.id==="cr2e-bridge" && f.coords.length===2 && f.z?.every(q=>q===3.05))
      return {...f,groundRef:host.groundRef,z:[3,3.201]};
    return f;
  }).concat(extra);
}
