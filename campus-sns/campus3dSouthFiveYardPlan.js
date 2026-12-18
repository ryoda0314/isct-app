// West from the South 5 ramp. Tokyo 09LD4665/66, strips 54–56.
// Long axes follow the three individual foundations. Local (u,v) in
// metres, +v towards the drive. All heights relative to TP 31.05 m.
import { toLngLat } from "./campusCoordinates.js";
import { lectureXY } from "./campus3dSouthLecturePlan.js";

function axis(s,d,x,y){
  const a=x/Math.hypot(x,y),b=y/Math.hypot(x,y);
  return (u,v)=>lectureXY(s+u*a-v*b,d+u*b+v*a);
}
export const yard=axis(45.5181,-120.5138,.850969,-.525217);
export const openPad=axis(22.1423,-102.2731,.928026,-.372517);
export const farPad=axis(55.0743,-125.4086,.830236,-.557412);

// Section u, back edge v, crest, road below, grade at v=2.94,
// valley at 4.15, carriageway 8.16, inner tie v and height. The
// ordinary DEM smooths over the wall, almost 3 m into the upper yard.
export const sections=[
  [-26.32,-6.302,-.08,-6.927,.184,.201,.263,11.86,.299],
  [-24.68,-6.758,-.132,-6.851,.189,.207,.25,12.04,.305],
  [-21.23,-6.937,-.105,-6.786,.229,.234,.264,12.13,.327],
  [-17.64,-7.276,-.039,-6.709,.324,.261,.321,12.86,.362],
  [-14.13,-7.441,.015,-6.574,.362,.307,.371,13.268,.408],
  [-10.26,-7.53,.128,-6.511,.477,.389,.411,13.806,.452],
  [-6.58,-7.429,.247,-6.492,.476,.431,.461,14.05,.461],
  [-4.26,-7.298,.318,-6.47,.484,.464,.485,14.097,.463],
  [-.19,-7.043,.358,-6.407,.493,.477,.51,14.092,.49],
  [4.63,-6.138,.371,-6.328,.503,.464,.5,14.713,.497],
  [7.34,-5.472,.333,-6.302,.459,.452,.498,15.15,.51],
  [10.47,-4.531,.31,-6.203,.411,.426,.478,16.058,.494],
  [13.84,-3.239,.275,-6.129,.376,.401,.466,16.232,.445],
  [15.56,-2.433,.185,-6.089,.359,.392,.436,16.776,.446],
  [17.173,-.906,.084,-6.069,.283,.323,.437,17.237,.446],
  [18.236,1.079,.026,-6.098,.203,.294,.429,17.511,.444],
  [19.408,2.627,-.474,-6.052,-.284,.17,.417,17.657,.435]
];

const ll=(F,a,b)=>toLngLat(F(a,b));
const edges=(F,rows)=>{
  const pts=rows.map(r=>r.slice(0,3)).concat(rows.map(r=>r.slice(3)).reverse());
  return {sections:true,coords:pts.map(([a,b])=>ll(F,a,b)),
    grade:pts.map(q=>Math.round((31.05+q[2])*1000)*.001)};
};
const mask=(id,name,F,rows,basemapPad)=>({
  id:"s5-yard-"+id,name,type:"surface",kind:"slab",paving:"apronConcrete",
  riserFinish:"castConcrete",groundBlend:.249,basemapPad,...edges(F,rows)
});

