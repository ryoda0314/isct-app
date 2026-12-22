// The light beside the north signal has two opposing lamps. In
// IMG_1549 179.243–188.105 the discs pass one another as the person
// approaches the crossing. Neither sign is on the signal pole.
import { toXY } from "./campusCoordinates.js";
import { objectFrame } from "./campus3dJoinery.js";
import { parkingPlate } from "./campus3dJunctionSignals.js";
import { SIGNAL_PAINT as coat } from "./campus3dSignalCycle.js";

export const NORTH_NOTICE="ookayamaBicycleNotice";
export const northLampHeads=[
  {dx:.832,dy:.136,h:4.806},
  {dx:-1.003,dy:.062,h:5.969}
];
const iron=[.234,.168,.147,coat],cap=[.317,.249,.208,coat],paint=[.687,.674,.628,coat];
const steel=[.558,.553,.536,coat],shadow=[.138,.126,.129,1];

// IMG_1549 179.243 / 181.212 / 183.182. Three grey troughs, each
// raised on short pads. Only the near face of each badge is legible.
// Case and planting remain independently addressable editor objects.
export function northPot(m,f,groundAt,night){
  const ring=f.coords.map(toXY),[a,b,c]=ring;
  const middle=[(a[0]+c[0])/2,(a[1]+c[1])/2];
  const base=groundAt(f.coords[0]);
  if(!Number.isFinite(base))return;
  const angle=Math.atan2(c[1]-b[1],c[0]-b[0]);
  const g=objectFrame(m,base+.077,middle,angle);
  const tone=(r,g,b)=>[r,g,b].map(v=>v*(1-.59*night)).concat(1);
  const X=Math.hypot(c[1]-b[1],c[0]-b[0])/2,Y=Math.hypot(b[1]-a[1],b[0]-a[0])/2;
  if(f.stationPot==="case"){
    const wall=tone(.578,.578,.53),lip=tone(.759,.747,.684),pad=tone(.47,.324,.207);
    for(const x of [X-.101,-X+.101])for(const y of [Y-.073,-Y+.073])
      g.box(x-.065,x+.065,y-.056,y+.056,-.043,.068,pad);
    g.box(-X,X,-Y,Y,.057,.405,wall);
    for(const y of [-Y,Y]){
      g.box(-X-.012,X+.012,y-.014,y+.014,.39,.434,lip);
      g.box(-X,X,y-.004,y+.004,.064,.085,steel);
    }
    for(const x of [-X,X])g.box(x-.013,x+.013,-Y+.014,Y-.014,.39,.434,lip);
    g.tube([0,-Y,.276],[0,-Y-.007,.276],.062,steel,paint,16);
    g.tube([0,-Y-.007,.276],[0,-Y-.011,.276],.056,paint,tone(.927,.913,.856),16);
    return;
  }
  g.box(-X,X,-Y,Y,.398,.413,tone(.225,.191,.137));
  let seed=Math.round(middle[1]*1831);
  const next=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const shades=[[.31,.408,.19],[.433,.522,.254],[.531,.61,.379],[.289,.346,.191],
    [.573,.633,.457],[.477,.543,.296]].map(c=>tone(...c));
  for(let j=0;j<104;j++){
    const x=(next()*2-1)*X,y=(next()*2-1)*Y,az=j*2.4+next()*.44;
    const u=Math.cos(az),v=Math.sin(az),r=.077+.141*next(),w=.009+.024*next();
    const height=.526+next()*.138;
    const start=[x,y,.409],end=[x+u*r,y+v*r,height-.113*next()];
    const l=[x+u*r*.357-v*w,y+v*r*.357+u*w,height];
    const h=[l[0]+2*v*w,l[1]-2*u*w,height-.022];
    g.face(start,h,end,l,[-u*.741,-v*.741,.672],shades[Math.floor(next()*shades.length)]);
  }
}

