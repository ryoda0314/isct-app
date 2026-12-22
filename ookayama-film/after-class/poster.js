// Wide key art, 2560×1440. The same lettering as the opening credit,
// set a little larger for the small image in the player.
function drawPoster(r){
 const dark=gradient(-68,82,908,361,[0,'#081b33c9'],[.436,'#111d35a5'],[.795,'#19314449'],[1,'#19314400'])
 rect(0,0,W,H,dark)
 rect(0,707,W,373,gradient(0,707,0,H,[0,'#0d193600'],[.68,'#101d335d'],[1,'#060f2a8a']))
 layer(.8,()=>closeBlossoms(r))
 const accents=[[631,309,30,1.2,-.54],[714,186,17,.69,-.67],[987,237,15,.87,.97],
  [570,680,27,-.49,-1.15],[127,678,34,-.83,.55],[1116,701,28,.8,-.6],
  [1015,832,19,-.54,.37],[1682,661,19,.65,-1.24],[1873,848,56,-.8,-.16],[86,327,18,.65,.67]]
 for(const [x,y,size,t,a] of accents){
   layer(.96,()=>{shadow('#ffe2e36b',size*.43,1);onePetal(x,y,size,t,a,'#ffdadf',.91)})
 }
 const ox=18
 for(const [col,str] of ['つづきは、','大岡山で。'].entries()){
   for(let [i,letter] of [...str].entries()){
     layer(1,()=>{
       c.translate(ox+(col?247:416),(col?374:193)+114*i)
       shadow('#091729c2',18,4)
       const punct=i===4
       txt(letter,punct?64:0,punct?-11:39,115,cream,{align:'center',family:'serif',weight:555})
     })
   }
 }
 layer(.98,()=>{shadow('#1d28347b',8,3);sprig(453,817,60,-.341)})
 layer(1,()=>{
   shadow('#041129b8',12,3)
   badge(139,934,63)
   txt('ScienceTokyo App',225,980,39,cream,{family:'face',weight:610,track:.15})
   line([[569,946],[569,988]],'#edfbffc1',1.6)
   txt('大岡山 3Dマップ',599,980,35,cream,{weight:535,track:1.59})
 })
}

