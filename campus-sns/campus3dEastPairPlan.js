// 大岡山東1・2号館。大学の玄関案内と写真、東京都の点群の平面・断面を参照。
// 東1は北の階段と西から延びる坂、東2は西の階段と北の折り返し坂。
// 高さは地盤と屋根の実測差。窓の寸法・設備の細部と見えない面は概略。
import {toXY,toLngLat} from "./campusCoordinates.js";
import {ringDirection,wallFrame} from "./campus3dEnvelope.js";

export const eastRise={one:1.119,two:1.967};
const oneId="ave-east1-main",twoId="oky-b-e2";
const plain=f=>f?.type==="building"&&!f.base&&!f.carves?.length&&!f.panels?.length&&!f.eastPair;
const head=(q,i)=>wallFrame(null,q[i],q[(i+1)%q.length],ringDirection(q),0);
const point=(e,...p)=>toLngLat(e.at(...p));

function passage(put,ref,e,code) {
  // All deck coordinates, including the two switchback landings, come
  // from the same local datum as the doors. Keep the ends of rails open.
  return (key,title,x,y,a,b,width,h1,h2=h1,steps=0,rail=false)=>{
    put({id:code+"-"+key,name:"東"+(code==="east1"?"1":"2")+"号館 "+title,type:"bridge",groundRef:ref,
      coords:[point(e,x,y),point(e,a,b)],width,z:[h1,h2],steps,surface:"walk",
      thickness:steps?.183:.216,piers:false,railing:rail,handrail:"pickets"});
  };
}
function windows(p) {
  const list=[];
  function bay(i,x,w,a,b,n=2,inset=.164,opts={}){
    const e=head(p,i);
    list.push({kind:"glass",panes:n,coords:[point(e,x-.5*w,0),point(e,x+.5*w,0)],
      bottom:a,top:b,frame:"dark",recess:inset,sill:.053,...opts});
  }
  return [list,bay];
}
function cycleRow(p,put) {
  const e=head(p,0);
  const strip=(id,name,a,b,s,t,kind,h)=>put({
    type:"surface",id:"east1-"+id,name:"東1号館 "+name,kind,height:h,
    coords:[[a,s],[a,t],[b,t],[b,s]].map(q=>point(e,...q))
  });
  // Keep the existing approach to the parking pin between the two racks.
  strip("park","自転車置き場",5.185,23.645,.31,3.041,"walk");
  strip("back","壁際の生け垣",6.316,10.964,.083,.787,"shrubs",1.356);
  strip("wall","駐輪場の植込み",13.218,22.402,.046,.843,"shrubs",1.76);
  for(let j=0;j<22;j++){
    if(j===7||j===8||j===9||j===16)continue;
    const a=5.968+.795*j,x=a+.072*Math.sin(7*j);
    const y=1.912+.082*Math.cos(j*3.61),tilt=.118*Math.sin(j*.917)-.164;
    const dir=j%4===2?-1:1,c=Math.cos(tilt)*dir,s=Math.sin(tilt)*dir;
    const coords=[[-.865,-.258],[.865,-.258],[.865,.258],[-.865,.258]].map(([u,v])=>
      point(e,x+s*u+c*v,y+c*u-s*v));
    put({id:"east1-cycle-"+j,type:"building",streetFixture:"parkedCycle",coords,height:1.047,
      name:"東1号館の駐輪自転車",cycleColor:["#71808b","#373b42","#994e44","#afbabd","#365b72"][j%5]});
  }
}