function lantern(g,head,night){
  const {dx,dy,h}=head;
  const a=Math.atan2(dy,dx),d=Math.hypot(dx,dy),r=g.at(0,0,0,a);
  const hi=h+(dx>0?-.183:.398);
  r.tube([.04,0,hi],[d-.095,0,h+.084],.034,iron,cap,8);
  r.tube([0,0,hi-.074],[0,0,hi+.068],.092,cap,null,9);
  r.box(.068,.141,-.042,.042,hi-.071,hi+.084,iron);
  const q=r.at(d,0,h);
  q.box(-.304,.245,-.131,.131,.037,.129,iron);
  q.box(-.247,.212,-.109,.109,.128,.148,cap);
  q.box(-.257,.239,-.109,.109,.015,.038,shadow);
  q.box(-.221,.216,-.096,.096,0,.017,night>.12?[1,.871,.682,.5]:[.796,.782,.742,1]);
  for(const v of [-1,1]){
    q.tube([.233,.088*v,.071],[.276,.038*v,.071],.056,iron,iron,7);
    q.box(-.189,.191,v*.132-.004,v*.132+.004,.064,.078,cap);
  }
}

function roadPlates(m,g,p,z,finishes,night){
  // Two brackets for each post-mounted disc and the small arrow below.
  // The plate on the east is seen from the back throughout the turn.
  for(const h of [2.684,3.097]){
    g.tube([0,0,h-.016],[0,0,h+.016],.103,steel,null,10);
    g.box(-.416,.515,-.025,.023,h-.021,h+.021,steel);
    g.box(-.103,.103,-.071,.068,h-.05,h+.049,paint);
    for(const x of [-.406,.466])g.box(x-.029,x+.028,-.061,.061,h-.034,h+.034,shadow);
  }
  for(const [x,angle,scale] of [[-.405,332,1.19],[.457,203,1.43]]){
    const r=objectFrame(m,z,[p[0]+x,p[1]],Math.PI-angle*Math.PI/180,scale);
    const shift=3.041/scale-2.451;
    parkingPlate(r.at(0,0,shift),finishes,night);
    const rear=r.at(0,0,shift+2.451);
    rear.box(-.018,.018,-.016,.014,-.402,.197,paint);
    for(const h of [.156,-.139,-.314]){
      rear.box(-.034,.034,.012,.023,h-.019,h+.019,steel);
      rear.tube([0,.021,h],[0,.032,h],.007,paint,shadow,6);
    }
  }
  // A separate small fitting on the plaza side, above the sign.
  g.box(.075,.256,-.119,.101,3.369,3.457,shadow);
  g.box(.252,.266,-.109,.091,3.374,3.43,paint);
  for(let i=0;i<7;i++)g.box(.265,.271,-.108+i*.028,-.1+i*.028,3.373,3.433,cap);
}

export function northPlate(m,f,groundAt,finishes,night){
  const [a,,b]=f.coords.map(toXY),p=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const z=groundAt(f.coords[0]);
  if(!Number.isFinite(z))return;
  const g=objectFrame(m,z,p);
  g.turn(0,0,[[-.094,.114],[.139,.114,iron],[.166,.099,cap],
    [.924,.094,iron],[.956,.082,cap],[5.984,.066,iron],
    [6.495,.059,iron],[6.538,.062,cap]],12,cap);
  for(const h of [.446,.917,2.31,3.383,4.724,6.35])
    g.tube([0,0,h-.012],[0,0,h+.012],h<1?.102:.09,cap,null,8);
  g.box(-.059,.055,.074,.096,.47,.513,paint);
  for(const head of northLampHeads)lantern(g,head,night);
  roadPlates(m,g,p,z,finishes,night);

  // Slender metal legs meet the near face of the guardrail. The paper
  // and its frame are shallow enough to see past from the side.
  const w=g.at(-.312,-.565,.021,Math.PI/2);
  for(const x of [-.264,.264]){
    w.tube([x,0,-.075],[x,0,1.543],.012,steel,steel,6);
    w.box(x-.014,x+.014,-.019,.019,.178,1.559,iron);
    for(const h of [.416,.673])w.box(x-.018,x+.018,.012,.213,h-.014,h+.014,steel);
  }
  w.box(-.251,.251,-.011,.013,.193,1.543,paint);
  for(const h of [.195,1.543])w.box(-.269,.269,-.024,.022,h-.013,h+.013,iron);
  if(!finishes.has(NORTH_NOTICE))finishes.set(NORTH_NOTICE,[]);
  finishes.get(NORTH_NOTICE).push({
    face:[[-.249,.209],[.249,.209],[.249,1.529],[-.249,1.529]].map(([x,h])=>w.pt([x,-.014,h])),
    normal:w.world([0,-1,0]),highlight:[.088,.102,.128,.42*night],
    uvRect:[.02,.01,.98,.99]
  });
}

