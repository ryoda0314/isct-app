// node docs/ookayama-campus/rooms/walk.mjs [route|rooms|touch|lobby|dining|lecture|wing|aisle|navigation|porch|basement] [day|night]
// Real Next client. Observe the camera, UI, render timing and worker/GL
// activity. Navigate through the live controls without injecting positions,
// synthetic floors, time steps or HTTP responses.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {join} from "node:path";
import puppeteer from "puppeteer";
// Reuse the same dimensions and seat centres as the running Next
// build, even when development continues in a separate working copy.
const snapshot=process.env.ROOMS_STAGE||"";
assert.ok(!snapshot || /^(?:live|verify|audit[0-9]*)$/.test(snapshot),"Invalid build name");
const assets=new URL(snapshot?"../../../out/ookayama-study/rooms-"+snapshot+"/":"../../../",import.meta.url);
const model=name=>import(new URL("campus-sns/"+name+".js",assets));
const {toXY}=await model("campusCoordinates");
const {foyerLocal}=await model("campus3dHonkanFoyerPlan");
const {lobbyFrame}=await model("campus3dAuditoriumPlan");
const {parseFeatures,detailView}=await model("campus3dFeatures");
const {collectSeats}=await model("campus3dSeats");

const mode=process.argv[2]||"route",night=process.argv[3]==="night",touch=mode==="touch";
assert.ok(["route","rooms","touch","lobby","dining","lecture","wing","aisle","navigation","porch","basement"].includes(mode),"Expected route, rooms, touch, lobby, dining, lecture, wing, aisle, navigation, porch or basement");
assert.ok(/^[a-z0-9_-]+$/i.test(process.env.RUN||"latest"),"Invalid run name");
const root=fileURLToPath(new URL("../../../",import.meta.url));
const title=mode+(night?"-night":"-day");
const dir=join(root,"out/ookayama-study/rooms-walk",process.env.RUN||"latest",title);
mkdirSync(dir,{recursive:true});
const features=detailView(parseFeatures(JSON.parse(readFileSync(new URL("public/map-3d/features.json",assets))).features
  .filter(f=>/^(hon-|k70-)/.test(f.id))),{detail:true});
const find=id=>features.find(f=>f.id===id);
const hall=lobbyFrame(find("k70-body"),toXY);
const port=Number(process.env.PORT||3193);
const target=mode==="navigation"?"campus":mode==="route"?"main":mode==="porch"?"porch":(mode==="wing" || mode==="basement")?"foyer":mode==="lobby"?"lobby":mode==="dining"?"dining":mode==="lecture"?"lecture":"auditorium";
const url="http://127.0.0.1:"+port+"/?campus3d="+target+"&campusTime=2026-12-17T"+(night?"20:00":"12:30")+"#navi";
const result={mode,night,url,snapshot,steps:[],actions:[],frames:[],errors:[],http:[]};
const wait=ms=>new Promise(res=>setTimeout(res,ms)),round=v=>+v.toFixed(3);
const browser=await puppeteer.launch({headless:true,protocolTimeout:330000,args:["--no-proxy-server","--enable-gpu","--enable-webgl","--ignore-gpu-blocklist",
  "--enable-precise-memory-info","--disable-background-timer-throttling","--disable-backgrounding-occluded-windows",
  "--disable-renderer-backgrounding","--window-size=1440,900"]});
const p=await browser.newPage();
await p.setViewport(touch?{width:412,height:850,isMobile:true,hasTouch:true,deviceScaleFactor:1}:
  {width:1280,height:800,deviceScaleFactor:1});
const fault=new Promise(resolve=>p.on("pageerror",e=>{
  const message=e.message.slice(0,180);
  result.errors.push(message);console.error("page error",message);resolve(message);
}));
p.on("console",m=>{if(m.type()==="error" && /GLSL|shader|WebGL|CONTEXT_LOST|Uncaught/i.test(m.text()))result.errors.push(m.text().slice(0,180))});
p.on("response",r=>{if(r.status()>=400)result.http.push([r.status(),new URL(r.url()).pathname.slice(0,65)])});
p.on("requestfailed",r=>{
  if(r.isNavigationRequest() && r.frame()===p.mainFrame())result.navigationFailure=r.failure()?.errorText;
});
await p.evaluateOnNewDocument(()=>{
  localStorage.setItem("langPref","ja");
  localStorage.setItem("mapLocConsent","declined");
  // Startup samples refer to navigationStart, not the process start.
  // Do not count time spent launching the browser as walking time.
  window.roomStates=[];
  window.roomFinishes=[];
  const monitor=setInterval(()=>{
    const next=document.querySelector(".ct-now")?"ready":
      document.querySelector(".ct-message")?.innerText.slice(0,64).trim();
    if(next && window.roomStates.at(-1)?.label!==next)
      window.roomStates.push({label:next,ms:Math.round(performance.now())});
    const pending=window.auditExtras?.materialsPending;
    const preview=window.auditExtras?.previewReady;
    const previous=window.roomFinishes.at(-1);
    if(pending!==undefined && (pending!==previous?.pending || preview!==previous?.preview))
      window.roomFinishes.push({ms:Math.round(performance.now()),pending,preview});
    if((next==="ready" && pending===false) || performance.now()>300000)clearInterval(monitor);
  },240);
  let ml;
  Object.defineProperty(window,"maplibregl",{configurable:true,get(){return ml},set(v){
    if(v?.Map){
      const Map=v.Map;
      v.Map=class extends Map{
        constructor(...args){super(...args);window.auditMap=this}
        addLayer(layer,...args){
          if(layer?.id==="cb-extras")window.auditExtras=layer;
          window.watchRoomLayer?.(layer);
          return super.addLayer(layer,...args);
        }
      };
    }
    ml=v;
  }});
});
// Record what the renderer sends, without substituting a position or
// issuing any GL calls.
if(["rooms","touch"].includes(mode))await p.evaluateOnNewDocument(()=>{
  const gl=WebGL2RenderingContext.prototype,loc=gl.getUniformLocation,set=gl.uniform4f;
  const uniforms=new WeakMap();
  gl.getUniformLocation=function(program,name){
    const u=loc.apply(this,arguments);
    if(u && (name==="u_turn" || name==="u_pan"))uniforms.set(u,name);
    return u;
  };
  const pan=window.panCheck={samples:0};
  gl.uniform4f=function(u,x,y,z,w){
    const name=uniforms.get(u);
    if(name==="u_pan")pan.axis=w>0?[x,y,z,w]:null;
    if(name==="u_turn"){
      pan.samples++;
      pan.turn=Math.atan2(w,z)*180/Math.PI;
    }
    return set.apply(this,arguments);
  };
});
if(["aisle","route","lecture","wing","porch","rooms","touch","lobby","dining","basement"].includes(mode)||process.env.ROOMS_TIMING==="1")await p.evaluateOnNewDocument(glAudit=>{
  const timing=window.roomTiming={frames:[],jobs:[],uploads:[],workers:[]};
  const now=()=>Math.round(performance.now());
  for(const type of ["long-animation-frame","longtask"]){
    if(!PerformanceObserver.supportedEntryTypes.includes(type))continue;
    const po=new PerformanceObserver(list=>{
      for(const e of list.getEntries())if(e.duration>=95){
        const dest=type==="longtask"?timing.jobs:timing.frames;
        dest.push({start:Math.round(e.startTime),ms:Math.round(e.duration),
          scripts:e.scripts?.filter(s=>s.duration>20).map(s=>[
            Math.round(s.duration),s.sourceURL.split("/").at(-1),s.sourceFunctionName,s.sourceCharPosition])});
      }
    });
    po.observe({type});
  }
  // Name the custom layer responsible for an upload and time long calls
  // only. Preserve the camera, MapLibre scheduling and the GL call itself.
  // Do not block the GL thread or copy the typed arrays.
  let layer=null;
  timing.layerTimes=[];
  window.watchRoomLayer=custom=>{
    if(custom?.type!=="custom" || typeof custom.render!=="function")return;
    const render=custom.render;
    custom.render=function(...args){
      const parent=layer;
      layer=custom.id;
      const start=performance.now();
      try { return render.apply(this,args); }
      finally {
        const duration=performance.now()-start;
        if(duration>=35)timing.layerTimes.push([Math.round(start),Math.round(duration),layer]);
        layer=parent;
      }
    };
  };
  const gl=WebGL2RenderingContext.prototype,upload=gl.bufferData,send=Worker.prototype.postMessage;
  // Optional diagnostic pass. Keep per-call timers out of normal FPS runs.
  // Query no additional WebGL state and do not force a GPU synchronization.
  if(glAudit){
    timing.glCalls=[];
    for(const key of ["getParameter","texImage2D","texSubImage2D","texStorage2D","getUniformLocation","getAttribLocation",
      "getProgramParameter","linkProgram","compileShader","useProgram","generateMipmap","getShaderParameter",
      "checkFramebufferStatus","readPixels","drawElements","drawArrays","clear","getError","copyTexSubImage2D"]){
      const orig=gl[key];
      if(typeof orig!=="function")continue;
      gl[key]=function(...args){
        const start=performance.now();
        try{return orig.apply(this,args);}
        finally{
          const elapsed=performance.now()-start;
          if(elapsed>=30)timing.glCalls.push([Math.round(start),Math.round(elapsed),layer,key]);
        }
      };
    }
  }
  gl.bufferData=function(...args){
    const bytes=args[1]?.byteLength||0;
    if(bytes<524288)return upload.apply(this,args);
    const start=now(),v=upload.apply(this,args);
    timing.uploads.push([start,now()-start,bytes,layer]);
    return v;
  };
  const watch=new WeakSet();
  Worker.prototype.postMessage=function(...args){
    const q=args[0];
    if(q && "object"===typeof q && "only" in q && "burns" in q){
      if(!watch.has(this)){
        watch.add(this);
        this.addEventListener("message",e=>timing.workers.push([now(),"receive",e.data?.id,e.data?.res?.timing]));
      }
      timing.workers.push([now(),"send",q.id,q.only,q.inside]);
    }
    return send.apply(this,args);
  };
},process.env.ROOMS_GL_TIMING==="1");
const t0=Date.now(),time=()=>round((Date.now()-t0)/1000);
const flush=()=>writeFileSync(join(dir,"trace.json"),JSON.stringify(result,null,2)+"\n");
// Keep the wall-clock startup sample even on a cold shader cache.
// Apply the longer allowance only to the first glimpse of the tour.
const visible=selector=>Promise.race([p.waitForSelector(selector,{visible:true,
  timeout:selector===".ct-now" && !result.ready?420000:180000}),
  fault.then(message=>{throw Error(message)})]);
