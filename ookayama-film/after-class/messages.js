// A phone held in front of the crossing, the desk and the piano.
// The outline, status glyphs, waveform, paper blossom and chat are drawn shapes.
function sprig(x,y,size,r=-.33){
 c.save();c.translate(x,y);c.rotate(r);c.scale(size/50,size/50)
 for(let i=0;i<5;i++){
   c.rotate(Math.PI*2/5)
   c.fillStyle=gradient(0,-23,0,1,[0,'#efb0af'],[.87,'#d67b80'])
   c.beginPath();c.moveTo(0,2);c.bezierCurveTo(-7,0,-13,-16,-5,-24);c.lineTo(0,-20);c.lineTo(4,-24);c.bezierCurveTo(13,-17,10,-3,0,2);c.fill()
 }
 circle(0,0,2.3,'#ffda9c')
 for(let i=0;i<8;i++){c.rotate(.25*Math.PI);circle(0,7,1.5,'#fff0cf')}
 c.restore()
}
function device(time,y,ox,tilt,dy,draw){
 const x=960+ox+7*Math.sin(time*1.15)+3*Math.sin(time*2.4)
 c.save();c.translate(x,y+6*Math.cos(time*.97)+2*Math.cos(time*2.5))
 c.rotate(tilt+.008*Math.cos(time*1.28)+.003*Math.sin(time*2.24));c.transform(1,0,.012,.997,0,0)
 c.translate(-350,0)
 const edge=gradient(0,0,704,0,[0,'#5a5850'],[.008,'#ccc8c0'],[.023,'#484b50'],[.108,'#878686'],[.36,'#ceceb9'],[.73,'#575a5f'],[.967,'#807c76'],[.99,'#e0dcc8'],[1,'#31363b'])
 layer(.96,()=>{shadow('#101523b8',64,27,-20);rect(-6,-5,712,1475,'#181a1b',99)})
 rect(-9,288,17,72,edge,9);rect(-10,414,14,120,edge,8);rect(701,363,12,154,edge,6)
 rect(-5,-5,710,1475,edge,98);rect(1,1,698,1463,'#12151b',93);rect(5,5,690,1453,'#06080a',89)
 clipBox(20,20,660,1420,74,()=>{
  rect(16,16,680,1420,gradient(20,0,635,990,[0,'#f1f3ef'],[1,'#e3e8e6']))
  draw()
  rect(20,20,660,178,'#f6f6f2')
  rect(20,197,660,1,'#c7cfd1')
  rect(260,35,178,47,'#080a0e',26);circle(407,58,12,'#10141d');circle(409,57,5,'#202b3d')
  txt(dy,95,76,27,ink,{family:'face',weight:650})
  for(let i=0;i<4;i++)rect(507+i*8.5,73-(9+i*5),6,9+i*5,ink,2)
  for(let i=0;i<3;i++){c.strokeStyle=ink;c.lineWidth=3.25;c.beginPath();c.arc(560,71,4+i*6.8,-2.26,-.88);c.stroke()}
  rect(586,52,40,21,'#63707a',5);rect(589,55,34,15,'#f6f6f2',3);rect(591,57,25,11,ink,2);rect(628,58,3,9,'#65707a',1)
  line([[79,122],[63,139],[79,156]],ink,4.8)
  circle(139,141,34,'#ecdeda');sprig(139,141,51)
  txt('お姉ちゃん',191,154,33,ink,{weight:610,track:1})
  for(let i=0;i<3;i++)circle(588+15*i,140,4,ink)
  const dx=15*Math.cos(time*1.67)+12
  rect(14,19,685,1350,gradient(561+dx,351,419+dx,678,[0,'#eeffff03'],[.61,'#ffffff0a'],[.622,'#fffdf825'],[.757,'#fffdf806'],[.89,'#fffdf821'],[.9,'#ffffff05']))
  rect(14,19,685,1350,'#32457207')
 })
 if(heldImage)c.drawImage(heldImage,-300,0,1300,1500)
 c.restore()
}
const sent='#1f5560',from='#fffefa'
function bubble(text,y,right=false,k=1,at='',flower=false){
 c.save();c.font='495 34px Fsans';c.letterSpacing='.83px'
 const w=Math.round(c.measureText(text).width)+58+(flower?50:0),x=right?634-w:64
 c.restore()
 layer(k,()=>{
  c.translate(0,21*(1-k))
  rect(x,y+2,w,84,'#1224320d',28)
  rect(x,y,w,84,right?sent:from,right?[28,28,6,28]:[28,28,28,6])
  txt(text,x+29,y+55,34,right?cream:ink,{weight:495,track:.83})
  if(flower)sprig(x+w-50,y+45,44)
  if(at)txt(at,right?x-12:x+w+13,y+78,22,'#67787e',{family:'face',align:right?'right':'left'})
 })
}
function memoBalloon(t,y,outgoing,progress,runtime,ip=1){
 const x=outgoing?163:64,w=470
 const hue=outgoing?'#fffbed':sent
 const wave=(outgoing?WAVES.reply:WAVES.memo)||[0]
 const v=lim(progress)
 layer(ip,()=>{
  c.translate(0,23*(1-ip))
  rect(x,y+3,w,121,'#1f31350d',27)
  rect(x,y,w,121,outgoing?sent:from,outgoing?[31,31,6,31]:[31,31,31,6])
  const cx=x+61,cy=y+60,active=v>0&&v<1
  circle(cx,cy,34,hue)
  const icon=outgoing?sent:cream
  if(active){rect(cx-10,cy-12,7,24,icon,2);rect(cx+4,cy-12,7,24,icon,2)}
  else{c.fillStyle=icon;c.beginPath();c.moveTo(cx-7,cy-13);c.lineTo(cx+14,cy);c.lineTo(cx-7,cy+13);c.closePath();c.fill()}
  const calc=Math.min(runtime,Math.round(runtime*v)),dur=active?calc:runtime
  const time='0:'+String(dur).padStart(2,'0')
  txt(time,x+w-25,y+98,22,outgoing?'#dfeae5':'#63787a',{align:'right',family:'face'})
  wave.forEach((q,i)=>{
   const at=i/wave.length,hit=at<=v||outgoing
   const h=lim(Math.pow(q,.54)*61,5,58)
   rect(x+116+at*324,y+50-h/2,3.46,h,hit?hue:'#b9c9ca',1.73)
  })
  if(!outgoing)circle(x+116+v*324,y+50,5.9,hue)
  if(!outgoing&&t>21.22&&t<21.68){
    let r=ramp(t,21.22,21.68)
    layer(1-r,()=>circle(cx,cy,34+21*r,'#58878a59'))
  }
 })
}
function messages(t){
 if(t>=19.51&&t<31.75){
  const visible=ss(t,19.51,20.49)*(1-ss(t,30.85,31.68))
  const scroll=ss(t,25.68,26.34)
  device(t,188+905*(1-visible)-33*scroll,52*(1-visible)-22*scroll,.035+(1-visible)*.125,'8:17',()=>{
    txt('今日',350,258,24,'#526971',{align:'center',weight:510})
    bubble('入学おめでとう！',292,false,1,'',true)
    bubble('これ、覚えてる？',393)
    memoBalloon(t,495,false,ramp(t,21.43,31.18),10)
    bubble('ふたりで作った曲だ！',653,true,out3(ramp(t,26.18,26.56)))
    bubble('どこで弾いたの？',756,true,out3(ramp(t,28.47,28.84)))
  })
 }
 if(t>=68.07&&t<74.8){
  const visible=ss(t,68.1,68.91)*(1-ss(t,73.84,74.67))
  const k=ss(t,69.87,70.74)
  device(t,166+910*(1-visible)+6*Math.sin(t*1.13),7-16*k,-.032-(1-visible)*.103,'16:41',()=>{
    bubble('ふたりで作った曲だ！',239,true)
    bubble('どこで弾いたの？',339,true,1,'8:17')
    txt('16:40',350,483,25,'#5c6f74',{align:'center',family:'face'})
    bubble('図書館の向かいだよ。',523,false)
    bubble('Taki Plazaの地下２階！',627,false)
    bubble('続き、まだ弾ける？',732,false,out3(ramp(t,70.65,71.02)))
  })
 }

 if(t>=170.72&&t<181.19){
  const v=ss(t,170.81,171.66)*(1-ss(t,180.03,181.11))
  const late=t>=174.37
  const shift=ss(t,174.02,174.68)
  device(t,173+898*(1-v)-21*shift,19-39*shift+58*(1-v),.026-.053*shift+.12*(1-v),late?'18:19':'18:17',()=>{
    const old=ss(t,171.93,172.47),scroll=117*old+19*shift
    c.save();c.translate(0,-scroll)
    bubble('Taki Plazaの地下２階！',234)
    bubble('続き、まだ弾ける？',336,false,1,'16:41')
    txt('18:17',350,468,25,'#526971',{align:'center',family:'face'})
    memoBalloon(t,503,true,1,42,out3(ramp(t,172.113,172.54)))
    layer(ss(t,174.4,174.64),()=>txt('既読',145,614,21,'#627679',{align:'right',weight:500}))
    bubble('最後の音、昔のままだ。',658,false,out3(ramp(t,174.79,175.21)))
    bubble('今度は連弾しよ。',760,false,out3(ramp(t,176.56,176.98)), '18:19')
    bubble('うん、ここで。',865,true,out3(ramp(t,178.72,179.13)),'',true)
    c.restore()
  })
  layer(.76*windowAt(t,174.02,174.71,.34),()=>rect(0,70,W,940,'#141517'))
 }
 if(t>127.52&&t<169.75){
  // A glimpse of the recorder when it starts, then again as the closing chord fades.
  const seconds=Math.floor(lim(t-127.644,0,42))
  const k=windowAt(t,127.55,130.41,.49)+windowAt(t,166.35,169.73,.49)
  layer(.93*k,()=>{
    rect(1578,132,226,62,'#131823ae',32)
    circle(1615,163,9,'#ff7162')
    txt('録音中',1638,172,24,cream,{weight:500,track:1})
    txt('0:'+String(seconds).padStart(2,'0'),1777,172,26,cream,{family:'face',align:'right'})
  })
 }
}
