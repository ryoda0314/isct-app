// Only the next map draw and the preceding batch's write may overlap.
// One outstanding write, one active capture. The file order stays serial.
module.exports=async function record({count,stride,config,consume,single,draw,stop,hold,check,metrics}){
 await consume(await single(0))
 let cursor=1,queued=null
 while(cursor<count){
  if(hold())throw Error('Capture paused')
  // Keep this batch immutable. The progress plate is updated by consume,
  // and the single-shot fallback doesn't share it until the drain ends.
  const commit=queued?consume(queued):Promise.resolve()
  queued=null
  if(draw){
   const take=Math.min(config.size,count-cursor)
   const t=Date.now()
   const [exposure,written]=await Promise.allSettled([draw(cursor,take),commit])
   if(written.status==='rejected')throw written.reason
   check(cursor)
   let batch=[]
   if(exposure.status==='fulfilled'){
    const {pictures,stats}=exposure.value
    batch=pictures
    metrics.tileWaits+=stats.waiting||0
    metrics.captureMs+=stats.ms||0
    metrics.wallMs+=Date.now()-t
   }else{
    metrics.retries++
    stop(exposure.reason)
    draw=null
   }
   if(batch.length>take)throw Error('Too many exposures')
   metrics.blocks++
   metrics.block+=batch.length
   const start=cursor
   cursor+=batch.length
   if(batch.length===take){
    queued=batch
    continue
   }
   metrics.pending++
   if(batch.length){
    await consume(batch)
    check(start+batch.length)
   }
  }else await commit
  // A pending tile or lost local connection is handled at this same
  // frame. There is no extrapolation or skip to make up elapsed time.
  if(cursor<count){
   await consume(await single(cursor*stride))
   cursor++
  }
 }
 if(queued)await consume(queued)
 check(count)
}