async function observe(){
  const rec=await p.evaluate(()=>{
    const m=window.auditMap,c=m.transform.getCameraLngLat(),canvas=m.getCanvas();
    const r=canvas.getBoundingClientRect();
    return {pageMs:Math.round(performance.now()),pos:[c.lng,c.lat],z:m.transform.getCameraAltitude(),yaw:m.getBearing(),pitch:m.getPitch(),
      fov:m.getVerticalFieldOfView(),rect:[r.left,r.top,r.width,r.height],heap:performance.memory.usedJSHeapSize/1048576,
      rotated:!!document.querySelector(".cb3-rot"),
      materialsPending:window.auditExtras?.materialsPending,previewReady:window.auditExtras?.previewReady,
      pan:window.panCheck,
      place:document.querySelector(".cb3-stops label b")?.textContent,
      seated:/立ち上がる|立つ/.test(document.querySelector(".cb3-walk-ui")?.innerText||"")};
  });
  const point=toXY(rec.pos),[x,y]=point,a=7.7*Math.PI/180,c=Math.cos(a),d=Math.sin(a);
  rec.dining=[x*c-y*d,x*d+y*c].map(round);
  delete rec.pos;
  return {sec:time(),...rec,point:point.map(round),main:foyerLocal(point).map(round),hall:hall.st(point).map(round)};
}
async function snap(label,ms=380){
  await wait(ms);
  const q=await observe();
  for(const k of ["z","yaw","pitch","fov","heap"])q[k]=round(q[k]);
  await p.screenshot({path:join(dir,label+".png")});
  result.steps.push({label,...q});flush();
  console.log(q.sec,label,JSON.stringify(q.point),q.z,q.yaw,q.pitch,q.seated?"seated":"",q.heap);
  return q;
}
async function key(k,ms,slow=false){
  if(slow)await p.keyboard.down("c");
  await p.keyboard.down(k);await wait(ms);await p.keyboard.up(k);
  if(slow)await p.keyboard.up("c");
  await wait(230);
}
// An obstruction is only tested after a sustained key press in the
// running app. The walk loop caps dt at 100 ms. A blocked main thread
// must not count as a second of walking. Do not advance its clock.
async function contact(k,ms,slow=false){
  if(slow)await p.keyboard.down("c");
  await p.keyboard.down(k);
  try{
    const q=await p.evaluate(duration=>new Promise((resolve,reject)=>{
      const start=performance.now();
      let prior=null,span=0,frames=0;
      const tick=now=>{
        if(prior!==null)span+=Math.min(100,now-prior);
        prior=now;
        frames++;
        if(span>=duration)return resolve({duration,frames,span:Math.round(span),elapsed:Math.round(performance.now()-start)});
        if(performance.now()-start>24000)return reject(Error("No sustained walk input"));
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }),ms);
    (result.contacts||=[]).push({k,slow,...q});
  }finally{
    await p.keyboard.up(k);
    if(slow)await p.keyboard.up("c");
  }
  await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  await wait(230);
}
// Read back the view actually rendered by MapLibre. A fixed-duration
// key press alone is unreliable if the OS delayed either input event.
// Leave all movement, collision and stopping tolerances unchanged.
async function look(yaw,pitch){
  const settle=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  const start=time();
  let q=await observe(),n=0;
  const delays=[];
  for(const [name,want,left,right,rate] of [["yaw",yaw,"q","e",120],["pitch",pitch,"f","r",80]]){
    for(let i=0;i<18;i++){
      const d=((want-q[name]+540)%360)-180;
      if(Math.abs(d)<1.25 || (i>=6 && Math.abs(d)<2.38))break;
      n++;
      const seconds=Math.abs(d)/rate;
      const k=d<0?left:right;
      // Keep the release relative to dispatch. Waiting for the
      // keydown acknowledgment can add an entire busy frame (or a
      // garbage collection) to a short press and overshoot the turn.
      const ms=Math.max(11,Math.min(1530,1000*seconds));
      const at=Date.now(),startAngle=q[name];
      await Promise.all([p.keyboard.down(k),wait(ms).then(()=>p.keyboard.up(k))]);
      await settle();
      const cost=Date.now()-at;
      if(cost-ms>320 || i>6)await wait(Math.min(900,Math.max(165,cost-ms)));
      else if(i>3)await wait(145);
      q=await observe();
      if(cost-ms>220 || i>5)delays.push([k,round(ms),cost,startAngle,q[name]]);
    }
  }
  await settle();
  q=await observe();
  const dy=((yaw-q.yaw+540)%360)-180;
  (result.looks||=[]).push({sec:start,aim:[yaw,pitch],at:[round(q.yaw),round(q.pitch)],keys:n,
    ...(delays.length?{delays}:{})});
  assert.ok(Math.abs(dy)<3.8 && Math.abs(q.pitch-pitch)<4.2,
    "camera at "+[round(q.yaw),round(q.pitch)]+" versus "+[yaw,pitch]);
}
async function go(basis,x,y,tol=.158){
  let remaining=1e3,stalled=0,across=null;
  for(let i=0;i<56;i++){
    const q=await observe(),[u,v]=q[basis],dx=x-u,dy=y-v,d=Math.hypot(dx,dy);
    if(d<tol){
      result.actions.push({sec:q.sec,basis,to:[x,y],at:q[basis],height:round(q.z)});
      return q;
    }
    stalled=remaining-d<.018?stalled+1:0;
    remaining=d;
    if(stalled>3)break;
    const a=(q.yaw-7.704)*Math.PI/180;
    // Long key holds on a busy renderer can leave Q/E several degrees
    // off target. Walk in the actual camera frame. Recenter on a long
    // corridor before another hold could carry the body into the wall.
    if(!i && Math.max(Math.abs(dx),Math.abs(dy))>1 && Math.min(Math.abs(dx),Math.abs(dy))<.36)
      across=Math.abs(dx)<Math.abs(dy) ? "x":"y";
    let X=dx,Y=dy;
    if(across && d>.4 && Math.abs(across==="x"?dx:dy)>.16){
      if(across==="x")Y=0;else X=0;
    }
    const f=Math.sin(a)*X+Math.cos(a)*Y,s=Math.cos(a)*X-Math.sin(a)*Y;
    const k=Math.abs(f)>Math.abs(s)?(f>0?"w":"s"):(s>0?"d":"a");
    const cross=across==="x"?Math.sin(a):Math.cos(a);
    const drift=across ? (k==="w" || k==="s"?Math.abs(cross):Math.sqrt(Math.max(0,1-cross*cross))) : 0;
    const span=X===dx && Y===dy && drift<.55 ? .174/Math.max(.001,drift):Infinity;
    const delta=Math.min(span,Math.max(Math.abs(f),Math.abs(s))),slow=delta<1.17;
    await key(k,Math.max(22,Math.min(6200,1000*(delta-.046)/(slow?1.3:4.35))),slow);
  }
  const at=await observe();
  throw Error("Blocked at "+at[basis]+" heading to "+x+","+y+" ("+basis+")");
}
async function measure(label,act=()=>wait(3500)){
  await p.evaluate(()=>{
    const obs=window.frameAudit={times:[],start:performance.now()};
    let last=obs.start;
    obs.record=()=>{const now=performance.now();obs.times.push(now-last);last=now};
    window.auditMap.on("render",obs.record);
  });
  await act();
  const r=await p.evaluate(()=>{
    const o=window.frameAudit;
    window.auditMap.off("render",o.record);
    const sec=(performance.now()-o.start)/1000,dt=o.times.sort((a,b)=>a-b),count=dt.length;
    return {sec,count,fps:count/sec,median:dt[Math.floor(.5*count)],p95:dt[Math.floor(.95*count)],max:dt.at(-1)};
  });
  result.frames.push({label,...r});console.log("render",label,JSON.stringify(r));flush();
  assert.ok(r.count>1,label+" did not render");
}
const M=(x,y,t)=>go("main",x,y,t),K=(x,y,t)=>go("hall",x,y,t);
async function porchWalk(extra=false){
  const angle=97.704;
  await M(0,9.38,.13);
  await look(angle,110);
  await M(10.67,9.38,.17);const east=await snap("porch-east-out");
  assert.ok(east.main[0]>10.4 && Math.abs(east.z-35.92)<.14);
  if(extra){
    // The app's standing height and FOV are left untouched. Approximate
    // IMG_1380 48.500 and 17.330 s with the running camera.
    await M(12.63,9.79,.082);await look(264.08,96.1);
    await snap("east-video");await look(272,109);await snap("five-east");
    await M(10.67,9.38,.17);
  }
  await look(angle+180,105);await snap("pendants-east");
  await M(7.09,8.54,.12);
  await look(angle+180,170);await snap("pendant-under");
  await look(angle+180,111);await M(5.78,8.55,.11);
  await measure("porch",()=>M(-10.66,8.55,.19));
  await look(angle,101);const west=await snap("pendants-west");
  assert.ok(west.main[0]<-10.33 && Math.abs(west.z-35.92)<.16);
  if(extra){
    await M(-10.854,10.01,.081);await look(107.76,124.85);await snap("west-video");
    await look(angle,104);await M(-14.08,9.95,.1);await snap("five-west");
    await M(-10.67,9.38,.16);
  }
  // Approach the stone below the spring line from the outside. A
  // different path runs .37 m from the left jamb on the return walk.
  await M(-10.56,6.79,.104);await look(angle,83);await contact("w",820);
  const sign=await snap("porch-sign");
  assert.ok(sign.main[0]<-10.19 && sign.main[0]>-10.47,"portable blue sign");
  if(extra){await look(angle,29);await snap("blue-sign");}
  await M(-10.77,6.79);await M(-10.77,6.127,.074);await look(angle,87);await contact("w",910);
  const jamb=await snap("porch-stop");
  assert.ok(jamb.main[0]<-9.68 && jamb.main[0]>-10.03,"porch end pier");
  await M(-10.735,6.127);await M(-10.735,7.73,.08);
  await M(-6.97,7.73,.11);await M(0,9.38);
  await look(187.704,94);
}
async function entranceWalk(){
  // A wall alone would also stop a walk directly into the cabinet area.
  // First walk up to the east cabinet, then to the clear patch next to it.
  await look(97.704,87);await M(0,3.58);await M(3.21,3.58);
  await snap("east-screen");
  await M(6.53,3.58,.085);await look(7.704,74);
  await contact("w",700);const cabinet=await snap("window-cabinet");
  assert.ok(cabinet.main[1]>4.52 && cabinet.main[1]<4.79,"cabinet face");
  await M(6.53,3.66);await M(7.43,3.66,.08);await M(7.43,4.95,.09);
  await M(7.36,3.49,.08);await look(97.704,76);
  await contact("w",610);const rail=await snap("east-rail");
  assert.ok(rail.main[0]>7.56 && rail.main[0]<7.84,"rail at display");
  await M(7.28,3.49);await look(187.704,73);
  await M(7.28,1.29,.083);const step=await snap("east-steps");
  assert.ok(Math.abs(step.z-36.22)<.057);
  await look(97.704,56);await contact("w",580);const phone=await snap("phone");
  assert.ok(phone.main[0]>7.43 && phone.main[0]<7.706,"phone stand");
  if(mode==="porch"){await look(97.7,27);await snap("phone-detail");}
  await M(7.04,1.89,.091);await look(277.704,84);
  await M(5.45,1.89,.106);const ramp=await snap("entrance-ramp");
  assert.ok(ramp.z>36.087 && ramp.z<36.215,"ramp between landings");
  await M(.98,1.89,.098);await M(1.06,3.58);
  await M(-3.42,3.58);await snap("west-window");
  await M(-7.22,3.58);await contact("w",640);const ledge=await snap("west-ledge");
  assert.ok(ledge.main[0]<-7.64 && ledge.main[0]>-7.932,"reception sill");
  await M(-7.22,3.58);await look(187.704,79);await M(-7.22,.38);
  const west=await snap("west-steps");
  assert.ok(Math.abs(west.z-36.22)<.057);
  await look(7.704,85);await M(-7.22,3.58);await M(0,3.58,.09);
  const lower=await snap("entrance-return");
  assert.ok(Math.abs(lower.z-35.92)<.057);
  await look(187.704,94);
}
async function porchVisit(){
  const start=await snap("five-from-hill");
  assert.ok(start.main[0]<-15 && start.main[1]>9.9 && start.main[1]<11.5,"west start");
  assert.ok(start.place?.includes("5灯"),start.place);
  await look(97.704,103);await M(-10.85,9.95,.11);await M(-10.85,9.38,.12);
  await measure("porch eastbound",()=>M(0,9.38,.12));await snap("approach");
  await porchWalk(true);
  await M(0,7.6);await snap("door");
  await M(0,6.71,.064);await look(181.85,96);await snap("door-reflection");
  await look(187.704,94);await M(0,4.15);await snap("entrance");
  await entranceWalk();
  await M(0,-.56);await look(7.704,96);await snap("vestibule");
  await M(3.82,-.52,.098);await M(3.82,-1.4,.105);await M(6.55,-1.4);
  await M(7.15,-1.30,.106);await M(7.15,1.89,.088);
  await look(277.704,75);const top=await snap("ramp-head");
  await measure("ramp down",()=>M(1.20,1.89,.091));const bottom=await snap("ramp-foot");
  assert.ok(Math.abs(top.z-36.22)<.045 && Math.abs(bottom.z-35.92)<.047,"ramp down");
  await look(97.704,81);await measure("ramp up",()=>M(7.15,1.89,.086));
  const back=await snap("ramp-ascending");assert.ok(Math.abs(back.z-top.z)<.036);
  await look(277.704,78);await M(1.20,1.89,.093);
  await look(7.704,92);await M(1.20,3.025,.084);await M(0,3.025,.08);
  await M(0,7.62,.105);const lower=await snap("door-exit");
  assert.ok(Math.abs(lower.z-35.92)<.055 && lower.main[1]>7.5);
  // Walk both side entrances from outside, then leave by the same gap.
  // At the east pair only the outer leaf was held open. Approach it
  // straight on, with the camera aligned to the building grid.
  await M(0,8.49,.101);await M(-3.515,8.49,.08);await look(187.704,84);
  await snap("west-closed",1200);
  await M(-3.515,6.62,.074);await snap("west-open",1000);
  const west=await M(-3.515,3.68,.085);await snap("west-through");
  assert.ok(west.main[1]<3.78 && Math.abs(west.z-35.92)<.046);
  await look(7.704,82);await M(-3.515,8.49,.107);
  await look(97.704,85);await M(3.92,8.49,.093);await look(187.704,84);
  await snap("east-propped");
  await M(3.92,6.07,.065);await look(187.704,84);
  const east=await M(3.92,3.66,.083);await snap("east-through");
  assert.ok(east.main[1]<3.75 && Math.abs(east.z-35.94)<.048);
  await look(7.704,82);await M(3.92,6.24,.085);await snap("east-exit");
  await M(3.92,8.49,.109);await M(0,8.49,.108);
  await M(0,17.86,.125);await look(187.704,95);await snap("outside");
}
async function route(){
  // The only starting position is the promenade in front of Honkan.
  // Work around the front stanchion and pass east of the glass.
  await look(187.704,94);
  await measure("approach",()=>M(0,20,.3));await snap("approach");
  await porchWalk();
  await M(0,7.6);await snap("door");
  await M(0,4.15);await snap("entrance");
  await entranceWalk();
  await M(0,-.56);const entry=await snap("display");
  assert.ok(Math.abs(entry.z-36.22)<.055);
  await contact("w",680);const e1=await snap("guard");
  await contact("w",580);const e2=await snap("guard-stop");
  assert.ok(e1.main[1]>-.85 && e1.main[1]<-.57 && Math.abs(e1.main[1]-e2.main[1])<.063,"exhibit rail");
  await M(0,-.53);await M(3.82,-.53);await M(3.82,-1.44);
  await M(7.032,-1.44);await snap("side-glass",800);
  await M(7.032,-6.95);await M(14.88,-6.95);await look(7.704,100);await snap("stair");
  await M(14.88,.47);await look(278,76);await snap("landing");await M(12.34,.47);await look(187.704,98);
  await M(12.34,-5.27);const upstairs=await snap("second-floor");
  assert.ok(Math.abs(upstairs.z-40.22)<.055,"upper floor");
  await M(14.88,-5.27);await look(7.704,97);await M(14.88,.56);await snap("upper-landing");
  await M(12.34,.56);await look(187.704,96);await M(12.34,-5.51);
  const third=await snap("third-floor");
  assert.ok(Math.abs(third.z-44.22)<.055,"third floor");
  await look(97.704,78);await snap("upper-exit");
  await M(14.93,-5.51);await look(7.704,67);await snap("upper-view");
  await contact("w",770);const upper=await snap("upper-guard");
  await contact("w",450);const blocked=await snap("upper-stop");
  assert.ok(Math.abs(blocked.z-44.22)<.045 && blocked.main[1]<-4.22 && blocked.main[1]>-4.72 &&
    Math.abs(upper.main[1]-blocked.main[1])<.05,"third-floor guard");
  await M(14.93,-5.51);await M(12.34,-5.51);
  await look(7.704,70);await M(12.34,.56);await M(14.88,.56);
  await look(187.704,72);await M(14.88,-5.29);await M(12.34,-5.29);
  await look(7.704,70);await snap("second-return");
  await M(12.34,.47);await M(14.88,.47);await look(187.704,75);
  await M(14.88,-6.85);await look(277.704,91);await M(12.37,-6.85);
  await look(7.704,68);await M(12.37,-4.41);await snap("downstairs");
  await M(12.37,.55);await look(97.704,78);await snap("lower-landing");await M(14.95,.55);
  await look(187.704,83);await M(14.95,-6.3);await look(277.704,80);const lower=await snap("basement");
  assert.ok(Math.abs(lower.z-32.22)<.055,"lower floor");
  await look(7.704,95);await M(14.95,.55);await M(12.37,.55);
  await look(187.704,94);await M(12.37,-6.85);await snap("stairs-return");
  await look(277.704,91);await M(7.032,-6.85);
  await look(7.704,96);await M(7.032,-1.44);await M(3.82,-1.44);await M(3.82,-.52);
  await M(0,-.52);await snap("reverse");await M(0,7.1);await snap("exit");await M(0,14.6);
  await K(37.85,62,.33);await snap("sakura");await K(37.85,102,.35);await K(37.85,128.10,.12);
  await look(277.704,91);await snap("approach-hall");
  await K(10.47,128.18,.06);await snap("canopy");await K(3.45,128.18,.08);await snap("lobby");
  await look(187.704,90);await snap("lobby-south");
  await measure("lobby movement",()=>K(3.45,113.1));await snap("glazing");
  await K(3.45,109.66);await look(277.704,91);await snap("gallery");
  await K(-9.1,109.66,.21);await snap("glass-passage");
  await K(-24.95,109.66,.19);const end=await snap("end");
  assert.ok(Math.abs(end.z-35.97)<.043);
  await contact("w",650);const limit=await snap("wall");
  assert.ok(limit.hall[0]>-25.55,"through end wall");
  await look(97.704,91);await snap("east-side");
  await K(3.45,109.66);await look(7.704,93);await snap("lobby-north");
  await K(3.45,120.34);await look(277.704,84);await snap("wood");
  await K(.15,120.34);await snap("in-hall");
  await measure("aisle descent",()=>K(-12.09,120.34));
  const cross=await snap("cross");assert.ok(Math.abs(cross.z-32.52)<.06);
  await look(7.704,90);await K(-11.92,127.06);await snap("north-door");
  // At the lower north door, deliberately press into the right jamb.
  // Back off to the landing, then cross close to the right edge of the
  // usable aisle. The first tread must not lift us in this opening.
  await K(-11.92,129.28,.076);await K(-11.16,129.28,.076);
  // Aim perpendicular to the wall. At 15.7 degrees a long key hold
  // slid past the frame and ended on the flight. Test that separate
  // destination too, with a known distance beyond the first nose.
  const beforeStep=await snap("north-level");
  assert.ok(Math.abs(beforeStep.z-32.52)<.03,"level before the stair");
  await look(7.704,66);await contact("w",868,true);
  const frame=await snap("north-jamb");
  assert.ok(frame.hall[0]>-11.5 && frame.hall[0]<-10.94 && frame.hall[1]>129.91 && frame.hall[1]<130.34,"north door frame");
  assert.ok(Math.abs(frame.z-32.52)<.048,"level at north jamb");
  await K(-11.20,129.28,.092);
  await K(-10.754,129.28,.067);
  const firstStep=await snap("north-first-step");
  assert.ok(Math.abs(firstStep.z-32.66375)<.033,"one visible riser, not two");
  await K(-11.20,129.28,.076);await K(-11.63,129.28,.064);
  await look(7.704,84);const edge=await snap("north-threshold");
  assert.ok(Math.abs(edge.z-32.52)<.048,"level cross passage");
  await K(-11.65,130.74,.096);await K(-11.92,132.03);const north=await snap("north-passage");
  assert.ok(Math.abs(north.z-32.22)<.064);
  await look(187.704,90);await K(-11.92,130.24,.087);await K(-11.92,126.14);await snap("north-return");
  await K(-12.09,120.34);await look(277.704,84);
  await K(-23.17,120.34);const low=await snap("stage-front");assert.ok(Math.abs(low.z-31.42)<.06);
  await look(187.704,83);await K(-23.17,113.76,.08);await look(293.2,81);await snap("stage-south");
  await K(-25.37,114.37,.08);await look(7.704,92);await K(-25.37,120.35);
  await look(97.704,94);const stage=await snap("stage");assert.ok(Math.abs(stage.z-32.37)<.055);
  await K(-25.37,126.58,.07);await look(82.45,64);await snap("stage-north");
  await look(277.704,88);await K(-25.37,125.98,.07);await K(-27.54,125.98,.07);await K(-27.54,126.19,.055);
  await look(87.55,75.5);await snap("lighting-panel");
  await look(97.704,85);await K(-27.54,125.98,.07);await K(-25.37,125.98,.07);await K(-25.37,126.58,.07);
  await look(82.45,68);await K(-23.17,127.18,.08);await look(97.704,90);
  await K(-23.17,120.35);await K(-12.08,120.34);await snap("rear");
  await K(.19,120.34);await K(3.45,120.34);await look(7.704,88);await snap("cloakroom");
  await K(3.45,128.18,.06);await look(97.704,92);await K(12.77,128.18,.18);
  const out=await snap("outside");assert.ok(Math.abs(out.z-35.92)<.055);
}
async function jump(id){
  // Observe the frame clock and the curtain during a real room change.
  // The sleeps for photography below are not counted as application delays.
  await p.evaluate(target=>{
    const sink=window.roomTiming;
    if(!sink)return;
    const now=()=>Math.round(performance.now());
    const transition={target,start:now(),frames:0,gaps:[],states:[]};
    (sink.changes||=[]).push(transition);
    let last=transition.start,prev;
    const record=()=>{
      const t=now();
      if(t-last>=120)transition.gaps.push([last,t-last]);
      const pending=window.auditExtras?.materialsPending;
      const curtain=!!document.querySelector(".cb3-walk-prep");
      const state=[curtain,!!pending].join(",");
      if(prev!==state)transition.states.push({t,curtain,pending});
      prev=state;
      last=t;transition.frames++;
    };
    const map=window.auditMap;
    map.on("render",record);
    window.endChange=()=>{map.off("render",record);transition.end=now();};
  },id);
  const ok=await p.select(".cb3-stops select",id);
  assert.ok(ok.includes(id));
  await wait(350);
  await p.waitForFunction(()=>!document.querySelector(".cb3-walk-prep"),{timeout:140000});
  await wait(id==="lecture" || id==="foyer" ? 5200:3100);
  if((await observe()).materialsPending){
    await snap(id+"-early",160);
    await p.waitForFunction(()=>!window.auditExtras?.materialsPending,{timeout:240000});
  }
  await p.evaluate(()=>window.endChange?.());
  return snap(id);
}
async function sit(id,shot){
  const [fid,z0]=({auditorium:["k70-int-hall-rear",34.3],lecture:["hon-lect-int",29.62],dining:["hon-int-b1",33.88]})[id.startsWith("mb")?"lecture":id];
  const seats=collectSeats([find(fid)],()=>z0);
  const {point:[x,y],z,yaw,pitch,fov,rotated,rect:[a,b,rw,rh]}=shot,rad=Math.PI/180;
  const [w,h]=rotated?[rh,rw]:[rw,rh],F=h*.5/Math.tan(fov*rad*.5);
  const clicks=seats.flatMap(s=>{
    const dx=s.c[0]-x,dy=s.c[1]-y,dz=s.top-z-(id==="auditorium"?.014:.108),d=Math.hypot(dx,dy,dz);
    const v=dx*Math.sin(yaw*rad)+dy*Math.cos(yaw*rad);
    const dep=v*Math.sin(pitch*rad)-dz*Math.cos(pitch*rad);
    const X=w*.5+F*(dx*Math.cos(yaw*rad)-dy*Math.sin(yaw*rad))/dep;
    const Y=h*.5-F*(v*Math.cos(pitch*rad)+dz*Math.sin(pitch*rad))/dep;
    const pt=rotated?{X:a+rw-Y,Y:b+X,d}:{X:a+X,Y:b+Y,d};
    return dep>.25 && d<2.92 && X>w*.16 && X<w*.84 && Y<h*.988 && Y>h*.33?[pt]:[];
  }).sort((a,b)=>a.d-b.d);
  // Reject seats hidden by the compass / stop controls, jump or exit.
  // A click here would change rooms before the next projected seat is tried.
  const hits=await p.evaluate(points=>points.map(({X,Y})=>{
    const el=document.elementFromPoint(Math.round(X),Math.round(Y));
    return el?.closest(".cb3-stops button")?.className || el?.tagName || "outside";
  }),clicks);
  (result.seatHits||=[]).push({id,points:clicks.map(({X,Y},i)=>[round(X),round(Y),hits[i]])});
  for(const {X,Y} of clicks.filter((_,i)=>hits[i]==="CANVAS").slice(0,5)){
    if(touch)await p.touchscreen.tap(X,Y);else await p.mouse.click(X,Y);
    await wait(630);
    if(await p.evaluate(()=>!!document.pointerLockElement))await p.evaluate(()=>document.exitPointerLock());
    if((await observe()).seated){
      const q=await snap("seated-"+id,890);
      assert.equal(q.place,shot.place,"seated in a different room");
      assert.ok(Math.hypot(q.point[0]-x,q.point[1]-y)<3.21,"unexpected seat position");
      assert.ok(q.z<shot.z-.07,"eye height while seated");
      if(id==="auditorium"){
        const [x,y]=q.pan?.axis||[];
        assert.ok(Math.hypot(q.point[0]-x,q.point[1]-y)<.08,JSON.stringify(q.pan));
        assert.ok(Math.abs(q.pan.turn-82)<.1,"selected cushion not down");
        if(!touch){
          await look(q.yaw,13);await snap("lowered-seat");
          await look(q.yaw,q.pitch);
        }
      }else if(q.pan)assert.ok(!q.pan.axis,"left hall with an active seat");
      if(touch)await p.tap(".cb3-jump");else await p.keyboard.press("Space",{delay:160});
      const v=await snap("stood-"+id,840);
      assert.ok(!v.seated && v.z>q.z+.075,"standing up");
      assert.equal(v.place,shot.place,"Space changed rooms");
      assert.ok(Math.hypot(v.point[0]-x,v.point[1]-y)<.74,"stand near original point");
      if(id==="auditorium")assert.equal(v.pan.axis,null,"seat did not fold back");
      return;
    }
  }
  throw Error("Could not click a visible seat in "+id);
}
async function mobileDrag(first){
  const cdp=await p.createCDPSession();
  const j=await p.$eval(".cb3-joy",el=>{const b=el.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}});
  const send=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
  const a={...j,id:1},b={x:291,y:378,id:2};
  await send("touchStart",[a]);await send("touchStart",[a,b]);
  const rotated=await p.$(".cb3-rot");
  for(let i=1;i<=13;i++){
    await send("touchMove",[{...a,x:a.x+(rotated?33:0),y:a.y-(rotated?0:33)},{...b,x:b.x+i,y:b.y+2*i}]);
    await wait(60);
  }
  await send("touchEnd",[]);
  const last=await snap("drag",650);
  assert.ok(Math.hypot(...last.point.map((v,i)=>v-first.point[i]))>.45 && Math.abs(last.yaw-first.yaw)>2);
}
async function rooms(){
  const first=await observe();
  await measure("auditorium");
  await sit("auditorium",first);
  if(touch)await mobileDrag(await observe());
  await jump("stage");
  if(!touch){
    await contact("s",1800);const a=await snap("back-wall");await contact("s",1100);const b=await snap("behind");
    assert.ok(Math.hypot(...a.point.map((v,i)=>v-b.point[i]))<.052,"back wall");
  }
  const lobby=await jump("lobby");assert.ok(Math.abs(lobby.z-35.97)<.06);
  await measure("lobby");
  await jump("foyer");await measure("foyer");
  const cls=await jump("lecture");await measure("lecture");
  await sit("lecture",cls);
  const meal=await jump("dining");await measure("dining");
  await sit("dining",meal);
}
async function aisles(){
  for(let i=1;i<=3;i++){
    await look(277.704,84);
    await measure("descent "+i,()=>K(-12.09,120.34));
    assert.ok(Math.abs((await snap("cross-"+i)).z-32.52)<.06);
    await measure("front "+i,()=>K(-23.17,120.34));
    assert.ok(Math.abs((await snap("low-"+i)).z-31.42)<.06);
    await look(97.704,94);
    await measure("return "+i,()=>K(.19,120.34));
    assert.ok(Math.abs((await snap("high-"+i)).z-35.97)<.06);
  }
}
async function lectureWalk(){
  const C=(s,t,tol=.089)=>go("dining",s,t,tol);
  async function room(label,ms=420){
    const q=await snap(label,ms);
    assert.ok(Math.abs(q.z-31.37)<.06,label+" classroom level");
    const inRoom=label.match(/^(10[147])-(front|rear|return)$/);
    if(inRoom)assert.ok(q.place?.includes("B"+inRoom[1]),label+" reported "+q.place);
    if(/^10[147]-(west|east)$/.test(label))assert.ok(!/M-B10/.test(q.place),label+" still reports "+q.place);
    return q;
  }
  // Use all six doors, both colonnades, and the three student aisles.
  // Stop short of the inward-opening leaves before turning to face them.
  await look(187.704,83);
  const first=await room("lecture");
  await sit("lecture",first);
  await look(187.704,82);
  await C(37.93,-45.006);
  await measure("107 aisle",()=>C(37.93,-50.071,.069));await room("107-front");
  await look(97.704,83);await C(42.538,-50.071,.076);
  await C(42.538,-50.693,.078);await room("107-east-door",720);
  await C(45.45,-50.693);await room("107-east");
  await look(277.704,84);await C(42.538,-50.693,.084);await C(42.538,-50.071,.075);
  await C(33.323,-50.071,.083);await C(33.323,-50.693,.086);
  await room("107-west-door",740);await C(30.59,-50.693);
  await look(7.704,88);await room("107-west");
  await measure("west arcade",()=>C(30.59,-39.91));
  await look(97.704,85);await room("104-west",810);
  await C(32.92,-39.91);await C(32.92,-39.627,.071);
  await C(37.93,-39.627,.076);await look(7.704,82);await room("104-front");
  await measure("104 aisle",()=>C(37.93,-30.645,.087));
  await look(186.16,83.41);await room("104-rear");
  await look(187.704,84);await C(37.93,-39.627,.074);
  await look(97.704,84);await C(42.94,-39.627,.076);await C(42.94,-39.91,.082);
  await room("104-east-door",810);await C(45.45,-39.91);
  await look(7.704,87);await room("104-east");
  await measure("east arcade",()=>C(45.45,-25.91));
  await look(277.704,86);await room("101-east",810);
  await C(42.88,-25.91);await C(42.88,-26.235);await C(37.93,-26.235);
  await look(7.704,84);await room("101-rear");
  await measure("101 aisle",()=>C(37.93,-21.06));
  await room("101-front");
  await contact("w",630);const stop=await room("lectern-stop");
  assert.ok(stop.dining[1]>-21.07 && stop.dining[1]<-20.87,"lectern face");
  await C(37.93,-26.235);await look(277.704,84);
  await C(32.85,-26.235);await C(32.85,-25.91);
  await room("101-west-door",810);await C(30.59,-25.91);
  await look(187.704,88);await room("101-west");
  await C(30.59,-50.755);await look(97.704,85);await room("west-return",810);
  await C(33.323,-50.693);await C(33.323,-50.071,.069);
  await C(37.93,-50.071,.069);await look(7.704,84);await C(37.93,-45.006);
  const end=await room("107-return");
  assert.ok(Math.hypot(...end.point.map((q,i)=>q-first.point[i]))<.165,"back at 107");
  // Only after walking the entire loop test the four additional stops.
  for(const id of ["mb101","mb104"]){
    const q=await jump(id);
    assert.ok(Math.abs(q.z-31.37)<.05 && Math.abs(q.dining[1]-(id==="mb101"?-26.394:-30.643))<.12,id);
    await measure(id);
    await sit(id,q);
  }
  for(const [key,num] of [["next","107"],["prev","104"]]){
    await p.click(".cb3-stops ."+key);await wait(1300);
    const q=await snap("arrow-"+num,1900);
    assert.ok(q.place?.includes("B"+num) && Math.abs(q.z-31.37)<.054,"arrow "+num+" "+q.place);
  }
  // Space on an explicitly focused arrow must move. A successful seat
  // click afterwards must transfer focus so the next Space only stands.
  await p.focus(".cb3-stops .prev");
  await p.keyboard.press("Space",{delay:115});
  const focused=await snap("keyboard-101",2700);
  assert.ok(focused.place?.includes("B101"),"keyboard navigation on a focused arrow");
  assert.equal(await p.evaluate(()=>document.activeElement?.className),"prev");
  await sit("mb101-keyboard",focused);
  for(const id of ["westHall","eastHall"]){
    const q=await jump(id);
    assert.ok(Math.abs(q.z-36.22)<.055 && Math.abs(q.dining[0]-(id==="westHall"?19.077:66.542))<.18,id);
  }
}
async function basementWalk(){
  // Arrive at B1 via the east stair, traverse west and go back up the
  // other flight. B uses the same absolute floor axes as the references.
  const B=(s,t,tol=.109)=>go("dining",s,t,tol);
  const bottom=async name=>{
    const q=await snap(name);
    assert.ok(Math.abs(q.z-32.22)<.057,name+" B1 level");
    return q;
  };
  await look(187.704,89);await M(0,4.15);await M(0,-.54);
  await M(3.82,-.54);await M(3.82,-1.44);await M(7.032,-1.44,.09);
  await M(7.032,-6.95);await M(12.37,-6.85);await look(7.704,68);
  await M(12.37,-4.41);await snap("east-down");
  await measure("east upper flight",()=>M(12.37,.55));
  await look(97.704,78);const landing=await snap("east-middle");
  assert.ok(Math.abs(landing.z-34.887)<.066,"east B1 landing");
  await M(14.95,.55);await look(187.704,83);
  await measure("east lower flight",()=>M(14.95,-6.83));
  await look(277.704,80);await bottom("east-arrival");
  await look(7.704,96);await bottom("east-stair");
  await look(277.704,87);await B(48.501,4.675);await bottom("east-approach");
  await look(187.704,83);await bottom("lower-lift");
  await B(48.406,3.328,.074);await snap("lift-closer");
  await contact("w",1060);
  const lift=await bottom("lift-stop");
  assert.ok(lift.dining[1]>1.58 && lift.dining[1]<1.82,"closed lift");
  await B(48.406,4.612);await look(7.704,88);
  await B(49.071,4.738);await bottom("east-service");
  await B(49.897,7.345,.094);await bottom("low-slider");
  await B(49.89,9.938,.064);await snap("low-open",934);
  await B(49.891,11.197,.073);await bottom("under-stair");
  await B(49.89,9.584);await B(49.843,7.623);
  await look(277.704,82);await B(48.873,7.427);await contact("w",789);
  const lockers=await bottom("locker-stop");
  assert.ok(Math.abs(lockers.dining[0]-47.516)<.108,"metal locker");
  await B(49.711,7.432);await look(187.704,87);await B(49.764,4.696);
  await look(97.704,86);await B(53.602,4.714,.069);await bottom("east-opening");
  // IMG_1381.MOV 712.05 to 738.15. Keep the live collision sets and
  // door animation. B also uses the newly measured pilaster intervals.
  await B(55.063,4.847,.09);await look(84.856,89);await bottom("east-start");
  await look(97.704,88);await B(56.997,4.844,.069);
  await look(7.704,84);await contact("w",633);
  const full=await bottom("low-glass-stop");
  assert.ok(full.dining[1]>5.656 && full.dining[1]<5.999,"fixed low pane "+full.dining);
  await B(56.997,4.789);await look(97.704,86);
  await B(59.53,4.856,.068);await bottom("east-first-pier");
  await look(7.704,79);await contact("w",690);
  const eastPier=await bottom("east-pier-stop");
  assert.ok(Math.abs(eastPier.dining[1]-5.527)<.087,"B1 window pier "+eastPier.dining);
  await B(59.545,4.798);await look(97.704,88);
  await B(62.185,4.736);await look(187.704,86);await bottom("east-junction");
  await B(62.181,1.529);await look(7.704,90);await bottom("junction-return");
  await B(62.183,4.746);await look(97.704,87);
  await B(66.732,4.849);await bottom("east-office");
  await measure("east lower corridor",()=>B(79.174,4.816));
  await look(7.704,66);await contact("w",870);
  const eastCase=await bottom("east-case-stop");
  assert.ok(Math.abs(eastCase.dining[1]-5.581)<.095,"red box by third last pier "+eastCase.dining);
  await B(79.195,4.75);await look(97.704,87);
  await B(81.628,4.808,.073);await look(187.704,88);await bottom("east-pair");
  await B(81.628,4.077,.071);await snap("east-pair-open",1060);
  await B(81.635,3.047,.083);const pair=await bottom("east-pair-through");
  assert.ok(pair.dining[1]<3.173,"through the recessed doors");
  await B(81.653,4.759,.064);await look(97.704,86);
  await B(86.482,4.778);await bottom("east-bend");
  await B(90.988,4.712);await look(134.11,87);await bottom("east-terminal");
  await look(97.704,89);await B(93.059,4.296,.07);
  await B(93.587,4.296,.074);await snap("terminal-leaf",1080);
  await B(94.559,4.291,.076);const narrow=await bottom("terminal-through");
  assert.ok(narrow.dining[0]>94.398,"broad leaf clears the latch");
  await B(93.057,4.301,.072);await look(187.704,87);
  await B(93.06,1.727);await bottom("past-terminal");
  await look(97.704,88);await B(93.567,1.73,.069);await snap("return-open",1020);
  await B(94.645,1.731,.073);const side=await bottom("return-through");
  assert.ok(side.dining[0]>94.494,"clear the return pair");
  await B(93.051,1.731,.078);
  await B(93.053,4.722);await look(277.704,89);await bottom("east-reverse");
  await measure("east inward",()=>B(75.305,4.806));await bottom("east-inward");
  await B(56.723,4.783);await bottom("east-through");
  await B(52.677,4.752);await B(48.514,4.705);
  await look(277.704,86);await B(45.142,4.659);await bottom("westward");
  await B(44.953,3.047,.078);await look(97.704,76);await contact("w",648);
  const fire=await bottom("fire-stop");
  assert.ok(Math.abs(fire.dining[0]-45.81)<.107,"fire hose cabinet");
  await B(44.88,3.046);await B(44.88,4.672);await look(277.704,88);
  await measure("westward walk",()=>B(28.127,4.672));
  await bottom("west-approach");await B(23.039,4.716);
  await look(7.704,85);await bottom("west-stair");
  await look(277.704,84);await B(20.282,4.61,.07);
  await B(17.971,4.601);await bottom("west-north-bays");
  await measure("west lower corridor",()=>B(10.314,4.781));
  await bottom("past-fire-box");await look(97.704,84);
  await B(13.42,4.751);await look(7.704,71);
  await contact("w",723);const hose=await bottom("west-hose-stop");
  assert.ok(Math.abs(hose.dining[1]-5.551)<.088,"west hose cabinet "+hose.dining);
  await B(13.509,4.773);await look(187.704,89);
  await B(13.51,.489);await look(7.704,85);await bottom("west-junction");
  await B(13.406,2.345,.064);await look(23.011,84);await bottom("west-hose");
  await look(7.704,86);await B(13.41,4.733);await look(97.704,87);
  await B(16.771,4.753,.06);await bottom("west-return-window");
  await B(20.282,4.61,.07);
  await look(102.33,89);await bottom("west-fire");
  await B(24.893,4.728);await look(34.7,81);await bottom("west-return");
  await B(25.412,8.188,.078);await look(97.704,86);await bottom("west-side");
  await B(26.002,8.203,.069);await snap("west-side-open",891);
  await B(27.417,8.201,.082);await bottom("west-utility");
  await B(25.456,8.201);await look(187.704,84);await B(25.416,4.796);
  await look(97.704,86);await B(24.14,4.676);await bottom("across");
  await B(25.519,4.793);await look(187.704,91);await bottom("directory");
  await look(97.704,88);await B(28.141,4.82);await look(127.51,89);await bottom("paired");
  await look(97.704,86);await B(30.674,4.431,.076);
  await look(7.704,85);await bottom("doors-closed");
  await B(30.674,5.164,.08);await snap("doors-open",1002);
  await B(30.674,6.569,.093);await bottom("through-doors");
  await B(30.674,4.421);await look(97.704,91);
  await B(33.938,3.599);await look(110.28,92.93);await bottom("toward-east");
  await B(35.391,3.514);await look(136.82,92.15);await bottom("opening");
  await look(97.704,89);await B(39.588,3.431);
  await look(187.704,77);await contact("w",791);
  const pier=await bottom("pier-stop");
  assert.ok(Math.abs(pier.dining[1]-1.536)<.105,"stone pier");
  await B(39.605,2.341);await look(88.083,87.266);await bottom("east-end");
  await look(277.704,86);await B(37.506,2.453,.087);await look(174.38,88);
  await bottom("south-hall");
  await look(187.704,88);await B(37.629,-.399,.073);await bottom("south-door");
  await B(37.63,-2.668);await look(23.6,85.5);await bottom("north-return");
  await look(187.704,84);await B(38.397,-2.681);await contact("w",834);
  const fixed=await bottom("closed-stop");
  assert.ok(Math.abs(fixed.dining[1]+4.381)<.09,"fixed glass");
  await B(38.397,-3.516);await B(37.471,-3.516,.043);await look(187.704,78);
  await B(37.471,-5.62,.078);await bottom("over-mat");
  await B(37.477,-6.356,.069);await snap("outside-step");
  await B(37.49,-7.512,.061);await look(7.704,86);await snap("court-return");
  // At entrance 8 descend onto the five treads from above and
  // approach again at grade, with no change of map or walk session.
  const court=(x,y,tol=.103)=>B(37.891+x,-10.323+y,tol);
  const landingAt=async(name,z)=>{
    const q=await snap(name);
    assert.ok(Math.abs(q.z-1.62-z)<.053,name+" at "+q.z);
    return q;
  };
  await look(187.704,74);await court(-.42,1.915);
  await court(0,1.725,.059);
  // A long press at normal speed can carry the eye around this
  // circular stone. Sample the whole contact and a distinct oblique
  // walk. The app uses a 0.30 m body against a 0.684 m radius.
  const pushRim=async(ms,label)=>{
    await p.evaluate(()=>{
      const xy=[];
      const record=()=>{
        const c=window.auditMap.transform.getCameraLngLat();
        xy.push([c.lng,c.lat]);
      };
      window.rimCheck={xy,record};
      window.auditMap.on("render",record);
    });
    await contact("w",ms,true);
    const track=await p.evaluate(()=>{
      const {record,xy}=window.rimCheck;
      window.auditMap.off("render",record);
      delete window.rimCheck;
      return xy;
    });
    const a=7.7*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
    const radii=track.map(ll=>{
      const [x,y]=toXY(ll);
      return Math.hypot(x*c-y*s-37.891,x*s+y*c+10.323);
    });
    const q=await landingAt(label,30.525);
    const min=Math.min(...radii);
    const stats={label,frames:radii.length,min:round(min),end:q.dining};
    (result.rim||=[]).push(stats);
    console.log("clearance",stats);
    assert.ok(radii.length>=3 && min>=.963 && min<1.042,"inside stone or no contact");
    return q;
  };
  const rim=await pushRim(771,"collar-stop");
  assert.ok(Math.abs(rim.dining[1]+9.30)<.11,"stone collar");
  await court(-.051,1.52);await court(-.583,1.513,.068);
  const around=await pushRim(1526,"collar-slide");
  assert.ok(around.dining[0]<37.025 && around.dining[1]<-9.68,"slide along the stone");
  await court(-1.279,around.dining[1]+10.323);
  await court(-1.281,-1.214);await court(.035,-1.59);
  await look(187.704,67);
  await measure("curved steps",()=>court(.035,-5.438));
  await landingAt("below-steps",29.752);
  await look(7.704,86);await landingAt("eight-front",29.752);
  await court(2.992,-5.438);await contact("w",865);
  const post=await landingAt("column-stop",29.752);
  assert.ok(Math.abs(post.dining[1]+14.99)<.11,"pier on deck");
  await court(2.992,-5.638);await court(4.203,-5.641);
  await court(4.203,-2.657);await look(307.12,84);
  await landingAt("from-east",29.752);
  await look(7.704,76);await court(5.589,-2.635);
  await measure("east straight flight",()=>court(5.589,2.526));
  await landingAt("east-window",30.525);
  await court(5.589,.467);await look(277.704,86);
  await court(1.72,.489);await landingAt("across-court",30.525);
  await court(1.52,1.767);await court(-1.606,1.773);
  await court(-1.632,.396);await court(-5.741,.395);
  await look(7.704,87);await court(-5.741,2.461);
  await landingAt("west-window",30.525);
  await measure("west straight flight",()=>court(-5.74,-1.953));
  await look(68.951,92);await landingAt("from-west",29.752);
  await look(7.704,78);await court(-4.18,-1.951);
  await court(-4.182,.546);await court(-1.494,.525);
  await court(-1.485,1.719);await court(-.432,1.72,.066);
  await look(7.704,90);await court(-.43,2.633,.066);
  await landingAt("under-eight",30.525);
  await B(37.476,-6.238,.066);await B(37.47,-5.628,.061);
  await B(37.47,-3.558,.081);await bottom("back-through");
  await measure("northward walk",()=>B(37.484,4.612,.095));
  await look(277.704,90);await measure("west return",()=>B(22.93,4.612));
  await look(7.704,97);await B(22.937,5.442,.094);await bottom("west-before");
  await measure("west lower flight",()=>M(-14.946,.521));
  await look(97.704,91);const mid=await snap("west-middle");
  assert.ok(Math.abs(mid.z-34.887)<.064,"west B1 landing");
  await M(-12.351,.514);await look(187.704,93);
  await measure("west upper flight",()=>M(-12.351,-6.68));
  const ret=await snap("upstairs");
  assert.ok(Math.abs(ret.z-36.22)<.064,"west stair back on 1F");
}

