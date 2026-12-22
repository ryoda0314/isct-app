// Contact prints from on-location tests and exposed frames. No film frames created here.
const sharp=require('sharp'),path=require('node:path'),fs=require('node:fs')
process.chdir(path.resolve(__dirname,'..'))
async function print({id,title,heading='寄り道日和。　　キャンパス散歩編',items,cols=2,width=624}){
 const w=width,h=w*9/16,rows=Math.ceil(items.length/cols),pad=42,gap=22
 if(h%1)throw Error('Use widths divisible by 16')
 const W=pad*2+cols*w+(cols-1)*gap,H=144+rows*(h+64)+26
 let v='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'">'
 v+='<rect width="100%" height="100%" fill="#F8F7F1"/>'
 const text=(x,y,txt,size,fill='#193447',font='Yu Gothic',weight=600,extra='')=>'<text font-family="'+font+'" font-weight="'+weight+'" font-size="'+size+'" fill="'+fill+'" x="'+x+'" y="'+y+'" '+extra+'>'+txt.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text>'
 v+=text(pad,47,heading,18,'#435766','Yu Gothic',600,'letter-spacing="2.4"')
 v+=text(pad-1,106,title,42,'#163348','Yu Mincho',600,'letter-spacing="2"')
 v+=text(W-pad,105,'OOKAYAMA     /     '+String(items.length).padStart(2,'0')+'   FRAMES',16,'#51636d','Georgia',500,'letter-spacing="2.5" text-anchor="end"')
 v+='<path d="M'+pad+',124 H'+(W-pad)+'" stroke="#b6bdbb"/>'
 const frames=[]
 for(const [i,[img,label,at]] of items.entries()){
  const left=pad+(i%cols)*(w+gap),top=144+Math.floor(i/cols)*(h+64)
  const input=await sharp(img.includes('/')?img:'preview/'+img+'.jpg').resize(w,h,{kernel:'lanczos3'}).png().toBuffer()
  frames.push({left,top,input})
  v+=text(left,top+h+33,at,20,'#9e574b','Georgia',400)
  v+=text(left+85,top+h+34,label,21)
 }
 await sharp(Buffer.from(v+'</svg>')).composite(frames).jpeg({quality:94,chromaSubsampling:'4:4:4'}).toFile('preview/'+id+'.jpg')
}
if(require.main===module)print(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))).catch(e=>{console.error(e);process.exitCode=1})
module.exports=print

