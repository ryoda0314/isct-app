// The south block beyond S4. Keep source IDs, editor geometry and the
// previous court/shutter work. Use the shell and the floor together so
// moving an entrance in the editor cannot strand a pair of sliding doors.
import { loungeItems } from "./campus3dSouthLoungePlan.js";
import { sevenStair } from "./campus3dSouthSevenSteelPlan.js";
import { laboratoryWest } from "./campus3dSouthLabOnePlan.js";
import { fitOneEnds } from "./campus3dSouthOneStairPlan.js";
import { toXY } from "./campusCoordinates.js";
export const nineAED=[42.07,-214.539];
// sl5-1 and sl5-5 both show the flat break in the rake. Keep the
// surveyed end levels and overall rise count. The split is estimated.
export const labFiveFlight={foot:-.4,mid:-3.36,resume:-4.017,top:-6.4,lower:14,upper:11};
const surveys=[
  ["s1",347951139,1041225494], ["s7",4034319737,2363156981],
  ["s8",1701844202,274215752], ["s9",200299276,2105695689],
  ["se1",1336185551,1016596375], ["se4",997973142,3171876677],
  ["se5",3756708100,2968753785], ["se3",290167608], ["s5",315343019]
];

// Areas taken up by the main column and planters, the wayfinding
// pylons and the low planting in the recesses. Values are on the S4 grid.
// Render the detail once, on the parent. Use a single simple footprint for
// a cluster of objects that nobody can walk between.
export const precinctFurniture={
  s1:[
    ["bin",41.474,41.864,-134.277,-133.862,1.024],
    ["stand",41.485,41.85,-132.39,-131.984,1.091],
    ["pier",36.255,37.017,-135.107,-134.524,3.31],
    ["bed",28.43,34.29,-136.88,-136.32,.717],
    ["ramp",28.175,34.48,-136.282,-136.212,1.116],
    ["plinth-l",-5.666,-2.117,-116.401,-115.873,1.202],
    ["plinth-r",-.53,8.96,-116.401,-116.019,1.202],
    ["post",1.275,1.612,-114.599,-114.398,1.536]
  ],
  s7:[
    ["sign",1.827,2.73,-165.829,-165.608,1.65],
    ["pot1",1.18,1.567,-164.869,-164.493,.517],
    ["pot2",1.7,2.12,-164.878,-164.484,.579],
    ["pot3",2.25,2.652,-164.866,-164.467,.489]
  ],
  s8:[
    ["warning-e",26.956,27.562,-171.293,-170.868,.953],
    ["warning-w",20.52,21.141,-171.403,-170.924,.953]
  ],
  s9:[
    ["mail",41.82,42.29,-213.838,-212.339,2.054],
    ["recycle",41.832,42.251,-212.303,-211.654,1.101],
    ["sanitizer",41.443,41.678,-211.301,-211.085,1.489],
    ["panel",38.477,38.824,-214.698,-213.983,2.345]
  ],
  se4:[["sign",45.52,45.752,-152.667,-152.233,1.652]],
  se5:[["sign",1.529,1.829,-109.139,-108.922,1.614]],
  se3:[["sign",31.906,32.138,-93.948,-93.672,1.452],
    ["plant",24.829,25.787,-95.414,-94.752,1.724],["core",24.489,24.693,-96.368,-94.02,2.041],
    ["pier",31.593,31.812,-96.316,-95.072,4.302],
    ["cone",26.283,26.656,-95.23,-94.866,.692]]
};

