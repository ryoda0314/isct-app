// Two distinct lighting systems on B2. Here the exposed slab over the
// south stacks carries aligned rows of battens and the occasional conduit.
import { fanPier, fanRoof, obliqueLamp } from "./campus3dLibraryFanPlan.js";
import { ceilingSlot, southBrick } from "./campus3dLibraryLightSlotPlan.js";
import { stacks as S } from "./campus3dLibraryGrid.js";

const upright=it=>it.kind==="white" && it.color==="#c9c8c3";
const top=3.198;
const structural=it=>it.kind==="light" && it.style==="suspended";
const pitch=1.578;

function southLights(list) {
  // Fit the rows on the end of the aisle (458–478 s) and on the opposite
  // wall (423–440 s). The lamp above the return aisle is offset.
  for(let j=-10;j<=10;j++) {
    const y=j===-10?-14.642:j*pitch+.866;
    for(const [a,b] of [[-4.081,.219],[.316,4.71],[4.841,9.657],[9.787,14.224],[14.336,18.334]]){
      if(j>7 && a<9.74)continue;
      if(j>8 && a<14)continue;
      list.push(S.place("light","journalStrip",(a+b)/2,y,b-a,.068,top,0,3.001));
    }
    // The lighter pipe above the lights attaches to a pair of nickel
    // clamps. It only spans the stacks, stopping before the well.
    if(j%2===0 && j<8) {
      list.push(S.place("white","pipeRun",7.291,y+.292,23.571,.055,top,0,2.933));
    }
  }
  for(let j=-10;j<=-7;j++){
    const y=j*pitch+.862;
    // These four terminate past the screen reveal and its sliding rail.
    list.push(S.place("light","journalStrip",21.181,y,3.407,.068,top,0,3.001));
  }
  // The small overhead markers hang off a lug independent of the light.
  for(const [x,y] of [[15.207,-9.324],[-3.816,8.602],[15.113,12.14]])
    list.push(S.place("white","smallPlaque",x,y,.147,.017,3.192,0,2.763));
}


function lightWell(out) {
  // 445–457 s. The end frames are only about 10 cm thick when seen
  // head-on. The stepladder stands behind them with all four casters
  // on the light grey floor. It leaves the return aisle clear.
  for(const [x,w] of [[-.143,.324],[4.307,.81],[9.329,.415],[13.766,.782]]){
    out.push(S.place("white","fireBlade",x,-15.266,w,.126,top));
    out.push(S.place("white","linkBeam",x,-15.955,w,1.247,3.509,0,2.836));
  }
  for(let i=0;i<14;i++){
    const x=-3.982+i*pitch;
    if([-.143,4.307,9.329,13.766].some(a=>Math.abs(a-x)<.606))continue;
    out.push(S.place("glow","wallWash",x,-15.598,.319,.106,3.116,0,2.964));
  }
  out.push(S.place("white","footTrack",7.133,-15.256,24.129,.027,.007,0,-.007));
  out.push(S.place("white","journalSteps",5.666,-16.186,.526,.569,1.566,-.039));
  // The closed cupboard and mirror by the last recess are tucked away
  // from the end of the journal cases (441–444 s).
  out.push(S.place("white","lowerEndDoor",-5.013,-15.038,1.363,.645,top,Math.PI/2));
  out.push({...S.place("white","endExtinguisher",-4.565,-14.464,.241,.241,.552,Math.PI/2),shield:true});
}

