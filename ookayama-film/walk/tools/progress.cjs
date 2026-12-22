// Local progress view for the owner of the map. It only reads camera
// receipts, approved previews and frames that were already captured.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp')
const root=path.resolve(__dirname,'..')
const loc=k=>path.join(root,k)
const json=k=>JSON.parse(fs.readFileSync(loc(k),'utf8'))
const route=require('./route.cjs')
const {get}=require('./edit.cjs')
const good=k=>fs.existsSync(loc(k))
const time=d=>d.toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false})
function list(){
 const cards=[]
 for(const {id} of route){
  const c=get(id),receipt='work/takes/'+c.key+'.json'
  const complete=good(receipt)&&good('work/takes/'+c.key+'.mp4')&&json(receipt).validated&&json(receipt).n===c.frames
  const ready=complete&&good('work/segments/'+id+'.json')&&good('work/segments/'+id+'.mp4')&&good('work/segments/'+id+'-720.mp4')
    &&json('work/segments/'+id+'.json').key===c.key
    &&fs.statSync(loc('work/segments/'+id+'.mp4')).mtimeMs>=fs.statSync(loc('work/takes/'+c.key+'.mp4')).mtimeMs
  cards.push({id,title:id==='daybreak'?'桜と時計塔':c.title,n:c.frames,k:c.key,markers:c.markers,area:c.area,complete,ready})
 }
 return cards
}
async function render({id='',n=0,jpg,approved=false,status='撮影中'}={}){
 const rows=list()
 let row=rows.find(x=>x.k===id)
 // A replacement take can be screened before it becomes the approved
 // route. Retain the previous version's total until the new one passes.
 if(id&&!row){
  const prior=rows.find(r=>r.complete&&id.startsWith(r.id+'_'))
  if(!prior)return
  row=prior
 }
 if(row?.complete&&n<row.n&&!approved)status='撮り直し中'
 if(!jpg)jpg=fs.readFileSync(loc('work/plates/jw_take.jpg'))
 const photo='data:image/jpeg;base64,'+(await sharp(jpg).resize({width:1184,withoutEnlargement:true}).jpeg({quality:90,chromaSubsampling:'4:4:4'}).toBuffer()).toString('base64')
 const total=rows.reduce((a,c)=>a+c.n,0)
 const done=rows.filter(c=>c.complete).length,developed=rows.filter(c=>c.ready).length
 const taken=rows.reduce((a,c)=>a+(c.complete?c.n:c===row?n:0),0)
 const previews=approved?[
  [
    "寄り道日和.html",
    "全編を地図と見る",
    "29分55秒"
  ],
  [
    "5分版.html",
    "5分版を地図と見る",
    "5分"
  ],
  [
    "preview/36-Walk-Map.html",
    "散歩地図から選ぶ",
    "32場面"
  ],
  [
    "Walk-Guide.jpg",
    "写真のしおり",
    "全32場面"
  ],
  [
    "Ookayama-Campus-Walk.mp4",
    "本編の映像",
    "1440p"
  ],
  [
    "Ookayama-Five-Minutes.mp4",
    "5分版の映像",
    "1440p"
  ],
  [
    "Ookayama-Campus-Walk-Screening.zip",
    "持ち運び用",
    "ZIP"
  ],
  [
    "Ookayama-Soundtrack.m4a",
    "映画の音楽",
    "全30曲"
  ],
  [
    "preview/05-From-The-Train.html",
    "駅だけを見る",
    "44秒"
  ],
  [
    "../after-class/index.html",
    "物語編　つづきは、大岡山で。",
    "3分22秒"
  ],
  ["上映について.txt","上映方法とクレジット","作品情報"],
  ...good("work/qa/上映ファイルの検査記録.txt")?[["work/qa/上映ファイルの検査記録.txt","映像・音声・再生の検査","4本"]]:[]
]:json('tools/previews.json').filter(x=>good(x[0]))
 if(approved && (developed!==rows.length||previews.some(([k])=>!good(k))))throw Error('Screening files incomplete')
 const stop=row?.markers.filter(([t])=>t<=n/60).at(-1)?.[1]
 const state={id:row?.id,k:id,n,total,taken,done,developed,photo,stop,title:row?.title,area:row?.area,date:time(new Date()),rows,previews,status,approved}
 const tmp=loc('work/progress-'+process.pid+'.tmp')
 fs.writeFileSync(tmp,'showRoll('+JSON.stringify(state)+')')
 fs.renameSync(tmp,loc('work/progress.js'))
}
async function update(args){
 try{await render(args)}catch(err){console.warn('progress unavailable',err.message)}
}
module.exports=update
if(require.main===module){
 const [id,mode]=process.argv.slice(2)
 const row=list().find(q=>q.id===id)
 if(!row)throw Error(id)
 const m=fs.readFileSync(loc('work/takes/'+row.k+'.txt'),'utf8').match(/^frame=\d+/gm)||[]
 const n=Math.min(row.n,+(m.at(-1)||'frame=0').split('=')[1])
 const options={id:row.k,n}
 if(mode==='final'||mode==='develop'){
  options.approved=mode==='final'
  options.status=options.approved?'完成':'上映用の仕上げ'
  options.jpg=fs.readFileSync(loc(options.approved?'Ookayama-Campus-Walk.jpg':'work/takes/'+row.k+'-'+(row.n-1)+'.jpg'))
 }else if(row.complete){
  options.status='撮影済み'
  options.jpg=fs.readFileSync(loc('work/takes/'+row.k+'-'+(row.n-1)+'.jpg'))
 }
 render(options).then(()=>console.log(row.id,n,options.status||'撮影中')).catch(e=>{console.error(e);process.exitCode=1})
}
