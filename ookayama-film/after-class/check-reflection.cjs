// Intersect eye rays with the tilted board independently of the render pass.
// Compare the analytical image of the points behind the wood, the actual
// camera, and the projective texture coordinates used by the GLSL material.
const fs=require('node:fs'), assert=require('node:assert/strict'),pp=require('puppeteer')
const {build}=require('../../ookayama-3d-gemini/node_modules/esbuild')
process.chdir(__dirname)
const probe=`
window.mirrorProbe=(frames)=>{
 const report={poses:0,keys:0,tips:0,maxPixelError:0,maxCameraError:0,maxDepthError:0}
 for(const {t,camera} of frames){
   window.playFrame({t,camera,width:320,quality:.6,exposure:false})
   report.poses++
   const panel=place.panel,virtual=panel.camera,uniforms=panel.material.uniforms
   const normal=new T.Vector3(0,0,1).transformDirection(panel.matrixWorld)
   const surface=new T.Plane().setFromNormalAndCoplanarPoint(normal,panel.getWorldPosition(new T.Vector3()))
   const d=p=>surface.distanceToPoint(p)
   const reflect=p=>p.clone().addScaledVector(normal,-2*d(p))
   const v=reflect(eye.position)
   report.maxCameraError=Math.max(report.maxCameraError,virtual.position.distanceTo(v))
   const probe=(point,kind)=>{
     if(d(point)<=0)return
     const hit=v.clone().lerp(point,-d(v)/(d(point)-d(v)))
     const local=panel.worldToLocal(hit.clone())
     if(Math.abs(local.x)>706.5||Math.abs(local.y)>89.5)return
     const ndc=hit.clone().project(eye)
     if(Math.abs(ndc.x)>1||Math.abs(ndc.y)>1)return
     const tex=new T.Vector4(local.x,local.y,0,1).applyMatrix4(uniforms.textureMatrix.value)
     const obj=point.clone().project(virtual)
     const reflected=reflect(point).project(eye)
     const pass=Math.hypot(960*(tex.x*2/tex.w-1-obj.x),540*(tex.y*2/tex.w-1-obj.y))
     const screen=Math.hypot(960*(ndc.x-reflected.x),540*(ndc.y-reflected.y))
     const distance=obj.applyMatrix4(uniforms.inverseClip.value).length()-hit.distanceTo(eye.position)
     report.maxPixelError=Math.max(report.maxPixelError,pass,screen)
     report.maxDepthError=Math.max(report.maxDepthError,Math.abs(distance-hit.distanceTo(point)))
     report[kind]++
   }
   for(let side=0;side<2;side++){
     const state=action.position(side,t)
     for(const finger of state.joints)probe(new T.Vector3(...finger[3]),'tips')
   }
   for(let note=21;note<=108;note++){
     const {x,black}=action.keys[note]
     const top=new T.Vector3(x,black?14.72:0,black?176:232)
     top.applyAxisAngle(new T.Vector3(1,0,0),action.depression(note,t))
     top.y+=738;probe(top,'keys')
   }
 }
 return report
}`
async function check(){
 const js=await build({stdin:{contents:fs.readFileSync('concert.js','utf8')+probe,resolveDir:__dirname},bundle:true,write:false,platform:'browser',format:'iife',logLevel:'error'})
 const browser=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11']})
 try{
   const page=await browser.newPage(),errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   await page.addScriptTag({content:js.outputFiles[0].text})
   const score={...require('./work/keys.json'),gesture:require('./work/pianist.json')}
   await page.evaluate(s=>initRecital(s,320),score)
   const out={}
   for(const [key,camera] of [['movie',t=>require('./recital.cjs').camera((125.4+t)*30)],['solo',require('./piano-view.cjs').camera]]){
     const frames=[.18,.84,2.91,3.84,8.4,9.11,10.6,11.42,12.85,14.35,15.98,19.94,21.07,23.61,28.46,34.07,37.37,40.67,41.86,42.73,44.61].map(t=>({t,camera:camera(t)})).filter(r=>r.camera)
     const r=await page.evaluate(frames=>mirrorProbe(frames),frames)
     console.log(key,r)
     assert.deepEqual(errors,[])
     assert.ok(r.poses>=10&&r.keys>50&&r.tips>20)
     assert.ok(r.maxPixelError<.001&&r.maxCameraError<.001&&r.maxDepthError<.001)
     out[key]=r
   }
   fs.writeFileSync('work/reflection.review.json',JSON.stringify(out,null,2))
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
