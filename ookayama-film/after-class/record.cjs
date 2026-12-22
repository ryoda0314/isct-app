const fs=require('fs')
module.exports=async(ctx,j)=>{
 const {page,run}=ctx
 if(j.journey){
  for(const file of Object.keys(require.cache))if(file.includes(require('node:path').resolve('../walk')+require('node:path').sep))delete require.cache[file]
  return require('../walk/tools/take.cjs')(ctx,j)
 }
 if(j.bench){delete require.cache[require.resolve('./time-test.cjs')];return require('./time-test.cjs')(ctx,j)}
 if(j.script){
  for(const path of j.script)await page.addScriptTag({path})
 }
 if(j.scriptOnly)return
 if(j.trace){
  delete require.cache[require.resolve('./trace.cjs')]
  return require('./trace.cjs')(ctx,j)
 }
 if(j.inspect){
  delete require.cache[require.resolve('./inspect.cjs')]
  return require('./inspect.cjs')(ctx,j)
 }
 delete require.cache[require.resolve('./capture.cjs')]
 return require('./capture.cjs')(ctx,j)
}
