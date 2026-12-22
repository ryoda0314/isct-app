// Print music sleeve typography on a square crop of the opening aerial.
const path=require('node:path'),fs=require('node:fs'),sharp=require('sharp')
process.chdir(path.join(__dirname,'..'))
async function cover(){
 const dest='work/album/'
 fs.mkdirSync(dest,{recursive:true})
 const ink='#122f49'
 const text=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1440">
 <g fill="${ink}" text-anchor="middle">
  <text font-family="Yu Gothic" font-weight="600" font-size="33" x="720" y="131" letter-spacing="7">大岡山 3Dマップ　／　キャンパス散歩編</text>
  <text font-family="Yu Mincho" font-weight="600" font-size="152" x="741" y="335" letter-spacing="16">寄り道日和。</text>
  <text font-family="Georgia" font-style="italic" font-size="52" x="720" y="445" letter-spacing="3.65">Original Soundtrack</text>
 </g>
 <g transform="translate(1142,190) rotate(-17)">
  <path fill="#f7b7b7" d="M5 43Q1 18 33 6L32 15L42 14Q46 39 5 43Z"/>
  <path fill="#fee1db" d="M5 43Q18 32 31 19Q28 38 5 43Z"/>
 </g></svg>`)
 const raw=await sharp('work/takes/daybreak_blossom-0.jpg').extract({width:1440,height:1440,left:620,top:0}).composite([{input:text}]).jpeg({quality:95,chromaSubsampling:'4:4:4'}).toBuffer()
 fs.writeFileSync(dest+'cover.jpg',raw)
 await sharp(raw).resize(580).toFile('work/qa/album-cover.jpg')
}
cover().catch(e=>{console.error(e);process.exitCode=1})