export function southDistrict(groups,changes,added,key,bounds,ll,st){
  const ok=(id,stamp)=>groups.has(id)&&key(groups.get(id))===stamp;
  const patch=(id,flags)=>{
    const f=groups.get(id);
    if(f)changes.set(f,{...(changes.get(f)||f),...flags});
  };
  for(const [name,shell,floor] of surveys){
    const id=name+"-main",level=name+"-1f";
    if(!ok(id,shell)||(floor&&groups.has(level)&&!ok(level,floor)))continue;
    if(name==="se5"&&groups.has("se5-2f")&&!ok("se5-2f",82159992))continue;
    const original=groups.get(id),part=changes.get(original)||original;
    const opts={southDistrict:name};
    // The recessed glass airlocks already have full wall openings and
    // interior cheeks. A second carve capped both with an opaque back
    // wall exactly on the moving glass. Preserve the rectangular shell.
    if(name==="s7"||name==="s8")opts.carves=[];
    if(name==="s1"){
      // The old low V members ended in midair and obscured the windows.
      opts.members=[];
      opts.panels=[];
    }
    if(floor){
      opts.windows=part.windows.map(w=>{
        if(name==="se1"&&w.kind==="glassdoor")return {...w,pull:"vertical"};
        if(w.kind==="door" && (name==="s1"||name==="se5"||name==="se4"&&w.top<2.5))
          return {...w,kind:"opening"};
        return w;
      });
    }
    const steps={s1:["s1-porch1-steps",4293970963],s9:["s9-porch-steps",1195370165],se4:["se4-porch-steps",823147301]}[name];
    if(steps&&ok(...steps))patch(steps[0],{walkTreads:true});
    if(name==="se3"&&ok("se3-st1",3871652385)&&ok("se3-st2",2204761018)&&
      ok("se3-mid",4162078726)&&ok("se3-land2",1810224740)&&ok("se3-land2-para-n",2931921369)){
      opts.surveyStair=true;
      // sl3-2-1, 591×443. Fifteen bright edges, followed by the rise
      // to the landing. The return flight is hidden behind the wall.
      for(const i of [1,2])patch("se3-st"+i,{labFlight:i,walls:false,fanOverhang:true,
        ...(i===1?{steps:[16]}:{}),walkTreads:true,material:"nonslip",rails:[]});
    }
    if(name==="se5"&&ok("se5-landing",626931015)&&ok("se5-ext-stair",36349254)){
      opts.surveyStair=true;
      const {mid,resume,lower,upper}=labFiveFlight;
      const [start,end]=groups.get("se5-ext-stair").coords;
      // Keep the original upper platform and guard, remove only the
      // single diagonal triangle spanning the kink in the new flight.
      patch("se5-landing",{panels:groups.get("se5-landing").panels.filter(p=>p.kind!=="dark")});
      // The kerb in sl5-1 is a walking surface, not a closed obstacle.
      if(!groups.has("se5-survey-toe"))added.push({id:"se5-survey-toe",type:"terrace",
        coords:bounds(-.417,1.481,-109.766,-108.63),elev:32.041,side:.178});
      // Solid cheeks at sl5-5. Continue the stair opening onto the
      // landing across the edge of the ground-floor porch 10 cm behind it.
      patch("se5-ext-stair",{labFlight:3,walkTreads:true,material:"nonslip",rails:[],walls:true,base:1.14,
        coords:[start,ll(mid,-109.2),ll(resume,-109.2),end],
        z:[0,null,null,4.27],flat:[false,true,false],steps:[lower,null,upper]});
    }
    patch(id,opts);
    if(name==="se1")laboratoryWest(groups,changes,added,ok,bounds,patch,st);
    const lobby=groups.get(level);
    if(floor&&lobby&&/^s[1789]$/.test(name)){
      const walls=lobby.walls.map(w=>w.auto?{...w,motif:"southPorch",frame:"aluminum"}:w);
      let items=name==="s7"?loungeItems(lobby,ll):lobby.items;
      if(name==="s1"){
        // Ground floor diagram 0b75050e…: EV1 next to the east stairs,
        // EV2 on the other side of the accessible restroom. Both look
        // towards the main corridor. Only EV1 shows a second control.
        items=items.map(it=>{
          if(it.kind==="white"||it.kind==="red")
            return {...it,coords:bounds(41.407,41.818,-133.257,-132.844)};
          if(it.kind!=="lift")return it;
          const first=st(toXY(it.coords[0]))[0]>36;
          return {...it,hall:.152,hallOffset:-.676,centreOpening:true,
            southLanding:first?"s1-east":"s1-west",...(first?{panel:"strip"}:{})};
        });
        // These cars face south. The S7/S8 shared side passage is west-facing.
        patch(id,{oneLiftPair:items.filter(it=>it.kind==="lift")});
      }
      if(name==="s9"){
        // Both the red cap and the pedestal of the original collision
        // box move with the AED seen on the right through the glass.
        const [x,y]=nineAED;
        items=items.map(it=>{
          if(it.kind==="white"||it.kind==="red")
            return {...it,coords:bounds(x-.208,x+.208,y-.211,y+.211)};
          if(it.kind!=="lift")return it;
          return {...it,hall:.154,hallOffset:.81,centreOpening:true,southLanding:"s9",panel:"strip"};
        });
      }
      if(name==="s7"||name==="s8"){
        const seven=name==="s7";
        items=items.map(it=>{
          if(it.kind!=="lift")return it;
          const t=st(toXY(it.coords[0]))[1];
          return {...it,centreOpening:true,southLanding:seven?"s7":"s8",hall:seven ? .156 : .051,
            hallOffset:t>(seven?-151.5:-180.1) ? .703 : -.703};
        });
        patch(id,{southLiftPair:items.filter(it=>it.kind==="lift")});
      }
      patch(level,{walls,items});
    }
    if(name==="s1"||name==="s7"){
      for(const [i,stamp] of stairFloors[name].entries()){
        const fid=name+"-"+(i+1)+"f";
        if(!ok(fid,stamp))continue;
        const f=groups.get(fid);
        patch(fid,fitNorthFlights(changes.get(f)||f,name,ll,st));
      }
    }
    if(name==="s1"){
      fitOneEnds(groups,changes,ok,patch,bounds,ll,st,stairFloors.s1);
      // sl5-11 and S1 show the low hedge in front of the northwest
      // corner. Keep the grass base and the alley between hedge and wall.
      if(ok("rd-s-g1",4285379986)&&!groups.has("s1-north-shrubs")&&!groups.has("s1-north-bed")){
        const coords=[[-33.85,-102.18],[-27.09,-101.44],[-27.734,-104.426],
          [-28.645,-109.485],[-32.239,-110.351]].map(([x,y])=>ll(x,y));
        added.push({id:"s1-north-shrubs",type:"surface",kind:"shrubs",coords,
          name:"南1号館北西の植え込み"});
        added.push({id:"s1-north-bed",type:"building",coords,
          height:1.045,groundRef:original.groundRef,precinctPart:true});
      }
    }
    if(name==="s7"&&ok("s7-firestair",191938291)&&stairFloors.s7.every(
      (stamp,i)=>ok("s7-"+(i+1)+"f",stamp))){
      // Fire doors are inferred at the aligned west corridor ends. Keep
      // all original levels, shared lift landings and the fifth-floor link.
      const windows=sevenStair.floors.map(z=>({kind:"opening",bottom:z,top:z+2.135,
        coords:[ll(-21.802,sevenStair.door+.57),ll(-21.802,sevenStair.door-.57)]}));
      patch(id,{windows:opts.windows.concat(windows)});
      patch("s7-firestair",{sevenSteel:true});
      for(let i=1;i<=8;i++){
        const fid="s7-"+i+"f",level=changes.get(groups.get(fid));
        patch(fid,{walls:level.walls.map((w,j)=>j===3?{...w,doors:[[12.747,13.887]]}:w)});
      }
    }
    if((name==="se3"||name==="se5")&&!opts.surveyStair)continue;
    for(const [kind,a,b,c,d,h] of precinctFurniture[name]||[]){
      const partId=name+"-survey-"+kind;
      if(!groups.has(partId))added.push({id:partId,type:"building",coords:bounds(a,b,c,d),
        height:h,groundRef:original.groundRef,precinctPart:true});
    }
    if(name==="s8"){
      for(const [suffix,stamp] of [["end-w",381207540],["end-e",3622979889],["bridge",760811441]]){
        const side=groups.get("s8-"+suffix);
        if(!side)continue;
        if(!ok(side.id,stamp))continue;
        patch(side.id,{southDistrict:side.id});
        if(suffix==="bridge"&&ok("s8-bridge-5f",2436755814)){
          const passage=(x,s,t)=>({kind:"opening",coords:[ll(x,t),ll(s,t)],bottom:16.343,top:18.767});
          patch(side.id,{windows:side.windows.map(w=>({...w,kind:"glass",frame:"light"})).concat([
            passage(.216,2.929,-171.05),passage(3.099,.007,-165.75)
          ])});
        }
        if(suffix==="end-w"&&lobby){
          const front=changes.get(original),first=changes.get(lobby);
          const entry=westOpening(ll);
          patch(id,{windows:front.windows.concat(entry),westGate:true});
          patch(side.id,{base:2.409,westGate:true});
          const fit=first.walls.map((w,i)=>i===4?{...w,doors:[[.157,2.196]]}:w);
          const wall=(a,b,doors)=>({coords:[ll(...a),ll(...b)],kind:"wall",h:3,t:.119,...(doors?{doors}:{})});
          fit.push(wall([-5.594,-186.713],[-5.594,-183.453],[[1.118,2.804]]),
            wall([-7.701,-186.713],[-5.594,-186.713]),wall([-8.011,-183.453],[-5.594,-183.453]));
          patch(level,{walls:fit});
        }
      }
    }
  }
}

