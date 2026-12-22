const {define}=require('../tools/locomotion.cjs')
module.exports=define({id:'daybreak',title:'寄り道日和。',sub:'キャンパス散歩編',en:'A day in Ookayama',zone:'プロローグ',amb:'dawn',look:'high',time:8.126},({add,up})=>{
 // A single climb past the real flowering canopy. Keep the upper left of the sky
 // clear during the title. The station's departure board carries on the clock motif.
 add('blossom',13.4,'大岡山の朝',[
  [-1.02,70.782,110.18,42.24,194.716,99.177,40.4,-.52,48],
  [1.358,69.51,108.96,43.76,192.88,100.224,40,-.4,53],
  [4.07,66.85,106.407,45.13,190.77,100.208,39,-.09,59],
  [7.532,63.94,102.08,46.452,188.672,99.388,38.4,.18,62],
  [10.86,60.891,98.75,47.688,187.236,96.311,37.97,.12,71],
  [13.74,57.95,95.73,48.687,187.45,93.121,37.4,-.1,78]
 ],{flight:true,sec:29248,at:'main',optic:{warm:.454,gold:.393,glow:.019,gain:1.012},lens:t=>({ap:.748-.681*up(t,1.09,3.95),f:14+70*up(t,1.2,4.13)})})
})