function wellFixtures(out) {
  // The span between the curved outer piers is divided into thirds,
  // each with an independent roller. Two are a little above desk level.
  for(let i=0;i<17;i++) {
    const width=i===16?.644:1.052;
    const y=-4.709+i*1.052+width*.5;
    const bottom=i===3?1.051:i===9?.96:i===10?.834:i===12?1.033:i===0?1.148:.742;
    out.push(S.place("white","wellBlind",23.753,y,width,.095,6.782,-Math.PI/2,bottom));
  }
  // The retaining wall steps back diagonally at the north end. Close
  // the interior return in front of the exposed excavation skirt. The
  // twin dark jambs are visible from BOTH floors (202.8 and 568.07 s).
  const dx=.792,dy=-1.504;
  out.push(S.place("white","wellReveal",23.429,13.323,
    Math.hypot(dx,dy)+.015,.042,6.821,Math.atan2(dy,dx)));
  // IMG_1077 at 552.87 shows the pale brick course turning into the
  // corner and the yellow sign just above the first construction joint.
  out.push(S.place("white","wellBack",24.474,14.839,3.281,.038,6.821,
    Math.PI+Math.atan2(1.528,2.902)));
  out.push(S.place("white","wellNotice",22.811,14.234,.214,.009,1.968,-Math.PI/2,1.806));
  out.push(S.place("white","wellRules",19.59,8.823,.439,.294,1.282));
  // The bronze door surround spans both levels. Its lower end, seen
  // at 458 and 563.5 s, carries the second analogue clock.
  out.push(S.place("white","lowerClockPier",19.327,-7.918,.762,.254,3.508,-Math.PI/2));
  out.push(S.place("white","stackClock",19.191,-7.914,.412,.051,2.504,-Math.PI/2,2.092));
  out.push(S.place("white","wellLintel",21.54,-8.03,4.203,.279,3.509,0,2.699));
  out.push(S.place("white","wellReturn",19.333,-3.185,.743,.209,3.505,-Math.PI/2));
  // IMG_1077 456.6–458.5, also 562.9 s from the clock side. The
  // break between two runs of pale leaves leads to the desks. Keep
  // the metal head above it, clear up to the underside of the slab.
  for(const [y,w,south] of [[-14.106,2.298,true],[-10.605,1.584,false]]) {
    const screen=S.place("white","endScreen",19.29,y,w,.214,top,-Math.PI/2);
    out.push({...screen,south});
  }
  out.push(S.place("white","openTrack",19.289,-12.177,1.56,.218,top,-Math.PI/2,3.045));
  out.push(S.place("white","fanSwitch",18.509,-14.418,.101,.073,1.284));
  out.push({...S.place("white","endExtinguisher",19.029,-15.024,.241,.241,.552,-Math.PI/2),shield:true});
}

function slab(f,items,original) {
  if(f.ceiling?.z!==3 || original(f.ceiling.holes)!==4052134147 ||
    original(f.items.filter(structural))!==3552289987 ||
    original(f.items.filter(upright))!==408769046)return {...f,items};
  const out=[];
  for(const it of items){
    if(upright(it) && (it.z1===3 || it.z1===3.5)) {
      const [x,y]=S.center(it);
      const fan=fanPier(it,x,y);
      if(fan) {
        out.push(fan);
        continue;
      }
      if(it.coords.length===16 && y<14.6) {
        const oval=Math.abs(x-4.3)<.072 || Math.abs(x-13.77)<.072 || Math.abs(x-23.24)<.072;
        if(oval || Math.abs(x-18.5)<.072 || Math.abs(x-9.31)<.064 || Math.abs(x+.15)<.072) {
          out.push({...it,style:oval?"castPier":"castColumn",z1:Math.max(it.z1,top)});
          continue;
        }
      }
      out.push({...it,z1:Math.max(it.z1,top)});
    } else if(structural(it)) {
      const [a,b]=it.coords.map(S.plan);
      if(Math.abs(a[1]-b[1])>.18 && !obliqueLamp(it))out.push(it);
    } else out.push(it);
  }
  southLights(out);
  wellFixtures(out);
  fanRoof(out);
  const change=original(f.walls.filter(w=>w.kind==="wbrick"))===2078490557;
  if(change)lightWell(out);
  const back=w=>w.kind==="conc"&&w.coords.length>98;
  const align=change && original(f.walls.filter(back))===3982913683;
  const walls=f.walls.map(w=>{
    // Keep the 30 cm retaining wall behind the brick finish. The
    // sawtooth in the approximate site outline used to project past it.
    if(align && back(w))return {...w,coords:w.coords.map(p=>{
      const [x,y]=S.plan(p);
      return y< -16.705 && x>=-4.82 && x<19.15?S.coord([x,-17.162]):p;
    })};
    if(w.kind==="conc" && w.t===.36 && original([w])===541721597)
      return {...w,stacksBrick:true,h:top};
    if(w.kind==="wbrick" && change)return {
      ...w,kind:"conc",stacksBrick:true,t:.084,
      coords:[[-5.403,southBrick-.042],[23.183,southBrick-.042]].map(S.coord),h:3.505,
    };
    return w.h===3 && w.kind==="conc"?{...w,h:top}:w;
  });
  const ceiling=change?ceilingSlot(f.ceiling):f.ceiling;
  const coords=align && original([f])===1185800045 ? f.coords.map(p=>{
    const [x,y]=S.plan(p);
    return y< -16.705 && x>=-4.82 && x<19.15?S.coord([x,-17.162]):p;
  }):f.coords;
  const stairs=f.stairs.map(s=>s.kind==="glass" && s.steps===23 && s.rise===3.5 &&
    s.width===1.24 && s.flush && original([s])===3127208964 ? {...s,journalFlight:true}:s);
  return {...f,stairs,walls,coords,items:out,ceiling:{...ceiling,z:top}};
}
export function deepRoof(f,items,original){
  return slab(f,items,original);
}
