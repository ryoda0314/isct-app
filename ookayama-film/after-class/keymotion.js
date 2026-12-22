// Distances in mm, middle C is MIDI 60. +x along the naturals, +z towards the player.
// Fingerings are numbered thumb=1 to little finger=5. Two hands, three independent voices.
function makeAction(score){
 const bound=(x,min=0,max=1)=>Math.max(min,Math.min(x,max))
 const smooth=(x,s=0,e=1)=>(x=bound((x-s)/(e-s)),x*x*(3-2*x))
 const parts=score.parts
 const finger=[
 '2 2 3 5 4 3 2 1 3 4 3 1 2 3 4 5 3 2 1 2 3 2 1 2 3 5 4 2 3 1 2 5 4 3 2 1 2 3 5 2 3 5 4 3 2 1 1 2 3 2 3 4 5 4 3 4 3 2 1 5 4 3 2 1 3 4 3 1 2 3 4 5',
 '531 531 531 531 5321 53212 54321 531 531 5321 5321 5321 531 5213 53213 531 521 531 531 531 531 531',
 '1 1 1 1 1 1 1 1 1 1'].map(a=>a.replaceAll(' ','').split('').map(v=>+v-1))
 const unit=1231/52,keys={}
 let white=0
 for(let n=21;n<=108;n++){
  const black=[1,3,6,8,10].includes(n%12)
  const x=(white-26+(black?0:.5))*unit
  keys[n]={n,x,black,white,events:[]}
  if(!black)white++
 }
 const events=parts.flatMap((p,k)=>{
  if(finger[k].length!==p.length)throw Error('Missing fingering '+k+' '+finger[k].length+' vs '+p.length)
  return p.map(([t,n,v,d],i)=>{
   let side=k===1?-1:1,f=finger[k][i],{x,black}=keys[n]
   // The second voice occasionally passes into the right thumb.
   if(k===1&&[2,15,19,35,39,64].includes(i)){side=1;f=0}
   if(k===1&&[14,18,20,34,38].includes(i))f=0
   const z=black?[204,192,187,191,199][f]:[251,235,231,234,239][f]
   const D=black?7.9:10.1
   const off=[-63,-31,-8,17,43][f]
   const j={t,n,v,d,x,z,f,side,black,angle:D/(black?212:271),wx:x-side*off,wz:z+[82,129,137,129,105][f]}
   keys[n].events.push(j)
   return j
  })
 }).sort((a,b)=>a.t-b.t)
 const hands=[-1,1].map(s=>events.filter(e=>e.side===s))
 for(const hand of hands)for(const [i,e] of hand.entries()){
  let d=e.d
  for(const other of hand.slice(i+1)){
    if(other.t>e.t+d+.24)break
    const dt=other.t-e.t
    if(dt<.092)continue
    const dx=Math.abs(other.wx-e.wx), same=other.f===e.f
    // The pedal holds the resonance after the wrist moves on.
    const span=dx+.59*Math.abs(other.wz-e.wz)
    const hold=bound(dt-(same?.236:.103)-Math.max(0,span-34)*.00218,.11,1.7)
    if(same||span>27)d=Math.min(d,hold)
  }
  if(e.side===-1&&e.t===13.851)d=.065
  if(e.t===40.99||e.t===41.158)d=.069
  e.end=e.t+d
 }
 const pressure=(e,t)=>smooth(t,e.t-.087,e.t+.011)*(1-smooth(t,e.end,e.end+.129))
 function depression(k,t){
  return Math.max(0,...keys[k].events.map(e=>e.angle*pressure(e,t)))
 }
 // Cubic, sub-frame evaluation of the continuous take. Positions were fitted
 // together with the moving keys in technique.py. No per-note pose switching.
 function position(hand,t){
   const {rate,series}=score.gesture
   const table=series[hand],j=bound(t*rate,0,table.length-1)
   const i=Math.floor(j),b=table[i],c=table[i+1]||b,a=table[i-1]||b,d=table[i+2]||c
   const u=j-i
   const p=b.map((v,k)=>v+.5*u*(c[k]-a[k]+u*(2*a[k]-5*v+4*c[k]-d[k]+u*(3*v-3*c[k]+d[k]-a[k]))))
   const joints=Array.from({length:5},(_,f)=>Array.from({length:4},(_,j)=>p.slice(13+12*f+3*j,16+12*f+3*j)))
   const fingers=joints.map(b=>({x:b[3][0],y:b[3][1],z:b[3][2]}))
   return {hand,side:hand*2-1,palm:p.slice(1,4),axes:p.slice(4,13),joints,fingers,ready:bound(p[0])}
 }
 return {depression,position,keys,events,hands,pedals:score.pedals}
}
module.exports=makeAction
if(typeof require!=='undefined'&&require.main===module){
 const a=makeAction(require('./work/keys.json'))
 process.stdout.write(JSON.stringify(a.hands))
}
