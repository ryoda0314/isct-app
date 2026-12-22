function project(m,x,y,z){
 const deg=Math.PI/180, lat=35.6048, my=l=>Math.log((1+Math.sin(l*deg))/(1-Math.sin(l*deg)))/(4*Math.PI)
 const a=x/(111320*Math.cos(lat*deg))*1048576/360
 const b=(my(lat)-my(lat+y/110950))*1048576
 const mul=i=>a*m[i]+b*m[i+4]+z*m[i+8]+m[i+12]
 return [(1+mul(0)/mul(3))*960,(1-mul(1)/mul(3))*540]
}
if(typeof module!=="undefined")module.exports=project
