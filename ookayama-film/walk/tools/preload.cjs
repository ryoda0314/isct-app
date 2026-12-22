// Build-only changes to the virtual photography bundle. The shipped map is untouched.
// GPU linking and asynchronous image stamps finish before the first accepted exposure.
const fs=require('node:fs')
module.exports=b=>{
 b.onLoad({filter:/campus3d(Layer|Veg|SkyLayer)\.js$/},({path})=>{
  let s=fs.readFileSync(path,'utf8')
  if(path.endsWith('campus3dLayer.js')){
   if(!s.includes('pixelsReady.then(')||!s.includes('get materialsPending()'))throw Error('Review surface preloading')
   // Save service rows sent to the train shader, not just those on
   // the timetable. A retry at the same film time replaces the old row.
   const draw='rail?.draw(f.vehicles,M,eye,lt,f.cabs);'
   if(!s.includes(draw))throw Error('Review the train display audit')
   s=s.replace(draw,draw+`
      if(window.tourBoards&&Number.isFinite(window.storySec)&&rail){
        const rows=new Set();
        for(const {data} of f.vehicles||[])for(let i=12;i<data.length;i+=16){
          const destination=f.cabs?.[data[i]-8]?.dest;
          if(destination)rows.add(destination);
        }
        const list=window.filmBoards;
        if(list.at(-1)?.[0]===window.storySec)list.pop();
        list.push([window.storySec,...rows]);
      }`)
   // The signal uses the map's own phase function, advanced by exactly
   // 1/60 s per exposure. Never depend on a live clock during a tile wait.
   if(s.includes('signalTimer(')){
    const key='const phase=signals.update(clock.time,nearJunction?clock.speed:0);'
    if(!s.includes(key))throw Error('Review station signal clock')
    s=s.replace(key,`const filmSecond=window.storySec;
      const ms=Number.isFinite(filmSecond)?Date.parse("2026-04-03T00:00:00+09:00")+Math.round(filmSecond*1000):clock.time;
      const phase=signals.update(ms,0);
      if(window.tourSignals&&Number.isFinite(filmSecond)){
        const list=window.filmSignal||(window.filmSignal=[]);
        if(list.at(-1)?.[0]!==filmSecond)list.push([filmSecond,...phase]);
      }`)
   }
   s=s.replace('const readyStamps = new Map();','const readyStamps = new Map(); const filmPrints=new Set();')
   .replace('pixelsReady.then(pixels => {','filmPrints.add(finish); pixelsReady.then(pixels => { filmPrints.delete(finish);')
   .replace('if (floorTextures.get(finish) === texture) failedStamps.add(finish);','filmPrints.delete(finish); if (floorTextures.get(finish) === texture) failedStamps.add(finish);')
   .replace('get materialsPending(){return !!pendingFloor || pendingPrograms.some(Boolean);}', 
    'get filmAssets(){return {stamps:floorTextures.size,junction:typeof JUNCTION_INK==="undefined"?null:floorTextures.has(JUNCTION_INK),plaza:floorTextures.has("plazaEventDisplay"),failed:Array.from(failedStamps),waiting:Array.from(filmPrints),ready:readyStamps.size,books:hasBooksIn||hasBooks,market:hasMarketIn||hasMarket,compiled:materialPrograms.filter(Boolean).length,geometry:Object.fromEntries(Object.entries(bufIn).map(([k,o])=>[k,o?.count||0]))}},get materialsPending(){return !!pendingFloor || filmPrints.size>0 || readyStamps.size>0 || pendingPrograms.some(Boolean);}')
   .replace('performance.now()*.00091','(window.storyT??0)*.91')
  }else if(path.endsWith('campus3dVeg.js')){
   s=s.replace('(performance.now() / 1000) % 3600','(window.storyT??0) % 3600')
  }else{
   s=s.replace('const now = performance.now();','const now = 1000*(window.storyT??0);')
  }
  return {contents:s,loader:"jsx"}
 })
}
