// A walk over one day. Opaque shot units are metres, degrees and seconds.
// Knots are [local time, east, north, elevation, yaw from N, 90+tilt, vertical lens, roll, optional map distance].
const FPS=30,START=-8.4,END=193.6,tracks=[],steps=[]
const clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),rad=Math.PI/180
const up=(x,a,b)=>smooth((x-a)/(b-a)),win=(x,a,b,d=.45)=>up(x,a,a+d)*(1-up(x,b-d,b))
function spline(k,t) {
 if(k.length===1||t<=k[0][0])return k[0].slice(1)
 let i=1
 while(i<k.length&&t>=k[i][0])i++
 if(i===k.length)return k[i-1].slice(1)
 const a=k[i-1],b=k[i],d=b[0]-a[0],s=(t-a[0])/d
 return a.slice(1).map((v,j)=>{
  j++
  function slope(l){
   if(!l||l===k.length-1)return 0
   const c=k[l-1],u=k[l],e=k[l+1],w=u[0]-c[0],m=e[0]-u[0],q=(u[j]-c[j])/w,r=(e[j]-u[j])/m
   return q*r>0?3*(w+m)/((2*m+w)/q+(m+2*w)/r):0
  }
  return v+(b[j]-v)*s*s*(3-2*s)+s*(1-s)*d*((1-s)*slope(i-1)-s*slope(i))
 })
}
function shot(start,id,path,opt={}){
 const sh={start,id,k:path.map(([t,x,y,z,a,b,c,r=0,...rest])=>[t,x,y,z,a,b,c,r,...rest]),...opt}
 if(opt.walk){
  const [a,b,dt,surface,weight=1]=opt.walk, contacts=[]
  for(let i=0,f=a;f<b+.005;i++){
   contacts.push(f)
   if(f>=0)steps.push([+(start+f).toFixed(4),surface,weight,i%2])
   f+=dt*(1+.027*Math.sin(i*2.15+start)+.032*Math.cos(i*1.377+start*.4))
  }
  sh.feet=contacts
 }
 tracks.push(sh)
}
function frame(t){
 let sh=tracks.findLast(k=>k.start<=t+1.e-6)
 if(!sh||sh.skip)return null
 const u=t-sh.start,a=spline(sh.k,u),q=t*2.41+sh.start
 if(!sh.rail){
  const h=sh.still??1
  a[0]+=h*(.013*Math.sin(q*.47)+.0025*Math.sin(1.65*q))
  a[1]+=h*(.012*Math.cos(q*.53)+.002*Math.cos(1.41*q))
  a[2]+=h*(.007*Math.sin(q*.726)+.0015*Math.sin(q*1.94))
  a[3]+=h*(.127*Math.sin(q*.591)+.033*Math.cos(1.36*q)+.009*Math.sin(q*4.5))
  a[4]+=h*(.12*Math.cos(q*.776)+.042*Math.sin(q*1.71)+.008*Math.cos(q*3.41))
  a[6]+=h*(.13*Math.cos(q*.47)+.034*Math.cos(q*1.24))
 }
 if(sh.walk){
  const [x,y,dt,type,strength=1]=sh.walk, contacts=sh.feet
  let i=contacts.findLastIndex(s=>s<u);i=Math.max(0,i)
  const l=(u-contacts[i])/((contacts[i+1]??contacts[i]+dt)-contacts[i])
  const w=win(u,x-.41,y+.44,.48)*strength,b=a[3]*rad,phase=(l+i)*Math.PI,
    right=w*.028*Math.sin(phase-.37),ahead=w*.006*Math.cos(phase*2+.37)
  a[0]+=right*Math.cos(b)+ahead*Math.sin(b)
  a[1]+=-right*Math.sin(b)+ahead*Math.cos(b)
  a[2]+=w*(-.0165*Math.cos(phase*2-.49)-.0026*Math.sin(phase*4-.84)+.0037*Math.cos(phase))
  a[3]+=w*.153*Math.sin(phase-.63)
  a[4]+=w*(-.123*Math.sin(phase*2-.84)+.063*Math.cos(phase))
  a[6]+=w*(-.284*Math.sin(phase-.22)+.069*Math.sin(phase*2+.17))
 }
 const glass={...sh.glass,...sh.lens?.(u)}
 return {id:sh.id,recital:!!sh.recital,a,glass,time:t,sec:sh.sec!=null?sh.sec+u:null,approach:!!sh.door,...(sh.id==='gate'?{tap:u-2.51,origin:gate(0,1.03,273,57,0,.202).slice(1,3)}:{})}
}
const station={f:5.2,ap:1.05,indoor:1,gain:.953,warm:-.27,contrast:.01}
const april={f:16,ap:.44,gain:1.008,warm:.39,gold:.48}
const indoors={f:5,ap:.78,gain:.994,warm:.14,indoor:1}
// 08:13  Arrival
function rail(t,u,v,z,yaw,p,f,r=0){
 const b=19.29*rad,c=Math.cos(b),s=Math.sin(b)
 return [t,172.600563013+u*c-v*s,286.528375+u*s+v*c,z,yaw,p,f,r]
}
// Step through the first carriage door, then turn right towards the Central Gate sign.
shot(START,'offTheTrain',[
 rail(0,-3.62,-17.78,27.571,-16.83,88.75,56,-.63),
 rail(1.11,-3.635,-17.52,27.59,-17.31,87.12,56,-.24),
 rail(1.98,-3.633,-16.41,27.575,-17.91,82.2,56,.19),
 rail(2.87,-3.61,-15.17,27.55,-12.65,84.2,56,.14),
 rail(3.74,-3.46,-14.049,27.57,6.72,90.28,56,.35),
 rail(4.62,-3.105,-12.984,27.57,39.67,94.6,55,1.24),
 rail(5.71,-2.221,-11.955,27.57,64.1,96.11,54,.63),
 rail(6.99,-.55,-11.56,27.57,69.81,96.93,53,-.1),
 rail(8.61,1.467,-11.482,27.57,71.45,98.88,53,-.48),
 rail(10.28,3.6,-11.422,27.57,71.02,99,54,.07),
 rail(12.31,6.28,-11.41,27.57,69.87,94.14,54,.2)
],{sec:29567.04,glass:station,walk:[1.174,11.51,.524,'metro',.95],lens:u=>({ap:.65+(1-up(u,.31,1.52))*6.2,f:1.61+up(u,.47,2.13)*4.6,gain:.979-up(u,1.27,3.14)*.033})})
const rise=(t,u,b,p,r=0,v=-11.4)=>rail(t,u,v,Math.min(34.62,34.62-(24.01-u)*7.05/11.99),b,p,56,r)
shot(3.2,'upstairs',[
 rise(-.68,21.68,69.16,79.3),rise(.49,22.37,69.6,76.3,-.27),
 rise(2.32,23.45,70.5,84.5,.18),rise(3.23,24.035,70.8,87.3,.16),
 rise(3.86,24.69,59.21,91.8,-.46,-11.33),rise(4.92,25.89,23.43,98.28,-.95,-10.82),
 rise(5.66,26.41,1,99.67,-.69,-10.12)
],{sec:29599,glass:station,walk:[.114,5.16,.475,'metro',1.12]})
// Glance at the inside reader of the wide lane and move the right shoulder within reach.
function gate(t,m,b,p,r=0,side=0,lean=0){return [t,187.44605+m*.9446-side*.3282,292.43995+m*.3282+side*.9446,34.62-lean,b,p,57,r]}
shot(8.4,'gate',[
 gate(-.6,5.16,247,93),gate(.43,3.867,249.2,89.35,.19,.03),gate(1.26,2.665,251.4,84,.11,.062),
 gate(1.86,1.812,259.35,71.91,.72,.131,.009),gate(2.558,.988,273.15,56.4,1.1,.206,.047),
 gate(2.89,.713,271.58,56.99,.69,.181,.028),gate(3.59,-.044,255.16,73.48,.35,.078,.005),
 gate(4.88,-1.677,252.3,86.21,-.24),gate(6.7,-4.17,251.78,91)
],{sec:29604.22,door:true,glass:station,walk:[.16,6.17,.518,'gate',1],lens:u=>({f:6.1-win(u,1.29,4.92,1.27)*5.2,ap:.68+win(u,2.015,5.21,1.3)*1.54,gain:.965+up(u,3.51,6.2)*.071})})
// Wait at the crossing
shot(14.6,'crossing',[
 [-.6,159.950,276.73,35.28,229,83.65,56,-.12],[1.65,157.850,274.37,35.31,214.5,96.4,56.5,-.5],
 [3.52,156.090,272.51,35.36,209.72,100.7,56,.08],[4.61,155.810,272.22,35.36,214,98.6,55,.32],
 [5.27,155.740,272.15,35.334,215,95.3,54,.44],[6.23,155.710,272.16,35.299,211,79.4,51,.48],
 [7.82,155.660,272.17,35.27,210.4,78.9,51,.21],[11.34,155.690,272.113,35.29,209.2,80.1,51,-.51],
 [14.27,155.697,272.138,35.293,209.4,79.76,51,-.31],[16.11,155.680,272.1,35.32,209.72,82.6,52,-.13],
 [17.74,155.645,272.077,35.38,213.84,96.21,55,.36]
],{glass:april,walk:[.23,3.92,.529,'street',1],lens:u=>({f:16-15.63*win(u,4.88,17.31,1.27),ap:.34+9.1*win(u,4.93,17.25,1.18),gain:1.018+.048*(1-up(u,0,1.3))})})
shot(31.8,'firstStep',[
 [-1,144.29,246,35.31,205,90,55,0],[.21,143.37,244.44,35.36,210,92,54,.19],[1.82,142.29,242.23,35.42,218.1,92.5,53,-.44],[3.19,141.42,240.61,35.44,217.4,87.72,52,-.31],[4.73,140.47,238.94,35.45,205.7,70,52,1.14]
],{glass:april,walk:[.22,4.35,.51,'street',.91],lens:u=>({f:11-10.4*up(u,3.1,4.6),ap:.75+9*up(u,3.38,4.7)})})
shot(36.2,'firstMap',[
 [0,213,399,257,205,51,46,0,335],[1.86,192,367,244,203,50.7,46,0,322],[3.59,149,292,199,200.6,49.75,46,0,253],[5.05,93,183,106,193,50.6,51,0,147],[6.15,59.03,135,54,188.2,69,55,0,103],[6.53,54.42,116.8,41.53,187.67,86.3,55,0,79],[7,52.619,105.011,35.936,187.474,96.711,55,.233,59.36]
],{rail:true,glass:{...april,ap:.095,f:110},lens:u=>({ap:.085+.12*up(u,5.8,7),f:110-61*up(u,5,7)})})
shot(43.2,'april',[
 [0,52.61,105.02,35.93,187.6,96.63,55],[1.6,52.34,102.9,35.926,188.6,99.68,55,.37],
 [3.78,51.902,100.15,35.922,201.3,109.91,54,.81],[4.31,51.829,99.52,35.922,202,111.3,54,.8],
 [6.64,51.42,96.71,35.92,188.23,100.95,53,.11],[8.21,51.16,94.7,35.92,187.16,98.1,51,-.13]
],{glass:{...april,gold:.64,f:48,ap:.31},walk:[.19,7.52,.531,'street',.77],lens:u=>({f:48-40*win(u,1.68,6.35,1.44),ap:.24+1.53*win(u,1.68,6.35,1.53)})})
shot(50.8,'clock',[
 [-.7,45.4,53.9,35.927,189.7,100.36,51,.25],[1.72,44.898,50.968,35.92,187.63,106.1,52,-.05],[3.34,44.657,48.889,35.937,187.77,109.61,51,-.33],[4.64,44.42,47.29,35.922,187.76,103.1,52,-.28]
],{glass:{...april,f:39,ap:.16},walk:[.18,3.65,.542,'street',.77]})
shot(54.6,'door',[
 [-.51,40.768,20.63,35.963,185,104.2,58,-.21],[1.2,40.49,18.29,35.94,187,96.21,58,0],[3.6,39.974,14.947,35.94,187.45,89.4,58,.25],[5.63,39.57,12.264,36.065,187.78,90.66,58,.15],[7.29,39.24,10.054,36.17,190.62,98.12,58,-.31]
],{door:true,glass:indoors,walk:[.08,6.62,.539,'foyer',.91],lens:u=>({gain:.981+.041*up(u,4,6),warm:.11+up(u,4.3,6)*.23})})
shot(61.4,'hallway',[
 [-.57,23.68,1.45,36.22,292,88,56,.33],[1.81,20.54,1.873,36.216,279.93,89.89,56,-.31],[3.74,17.86,2.24,36.21,276.4,86.72,56,.15]
],{glass:indoors,walk:[.16,3.12,.51,'corridor',.89]})
shot(64.6,'lecture',[
 [0,31.57,-49.67,31.34,179,87.6,54,-.7],[1.32,31.62,-49.806,31.1,186.77,85.4,52,0],[2.64,31.616,-49.912,31.07,187,76.06,52,.25],[3.71,31.57,-49.97,31.01,187.72,57,51,.46]
],{glass:indoors,lens:u=>({ap:.72+8.33*up(u,2.45,3.58),f:7-6.61*up(u,2.22,3.55)})})
require('./afternoon.cjs')({shot,up,win,april,indoors})
require('./reel.cjs')({shot,up,win,april,indoors})
module.exports={FPS,START,END,tracks,frame,steps,clamp,smooth,up,win,spline}
if(require.main===module)require('fs').writeFileSync('work/footfalls.json',JSON.stringify(steps))
