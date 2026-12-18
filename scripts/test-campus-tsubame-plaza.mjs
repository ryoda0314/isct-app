import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { sampleSite } from "./ookayama/ground-test.mjs";
import { project } from "./ookayama/w5-camera.mjs";
import { preparePaving } from "../campus-sns/campus3dFeatures.js";
import { east, local, plan, rect } from "../campus-sns/campus3dTsubameGrid.js";
import { plazaNose } from "../campus-sns/campus3dTsubamePlaza.js";
import { collectSeats, seatPick, sitPose } from "../campus-sns/campus3dSeats.js";
import { WALK_VIEWS } from "../campus-sns/campus3dScenery.js";
import { landingFrame, southWeb, southCaps } from "../campus-sns/campus3dTsubameStair.js";
import { apronLights, apronCap, entrancePiers, balcony, formTieCols, formTieRows, pierTies, stairPier } from "../campus-sns/campus3dTsubameBalcony.js";
import { face, head, sill, leaves, classroomWindows, drains, speaker, projector, teachingWall, plateFace } from "../campus-sns/campus3dTsubameClassrooms.js";

const {features,groundAt,world:makeWorld}=await sampleSite({detail:true,fixtures:false});
const world=makeWorld();
const benches=features.filter(f=>f.w5Gabion && f.kind==="bench");
const seatByMark=Object.fromEntries(benches.map(q=>[q.w5Gabion.label,q.w5Gabion]));
const near=(value,target,tolerance=.012)=>assert.ok(Math.abs(value-target)<tolerance,
  value+" vs "+target+" (tolerance "+tolerance+")");
const read=name=>JSON.parse(readFileSync(new URL("./ookayama/"+name,import.meta.url)));
function check(t,label,errors,count,medianLimit,limit){
  errors.sort((a,b)=>a-b);
  const n=errors.length,median=(errors[(n-1)>>1]+errors[n>>1])/2,peak=errors.at(-1);
  t.diagnostic(label+"  "+n+" marks, median "+median.toFixed(2)+" px, max "+peak.toFixed(2)+" px");
  assert.equal(n,count,label);
  assert.ok(median<medianLimit && peak<limit,label);
}

test("W5 south steps and twelve seat surfaces line up in three legs of IMG_1375",t=>{
  const residuals={east:[82,3.4,14],outbound:[36,3.2,8],inbound:[209,3.2,11]};
  const proof=read("w5-plaza.json");
  assert.deepEqual(proof.groups.map(g=>g.set),Object.keys(residuals));
  for(const {set,lens,views} of proof.groups){
    const errors=[];
    for(const [view,marks] of views)for(const [label,index,x,y] of marks){
      const seat=seatByMark[label];
      let p;
      if(seat){
        const {x:s,y:t,length,depth,yaw,crest}=seat;
        const corner=rect(s,t,length,depth,yaw)[index];
        p=[...plan(corner),crest-28.55];
      }else{
        const nose=plazaNose(index);
        assert.ok(["lip","kink"].includes(label),label);
        const [s,t,z]=label==="lip"?nose.at(-1):nose[index<13?3:1];
        p=[s,t,z-28.55];
      }
      const [u,v]=project(view,lens,p);
      errors.push(Math.hypot(u-x,v-y));
    }
    check(t,set,errors,...residuals[set]);
  }
});

function walk(path,step=.073,ceiling=29.15){
  let [x,y]=east(...path[0]);
  let floor=world.floorBelow(x,y,ceiling);
  const changes=[];
  for(const p of path.slice(1)){
    const [a,b]=east(...p);
    const n=Math.ceil(Math.hypot(x-a,y-b)/step),dx=(a-x)/n,dy=(b-y)/n;
    for(let i=0;i<n;i++){
      const q=world.move(x,y,floor.z,dx,dy,{deck:floor.deck});
      assert.ok(q.floor && !q.hit,"obstruction going to "+p+" at "+local([x,y]));
      changes.push(q.floor.z-floor.z);
      ({x,y,floor}=q);
    }
    near(Math.hypot(x-a,y-b),0,.006);
  }
  return changes;
}
const directions=p=>[p,[...p].reverse()];