// Hand edits to the former three hatching boxes or to the two planted
// areas always win. The source basemap and its stable order stay intact.
const guards={
  "rd-s-g-w2":70139205,"rd-s-g-w3":2011441910,
  "rd-s-o6":393772819,"rd-s-o6-x1":-1639078285,"rd-s-o6-x2":-1001389101,
  "rd-s-o7":463746227,"rd-s-o7-x1":294423439,"rd-s-o7-x2":-873078120,
  "rd-s-o8":650877407,"rd-s-o8-x1":-1958118548,"rd-s-o8-x2":-634253580
};
export function southFiveYard(same,next,changes,original){
  if(!Object.entries(guards).every(([id,key])=>same(id,key)))return false;
  const road=(id,rows,opts={})=>next.push({
    id:"s5-yard-"+id,name:"南5号館から南8号館西の車路",type:"surface",kind:"road",
    paving:"campusAsphalt",pavingBearing:39.36,riserFinish:"castConcrete",
    groundBlend:.48,...edges(yard,rows),...opts
  });
  const outward=[],under=[],top=[],gutter=[],lane=[],apron=[];
  for(const [u,v,z,l,h,a,b,d,c]of sections){
    outward.push([u,v+.041,l,u,v-4.626,l-.053]);
    under.push([u,v-1.322,l-.517,u,v+1.283,l-.575]);
    top.push([u,v,z,u,2.94,h]);
    gutter.push([u,2.94,h,u,4.15,a]);
    lane.push([u,4.15,a,u,8.16,b]);
    apron.push([u,8.16,b,u,d,c]);
  }
  // Share the terminal cross section of the existing ramp-side road.
  outward[0].splice(3,2,-31.199,-9.313);
  road("terrace",top,{groundBlend:.711});
  road("drain",gutter);
  road("drive",lane);
  road("inlet",apron,{groundBlend:1.363});
  road("bottom",outward,{name:"南地区西側の擁壁下の区道",groundBlend:2.293});
  road("cut",under,{name:"西側擁壁の下地",terrainOnly:true,cutOnly:true,groundBlend:.831});

  // Open pad. 1,929 near-ground points, only four returns in the band
  // 0.79–3.00. The second high cluster belongs to the tree behind it.
  next.push(mask("open","南5号館西のコンクリート舗装",openPad,[
    [-5.421,-2.539,.283,5.429,-2.539,.319],
    [-5.421,-.164,.314,5.429,-.164,.35],
    [-5.421,1.814,.327,5.429,1.814,.353],
    [-5.421,2.341,.294,5.429,2.341,.331],
    [-5.421,2.724,.233,5.429,2.724,.303]
  ],[35.60272,139.683122,2.5]));
  next.push(mask("enclosure","南8号館西の囲いの基礎",yard,[
    [-4.89,-2.992,.523,4.584,-2.992,.516],
    [-4.89,.29,.573,4.584,.29,.554],
    [-4.89,3.411,.553,4.584,3.411,.564],
    [-4.89,3.805,.492,4.584,3.805,.505]
  ],[35.60295,139.682957,3.1]));
  next.push(mask("north","南8号館西の小区画",farPad,[
    [-3.724,-2.16,.435,3.682,-2.16,.368],
    [-3.724,.34,.481,3.682,.34,.41],
    [-3.724,2.214,.501,3.682,2.214,.449]
  ],[35.603042,139.682917,2.2]));

  const bed=(id,rows)=>{
    const f=original.get(id);
    changes.set(id,{...f,...edges(yard,rows),paving:"groundcover",kind:"soil",
      groundBlend:.128,riserFinish:"castConcrete"});
  };
  bed("rd-s-g-w3",[
    [-25.416,-5.997,.044,-25.416,.745,.272],[-22.635,-6.084,.068,-22.635,.851,.373],
    [-18.89,-6.123,.172,-18.89,1.774,.479],[-15.19,-6.286,.292,-15.19,1.524,.523],
    [-11.706,-6.522,.313,-11.706,.046,.656],[-8.644,-6.445,.345,-8.644,1.206,.651],
    [-6.293,-6.311,.379,-6.293,2.452,.629],[-5.249,-6.308,.39,-5.249,2.52,.594]
  ]);
  // The north end continues past the next building's screened bank.
  const green=original.get("rd-s-g-w2");
  changes.set(green.id,{...green,coords:[...green.coords.slice(0,3),
    ll(yard,18.512,6.546),ll(yard,14.568,3.739),ll(yard,14.615,-1.545),green.coords.at(-1)]});
  next.push({id:"s5-yard-canopy",name:"南5号館西の広葉樹",type:"tree",kind:"broad",
    coords:[ll(openPad,.553,-4.041)],height:14.971,crown:8.722,trunkDiameter:.431});

  function paint(old,F,traces){
    const get=i=>original.get("rd-s-o"+old+(i?"-x"+i:""));
    traces.forEach((trace,i)=>{
      const f=get(i<3?i:1),coords=trace.map(p=>ll(F,...p));
      const item={...f,coords,name:"南地区西の車路の斜線",width:.137,finish:"faded"};
      if(i<3)changes.set(f.id,item);
      else next.push({...item,id:"s5-yard-stripe-"+old+"-"+i});
    });
  }
  // The ortho resolves individual slashes. Do not put a cross through
  // the whole pad. The two shorter groups have a painted perimeter.
  const bars=Array.from({length:6},(_,i)=>{
    const u=3.937-1.728*i;
    return [[u,2.953],[u+1.958,4.895]];
  });
  paint(8,openPad,bars);
  for(const [id,F,u,v]of [[7,yard,.235,4.151],[6,farPad,-.473,2.704]]){
    const p=(a,b)=>[u+a,v+b];
    paint(id,F,[[p(-1.387,0),p(1.384,0),p(1.384,2.771),p(-1.387,2.771),p(-1.387,0)],
      [p(-1.387,1.281),p(-.113,0)],[p(-1.387,2.771),p(1.384,0)],[p(.104,2.771),p(1.384,1.49)]]);
  }
  return true;
}