async function wingWalk(){
  const D=(s,t=4.81,tol=.13)=>go("dining",s,t,tol);
  const floor=async label=>{
    const q=await snap(label);
    assert.ok(Math.abs(q.z-36.22)<.057,label+" on 1F");
    return q;
  };
  await look(187.704,89);
  await M(0,4.15);await M(0,-.52);
  await M(-3.82,-.52);await M(-3.82,-1.44);await look(252,84);
  await floor("west-screen-closed");
  await M(-6.851,-1.44,.082);await look(187.704,87);
  await snap("west-screen-open",721);
  await M(-6.851,-4.82);await floor("west-screen-through");await M(-6.851,-6.69);
  await look(277.704,88);
  await D(23.46);await floor("west-turn");
  await D(19.65);await floor("west-hall");
  await D(18.29);await floor("west-doors");
  // Face the west double leaf from the centre line, approach, cross
  // the shared plane in both directions and return to the same view.
  await D(16.535,4.81,.072);await look(187.704,82);
  const closed=await floor("doors-closed");
  await D(16.535,4.185,.078);await snap("doors-open",1010);
  await D(16.535,2.885,.092);const through=await floor("through-doors");
  assert.ok(through.dining[1]<3.04 && closed.dining[1]>4.7,"west double door");
  await D(16.535,4.81,.072);const back=await snap("doors-return",1650);
  assert.ok(Math.hypot(...back.point.map((x,i)=>x-closed.point[i]))<.155,"back at doors");
  await look(277.704,88);
  await D(12.08);await floor("west-passage");
  await measure("west wing",()=>D(2.31));await floor("whiteboard");
  await D(-8.09);await floor("room-190");
  await D(-16.9);await look(7.704,89);await floor("lift");
  await look(97.704,88);await D(16.72);await floor("west-reverse");
  await look(7.704,43);await floor("at-cabinet");
  await look(7.704,20);await contact("w",710);
  const box=await floor("box-stop");
  assert.ok(box.dining[1]>=5.15 && box.dining[1]<5.73,"west cabinet");
  await D(16.72);await look(97.704,88);await D(27.242,4.81,.077);
  await look(7.704,86);await D(27.242,6.822,.084);await floor("west-service");
  await D(27.242,7.504,.088);await snap("west-service-open",852);
  await D(27.242,9.548,.09);await floor("west-service-through");
  await D(27.242,4.81);await look(97.704,88);await D(31.064);
  await look(316.55,83);await floor("directory");
  await look(7.704,88);await floor("west-screen-return");
  await M(-6.851,-1.44);await look(97.704,88);await M(-3.82,-1.44);await M(-3.82,-.52);
  await M(3.82,-.52);await M(3.82,-1.44);await M(7.032,-1.44,.081);
  await look(187.704,86);await floor("east-screen-open");
  await M(7.032,-6.69);await look(97.704,88);
  await D(56.24);await floor("east-hall");
  await measure("east wing",()=>D(77.8));await floor("east-doors");
  await D(90.45);await look(277.704,88);await floor("east");
  await D(76.9);await floor("east-board");await D(66.83);await floor("glass-case");
  await D(59.74);await floor("east-window");
  await D(56.47);await floor("east-return");
  await D(55.765,4.612);await floor("passage-open");
  await measure("1F return",()=>D(49.686,4.73));
  await look(183.5,85);await floor("both-lobbies");
  await D(48.46,4.733,.109);await look(187.704,82);await floor("east-lift");
  await D(48.46,1.906);await contact("w",734);
  const stop=await floor("lift-stop");
  assert.ok(stop.dining[1]>1.48 && stop.dining[1]<1.744,"closed elevator");
  await D(48.527,4.517,.085);await look(7.704,85);
  await D(48.527,6.722,.077);await floor("east-service");
  await D(48.527,7.481,.081);await snap("east-service-open",852);
  await D(48.527,9.513,.086);await floor("east-service-through");
  await D(48.527,4.517);await D(50.351,4.517);
  await look(187.704,87);await floor("side-entry");
  await D(50.351,2.841);await look(97.704,76);
  await contact("w",690);const slide=await floor("slide-stop");
  assert.ok(slide.dining[0]>50.693 && slide.dining[0]<50.99,"side leaf");
  await D(50.304,2.83);await look(187.704,87);
  await D(50.304,.364,.099);await floor("short-return");
  await contact("w",1464);const end=await floor("end-stop");
  assert.ok(end.dining[1]>-1.503 && end.dining[1]<-1.133,"end door");
  await look(7.704,86);await D(50.31,4.596,.111);await floor("lobbies-return");
  await look(277.704,88);await D(46.2);
  await D(44.273,4.902);await look(251.61,87);await floor("exhibition");
  await D(41.385,3.443);await look(187.704,75);await contact("w",635);
  const board=await floor("stand-stop");
  assert.ok(board.dining[1]>2.796 && board.dining[1]<3.109,"panel feet");
  await D(41.414,3.558);await D(42.735,3.564);
  await D(42.735,1.741,.074);await look(242.14,83);
  await floor("behind-stand");
  await D(41.414,1.708,.069);await look(187.704,81);
  await snap("timber-open",926);await D(41.414,.057,.093);await floor("through-timber");
  await D(41.414,1.701,.07);await D(39.61,1.741,.078);
  await D(39.61,2.556);await look(187.704,125);await floor("opal");
  await D(39.61,3.825);await look(210.25,77);await floor("showcase");
  await D(37.637,3.771);await look(187.704,78);await contact("w",682);
  const glass=await floor("case-stop");
  assert.ok(glass.dining[1]>3.051 && glass.dining[1]<3.435,"case front");
  await D(37.647,3.884);await D(36.529,3.892);await look(158.78,64);
  await floor("writing-table");
  await D(34.383,3.779);await look(187.704,83);await floor("frost-closed");
  await D(34.383,1.457);await snap("frost-open",812);
  await D(34.383,.036,.092);await floor("through-frost");
  await D(34.383,4.638);await D(31.636,4.638);
  await look(97.704,86);await floor("south-return");
  await measure("return past cabinet",()=>D(46.2));
  await look(7.704,88);await M(7.032,-6.69,.09);await M(7.032,-5.138,.084);
  await floor("east-screen-closed");
  await M(7.032,-4.133,.081);await snap("east-screen-approach",812);
  await M(7.032,-1.44);await floor("east-screen-through");
  await M(3.82,-1.44);await M(3.82,-.52);await M(0,-.52);await floor("foyer-return");
}
async function diningWalk(){
  const D=(s,t,tol=.104)=>go("dining",s,t,tol);
  const onFloor=(q,z)=>assert.ok(Math.abs(q.z-(z+1.62))<.055,q.label+" eye "+q.z);
  const start=await observe();
  onFloor(start,30.60);
  assert.ok(Math.hypot(start.dining[0]+29.54,start.dining[1]+24.29)<.15,"B66 stop");
  await look(187.7,82);
  await measure("window aisle",()=>D(-29.54,-30.3));
  await snap("return-hatch");
  await D(-29.46,-31.4);await look(277.7,76);
  await contact("w",500);const vending=await snap("soda-stop");
  assert.ok(vending.dining[0]>-29.65 && vending.dining[0]<-29.49,"drink machine");
  await D(-29.43,-31.4);await look(187.7,83);
  await contact("w",1160);const stop=await snap("hatch-stop");
  assert.ok(stop.dining[1]>-34.43 && stop.dining[1]<-34.22,"tray return");
  await D(-29.45,-33.52);await look(277.7,88);await snap("terrace-door");
  await D(-32.63,-33.52);
  onFloor(await snap("terrace"),30.55);
  await look(7.7,88);
  await measure("west terrace",()=>D(-32.63,-13.4));
  await look(277.7,66);await snap("north-steps");
  await D(-37,-13.4);await look(97.7,85);onFloor(await snap("north-road"),29.60);
  await D(-32.63,-13.4);await look(187.7,88);
  onFloor(await snap("north-return"),30.55);
  await D(-32.63,-33.52,.084);await snap("canopy");
  await D(-32.63,-35.1);await D(-32.63,-39);await snap("machines");
  await D(-32.63,-43.72);await D(-32.63,-46.8);
  await look(277.7,68);await snap("south-steps");
  await D(-37,-46.8);await look(97.7,85);onFloor(await snap("south-road"),29.60);
  await D(-32.63,-46.8);await look(7.7,88);onFloor(await snap("south-return"),30.55);
  await D(-32.63,-43.72);await D(-32.63,-39);await D(-32.63,-35);await D(-32.63,-33.52);
  await look(97.7,87);await snap("from-terrace");await D(-29.54,-33.52);
  onFloor(await snap("reenter"),30.60);
  await look(7.7,83);await D(-29.54,-24.29);await snap("windows");
  await D(-26.80,-24.29);await look(187.7,85);
  await D(-26.80,-28.976);await look(97.7,85);await snap("from-tables");
  await D(-21.425,-28.976);await snap("from-gate");await D(-17.1,-28.976);
  await look(277.7,82);onFloor(await snap("east-corridor"),30.60);
  await D(-17.1,-30.024);await snap("notice");
  await D(-21.425,-30.024);await D(-21.425,-29.01);await snap("entry");
  await look(7.7,87);await snap("inner");
  await measure("inner aisle",()=>D(-21.425,-13.44));
  await look(187.7,87);await snap("inner-reverse");
  await D(-21.425,-30.024);await look(277.7,86);await snap("south-lane");
  await D(-26.80,-30.024);await look(187.7,74);
  await contact("w",720);const belt=await snap("belt-stop");
  assert.ok(belt.dining[1]>-30.89 && belt.dining[1]<-30.6,"queue barrier");
}
async function lobbyWalk(){
  const first=await observe();
  assert.ok(Math.abs(first.hall[0]-5.98)<.07 && Math.abs(first.hall[1]-118.60)<.07);
  await look(277.704,90);
  await contact("w",670);const stop=await snap("pier");
  assert.ok(stop.hall[0]>5.47 && stop.hall[0]<5.85);
  await look(187.704,90);await K(6.09,116.14);
  await K(3.5,116.14);await K(3.5,109.68);
  await contact("w",530);const frame=await snap("sash");
  assert.ok(frame.hall[1]>108.85 && frame.hall[1]<109.65);
  await K(3.5,109.7);await look(277.704,91);
  await measure("glass passage",()=>K(-20.1,109.72));
  await look(97.704,90);await snap("glass-return");
  await K(3.43,109.7);await look(7.704,91);await K(3.43,128.1);
  await K(4.66,127.82,.078);await look(30.53,81.04);await snap("counter-photo");
  await K(4.75,128.31);await look(31,84);await snap("counter");
  await look(7.704,86);await contact("w",800);const blocked=await snap("counter-stop");
  assert.ok(blocked.hall[1]<130.08 && blocked.hall[1]>129.41);
  await K(4.74,128.78);await K(3.27,128.78);await K(3.27,132.2,.08);
  await look(97.704,90);await snap("service-door",700);
  await K(5.51,132.2,.08);await K(5.51,131.14,.08);
  await look(7.704,86);await snap("shelves");
  await contact("w",780);
  const shelf=await snap("shelf-stop");
  assert.ok(Math.abs(shelf.hall[1]-132.442)<.065,"front edge of the shelf");
  await K(5.51,131.14,.074);await look(97.704,90);
  await K(6.06,131.14,.074);
  await look(91.8,93);await snap("panel");
  await look(97.704,89);await contact("w",690);
  const panel=await snap("panel-stop");
  assert.ok(Math.abs(panel.hall[0]-6.735)<.066,"enclosures along the right wall");
  await K(5.51,131.14);await K(5.51,132.2,.08);await look(277.704,90);
  await K(3.28,132.2);const out=await snap("return-door");
  assert.ok(Math.abs(out.z-35.97)<.06);
  // Each pair is a separate opening. Cross both ways, then walk into
  // the 80 mm jamb between the second and third pairs.
  await K(3.28,128.78);await look(97.704,90);
  for(const [i,t] of [128.78,126.63,124.48].entries()){
    await K(3.28,t,.078);await K(5.89,t,.10);await K(10.21,t,.13);
    const before=await snap("outside-pair-"+(3-i));
    assert.ok(Math.abs(before.hall[1]-t)<.15 && before.hall[0]>10);
    await look(277.704,96);await snap("entry-pair-"+(3-i));
    await K(5.74,t,.11);await K(3.28,t,.13);
    await look(97.704,90);
  }
  await K(3.28,127.70,.079);await K(6.02,127.70,.075);
  await look(97.704,90);await K(6.59,127.703,.043);
  // A long forward stroke can slide around the rounded corner of an
  // 80 mm post. Check every camera sample against the actual rectangle
  // and require an initial stop *before* any tangential displacement.
  await p.evaluate(()=>{
    window.postPath=[];
    window.tracePost=()=>{
      const c=window.auditMap.transform.getCameraLngLat();
      window.postPath.push([c.lng,c.lat]);
    };
    window.tracePost();
    window.auditMap.on("render",window.tracePost);
  });
  await contact("w",405,true);
  const jamb=await snap("jamb-stop");
  await contact("w",450,true);await snap("jamb-again");
  const samples=await p.evaluate(()=>{
    window.auditMap.off("render",window.tracePost);return window.postPath;
  });
  const clearance=([s,t])=>Math.hypot(Math.max(0,7.2-s,s-7.5),Math.max(0,127.66-t,t-127.74));
  result.mullion=samples.map(ll=>hall.st(toXY(ll)).map(round));
  const gap=Math.min(...result.mullion.map(clearance));
  assert.ok(result.mullion.length>2 && gap>.274 && gap<.35,"portal clearance "+gap);
  assert.ok(jamb.hall[0]>6.73 && jamb.hall[0]<7.00 && Math.abs(jamb.hall[1]-127.70)<.20,"portal mullion");
  await K(3.28,127.7);await K(3.28,128.78);
}
async function navigation(){
  const click=async s=>{await visible(s);await p.click(s)};
  const btn=async name=>{
    // Search uses the visible Japanese text. The walk button uses an aria-label.
    const element=await p.waitForFunction(label=>[...document.querySelectorAll("button")].find(b=>
      b.getClientRects().length && (b.ariaLabel===label || b.innerText.trim()===label)),
      {timeout:12000},name);
    await element.asElement().click();
    await element.dispose();
  };
  const pick=async id=>{
    if(await p.$(".ct-now"))await click(".ct-now .ct-square");
    else await click(".ct-launch");
    await click('[data-tour="'+id+'"]');
    await snap(id+"-map",3550);
  };
  const walk=async label=>{
    await visible(".cb3-walking");await visible(".cb3-stops");
    const start=await snap(label,4250);
    await click(".cb3-walk-exit");await wait(1840);
    return start;
  };
  await pick("main");
  await btn("歩いて見る");
  const approach=await walk("from-map");
  assert.ok(Math.hypot(approach.point[0]-44.68,approach.point[1]-47.90)<.2);
  await btn("建物・教室・スポットを検索");
  const query='input[enterKeyHint="search"]';
  await click(query);
  await p.keyboard.type("M-B107",{delay:123});
  await visible('[data-idx="0"]');
  await snap("search",530);
  result.search=await p.$$eval("[data-idx]",a=>a.slice(0,4).map(e=>e.innerText));
  assert.ok(result.search[0].includes("B107"),JSON.stringify(result.search));
  await click('[data-idx="0"]');
  await snap("building-card",1540);
  await click("[data-walk-near]");
  await walk("from-building");
  const close='[data-campus-place] button[aria-label="閉じる"]';
  if(await p.$(close))await click(close);
  await pick("auditorium");
  await click(".ct-now .ct-aux:not(.ct-go)");
  await visible(".cr-preview");await snap("route",1900);
  const text=()=>p.evaluate(()=>document.body.innerText.slice(-436));
  result.regular=await text();
  await click(".cr-directions");await snap("directions",810);
  await click(".cr-avoid");await snap("step-free",1840);
  result.accessible=await text();
  const inspect=await p.evaluate(async()=>{
    const map=window.auditMap,source=map.getSource("navRoute");
    const data=source.getData?await source.getData():map.getStyle().sources.navRoute?.data;
    return {count:data?.features?.flatMap(f=>f.geometry.coordinates).length ?? 0,
      rendered:map.queryRenderedFeatures({layers:["nav-route"]}).length,
      checked:document.querySelector(".cr-avoid")?.ariaChecked};
  });
  result.route=inspect;
  assert.ok(inspect.count>1 && inspect.rendered>0,"Missing navigation polyline "+JSON.stringify(inspect));
  assert.equal(inspect.checked,"true");
  await click(".cr-preview");await visible(".cb3-walking");
  await snap("navigation-walk",4500);
  await click(".cb3-walk-exit");await snap("return",2000);
}
try{
  console.log(url);
  await p.goto(url,{waitUntil:"domcontentloaded",timeout:250000});
  console.log("document",time());
  await visible(".ct-now");result.ready=time();
  await snap("overview",1200);
  result.gpu=await p.evaluate(()=>{
    const gl=window.auditMap.getCanvas().getContext("webgl2"),ext=gl?.getExtension("WEBGL_debug_renderer_info");
    return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):"not exposed";
  });
  if(mode==="navigation")await navigation();
  else {
    // Record what received the real pointer event. A ready camera can
    // precede the map controls settling into their post-load layout.
    const startButton=".ct-now .ct-go:not(:disabled)";
    await visible(startButton);
    await p.evaluate(selector=>{
      const history=window.startEvents=[];
      const button=document.querySelector(selector);
      const log=(event,match)=>history.push([Math.round(performance.now()),event,match]);
      for(const type of ["pointerdown","pointerup","click"]) {
        window.addEventListener(type,e=>log(type,button.contains(e.target)),{capture:true,once:true});
      }
      const watch=new MutationObserver(()=>{
        log("busy",button.disabled);
        if(!button.disabled)watch.disconnect();
      });
      watch.observe(button,{attributes:true,attributeFilter:["disabled"]});
    },startButton);
    await p.waitForFunction(selector=>{
      const b=document.querySelector(selector);
      if(!b)return false;
      const r=b.getBoundingClientRect();
      return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    },{timeout:30000},startButton);
    if(touch)await p.tap(startButton);else await p.click(startButton);
    result.input=await p.evaluate(()=>window.startEvents);
    console.log("walk input",result.input);
    assert.ok(result.input?.some(([,type,hit])=>type==="click" && hit),"start button did not receive the click");
    await visible(".cb3-walking");await visible(".cb3-stops");result.walking=time();
    const first=await snap("start",5600);
    // Time the first response uninterrupted. Keep the image, even if
    // a cold driver showed temporary flat materials, then let the
    // actual shader for this location finish before the comparison.
    if(first.previewReady===false || (first.previewReady==null && first.materialsPending)){
      await p.waitForFunction(()=>window.auditExtras?.previewReady ?? !window.auditExtras?.materialsPending,{timeout:240000});
      await snap("start-finished",360);
    }
    if(mode==="route")await route();
    else if(mode==="porch")await porchVisit();
    else if(mode==="lobby")await lobbyWalk();
    else if(mode==="wing")await wingWalk();
    else if(mode==="basement")await basementWalk();
    else if(mode==="lecture")await lectureWalk();
    else if(mode==="dining")await diningWalk();
    else if(mode==="aisle")await aisles();
    else await rooms();
    result.roomChunks=await p.evaluate(()=>{
      if(window.roomTiming)window.roomTiming.exitMs=performance.now();
      return (window.__cbChunkLog || []).filter(c=>c.stats?.rooms);
    });
    if(touch)await p.tap(".cb3-walk-exit");else await p.click(".cb3-walk-exit");
    await visible(".ct-now");await snap("return",1600);
  }
  assert.deepEqual(result.errors,[]);
  result.finished=time();result.ok=true;console.log("PASS",time(),dir);
}catch(e){
  result.ok=false;result.reason=e.message;process.exitCode=1;
  console.error(e);
  await snap("failed").catch(()=>p.screenshot({path:join(dir,"failed.png")}).catch(()=>{}));
  console.log("visible",await p.evaluate(()=>document.querySelector(".cb-tour")?.innerText?.slice(0,160)||document.body.innerText.slice(-160)).catch(()=>null));
}finally{
  result.input=await p.evaluate(()=>window.startEvents).catch(()=>result.input);
  result.timing=await p.evaluate(()=>window.roomTiming).catch(()=>undefined);
  result.startup=await p.evaluate(()=>{
    const nav=performance.getEntriesByType("navigation")[0];
    const feature=performance.getEntriesByType("resource").find(q=>q.name.includes("/map-3d/features.json"));
    const stages=window.roomStates||[];
    const n=q=>Number.isFinite(q)?Math.round(q):undefined;
    return {states:stages,shaders:window.roomFinishes,domContentMs:n(nav?.domContentLoadedEventEnd),
      featureStartMs:n(feature?.startTime),featureMs:n(feature?.duration),featureBytes:feature?.decodedBodySize};
  }).catch(()=>undefined);
  flush();
  // Drop the page with the GL context before shutting down Chromium.
  const child=browser.process();
  // On Windows, the browser may exit before Puppeteer settles the
  // shutdown promise. Only release this standalone runner after the
  // browser has gone and the trace has already been flushed to disk.
  const done=()=>child && (child.exitCode!=null || child.signalCode!=null);
  const watchdog=setInterval(()=>{
    if(!done())return;
    console.log("Browser exited. Final trace written.");
    process.exit(result.ok ? (process.exitCode || 0) : 1);
  },30000);
  watchdog.unref();
  await p.close().catch(()=>{});
  await browser.close();
  // The unref'd timer cannot prolong a normal run.
}
