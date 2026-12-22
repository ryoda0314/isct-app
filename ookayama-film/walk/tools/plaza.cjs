// Grid coordinates in the architectural model of Taki Plaza.
module.exports=({add,axis},z=0)=>{
 const to=axis(Math.asin(.11543992688867587)*180/Math.PI,84.2095248165,133.30642500006,33.904834594369476+z)
 return function shoot(id,dur,name,marks,o={}){
  return add(id,dur,name,marks.map(([t,a,b,bearing,pitch=90,fov=53,h=1.605,r=0,d=6.78])=>[t,to(a,b,h,bearing,pitch,fov,r,d)]),o)
 }
}
