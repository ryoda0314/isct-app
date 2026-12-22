// Run with node --test scripts/test-campus-signal-meter.mjs. The browser
// uses an isolated profile and never reads or writes real field sessions.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile, mkdir} from "node:fs/promises";
import {join} from "node:path";
import {createContext,runInContext} from "node:vm";
import puppeteer from "puppeteer";
import {junctionMasts} from "../campus-sns/campus3dJunctionPlan.js";

const file=new URL("../app/signal-meter/index.html",import.meta.url);
const src=await readFile(file,"utf8");
const script=src.split("<script>")[1].split("</script>")[0];
const model=createContext({document:{querySelectorAll:()=>[],getElementById:()=>({})},
 window:{addEventListener(){}},localStorage:{getItem:()=>null}});
runInContext(script.slice(0,script.indexOf("let rows=[]"))+
 "\n"+script.slice(script.indexOf("function csvData("),script.indexOf("function exportCSV(")),model);
const run=code=>runInContext(code,model);

test("each observation ID corresponds to exactly one physical or inferred signal face",()=>{
 const ids=run("ids");
 const plan=[];
 for(const [key,p] of Object.entries(junctionMasts)){
  plan.push([key,"P",p.ped]);
  for(const b of [p.face,p.reverse])if(b!=null)plan.push([key,"V",b]);
 }
 assert.equal(ids.length,15);
 for(const [key,group,dir] of plan){
  const matches=ids.filter(id=>id[0]===group&&run('faces.'+id+'[2]')===key&&run('faces.'+id+'[3]')===dir);
  assert.equal(matches.length,1,key+dir);
 }
 assert.match(run("faceName('V5')"),/推定/);
});
test("gaps and a running measurement stay out of averages and a midnight boundary is retained",()=>{
 const a=Date.parse("2026-12-21T23:59:59.400+09:00");
 model.data={mode:"live",id:"test",events:[
  {id:"P1",at:a,state:"red"},
  {id:"V6",at:a+50,state:"amber"},
  {id:"P1",at:a+750,state:"green"},
  {id:"P1",at:a+2775,state:"flash"},
  {id:"P1",at:a+2900,state:null},
  {id:"P1",at:a+5040,state:"red"}
 ]};
 const list=run("records(data)");
 assert.equal(list.length,5);
 assert.equal(run("summary(records(data)).length"),1);
 assert.equal(run("summary(records(data))[0].mean"),2025);
 assert.equal(list[1].until,null);
 assert.equal(list[3].tail,true);
 assert.equal(list[4].head,true);
 const csv=run("csvData(data)");
 assert.ok(csv.startsWith("\uFEFF"));
 assert.match(csv,/2026-12-21 23:59:59\.400","2026-12-22 00:00:00\.150","0\.750"/);
 assert.match(csv,/2\.025","確定","はい/);
 model.data.mode="video";model.data.file={name:"=1+2.mp4"};
 assert.ok(run("csvData(data)").includes("'=1+2.mp4"));
});

const dir=process.env.SIGNAL_QA;
if(dir)await mkdir(dir,{recursive:true});
test("field controls, CSV, correction, history and video work on touch and desktop", {timeout:170000}, async t=>{
 const browser=await puppeteer.launch({headless:true,args:["--disable-gpu"],timeout:60000});
 t.after(()=>browser.close());
 const page=await browser.newPage(),errors=[];
 page.on("pageerror",err=>errors.push(err.message));
 page.on("dialog",d=>d.accept());
 page.on("console",msg=>{if(msg.type()==="error"&&/security policy/i.test(msg.text()))errors.push(msg.text().slice(0,120))});
 const base=Date.parse("2026-12-21T23:59:45.600+09:00");
 const clock=async n=>page.evaluate(n=>{window.simClock=n},base+n);
 await page.evaluateOnNewDocument(n=>{window.simClock=n;Date.now=()=>window.simClock},base);
 const url=process.env.SIGNAL_URL||file.href;
 await page.setViewport({width:390,height:844,hasTouch:true,isMobile:true,deviceScaleFactor:1});
 await page.goto(url);
 const snap=async name=>{if(dir)await page.screenshot({path:join(dir,name+".png"),fullPage:true})};
 const tap=sel=>page.tap(sel);
 const light=(id,key)=>'[data-face="'+id+'"][data-light="'+key+'"]';
 const enter=(id,value)=>page.$eval(id,(el,value)=>{el.value=value;el.dispatchEvent(new Event("change",{bubbles:true}))},value);
 const csv=()=>page.evaluate(()=>csvData(s));
 const text=sel=>page.$eval(sel,n=>n.innerText);
 const count=async()=>Number(await text("#count"));
 const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 assert.equal(await count(),0);await fit();await snap("meter-mobile");
 await tap("#choose");await tap('[data-preset="正門"]');await tap("#selSave");
 assert.equal(await page.$$eval("[data-face=P4]",buttons=>buttons.length),3);
 await tap("#choose");await tap('[data-preset="駅前"]');await tap("#selSave");
 await tap(light("P1","red"));await clock(1100);await tap(light("V6","green"));
 await clock(2100);await tap(light("P1","red"));assert.equal(await count(),2);
 await clock(3350);await tap(light("P1","green"));
 await clock(6000);await tap(light("V6","amber"));
 await clock(9050);await tap(light("V6","red"));
 await clock(16450);await tap(light("P1","flash"));await snap("during");
 assert.equal(await count(),6);
 await clock(17880);await tap('[data-gap="P1"]');
 await clock(20000);await tap(light("P1","red"));
 await clock(21000);await tap("#stop");
 assert.match(await csv(),/13\.100","確定"/);
 assert.match(await csv(),/3\.050","確定"/);
 assert.match(await csv(),/1\.430","途中まで"/);
 assert.match(await csv(),/1\.000","両端とも途中"/);
 const inspectAt=offset=>page.$eval("#inspect",(el,t)=>{el.value=String(t);el.dispatchEvent(new Event("input"))},offset);
 await inspectAt(8000);
 assert.match(await text("#readP1"),/青.*13\.100/s);
 assert.match(await text("#readV6"),/黄.*3\.050/s);
 await fit();await snap("timeline");
 await inspectAt(18880);assert.match(await text("#readP1"),/記録なし/);
 await tap("#undo");assert.ok(await page.evaluate(()=>!complete()));await tap("#stop");
 await tap('[data-view="stats"]');
 assert.match(await text("#log"),/13\.100/);assert.match(await text("#log"),/3\.050/);
 await snap("stats");await tap('[data-view="records"]');
 await page.select("#filter","P1");assert.equal(await page.$$eval("#log tbody tr",list=>list.length),4);
 await tap('#log tr:nth-child(3) [data-edit]');await enter("#eAt","2026-12-21T23:59:49.000");
 await tap("#eSave");assert.match(await csv(),/13\.050","確定"/);
 await tap("#undo");assert.match(await csv(),/13\.100","確定"/);
 await tap("#log tbody tr:last-child [data-edit]");await tap("#eFirst");await tap("#eSave");assert.match(await csv(),/3\.350","確定"/);
 await tap("#undo");
 const received=await page.evaluate(async()=>{
   let chosen;
   HTMLAnchorElement.prototype.click=function(){chosen=this.href};
   document.querySelector("#csv").click();
   const bytes=await new Promise(resolve=>{
     const orig=URL.createObjectURL;
     URL.createObjectURL=file=>{resolve(file.arrayBuffer());return orig.call(URL,file)};
     document.querySelector("#csv").click();URL.createObjectURL=orig;
   });
   return [chosen?.startsWith("blob:"),new TextDecoder().decode(bytes),Array.from(new Uint8Array(bytes.slice(0,3)))];
 });
 assert.equal(received[0],true);assert.equal(received[1],(await csv()).slice(1));assert.deepEqual(received[2],[239,187,191]);
 await page.reload();await clock(21000);assert.equal(await count(),7);await fit();
 await tap("#new");assert.equal(await count(),0);await tap("#history");await tap("[data-open]");assert.equal(await count(),7);
 await tap("#new");await tap('[data-layer="v"]');await tap('[data-pin="V5"]');
 assert.ok(await page.$("[data-card=V5]"));await fit();
 await tap(light("V5","red"));await clock(22340);
 await page.evaluate(()=>window.dispatchEvent(new Event("pagehide")));
 assert.match(await csv(),/1\.340","両端とも途中"/);
 await tap('[data-mode="video"]');
 await enter("#origin","2026-11-06T12:38:09.000");
 // A short, generated test clip keeps this test independent of private videos.
 await page.evaluate(async()=>{
  const c=document.createElement("canvas");c.width=320;c.height=180;
  const ctx=c.getContext("2d"),stream=c.captureStream(20);
  const recorder=new MediaRecorder(stream,{mimeType:"video/webm;codecs=vp8"});
  const done=new Promise(resolve=>recorder.ondataavailable=e=>resolve(e.data));
  recorder.start();
  for(let i=0;i<28;i++){
   ctx.fillStyle=i<8?"#983d4a":"#0b8a72";ctx.fillRect(0,0,c.width,c.height);
   ctx.fillStyle="#fff";ctx.fillText("test "+i,12,44);
   await new Promise(r=>setTimeout(r,100));
  }
  recorder.stop();stream.getTracks().forEach(track=>track.stop());
  const f=new File([await done],"観測テスト.webm",{type:"video/webm"});
  const data=new DataTransfer();data.items.add(f);
  const picker=document.querySelector("#file");picker.files=data.files;picker.dispatchEvent(new Event("change"));
 });
 await page.waitForFunction(()=>ready,{timeout:9000});
 const seek=async n=>{
  await page.evaluate(t=>{film.currentTime=t},n);
  await page.waitForFunction(t=>!film.seeking&&Math.abs(film.currentTime-t)<.002,{timeout:6000},n);
 };
 await tap(light("P1","red"));
 await seek(.8);await tap(light("P1","green"));await seek(2.25);await tap(light("P1","flash"));
 await tap("#prev");await page.waitForFunction(()=>now()===2150,{timeout:3500});
 await tap(light("P1","red"));assert.equal(await count(),3);
 await seek(.3);await tap(light("V6","green"));await seek(2.6);await tap("#stop");
 assert.match(await csv(),/12:38:09\.800","2026-11-06 12:38:11\.250","1\.450","確定"/);
 assert.match(await csv(),/観測テスト\.webm","0\.300","2\.600"/);
 await fit();await snap("video");
 await page.setViewport({width:1280,height:934,isMobile:false,hasTouch:false});
 await page.reload();await page.click("#history");await page.click('[data-open="2"]');
 await inspectAt(8000);
 assert.equal(await page.$eval("#lampP1",el=>el.dataset.light),"green");
 assert.equal(await page.$("#lampP5"),null);
 await snap("complete");await page.click('[data-layer="v"]');
 assert.equal(await page.$eval("#lampV6",el=>el.dataset.light),"amber");
 await page.click('[data-pin="V6"]');
 assert.equal(await page.$$eval("#log tbody tr",list=>list.length),3);
 await page.click("#new");await fit();
 await page.click('[data-mode="live"]');await snap("meter-pc");
 assert.equal(await page.$$eval("svg .pin",nodes=>nodes.length),8);
 assert.deepEqual(errors,[]);
});
