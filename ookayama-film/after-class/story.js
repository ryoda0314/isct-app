function filmText(r){
 const t=r.t
 printLine('三月、姉が大学を卒業した。',t,-6.04,-.62)
 printLine('四月、私は同じ駅で降りた。',t,.15,5.92)
 if(window.messages)messages(t)
 if(window.mapSequences)mapSequences(r)
 if(window.spring) spring(r)
 between(r)
 if(window.credits)credits(r)
}

function chapter(t,start=44.22,stop=50.54,fixed=false){
 if(t<start||t>stop)return
 const k=windowAt(t,start,stop,.854)
 layer(k,()=>{
   const shade=gradient(-21,320,994,363,[0,'#0a1b29ae'],[.345,'#1221319b'],[.731,'#0b1a2c4d'],[1,'#10172000'])
   rect(0,70,1200,940,shade)
 })
 let index=0
 for(let [col,str] of ['つづきは、','大岡山で。'].entries()){
  for(let [i,letter] of [...str].entries()){
   const x=col?278:431,y=(col?408:233)+103*i
   const tau=start+.061*index++
   const alpha=ss(t,tau,tau+.553)*(1-ss(t,stop-.727,stop))
   layer(alpha,()=>{
     c.translate(x,y+(1-alpha)*12)
     shadow('#06152699',16,3)
     const punct=i===4
     txt(letter,punct?58:0,punct?-11:36,105,cream,{align:'center',family:'serif',weight:550})
   })
  }
 }
 layer(k,()=>{shadow('#1d283486',8,3);sprig(449,826,51,.21+t*.059)})
}
function between(r){
 const {t}=r
 chapter(t)
 if(t>=31.8&&t<36.2)printLine('本館って、どっちだろう。',t,31.99,35.83,900,49)
 if(t>54.4&&t<61.8)printLine('ガイダンスには、間に合った。',t,55.13,60.68,902,48)
 if(t>67.35&&t<68.61)layer(.932*windowAt(t,67.36,68.59,.62),()=>rect(0,70,1920,940,'#121416'))
 if(t>110.5&&t<120.4)printLine('あった。',t,114.07,117.89,898,51)
 if(t>130&&t<145){
  printLine('姉が弾くのは、いつもここまで。',t,130.46,135.84,901,47)
  printLine('ここからは、私の番。',t,136.14,140.28,900,47)
 }
}

function badge(x,y,size){
 layer(1,()=>{
  shadow('#04081166',size*.18,size*.042)
  rect(x,y,size,size,'#ffffff',size*.235)
 })
 clipBox(x,y,size,size,size*.235,()=>c.drawImage(appIcon,x,y,size,size))
}
function credits({t}){
 if(t<181.2)return
 if(t<186.45){printLine('明日は、どこを歩こう。',t,181.62,186.21,896,50);return}
 const k=ss(t,186.48,187.42)
 layer(k,()=>{
   const shade=gradient(0,0,1802,210,[0,'#071426eb'],[.34,'#091927c1'],[.77,'#07142922'],[1,'#09162911'])
   rect(0,70,W,940,shade)
   rect(0,650,W,360,gradient(0,655,0,1009,[0,'#0a162200'],[1,'#081324ed']))
   c.save()
   c.translate(161,334+16*(1-k))
   badge(0,-16,86)
   shadow('#08172e95',12,2)
   txt('ScienceTokyo App',110,45,53,cream,{weight:590,track:.5,family:'face'})
   txt('大岡山 3Dマップ',-5,207,93,cream,{weight:585,track:1.79})
   layer(ss(t,187.31,187.97),()=>{
    const arrow=x=>line([[x,288],[x+9,297],[x,306]],'#f7b2a7',3.5)
    txt('キャンパスナビ',0,310,36,cream,{weight:510,track:1.2})
    arrow(287)
    txt('3D',327,310,38,cream,{weight:600,family:'face'})
    arrow(401)
    txt('歩いて見る',443,310,36,cream,{weight:510,track:1.2})
   })
   c.restore()
   layer(.92,()=>{
    shadow('#061020dc',7,2)
    txt('地図  © OpenStreetMap contributors    /    標高  国土地理院　　 環境音・効果音  効果音ラボ   小森平   On-Jin ～音人～',161,898,22,'#efefed',{track:.15,weight:460})
    txt('Piano   FreePats Upright Piano KW    /    Accurate-Salamander   Alexander Holm & Chisato Yamauchi   (CC BY 3.0)',161,938,23,'#efefed',{track:.28,family:'face',weight:450})
   })
 })
 layer(ss(t,192.61,193.47),()=>rect(0,70,W,940,matte))
}
