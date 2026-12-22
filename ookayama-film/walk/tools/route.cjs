// One uninterrupted camera roll per location. Markers only set labels and seek points.
const route=[
 ['daybreak','寄り道日和。','プロローグ','A day in Ookayama'],
 ['arrival','大岡山駅','駅と街','From the train'],
 ['square','駅前の広場','駅と街','The town square'],
 ['kuramae','東工大蔵前会館','駅と街','Kuramae Hall'],
 ['entrance','正門と百年記念館','大岡山','The main gate'],
 ['plaza','Taki Plaza','大岡山','Through Taki Plaza'],
 ['library','大岡山図書館','大岡山','Inside the library'],
 ['auditorium','70周年記念講堂','大岡山','The auditorium'],
 ['honkan','桜並木から本館へ','大岡山','The cherry-lined avenue'],
 ['classrooms','講義室を訪ねて','本館','Lecture rooms'],
 ['dining','第二食堂','本館','Lunch on campus'],
 ['east','東地区の小径','大岡山','East campus'],
 ['south','南地区を歩く','大岡山','Along the south avenues'],
 ['window','窓ぎわの席','南4号館','A window seat'],
 ['slope','坂を下って','南地区','Down the hill'],
 ['ridge','石川台へ','石川台','Up to Ishikawadai'],
 ['courts','石川台の中庭','石川台','The courtyards'],
 ['portico','石川台6号館','石川台','The long canopy'],
 ['residence','国際交流の道','石川台','Around the residences'],
 ['links','空中の渡り廊下','西地区','Over the walkways'],
 ['west','西地区の大階段','西地区','Steps and arches'],
 ['nine','西1号館から西9号館へ','西地区','Inside the fan-shaped hall'],
 ['terrace','つばめテラス','西5号館','Tsubame Terrace'],
 ['field','グラウンドを渡る風','大岡山','Around the playing field'],
 ['labs','北地区のピロティ','北地区','The north laboratories'],
 ['pond','ひょうたん池','北地区','The pond'],
 ['north','ロマンス坂','北地区','The north slope'],
 ['green','呑川沿いの緑道','緑が丘','Along the Nomigawa'],
 ['school','緑が丘の校舎','緑が丘','The school on the hill'],
 ['dusk','日暮れのキャンパス','大岡山','At the end of the day'],
 ['skyway','夕空の歩道橋','蔵前会館','The skyway'],
 ['home','帰りの電車','大岡山駅','The train home']
].map(([id,title,area,en],n)=>({id,title,area,en,refs:[id],n}))
module.exports=route
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path')
 const chapters=[]
 for(const c of route)for(const r of c.refs){
  const src=path.resolve(__dirname,'../chapters/'+r+'.cjs')
  if(fs.existsSync(src)){
   const q=require(src)
   if(q.shots.length!==1||q.id!==r)throw Error('A separate camera roll was found within '+r)
   const complete=q.shots.filter(s=>fs.existsSync(path.resolve(__dirname,'../work/takes/'+s.id+'.json')))
   const filmed=complete.reduce((n,s)=>n+s.frames,0)
   chapters.push([r,q.n,filmed,q.shots.length,complete.length])
   console.log(r,...[q.n/60,+((filmed/60).toFixed(3)),q.shots.length,complete.length])
  }
 }
 console.log('all',chapters.reduce(([k,n,t,a,b],[,x,y,i,j])=>[k+1,n+x,t+y,a+i,b+j],[0,0,0,0,0]))
}
