const assert=require('node:assert/strict')
const record=require('./buffer.cjs')
const tick=()=>new Promise(resolve=>setImmediate(resolve))
async function test(count,size,waitAt,lostAt,legacy=false){
 const list=[],stored=[]
 let busy=0,drawing=0
 const metrics={tileWaits:0,captureMs:0,wallMs:0,blocks:0,block:0,pending:0,retries:0}
 const single=async i=>{assert.equal(busy,0);assert.equal(drawing,0);list.push(i);await tick();return [i]}
 const consume=async a=>{
  assert.equal(busy++,0)
  for(const k of a){assert.equal(k,stored.length);stored.push(k);await tick()}
  busy--
 }
 const draw=async(start,n)=>{
  assert.equal(drawing++,0)
  const pictures=[]
  try{
   for(let k=start;k<start+n;k++){
    if(k===waitAt)break
    if(k===lostAt)throw Error('local')
    await tick();pictures.push(k)
   }
   return {pictures,stats:{waiting:1,ms:3}}
  }finally{drawing--}
 }
 await record({count,stride:1,config:{size},consume,single,draw:legacy?null:draw,
  stop:e=>assert.equal(e.message,'local'),hold:()=>false,check:i=>assert.equal(stored.length,i),metrics})
 assert.deepEqual(stored,Array.from({length:count},(_,i)=>i))
 assert.equal(metrics.block+list.length,count)
 if(waitAt>0&&waitAt<count)assert.ok(list.includes(waitAt))
 if(lostAt>0&&lostAt<count)assert.ok(list.includes(lostAt))
}
async function main(){
 for(const n of [1,2,16,17,18,37,99,1182]){
  for(const k of [1,3,8,16]){
   for(const pair of [[-1,-1],[1,-1],[2,4],[16,23],[18,46],[n-1,-1],[-1,1]])await test(n,k,...pair)
  }
  await test(n,5,-1,-1,true)
 }
 // A capture may time out after any number of exposures inside a
 // sixteen-frame batch. Restart with the first uncommitted frame.
 for(let k=481;k<=496;k++)await test(2640,16,-1,k)
 console.log('248 ordered roll tests, including partial batches, fallback and final frame')
}
main().catch(e=>{console.error(e);process.exitCode=1})
