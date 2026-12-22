// View from the station towards Tokyu Store and the side of the
// Centennial Hall. S__47104037/38/40/43 and IMG_1549 193.63–194.98.
// Retain the three poles aligned with the street in the photos. The
// closer cluster at (132.47,247.98) in the older scan is absent on film.
import { toLngLat } from "./campusCoordinates.js";
import { objectFrame } from "./campus3dJoinery.js";
import { junctionPrint } from "./campus3dJunctionInk.js";

const shafts=[[109.57,242.06],[89.10,234.91],[57.4,224.89]];
const top=[13.08,13.18,13.09];
const wall=[[103.73,238.63],[110.56,240.78],[119.53,243.658],
  [126.27,245.722],[130.894,247.113],[131.512,245.29]];
const beds=[[104.72,237.63,5.42],[108.25,238.34,5.75],[113.09,240.58,5.28],
  [116.64,241.54,5.46],[119.99,242.39,5.18],[124.64,243.86,5.34],
  [128.32,244.42,5.19],[129.90,244.52,5.15]];
const ll=line=>line.map(toLngLat);

// The two horizontal transoms continue around the corner onto the
// sloping glass (47054851 / 54, 1549 199.923 and 202.860). The return
// bars behind the conifers are extrapolated from the first two panes.
export function cornerGlazing(f,matches){
  if(f.type!=="building" || f.height!==5 || f.glass!==5 || f.glassPitch!==1.9 ||
     f.glassFrame!=="light" || f.roof!=="glass" || f.glassRows || f.glassSides ||
     f.glassBase || f.glassTops || f.members || f.panels || f.material ||
     !matches(f,[128.432,238.787,127.201,242.592,116.639,234.948]) ||
     f.cuts?.length!==1 || f.cuts[0].low!==0 ||
     !matches({coords:f.cuts[0].slope},[126.206,241.871,128.432,238.787]))return f;
  const [a,b,c]=f.coords;
  const between=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  const members=[];
  const bar=(start,end,from,to,size=.068)=>members.push({
    coords:[start,end],zs:[from,to],kind:"dark",size});
  for(const h of [1.987,3.718]){
    const knee=between(b,a,h/5);
    bar(a,knee,h,h,.097);
    bar(knee,between(c,a,h/5),h+.022,h+.022,.078);
  }
  bar(a,b,5.012,.018,.105);
  for(let j=1;j<7;j++){
    const t=j/7;
    bar(between(a,c,t),between(b,c,t),5*(1-t)+.024,.024);
  }
  return {...f,glassPitch:1.334,glassFrame:"dark",junctionGlass:true,members};
}

export function westApproach(add,byId,matches) {
  const road=byId.get("rmvizcdpzkzpw");
  if(!road || !matches(road,[153.204,254.996,142.452,253.598,119.997,248.095,84.961,236.812]))return;
  const line=(id,name,kind,coords,height,thickness,part)=>add({id:"x-west-"+id,
    type:"wall",name,kind,coords:ll(coords),height,thickness,junctionPart:part});
  line("wires","百年記念館北側の電柱","bollards",shafts,13.18,.315,"utility");
  if(byId.has("hyaku-main") && byId.has("gate-fence")){
    line("wall","百年記念館側の植栽の石積み","rail",wall,1.14,.211,"verge");
    line("marker","正門西の緑と白の案内柱","bollards",[[131.797,245.557]],2.406,.274,"marker");
    beds.forEach(([x,y,h],j)=>add({id:"x-west-evergreen-"+j,name:"百年記念館側の常緑樹",
      type:"tree",kind:"conifer",westCrown:true,coords:[toLngLat([x,y])],height:h,crown:2.73,trunkDiameter:.196}));
  }
  if(!byId.has("ts-store-e"))return;
  // South return of the store. Two trunks are visible nearest its
  // corner. Remaining spacing is inferred from the longer oblique view.
  const row=x=>[x,252.587+(x-120)*.3221];
  for(const [j,x] of [114.27,110.08,105.798,101.4,97.205].entries())
    add({type:"tree",id:"x-store-row-"+j,name:"東急ストア通り沿いの木",kind:"broad",
      coords:[toLngLat(row(x))],height:5.127+(j%3)*.283,crown:3.531,trunkDiameter:.148});
  line("hedge","東急ストア通り沿いの刈り込み","hedge",[row(94.78),row(115.32)],.723,.703);
  add({type:"marking",id:"x-west-edge",name:"通りの路側帯",kind:"solid",finish:"faded",width:.112,
    coords:ll([[86.17,234.567],[108.63,241.672],[119.747,245.266],[135.57,249.149]])});
}

