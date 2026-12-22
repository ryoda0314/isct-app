const {spline,FPS,frame}=require('./timeline.cjs')
const fs=require('fs')
const shots={
 firstNote:[
  [0,-3,1196,579,29,750,205,36.8,.29,0,17],
  [1.67,-16,1170,565,49,753,209,35,-.32,0,19],
  [3.29,-12,1184,578,51,754,214,35.5,-.41,0,19],
  [5.47,5,1213,600,8,756,223,37.1,.16,0,17],
  [7.2,8,1222,606,2,757,223,37.7,.29,0,16]],
 answer:[
  [6.8,-207,1006,430,49,758,222,33.3,.42,0,21],
  [8.82,-202,998,427,31,758,224,32.55,-.23,0,20],
  [10.91,-183,987,439,55,761,226,33.6,-.67,0,19]],
 continue:[
  [10.37,86,1178,548,30,747,212,34.05,.86,0,17],
  [12.15,48,1202,572,-39,746,215,36.46,.45,0,17],
  [15.18,-14,1226,588,-67,752,217,37.65,.12,0,17]],
 run:[
  [19.63,378,1028,416,59,761,226,30.14,-.86,0,23],
  [21.85,373,1024,445,46,762,227,30.88,-.46,0,22],
  [24.36,388,1089,493,91,764,228,30.92,-.3,0,20],
  [25.47,387,1105,505,88,765,227,31.2,-.19,0,19],
  [27.81,432,1138,548,138,758,222,32.06,.24,0,18]],
 twoNotes:[
  [36.48,21,1172,546,-9,748,215,35.73,-.39,0,13],
  [39.63,2,1209,589,-22,750,209,38,-.09,0,16],
  [41.76,-3,1227,608,-49,754,216,40.44,.33,0,16],
  [44.27,4,1221,607,-27,749,221,41.78,.18,0,15],
  [45.6,9,1232,616,-17,746,221,43,.02,0,16]]
}
function camera(i){
 const spec=frame(i/FPS)
 if(!spec?.recital)return
 const t=i/FPS-125.4
 const c=spline(shots[spec.id],t)
 c[0]+=1.43*Math.sin(.624*t)
 c[1]+=1.6*Math.cos(t*1.54)
 c[4]+=.96*Math.cos(t*1.16)
 c[7]+=.063*Math.sin(t*1.665)
 return c
}
module.exports=async({act,shot,start})=>{
 const names=process.argv.slice(3)
 const times=names.length>1?names.map(Number):[.25,.9,2.14,3.7,4.62,5.99,6.94,7.1,8.88,9.92,10.69,12.15,13.64,14.764,19.89,20.57,21.81,23.34,24.25,25.22,26.719,27.49,36.76,40.97,41.39,42.2,43.42,44.38]
 if(act==='scout'){
  for(let t of times){
   const i=Math.round((125.4+t)*FPS),c=camera(i)
   if(c)await shot(i/FPS-125.4,c,'solo'+String(Math.round(t*100)).padStart(4,'0'),880)
  }
 }else{
  const a=Math.round((Number(names[0]||0)+125.4)*FPS),b=Math.round((Number(names[1]||45.2)+125.4)*FPS)
  let count=0
  for(let i=a;i<b;i++){
   if(fs.existsSync('work/pauseRecital')){fs.unlinkSync('work/pauseRecital');break}
   const c=camera(i),k='x'+String(i).padStart(5,'0')
   if(!c||fs.existsSync('work/rushes/'+k+'.json')&&!names.includes('--force'))continue
   await shot(i/FPS-125.4,c,k,0,'work/rushes')
   fs.writeFileSync('work/rushes/'+k+'.json',JSON.stringify({keys:true,c}))
   if(count++%30===0)console.log('performance',k,(count*1.e3/(Date.now()-start)).toFixed(2),'fps',new Date().toLocaleTimeString())
  }
 }
}
module.exports.camera=camera
