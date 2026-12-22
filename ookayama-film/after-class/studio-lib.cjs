const fs=require("fs")
module.exports=async function studio({page,run,shoot,wait}){
 const positions=await run(()=>positions())
 const local=(name)=>positions.find(a=>a&&a[0]===name)?.slice(2,8)
 const info=await run(()=>{
  const T=film.trainsRef.current?.prep
  const doors=film.doorsRef.current.list.map((d,i)=>[i,d.a,d.b,d.z0,d.z1,d.motif,!!d.gate])
  return {doors,trains:T?.routes.slice(0,4).map(x=>[x.key,x.stops]),service:T?.days.weekday.filter(r=>r[1]>470&&r[1]<540).map(r=>[...r,T.patterns[r[0]]]),places:positions()}
 })
 fs.writeFileSync('work/info.json',JSON.stringify(info,null,1))
 await run(()=>{window.storySec=8*3600+15*60;window.storyT=0})
 async function setScene(t){
   console.log('lighting',t)
   await run(t=>{window.storySec=null;timedate(t)},t)
   await wait(450)
   await page.waitForFunction('film.meshSeqRef.current===film.meshShownRef.current && film.insideSeqRef.current===film.insideShownRef.current',{timeout:180000,polling:250})
   await run(()=>film.sky())
   await wait(750)
 }
 async function still(job){
   let {p,name,w,ms,sec}=job
   if(typeof p==='string')p=local(p)
   if(!p)throw Error('position missing '+name)
   if(sec)await run(s=>window.storySec=s,sec)
   await shoot('preview/'+name,p,ms??510,w||848,.94)
 }
 async function job(j){
  if(j.light)await setScene(j.light)
  if(j.w&&page.viewport().width!==j.w){
   await page.setViewport({width:j.w,height:Math.round(j.w*9/16),deviceScaleFactor:1});await wait(620)
  }
  if(j.stills)for(const s of j.stills)await still(Array.isArray(s)?{name:s[0],p:s[1],sec:s[2],ms:s[3]}:s)
  if(j.render){
   delete require.cache[require.resolve('./record.cjs')]
   await require('./record.cjs')({run,page,shoot,wait,positions},j)
  }
 }
 const order=process.argv.indexOf('--order')
 if(order>=0){
   const entries=JSON.parse(fs.readFileSync(process.argv[order+1],'utf8'))
   for(const j of entries){if(j.wait)await wait(j.wait);if(j.render)await job(j)}
   return
 }
 if(process.argv.includes('--half')){for(const j of require('./half-orders.json'))await job(j);return}
 if(process.argv.includes('--film')){for(const j of require('./film-orders.json'))await job(j);return}
 fs.mkdirSync('work/orders',{recursive:true})
 console.log('studio open')
 for(;;){
  const file=fs.readdirSync('work/orders').filter(x=>x.endsWith('.json')).sort()[0]
  if(!file){await wait(290);continue}
  const path='work/orders/'+file
  const j=JSON.parse(fs.readFileSync(path))
  try{
   console.log('begin',file,new Date().toLocaleTimeString())
   if(j.quit){fs.renameSync(path,path+'.done');break}
   await job(j)
   console.log('complete',file,new Date().toLocaleTimeString())
   fs.renameSync(path,path+'.done')
  }catch(e){console.error(file,e.stack);fs.renameSync(path,path+'.error')}
 }
}
