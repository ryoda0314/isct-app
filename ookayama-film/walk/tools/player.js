const by=id=>document.getElementById(id)
const film=by('film'),areas=reel.cc,routeMap=new RouteMap()
let chosen=0,active=-1,marker=-1,sec=-1,animation=0,byUser=0,swapping=false
let preparation=null
const serial=v=>String(v).padStart(2,'0')
const minute=t=>serial(Math.floor(t/60))+':'+serial(Math.floor(t)%60)
const create=(name,cls,text)=>{const el=document.createElement(name);if(cls)el.className=cls;if(text)el.textContent=text;return el}
const on=(e,attr,v)=>e.setAttribute('aria-'+attr,String(v))
const filterFor=c=>{
 if(['arrival','square','kuramae'].includes(c.id))return '駅と街'
 if(['daybreak','plaza','honkan','library','auditorium','classrooms','entrance','dining'].includes(c.id))return '大岡山'
 if(c.group==='石川台')return '石川台'
 if(c.group==='西地区'||['field','west','terrace'].includes(c.id))return '西地区'
 if(c.group==='北地区'||c.group==='緑が丘')return c.group
 if(['home','dusk','skyway'].includes(c.id))return '帰り道'
 return '東・南地区'
}
const cardEls=areas.map((c,i)=>{
 const q=create('button','card'),t=create('span','thumb'),img=new Image()
 img.src=c.thumb;img.alt='';img.loading='lazy';img.width=512;img.height=288
 t.append(img,create('time','',minute(Math.round(c.frames/60))))
 const label=create('strong')
 label.append(create('i','',serial(c.n)),document.createTextNode(c.title))
 q.append(t,label,create('small','',minute(c.first/60)+'  から　／　'+c.group))
 q.onclick=()=>jumpTo(c.first/60,true)
 q.dataset.group=filterFor(c)
 by('cards').append(q)
 return q
})
const tags=Array.from(new Set(areas.map(filterFor)))
if(tags.length>1){
 for(const group of ['すべて',...tags]){
  const b=create('button','',group)
  on(b,'pressed',group==='すべて')
  b.onclick=()=>{
   for(const el of by('filters').children)on(el,'pressed',el===b)
   cardEls.forEach(el=>el.hidden=group!=='すべて'&&el.dataset.group!==group)
  }
  by('filters').append(b)
 }
}
by('summary').textContent='Ookayama   /   '+areas.length+(areas.length===1?' stop':' stops')
const tenths=Math.round(reel.frames/6)
by('total').textContent=minute(tenths/10)+(tenths%10?'.'+tenths%10:'')
by('back').onclick=()=>jumpTo(areas[Math.max(0,chosen-1)].first/60)
by('nextButton').onclick=()=>jumpTo(areas[Math.min(chosen+1,areas.length-1)].first/60)
by('mapToggle').onclick=()=>{
 const hide=!by('side').hidden
 by('side').hidden=hide
 on(by('mapToggle'),'pressed',!hide)
 by('screen').classList.toggle('wide',hide)
 routeMap.key=''
 refresh()
}
by('stops').onwheel=()=>byUser=performance.now()+5600
by('stops').ontouchstart=by('stops').onwheel
function locationInfo(n){
 const c=areas[n]
 chosen=n;active=n;marker=-1;byUser=0
 by('name').textContent=c.title
 by('serial').textContent=serial(c.n)
 by('caption').textContent=c.desc
 if(reel.short&&!reel.preview){
  const link=by('longScene')
  link.hidden=false
  link.href='寄り道日和.html#scene='+encodeURIComponent(c.id)
  link.setAttribute('aria-label',c.title+'を全編の場面の最初から見る')
 }
 by('back').disabled=n===0;by('nextButton').disabled=n===areas.length-1
 cardEls.forEach((q,i)=>on(q,'current',n===i))
 const s=by('stops');s.replaceChildren()
 for(const [t,label] of c.markers){
  const btn=create('button','stop')
  btn.append(create('span','',label),create('time','',minute(c.first/60+t)))
  btn.onclick=()=>jumpTo(c.first/60+t,false)
  s.append(btn)
 }
 s.scrollTop=0
}
function refresh(now=film.currentTime||0){
 if(preparation)return
 const i=Math.min(reel.frames-1,Math.max(0,Math.floor(now*60+.006)))
 const idx=areas.findLastIndex(c=>c.first<=i)
 if(idx<0)return
 if(idx!==active)locationInfo(idx)
 const c=areas[idx],dt=Math.max(0,now-c.first/60)
 const m=Math.max(0,c.markers.findLastIndex(([u])=>u<=dt+.00025))
 if(m!==marker){
  marker=m
  const box=by('stops'),b=box.children[m]
  by('count').textContent=serial(m+1)+' / '+serial(box.childElementCount)
  Array.from(box.children).forEach((x,n)=>on(x,'current',m===n))
  if(performance.now()>=byUser&&b){
   const y=b.getBoundingClientRect().top-box.getBoundingClientRect().top
   if(y<0||y+b.offsetHeight>box.clientHeight){
    const lead=b.previousElementSibling?.offsetHeight||0
    box.scrollTop+=y-(box.clientHeight>=lead+b.offsetHeight?lead:0)
   }
  }
 }
 if(sec!==Math.floor(now)){sec=Math.floor(now);by('elapsed').textContent=minute(now)}
 routeMap.draw(c,dt)
}
function play(){film.play().catch(e=>{if(e.name!=='AbortError'&&e.name!=='NotAllowedError')by('notice').hidden=false})}
function jumpTo(t,bring=false){
 preparation?.cancel()
 const sec=Math.max(0,Math.min(t,reel.frames/60-.05))
 film.currentTime=sec;refresh(sec);play()
 if(bring&&by('screen').getBoundingClientRect().top<0)window.scrollTo({top:0})
}
// Draw the pointer only when a new video frame is presented. A faster
// monitor or the native timeupdate event should not double the work.
const mediaClock=typeof film.requestVideoFrameCallback==='function'
function cancelClock(){
 if(animation){
  if(mediaClock)film.cancelVideoFrameCallback(animation)
  else cancelAnimationFrame(animation)
 }
 animation=0
}
function schedule(){
 if(!preparation&&!animation&&!film.paused&&!film.ended){
  animation=mediaClock?film.requestVideoFrameCallback(tick):requestAnimationFrame(tick)
 }
}
function tick(_,meta){
 animation=0
 if(!film.seeking&&!film.paused)refresh(meta?.mediaTime??film.currentTime)
 schedule()
}
for(const e of ['play','playing'])film.addEventListener(e,schedule)
for(const e of ['pause','ended','emptied'])film.addEventListener(e,()=>{cancelClock();refresh()})
for(const e of ['loadedmetadata','seeking','seeked'])film.addEventListener(e,()=>refresh())
film.addEventListener('timeupdate',()=>{if(film.paused||document.hidden)refresh()})
const quality=by('quality')
quality.value=reel.full?'full':'lite';by('choose').hidden=!reel.full
const notice=by('notice')
let restore=null
function changeQuality(q){
 preparation?.cancel()
 restore=restore||{position:film.currentTime,playing:!film.paused}
 quality.value=q
 film.src=reel[q];film.load()
}
quality.onchange=()=>changeQuality(quality.value)
film.addEventListener('loadedmetadata',()=>{
 if(restore){
  film.currentTime=restore.position
  if(restore.playing)play()
  restore=null
 }
 notice.hidden=true
})
film.addEventListener('error',()=>{
 if(quality.value==='full'){
  changeQuality('lite')
 }else{
  notice.textContent='同じフォルダーに「'+reel.lite+'」を置いて開いてください。ZIP版は先にフォルダーごと展開してください。'
  notice.hidden=false
 }
})
document.addEventListener('keydown',e=>{
 if(by('tour')?.open||e.ctrlKey||e.altKey||e.metaKey||/^(BUTTON|SELECT|VIDEO|A|INPUT)$/.test(e.target.tagName))return
 if(e.code==='Space'){e.preventDefault();if(film.paused)play();else film.pause()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();film.currentTime=Math.max(0,Math.min(film.currentTime+(e.key==='ArrowLeft'?-5:5),reel.frames/60))
 }
})
// Internal links use the stable location name. A five-minute segment
// opens at the beginning of that longer walk, not halfway through a room.
function bookmarkedPlace(){
 preparation?.cancel()
 if(by('tour')?.open&&location.hash!=='#map')by('tour').close()
 if(!location.hash.startsWith('#scene='))return
 const params=new URLSearchParams(location.hash.slice(1))
 const c=areas.find(q=>q.id===params.get('scene'))
 if(!c)return
 const t=Math.max(0,Math.min(Number(params.get('t'))||0,c.frames/60-.05))
 const pos=c.first/60+t
 if(film.readyState<1)return
 film.currentTime=pos
 refresh(pos)
 window.scrollTo({top:0})
}
window.addEventListener('hashchange',bookmarkedPlace)
film.addEventListener('loadedmetadata',bookmarkedPlace,{once:true})
film.poster=reel.poster
film.src=reel[quality.value]
refresh(0)