// West entrance 2. DSCN1999–2001, floor diagram ddbaa. The long
// corridor runs on t=-184.75. The screen itself is on a chord of the
// rounded end, at a small angle to the inner leaf.
export const s8Gate={x:-8.0275,y:-185.456,angle:Math.atan2(-4.296,.599),width:2.047};
function westOpening(ll){
  const {x,y,angle,width}=s8Gate;
  const edge=t=>ll(x+Math.cos(angle)*t,y+Math.sin(angle)*t);
  return {kind:"opening",bottom:.021,top:2.438,coords:[edge(-width/2),edge(width/2)]};
}

// Both S1 cores and S7's north core had an outside stringer 25 cm
// beyond the facade. Pull the north half of the return flight and its
// opening back to the inside face, keeping all riser runs and levels.
const stairFloors={
  s1:[1041225494,1956574704,1688373312,1910105592,3348957007,1087976994],
  s7:[2363156981,1077401109,133075541,882845769,3675587711,1644126675,516666427,2151613958]
};
function fitNorthFlights(f,name,ll,st){
  const edge=name==="s1"?-116.4:-142.8;
  const tip=p=>{
    const [x,y]=st(toXY(p));
    return y>edge+.11?ll(x,edge-.27):p;
  };
  const end=item=>({...item,coords:item.coords.map(tip)});
  const stairs=(f.stairs||[]).map((u,i)=>{
    if(i%2===0)return u;
    return {...u,coords:u.coords.map(p=>{
      const [x,y]=st(toXY(p));
      return ll(x,y-.295);
    }),width:u.width-.59};
  });
  return {stairs,...(f.holes?{holes:f.holes.map(end)}:{}),walls:f.walls.map(end),items:f.items.map(item=>item.kind==="platform"?end(item):item),
    rooms:(f.rooms||[]).map(end),...(f.ceiling?{ceiling:{...f.ceiling,holes:(f.ceiling.holes||[]).map(end)}}:{})};
}

// Raking parapets are solid along the flights. Segment their vertical
// extents by tread so a wall above the landing doesn't block its approach.
export function labEdges(decks,edge){
  for(const d of decks){
    const flight=d.f?.labFlight;
    if(!flight||!d.segs?.length)continue;
    const sides=flight===1?[-.555,.562]:flight===2?[.59]:[.55,-.55];
    const tread=s=>d.treadAt?d.treadAt(s):d.deckAt(s)-.15;
    for(const [j,{a,ux,uy,L}] of d.segs.entries()){
      // The first rise after the last regular tread is the landing.
      const n=Math.max(1,(d.f.steps[j]||1)-(d.f.flat?.[j+1]?1:0));
      const point=(s,h)=>[a[0]+ux*s-uy*h,a[1]+uy*s+ux*h];
      for(let i=0;i<n;i++){
        const lo=i/n*L,hi=(i+1)/n*L,z=tread(d.cum[j]+(lo+hi)*.5);
        for(const h of sides)edge(point(lo,h),point(hi,h),flight===3?.026:.074,
          [flight===3?z-5:z-.441,z+1.046]);
      }
    }
  }
}
