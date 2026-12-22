/* Site coordinates are metres east and south from the Honkan porte-cochère. */
const clip=require("polygon-clipping");
const fs=require("node:fs");
const {features:f}=require('../../public/map-3d/features.json');
const rnd=x=>Math.round(x*100)/100;
const point=([x,y])=>[rnd((x-139.68396)*90620),rnd((35.60496-y)*110950)];
const signed=(a)=>a.reduce((s,[x,y],i)=>{let [u,v]=a[(i+1)%a.length];return s+x*v-y*u},0)*.5;
const area=(p)=>Math.abs(signed(p));
const length=(p)=>p.reduce((s,[x,y],i)=>i?s+Math.hypot(x-p[i-1][0],y-p[i-1][1]):0,0);
const all=f.map(o=>{let a=o.coords.map(point),A=area(a);
  return {...o,a,A,x:a.reduce((s,z)=>s+z[0],0)/a.length,y:a.reduce((s,z)=>s+z[1],0)/a.length}
}).filter(o=>o.a.some(([x,y])=>x>-400&&x<350&&y>-380&&y<235));
function merge(polys){
 if(!polys.length)return [];
 return clip.union(...polys.map(a=>[a])).filter(p=>area(p[0])>1).map(p=>p.filter(a=>area(a)>.8).map(a=>a.slice(0,-1).map(([x,y])=>[rnd(x),rnd(y)]).flat()));
}
const data={};
const walls=[],road=[],buildings=[],main=[],lines=[],trees=[],stairs=[],rails=[],cross=[],bridges=[];
const grounds=[],greens=[],lawns=[],squares=[],deck=[],smooth=[];
for(let o of all){
 const {id,type,kind:k,x,y,A,a,height:h,width:w}=o;
 if(type==='building' && A>2.8 && (h>1.5||A>70) && !/parked|bench|coping|sign-|bike-|^hon-dry-|^hon-v-|^hyx-gate/.test(id)){
   const isMain=/^hon-/.test(id);
   if (isMain) main.push(a); else buildings.push(a);
   if(A>6&&h>1.5)lines.push([h,a.flat()]);
 }
 if(type==='wall'&&length(a)>3)walls.push(a.flat());
 if(type==='tree'&&o.crown>1.25) trees.push([a[0][0],a[0][1],rnd(o.crown*.475),k==='cherry'?1:k==='cedar'?2:0]);
 if(type==='road')road.push([w??5,a.flat()]);
 if(type==='track')rails.push(a.flat());
 if(type==='stairs')stairs.push([w??2,a.flat()]);
 if(type==='slope'||type==='bridge')bridges.push([w??2,a.flat()]);
 if(type==='crosswalk')cross.push([w??3,a.flat()]);
 if(type==='terrace' && A>12)grounds.push(a.flat());
 if(type==='surface'&&A>.6){
   if(/^(green|shrubs|soil|grove|lawn|turf)$/.test(k)) (k==='lawn'||k==='turf'?lawns:greens).push(a.flat());
   else if(/road|darkAsphalt|yard/i.test(k))smooth.push(a.flat());
   else if(/^(deck|wood)$/.test(k))deck.push(a.flat());
   else squares.push(a.flat());
 }
}
Object.assign(data,{walls,road,trees,stairs,rails,cross,bridges,grounds,greens,lawns,squares,deck,smooth,
   lines:lines.sort((a,b)=>a[0]-b[0]),buildings:merge(buildings),main:merge(main)});
for(let k in data)console.log(k,data[k].length,JSON.stringify(data[k]).length);
fs.writeFileSync('atlas.js','/* Survey geometry from public/map-3d/features.json. Regenerate with node extract.cjs. */\nwindow.ookayamaAtlas='+JSON.stringify(data)+';\n');
