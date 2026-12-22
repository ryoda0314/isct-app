// Check the projection and sensor stream before using direct redraws.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),sharp=require('sharp')
process.chdir(path.join(__dirname,'..'))
const root='work/qa/clock/'
const read=p=>fs.readFileSync(root+p+'.jpg')
const check=async (left,right)=>{
 if(left.equals(right))return [0,0,0]
 const [a,b]=await Promise.all([left,right].map(q=>sharp(q).removeAlpha().raw().toBuffer()))
 assert.equal(a.length,b.length)
 let sum=0,top=0,bad=0
 for(let j=0;j<a.length;j++){
  const d=Math.abs(a[j]-b[j])
  sum+=d;top=Math.max(top,d)
  if(d>8)bad++
 }
 return [+(sum/a.length).toFixed(5),top,+(bad/a.length).toFixed(6)]
}
async function main(chapter,count){
 const parallel=process.env.SENSOR==='worker'
 const paths=parallel?['basic','burst','thread','parallel']:['basic','burst','confirm','disk']
 const result=[],human={}
 for(let idx=0;idx<count;idx++){
  const cache={}
  for(const tag of paths){
   const p=chapter+'-'+tag+'-'+idx
   const v=read(p)
   const {width,height}=await sharp(v).metadata()
   assert.equal(width,2560);assert.equal(height,1440)
   cache[tag]=v
  }
  const row={}
  for(const [k,u] of (parallel?[['basic','burst'],['thread','basic'],['parallel','basic']]:[['basic','disk'],['burst','disk'],['confirm','burst']])){
   const q=await check(cache[k],cache[u])
   row[k]=q
   if(!human[k])human[k]=[...q,0]
   for(let i=0;i<3;i++)human[k][i]=Math.max(human[k][i],q[i])
   if(!q[1])human[k][3]++
  }
  result.push(row)
 }
 console.log(chapter,count,'(max MAE, max difference, >8 share, identical)',human)
 fs.writeFileSync(root+chapter+(parallel?'-thread':'')+'.json',JSON.stringify({chapter,result,human},null,2))
}
async function test(){
 if(process.argv.length>2)for(const a of process.argv.slice(2)){
  const [chapter,n]=a.split('=')
  await main(chapter,Number(n))
 }
 else {
  const ctx={page:{url:()=> 'http://127.0.0.1:3000/',addScriptTag:async({content})=>{new (require('node:vm').Script)(content)}}}
  const t=await require('./transport.cjs').transport(ctx)
  t.close()
  console.log('sensor hooks OK')
 }
}
test().catch(e=>{console.error(e);process.exit(1)})