// Vertical columns read from right to left in IMG_1549 at 187.105 s.
// Only the readable lines were transcribed. The blocks and diagram
// below represent their arrangement, not a usable map or instructions.
export function northNoticeInk(g,size){
  const paper="#eae4d4",navy="#244178",ink="#282629",red="#a33830";
  g.scale(size/201,size/512);
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const text=(s,x,y,size,c,width,bold=600)=>{
    g.fillStyle=c;g.font=bold+' '+size+'px "Yu Gothic",Meiryo,sans-serif';
    g.textAlign="center";g.textBaseline="middle";
    g.fillText(s,x,y,width);
  };
  const line=(pts,c,t)=>{
    g.beginPath();g.lineWidth=t;g.strokeStyle=c;
    for(const [i,[x,y]] of pts.entries())if(!i)g.moveTo(x,y);else g.lineTo(x,y);
    g.stroke();
  };
  box(0,0,201,512,paper);
  box(2,2,197,58,navy);
  box(11,13,46,35,"#efc74a");
  for(const x of [21,47]){
    g.beginPath();g.arc(x,36,7,0,Math.PI*2);g.strokeStyle=ink;g.lineWidth=1.5;g.stroke();
  }
  line([[21,36],[28,24],[35,36],[21,36],[41,25],[47,36]],ink,1.6);
  line([[16,16],[53,45]],red,3.3);
  text("自転車等放置禁止区域",124,28,14.3,paper,122);
  for(let i=0;i<22;i++)box(65+i*5.3,41,3.8,4.2,paper);
  ["放置されている","自転車や原動機付","自転車は、通行の","障害や緊急活動等","の支障になるので","撤去します。"].forEach((str,i)=>{
    [...str].forEach((s,j)=>text(s,173-i*28.9,83+j*21.4,19,(i===5&&j<2)||(i===0&&j<2)?red:ink,19,600));
  });
  box(6,255,189,29,navy);
  const rows=(x,y,w,n,gap,t,c)=>{
    for(let j=0;j<n;j++)for(let i=0;i<w-(j%4)*2;i++)
      box(x+i*t,y+j*gap,t*(i%7?.69:.4),t*(i%4?.75:.47),c);
  };
  rows(10,261,33,2,10,5.4,paper);
  rows(13,298,24,1,7,5.1,ink);
  rows(13,312,37,2,6,4.43,"#635e5a");
  rows(13,331,16,11,9,4.5,"#656467");
  rows(13,452,39,5,8,4.35,"#59585d");
  box(98,327,87,92,"#cfc9c1");box(99,328,85,90,"#ebe3d6");
  for(let j=0;j<6;j++){
    line([[101+j*13,330],[105+j*11,369],[109+j*14,416]],"#c3b6a3",1.7);
    line([[100,338+j*13],[149,331+j*13],[183,345+j*13]],"#c3b6a3",1.6);
  }
  line([[101,382],[137,371],[154,353],[181,361]],"#ac6557",2.2);
  box(131,358,6,5,navy);
  box(98,419,87,22,"#e3c277");rows(102,424,17,2,8,4.48,ink);
}
