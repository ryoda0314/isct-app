// 北地区の入口は、大学の各階案内を敷地の方位に戻してから外壁上に採寸。
// 表は [輪郭, 高さ, 辺, 辺に沿う玄関中心, 上端, 踊り場奥行き, 幅, 段数, 下端, 階段長]。
// 段数の一部、寸法、裏側の意匠は推定。後から編集された建物には上書きしない。
import {toXY,toLngLat} from "./campusCoordinates.js";
import {ringDirection,wallFrame} from "./campus3dEnvelope.js";

const north = {
  n1:[3765302839,14.65,1,5.23,.495,2.715,2.49,3,.034,.673],
  n2:[1205767407,21.35,2,8.776,.065],
  n3:[1160958357,33.6,3,28.339,.126],
  "n12-link":[983584299,14.5],
  ne1:[1498110501,7.7,9,4.681,.332,1.443,2.37,3,-.088,.72],
  ne2:[2034809725,7.65,3,8.213,.243,1.197,2.32,3,-.193,.728],
  ne2b:[1807648303,11.1,0,8.216,.012],
  ne3a:[4077747909,8.14,0,7.238,.133],
  ne3b:[1044209069,7.42],
  ne4:[1261175093,7.95,1,2.986,1.236,1.543,2.377,8,-.081,1.97],
  ne5:[816564239,4.05,2,5.075,.157,1.157,2.38,2,-.14,.321],
  ne6:[3178773601,8.17,6,7.98,.119],
  ne7:[425382083,5.01,2,9.502,.329,1.836,2.89,2,.042,.383],
  ne8:[3052941485,8.27,2,5.272,.107],
  circle5:[1158429601,3.42,1,9.682,.116,1.24,2.28,2,-.141,.37],
  circle6:[3181017381,4.2,1,16.709,.069],
  "80th":[2024690321,7.72,1,11.533,.465,1.697,2.444,5,-.376,1.296],
  hoken:[3776409485,7.14,1,10.398,.299],
};
const opening={n2:[212234901,3.43],n3:[2963710653,4.14]};

export function northShell(f,key,hash,put) {
  const parts=north[key];
  if(!Array.isArray(parts)||f.northSite||hash(f.coords)!==parts[0]||f.height!==parts[1]||
    f.windows?.length||f.panels?.length||(f.base||0)!==(key==="n12-link"?3.65:0))return f;
  const cut=opening[key];
  if(cut){
    const hole=f.carves?.[0];
    if(!hole||f.carves.length!==1||hole.bottom||hole.top!==cut[1]||hash(hole.coords)!==cut[0])return f;
  }else if(f.carves?.length)return f;
  const [, ,i,x,z,depth,width,steps,low,run]=parts;
  const shell={...f,northSite:key};
  // 連絡通路は屋根まで覆われた塔ではなく、手すり越しに空が見える3枚の床。
  if(key==="n12-link")return {...shell,height:4.004};
  if(i===undefined)return shell;
  shell.northDoor={edge:i,x,z,depth,width};
  const p=f.coords.map(toXY);
  const e=wallFrame(null,p[i],p[(i+1)%p.length],ringDirection(p),0);
  const ref=f.groundRef||toLngLat(p.reduce(([s,t],[a,b])=>[s+a/p.length,t+b/p.length],[0,0]));
  const deck=(suffix,name,a,b,w,h1,h2=h1,n=0,rail=false)=>{
    put({type:"bridge",id:"north-"+key+"-"+suffix,name:f.name+" "+name,groundRef:ref,
      coords:[a,b].map(q=>toLngLat(e.at(...q))),width:w,z:[h1,h2],steps:n,
      thickness:n?.18:.238,surface:"walk",piers:false,railing:rail,handrail:"pickets"});
  };
  if(steps){
    deck("landing","玄関前",[x,.018],[x,depth],width,z);
    deck("steps","玄関階段",[x,depth],[x,depth+run],width-.098,z,low,steps,key==="ne4");
  }
  if(key==="n1"){
    deck("turn","踊り場",[x+width/2,1.898],[x+2.7,1.898],1.634,z);
    deck("incline","植え込み沿いのスロープ",[x+2.7,1.898],[x+10.3,1.898],1.48,z,.036);
  }
  if(key==="n3"){
    // The stair reaches the western door. Leave the path under the solar wing
    // open all the way through to the railway-side approach on the east.
    deck("porch","ピロティの踊り場",[x,-2.912],[x,1.084],2.934,z);
    deck("steps","イチョウ並木側の階段",[x,1.084],[x,5.58],2.628,z,-.581,6);
  }
  if(key==="80th"){
    deck("incline","記念館のスロープ",[x+width/2,.899],[x+9.932,.899],1.593,z,-.128);
  }
  if(key==="hoken"){
    deck("porch","正面玄関",[x,.019],[x,1.855],4.892,z);
    deck("incline","正面のスロープ",[x,1.855],[x,7.752],4.562,z,-.029);
  }
  return shell;
}