function eastOne(f,put) {
  const p=f.coords.map(toXY),side=head(p,5),z=eastRise.one;
  const h=19.562;
  cycleRow(p,put);
  const [bays,bay]=windows(p);
  // Four rows of punched openings facing the bike stands. The upper
  // service level is behind the parapet, with a continuous high louvre.
  for(let j=0;j<4;j++){
    const y=z+4.04*j;
    for(let k=0;k<8;k++){
      const x=2.217+k*2.933;
      bay(0,x,1.584,y+.926,y+2.937,2,.155,{rows:[y+2.543]});
    }
    for(let k=0;k<6;k++)bay(1,1.823+3.684*k,2.301,y+1.045,y+3.152,3,.241);
    for(let k=0;k<3;k++)bay(2,2.15+3.913*k,1.947,y+.875,y+2.996,2,.216);
    bay(5,2.549,2.026,y+.894,y+2.976,2,.71);
    for(const x of [5.955,9.077,12.254,15.44])bay(5,x,1.414,y+1.062,y+2.962,2,.132);
    if(!j)continue;
    bay(5,18.679,1.839,y+.831,y+2.912,2,.167);
    bay(5,21.103,2.348,y+.081,y+3.2,2,.379);
  }
  const run=passage(put,f.groundRef,side,"east1");
  run("slope","北側スロープ",.798,1.184,19.998,1.184,1.79,-.481,z,0,true);
  return {...f,height:h,eastPair:"one",windows:bays};
}
function eastTwo(f,put) {
  const p=f.coords.map(toXY),w=head(p,0),n=head(p,3),z=eastRise.two;
  const groundRef=toLngLat([52,-120]);
  const [bays,bay]=windows(p);
  // Pairs of windows behind deep reveals alternate with flush frames.
  for(let j=1;j<=5;j++){
    const y=6.241+(j-1)*4.405;
    for(let k=0;k<8;k++){
      const deep=k%4<2;
      bay(0,2.155+k*2.918,1.832,y+(deep?.454:.986),y+3.302,2,deep?.749:.153,
        {rows:[y+2.964]});
    }
    for(let k=0;k<5;k++)bay(1,1.891+k*3.688,2.193,y+.962,y+3.269,2,.293);
    for(let k=0;k<6;k++)bay(2,1.831+k*3.637,1.813,y+1.061,y+3.223,2,.172);
    for(const x of [2.132,5.033,10.692,13.49])bay(3,x,1.018,y+1.316,y+3.177,1,.185);
  }
  for(let k=0;k<6;k++)bay(0,8.007+k*2.81,1.982,z+.932,z+3.236,2,.201,{rows:[z+2.843]});
  for(let k=0;k<4;k++)bay(1,3.573+k*4.016,2.386,z+1.031,z+3.115,3,.184);
  const cut=[[.918,-5.182],[5.769,-5.182],[5.769,.873],[.918,.873]];
  const run=passage(put,groundRef,w,"east2");
  run("landing","西玄関の踊り場",3.343,-5.231,3.343,-2.825,4.848,z);
  run("rise","西玄関の階段",3.343,-2.825,3.343,.144,4.769,z,.372,11);
  const turn=passage(put,groundRef,n,"east2");
  turn("lower","北側スロープの下段",17.08,2.759,3.524,2.759,1.55,.158,1.134,0,true);
  turn("turn","北側スロープの折り返し",3.524,1.897,1.54,1.897,3.418,1.134);
  turn("upper","北側スロープの上段",3.524,1.019,14.246,1.019,1.565,1.134,z,0,true);
  turn("side","北玄関の踊り場",14.246,.904,16.843,.904,1.833,z);
  const rail=(suffix,a,b,c,d,base,height)=>put({
    id:"east2-return-"+suffix,type:"wall",kind:"rail",name:"東2号館 スロープ踊り場の手すり",
    coords:[point(n,a,b),point(n,c,d)],groundRef,base,height
  });
  rail("turn",1.552,.21,1.552,3.473,1.134,.931);
  rail("left",1.552,3.521,3.493,3.521,1.134,.849);
  rail("top",14.294,1.85,16.854,1.85,z,.935);
  rail("stop",16.832,.056,16.832,1.86,z,.864);
  put({id:"east2-bay",type:"surface",name:"東2号館西側のアプローチ",kind:"walk",
    coords:[[.025,-.15],[6.283,-.151],[6.283,1.528],[5.655,3.715],[.026,3.635]].map(q=>point(w,...q))});
  return {...f,eastPair:"two",groundRef,windows:bays,carves:[{coords:cut.map(q=>point(w,...q)),bottom:0,top:5.945}]};
}

export function eastPairPlan(features,hash){
  const a=features.find(f=>f.id===oneId),b=features.find(f=>f.id===twoId);
  const one=plain(a)&&a.height===10.83&&hash(a.coords)===494778116&&a.windows?.length===40&&
    hash(a.windows.flatMap(q=>q.coords))===174900185;
  const two=plain(b)&&b.height===28.8&&hash(b.coords)===2521573141&&!b.windows?.length;
  if(!one&&!two)return features;
  const taken=new Set(features.map(f=>f.id)),more=[];
  const put=f=>{if(!taken.has(f.id)){taken.add(f.id);more.push(f)}};
  const out=features.map(f=>{
    if(f===b&&two)return eastTwo(b,put);
    if(!one||!f.id?.startsWith("ave-east1-"))return f;
    if(f===a)return eastOne(a,put);
    if(f.id==="ave-east1-landing-rail"&&hash(f.coords)===1245612309){
      // Open the west return so the long ramp meets the existing platform.
      return {...f,coords:f.coords.slice(0,2)};
    }
    if(f.streetFixture==="cornerLouvers"&&hash(f.coords)===149146610){
      const k=Number(f.id.slice(-1));
      if(k>=0&&k<3&&Math.abs(f.height-(k+1)*3.54)<.006){
        return {...f,base:6.446*k,height:(k+1)*6.446};
      }
    }
    return f;
  });
  return out.concat(more);
}
