// Validate complete live traces before producing a portable, local summary.
// Usage: node docs/ookayama-campus/rooms/results.mjs r13 [group=alternate_run ...]
// Prints JSON to stdout. No server requests, edits, build or screenshot copies.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const base=process.argv[2]||"latest";
const overrides=Object.fromEntries(process.argv.slice(3).map(x=>x.split("=")));
const groups=["navigation-day","porch-day","porch-night","rooms-day","rooms-night","touch-night","lecture-day","wing-day","dining-day","lobby-day","route-day","aisle-day"];
const samples={};
const round=x=>Math.round(x*1000)/1000;
const move=(a,b)=>Math.hypot(a.point[0]-b.point[0],a.point[1]-b.point[1]);
for(const group of groups) {
  const run=overrides[group]||base;
  assert.match(run,/^[a-zA-Z0-9_-]+$/);
  const folder=new URL("../../../out/ookayama-study/rooms-walk/"+run+"/"+group+"/",import.meta.url);
  const log=JSON.parse(readFileSync(new URL("trace.json",folder),"utf8"));
  assert.ok(log.ok,group+" "+log.reason);
  assert.equal(log.mode+(log.night?"-night":"-day"),group);
  assert.deepEqual(log.errors,[],group);
  assert.deepEqual(log.http,[],group+" response errors");
  const byName=Object.fromEntries(log.steps.map(s=>[s.label,s]));
  const entry=byName.start||byName.overview;
  assert.ok(log.finished>log.ready && entry && byName.return,group+" incomplete");
  const heights={},seating={};
  for(const q of log.steps){
    // Keep the actual scene, pose, and memory sample for each PNG.
    const file=readFileSync(new URL(q.label+".png",folder));
    assert.equal(file.subarray(1,4).toString(),"PNG",group+"/"+q.label);
    assert.ok(file.readUInt32BE(16)>=390 && file.readUInt32BE(20)>=350);
    if(!["overview","return"].includes(q.label))heights[q.label]=q.z;
    if(q.label.startsWith("seated-")) {
      const id=q.label.slice(7),c=byName["stood-"+id];
      const a=id==="auditorium"?entry:byName[id==="mb101-keyboard"?"keyboard-101":id];
      assert.ok(q.seated && !c.seated && a.z>q.z && c.z>q.z,group+" "+id);
      assert.equal(q.place,a.place,group+" changed rooms when sitting");
      assert.equal(c.place,a.place,group+" changed rooms when standing");
      assert.ok(move(a,q)<3.21 && move(a,c)<.74,group+" lost the seat or aisle");
      seating[id]={room:a.place,eyeM:[a.z,q.z,c.z],seatDistanceM:round(move(a,q)),returnDistanceM:round(move(a,c))};
    }
  }
  const m=samples[group]={
    run,readySec:log.ready,walkingSec:log.walking,finishedSec:log.finished,
    pendingAtFirstWalk:entry.materialsPending,firstRoomVisible:entry.previewReady,
    earlyCaptures:log.steps.filter(s=>s.materialsPending).map(s=>s.label),
    firstFullRoomMs:log.startup?.shaders?.find(s=>s.preview)?.ms,
    allMaterialsFirstReadyMs:log.startup?.shaders?.find(s=>s.pending===false)?.ms,
    startup:log.startup,screen:entry.rect.slice(2),gpu:log.gpu,http:log.http,errors:log.errors,
    screenshots:log.steps.length,walkTargets:log.actions.length,
    heapAtFirstViewMiB:entry.heap,largestHeapSampleMiB:Math.max(...log.steps.map(s=>s.heap)),
    measurements:Object.fromEntries(log.frames.map(f=>[f.label,{
      seconds:round(f.sec),frames:f.count,fps:round(f.fps),
      medianMs:round(f.median),p95Ms:round(f.p95),maxMs:round(f.max)
    }])),heightsM:heights
  };
  if(log.roomChunks?.length){
    for(const q of log.roomChunks){
      assert.ok(q.tris>0 && q.cells>0 && q.stats.rooms);
    }
    m.roomChunks=log.roomChunks.map(({tris,cells})=>({triangles:tris,boxes:cells}));
  }
  const at=(name,eye,tol=.06)=>assert.ok(Math.abs(byName[name]?.z-eye)<tol,group+" "+name+" eye height");
  const place=(name,part)=>assert.ok(byName[name]?.place?.includes(part),group+" "+name+" place "+byName[name]?.place);
  if(group.startsWith("porch-")){
    for(const key of ["five-from-hill","five-west","five-east","pendant-under","door","door-exit"])place(key,"5灯");
    for(const key of ["east-screen","west-window","vestibule","ramp-head","ramp-foot","ramp-ascending"])place(key,"玄関ホール");
    at("door",35.92);at("ramp-head",36.22);at("ramp-foot",35.92);at("ramp-ascending",36.22);at("door-exit",35.92);
    assert.ok(byName["porch-east-out"].main[0]>10.35 && byName["pendants-west"].main[0]<-10.3);
    m.porchStops=Object.fromEntries(["porch-sign","porch-stop","window-cabinet","phone","west-ledge","ramp-head","ramp-foot","ramp-ascending"]
      .map(k=>[k,byName[k].main]));
    m.rampM=round(byName["ramp-head"].z-byName["ramp-foot"].z);
    for(const id of ["west-closed","west-open","west-through","east-propped","east-through","east-exit"])at(id,35.92);
    assert.ok(byName["west-closed"].main[1]>8.27 && byName["west-open"].main[1]>6.38);
    assert.ok(byName["east-propped"].main[1]>8.27 && byName["east-exit"].main[1]>6.1);
    for(const [id,x] of [["west-through",-3.515],["east-through",3.92]]){
      place(id,"玄関ホール");
      assert.ok(Math.abs(byName[id].main[0]-x)<.105 && byName[id].main[1]<3.78);
    }
    m.entrance=Object.fromEntries(["door-reflection","entrance","door-exit","west-closed","west-open",
      "west-through","east-propped","east-through","east-exit"].map(k=>[k,byName[k].main]));
  }
  if(group.startsWith("rooms-") || group==="touch-night"){
    const seat=byName["seated-auditorium"],standing=byName["stood-auditorium"];
    assert.ok(seat.pan?.axis && Math.abs(seat.pan.turn-82)<.1 && !standing.pan.axis);
    m.fold={hinge:seat.pan.axis.slice(0,3).map(round),angleDeg:round(seat.pan.turn),returned:!standing.pan.axis};
    place("stage","舞台");place("lobby","ロビー");place("foyer","玄関ホール");
    place("lecture","B107");place("dining","食堂");
    if(group!=="touch-night")assert.ok(byName["lowered-seat"].seated);
  }
  if(["rooms-day","rooms-night","touch-night","lecture-day"].includes(group)){
    assert.equal(Object.keys(seating).length,group==="lecture-day"?4:3);
    m.seating=seating;
  }
  if(group==="navigation-day") {
    assert.ok(log.route.count>1 && log.route.rendered>0 && log.route.checked==="true");
    m.route=log.route;m.search=log.search;
    m.mapStart=byName["from-map"].point;
    m.buildingStart=byName["from-building"].point;
  }
  if(group==="lecture-day"){
    for(const id of [101,104,107]){
      place(id+"-front","B"+id);
      for(const side of ["east","west"])assert.ok(!byName[id+"-"+side].place?.includes("B"+id));
    }
    place("arrow-107","B107");place("arrow-104","B104");place("keyboard-101","B101");
    assert.equal(seating["mb101-keyboard"].room,seating.mb101.room);
    m.roundTripM=round(move(byName.lecture,byName["107-return"]));
    m.lectern=byName["lectern-stop"].dining;
    for(const r of ["101","104","107"])for(const side of ["east","west"]){
      const q=byName[r+"-"+side];
      assert.ok(q && Math.abs(q.z-31.37)<.05);
    }
    assert.ok(m.roundTripM<.165 && m.lectern[1]<-20.87);
  }
  if(group==="wing-day"){
    place("west-hall","西廊下");place("east-hall","東廊下");place("foyer-return","玄関ホール");
    m.westDoor=["doors-closed","doors-open","through-doors","doors-return"].map(k=>byName[k].dining);
    m.westStop=byName["box-stop"].dining;
    m.east=byName.east.dining;
    assert.ok(m.east[0]>90 && m.westStop[1]<5.73);
  }
  if(group==="lobby-day"){
    assert.ok(log.mullion.length>2);
    const gap=Math.min(...log.mullion.map(([s,t])=>Math.hypot(Math.max(0,7.2-s,s-7.5),Math.max(0,127.66-t,t-127.74))));
    assert.ok(gap>.274 && gap<.35);
    m.jamb={nearestCentreM:round(gap),samples:log.mullion.length,position:byName["jamb-stop"].hall};
    m.doors=[1,2,3].map(k=>byName["entry-pair-"+k].hall);
    assert.ok(m.doors.every(([s])=>s>10));
  }
  if(group==="route-day"){
    for(const [k,z] of [["second-floor",40.22],["third-floor",44.22],["basement",32.22],["stairs-return",36.22],
      ["in-hall",35.97],["cross",32.52],["north-threshold",32.52],["north-passage",32.22],["stage-front",31.42],["stage",32.37]])at(k,z);
    place("stage","舞台");place("lobby","ロビー");place("in-hall","70周年");
    m.northDoor=["north-jamb","north-threshold","north-passage","north-return"].map(k=>byName[k].hall);
    m.guardM=byName["guard-stop"].main;
    m.guardDeltaM=round(move(byName.guard,byName["guard-stop"]));
    m.hallEnd=byName.wall.hall;
    m.upperGuard=byName["upper-stop"].main;
    m.upperGuardDeltaM=round(move(byName["upper-guard"],byName["upper-stop"]));
  }
  if(byName["back-wall"])m.backWallDeltaM=round(move(byName["back-wall"],byName.behind));
  if(byName.drag){
    const a=byName["stood-auditorium"],b=byName.drag;
    m.touch={rotated:b.rotated,movedM:round(move(a,b)),turnedDeg:round((b.yaw-a.yaw+540)%360-180)};
  }
  if(log.timing) {
    // Split walk exit (restoring the overview) from the indoor sample.
    // Timestamps come from the same performance.now() clock.
    const uploads=log.timing.uploads.filter(v=>v[2]>=524288);
    const requests=log.timing.workers.filter(v=>v[1]==="send" && v[4]);
    const range=(start,end)=>{
      const within=([t])=>t>=start && t<end;
      const u=uploads.filter(within);
      const layers={};
      for(const [, ,bytes,id] of u){
        const a=layers[id||"unattributed"]??={calls:0,bytes:0};
        a.calls++;a.bytes+=bytes;
      }
      const uploadsByLayer=Object.fromEntries(Object.entries(layers).map(([id,a])=>[id,{calls:a.calls,MiB:round(a.bytes/1048576)}]));
      return {uploadsByLayer,webglBufferData:{calls:u.length,minimumBytes:524288,
        sumMiB:round(u.reduce((a,v)=>a+v[2],0)/1048576)},
        interiorRequests:requests.filter(within).map(v=>v[4].length)};
    };
    const exit=log.timing.exitMs;
    assert.ok(exit>entry.pageMs);
    Object.assign(m,range(0,exit));
    m.meshJobs=requests.filter(v=>v[0]<exit).map(([sent,,id,only,inside])=>{
      const response=log.timing.workers.find(v=>v[1]==="receive" && v[2]===id && v[0]>sent);
      // End-to-end time includes queuing and transfer. The worker itself
      // reports mesh construction and the subsequent chunk/index phase.
      return {sentMs:sent,only,count:inside.length,elapsedMs:response?response[0]-sent:null,...response?.[3]};
    });
    m.restoreOverview=range(exit,Infinity);
    // The uninterrupted gallery, front rows, corridors and stage path
    // is a subset of route-day. Do not include reaching or leaving it.
    if(group==="route-day")m.inHall=range(byName.lobby.pageMs,byName.cloakroom.pageMs);
    if(group==="aisle-day")m.inHall=range(byName.start.pageMs,exit);
    m.walkOnly=range(entry.pageMs,exit);
    if(group==="wing-day")m.inside=range(byName.start.pageMs,exit);
    if(group==="lecture-day")m.inside=range(byName.lecture.pageMs,byName["107-return"].pageMs);
  }
}
console.log(JSON.stringify({base,samples},null,2));
