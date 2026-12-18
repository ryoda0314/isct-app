// West gable seen across the delivery drive from the Tsubame deck.
// IMG_1375 107.900 / 272.133 / 279.167, IMG_1488 47.600 / 48.767,
// IMG_1078 240.233. The footprint, the roof and the other three sides
// come from the existing point-cloud survey for circle-building-2.
import { toXY, toLngLat } from "./campusCoordinates.js";
import { objectFrame } from "./campus3dJoinery.js";

const pairs=[[1.943,3.674],[3.806,5.527],[5.639,7.358]];
const door=[1.934,3.665],covers=[.995,4.143,5.115,6.456];
const lip=4.823,foot=6.016,run=.80,count=5,front=2.157;
const posts=[1.934,3.724];
const railEnd=5.964;
const ref="cr2-main";
const mid=(a,b)=>(a+b)/2;

// u increases from left to right in 1375 at 279.167, v points
// toward the drive. The host is the sole source of the orientation.
function frame(f){
  const [a,,,p]=f.coords.map(toXY);
  const angle=Math.atan2(a[1]-p[1],a[0]-p[0]),c=Math.cos(angle),s=Math.sin(angle);
  const xy=(u,v=0)=>toLngLat([p[0]+c*u+s*v,p[1]+s*u-c*v]);
  const ring=(l,r,b,t)=>[xy(l,t),xy(r,t),xy(r,b),xy(l,b)];
  const uv=ll=>{
    const [x,y]=toXY(ll);
    return [(x-p[0])*c+(y-p[1])*s,(x-p[0])*s-(y-p[1])*c];
  };
  return {xy,ring,uv};
}

function exterior(f,{xy,uv},floor){
  // Coarse and detailed building meshes both need the apertures.
  // Do not leave the provisional low window behind the glazed door.
  const windows=f.windows.filter(w=>!w.coords.every(p=>Math.abs(uv(p)[1])<.032));
  const opening=(a,b,bottom,top,extra)=>({kind:"opening",coords:[xy(a),xy(b)],bottom,top,...extra});
  windows.push(...pairs.map(([a,b])=>opening(a,b,4.045,5.381,{panes:2})));
  windows.push(opening(...door,.05,2.15,floor?{leafFloor:"cr2-1f"}:{kind:"glassdoor",panes:2}));
  return {...f,clubWest:true,windows};
}

function westFloor(f,{xy,ring,uv}){
  const low=f.id==="cr2-1f";
  const walls=f.walls.map(w=>{
    if(w.kind!=="ext" || !w.coords.every(p=>Math.abs(uv(p)[1])<.03))return w;
    return low?{...w,wins:[],doors:[[...door,"left"]],doorFinish:"glass",split:.5,hardware:"clubWest"}
      :{...w,wins:pairs.map(([a,b])=>[a,b,4.045-f.z,5.381-f.z])};
  });
  if(!low)return {...f,clubWest:true,walls};
  const items=f.items.slice(),stairs=f.stairs.slice();
  const solid=(kind,l,r,b,t,z0,z1)=>items.push({kind,coords:ring(l,r,b,t),z0,z1,clubPart:true});
  solid("platform",0,lip,0,front,-1.245,0);
  // Fixed ledge below the equipment stops short of the stair.
  solid("platform",lip,9.304,0,.79,-1.245,0);
  solid("box",7.935,8.578,.318,.774,0,1.736);
  solid("box",4.154,4.545,1.741,2.047,0,.476);
  for(const x of posts)solid("box",x-.054,x+.054,1.689,1.797,0,2.46);
  for(const x of covers)solid("box",x-.279,x+.279,0,.294,1.32,2.508);
  for(const [a,b,z0,z02] of [[2.17,lip,0,0],[lip,railEnd,0,-run]]){
    walls.push({kind:"rail",coords:[xy(a,front-.021),xy(b,front-.021)],z0,z02,
      h:1.066,h2:1.066,t:.038,clubGuard:true});
  }
  // The side cheek hides the treads. Five risers are an estimate from
  // the 0.8 m drop and 1.19 m going, not a count from the video.
  const line=mid(.79,front);
  stairs.push({kind:"stone",coords:[xy(foot,line),xy(lip,line)],z0:-run,rise:run,
    steps:count,width:front-.79,flush:true,clubFlight:true});
  return {...f,clubWest:true,walls,stairs,items};
}

