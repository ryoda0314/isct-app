// The work island on B2, seen from both long sides in IMG_1063 at
// 0.825–8.17 s. The stainless inset is a real opening in the worktop.
import { paint, ALLOY, ASH, FELT } from "./campus3dTakiSpace.js";
import { black, rubber, steel, white, runTube, rounded } from "./campus3dTakiJoinery.js";
import { printTop } from "./campus3dTakiPrints.js";
import { island } from "./campus3dTakiKitchenPlan.js";

const milk=paint(0xf7f7f5),edge=paint(0xecebe8),body=paint(0xf0efeb);
const oak=paint(0xb5905e,ASH),leg=paint(0xaa8552,ASH),pad=paint(0x76664d);
const chrome=paint(0xc3c6c8,ALLOY),light=paint(0xebedee,ALLOY),line=paint(0x989793);
const sink=paint(0x76797d,ALLOY),dish=paint(0x929397,ALLOY),hole=paint(0x444347);
const rim=paint(0xd3d3cd),ivory=paint(0xfdfdfa);

function islandStool(g,h){
  // A shallow pressed saddle: broad rounded trailing edge, nearly
  // straight front lip, edges turning up on the left and right.
  const slice=t=>{
    const a=Math.cos(t),s=Math.sin(t),x=.197*s,z=h-.029*a*a;
    return [[x,-.021-.159*a,z],[x,.078+.077*a,z]];
  };
  const under=([x,y,z])=>[x,y,z-.012];
  const strips=16;
  for(let j=0;j<strips;j++){
    const [a,b]=slice(Math.PI*(j/strips-.5));
    const [c,d]=slice(Math.PI*((j+1)/strips-.5));
    const u=a[2]-c[2],v=c[0]-a[0],q=Math.hypot(u,v);
    g.face(a,c,d,b,[u/q,0,v/q],milk);
    g.face(under(a),under(b),under(d),under(c),[-u/q,0,-v/q],body);
    for(const [p,r] of [[a,c],[d,b]]){
      const x=r[1]-p[1],y=p[0]-r[0],n=Math.hypot(x,y);
      g.face(under(p),under(r),r,p,[x/n,y/n,0],edge);
    }
    if(!j)g.face(a,b,under(b),under(a),[-1,0,0],edge);
    if(j===strips-1)g.face(d,c,under(c),under(d),[1,0,0],edge);
  }
  rounded(g,.257,.211,.037,h-.061,.023,edge);
  for(const i of [-1,1]){
    const x=.18*i;
    for(const j of [-1,1]){
      const y=.163*j;
      g.tube([x,y,.009],[.11*i,.085*j,h-.047],.0177,i===j?oak:leg,null,9);
      g.turn(x,y,[[.003,.013],[.012,.017,pad]],8);
      g.tube([.11*i,.085*j,h-.069],[.11*i,.085*j,h-.034],.0225,body);
    }
    const z=.226;
    g.tube([x*.864,-.139,z],[x*.864,.139,z],.0056,chrome,null,6);
    g.tube([-.157,.138*i,z+.006],[.157,.138*i,z+.006],.0056,chrome,null,6);
  }
}

function islandDoors(g,h){
  const w=1.0355,d=.475;
  g.box(-w+.018,w-.018,-d+.017,d-.017,.008,h,line);
  for(const s of [-1,1]){
    const p=g.at(0,0,0,s<0?0:Math.PI);
    // Four shallow doors each side, narrow shadow gaps and a base reveal.
    for(let i=0;i<4;i++){
      const x=-w+.019+i*(w-.019)*.5;
      p.box(x+.00094,x+(w-.019)*.5-.00094,-d,-d+.021,.013,h,body);
    }
    p.box(-w,-w+.019,-d,d,.013,h,body);
    p.plane(-.16,-.104,-d-.0009,h-.029,h-.019,rim);
    p.plane(-.152,-.126,-d-.0011,h-.025,h-.022,line);
  }
}

