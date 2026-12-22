// Commit only complete, reviewed retakes to the negative. Keep the original
// sampling of the same camera paths for comparisons and later edits.
const fs=require('node:fs'),assert=require('node:assert/strict')
process.chdir(__dirname)
const {frame}=require('./timeline.cjs')
const project=require('../projection.js')
const {cameraOf}=require('../../campus-sns/campus3dLayer.js')
const {worldOf}=require('../../campus-sns/campus3dMesh.js')
const pass=process.argv.includes('continuity.json')?'continuity':'refinement'
const backups='work/before-'+pass+'/'
fs.mkdirSync(backups,{recursive:true})
const list=[]
let maxShift=0,maxDistance=0
function compare(p,q,t){
 // A near-plane change alters the scale of all homogeneous coordinates.
 // Test projection at the centre and four corners instead of comparing the
 // entries of two differently scaled matrices.
 const state=frame(t)
 const [x,y,z,b,pitch]=state.a
 const eye=[...worldOf([x,y]),z],actual=cameraOf(q)
 const distance=Math.hypot(...eye.map((v,i)=>(v-actual[i])*(i===2?1:31.1)))
 maxDistance=Math.max(maxDistance,distance)
 // The approach was moved over the centre of the avenue. Its new camera
 // is validated against the exact spline rather than the old flight path.
 if(state.id==='firstMap'&&pass==='continuity')return
 const yaw=b*Math.PI/180,v=pitch*Math.PI/180
 const sx=Math.sin(yaw),sy=Math.cos(yaw)
 for(const dist of [3,23])for(const [right,up] of [[0,0],[-.5,.3],[.5,.3],[-.5,-.3],[.5,-.3]]){
   const centre=[x+dist*(Math.sin(v)*sx+right*sy),y+dist*(Math.sin(v)*sy-right*sx),z+dist*(up-Math.cos(v))]
   const [a,b]=project(p,...centre),[c,d]=project(q,...centre)
   maxShift=Math.max(maxShift,Math.hypot(a-c,b-d))
 }
}
for(let {expose:[start,end],prefix='uw'} of require('./'+pass+'.json')){
 if(process.argv.includes('--indoor')&&frame(start/30).id==='firstMap')continue
 if(process.argv.includes('--flight')&&frame(start/30).id!=='firstMap')continue
 for(let i=start;i<end;i++){
   for(const [prev,pickup] of [['x',prefix[0]],['y',prefix[1]]]){
     const a=prev+String(i).padStart(5,'0'),b=pickup+String(i).padStart(5,'0')
     const read=k=>JSON.parse(fs.readFileSync('work/rushes/'+k+'.json'))
     const p=read(a),q=read(b)
     assert.equal(q.length,16)
     assert.ok(q.every(Number.isFinite),'invalid camera at '+b)
     compare(p,q,(i+(prev==='y'?.5:0))/30)
     const jpeg=fs.readFileSync('work/rushes/'+b+'.jpg')
     assert.ok(jpeg.length>30000&&jpeg.readUInt16BE(0)===0xffd8&&jpeg.readUInt16BE(jpeg.length-2)===0xffd9,b)
     for(const ext of ['.jpg','.json'])list.push([a+ext,b+ext])
   }
 }
}
console.log('largest camera shift at output resolution',maxShift,'px')
console.log('largest camera deviation from planned coordinates',maxDistance,'m')
assert.ok(maxDistance<.001,'shot differs from the planned eye position')
assert.ok(maxShift<.5,'camera changed by over half a pixel')
if(!process.argv.includes('--dry')){
 for(const [a,b] of list){
   const source='work/rushes/'+a,backup=backups+a
   if(!fs.existsSync(backup))fs.copyFileSync(source,backup)
   fs.copyFileSync('work/rushes/'+b,source)
 }
}
console.log('verified pickups',list.length/2)

