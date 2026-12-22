// West of the cafe, in the same A/B frame as both lobby doors.
// IMG_0406 193–206, IMG_0722 16–20 and IMG_0723 69–72. See the
// field log for the separate furniture surveys and 09LD4656 profile.
import { toXY, toLngLat } from "./campusCoordinates.js";
import { plazaXY, plazaAB, TAKI_SHELL } from "./campus3dTakiSpace.js";
import { footprint } from "./campus3dTakiLayout.js";

export const patioDate="2026-11-02";
export const patioAnchor="taki-west-cafe-stones";
const ll=([a,b])=>toLngLat(plazaXY(a,b));
const ab=p=>plazaAB(toXY(p));
const near=(p,a,b)=>p && Math.hypot(...ab(p).map((v,i)=>v-(i?b:a)))<.024;
const original=(f,r)=>f?.coords?.length===r.length && r.every((p,i)=>near(f.coords[i],...p));

// Leave edited cafe furniture alone, including tables built into the
// original shell as pairs of discs and five steel members apiece.
function clearStoredTables(shell) {
  if(!shell?.members || !shell.panels)return null;
  const top=new Set(),legs=new Set();
  for(const [a,b] of [[-.51,9.26],[-.5,8.11],[-.5,6.89],[-.49,5.45]]) {
    for(const [x,y] of [[0,0],[.25,.10],[-.10,.25],[-.25,-.10],[.10,-.25]]){
      const post=x===0;
      const member=shell.members.find(p=>near(p.coords[0],a,b) && near(p.coords[1],a+x,b+y) &&
        p.size===.05 && p.zs[0]===(post?.08:.09) && p.zs[1]===(post?.77:.03));
      if(!member)return null;
      legs.add(member);
    }
    for(const [kind,z] of [["steel",.78],["timber",.8]]){
      const panel=shell.panels.find(p=>p.kind===kind && p.coords.length===20 && p.zs.every(v=>v===z) &&
        p.coords.every(q=>Math.abs(Math.hypot(ab(q)[0]-a,ab(q)[1]-b)-(kind==="steel"?.375:.35))<.025));
      if(!panel)return null;
      top.add(panel);
    }
  }
  const panels=shell.panels.filter(p=>!top.has(p)).map(p=>
    p.kind==="frost" && near(p.coords[0],-.06,9.53)?{...p,patioGlass:true}:p);
  return {...shell,members:shell.members.filter(p=>!legs.has(p)),panels};
}

export const roadSide=b=>-5.77+.017*b;
export const roadEnd=a=>10.74-.0205*a;
export const soldier=-9.43;
// IMG_0723 71.34 viewed from the door. The furthest pair is closer
// to the ginkgo and the building than the older laser returns.
export const patioGroups=[
  [-3.52,3.16,[-.44,2.7]],[-4.32,7.74,[1.37,4.25]],[-4.22,9.78,[1.12,3.31]]
];
export const covers=[
  [-8.16,12.11,.335],[-6.55,12.44,.34],[-7.61,10.26,.33],[-10.82,8.88,.334]
];
const postAB=Array.from({length:13},(_,i)=>[-9.74-1.97*i,11.10+.0404*i]);
const corner=[roadSide(10.856),10.856];
const xJoin=-18.77;
const end=b=>-.011-.004*b;