function islandTop(g,h,it,M){
  const w=island.w/2,d=island.d/2,a=.882,b=1.373,y=.469;
  // Join the two panels just off the middle. Leave the sink uncovered.
  g.box(-.316,-.314,-d,d,0,h-.0008,edge);
  // The backing sheet ends at the well; it cannot cross the sink opening.
  const work=(x,u,v,t)=>g.box(x,u,v,t,0,h,milk);
  work(-w,-.316,-d,d);
  work(-.314,a,-d,d);
  work(b,w,-d,d);
  work(a,b,-d,-y);
  work(a,b,y,d);
  const p=g.at(0,0,h);
  p.box(a+.009,b-.009,-y+.009,y-.009,-.194,-.189,dish);
  for(const i of [1,-1]){
    const x=i<0?a:b-.016;
    p.box(x,x+.016,-y,y,-.19,.0006,sink);
    p.box(x-.006,x+.022,-y,y,0,.0026,chrome);
    const v=i<0?-y:y-.016;
    p.box(a+.016,b-.016,v,v+.016,-.19,.0006,dish);
    p.box(a+.006,b-.006,v-.006,v+.022,0,.0026,chrome);
  }
  const drain=p.at(1.172,.148);
  drain.turn(0,0,[[-.189,.069],[-.185,.065,steel],[-.184,.048,chrome],[-.187,.038,hole]],14,hole);
  for(let i=0;i<4;i++){
    const s=drain.at(0,0,0,i*.7854);
    s.box(-.041,.041,-.002,.002,-.187,-.185,steel);
  }
  p.turn(1.19,.4,[[-.189,.041],[-.05,.04,edge],[-.028,.02,white],[-.01,.01,white],[.024,.011,rim]],8,body);
  p.box(1.153,1.206,.393,.408,.021,.031,body);
  // Two black rubber pieces on the sink ledge.
  for(const [x,t] of [[1.137,-.554],[1.284,-.549]])
    p.turn(x,t,[[0,.056],[.019,.066,black],[.024,.056,rubber],[.008,.049,hole]],14,rubber);

  // Removable white cover adjacent to the tap and its pair of paper notices.
  const hood=p.at(.527,-.408);
  rounded(hood,.652,.535,.008,0,.023,ivory,body);
  for(const i of [-1,1])hood.box(-.018,.018,.257*i-.012,.257*i+.012,.022,.027,steel);
  const card=hood.at(-.024,.041,.0238,.018);
  card.box(-.153,.153,-.11,.11,0,.001,edge);
  printTop(M,card,"covered",-.153,.153,-.11,.11,.0018);
  const q=hood.at(.104,-.183,.025,-.065);
  q.box(-.11,.11,-.067,.067,0,.002,edge);
  printTop(M,q,"keepClear",-.11,.11,-.067,.067,.003);
  q.tube([.105,-.032,.005],[.105,-.055,.047],.0047,white,edge);
}

function islandTap(g){
  // The free end of the gooseneck hangs down into the bowl.
  g.turn(0,0,[[0,.034],[.012,.034,chrome],[.016,.023,steel],
    [.082,.021,light],[.093,.027,chrome],[.123,.026,steel],[.133,.018,light],[.265,.016,chrome]],14);
  g.tube([-.034,0,.103],[.047,0,.103],.025,chrome,steel,10);
  g.tube([-.023,-.006,.106],[-.057,-.008,.177],.0063,chrome,light);
  const arc=[];
  for(let k=0;k<=14;k++){
    const t=k*Math.PI/14;
    arc.push([.106*(1-Math.cos(t)),0,.265+.106*Math.sin(t)]);
  }
  runTube(g,arc,.015,chrome,10);
  g.tube([.212,0,.265],[.212,0,.205],.0165,light,chrome,12);
  g.tube([.212,0,.221],[.212,0,.214],.0175,steel);
  g.tube([.212,0,.206],[.212,0,.203],.011,steel,hole);
}
function islandRug(g,h){
  const yarn=paint(0x37363c,FELT);
  rounded(g,.812,.923,.009,.002,h-.002,rubber);
  rounded(g,.791,.902,.007,h,.0018,yarn);
}
export const islandFittings={islandStool,islandDoors,islandTop,islandTap,islandRug};
