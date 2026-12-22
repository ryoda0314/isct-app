// Typography overlays only. The photography never gets rasterised into these plates.
const puppeteer=require('puppeteer'),fs=require('node:fs'),path=require('node:path')
const base=path.resolve(__dirname,'..'),dest=path.join(base,'work','letters')
fs.mkdirSync(dest,{recursive:true})
const clean=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const petal=(w=42)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 43Q1 18 33 6L32 15L42 14Q46 39 5 43Z" fill="#F3B9BA"/><path d="M5 43Q18 32 31 19Q28 38 5 43Z" fill="#FAE0DB"/></svg>'
const css=String.raw `
*{box-sizing:border-box;font-synthesis:none} html,body{margin:0;background:transparent}
:root{--cho:"Noto Serif JP","Yu Mincho",serif;--en:Georgia,"Palatino Linotype",serif;--san:"Noto Sans JP","Yu Gothic",sans-serif;--latin:"Segoe UI",sans-serif}
body{font:500 32px var(--san);color:#fffef7;text-rendering:geometricPrecision;overflow:hidden;font-feature-settings:"palt" 1}
#plate{position:relative;overflow:hidden}
.start{width:1400px;height:734px;color:#182f48}
.start .over{position:absolute;top:159px;left:170px;font:620 33px/1.15 var(--san);letter-spacing:.172em;display:flex;align-items:center;gap:22px}
.start .over i{height:2px;width:92px;background:#2f5068;opacity:.8}
.start .title{position:absolute;top:235px;left:155px;font:560 155px/1.14 var(--cho);letter-spacing:.135em;white-space:nowrap}
.start .title b{display:inline-block;position:absolute;top:-34px;right:20px;transform:rotate(-17deg)}
.start .en{position:absolute;left:168px;top:464px;letter-spacing:.047em;font:italic 42px/1.1 var(--en)}
.chapter{width:1584px;height:630px;background:radial-gradient(ellipse 1500px 530px at 7% 96%,rgba(13,21,31,.69),rgba(15,23,34,.39) 55%,rgba(14,25,43,.12) 78%,transparent 99%)}
.chapter .at{position:absolute;left:132px;bottom:244px;display:flex;gap:20px;align-items:center;font:540 29px/1 var(--san);letter-spacing:.11em;color:#fffcf7}
.chapter .num{font:italic 39px/1 var(--en);color:#ffe0d9;letter-spacing:.065em}
.chapter i{width:85px;height:2px;background:#fbe7e0;opacity:.91}
.chapter h1{position:absolute;bottom:114px;left:128px;font:565 82px/1.3 var(--cho);letter-spacing:.082em;white-space:nowrap;margin:0;text-shadow:0 1px 14px #10171c6b}
.label{width:1360px;height:368px;background:radial-gradient(ellipse 1210px 333px at 4% 100%,#070e1db6,#0d162144 57%,transparent 98%)}
.label span{position:absolute;left:128px;bottom:89px;display:flex;align-items:center;gap:17px;font:545 40px/1.36 var(--san);letter-spacing:.076em;white-space:nowrap;text-shadow:0 1px 9px #16223591}
.label svg{opacity:.96}
.end{width:2560px;height:1440px;background:linear-gradient(104deg,rgba(8,24,41,.917),rgba(11,29,47,.834) 53%,rgba(23,33,41,.883));display:flex;align-items:center;justify-content:center;flex-direction:column}
.end header{font:540 39px/1.48 var(--san);letter-spacing:.156em;margin:42px 0 68px;color:#e7e9e4}
.end h1{font:550 145px/1.23 var(--cho);letter-spacing:.108em;margin:0;padding-left:.31em}
.end p{font:520 33px/1.95 var(--san);letter-spacing:.08em;margin:0;color:#cad1d9}
.end span{font:400 31px/1.35 var(--latin);letter-spacing:.074em;color:#cad1d9}
.end i{width:115px;height:2px;background:#f6c3bf;margin:89px auto 62px}
.end .credit{font:530 32px/1.95 var(--san);color:#dce5e7;letter-spacing:.052em}
.end .production{font:italic 52px/1.25 var(--en);color:#ffe8db;letter-spacing:.044em;margin-top:32px}
`
async function plates(ops){
 const b=await puppeteer.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',defaultViewport:{width:2560,height:1440,deviceScaleFactor:1},args:['--disable-gpu','--force-color-profile=srgb','--font-render-hinting=none']})
 try{
 const p=await b.newPage()
 await p.setContent('<!doctype html><html lang="ja"><meta charset="utf-8"><style>'+css+'</style><body><main id="plate"></main></body></html>')
 for(const o of ops){
  const {id,type,number,zone,title}=o
  let html=''
  if(type==='start')html='<div class="over">大岡山 3Dマップ<i></i>キャンパス散歩編</div><div class="title">寄り道日和。<b>'+petal(52)+'</b></div><div class="en">A day in Ookayama</div>'
  if(type==='chapter')html='<div class="at"><span class="num">'+String(number).padStart(2,'0')+'</span><i></i>'+clean(zone)+'</div><h1>'+clean(title)+'</h1>'
  if(type==='label')html='<span>'+petal(31)+clean(title)+'</span>'
  if(type==='end')html=petal(65)+'<header>大岡山 3Dマップ　／　キャンパス散歩編</header><h1>寄り道日和。</h1><div class="production">ScienceTokyo App</div><i></i><div class="credit">地図 © OpenStreetMap contributors　　標高 国土地理院</div><div class="credit">環境音・効果音　効果音ラボ　小森平　On-Jin ～音人～</div><div class="credit">Accurate Salamander　Alexander Holm &amp; Chisato Yamauchi　CC BY 3.0</div>'
  const rect=await p.evaluate(async([html,cls])=>{
   const q=document.querySelector('#plate')
   q.className=cls;q.innerHTML=html
   await document.fonts.ready
   const {width,height}=q.getBoundingClientRect()
   const over=[...q.querySelectorAll('h1,span,.title')].some(e=>e.getBoundingClientRect().right>width-32)
   return {width,height,over}
  },[html,type])
  if(rect.over)throw Error('lettering overflow '+id)
  await p.screenshot({path:path.join(dest,id+'.png'),omitBackground:true,clip:{x:0,y:0,width:rect.width,height:rect.height}})
 }
 }finally{await b.close()}
}
if(require.main===module)plates(process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2])):[{id:'start',type:'start'},{id:'c-rail',type:'chapter',title:'大岡山駅',zone:'駅と街',number:1},{id:'l-gate',type:'label',title:'大岡山駅　中央改札'}]).catch(e=>{console.error(e);process.exitCode=1})
module.exports={plates}