function apron({xy},street,toe){
  // Read the two break heights on the W5 approach. The club steps
  // stay level when the road crossfall is adjusted.
  const high=street.grade?.[0]??30.03,low=street.grade?.at(-1)??29.94;
  const middle=toe?.grade?.[3]??29.871;
  const paved=(id,rows)=>{
    const p=[...rows.map(r=>r[0]),...rows.map(r=>r[1]).reverse()];
    return {id:"cr2-west-"+id,type:"surface",name:"サークル棟2 西側の舗装",
      kind:"brick",paving:"arcadeBrick",pavingBearing:98,coords:p.map(([u,v])=>xy(u,v)),
      grade:p.map(q=>q[2]),groundBlend:.285,sections:true};
  };
  return [
    // Continue the survey through the rim of cr2-g-pad. The grade
    // changes inside the plinth, before the first riser.
    // This also suppresses the campus's default 1.2 m retaining wall
    // across the doors and below the short flight in both meshes.
    paved("plinth",[-.54,.031,.509,.79].map((v,i)=>{
      const z=i<2?30.739:29.953;
      return [[-.023,v,z],[9.314,v,z]];
    })),
    paved("bed",[[[0,.79,29.953],[0,front,30.01]],
      [[lip,.79,29.953],[lip,front,29.952]]]),
    paved("approach",[
      [[.015,front,30.01],[.015,5.555,29.803]],
      [[3.652,front,29.97],[3.652,3.812,middle]],
      [[3.837,front,29.962],[3.837,3.723,high]],
      [[lip,front,29.952],[lip,3.717,high*.79+low*.21]],
      [[foot,front,29.95],[foot,3.711,high*.55+low*.45]],
      [[8.786,front,29.965],[8.786,3.695,low]],
    ]),
    paved("foot",[
      [[lip,.79,29.952],[lip,front,29.952]],
      [[foot,.79,29.95],[foot,front,29.95]],
      [[8.786,.79,29.965],[8.786,front,29.965]],
    ]),
    // The concrete base continues under both side canopies. Keep
    // the return against the south row of stores out of the drive.
    paved("north-edge",[
      [[-2.164,1.446,30.85],[.015,1.446,30.85]],
      [[-2.164,2.003,30.85],[.015,2.003,30.85]],
      [[-2.164,2.074,30.206],[.015,2.074,30.012]],
      [[-2.164,2.811,30.093],[.015,2.811,29.971]],
    ]),
    paved("south-edge",[
      [[9.314,.013,30.85],[11.471,.013,30.85]],
      [[9.314,.59,30.85],[11.471,.59,30.85]],
      [[9.314,.654,29.967],[11.471,.654,30.105]],
      [[9.314,1.369,29.967],[11.471,1.369,30.085]],
    ]),
  ];
}

export function circleWest(features){
  const host=features.find(f=>f.id===ref);
  if(!host || host.clubWest || host.coords.length!==4 || !host.windows)return features;
  const W=frame(host),withFloor=features.some(f=>f.id==="cr2-1f");
  const out=features.map(f=>{
    if(f===host)return exterior(f,W,withFloor);
    if(f.id==="cr2-1f" || f.id==="cr2-2f")return westFloor(f,W);
    return f;
  });
  const street=features.find(f=>f.id==="w5-g-street");
  if(street)out.push(...apron(W,street,features.find(f=>f.id==="w5-street-club-toe")));
  return out;
}

const rgb=n=>[(n>>16)/255,(n>>8&255)/255,(n&255)/255,1];
const steel=rgb(0x434342),sill=rgb(0x393639),putty=rgb(0x72706e);
const rim=rgb(0x965e51),flashing=rgb(0x534847),panel=rgb(0xd69993);
const light=rgb(0xc6c1bf),rose=rgb(0xe5ceca),joint=rgb(0x94817d);
const cement=rgb(0x98918c),cap=rgb(0xb6b3ae);
function lit(night,day,late){
  const a=rgb(day),b=rgb(late);
  return [0,1,2].map(i=>a[i]+night*(b[i]-a[i])).concat(.5);
}