const grey=[.504,.481,.448,1],alloy=[.399,.394,.382,.625],steel=[.337,.328,.304,.625];
const wire=[.125,.132,.141,1],black=[.157,.151,.151,1],cream=[.85,.816,.747,1];
function lines(m,pts,heights){
  const a=Math.atan2(.322,1);
  const knot=(i,y,z)=>{
    const p=pts[i];
    return [p[0]-y*Math.sin(a),p[1]+y*Math.cos(a),heights[i]+top[i]+z];
  };
  const base=objectFrame(m,0,[0,0]);
  for(let i=0;i<pts.length;i++){
    const mast=objectFrame(m,heights[i],pts[i],a);
    const H=top[i];
    mast.turn(0,0,[[-.212,.17],[.087,.17,steel],[.111,.156,grey],
      [H-.067,.099,grey],[H,.094,alloy]],10,alloy);
    for(const z of [1.446,H-4.64,H-2.83,H-1.19,H-.562,H-.073])
      mast.tube([0,0,z-.019],[0,0,z+.019],.162-z*.004,steel,null,9);
    // Brackets, insulators, transformer and lower bundled connection.
    for(const z of [H-1.288,H-.44]){
      mast.box(-.041,.041,-1.021,1.343,z-.044,z+.048,alloy);
      for(const t of [-1,1])mast.tube([0,0,z-.51],[0,t*.83,z],.021,steel,null,6);
      for(const y of [-.973,.542,1.273]){
        mast.tube([0,y,z],[0,y,z+.206],.034,steel,alloy,6);
        for(let n=0;n<2;n++){
          const q=z+.079+n*.069;
          mast.tube([0,y,q],[0,y,q+.041],.081,cream,cream,6);
        }
      }
    }
    if(i!==2){
      mast.box(-.273,.376,.16,.594,H-2.895,H-2.799,steel);
      mast.turn(.078,.37,[[H-2.834,.214],[H-2.05,.214,alloy],[H-2.02,.238,grey]],10,grey);
    }
    mast.box(-.044,.044,-.754,.758,H-4.146,H-4.063,alloy);
    for(const s of [-1,1]){
      mast.box(-.12,.12,s*.714-.047,s*.714+.047,H-4.198,H-3.904,black);
    }
    const loop=[[.062,.542,-.187],[.212,.52,-.401],[.242,.752,-.781],[.232,.91,-1.541],
      [.123,.812,-2.161],[.216,.544,-2.221],[.194,.274,-1.292],[.048,.49,-1.065]];
    const pt=([x,y,z])=>[x,y,H+z];
    for(let k=1;k<loop.length;k++)mast.tube(pt(loop[k-1]),pt(loop[k]),.021,wire,null,5);
    if(i===0){
      mast.tube([0,.103,5.952],[0,.803,6.061],.034,steel,null,7);
      mast.box(-.113,.113,.583,1.361,6.025,6.135,alloy);
      mast.box(-.092,.092,.737,1.323,6.008,6.025,cream);
    }
    if(i===0)continue;
    for(const [y,z,r] of [[-.973,-.234,.012],[.542,-.234,.012],[1.273,-.234,.012],
      [.542,-1.078,.013],[.714,-4.038,.021],[-.714,-4.038,.018]]){
      const p=knot(i-1,y,z),q=knot(i,y,z);
      let v=p;
      for(let j=1;j<=7;j++){
        const s=j/7;
        const u=p.map((n,k)=>n+s*(q[k]-n));
        u[2]-=(i===1?.37:.687)*4*s*(1-s);
        base.tube(v,u,r,wire,null,4);
        v=u;
      }
    }
  }
}

function wallCourse(m,p,z){
  const stone=[.381,.35,.293,1],cap=[.544,.489,.401,1];
  for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);
    const g=objectFrame(m,z[i-1],a,Math.atan2(dy,dx)),n=Math.ceil(L/.94);
    for(let j=0;j<n;j++){
      const x=j*L/n,y=x+L/n,t=(z[i]-z[i-1])*(j+.5)/n;
      g.box(x,y,-.086,.086,t-.284,t+.794,black);
      for(let k=0;k<3;k++){
        const b=t+k*.286-.085;
        const shade=.758+.261*((j*7+k*3)%8)/7;
        g.box(x+.004,y-.004,-.101,.101,b,b+.278,[stone[0]*shade,stone[1]*shade,stone[2]*shade,1]);
      }
      g.box(x,y,-.117,.117,t+.754,t+.841,cap);
      g.box(x,y,-.764,-.119,t+.39,t+.837,[.224,.25,.128,1]);
      if(i===p.length-1)continue;
      g.box(x-.021,x+.022,-.039,.008,t+.837,t+1.782,alloy);
      for(const h of [.997,1.741])g.box(x,y,-.036,.008,t+h,t+h+.025,alloy);
      for(let k=1;k<6;k++){
        const s=x+(y-x)*k/6;
        g.box(s-.008,s+.008,-.023,-.009,t+1.016,t+1.744,alloy,false);
      }
    }
  }
}

function marker(g,finishes,night){
  // S__47104043. Retain the two covered inserts and the pale lower panel.
  // Only the pictogram, heading and address are legible at this size.
  const green=[.124,.486,.286,1],mint=[.516,.754,.609,1],paint=[.927,.918,.866,1];
  g.box(-.141,.141,-.039,.039,-.06,2.406,grey);
  g.box(-.152,.152,-.052,.052,.422,2.395,paint);
  g.plane(-.146,.146,-.055,1.107,2.111,mint);
  for(const h of [1.155,1.642])g.plane(-.119,.141,-.058,h,h+.422,[.841,.847,.831,1]);
  g.plane(-.141,.141,-.056,.538,.871,[.712,.812,.778,1]);
  for(const h of [.902,.972])g.plane(-.136,.134,-.056,h,h+.04,mint);
  junctionPrint(finishes,g,"shelter",0,-.058,2.138,.177,.042,night);
  junctionPrint(finishes,g,"address",0,-.058,.492,.242,.047,night);
  const bar=(x,z,u,w)=>g.tube([x,-.061,z],[u,-.061,w],.013,green,green,5);
  g.plane(-.105,.105,-.056,2.165,2.37,[.818,.871,.735,1]);
  g.tube([.005,-.058,2.331],[.005,-.068,2.331],.024,green,green,9);
  bar(.012,2.295,-.016,2.239);bar(-.016,2.239,-.068,2.194);bar(-.016,2.239,.05,2.19);
  bar(-.071,2.261,-.026,2.292);bar(-.026,2.292,.076,2.253);bar(-.099,2.177,.105,2.177);
}

export function westFitting(m,part,p,z,finishes,night){
  if(part==="utility")lines(m,p,z);
  if(part==="verge")wallCourse(m,p,z);
  if(part==="marker")marker(objectFrame(m,z[0],p[0],1.963),finishes,night);
}
