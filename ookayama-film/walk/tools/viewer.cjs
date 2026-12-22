// Build an offline screening copy. The video remains a normal MP4 next to
// the HTML. All drawings and frame grabs travel inside the single page.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
const {frame}=require('./locomotion.cjs'),{get}=require('./edit.cjs'),route=require('./route.cjs')
const root=path.resolve(__dirname,'..')
process.chdir(root)
const ff=execFileSync('python',['-c','import imageio_ffmpeg as m;print(m.get_ffmpeg_exe())'],{encoding:'utf8'}).trim()
const read=k=>fs.readFileSync(k,'utf8'),json=k=>JSON.parse(read(k))
const platform=['stnb1-p34','stnb1-p12'],concourse=['stn1fp-paid','stn1fu-free']
const levels={
 daybreak:[[0,'上空']],
 arrival:[[0,'車内',...platform],[3.083,'ホーム',...platform],[10.24,'階段',...platform],[23.24,'改札階',...concourse],[40.92,'地上']],
 kuramae:[[0,'広場'],[20.597,'1F','kura-a-1f','kura-b-1f']],
 plaza:[[0,'2F','taki-int-2f'],[30.141,'1F','taki-int-1f'],[62.977,'B1F','taki-int-b1'],[106.59,'B2F','taki-int-b2']],
 library:[[0,'2F','lib-int-2f'],[21.92,'1F','lib-int-1f'],[42.951,'B1F','lib-int-b1'],[107.992,'B2F','lib-int-b2']],
 auditorium:[[0,'前庭'],[11.424,'ロビー','k70-int-1f'],[19.43,'客席','k70-int-hall','k70-int-hall-rear'],[42.29,'舞台','k70-int-hall']],
 honkan:[[0,'並木道'],[43.37,'1F','hon-int-1f-ent','hon-int-1f']],
 classrooms:[[0,'講義棟','hon-lect-int']],
 dining:[[0,'B1F','hon-int-b1']],
 window:[[0,'1F','s4-7e-1f']],
 links:[[0,'3階・連絡橋','w7-3f'],[13.3,'屋外'],[31.67,'3階・連絡橋','w4-3f','wl1-3f-lobby']],
 west:[[0,'連絡橋'],[27.76,'大階段'],[49.72,'屋外'],[65.34,'通り抜け']],
 nine:[[0,'屋外'],[21.92,'東階段'],[40.04,'2F','w9-2f']],
 terrace:[[0,'2F','w5-2f-floor'],[34.93,'東デッキ']],
 field:[[0,'グラウンド'],[43.625,'連絡通路'],[62.405,'北地区']],
 labs:[[0,'北地区'],[36.931,'ピロティ'],[44.675,'実験棟前']],
 pond:[[0,'北地区'],[17.37,'池のほとり']],
 north:[[0,'坂の上'],[32.376,'線路沿い']],
 green:[[0,'緑道']],
 school:[[0,'アリーナ前'],[13.712,'中庭']],
 dusk:[[0,'広場'],[21.806,'大階段'],[35.82,'屋上庭園']],
 skyway:[[0,'2F','kura-b-2f','kura-a-2f'],[14.561,'渡り廊下','kura-a-2f','kura-b-2f'],[31.107,'デッキ']],
 home:[[0,'3・4番線',...platform],[17.104,'車内',...platform],[30.75,'発車',...platform]]
}
function still(src,t,w,q=3){
 const p='work/letters/thumb-'+path.parse(src).name+'-'+w+'-'+Math.round(t*60)+'.jpg'
 if(!fs.existsSync(p)||fs.statSync(p).mtimeMs<fs.statSync(src).mtimeMs){
  execFileSync(ff,['-v','error','-nostdin','-y','-threads','4','-ss',t.toFixed(6),'-i',src,'-vframes','1','-vf','scale='+w+':-2:flags=lanczos:out_color_matrix=bt601:in_color_matrix=bt709:out_range=pc,format=yuvj444p','-q:v',String(q),p],{windowsHide:true})
 }
 return 'data:image/jpeg;base64,'+fs.readFileSync(p).toString('base64')
}
// Photos for the programme and selector, in the original camera roll.
// The five-minute edition can start well into the long take.
function guideTime(c,offset=0){
 const featured={south:41.1,window:5.5,field:1.58,dusk:44.472}
 const t=featured[c.id]??c.thumb
 if(t*60<offset||t*60>=offset+c.frames)throw Error('Photo outside shot '+c.id)
 return t
}
function writeViewer(){
 const [stem,...requested]=process.argv.slice(2)
 const portable=stem==='portable'||stem==='pocket',short=stem==='five'||stem==='pocket'||requested.includes('--short')
 const preview=stem&&stem!=='release'&&stem!=='five'&&!portable
 const subs=short?require('./trailer.cjs')():null
 const ids=preview?requested.filter(k=>k!=='--short'):(subs||route).map(t=>t.id)
 const movie=short?'Ookayama-Five-Minutes':'Ookayama-Campus-Walk'
 const title='寄り道日和。',lite=(preview?stem:movie+'-720p')+'.mp4',full=preview||portable?null:movie+'.mp4'
 const dest=preview?'preview/':portable?'work/share/':'',file=dest+(preview?stem:short?'5分版':'寄り道日和')+'.html'
 if(dest)fs.mkdirSync(dest,{recursive:true})
 const cc=[],floors={},library=json('work/floors.json')
 let frames=0
 for(const id of ids){
  let c=get(id),floorsHere=levels[id]||[[0,'屋外']]
  const log=json('work/takes/'+c.key+'.json')
  if(c.frames!==log.n||!log.validated||log.rate!==60||!fs.existsSync('work/segments/'+id+'.json'))throw Error('Roll incomplete '+id)
  if(id==='daybreak'){c.title='大岡山の朝';c.desc='桜の枝越しに、本館の時計塔が見えてきます。';c.markers=[[0,'桜の木の上から'],[5.46,'本館の時計塔']]}
  const sub=subs?.find(k=>k.id===id),offset=sub?.offset||0
  if(short){
   if(!sub||!fs.existsSync('work/trailer/'+id+'.json'))throw Error('Missing short edition '+id)
   ;[c,floorsHere]=require('./short-details.cjs')(c,floorsHere,sub)
  }
  const shot=log.shot,track=[]
  let lastPoint=null,length=0
  for(let i=0;i<c.frames+14;i+=15){
   const [x,y,h,b]=frame(shot,offset+Math.min(i,c.frames-1)).a
   if(lastPoint)length+=Math.hypot(x-lastPoint[0],y-lastPoint[1])
   lastPoint=[x,y]
   track.push([Math.round(x*100),Math.round(y*100),Math.round(h*100),Math.round(b*10)])
  }
  const thumb=still('work/takes/'+c.key+'.mp4',guideTime(c,offset),512)
  for(const [,n,...keys] of floorsHere)for(const k of keys){
   if(!library[k])throw Error('Unknown floor '+k)
   floors[k]=library[k]
  }
  const time=(shot.sec??(c.time||9)*3600)+offset/60
  cc.push({id,title:c.title,group:c.area,en:c.en,n:c.n,first:frames,frames:c.frames,time,desc:c.desc,markers:c.markers,thumb,levels:floorsHere,length:Math.round(length),track})
  frames+=c.frames
 }
 const poster=still('work/segments/'+ids[0]+'-720.mp4',get(ids[0]).thumb,1280,2)
 const data={title,lite,full,frames,cc,poster,atlas:json('work/atlas.json'),floors,preview:!!preview,short:!!short}
 if(!preview){
  const guide=json('work/qa/map-anchors.json')
  if(guide.anchors.length!==route.length*2||guide.anchors.slice(0,route.length).some((a,i)=>a.id!==route[i].id))throw Error('Prepare the complete overview map')
  data.guide={...guide,src:'data:image/jpeg;base64,'+fs.readFileSync('Walk-Map.jpg').toString('base64')}
 }
 let src=read('tools/player.html')
 if(short)src=src.replaceAll('キャンパス散歩編','キャンパス散歩編　5分版')
 if(!preview){
  const link=short?'<a class="action other" href="寄り道日和.html">全編</a>':'<a class="action other" href="5分版.html">5分版</a>'
  src=src.replace('<button id="mapToggle"',link+'<button id="mapToggle"')
 }
 for(const [key,body] of Object.entries({style:read('tools/paper.css')+'\n'+read('tools/index-map.css')+'\n'+read('tools/start-control.css'),data:JSON.stringify(data).replaceAll('<','\\u003c'),map:read('tools/map.js'),app:read('tools/player.js')+'\n'+read('tools/index-map.js')+'\n'+read('tools/start-control.js')})){
  const mark='{{'+key+'}}'
  if(!src.includes(mark))throw Error('Missing '+mark)
  src=src.replace(mark,()=>body)
 }
 fs.writeFileSync(file,src)
 console.log(file,cc.length,frames+' frames',Math.round(fs.statSync(file).size/1024)+' KB')
}
if(require.main===module)writeViewer()
module.exports={still,levels,guideTime}
