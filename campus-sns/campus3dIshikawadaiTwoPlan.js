// 09LD4676 east window ledges and upper canopy. Distances along
// the long face are northwards. Gaps in the point cloud are filled
// from i2-1, i2ent1/3 and the two views at IMG_0729 122.36/122.70.
import { featureKey } from "./campus3dIshikawadaiSurvey.js";
import { toXY, toLngLat } from "./campusCoordinates.js";

export const twoPosts=[22.019,24.465,26.909,29.343];
export const twoRoof={start:20.103,end:31.151,front:4.521,head:3.977,top:4.441,
  post:.299,depth:3.224};
export const twoLanding={left:21.252,right:30.606,top:3.521,bottom:4.81,
  board:[22.327,23.39],head:3.78,end:5.537};
// Plane of the doors behind the long east wall. Its setback is inferred
// from the three entrance views. The tower itself starts at s = 29.
export const twoGlass={left:23.539,meeting:24.431,split:25.323,right:28.891,
  pitch:.892,center:27.107,depth:-1.226,head:3.122,beam:3.257};
// i2ent1-1: the top tread begins behind the face of the long wall.
export const twoStep={left:23.712,end:26.15,high:-.21,low:.29,turn:27.606,lip:3.195};
export const twoPlate={left:23.788,right:24.828,head:.033,toe:.816,high:1.077,low:.768};

// IMG_0729 122.36 and 122.77 show the two runs end-on. i2ent3
// resolves the entry on the near side. The rail positions use the
// 09LD4676 survey. Fit the heights to the retained 31.05 m threshold.
export const twoRamp={head:28.864,back:.532,middle:1.944,inner:2.174,outer:3.54,
  gate:32.871,start:34.886,bend:37.129,end:38.754,lower:.006,turn:.184,upper:1.05};
export function twoRampPath(){
  const {head,back,middle,inner,outer,gate,start,bend,end,lower,turn,upper}=twoRamp;
  const foot=(gate+start)/2,a=(back+middle)/2,b=(inner+outer)/2,x=(bend+end)/2;
  return [[foot,outer+.096,lower],[foot,b,lower],[start,b,lower],[bend,b,turn],
    [x,b,turn],[x,a,turn],[bend,a,turn],[head,a,upper]];
}

const south=[[1.525,3.998],[5.941,8.411],[10.251,12.793],[14.135,16.633],
  [18.152,20.671],[22.373,24.803],[26.444,28.835]];
const north=[[35.33,36.685],[38.27,40.674],[42.473,44.88],[46.987,49.367]];

export const twoBays=[south.slice(0,5),south,south].flatMap((run,i)=>{
  const b=[1.578,5.581,9.577][i],t=b+2.034;
  const strip=(edges,part)=>edges.map(([x,y],j)=>{
    const narrow=part===5 && !j;
    return {part,x,y,b,t:t-(narrow?.643:0),level:i,
      style:narrow?(i?"small":"grate"):"standard"};
  });
  return [...strip(run,3),...strip(north,5)];
});

const ledges=[[1.552,2.114],[3.328,5.825],[7.314,9.812],[11.302,13.793]];
for(const [i,[b,t]] of ledges.entries())
  twoBays.push({part:4,x:31.022,y:33.102,b,t,level:Math.max(0,i-1),style:i?"landing":"slot"});

// Do not move edited doors, posts, steps or glazing. Check the linked
// geometry as a group. Loader-only flat and corner flags on the stairs
// account for the two equivalent forms of the same records.
const site=[
  ["i2-canopy",232570739],["i2-porch",1357208699],["i2-porch-top",1410741424],
  ["i2-porch-steps",278537791,-1158607538],["i2-porch-steps2",846777445,24953146],
  ["i2-porch-bins",676532768],["i2-ramp",508876276,-2067677242],
  ["i2-roof-ph-e",-675698185],
  ...[54451986,1729847986,-1032912225,1657712461].map((key,i)=>["i2-canopy-col-"+(i+1),key])
];
const faces=[[534612161,376173200,-269601173],[-586194815,376173200,-269601173],
  [-586194815,2047755502,-269601173]];