// Piecewise heights fit the west gutter and shallow crown. The app's
// door datum (33.905) is lower than the LAS at the entrance. Ease the
// last 2 m back to that sill. No new step across the automatic doors.
function paving(out) {
  function strip(id,material,rows,extra={}) {
    const p=rows.map(r=>r[0]).concat(rows.map(r=>r[1]).reverse());
    out.push({id:"taki-patio-"+id,type:"surface",kind:material==="campusAsphalt"?"road":"tile",
      paving:material,pavingBearing:material==="takiSetts"?6.629:97.78,
      coords:p.map(ll),grade:p.map(q=>q[2]),sections:true,groundBlend:.48,...extra});
  }
  const kerb=[[-3.55,33.877],[.56,33.865],[4.25,33.856],[8.04,33.884],[corner[1],33.91]];
  const west=[-15.61,-15.58,-15.54,-15.5,-15.47];
  strip("road","campusAsphalt",kerb.map(([b,z],i)=>[
    [west[i],i===4?roadEnd(west[i]):b,[33.876,33.876,33.86,33.793,33.882][i]],
    [roadSide(b),b,z-.015]]));
  // Northern return of the asphalt and corner of the library plaza.
  strip("return","campusAsphalt",[
    [[xJoin,4.08,33.859],[-15.54,4.25,33.86]],
    [[xJoin,8.06,33.862],[-15.5,8.04,33.793]],
    [[xJoin,roadEnd(xJoin),33.895],[-15.47,roadEnd(-15.47),33.882]]
  ]);
  const head=[],door=[];
  for(const [i,[b,z]] of kerb.entries()){
    const crown=[-2.85,b,[33.886,33.91,33.928,33.947,33.96][i]];
    head.push([[roadSide(b),b,z],crown]);
    door.push([crown,[end(b),b,33.909]]);
  }
  for(const [b,z] of [[14.05,33.981],[16.31,33.982],[18.78,33.938],[19.27,33.906]]){
    const crown=[-2.85,b,z];
    head.push([[-5.586,b,b>17?33.912:33.963],crown]);
    door.push([crown,[end(b),b,33.909]]);
  }
  strip("seating","takiSetts",head,{patioSeats:out.some(f=>f.patioItem?.type==="chair")});
  strip("entrance","takiSetts",door);
  strip("hatches","takiSetts",[
    [[soldier,roadEnd(soldier),33.889],[...corner,33.91]],
    [[soldier,14.05,33.934],[-5.586,14.05,33.963]],
    [[soldier,16.31,33.918],[-5.586,16.31,33.963]],
    [[soldier,19.27,33.879],[-5.586,19.27,33.912]],
    [[soldier,22.78,33.85],[-5.586,23.215,33.85]]
  ],{patioHardware:true});
  strip("turn","takiHerring",[
    [[xJoin,roadEnd(xJoin),33.895],[soldier,roadEnd(soldier),33.889]],
    [[xJoin,14.05,33.892],[soldier,14.05,33.934]],
    [[xJoin,16.31,33.884],[soldier,16.31,33.918]],
    [[xJoin,19.27,33.885],[soldier,19.27,33.879]],
    [[xJoin,21.699,33.85],[soldier,22.78,33.85]]
  ]);
  strip("join","takiHerring",[
    [[-22.01,roadEnd(-22.01),33.88],[xJoin,roadEnd(xJoin),33.895]],
    [[-21.96,14.035,33.891],[xJoin,14.05,33.892]],
    [[xJoin-.088,14.32,33.892],[xJoin,14.34,33.892]]
  ]);
}

function furniture(out,stored){
  let index=0;
  function place(type,a,b,yaw) {
    const table=type==="table";
    const coords=table?Array.from({length:12},(_,i)=>{
      const t=i*Math.PI/6;return ll([a+.375*Math.cos(t),b+.375*Math.sin(t)]);
    }):footprint(a,b,.505,.53,yaw);
    out.push({type:"building",id:"taki-patio-"+type+"-"+(++index),groundRef:ll([a,b]),
      height:table?.747:.80,coords,patioItem:{type,a,b,yaw,stored}});
  }
  if(stored) {
    for(const [i,b] of [3.22,4.36,5.42,6.77,8.04,9.22].entries())
      place("table",-.49,b,[.01,-.07,.05,.12,-.07,.08][i]);
    return;
  }
  // Three occupied groups; align each pair independently. The white
  // chairs in the stack behind the glass are never seat targets.
  for(const [a,b,turns] of patioGroups){
    place("table",a,b,b*.29);
    for(const t of turns)place("chair",a+.664*Math.sin(t),b-.664*Math.cos(t),t);
  }
}