test("W5 staggered seating steps include thirteen risers and two lower flights of six",()=>{
  const steps=features.filter(f=>/^w5-plaza-\d+-0$/.test(f.id));
  assert.equal(steps.length,25);
  for(let i=0;i<25;i++){
    const plate=steps.find(f=>f.id==="w5-plaza-"+i+"-0");
    const [s,t,z]=plazaNose(i)[0];
    const foot=plan(plate.coords.at(-1));
    near(foot[0],s);
    near(foot[1],t);
    near(plate.grade.at(-1),z);
    assert.ok(plate.grade.every(n=>Number.isFinite(n)));
  }
  // From above A, between A/B, and the two passes just past C.
  for(const path of [
    [[36.599,-12.52],[36.599,-17.946],[36.599,-19.564]],
    [[28.199,-12.707],[28.199,-18.91],[28.199,-24.448]],
    [[22.319,-12.68],[22.319,-23.689]],
    [[16.331,-11.305],[16.331,-18.932],[16.331,-23.844]],
    [[13.401,-10.457],[13.401,-16.404]],
    [[9.482,-10.676],[9.482,-18.458]],
    [[40.159,-13.296],[40.159,-17.174]]
  ])for(const pathDir of directions(path)){
    const changes=walk(pathDir).map(Math.abs);
    assert.ok(changes.some(d=>d>.131) && Math.max(...changes)<.154);
  }
  // On the diagonal the route traverses the two additional landings.
  const diagonal=[[9.164,-10.751],[9.164,-12.244],[3.115,-12.244],[0.391,-14.968],[0.171,-16.656],[-4.021,-20.847]];
  for(const path of directions(diagonal)){
    const changes=walk(path).map(Math.abs);
    assert.equal(changes.filter(d=>d>.119).length,25);
    assert.ok(Math.max(...changes)<.157);
  }
});

test("Tsubame south plaza connects both sides of the arcade to the bank path and West 9",()=>{
  const start=WALK_VIEWS.find(q=>q.id==="tsubamePlaza").walk.slice(0,2);
  const landing=world.routeFloor(...start);
  near(landing.z,27.962);
  assert.ok(!world.blocked(...start,landing.z));
  const routes=[
    [[19.842,-12.849],[15.094,-11.41],[8.214,-10.758],[-20.416,-10.428]],
    [[38.743,-12.806],[29.758,-12.778],[17.151,-12.664],[15.33,-11.434],[8,-10.696],[-19.93,-10.604]],
    [[38.43,-11.813],[33.5,-12.512],[26.673,-12.714],[17.385,-12.614],[15.61,-11.352],[8.466,-10.683],[-18.756,-10.457]],
    [[44.164,-10.587],[44.164,-17.428]],
    [[46.661,-16.218],[42.572,-16.623],[38.828,-16.709],[33.698,-17.27],
      [29.386,-18.015],[24.263,-20.166],[18.27,-23.229],[12.535,-25.862],
      [6.332,-26.378],[2.072,-26.094],[-4.493,-20.693]],
    [[-8.894,-12.796],[-3.761,-17.757],[1.198,-22.596]]
  ];
  for(const path of routes)for(const seq of directions(path))
    assert.ok(walk(seq).every(d=>Math.abs(d)<.025));
  const posts=features.filter(f=>f.w5Post!=null || f.w5Beacon);
  assert.equal(posts.length,6);
  for(const p of posts)assert.ok(world.blocked(...east(...plan(p.coords[0])),p.w5Root+.01),p.id);
  const caution=features.find(f=>f.w5Caution);
  assert.ok(world.blocked(...east(26.475,-18.24),caution.elev));
  assert.equal(features.filter(f=>f.w5Cover).length,3);
  const pits=features.filter(f=>f.w5Pit!=null);
  assert.equal(pits.length,5);
  for(const p of pits){
    const [s,t]=plan(p.coords[0]);
    const xy=east(s,t);
    near(world.floorBelow(...xy,29.1).z,p.w5Root);
    assert.ok(world.blocked(...xy,p.w5Root),p.id);
  }
  // No additional riser on the diagonal past the last actual step.
  // Check the surfaces across their width, including by the lamp.
  for(const id of ["w5-w9-plaza-return","w5-w9-plaza-landing"]){
    const surface=preparePaving(features.find(f=>f.id===id));
    for(const {at,ring} of surface.pieces){
      const [x,y]=ring[0],z=at([x,y]);
      assert.ok(Math.hypot(at([x+1,y])-z,at([x,y+1])-z)<.42,id+" at "+local([x,y]));
    }
  }
});

