// North side of W8E. u increases towards W1, v towards the gym.
// Absolute orthometric heights. See docs/ookayama-3d/west-district.md.
import { toLngLat,toXY } from "./campusCoordinates.js";

export const doorBay=46.21;
const xPier=i=>18.105+8.03*i;
export const pierLines=Array.from({length:7},(_,i)=>xPier(i));
export const longLevels=[29.62,29.62,27.68,27.68,25.76,25.76,23.67];
export const approach=[
  // Hold the building's elevation control and the sliding threshold.
  // Under the roof only the edges have class 2 laser returns.
  [-11.04,21.425],[-9.574,21.5048],[-8.52,21.60],[-1.23,21.835],
  [1.49,21.835],[4.48,21.889],[7,22.07],[9.23,22.22],
  [10.6,22.27],[12,22.42],[14,22.54],[15.2,22.61],
  [16.8,22.7],[19.08,22.80],[20,22.85],[22,23.05],
  [24,23.24],[25.25,23.33],[27.34,23.53],[29.4,23.65],
];
export function gradeAt(profile,s){
  for(let j=1;j<profile.length;j++){
    const [a,h]=profile[j-1],[b,k]=profile[j];
    if(s<b)return h+(k-h)*Math.max(0,(s-a)/(b-a));
  }
  return profile.at(-1)[1];
}
// IMG_1382 90–113 s. Top of bank, adjacent kerb and both carriageways.
// v, lower lane, toe of slope, mid-slope, rail, camber, W1 side.
const sections=[
  [22.15,21.75,21.84,22.21,23.67,23.67,23.65],
  [26,21.75,21.85,22.22,23.64,23.66,23.61],
  [30,21.84,22.00,22.29,23.52,23.58,23.55],
  [33,22.02,22.09,22.49,23.31,23.45,23.51],
  [36.7,22.28,22.35,22.66,22.96,23.23,23.49],
  [39.8,22.44,22.56,22.72,22.84,23.09,23.47],
  [42.66,22.34,22.61,22.70,22.80,23.05,23.53],
];
const transverse=[10.6,15.2,16.8,19.08,22,27.34];
export const railGrade=sections.map(q=>[q[0],q[4]]);
export const kerbGrade=sections.map(q=>[q[0],q[2]]);

function ground(p,add){
  function ribbon(id,name,left,right,green=false,blend=.64){
    const q=left.concat([...right].reverse());
    add({id:"w8-lane-"+id,name,type:"surface",kind:green?"green":"road",
      coords:q.map(([u,v])=>p(u,v)),grade:q.map(r=>r[2]),sections:true,
      paving:green?"grass":"campusAsphalt",pavingBearing:7.78,groundBlend:blend});
  }
  const through=(id,rows,v,w)=>ribbon(id,"西8号館 E棟 ピロティの通路",
    rows.map(([u,z])=>[u,v,z]),rows.map(([u,z])=>[u,w,z]));
  through("under",approach.slice(0,8),42.46,49.84);
  through("open",approach.slice(7,-1),42.66,49.84);
  through("join",approach.slice(-2),42.66,47.92);
  const stretches=transverse.map((u,i)=>sections.map(r=>[u,r[0],r[i+1]]));
  const facade=sections.map(([v,h])=>[9.23,v,Math.min(h,21.77+(v-22.15)*.022)]);
  // Tie in at both ends. The lower road continues under the bridge,
  // while the upper one terminates flush at the last stair nosing.
  facade.at(-1)[2]=22.22;
  const low=stretches[0],toe=stretches[1],mid=stretches[2],rail=stretches[3];
  low.at(-1)[2]=22.27;
  for(const [line,u,z] of [[facade,9.23,21.61],[low,10.6,21.63],[toe,15.2,21.68]]){
    line.unshift([u,18.11,z],[u,16.55,21.425]);
  }
  ribbon("foundation","E棟北面の低木帯",facade,low,true);
  // A short fan joins the forecourt crossfall to the pitched driveway.
  const west=low.slice(0,-1),east=toe.slice(0,-1);
  ribbon("low","西8号館沿いの車路",west,east);
  const blend=(a,b,m)=>a+(b-a)*m;
  const last=approach.slice(8,12);
  ribbon("fork","車路の合流点",last.map(([u])=>[u,39.8,blend(22.44,22.56,(u-10.6)/4.6)]),
    last.map(([u,z])=>[u,42.66,z]));
  ribbon("foot","植え込みの南縁",toe.slice(2),mid,true);
  ribbon("bank","西1号館前の土手",mid,rail,true);
  for(const i of [3,4]){
    const a=stretches[i],b=stretches[i+1],edge=approach.filter(([u])=>u>=a[0][0] && u<=b[0][0]);
    ribbon("high"+i,"階段下の通路",a.slice(0,-1),b.slice(0,-1));
    ribbon("fall"+i,"体育館前の勾配",edge.map(([u])=>[u,39.8,
      blend(a.at(-2)[2],b.at(-2)[2],(u-a[0][0])/(b[0][0]-a[0][0]))]),
      edge.map(([u,z])=>[u,42.66,z]));
  }
  ribbon("return","西1号館寄りの車路",stretches.at(-1),
    sections.map(([v])=>[29.4,v,23.65]));
}

