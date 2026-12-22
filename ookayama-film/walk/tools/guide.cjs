// Contact sheet in programme order, from camera negatives without subtitles.
// The screen guide and the player share their retrieval frames.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp')
const {get}=require('./edit.cjs'),route=require('./route.cjs'),{still,guideTime}=require('./viewer.cjs')
process.chdir(path.join(__dirname,'..'))
const two=n=>String(n).padStart(2,'0')
const clock=at=>two(Math.floor(at/3600))+':'+two(Math.floor(at/60)%60)
const serif='Yu Mincho',sans='Yu Gothic',en='Georgia'
const ink='#132f45',clay='#ad5048',fog='#4b646b'
const shape=(x,y,size,name,{align='start',colour=ink,font=sans,weight=600,ls=1}={})=>
 '<text font-family="'+font+'" fill="'+colour+'" font-weight="'+weight+'" font-size="'+size+'" text-anchor="'+align+'" x="'+x+'" y="'+y+'" letter-spacing="'+ls+'">'+String(name).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text>'
function poster(){
 const source=still('work/segments/daybreak.mp4',get('daybreak').thumb,2560,1)
 fs.writeFileSync('Ookayama-Campus-Walk.jpg',Buffer.from(source.split(',')[1],'base64'))
}
async function guide(sample=false){
 if(!sample)poster()
 const cols=4,w=512,h=288,pad=76,gap=30,start=286,row=386
 const cc=(sample?route.slice(0,12):route).map(q=>get(q.id))
 const W=pad*2+(w+gap)*cols-gap,H=start+row*Math.ceil(cc.length/4)+76
 const duration=cc.reduce((v,t)=>v+t.frames,0)
 const frames=[]
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'"><rect width="100%" height="100%" fill="#f9f8f3"/>'
 const line=(y)=>'<path d="M'+pad+' '+y+'H'+(W-pad)+'" stroke="#a4b4b6" stroke-width="1.6"/>'
 svg+=shape(pad,76,24,'大岡山 3Dマップ　／　キャンパス散歩編',{ls:4})
 svg+=shape(W-pad,76,23,'OOKAYAMA    /    A DAY ON CAMPUS',{ls:4.4,font:en,align:'end',colour:fog,weight:400})
 svg+=shape(pad-6,209,101,'寄り道日和。',{font:serif,ls:9})
 svg+='<g transform="translate(676,119) rotate(-16)"><path fill="#de978e" d="M5 43Q1 18 33 6L32 15L42 14Q46 39 5 43Z"/><path fill="#edbeb1" d="M5 43Q18 32 31 19Q28 38 5 43Z"/></g>'
 svg+=shape(786,197,42,'散歩のしおり',{font:serif,ls:4})
 svg+=shape(W-pad,190,34,(sample?'試し刷り　　':'')+cc.length+' 場面　　　'+clock(Math.round(duration/60)*60),{align:'end',ls:2})
 svg+=line(247)
 let at=0
 for(const [i,c] of cc.entries()){
  const src='work/takes/'+c.key+'.mp4'
  const jpeg=still(src,guideTime(c),w)
  const x=pad+(i%4)*(w+gap),y=start+Math.floor(i/4)*row
  frames.push({input:Buffer.from(jpeg.split(',')[1],'base64'),left:x,top:y})
  const name=c.id==='daybreak'?'大岡山の朝':c.title
  svg+=shape(x,y+h+49,31,two(i),{colour:clay,font:en,weight:400})
  svg+=shape(x+60,y+h+49,27,name,{ls:.42})
  svg+=shape(x+w-1,y+h+48,26,clock(at),{align:'end',colour:fog,font:en,weight:400,ls:.6})
  at+=c.frames
 }
 svg+=line(H-72)+shape(pad,H-28,21,'ScienceTokyo App',{font:en,ls:2.5,weight:400})
 svg+=shape(W-pad,H-28,19,'地図 © OpenStreetMap contributors　　標高 国土地理院',{align:'end',colour:fog,ls:1})+'</svg>'
 const out=sample?'work/qa/guide-sample.jpg':'Walk-Guide.jpg'
 await sharp(Buffer.from(svg)).composite(frames).jpeg({quality:95,chromaSubsampling:'4:4:4'}).toFile(out)
 await sharp(out).resize(1118).jpeg({quality:92}).toFile('work/qa/guide-small.jpg')
 console.log(out,W,H,at)
}
if(process.argv.includes('--poster'))poster()
else if(require.main===module)guide(process.argv.includes('--sample')).catch(e=>{console.error(e);process.exitCode=1})
