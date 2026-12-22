// One unit = one metre. The lens pitch is 90 degrees on the horizon.
const mix=(a,b,t)=>a+(b-a)*t
const ease=t=>t*t*(3-2*t)
const sat=x=>Math.max(0,Math.min(1,x))
const between=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
function spline(keys,t){
 let k=0;while(k<keys.length-2&&t>keys[k+1][0])k++
 const a=keys[k],b=keys[k+1],c=keys[k-1]||a,d=keys[k+2]||b,h=b[0]-a[0],u=sat((t-a[0])/h)
 return a.map((x,i)=>{
  const m=(b[i]-c[i])/(b[0]-c[0])*h,n=(d[i]-x)/(d[0]-a[0])*h
  return mix(x,b[i],ease(u))+u*(1-u)*((1-u)*m-u*n)
 }).slice(1)
}
const tower=(angle,r,z,az,fov)=>{
 const a=angle*Math.PI/180
 return [38.59+Math.sin(a)*r,1.85+Math.cos(a)*r,z,180+angle,90+Math.atan2(az-z,r)*180/Math.PI,fov]
}
const flight=[
 [3,281,268,292,234,47,40,0,298],
 [4,234,269,253,226,48,41,0,276],
 [5.5,162,260,204,211,49,42,-1,229],
 [7,98,222,157,197,51,43,-1.5,170],
 [8.3,64,178,107,191,56,46,-.8,112],
 [9.3,56.2,145,68,188.2,68,50,0,61],
 [10.25,53.52,118,43,187.6,87,54,0,24],
 [11.1,51.75,101,36.8,187.5,96.2,56,0,11],
 [12,50.54,92,35.99,187.5,97.3,55,0,10],
 [13,49.69,85.6,35.97,187.5,98.5,53,0,10],
 [14,48.84,79.2,35.92,187.5,100,51,0,10]
]
const shots=[
 {name:'glide',a:3,b:14,pose:t=>spline(flight,t)},
 {name:'dial',a:14,b:16,pose:(_,u)=>tower(mix(33,5,u),mix(43,33,u),mix(60,67,u),62.4,29)},
 {name:'roof',a:16,b:19,from:[62,190,60,131,64,44],to:[78,203,45,155,78,44]},
 {name:'plaza',a:19,b:22,from:[115.2,156.7,35.35,229,92,60],to:[112,154.6,35.72,241,94,57]},
 {name:'books',a:22,b:24.5,from:[61.68,197.67,30.67,-17.5,91,56],to:[60.76,200.56,30.94,-17.5,90.4,54]},
 {name:'reading',a:24.5,b:26,from:[65.75,183.99,30.95,48,93,62],to:[67.3,184.22,31.15,41,90.3,60]},
 {name:'hall',a:26,b:28,from:[17.65,119.06,36.91,277.7,81,51],to:[13.3,119.64,35.8,277.7,85,54]},
 {name:'time',a:28,b:32,pose:(_,u)=>{const v=Math.max(0,u-.71)/.29;const travel=u-.29*v*v*(1-v/3);return tower(mix(-8,16,travel),mix(62,70,travel),mix(36,42,u)+.7*v*v,50,43)}},
 {name:'sky',a:32,b:36.5,from:[60,112,71,189,79,42],to:[175,230,148,211,59,46]}
]
function find(t){
 const shot=shots.find(s=>t>=s.a&&t<s.b)||shots[0],u=sat((t-shot.a)/(shot.b-shot.a))
 return shot.pose?shot.pose(t,u):between(shot.from,shot.to,.75*u+.25*ease(u))
}
module.exports={shots,find,tower}
