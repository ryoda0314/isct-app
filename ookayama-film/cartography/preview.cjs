const fs=require("fs"), puppeteer=require("puppeteer"),sharp=require("sharp");
(async()=>{
 const browser=await puppeteer.launch({headless:true,executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",args:["--no-first-run","--disable-background-networking"]});
 try{
 const p=await browser.newPage();
 await p.setContent('<canvas width="1920" height="1080"></canvas>');
 for(const path of ['atlas.js','map.js'])await p.addScriptTag({path});
 for(const t of [0,1.8,4]){
  const {url,pos,ms}=await p.evaluate(t=>{const el=document.querySelector('canvas'),ctx=el.getContext('2d'),ts=performance.now();let pos=drawAtlas(ctx,t);const url=el.toDataURL();return {url,pos,ms:performance.now()-ts}},t);
  let img=Buffer.from(url.split(',')[1],'base64');console.log(t,pos,ms);
  await sharp(img).resize(960,540).png().toFile('preview-'+t+'.png');
  if(t===4)fs.writeFileSync('detail.png',img);
 }
 }finally{await browser.close()}
})();