// Two groups of three lights share the recessed sill. Keep edited,
// isolated and rear windows. The short bay at the east corner has a door.
function northWindows(f,p){
  const facade=new Map(),keep=[];
  for(const w of f.windows){
    const [[x,y],[a,b]]=w.coords.map(toXY);
    const [ox,oy]=toXY(p(9.23,0)),ca=Math.cos(82.22*Math.PI/180),sa=Math.sin(82.22*Math.PI/180);
    const u=((x+a)/2-ox)*ca+((y+b)/2-oy)*sa;
    const v=((y+b)/2-oy)*ca-((x+a)/2-ox)*sa;
    if(Math.abs(u)>.08 || w.panes!==3 || v<18.1){keep.push(w);continue;}
    const j=Math.floor((v-pierLines[0])/8.03);
    const key=j+"/"+w.bottom;
    if(!facade.has(key))facade.set(key,{j,group:[]});
    facade.get(key).group.push({v,w});
  }
  for(const {j,group} of facade.values()){
    if(group.length!==2 || j<0 || j>5){
      keep.push(...group.map(q=>q.w));continue;
    }
    const [a,b]=group.sort((x,y)=>y.v-x.v);
    const low=a.w.bottom<3;
    if(Math.abs(a.v-b.v-4.015)>.08 || a.w.top!==b.w.top || (low && j===3)){
      keep.push(a.w,b.w);continue;
    }
    const edge=low?.515:.46;
    const at=v=>p(9.21+(v-13.15)*.02/53.45,v);
    keep.push({...a.w,coords:[at(xPier(j+1)-edge),at(xPier(j)+edge)],
      ...(low?{bottom:.84,top:2.84,rows:[],recess:.403}:{}),panes:6});
  }
  return keep;
}

function drains(p,add){
  let k=0;
  const grate=(u,v,x,y,w=.24)=>{
    const t=.5*w/Math.hypot(x-u,y-v),dx=(v-y)*t,dy=(x-u)*t;
    add({id:"w8-grate-"+k++,type:"surface",kind:"slab",roadInset:"grate",
      name:"西8号館前の横断排水",coords:[p(u-dx,v-dy),p(x-dx,y-dy),p(x+dx,y+dy),p(u+dx,v+dy)]});
  };
  for(let j=1;j<sections.length;j++)grate(19.38,sections[j-1][0],19.38,sections[j][0]);
  const line=[[19.38,42.66],[20,42.66],[22,42.66],[24,42.66],[25.25,42.66],[27.34,42.66],[29.4,42.66]];
  for(let i=1;i<line.length;i++)grate(...line[i-1],...line[i],.266);
  grate(9.89,42.56,9.89,49.76,.313);
  grate(9.31,42.86,9.31,49.6,.168);
}