test("all twelve gabions have a pickable timber seat and a clear spot to stand, neither tray is a seat",()=>{
  const furniture=features.filter(f=>f.w5Gabion);
  assert.deepEqual(Object.keys(seatByMark).sort(),[..."ABCDEFGHIJKL"]);
  assert.equal(furniture.filter(f=>f.w5Gabion.tray).length,2);
  const seats=collectSeats(furniture,groundAt);
  assert.equal(seats.length,12);
  for(const seat of seats){
    const p=local(seat.c);
    const target=benches.map(f=>f.w5Gabion).find(g=>Math.hypot(g.x-p[0],g.y-p[1])<.02);
    assert.ok(target,"no seat at "+p);
    const {crest,label}=target;
    const [dx,dy]=seat.front.map(n=>1.105*n);
    const origin=[seat.c[0]+dx,seat.c[1]+dy];
    const ground=world.floorBelow(...origin,29.08);
    const ray=[-dx,-dy,crest-ground.z-1.62],length=Math.hypot(...ray);
    const hit=seatPick(seats,[...origin,ground.z+1.62],ray.map(n=>n/length),ground.z);
    assert.equal(hit?.seat,seat,label);
    const pose=sitPose(seat,[...seat.c,crest],[...origin,ground.z]);
    const back=world.floorBelow(...pose.stand,pose.z+.6);
    near(pose.z+pose.eye,crest+.78);
    assert.ok(back && !world.blocked(...pose.stand,back.z),label);
  }
});

test("arcade headroom follows the sloping web, the steel legs, and the hidden pier",()=>{
  const {x,legs,joint}=landingFrame;
  near(joint,1.358);
  assert.equal(legs.length,2);
  for(const t of legs)assert.ok(world.blocked(...east(x,t),28.55));
  assert.ok(world.blocked(...east(stairPier.x,stairPier.y),28.55));
  assert.ok(world.blocked(...east(24.6,southWeb.front),28.55));
  for(const p of [
    [[22.2,-12.387],[22.2,-7.64]],[[23.4,-12.387],[23.4,-7.64]],
    [[23.821,-7.72],[32.356,-7.72]],[[23.821,-12.387],[32.356,-12.387]]
  ])for(const seq of directions(p))assert.ok(walk(seq,.065).every(d=>Math.abs(d)<.018));
});

test("the low balcony has a clear aisle, a single deck level and a guard on both edges",()=>{
  const {edge,outer}=balcony;
  const height=34.20;
  for(const p of [[edge,-9.871],[edge,-10.928],[35.61,outer],[36.91,outer]])
    assert.ok(world.blocked(...east(...p),height));
  const path=[[37.141,-10.72],[34.88,-10.72],[34.88,-10.193],[42.32,-10.193]];
  for(const p of path){
    const pos=east(...p);
    near(world.floorBelow(...pos,height+.075).z,height);
    assert.ok(!world.blocked(...pos,height));
  }
  for(const seq of directions(path))assert.ok(walk(seq,.061,height+.075).every(d=>Math.abs(d)<.01));
});