export function twoPlan(byId,edits,xy){
  const main=byId.get("i2-main"),storeys=[1,2,3].map(n=>byId.get("i2-"+n+"f"));
  const room=storeys[0];
  if(!main || !room?.walls?.[45] || featureKey(room.walls[45])!==-1578637434 ||
    storeys.some((f,i)=>f?.host!==main.id || f.z!==[1.05,5,8.95][i] ||
      faces[i].some((key,k)=>!f.walls?.[k+3] || featureKey(f.walls[k+3])!==key)) ||
    site.some(([id,...keys])=>!byId.has(id)||!keys.includes(featureKey(byId.get(id)))))return;
  const ll=(s,d)=>toLngLat(xy(s,d));
  const line=(s,t,d)=>[ll(s,d),ll(t,d)];
  const rect=(x,y,a,b)=>[ll(x,a),ll(x,b),ll(y,b),ll(y,a)];
  const frame=([x,y])=>[.120075*(x-88.7074)+.992765*(y+376.997),
    .992765*(x-88.7074)-.120075*(y+376.997)];
  const east=main.windows.filter(w=>w.coords.every(p=>frame(toXY(p))[1]>-.4));
  if(east.length!==46 || east.at(-1).kind!=="opening" ||
    featureKey(east.slice(0,-1))!==1547032706)return;
  const current=f=>edits.get(f)?.[0]||f;
  function change(f,props){
    edits.set(f,[{...current(f),twoCourt:true,...props}]);
  }
  const ids=new Set(east),roof=byId.get("i2-roof-ph-e");
  const windows=current(main).windows.filter(w=>!ids.has(w));
  const up=roof.windows.slice();
  const {left:a,split:b,right:c,pitch,center,head,depth:v}=twoGlass;
  const jamb=23.041;
  // Open the shell behind the fixed pair too. The matching glass in
  // wall 33 owns the only active sliding leaves on the right.
  windows.push({kind:"opening",bottom:1.05,top:3.65,coords:line(jamb,c,0)});
  for(const {part,x,y,b,t,style} of twoBays){
    const d=part===4?.201:0;
    const w={kind:"dark",panes:style==="small"?1:style==="slot"?3:2,
      frame:"light",twoSash:style,courtSash:true,recess:.114,
      bottom:b,top:Math.min(t,12.9),coords:line(x,y,d)};
    if(style==="standard" || style==="landing")w.rows=[t-.576];
    windows.push(w);
    if(t>12.90)up.push({...w,bottom:12.90,top:t,twoSash:"high"});
  }
  change(main,{windows});
  change(roof,{windows:up});
  storeys.forEach((f,i)=>{
    const walls=current(f).walls.slice();
    for(const part of [3,4,5]){
      const w=walls[part];
      const start=frame(toXY(w.coords[0]))[0];
      const wins=twoBays.filter(v=>v.part===part && v.b<f.z+w.h && v.t>f.z)
        .map(v=>[v.x-start,v.y-start,Math.max(0,v.b-f.z),Math.min(w.h,v.t-f.z)]);
      walls[part]={...w,wins,shellGlazing:true};
      if(i===0 && part===3)Object.assign(walls[part],{doors:[[jamb-start,c-start]],transomTop:2.6});
    }
    if(!i){
      const entry=walls[33];
      walls[33]={...entry,coords:line(b,c,v-.08),doorHeight:head-f.z,
        doors:[[center-pitch-b,center+pitch-b]]};
      walls[45]={...walls[45],coords:[walls[45].coords[0],ll(jamb-.064,-.261)]};
      walls.push({kind:"glass",coords:line(a,b,v-.077),t:.047,h:2.6,
        pane:true,shellGlazing:true});
      walls.push({kind:"wall",coords:line(jamb-.06,a,v-.071),t:.117,h:2.6});
      for(const s of [jamb-.061,c+.068])
        walls.push({kind:"wall",coords:[ll(s,-.206),ll(s,v-.163)],t:.121,h:2.6});
    }
    change(f,{walls});
  });
  const {start,end,head:h,top,post:r,front,depth:d}=twoRoof;
  change(byId.get("i2-canopy"),{coords:rect(start,end,.0,front),height:top,base:h});
  for(const [i,x] of twoPosts.entries())
    change(byId.get("i2-canopy-col-"+(i+1)),{coords:rect(x-r,x+r,d-r*2,d),height:h+.017});
  const {left,right,top:y,bottom:z}=twoLanding;
  change(byId.get("i2-porch"),{coords:rect(left,right,-.297,y+.028),side:.018,courtDeck:true});
  // The second upright masks the roll cover. Its front joint and
  // the rear corner by the broom constrain opposite ends in the two views.
  change(byId.get("i2-porch-bins"),{coords:rect(21.482,23.683,.057,1.555)});
  const foot=(left+right)/2;
  change(byId.get("i2-porch-steps"),{coords:[ll(foot,z),ll(foot,y)],width:right-left,
    walls:false,steps:[5],fixedHeights:[30,30.75]});
  const axis=twoRampPath();
  change(byId.get("i2-ramp"),{
    name:"石川台2号館の東玄関スロープ（北端で折り返し）",
    coords:axis.map(([s,d])=>ll(s,d)),width:1.38,corner:false,walls:false,courtRamp:true,
    z:axis.map(()=>null),fixedHeights:axis.map(a=>30+a[2]),
    flat:axis.slice(1).map((a,i)=>a[2]===axis[i][2])
  });
  const {left:l,end:ramp,high,low,turn,lip}=twoStep;
  const mid=(l+ramp)/2;
  change(byId.get("i2-porch-steps2"),{coords:[ll(mid,low),ll(mid,high)],
    width:ramp-l,walls:false,steps:[2],fixedHeights:[30.75,31.05]});
  change(byId.get("i2-porch-top"),{coords:[ll(l,-.27),ll(l,high+.028),
    ll(turn,high+.028),ll(turn,lip),ll(28.906,lip),ll(28.906,-.27)],side:.018,courtDeck:true});
}
