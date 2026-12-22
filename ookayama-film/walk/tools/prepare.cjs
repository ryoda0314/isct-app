// Make an explicit shot list for the offline camera runner. Never replace
// a complete roll or an artist's updated survey. No machine-specific flags.
const fs=require('node:fs'),path=require('node:path')
process.chdir(path.join(__dirname,'..'))
for(const p of ['preview','work','work/plates','work/qa','work/takes','work/letters','work/mix','work/music'])fs.mkdirSync(p,{recursive:true})
for(const p of ['stops.json','sources.json'])if(!fs.existsSync('work/'+p))fs.copyFileSync('reference/'+p,'work/'+p,fs.constants.COPYFILE_EXCL)
const all=require('./route.cjs'),{get}=require('./edit.cjs')
const requested=process.argv.slice(2)
const list=requested.length?requested:all.map(c=>c.id)
const orders=list.map(id=>{
 if(!all.some(c=>c.id===id))throw Error('Not a programme location '+id)
 const q=get(id)
 if(!(q.time>0&&q.time<24))throw Error('Check lighting '+id)
 return {w:2560,render:true,journey:true,light:q.time,roll:id}
})
fs.writeFileSync('work/shot-list.json',JSON.stringify(orders,null,2))
console.log(orders.length,'camera rolls','work/shot-list.json')
