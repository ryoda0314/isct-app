module.exports=async({p,a,fs})=>{
 if(a.id==='fingers'){
   for(const side of [-1,1]){
     const bin=await p.evaluate(side=>{
       const {world,gl,vrm,eye}=unit
       vrm.update(0)
       eye.position.set(side*.609,1.404,.022)
       eye.lookAt(side*.612,1.173,.011)
       eye.fov=30
       eye.updateProjectionMatrix()
       gl.setClearColor(0x253647,1)
       gl.render(world,eye)
       return gl.domElement.toDataURL('image/jpeg',.97).split(',')[1]
     },side)
     fs.writeFileSync('preview/hand-'+(side<0?'right':'left')+'.jpg',Buffer.from(bin,'base64'))
   }
   return
 }
 if(a.id==='keyart'){
   // A separate publicity portrait with the clock tower on the other side
   // of the frame. Reuse the camera and model animation, never the film negative.
   const {slate}=require('./staging.cjs')
   for(const [i,plate,view] of [
     [1502,1369,[.949,1.2,.872,-.062,1.353,.207,24.47]],
     [1516,1455,[.799,1.199,.97,-.096,1.35,.213,24.75]],
     [1528,1485,[.786,1.206,.94,-.102,1.341,.213,25.7]],
     [1539,1413,[.62,1.197,1.011,-.12,1.343,.204,24.58]],
     [1550,1469,[.601,1.183,1.08,-.153,1.344,.171,25.76]],
     [1562,1376,[.836,1.2,.91,-.079,1.349,.191,23.5]]
   ]){
    const unit=slate(i/30)
    await p.evaluate(spec=>perform(spec),{...unit,view,keyfile:'x0'+plate,prime:true,filename:'k0'+i})
   }
   return
 }
 if(a.id==='hero'||a.id==='take'||a.id==='film'){
   delete require.cache[require.resolve('./staging.cjs')]
   const {slate,shots}=require('./staging.cjs')
   const action=require('./keymotion.js')({...require('./work/keys.json'),gesture:require('./work/pianist.json')})
   const idx=a.list||[1462,1516,1574,3900,3956,4485,4588,5485,5539,5593]
   const modes=shots.filter(s=>!a.only||a.only.includes(s.id))
   const pad=i=>String(i).padStart(5,'0')
   const high=a.id==='film',rate=high?2:1,take=a.id==='take'||high
   for(let sh of modes){
    const list=take?Array.from({length:rate*(sh.b-sh.a)},(_,j)=>sh.a+j/rate):idx.filter(i=>i>=sh.a&&i<sh.b)
    const start=Date.now()
    for(let [j,i] of list.entries()){
      const unit=slate(i/30)
      const keyfile=(i%1?'c':'b')+pad(Math.floor(i))
      // The map writer commits a projection sidecar after each completed JPEG.
      // In a simultaneous shoot, don't let the portrait renderer read a partial frame.
      if(high&&process.argv.includes('--follow')){
        const stop=Date.now()+360000
        while(!fs.existsSync('work/rushes/'+keyfile+'.json')){
          if(Date.now()>stop)throw Error('Background camera stalled at '+keyfile)
          await new Promise(done=>setTimeout(done,170))
        }
      }
      if(!fs.existsSync('work/rushes/'+keyfile+'.jpg'))throw Error('missing '+keyfile)
      if(sh.id==='hush'||sh.id==='lift'){
        const t=i/30-125.4
        const m=s=>action.position(s,t).palm
        const q=[m(0),m(1)]
        unit.keys=[q[0][0]*.001,q[1][0]*.001,...q.map(p=>(p[1]-820)*.015)]
        unit.acc=action.events.reduce((a,e)=>a+Math.exp(-Math.pow((e.t-t+.056)/.16,2)),0)
      }
      const bin=await p.evaluate(s=>perform(s),{...unit,keyfile,prime:!take||j===0,width:a.width,rate:30*rate,filename:high?'z'+pad(2*i):take?'v'+pad(i):null})
      if(!take)fs.writeFileSync('preview/'+(a.prefix||'hero')+'-'+i+'.jpg',Buffer.from(bin,'base64'))
      if(take&&j%30===0)console.log(sh.id,i,((j+1)*1000/(Date.now()-start)).toFixed(2),'fps')
    }
   }
   return
 }
 const poses=a.views||[
  {view:[0,1.35,1.19,0,1.235,0,39]},
  {view:[-.69,1.42,.57,0,1.312,0,25],pitch:.17,expr:{relaxed:.2,lookDown:.4}},
  {view:[.63,1.25,.59,0,1.33,0,29],pitch:-.07,expr:{happy:.34}},
  {view:[0,1.3,1.17,0,1.243,0,42],up:true},
  {view:[-.53,1.62,-1,0,1.169,0,46]},
  {view:[.28,1.1,2.31,0,.894,0,39]}
 ]
 for(const [i,s] of poses.entries()){
  const bin=await p.evaluate(s=>portrait(s),s)
  fs.writeFileSync('preview/'+(a.prefix||'model')+'-'+i+'.jpg',Buffer.from(bin,'base64'))
 }
}
