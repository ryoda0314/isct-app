// A printed geographical index to the camera rolls. Distances between
// different rolls are left blank, including the gap between station visits.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp')
const {frame}=require('./locomotion.cjs'),{get}=require('./edit.cjs')
const route=require('./route.cjs')
process.chdir(path.resolve(__dirname,'..'))
const read=k=>JSON.parse(fs.readFileSync(k,'utf8')),A=read('work/atlas.json')
const W=1728,H=2444,S=2.04,off=[1052,1160],X=n=>off[0]+S*n,Y=n=>off[1]-S*n
const ink='#18374a',paper='#faf9f4',fog='#51696b',accent='#af5248',rule='#aebeb9',white='#fffefa'
const serif='Yu Mincho',sans='Yu Gothic',nums='Georgia'
const colors=['#b44e42','#3a5d8b','#117368','#794867']
const colour=i=>colors[i<=10?0:i<=18?1:i<=28?2:3]
const two=i=>('0'+i).slice(-2)
const clock=f=>two(Math.floor(f/3600))+':'+two(Math.floor(f/60)%60)
const round=n=>Math.round(n*10)/10
let at=0
const data=route.map(({id},i)=>{
 const c=get(id),log='work/takes/'+c.key+'.json'
 if(process.argv.includes('--release')&&!fs.existsSync(log))throw Error('Unrecorded '+id)
 const shot=fs.existsSync(log)?read(log).shot:require('../chapters/'+id+'.cjs').shots[0]
 const pts=[]
 for(let j=0;j<c.frames+11;j+=12){
  const [x,y]=frame(shot,Math.min(c.frames-1,j)).a
  pts.push([round(X(x)),round(Y(y))])
 }
 const t=clock(at)
 at+=c.frames
 return {...c,t,pts,index:i,colour:colour(i),n:two(i)}
})
const pos=p=>p.map(round).join(',')
const line=(x,y,a,b,stroke=rule,w=1.2)=>'<path d="M'+pos([x,y])+' L'+pos([a,b])+'" fill="none" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const circ=(x,y,r,fill,edge='none',sw=1)=>'<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+r+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="'+sw+'"/>'
const box=(x,y,w,h,fill,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" '+extra+'/>'
const txt=(x,y,text,size=24,opts={})=>{
 const {font=sans,fill=ink,ls=1.1,anchor='start',wt=600,extra=''}=opts
 return '<text font-family="'+font+'" font-size="'+size+'" font-weight="'+wt+'" letter-spacing="'+ls+'" fill="'+fill+'" text-anchor="'+anchor+'" x="'+round(x)+'" y="'+round(y)+'" '+extra+'>'+text+'</text>'
}
function streetplan(){
 let svg=box(0,0,W,H,paper)+'<defs><clipPath id="map"><rect x="36" y="203" width="'+(W-72)+'" height="2153" rx="3"/></clipPath></defs><g clip-path="url(#map)">'+box(36,203,W-72,2153,'#eeeDE4')
 const batch=(key,fill,line='none',width=1,close=true,extra='')=>{
  svg+='<g fill="'+fill+'" stroke="'+line+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round" '+extra+'>'
  for(const p of A[key]){
   const pts=[]
   for(let i=0;i<p.length;i+=2)pts.push([round(X(p[i])),round(Y(p[i+1]))])
   svg+='<path d="M'+pts.map(pos).join('L')+(close?'Z':'')+'" fill-rule="evenodd"/>'
  }
  svg+='</g>'
 }
 batch('park','#d8e4d1');batch('green','#d0e2cb');batch('court','#eee1c9');batch('paving','#e1dfd6')
 batch('water','#a7d6d4','#92c3c7',1.3)
 for(const [k,d] of [['major',10.6],['mid',5.5],['minor',3.1],['ped',1.67],['bridge',3.6]])batch(k,'none','#fffcf4',d*S,false)
 batch('blocks','#e5e1d8','#d5d3ca',.63)
 batch('built','#c0c8be','none',0,true,'transform="translate(5,7)" opacity=".69"')
 batch('built','#d6dcda','#a2b0b1',1.3)
 batch('built','#f7f6ef','#c6cecd',1.15,true,'transform="translate(-.8,-2.4)"')
 batch('rail','none','#839b9c',4.6,false)
 batch('tunnel','none','#91a2a5',2.2,false,'stroke-dasharray="5 8"')
 batch('rail','none','#faf9f3',2,false,'stroke-dasharray="6 5"')
 for(const [x,y,r,pink] of A.trees)svg+=circ(X(x),Y(y),round(Math.max(3,r*S*.93)),pink?'#eec0bd':'#aac5a6',pink?'#e1aaa7':'#99bb9f',.8)
 return svg
}
function paths(){
 let svg='<g fill="none" stroke-linecap="round" stroke-linejoin="round">'
 for(const back of [true,false])for(const c of data){
  const dash=c.index===0?' stroke-dasharray="3 6"':''
  svg+='<path d="M'+c.pts.map(pos).join('L')+'" stroke="'+(back?white:c.colour)+'" stroke-width="'+(back?10.6:5.6)+'"'+dash+'/>'
 }
 svg+='</g>'
 for(const c of data)for(const [x,y] of [c.pts[0],c.pts.at(-1)])svg+=circ(x,y,5.1,c.colour,white,2)
 return svg
}
async function make(){
 const {v,anchors}=require('./print-map.cjs')({data,W,H,X,Y,round,txt,box,circ,line,colour,ink,paper,fog,white,accent,rule,serif,sans,nums,S})
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'">'+streetplan()+paths()+v+'</svg>'
 await sharp(Buffer.from(svg)).jpeg({quality:96,chromaSubsampling:'4:4:4'}).toFile('work/qa/map-paper.jpg')
 fs.writeFileSync('work/qa/map-anchors.json',JSON.stringify({W,H,anchors}))
 if(process.argv.includes('--release'))fs.copyFileSync('work/qa/map-paper.jpg','Walk-Map.jpg')
 await sharp(Buffer.from(svg)).resize(1120).jpeg({quality:91}).toFile('work/qa/route-draft.jpg')
}
if(require.main===module)make().catch(e=>{console.error(e);process.exitCode=1})