// IMG_1382, 136.900–153.667 seconds. SouthCrib already models the
// cut and the curved retaining wall. Join its last road cross section
// exactly. The kerb on the right continues beyond the red stair wall.
function bend(p,add){
  const strip=(id,kind,paving,a,b,name)=>{
    const q=a.concat([...b].reverse());
    add({id:"w1-south-"+id,type:"surface",name,kind,paving,pavingBearing:7.78,
      sections:true,groundBlend:.204,grade:q.map(t=>t[2]),coords:q.map(([x,y])=>p(x,y))});
  };
  const low=[[25.692,13.970,23.65],[25.49,17.183,23.646],[25.472,20.12,23.661],
    [25.469,21.856,23.662],[25.25,22.15,23.661]];
  const verge=[[28.955,13.963,23.65],[28.928,17.183,23.616],[28.904,20.12,23.623],
    [28.9,21.856,23.647],[28.899,22.15,23.65]];
  const rim=verge.map(([x,y,z])=>[x+.14,y,z+.093]);
  strip("drive","road","campusAsphalt",low,verge,"西1号館南側 階段脇の道");
  // Close the narrow slit against the cheek, including the draw-in
  // before the existing curve. Keep it out of the stair pit.
  strip("inner","road","campusAsphalt",[[25.676,5.841,23.69],[25.679,9.097,23.69],
    [25.681,11.803,23.669],...low.slice(0,-1)],
    [5.841,9.097,11.803,13.97,17.183,20.12,21.856].map((v,j)=>[25.268,v,[23.69,23.69,23.669,23.65,23.646,23.661,23.662][j]]),
    "外階段の側壁際");
  strip("kerb","slab","apronConcrete",verge.map(([x,y,z])=>[x,y,z+.073]),rim,"西1号館南の縁石");
  strip("turf","green","grass",rim,rim.map(([,v,z])=>[30.986,v,z-.027]),"西1号館の南窓下");
  strip("kerb-end","slab","apronConcrete",[[28.899,22.15,23.723],[28.867,25.1,23.724]],
    [[29.039,22.15,23.743],[29.007,25.1,23.745]],"窓下の縁石の続き");
  const cover=(u,v,r,id)=>add({id:"w1-drain-"+id,name:"西1号館南側の点検蓋",type:"surface",
    kind:"slab",roadInset:"ironCover",coords:[p(u-r,v-r),p(u+r,v-r),p(u+r,v+r),p(u-r,v+r)]});
  cover(27.91,15.224,.262,"lane");cover(29.47,26.295,.306,"corner");
  add({id:"w1-corner-tree",type:"tree",kind:"round",name:"西1号館角の常緑樹",
    height:5.47,crown:3.61,coords:[p(30.42,13.18)]});
  // The cone markers and barriers stand off the service lane.
  add({id:"w1-side-equipment",type:"building",westPiece:"verge",material:"steel",
    name:"西1号館南側 車止めと給排水管",height:.69,groundRef:p(29.7,18.8),
    coords:[p(29.873,14.882),p(30.44,14.882),p(30.44,23.241),p(29.873,23.241)]});
  add({id:"w1-stair-cabinet",type:"building",westPiece:"hydrant",material:"rose",
    name:"外階段脇の消火栓",height:1.58,groundRef:p(25.78,7.72),
    coords:[p(25.356,7.05),p(25.798,7.05),p(25.798,8.235),p(25.356,8.235)]});
}

function landscape(p,add){
  const hedge=(id,h,t,...a)=>add({id:"w8-bank-"+id,type:"wall",kind:"hedge",name:"西8号館北の植え込み",
    thickness:t,height:h,coords:a.map(q=>p(...q))});
  hedge("sill",.764,.54,[10.31,23.52],[10.31,29.8],[10.31,35.5],[10.31,40.95],[10.31,42.07]);
  hedge("toe",.69,.85,[15.94,19.36],[15.94,23],[15.94,28],[15.94,32.8],[15.94,36.6],
    [15.94,39.2],[15.94,41.76],[16.96,42.07],[18.29,42.07]);
  hedge("top",.632,.91,[18.37,22.45],[18.37,26.15],[18.37,30.05],[18.37,33.1],[18.37,36.9],[18.37,39.9],[18.37,41.91]);
  hedge("mid",1.02,1.17,[17.23,21.64],[17.23,25.8],[17.23,29.8],[17.23,33.22],[17.23,36.62],[17.23,39.36]);
  hedge("west",1.193,1.26,[10.66,50.63],[10.66,54.27],[10.66,56.99]);
  add({id:"w8-shade",type:"tree",name:"体育館前の分岐の落葉樹",kind:"broad",
    coords:[p(16.23,34.4)],height:9.36,crown:8.85});
  const fixture=(id,key,u,v,w,h,top,name)=>add({id:"w8-"+id,type:"building",
    name,westPiece:key,groundRef:p(u,v),material:"concrete",height:top,
    coords:[p(u-w/2,v-h/2),p(u+w/2,v-h/2),p(u+w/2,v+h/2),p(u-w/2,v+h/2)]});
  fixture("fork-light","forkLight",17.95,41.996,.197,.197,5.52,"体育館前の分岐の街灯");
  fixture("gym-drinks","gymDrinks",15.89,52.894,1.81,.82,1.862,"体育館側の自動販売機と回収箱");
  fixture("portal-notice","portalNotice",11.373,42.811,.294,.414,1.94,"西8号館通り抜けの案内");
}