function gable(F,night){
  const {plane,box,face}=F;
  // The sheet cladding follows a 10-bay grid. Keep real cut-outs at
  // the three sashes and at the double door below the left sash.
  const wall=(x0,x1,z0,z1)=>{
    const w=9.313/10;
    for(let i=0;i<10;i++){
      const a=Math.max(x0,i*w),b=Math.min(x1,(i+1)*w);
      if(b-a<.002)continue;
      plane(a,b,-.029,z0,z1,joint);
      const x=Math.max(a,i*w+.007),y=Math.min(b,(i+1)*w-.007);
      if(y>x)plane(x,y,-.032,z0,z1,(i%3===2)?rgb(0xdbc6c3):rose);
    }
  };
  wall(0,door[0],0,2.15);
  wall(door[1],9.313,0,2.15);
  wall(0,9.313,2.15,4.045);
  for(let i=0;i<=pairs.length;i++)wall(i?pairs[i-1][1]:0,pairs[i]?.[0]??9.313,4.045,5.381);
  wall(0,9.313,5.381,5.955);
  for(const h of [1.439,2.958,3.131,4.456,5.968]){
    const holes=h<2.16?[door]:h>4&&h<5.4?pairs:[];
    for(let i=0;i<=holes.length;i++)plane(i?holes[i-1][1]:0,holes[i]?.[0]??9.313,-.035,h-.007,h+.007,joint);
  }
  for(const [a,b,za,zb] of [[0,4.64,5.968,6.777],[4.64,9.313,6.777,5.946]]){
    face([a,-.032,5.953],[b,-.032,5.953],[b,-.032,zb],[a,-.032,za],[0,-1,0],rose);
    for(let i=1;i<=4;i++){
      const t=i/5,x=a+(b-a)*t;
      plane(x-.007,x+.007,-.035,5.94,za+(zb-za)*t,joint);
    }
  }
  face([4.32,-.047,6.251],[4.99,-.047,6.251],[4.99,-.047,6.43],[4.32,-.047,6.43],[0,-1,0],steel);
  face([4.32,-.047,6.43],[4.99,-.047,6.43],[4.65,-.047,6.572],[4.65,-.047,6.572],[0,-1,0],steel);
  // At 1078 240.233 the upper strip above the blinds glows on all
  // three pairs. At 1375 278.700 the first bay shows two screen edges.
  pairs.forEach(([a,b],i)=>{
    const lo=4.045,hi=5.381;
    const centre=mid(a,b)-(i===1?.09:0);
    for(const x of [a,centre,b])box(x-.026,x+.026,-.082,.115,lo,hi,sill);
    box(a,b,-.091,.107,lo-.015,lo+.061,sill);
    box(a,b,-.071,.107,hi-.048,hi+.012,sill);
    for(const [j,[l,r]] of [[a,centre],[centre,b]].entries()){
      const dark=(i===1 && j===0)||i===0&&j===1;
      const tint=lit(night,dark?0x707888:0xa3a5a5,dark?0x5a6063:0x888a85);
      const sky=lit(night,dark?0x505a69:0x757e87,0xfffdf2);
      const line=hi-.292-.013*(i-j);
      plane(l,r,.061,lo,line,tint);
      plane(l,r,.061,line,hi,sky);
      box(l,r,.023,.06,line-.018,line,putty);
    }
    if(i===0){
      for(const x of [a+.412,b-.464])box(x-.011,x+.011,-.063,-.034,lo+.052,hi-.042,sill);
    }
    if(i<2){
      const x=centre+(i?-.371:.027);
      plane(x,x+.348,-.061,4.135,4.30,lit(night,0xcfceca,0x979992));
      plane(x+.053,x+.281,-.063,4.204,4.22,putty);
    }
  });
  // The unlabelled rose enclosures stay shallow, including their
  // lids and the dark 2 cm gap below the folded front.
  for(const x of [...covers,.981,8.381]){
    const t=x===.981 || x>8;
    const a=t?4.435:1.397,b=t?5.675:2.589;
    box(x-.275,x+.275,-.298,-.036,a,b,rim);
    box(x-.261,x+.261,-.311,-.169,a+.035,b-.017,panel);
    box(x-.283,x+.283,-.324,-.025,b-.036,b,panel);
    for(const u of [x-.229,x+.229])plane(u-.007,u+.007,-.313,a+.052,b-.06,rim);
  }
  box(5.025,5.206,-.195,-.052,1.127,1.415,light);
  F.tube([5.116,-.195,1.335],[5.116,-.221,1.335],.039,steel,lit(night,0x892d27,0xff5731));
  box(7.935,8.578,-.774,-.318,.051,1.787,light);
  box(7.91,8.591,-.796,-.302,1.753,1.787,light);
  plane(7.936,8.577,-.776,.059,.426,putty);
  plane(8.186,8.324,-.777,1.35,1.581,sill);
  box(7.265,7.643,-.233,-.054,1.236,1.551,putty);
  for(const [x,h] of [[7.389,1.268],[7.794,2.683]]){
    F.tube([x,-.141,.06],[x,-.141,h],.017,light,null,6);
    F.tube([x,-.134,h],[x,-.029,h],.022,light,null,6);
  }
}

