// Layout is in print pixels on the same north-up grid as the screening page.
module.exports=function cartouche({data,W,H,X,Y,round,txt,box,circ,line,colour,ink,paper,fog,white,accent,rule,serif,sans,nums,S}){
 const positions=[
  [1244,951],[1514,586],[1418,668],[1280,488],[1398,753],[1350,848],[1095,691],[1042,866],
  [1191,1085],[1177,1264],[1042,1189],[1287,1358],[963,1434],[1276,1491],[1143,1643],[1196,1860],
  [1364,2010],[1089,2031],[1155,2163],[874,1293],[871,1042],[946,953],[875,755],[709,898],
  [456,770],[774,608],[875,644],[309,506],[225,320],[1117,812],[1162,504],[1396,494]
 ]
 const anchors=[],names=['大岡山の朝','大岡山駅','駅前の広場','東工大蔵前会館','正門と百年記念館','Taki Plaza','大岡山図書館','70周年記念講堂','桜並木から本館へ','講義室を訪ねて','第二食堂','東地区の小径','南地区を歩く','窓ぎわの席','坂を下って','石川台へ','石川台の中庭','石川台6号館','国際交流の道','空中の渡り廊下','西地区の大階段','西9号館のホール','つばめテラス','グラウンド','北地区のピロティ','ひょうたん池','ロマンス坂','呑川沿いの緑道','緑が丘の校舎','日暮れの屋上庭園','夕空の歩道橋','帰りの電車']
 let v=''
 function dot(x,y,c,size=24){
  return circ(x,y,size+3,white)+circ(x,y,size,c.colour)+txt(x,y+size*.35,c.n,size*.97,{fill:white,font:nums,anchor:'middle',ls:.25,wt:400})
 }
 const pin=[]
 for(const [i,c] of data.entries()){
  const [x,y]=positions[i]
  const d=([a,b])=>Math.hypot(a-x,b-y)
  const nearest=c.pts.reduce((a,b)=>d(a)<d(b)?a:b)
  // Extend a narrow pointer to this exact camera move, never a nearby street.
  if(d(nearest)<27||d(nearest)>143)console.log('Pointer length',i,d(nearest))
  v+=line(...nearest,x,y,white,5.4)+line(...nearest,x,y,c.colour,2)
  v+=circ(...nearest,3.14,c.colour)
  pin.push(dot(x,y,c))
  anchors.push({x:x-35,y:y-35,w:70,h:70,id:c.id,n:c.n,t:c.t,label:names[i]})
 }
 v+=pin.join('')
 const halo='paint-order="stroke fill" stroke="#fffef8" stroke-opacity=".95" stroke-width="7" stroke-linejoin="round"'
 for(const [x,y,label,anchor='start',size=24,fill=ink] of [
  [94,328,'緑が丘'],[276,514,'呑川緑道','end',21],[732,464,'ひょうたん池','middle'],
  [284,771,'北地区'],[1282,429,'蔵前会館','middle',23],[1478,463,'大岡山駅'],
  [1445,759,'正門・百年記念館','start',22],[1390,858,'Taki Plaza'],
  [1134,652,'図書館','middle',21],[1081,879,'講堂','start',21],[851,575,'ロマンス坂','start',21],
  [886,833,'つばめテラス','end',20],[902,961,'西9号館','end',21],
  [1237,1100,'本館'],[772,1134,'西地区','end'],[635,1083,'グラウンド','middle',24],
  [1328,1365,'東地区'],[1328,1499,'セブン-イレブン','start',23],[972,1569,'南地区'],
  [950,1754,'石川台通用門','start',21],[1400,1828,'石川台','start',30],
  [999,1940,'石川台1号館','start',22],[1003,2262,'国際交流会館','start',22],
  [792,345,'目黒区','middle',23,'#80918e'],[1498,1254,'大岡山','middle',26,'#738b84']
 ]){
  v+=txt(x,y,label,size,{fill,anchor,extra:halo,ls:1.46})
 }
 // The compass and the figure scale share the original metre conversion.
 v+=txt(1618,263,'N',23,{font:nums,anchor:'middle',wt:400})
 v+='<path d="M1618,280 L1601,337 L1618,325 L1635,337 Z" fill="'+ink+'"/><path d="M1618,280 L1618,325 L1635,337 Z" fill="#84999a"/>'
 v+=txt(1581,2271,'100 m',23,{font:nums,wt:400,anchor:'end',extra:halo})+line(1581-100*S,2293,1581,2293,ink,3)
 for(let i=0;i<=2;i++)v+=line(1581-50*i*S,2283,1581-50*i*S,2294,ink,2.7)
 // Chapter index. Its open side faces the long walk south.
 const bx=79,by=1370,bw=825
 v+=box(bx+4,by+5,bw,943,'#18374a','opacity=".075" rx="4"')
 v+=box(bx,by,bw,943,paper,'rx="4"')
 v+=txt(bx+37,by+68,'立ち寄り先',37,{font:serif,ls:3.2})
 v+=txt(bx+bw-35,by+63,'場面番号　／　全編の再生時刻',19,{fill:fog,anchor:'end',ls:.9})
 v+=line(bx+34,by+95,bx+bw-34,by+95)
 for(let j=0;j<16;j++){
  const y=by+130+j*44.9
  for(let col=0;col<2;col++){
   const i=j+col*16,c=data[i],x=bx+35+col*392
   v+=txt(x,y+6,c.n,22,{font:nums,fill:c.colour,wt:400,ls:0})
   v+=txt(x+45,y+6,names[i],21,{ls:.45})
   v+=txt(x+363,y+6,c.t,20,{font:nums,wt:400,anchor:'end',fill:fog,ls:0})
   v+=line(x,y+22,x+364,y+22,'#d7dcd7',.95)
   anchors.push({x:x-3,y:y-22,w:372,h:44,n:c.n,id:c.id,t:c.t,label:names[i]})
  }
 }
 for(const [k,[n,text]] of [[0,'朝の大岡山'],[11,'東・南と石川台'],[19,'西・北と緑が丘'],[29,'帰り道']].entries()){
  const x=bx+[35,224,455,690][k]
  v+=line(x,by+884,x+29,by+884,colour(n),5)
  v+=txt(x+39,by+890,text,19,{fill:colour(n),ls:.45})
 }
 v+='</g>'
 v+=txt(63,128,'寄り道日和。',78,{font:serif,ls:7})
 v+='<g transform="translate(539 57) scale(.88) rotate(-16)"><path fill="#dc8a84" d="M5 43Q1 18 33 6L32 15L42 14Q46 39 5 43Z"/><path fill="#f4c5bc" d="M5 43Q18 32 31 19Q28 38 5 43Z"/></g>'
 v+=line(615,65,615,144,rule,1.3)
 v+=txt(664,86,'大岡山 3Dマップ　／　キャンパス散歩編',21,{fill:fog,ls:1.82})
 v+=txt(657,150,'散歩地図',44,{font:serif,ls:4.2})
 v+=txt(W-68,85,'OOKAYAMA    /    WALKING MAP',21,{fill:fog,font:nums,wt:400,anchor:'end',ls:3.1})
 v+=txt(W-68,145,'32 場面　　29分55秒',30,{anchor:'end',ls:1.75})
 v+=line(36,201,W-36,201,ink,2.5)
 v+=txt(51,2408,'色の線は撮影した経路です。場面と場面の間の移動は省いています。',19,{fill:fog,ls:.7})
 v+=txt(W-48,2408,'地図 © OpenStreetMap contributors　　標高 国土地理院',18,{fill:fog,anchor:'end',ls:.4})
 return {v,anchors}
}
