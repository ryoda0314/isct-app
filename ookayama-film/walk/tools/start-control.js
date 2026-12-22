// Optional, user-initiated decoder preparation. The native Play button stays
// available. No media plays automatically when the page opens.
;(()=>{
 const open=create('button','prepare')
 const label=create('span')
 const hint='今の位置で約1.5秒間、映像の再生を準備します'
 open.id='prepare'
 open.type='button'
 open.hidden=true
 open.title=hint
 open.append(label)
 document.querySelector('.transport').before(open)
 let started=false
 const render=()=>{
  open.hidden=started||!!film.error||(!preparation&&(film.readyState<2||!film.paused||film.seeking||film.duration-film.currentTime<Math.max(2.5,2.2*film.playbackRate)))
  label.textContent=preparation?'準備中　中止':'準備して再生'
  open.title=preparation?'再生準備を中止する':hint
  open.classList.toggle('working',!!preparation)
 }
 for(const name of ['loadeddata','canplay','seeked','pause','error','ratechange'])film.addEventListener(name,render)
 film.addEventListener('emptied',()=>{started=false;render()})
 film.addEventListener('play',()=>{
  if(!preparation){started=true;render()}
 })
 const cancel=()=>preparation?.cancel()
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()})
 document.addEventListener('pointerdown',e=>{if(!open.contains(e.target))cancel()},true)
 document.addEventListener('keydown',e=>{
  if(!preparation)return
  if(e.key==='Escape'||e.code==='Space'){
   e.preventDefault();e.stopPropagation();cancel()
  }else if(e.key!=='Enter'||e.target!==open)cancel()
 },true)
 window.addEventListener('pagehide',cancel)
 open.onclick=async()=>{
  if(preparation){cancel();return}
  if(!film.paused||film.seeking||film.readyState<2)return
  const start=film.currentTime,muted=film.muted
  let still
  if(start<.01){
   still=new Image()
   still.src=film.poster
  }else{
   still=document.createElement('canvas')
   still.width=film.videoWidth
   still.height=film.videoHeight
   try{still.getContext('2d').drawImage(film,0,0)}catch{play();return}
  }
  still.className='hold'
  still.setAttribute('aria-hidden','true')
  film.after(still)
  let alarm,timer,rewound=false
  const job={cancel:()=>finish(false)}
  preparation=job
  const live=()=>preparation===job
  function finish(startFilm){
   if(!live())return
   clearTimeout(timer)
   clearTimeout(alarm)
   film.removeEventListener('seeked',resume)
   film.removeEventListener('error',cancel)
   film.pause()
   film.muted=muted
   if(!rewound&&!film.error&&film.readyState)film.currentTime=start
   still.remove()
   preparation=null
   refresh(start)
   if(startFilm&&!document.hidden){
    open.hidden=true
    film.play().catch(()=>{started=false;render()})
   }else render()
  }
  function resume(){
   if(!live()||film.seeking||Math.abs(film.currentTime-start)>.002)return
   rewound=true
   finish(true)
  }
  film.addEventListener('error',cancel)
  render()
  film.muted=true
  alarm=setTimeout(job.cancel,5200)
  try{
   await film.play()
   if(!live())return
   timer=setTimeout(()=>{
    if(!live())return
    film.pause()
    film.addEventListener('seeked',resume)
    film.currentTime=start
   },1480)
  }catch{job.cancel()}
 }
 render()
})()