function porch(F,night){
  const {box,face,tube}=F;
  for(const x of posts) {
    box(x-.055,x+.055,-1.797,-1.689,.05,2.514,rim);
    box(x-.089,x+.089,-1.831,-1.654,.051,.147,cement);
    box(x-.071,x+.071,-1.873,-.013,2.447,2.582,rim);
  }
  const ridge=2.82;
  for(const sign of [-1,1]){
    const g=F.at(ridge,0,0,0);
    const P=(x,y,z=0)=>[x*sign,y,2.774-x*.184+z];
    const normal=[.181*sign,0,.984];
    g.face(P(0,-1.958),P(1.243,-1.958),P(1.243,0),P(0,0),normal,flashing);
    g.face(P(0,-1.954,-.045),P(1.243,-1.954,-.045),P(1.243,-.02,-.045),P(0,-.02,-.045),
      normal.map(q=>-q),light);
    for(const y of [-1.959,-1.754,-.149])
      g.face(P(0,y),P(1.246,y),P(1.246,y,-.084),P(0,y,-.084),[0,-1,0],rim);
    for(let i=0;i<6;i++){
      const x=.199*i;
      g.box(x*sign-.026,x*sign+.026,-1.944,-.12,2.66-.184*x,2.74-.184*x,putty);
    }
    g.box(sign*1.22-.041,sign*1.22+.041,-1.945,-.041,2.421,2.557,rim);
  }
  box(2.43,3.199,-.27,-.081,2.277,2.439,putty);
  F.plane(2.473,3.164,-.272,2.309,2.402,lit(night,0xe4e3da,0xfffff3));
  // Steel uprights and four sloping bars in the side view.
  const y=-front+.021;
  const post=(x,z)=>tube([x,y,z-.023],[x,y,z+1.063],.019,steel,sill,8);
  for(const x of [2.17,3.501,lip])post(x,.05);
  post(railEnd,.05-run);
  for(const h of [.267,.531,.791,1.059]){
    const z=.05+h;
    tube([2.17,y,z],[lip,y,z],h>1?.021:.014,steel,sill,7);
    tube([lip,y,z],[railEnd,y,z-run],h>1?.021:.014,steel,sill,7);
  }
  box(0,lip,-front,0,-1.196,.05,cement);
  box(lip,9.304,-.79,0,-1.196,.05,cement);
  box(-2.158,0,-2.126,-1.683,-1.20,.141,cement);
  box(9.304,11.468,-.738,-.169,-1.196,.141,cement);
  box(0,9.304,-.063,0,.052,.139,steel);
  // Small red cabinet on the landing at 279.167. Avoid inventing
  // a legend on the dark name plate.
  box(4.154,4.545,-2.047,-1.741,.051,.526,rim);
  box(4.182,4.52,-2.05,-1.947,.064,.513,rgb(0xb67166));
  F.plane(4.223,4.488,-2.052,.373,.462,steel);
  for(let i=0;i<4;i++)F.plane(4.233+i*.063,4.273+i*.063,-2.054,.382,.452,cap);
  box(0,lip,-front-.009,0,.023,.052,cap);
  for(let i=0;i<count-1;i++){
    const a=lip+(foot-lip)*i/(count-1),b=lip+(foot-lip)*(i+1)/(count-1);
    const z=.05-(i+1)*run/count;
    box(a,b,-front,-.79,-.992,z,cement);
    box(a,b+.007,-front,-.79,z-.018,z+.003,cap);
  }
  face([lip,-front-.005,.043],[foot,-front-.005,-.761],[foot,-front-.005,-1.19],
    [lip,-front-.005,-1.19],[0,-1,0],cement);
}

export function clubWestFacade(m,ring,g0,night){
  const [a,,,p]=ring;
  const F=objectFrame(m,g0,p,Math.atan2(a[1]-p[1],a[0]-p[0]));
  gable(F,night);
  porch(F,night);
}
