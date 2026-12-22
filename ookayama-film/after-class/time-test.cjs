const fs=require('fs')
module.exports=async({run,page},j)=>{
 for (const path of ['optics.js','shoot.js']) await page.addScriptTag({path})
 console.log(await run(()=>({vis:document.visibilityState,focused:document.hasFocus(),w:innerWidth})))
 for(let a of [-6.9,-6.87,-6.83,-6.8,-5,-4,0,3.66,10,36.3]){
  const x=await run(async s=>{
   window.tt=[];const t=performance.now()
   const z=await storyFrame(s)
   return [Math.round(performance.now()-t),...tt]
  },{...require('./timeline.cjs').frame(a),encoder:a<-6.1?'data':null,filename:'bench',quality:.984})
  console.log('bench',a,JSON.stringify(x))
 }
}
