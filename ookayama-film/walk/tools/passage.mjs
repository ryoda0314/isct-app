import {sampleSite} from '../../../scripts/ookayama/ground-test.mjs'
import {toXY,toLngLat,preparePaving} from '../../../campus-sns/campus3dFeatures.js'
const {features,dem,groundAt}=await sampleSite({detail:true,day:"2026-04-03",fixtures:false})
const cut=features.find(f=>f.id==='oky-rail-passage')
const p=cut.coords.map(toXY),n=p.length/2
const mid=i=>p[i].map((u,j)=>(u+p[p.length-1-i][j])*.5)
const [x,y]=mid(0),[X,Y]=mid(n-1),L=Math.hypot(X-x,Y-y),a=(X-x)/L,b=(Y-y)/L
const xy=(s,v)=>[x+s*a+v*b,y+s*b-v*a]
const round=t=>Math.round(t*100)/100
const sv=([px,py])=>[round((px-x)*a+(py-y)*b),round((px-x)*b-(py-y)*a)]
const surveyed=features.filter(f=>f.grade).map(preparePaving).filter(Boolean)
const box=(q,dim)=>[Math.min(...q.map(i=>i[dim])),Math.max(...q.map(i=>i[dim]))]
console.log('local',x,y,L,a,b)
for(const f of features){
 if(!f.coords?.length || !['surface','terrace','slope','bridge','line','fence','dig','wall','marking'].includes(f.type))continue
 const path=f.coords.map(toXY).map(sv)
 const [j,k]=box(path,0),[u,v]=box(path,1)
 if(k< -4||j>L+5||v< -4.42||u>4.42)continue
 const P=process.argv.slice(2)
 if(P.includes(f.id))console.log(f.id,JSON.stringify(path.map((p,i)=>[...p,f.grade?.[i]]).filter(([s,v])=>s>-2.5&&Math.abs(v)<8)))
 else if(!P.length)console.log(f.id,f.type,f.kind||'-',f.paving||'',f.grade?.length||'-',j,k,u,v)
}
if(!process.argv[2])for(const s of [-4,-3,-2,-1,-.4,0,.5,1,3,8,19.6,L-4,L-2,L-1.2,L-.5,L,L+.42,L+1,L+2,L+4]){
 const row=[]
 for(const v of [-4,-3.6,-3.1,-2.3,-1,0,1,2.3,3.1,3.6,4]){
  const [x,y]=xy(s,v)
  row.push(round(groundAt(toLngLat([x,y]))))
 }
 const [xx,yy]=xy(s,0)
 console.log(round(s),row.join(' '),surveyed.filter(p=>p.heightAt(xx,yy)!=null).map(p=>p.f.id).join(' '))
}

if(process.argv.includes('road'))for(const s of [-1.5,-.65,-.19,0,.88,1.6,2.44]){
 const row=[]
 for(let v=-3.5;v<=3.55;v+=.25){
  const [x,y]=xy(s,v)
  let list=surveyed.filter(p=>!p.f.terrainOnly&&p.heightAt(x,y)!=null).map(p=>p.f.id.replace('w9-north-','').split('-').map(q=>q[0]).join('')+' '+round(p.heightAt(x,y)))
  if(list.length)row.push(v+':'+list.join(','))
 }
 console.log(s,row.join('|'))
}
if(process.argv.includes('path')) {
 const {default:{frame}}=await import('./locomotion.cjs')
 const {default:{shots}}=await import('../chapters/field.cjs')
 for(let t=39;t<67;t+=1){const [j,k,h]=frame(shots[0],t*60).a;console.log(t,...sv([j,k]),round(h),round(groundAt(toLngLat([j,k]))))}
}

if(process.argv.includes('mouth')){
 const ys=Array.from({length:20},(_,i)=>4.5-i*.5)
 console.log('v s',ys.map(y=>('    '+y).slice(-4)).join(' '))
 for(let s=37;s<48.05;s+=.5)console.log(('    '+s).slice(-4),ys.map(v=>('    '+Math.round(100*(groundAt(toLngLat(xy(s,v)))-20))).slice(-4)).join(' '))
}

if(process.argv.includes('wings')){
 for(const pts of [
  [[37.61,-3.51,37.61,-5.42],[38.61,-3.62,38.67,-5.48],[39.34,-3.83,39.61,-5.71],[39.88,-4.12,40.13,-5.85],[40.36,-4.49,40.73,-6.11],[40.64,-5.06,40.98,-6.51],[40.95,-5.86,41.45,-6.68]],
  [[37.62,3.54,37.62,4.94],[38.23,3.4,39.06,4.94],[38.98,3,40.45,4.83],[39.54,2.14,42.14,3.94],[39.83,1.29,42.67,3.04],[40.14,.63,43.11,2.06],[40.56,.03,43.62,.9],[41.2,-.51,44.13,-.24],[41.94,-1.21,44.64,-1.37],[42.76,-2.01,45.19,-2.57],[43.63,-3.01,45.71,-3.73],[44.51,-3.99,45.94,-4.14]]
 ])for(let [s,v,t,w] of pts)console.log(s,v,round(groundAt(toLngLat(xy(s,v)))),t,w,round(groundAt(toLngLat(xy(t,w)))))
}
