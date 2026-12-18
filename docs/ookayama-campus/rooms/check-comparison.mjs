// node docs/ookayama-campus/rooms/check-comparison.mjs
// Local photos stay outside the web app. Check image availability,
// keyboard access, clipping and a horizontal drag in the file viewer.
import assert from "node:assert/strict";
import {fileURLToPath} from "node:url";
import puppeteer from "puppeteer";

const folder=new URL("../../../out/ookayama-study/",import.meta.url);
const url=new URL("rooms-comparison.html",folder);
const browser=await puppeteer.launch({headless:true,timeout:125000,protocolTimeout:410000});
try{
  const page=await browser.newPage();
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",r=>{if(!r.url().startsWith("file:"))errors.push(r.url())});
  for(const [w,h,mode] of [[1366,840,"pc"],[390,844,"mobile"]]){
    await page.setViewport({width:w,height:h,deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500});
    await page.goto(url.href,{waitUntil:"domcontentloaded",timeout:150000});
    await page.evaluate(()=>{for(const img of document.images)img.loading="eager"});
    await page.waitForFunction(()=>[...document.images].every(x=>x.complete),{timeout:235000});
    const stats=await page.evaluate(()=>({
      all:document.images.length,pairs:document.querySelectorAll("article").length,
      sliders:document.querySelectorAll(".compare").length,
      missing:[...document.images].filter(x=>x.naturalWidth===0).map(x=>x.alt),
      excess:document.documentElement.scrollWidth-innerWidth
    }));
    assert.deepEqual(stats.missing,[]);assert.equal(stats.pairs,179);
    assert.equal(stats.sliders,179);assert.equal(stats.excess,0);
    // Also open the viewer on every single card. A cached first photo can
    // otherwise disguise a missing or mismatched second image after filtering.
    const opened=await page.evaluate(async()=>{
      const modal=document.querySelector("dialog"),found=[];
      for(const article of document.querySelectorAll("article")){
        const pair=Array.from(article.querySelectorAll(".grid img"),el=>el.src).reverse();
        article.querySelector(".compare").click();
        const images=[...modal.querySelectorAll(".overlay img")];
        if(images.some(v=>!v.complete))await Promise.all(images.map(v=>v.decode()));
        if(!modal.open || images.length!==2 || pair.length!==2 ||
           images.some((v,i)=>!v.naturalWidth || pair[i]!==v.src) ||
           modal.querySelector("#caption").textContent!==article.querySelector("h2").textContent){
          throw new Error("Broken overlay at "+article.id);
        }
        found.push(Number(article.id.slice(1)));
        await new Promise(done=>{
          modal.addEventListener("close",()=>done(),{once:true});
          modal.querySelector("form button").click();
        });
      }
      scrollTo(0,0);
      return found.sort((a,b)=>a-b);
    });
    assert.deepEqual(opened,Array.from({length:stats.pairs},(_,i)=>i+1));
    console.log(mode,"overlays opened",opened.length);
    const click=selector=>w<500?page.tap(selector):page.click(selector);
    await click(".walk summary");
    const rooms=await page.$$eval(".walk a",links=>links.map(link=>{
      const url=new URL(link.href);
      return [url.hostname,url.searchParams.get("campus3d"),url.hash];
    }));
    assert.deepEqual(rooms,["porch","porch","foyer","lecture","dining","lobby","auditorium","stage"]
      .map(id=>["127.0.0.1",id,"#navi"]));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
    await click(".walk summary");
    for(const [type,n] of [["porch",16],["hall",13],["lecture",3],["wings",6],["foyer",42],["passage",12],["exhibit",8],["screens",7],["lower",11],["court",16],["landings",18],["lowerWings",17],["all",179],["dining",10]]){
      await click('[data-type="'+type+'"]');
      assert.equal(await page.$$eval("article:not([hidden])",a=>a.length),n,type);
      assert.equal(await page.$eval("#pendants",e=>!e.hidden),type==="all" || type==="porch");
      if(type==="porch" || type==="hall"){
        const lamp=type==="porch";
        const id=lamp?"v68":"v41";
        if(lamp){
          const hero=await page.$$eval("#pendants .lamps img",els=>els.map(e=>[e.naturalWidth,e.naturalHeight]));
          assert.deepEqual(hero,[[740,986],[1108,1477],[1108,1477]]);
          await click("#metal summary");
          assert.ok(await page.$eval("#metal",e=>e.open));
          assert.equal(await page.$$eval(".metalwork img",els=>els.length),7);
          assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
          await click("#metal summary");
          await click('#pendants a[href="#v68"]');
          assert.equal(await page.$$eval("article:not([hidden])",a=>a.length),16);
        }
        await click("#"+id+" .compare");
        await page.waitForSelector("dialog[open] .overlay img",{visible:true});
        const section=await page.evaluate(()=>{
          const {x,y,width,height}=document.querySelector(".overlay").getBoundingClientRect();
          return {x,y,width,height,title:document.getElementById("caption").textContent};
        });
        assert.ok(section.title.includes(lamp?"東のアーチ":"舞台袖"));
        assert.ok(section.x>=0 && section.y>=0 && section.x+section.width<=w+1 && section.y+section.height<=h+1);
        assert.ok(Math.abs(section.width/section.height-(lamp?16/9:736/1116))<.01,JSON.stringify(section));
        await page.keyboard.press("ArrowRight");
        assert.equal(await page.$eval("dialog input",v=>v.value),"51");
        await page.screenshot({path:fileURLToPath(new URL("rooms-"+type+"-overlay-"+mode+".png",folder))});
        await click(".next");
        assert.ok(await page.$eval("#caption",(e,last)=>e.textContent!==last,section.title));
        await page.keyboard.press("Escape");
        await page.waitForSelector("dialog[open]",{hidden:true});
      }
      if(type==="foyer"){
        await click("#v90 .compare");
        await page.waitForSelector("dialog[open] .overlay img",{visible:true});
        const images=await page.$$eval("dialog[open] .overlay img",a=>a.map(e=>e.src));
        assert.ok(images.some(s=>s.includes("v90.png")),images.join(" "));
        await page.keyboard.press("Escape");
        await page.waitForSelector("dialog[open]",{hidden:true});
      }
      if(["passage","exhibit","screens","lower","court","landings","lowerWings"].includes(type)){
        const id={passage:95,exhibit:101,screens:116,lower:126,court:134,landings:149,lowerWings:171}[type];
        await click("#v"+id+" .compare");
        await page.waitForSelector("dialog[open] .overlay img",{visible:true});
        const photos=await page.$$eval(".overlay img",a=>a.map(e=>e.src));
        assert.ok(photos.some(s=>s.endsWith("-v"+id+".png")),photos.join());
        await click(".next");
        const next=await page.$$eval(".overlay img",a=>a.map(e=>e.src));
        assert.ok(next.some(s=>s.endsWith("-v"+(id+1)+".png")),next.join());
        await page.keyboard.press("Escape");
        await page.waitForSelector("dialog[open]",{hidden:true});
      }
      if(type==="lecture"){
        await click("#v5 .compare");
        await page.waitForSelector("dialog[open] .overlay img",{visible:true});
        for(const num of [107,101,104]){
          assert.ok(await page.$eval("#caption",(e,id)=>e.textContent.includes("M-B"+id),num));
          assert.ok(await page.$eval(".overlay img:last-child",(img,id)=>img.src.endsWith("m-b"+id+"-17.jpeg"),num));
          if(num!==104)await click(".next");
        }
        await page.screenshot({path:fileURLToPath(new URL("rooms-class-overlay-"+mode+".png",folder))});
        await page.keyboard.press("Escape");
        await page.waitForSelector("dialog[open]",{hidden:true});
        assert.equal(await page.$$eval(".lecture figcaption a[href$='.pdf']",a=>a.length),3);
      }
    }
    await click('nav [href="#v24"]');
    await page.waitForSelector("#v26 .compare",{visible:true});
    assert.equal(await page.$$eval("article:not([hidden])",a=>a.length),179);
    await page.screenshot({path:fileURLToPath(new URL("rooms-compare-"+mode+".png",folder))});
    await click("#v26 .compare");
    await page.waitForSelector("dialog[open] .overlay img",{visible:true});
    const rect=await page.$eval(".overlay",el=>{const r=el.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});
    assert.ok(rect.x>=0 && rect.x+rect.w<w+1 && rect.y+rect.h<h);
    if(w<500)await page.touchscreen.tap(rect.x+.66*rect.w,rect.y+.42*rect.h);
    else{
      await page.mouse.move(rect.x+rect.w*.5,rect.y+rect.h*.53);
      await page.mouse.down();await page.mouse.move(rect.x+.66*rect.w,rect.y+.53*rect.h,{steps:6});await page.mouse.up();
    }
    const read=()=>page.$eval('input[type="range"]',e=>+e.value);
    assert.ok(Math.abs(await read()-66)<2);
    await page.keyboard.press("ArrowLeft");
    assert.ok(Math.abs(await read()-65)<2);
    await click(".next");
    assert.ok(await page.$eval("#caption",e=>e.textContent.includes("西端")));
    await click(".prev");
    assert.ok(await page.$eval("#caption",e=>e.textContent.includes("190")));
    await page.screenshot({path:fileURLToPath(new URL("rooms-overlay-"+mode+".png",folder))});
    await click("dialog form button");
    assert.equal(await page.$("dialog[open]"),null);
    console.log(mode,stats,"filter, keyboard, drag and navigation ok");
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
