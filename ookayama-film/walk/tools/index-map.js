// The overview is a still image with local links. It need not draw or
// decode anything while the film is playing.
if(reel.guide){
 const overview=by('tour'),inner=by('tourImage'),open=by('openTour'),hint=by('tourLabel'),enlarge=by('tourZoom')
 const guide=reel.guide
 let resume=false,ready=false
 open.hidden=false
 open.querySelector('span').textContent=reel.short?'全編の散歩地図':'散歩地図'
 const labels=[]
 const announce=(a=null)=>{
  if(a)hint.textContent=a.n+'　'+a.label+'　'+a.t
  else hint.textContent=reel.short?'番号を押すと全編のその場面が開きます。':'番号か一覧を押すと、その場面から再生します。'
 }
 function build(){
  if(ready)return
  ready=true
  by('tourSheet').src=guide.src
  for(const [i,a] of guide.anchors.entries()){
   const el=create('a',i<areasForMap?'hotspot dot':'hotspot row')
   const pos=(u,d)=>100*u/d+'%'
   Object.assign(el.style,{left:pos(a.x,guide.W),top:pos(a.y,guide.H),width:pos(a.w,guide.W),height:pos(a.h,guide.H)})
   el.dataset.scene=a.id
   if(i>=areasForMap){el.tabIndex=-1;on(el,'hidden',true)}
   else on(el,'label',a.n+' '+a.label+' '+a.t)
   const link=(reel.short?'寄り道日和.html':'')+'#scene='+encodeURIComponent(a.id)
   el.href=link
   const light=show=>{
    for(const e of labels)if(e.dataset.scene===a.id)e.classList.toggle('highlight',show)
    announce(show?a:null)
   }
   el.onpointerenter=el.onfocus=()=>light(true)
   el.onpointerleave=el.onblur=()=>light(false)
   if(!reel.short)el.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
    e.preventDefault()
    resume=false
    overview.close()
    const c=areas.find(c=>c.id===a.id)
    if(c)jumpTo(c.first/60,true)
   }
   inner.append(el);labels.push(el)
  }
 }
 const areasForMap=guide.anchors.length/2
 const large=isLarge=>{
  inner.classList.toggle('enlarged',isLarge)
  on(enlarge,'pressed',isLarge)
  enlarge.textContent=isLarge?'全体表示':'拡大'
 }
 function show(){
  if(overview.open)return
  resume=!film.paused&&!film.ended
  film.pause()
  build()
  for(const el of labels)on(el,'current',el.dataset.scene===areas[chosen].id)
  announce();large(false)
  overview.showModal()
  by('tourScroll').scrollTo(0,0)
  by('tourClose').focus({preventScroll:true})
 }
 open.onclick=show
 by('tourClose').onclick=()=>overview.close()
 enlarge.onclick=()=>{
  const panel=by('tourScroll'),x=(panel.scrollLeft+panel.clientWidth/2)/inner.clientWidth
  const y=(panel.scrollTop+panel.clientHeight/2)/inner.clientHeight
  large(!inner.classList.contains('enlarged'))
  const selected=inner.querySelector('.dot[aria-current="true"]')
  if(inner.classList.contains('enlarged')&&panel.clientWidth<680&&selected){
   panel.scrollTo(selected.offsetLeft+(selected.offsetWidth-panel.clientWidth)/2,selected.offsetTop+(selected.offsetHeight-panel.clientHeight)/2)
  }else panel.scrollTo(inner.clientWidth*x-panel.clientWidth/2,inner.clientHeight*y-panel.clientHeight/2)
 }
 overview.onclick=e=>{
  if(e.target!==overview)return
  const b=overview.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)overview.close()
 }
 overview.onclose=()=>{
  if(location.hash==='#map')history.replaceState(null,'',location.pathname+location.search)
  if(resume)play()
  resume=false
 }
 const mapLink=()=>{if(location.hash==='#map')show()}
 window.addEventListener('hashchange',mapLink)
 mapLink()
}