// Collision edges use exactly the stations and rail offsets of the
// visible stair. Leave the centre open across the level landings.
export function passageRails(f,edge){
  const p=f.coords.map(toXY);
  for(let i=1;i<p.length;i++){
    const [x,y]=p[i-1],[u,v]=p[i],d=Math.hypot(x-u,y-v);
    const point=(offset,t)=>[x+((u-x)*t+(v-y)*offset)/d,y+((v-y)*t-(u-x)*offset)/d];
    const l=Math.min(f.fixedHeights[i-1],f.fixedHeights[i]),h=Math.max(f.fixedHeights[i-1],f.fixedHeights[i]);
    for(const r of f.fences)edge(point((r-.5)*f.width,0),point((r-.5)*f.width,d),l-.08,h+1.03);
    if(!f.flat[i-1])for(const r of f.rails)
      edge(point((r-.5)*f.width,.15),point((r-.5)*f.width,d-.15),l-.08,h+.9);
  }
}
export function passagePlan(features,xy){
  const p=(x,y)=>toLngLat(xy(x,y)),additions=[],add=f=>additions.push(f);
  const host=features.find(f=>f.id==="w8e-base");
  if(!host?.windows?.length || host.westPiece || host.coords.length!==4 ||
    !features.some(f=>f.id==="oky-land-gym-road" && f.coords.length===8))return features;
  const [x,y]=xy(9.23,66.6),[a,b]=toXY(host.coords[1]);
  if(Math.hypot(a-x,b-y)>.07)return features;
  ground(p,add);
  drains(p,add);
  landscape(p,add);
  if(features.some(f=>f.id==="w1-main") && features.some(f=>f.id==="smv4u49s1ziq2"))bend(p,add);
  return features.flatMap(f=>{
    if(f.id==="oky-land-gym-road")return [];
    if(f.id==="oky-land-gym-ramp" && f.coords.length===4)
      return {...f,fixedHeights:[23.53,22.759,22.244,21.425]};
    if(f.id==="rd-w-g-bank")return {...f,coords:[
      p(15.2,22.15),p(19.08,22.15),p(19.08,42.65),p(15.2,42.65)]};
    if(f.id==="smv4u49s1ziq2" && f.steps?.join(",")===",13,,13,,14" && f.coords.length===7)
      return {...f,fixedHeights:longLevels,walkTreads:true,longWestStair:true};
    // Mirror the north light openings on the inner face of the wall.
    // Rails between the paired units belong to the sash, not the wall.
    if(/^w8e-(?:[1-9]|10)f(?:-w)?$/.test(f.id) && f.walls?.[0]?.kind==="ext"){
      const w=f.walls[0],low=f.id.startsWith("w8e-1f"),n=low?4:12;
      if(w.wins?.length>=n && w.wins[0][0]<1.1 && w.wins[n-1][1]<n*4.02){
        const wins=[];
        for(let i=0;i<n;i+=2){
          const [s,,l,h]=w.wins[i],t=w.wins[i+1][1];
          wins.push(low?[s-.16,t+.16,.51,2.51]:[s,t,l,h]);
        }
        return {...f,walls:[{...w,wins:wins.concat(w.wins.slice(n))},...f.walls.slice(1)]};
      }
    }
    if(f.id==="w8e-main" && f.windows?.length)
      return {...f,windows:northWindows(f,p)};
    if(f===host)return {...f,westPiece:"passage",windows:northWindows(f,p),
      material:"beige",westFinish:[.673,.553,.536,242/255],joints:[1.337,.614]};
    return f;
  }).concat(additions);
}