export function patioPlan(features){
  const stones=features.find(f=>f.id===patioAnchor);
  if(stones?.stoneSize!==.19 || !original(stones,[[-.06,10.57],[-.03,4.68],[-.94,4.68],[-.97,10.59]]) ||
     features.some(f=>f.patioHardware))return features;
  const shell=features.find(f=>f.id===TAKI_SHELL);
  if(!shell || !near(shell.coords[1],0,0) || !near(shell.coords[0],-.11,26.86))return features;
  const clear=clearStoredTables(shell);
  const exit=features.find(f=>f.id==="taki-exit");
  const [door,slot]=exit?.windows||[];
  const wedge=exit?.height===3.3 && exit.material==="concrete" && exit.cuts?.length===1 &&
    exit.cuts[0].low===.35 && exit.windows?.length===2 && !exit.panels &&
    original({coords:exit.cuts[0].slope},[[-7.13,14.5],[-7.09,21.09]]) &&
    door.kind==="door" && door.bottom===0 && door.top===2.1 && original(door,[[-8.54,21.1],[-7.64,21.09]]) &&
    slot.kind==="dark" && slot.bottom===1.75 && slot.top===1.95 && original(slot,[[-5.09,20.68],[-5.11,17.98]]) &&
    original(exit,[[-9.13,14.51],[-5.14,14.48],[-5.09,21.08],[-9.09,21.1]]);
  const out=features.map(f=>{
    if(f===shell && clear)return clear;
    if(wedge && f.id==="walkfilm-exit-cone" && f.streetFixture==="safetyCone" && f.height===.61 &&
      original(f,[[-7.47,21.28],[-7.13,21.33],[-7.18,21.67],[-7.52,21.62]]))
      return {...f,patioCone:true};
    if(f.id==="deck-verge-ginkgo" && f.vergeCrown && near(f.coords[0],-4.05,-.98))
      return {...f,coords:[ll([-3.982,-1.686])],patioPit:true,trunkDiameter:.872,height:18.42};
    if(f===exit && wedge){
      // The corner overhang is open at the bottom. Match the plane of
      // the concrete top in the laser returns and keep the door clear.
      const bounds=[[-9.21,13.86],[-5.774,13.86],[-5.774,20.92],[-9.21,20.92]];
      const windows=f.windows.map(w=>({...w,coords:(w.kind==="door"?
        [[-8.54,20.92],[-7.64,20.92]]:[[-5.774,20.55],[-5.774,17.94]]).map(ll)}));
      return {...f,coords:bounds.map(ll),windows,patioWedge:true,height:3.343,
        cuts:[{slope:[[-7.49,13.86],[-7.49,20.92]].map(ll),low:.286}]};
    }
    if(f===stones)return {...f,patioStones:true,coords:[[-.06,10.57],[-.012,.02],[-.91,.02],[-.946,10.57]].map(ll)};
    if(wedge && f.id==="taki-exit-rail" && f.kind==="rail" && f.thickness===.05 && f.height===1.1 &&
      original(f,[[-9.23,14.21],[-4.84,14.18],[-4.81,17.18]]))
      return {...f,patioRail:true,height:.81,thickness:.032,
        coords:[[-9.29,15.12],[-9.29,13.68],[-5.678,13.68],[-5.678,15.12]].map(ll)};
    return f;
  });
  if(clear)furniture(out,!!stones.patioStored);
  if(wedge)out.push({type:"building",id:"taki-patio-cabinet",patioCabinet:true,height:.832,
    coords:footprint(-5.57,16.94,.20,.46,0),groundRef:ll([-5.57,16.94])});
  paving(out);
  out.push({type:"wall",kind:"bollards",id:"taki-patio-posts",thickness:.079,height:.78,patioPosts:true,coords:postAB.map(ll)});
  return out;
}