// Identify each marker by the physical edge seen in the footage.
// Hi/Lo are the building and plaza legs. The far side of the first
// leg is visible at the right of the opening in the rotated view.
function galleryTargets(){
  const {front,end,base,start,top,back,webHeight,drop,underside,line,half,shoulder,toe}=southWeb;
  const targets={speaker,projector,board:[teachingWall.x,teachingWall.edge,teachingWall.top],
    web:[end,front,.014],base:[base,front,.014],corner:[start,front,drop+underside],
    foldW:[southCaps.fold,front,drop+webHeight],ridge:[southCaps.fold,line-shoulder,drop+southCaps.cap],
    rtop:[top,line+half,drop],rcap:[top,line+shoulder,drop+southCaps.other],
    lpost:[base-.085,line-shoulder+.026,.014],finner:[base,back,.014],
    rpost:[base,line+shoulder-.038,.014],rside:[base,line+shoulder+.038,.014],
    rlip:[toe,line+half,.014],
  };
  targets.lwall=targets.foldW;
  targets.lcap=targets.ridge;
  for(let i=0;i<4;i++)targets["dot"+i]=[toe+(i<2?.375:.673),line+(i===1||i===2?.60:-.60),.024];
  for(const [i,[x,y,d,offset,gap]] of entrancePiers.entries()){
    const id=["","M","T"][i];
    for(const [hi,lo,u,v] of [
      ["A","e",x-d,y+d],["S","g",x-d,y-d],["D","r",x+offset,y-d-gap],
      ["F","h",x+d,y-d],["N","n",x+d,y+d]]){
      targets[id+hi]=[u,v,apronCap];
      targets[id+lo]=[u,v,i===2?world.floorBelow(...east(u,v),30).z-28.55:.014];
    }
  }
  const east104=leaves.at(-1)[0]-.501;
  targets["04t"]=[east104,face+.06,head];
  targets["04b"]=[east104,face+.056,sill+.074];
  targets["04a"]=[east104,plateFace+.005,.036];
  targets["04ae"]=[east104+1.002,plateFace+.005,.036];
  targets["04w"]=[leaves.at(-2)[0]-.501,plateFace+.005,.036];
  drains.forEach((x,i)=>targets["p"+i]=[x,face-.145,.014]);
  for(const [s,room,z,offset=0] of leaves)if(room){
    const side=targets[room+"w"]?"e":"w";
    targets[room+side]=[s+offset,plateFace,z];
  }
  const {x,depth,legs,width,joint}=landingFrame;
  for(const [i,name] of ["Hi","Lo"].entries()){
    for(const k of [-1,1]){
      const id=name+(k>0?"N":"S");
      const s=x+depth*(id==="HiS"?.5:-.5),t=legs[i]+k*width/2;
      targets[id]=[s,t,.014];
      targets[id+"T"]=[s,t,joint];
    }
  }
  const b=balcony;
  apronLights.forEach((p,i)=>targets[i<5?"P"+(i+1):"W"+(i-4)]=p);
  const {x:s,y:t,half:d,cap,drain:u,bend,rise,high,strap,gap}=stairPier;
  return {...targets,
    wallFoot:[b.x,b.wall,b.bottom],outerFoot:[b.x,b.front,b.bottom],
    outerLip:[b.x,b.front,b.lip],wallLip:[b.x,b.wall,b.lip],
    edgeTop:[b.edge,b.outer,b.top],wallTop:[b.edge,b.inner,b.top],
    pier:[s+d,t+d,cap],top:[u,high,bend+rise],low:[u,t-d-gap,bend],strap:[u,t-d-.012,strap],
    tie00:[s+d,...pierTies[0][0]],tie10:[s+d,...pierTies[1][0]],tie11:[s+d,...pierTies[1][1]],
  };
}
function edgeDistance(view,lens,x,y,foot=false){
  const {start,end,front,drop,underside,toe,line,half}=southWeb;
  // The lowest tread disappears behind a steel blade on the left.
  // Use the visible point on its baseline. For the underside sample
  // the first third to avoid projecting the toe behind the camera.
  const sample=foot?u=>project(view,lens,[toe,line-half+u*2*half,.014]):
    u=>project(view,lens,[start+u*(end-start),front,(drop+underside)*(1-u)]);
  const [a,b]=sample(0),[c,d]=sample(.34);
  return Math.abs((x-a)*(d-b)-(y-b)*(c-a))/Math.hypot(c-a,d-b);
}
test("W5 stair outline, leg flanges, classroom badges and lecture room line up by day and at night",t=>{
  assert.deepEqual(classroomWindows.map(q=>q[2]),[3,4,5,4,4]);
  assert.equal(drains.length,5);
  assert.deepEqual(leaves.map(q=>q[1]),[0,107,107,106,106,105,105,104,104]);
  const proof=read("w5-gallery.json");
  assert.equal(balcony.intervals+1,23);
  assert.equal(formTieCols.length,4);
  assert.equal(formTieRows.length,4);
  assert.equal(apronLights.length,13);
  const residuals={
    landing:[47,2.6,8],climb:[19,3,7],classrooms:[30,2.2,9.4],evening:[38,4.3,14],
    underside:[136,2.4,9],descent:[177,2,8.5],daylight:[55,2,7],
    pierUp:[28,4,13],pierDown:[17,4,11],pierFace:[25,3.1,8.5],
    approach:[211,2.9,10],return:[15,4.9,14],plaza:[28,2.6,6.5],
    foot:[44,3,6],fold:[16,12,13],
  };
  assert.deepEqual(proof.groups.map(g=>g.set),Object.keys(residuals));
  const targets=galleryTargets();
  for(const {file,set,lens,views} of proof.groups){
    const [w,h]=proof.sizes[file],errors=[];
    for(const [view,marks] of views){
      assert.ok(view[0]>0);
      for(const [name,x,y] of marks){
        assert.ok(x>=0 && x<w && y>=0 && y<h,name+" "+view[0]);
        if(name==="edge"||name==="llip")errors.push(edgeDistance(view,lens,x,y,name==="llip"));
        else{
          assert.ok(targets[name],"unknown landmark "+name);
          const [u,v]=project(view,lens,targets[name]);
          errors.push(Math.hypot(x-u,y-v));
        }
      }
    }
    check(t,set,errors,...residuals[set]);
  }
});
