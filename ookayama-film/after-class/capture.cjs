const fs=require('fs')
module.exports=async({run,page,wait},j)=>{
 const start=Date.now()
 if(!j.skipScript){
  for(const path of ['optics.js','shoot.js'])await page.addScriptTag({path})
 }
 if(j.views){
  for(let [name,a,glass={},sec,approach] of j.views){
   const x=await run(s=>storyFrame(s),{a,glass,sec,approach,hold:j.ms??550,w:j.px||960})
   fs.writeFileSync('preview/'+name+'.jpg',Buffer.from(x,'base64'))
  }
 }
 if(j.expose){
  for(const path of ['./timeline.cjs','./pickups.cjs'])delete require.cache[require.resolve(path)]
  return require("./pickups.cjs")({run,page,wait},j)
 }
 if(!j.batch)return
 for(const path of ['./afternoon.cjs','./reel.cjs','./timeline.cjs'])if(fs.existsSync(path))delete require.cache[require.resolve(path)]
 const {frame,tracks,FPS}=require('./timeline.cjs')
 delete require.cache[require.resolve('./staging.cjs')]
 const {slate}=require('./staging.cjs')
 const first=Math.round(j.batch[0]*FPS),last=Math.round(j.batch[1]*FPS),step=j.stride||1
 let prev='',n=0
 const list=j.list?.map(t=>Math.round(t*FPS))??Array.from({length:Math.ceil((last-first)/step)},(_,i)=>first+i*step)
 for(const i of list){
  if(fs.existsSync('work/pause')){fs.unlinkSync('work/pause');console.log('paused');break}
  const time=(i+(j.half?.5:0))/FPS
  if(j.skipHero&&slate(time))continue
  const spec=(j.plate?slate:frame)(time)
  const no=(j.prefix??'x')+(i<0?'P':'')+String(Math.abs(i)).padStart(5,'0')
  if(!spec||spec.recital||spec.skip||(!j.preview&&fs.existsSync('work/rushes/'+no+'.json')&&!j.force))continue
  const fresh=spec.id!==prev;prev=spec.id
  if(fresh&&!j.preview){
   await run(s=>storyFrame(s),{...spec,w:288,hold:860})
    await page.waitForFunction('film.extrasRef.current && !film.extrasRef.current.materialsPending',{polling:180,timeout:240000})
  }
  if(j.preview){
   const jpg=await run(s=>storyFrame(s),{...spec,w:j.px??768,hold:fresh?(j.ms??760):j.delay??135})
   fs.writeFileSync('preview/'+no+'.jpg',Buffer.from(jpg,'base64'))
  }else{
   const mat=await run(s=>storyFrame(s),{...spec,filename:no,w:j.px??0,hold:fresh?175:0,quality:j.quality??.985})
   fs.writeFileSync('work/rushes/'+no+'.json',JSON.stringify(mat))
  }
  n++
  if(n%60===0||fresh)console.log('frame',no,spec.id,Math.round(1000*n/(Date.now()-start)*10)/10,'fps',new Date().toLocaleTimeString())
 }
}
