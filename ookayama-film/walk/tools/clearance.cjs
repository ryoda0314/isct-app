// Measure available dolly travel in the real collision world, on the floor of the stop.
// X is local right and Y is along the sightline. Each result also contains a plan
// for checking where a curve, a pause or a change of camera height is plausible.
module.exports=async function clearance(run,j,stops){
 const wanted=stops.filter(s=>j.clearance===true||j.clearance.includes(s.key))
 const radius=j.radius??9, step=j.step??.25
 return run(({wanted,radius,step})=>{
  const w=film.worldForView(),r=Math.round(radius/step),all={}
  for(const {key,a} of wanted){
   const [x,y,h,b]=a,cs=Math.cos(b*Math.PI/180),sn=Math.sin(b*Math.PI/180)
   const z0=h-1.605
   function point(u,v){
    const xx=x+u*cs+v*sn,yy=y-u*sn+v*cs
    const f=w.floorBelow(xx,yy,z0+.48)
    if(!f||Math.abs(f.z-z0)>.48)return '~'
    if(w.blocked(xx,yy,f.z))return '#'
    if(f.z>z0+.145)return '+'
    if(f.z<z0-.145)return '-'
    return '.'
   }
   let plan=[]
   for(let v=r;v>=-r;v--){
    let t=''
    for(let u=-r;u<=r;u++)t+=point(u*step,v*step)
    plan.push(t)
   }
   const rays=[]
   for(let k=0;k<16;k++){
    const u=Math.sin(k*Math.PI/8),v=Math.cos(k*Math.PI/8)
    let d=.063
    for(;d<radius;d+=.063){
     if([-.12,0,.12].some(x=>'#~'.includes(point(d*u+x*v,d*v-x*u))))break
    }
    rays.push(+Math.max(0,d-.063).toFixed(2))
   }
   all[key]={a,step,r,plan,rays}
  }
  return all
 },{wanted,radius,step})
}
