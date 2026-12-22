const fs=require('fs')
module.exports=async function capture({shoot,run,page,wait},tag,start,end,hour,force=false){
 delete require.cache[require.resolve('./paths.cjs')]
 const {find,shots}=require('./paths.cjs')
 const path='work/rushes/'
 if(page.viewport().width!==2560){
  await page.setViewport({width:2560,height:1440,deviceScaleFactor:1})
  await wait(700)
 }
 if(hour){
   await run(h=>timedate(h),hour)
   await wait(450)
   await page.waitForFunction('film.meshSeqRef.current===film.meshShownRef.current && film.insideSeqRef.current===film.insideShownRef.current',{timeout:120000,polling:250})
   await run(()=>film.sky());await wait(600)
 }
 console.log('start',tag,await run(()=>[ref.current.getMap().getCanvas().width,film.envRef.current.sun.elevation,film.meshShownRef.current]))
 let skip=true
 for(let n=start;n<end;n++){
  const t=n/30,k=path+tag+n.toString().padStart(4,'0')
  if(!force&&fs.existsSync(k+'.jpg')&&fs.existsSync(k+'.json'))continue
  const a=find(t)
  if(shots.some(s=>s.a===t)||skip){
   await shoot('work/warmup',a,970,480)
   skip=false
  }
  await shoot(k,a,0,0,.99)
  const mat=await run(()=>Array.from(film.extrasRef.current.matrix))
  fs.writeFileSync(k+'.json',JSON.stringify(mat))
  if(n%30===0)console.log(n,t,new Date().toLocaleTimeString(),fs.statSync(k+'.jpg').size)
 }
}
