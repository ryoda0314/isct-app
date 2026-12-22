// Diagnostic clearance and line-of-sight plans. Not included in the film.
const fs=require('node:fs'),sharp=require('sharp'),path=require('node:path')
const root=path.resolve(__dirname,'..')
process.chdir(root)
const nav=body=>fetch('http://127.0.0.1:'+fs.readFileSync('work/nav-port.txt','utf8')+'/walk',{method:'POST',body:JSON.stringify(body)}).then(r=>r.text()).then(s=>JSON.parse(s))
async function draw(j){
 const [x,y,X,Y]=j.box
 const {rows,step}=await nav({op:'plan',...j})
 const w=j.width||890,k=w/(X-x),h=Math.round(k*(Y-y))
 let src='<svg width="'+(w+96)+'" height="'+(h+76)+'" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#142538"/><g transform="translate(51,32)">'
 const P=(a,b)=>[(a-x)*k,(Y-b)*k]
 let d={},color={'#':'#8997ac','~':'#142d46','+':'#37568a','-':'#456050','?':'#171b24'}
 rows.forEach((r,i)=>{
  let m=0
  while(m<r.length){
   let n=m+1
   while(n<r.length&&r[n]===r[m])n++
   const q=r[m],t=k*step,l=t*(n-m)
   if(q!=='.')d[q]=(d[q]||'')+'M'+(m-.5)*t+','+(i-.5)*t+'h'+l+'v'+t+'h-'+l+'z'
   m=n
  }
 })
 for(const q in d)src+='<path d="'+d[q]+'" fill="'+color[q]+'"/>'
 const ticks=j.ticks||2
 const text=(a,b,s,col,fs=13)=>'<text font-family="Arial" font-size="'+fs+'" text-anchor="middle" x="'+a+'" y="'+b+'" fill="'+col+'">'+s+'</text>'
 const line=(a,b,c,d,color,sw=1)=>'<path d="M'+a+','+b+'L'+c+','+d+'" stroke="'+color+'" stroke-width="'+sw+'" fill="none"/>'
 for(let i=Math.ceil(x);i<=X;i++)if(i%ticks===0){
  const q=P(i,0)[0];src+=line(q,0,q,h,'#fafaf743',.64)+text(q,-10,i,'#ebe8cf')+text(q,h+23,i,'#ebe8cf')
 }
 for(let i=Math.ceil(y);i<=Y;i++)if(i%ticks===0){
  const q=P(0,i)[1];src+=line(0,q,w,q,'#fafaf743',.64)+text(-23,q+5,i,'#ebe8cf')+text(w+23,q+5,i,'#ebe8cf')
 }
 const doors=await nav({op:'door',basis:j.basis,box:j.box,z:j.z})
 for(const [i,a,b] of doors)src+=line(...P(...a),...P(...b),'#68fde4',3.2)
 for(const [a,b,cap] of (j.marks||[])){
  const [u,v]=P(a,b)
  src+='<circle r="4.9" cx="'+u+'" cy="'+v+'" fill="#f68772"/>'+text(u+6,v-7,cap,'#ffe88e',13)
 }
 for(const pt of j.paths||[])src+='<polyline points="'+pt.map(v=>P(...v).join(',')).join(' ')+'" stroke="#fdd75a" stroke-width="2" fill="none"/>'
 src+='</g></svg>'
 await sharp(Buffer.from(src)).png().toFile(path.resolve('work',j.id+'.png'))
}
if(require.main===module)draw(JSON.parse(process.argv[2])).catch(e=>{console.error(e);process.exitCode=1})
module.exports={draw,nav}
