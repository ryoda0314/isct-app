// A parallel, unbroken view of the performance from the bench.
// The camera follows the phrasing with a few small transfers of weight.
// Coordinates share the keyboard's millimetre grid.
const {spline}=require('./timeline.cjs')
const keys=[
 [-1.0,  0,1238,614,  9,760,192, 41.5, .27],
 [ 1.2,  4,1200,589, 38,755,201, 37.2,-.14],
 [ 2.9,  5,1207,587, 30,750,209, 37.4, .09],
 [ 5.6,-13,1223,591,-39,755,217, 38.6, .69],
 [ 8.7,-29,1212,581,-68,755,212, 39.6, .51],
 [11.2,-58,1193,568,-86,751,222, 39.7,-.37],
 [14.1,-82,1217,591,-122,754,225,40.0,-.57],
 [16.9,-58,1189,584,-105,753,219,38.8,-.15],
 [18.9,-47,1213,601,-79,756,211, 38.5, .27],
 [21.6,-36,1198,578,-65,749,213, 39.9, .37],
 [24.2,  0,1209,580, 13,753,218, 38.9,-.34],
 [26.9, 15,1227,592, 14,758,211, 40.0,-.52],
 [28.4, 25,1239,603,  9,755,207, 39.9,-.35],
 [31.2, -5,1215,596,-47,751,214, 39.6, .17],
 [33.5,-19,1190,583,-56,750,218, 38.7,-.17],
 [35.7,-36,1199,566,-86,752,217, 39.5, .48],
 [38.2,-51,1189,577,-103,749,214,38.8, .67],
 [40.8,-72,1222,604,-126,756,215,41.0,-.18],
 [41.6,-66,1235,611,-107,754,221,41.1,-.38],
 [43.5,-27,1228,617,-62,745,227, 41.5, .16],
 [45.8,  7,1254,637,-19,758,191, 43.0, .25]
]
function camera(t){
 const c=spline(keys,t)
 c[0]+=1.8*Math.sin(.781*t-.72)
 c[1]+=1.76*Math.cos(1.689*t-.55)+.54*Math.sin(.83*t)
 c[2]+=.83*Math.sin(1.33*t)
 c[3]+=.97*Math.cos(1.434*t-.82)
 c[4]+=1.15*Math.cos(t*1.21)
 c[7]+=.081*Math.sin(t*1.68)
 return [...c,0,16.83]
}
module.exports=async function run(act,shot){
 const fs=require('node:fs')
 const folder='work/pov'
 fs.mkdirSync(folder,{recursive:true})
 if(act==='bench-test'){
  for(let t of [.91,3.713,7.05,10.12,14.17,15.62,20.72,23.3,26.78,27.63,29.17,32.707,37.83,40.99,42,43.37]){
   await shot(t,camera(t),'bench'+String(Math.round(t*100)).padStart(4,'0'),784)
  }
  return
 }
 const start=Date.now(),N=Math.round(45.5*60)
 let rendered=0
 for(let i=0;i<N;i++){
  const key='a'+String(i).padStart(5,'0')
  if(!process.argv.includes('--force')&&fs.existsSync(folder+'/'+key+'.jpg'))continue
  await shot(i/60,camera(i/60),key,0,folder)
  if(++rendered%100===0)console.log('pov',i+1,'/',N,(rendered*1000/(Date.now()-start)).toFixed(2),'fps')
 }
 const {execFileSync}=require('node:child_process')
 const ff=execFileSync('python',['-c','import imageio_ffmpeg as v; print(v.get_ffmpeg_exe())'],{encoding:'utf8'}).trim()
 execFileSync(ff,['-nostdin','-hide_banner','-v','error','-y','-framerate','60','-i',folder+'/a%05d.jpg','-i','audio/After-Class-piano.wav',
  '-vf','scale=1920:1080:in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=lanczos+accurate_rnd,format=yuv420p,fade=t=in:d=0.52,fade=t=out:st=44.39:d=1.08',
  '-c:v','libx264','-threads','6','-preset','medium','-profile:v','high','-crf','16','-g','180',
  '-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
  '-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1',
  '-c:a','aac','-b:a','320k','-movflags','+faststart','-metadata','title=つづきは、大岡山で。 / ピアノの前で','work/Ookayama-Piano.mp4'],{stdio:'inherit'})
 fs.copyFileSync('work/Ookayama-Piano.mp4','Ookayama-Piano.mp4')
}
module.exports.camera=camera

