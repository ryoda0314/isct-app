// Verify the joints the renderer receives, independently of the Python fit.
const assert=require('node:assert/strict')
const action=require('./keymotion.js')({...require('./work/keys.json'),gesture:require('./work/pianist.json')})
const vec=(a,b)=>a.map((u,j)=>u-b[j]),dist=v=>Math.hypot(...v)
const dot=(a,b)=>a.reduce((r,u,i)=>r+u*b[i],0)
let frames=0,closest=1e3,maxBend=0,maxChange=0,maxPalm=0,maxTip=0
const canonical=[0,1].map(s=>action.position(s,0).joints.map(v=>v.slice(1).map((a,j)=>dist(vec(a,v[j])))))
for(let i=1;i<=45.2*120;i++){
 const t=i/120
 const a=[0,1].map(s=>action.position(s,t))
 const near=[0,1].map(s=>action.position(s,t-1/120))
 frames++
 for(const h of a){
  const s=h.hand
  maxPalm=Math.max(maxPalm,120*dist(vec(h.palm,near[s].palm)))
  h.joints.forEach((v,j)=>{
   maxTip=Math.max(maxTip,120*dist(vec(v[3],near[s].joints[j][3])))
   const bones=v.slice(1).map((a,i)=>vec(a,v[i]))
   bones.forEach((b,k)=>{
    maxChange=Math.max(maxChange,Math.abs(dist(b)-canonical[s][j][k]))
    if(k){
     const u=bones[k-1]
     maxBend=Math.max(maxBend,Math.acos(Math.min(1,dot(u,b)/(dist(u)*dist(b))))*180/Math.PI)
    }
   })
  })
 }
 for(let l of a[0].joints)for(let r of a[1].joints)closest=Math.min(closest,dist(vec(l[3],r[3])))
}
console.log({frames,closest,maxBend,maxChange,maxPalm,maxTip})
const misses=[]
for(const e of action.events){
 const t=e.t+.014, v=action.position(e.side===1?1:0,t).fingers[e.f]
 const dip=Math.sin(action.depression(e.n,t))*v.z
 const vertical=Math.abs(v.y-((e.black?752.72:738.04)-dip+[7.55,6.08,6.19,5.92,5.2][e.f]-.25))
 if(Math.abs(v.x-e.x)>2.32||vertical>1.61||dip<5.75||v.z<(e.black?125:222)||v.z>(e.black?211:265))misses.push([e.n,t,v,vertical,dip])
}
console.log(action.events.length,'notes,',misses.length,'misses',misses.slice(0,6))
assert.equal(action.events.length,159)
assert.equal(misses.length,0,'hand to moving key contact')
assert.ok(closest>=19,'thumb contact')
assert.ok(maxBend<=37,'finger bend')
assert.ok(maxChange<.08,'finger bone length changed')
assert.ok(maxPalm<=970,'wrist snapped')
