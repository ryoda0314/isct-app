// Collect two adjacent 60 Hz phases after the correct floor and street tiles
// have resolved. Give the descent through the moving foreground a short shutter.
const fs=require('node:fs')
const {frame,smooth}=require('./timeline.cjs')
module.exports=async({run,page,wait},j)=>{
 await page.addScriptTag({path:'exposure.js'})
 let first=true
 const begin=Date.now()
 for(let i=j.expose[0]*2;i<j.expose[1]*2;i++){
   const t=i/60,u=Math.floor(i/2)
   const name=(j.prefix||'uw')[i%2]+String(u).padStart(5,'0')
   const path='work/rushes/'+name
   if(!j.force&&fs.existsSync(path+'.json'))continue
   const spec=frame(t)
   if(first){
    await run(s=>storyFrame(s),{...spec,w:256,hold:1150})
    await wait(j.settle??3700)
    // On a cold shader cache the map first draws flat base materials.
    // Do not expose this transient view, even after a long tile warm-up.
    await page.waitForFunction('film.extrasRef.current && !film.extrasRef.current.materialsPending',{polling:180,timeout:240000})
    await run(s=>storyFrame(s),{...spec,w:256,hold:360})
    await page.waitForFunction('film.extrasRef.current && !film.extrasRef.current.materialsPending',{polling:180,timeout:240000})
    first=false
   }
   const a=j.shutter?smooth((i/2-1256)/17)*smooth((1296-i/2)/5):0
   const length=.0072*a
   const samples=!a?1:a<.22?3:a<.7?5:i/2>=1280&&i/2<=1289?11:7
   let mat
   for(let sub=0;sub<samples;sub++){
    const tau=t+((sub+.5)/samples-.5)*length
    const k=frame(tau)
    if(k.id!==spec.id)throw Error('Shutter across cut')
    const r=await run(s=>storyFrame(s),{...k,w:0,hold:0,quality:.985,filename:name,stack:samples>1?[sub,samples]:null})
    if(sub===Math.floor(samples/2))mat=r
   }
   fs.writeFileSync(path+'.json',JSON.stringify(mat))
   if(i%10===0||i===2*j.expose[0])console.log(name,spec.id,'samples',samples,'elapsed',((Date.now()-begin)/1000).toFixed(1))
 }
}

