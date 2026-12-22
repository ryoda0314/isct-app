// A location change is the only place where a picture cut can occur.
// Programme time is integer frames throughout (one frame = 800 stereo samples).
const route=require('./route.cjs'),fs=require('node:fs'),path=require('node:path')
const {plates}=require('./lettering.cjs')
const root=path.resolve(__dirname,'..')
if(require.main===module)process.chdir(root)
const details={
 daybreak:{frames:[[4.01,11.76,'start']],thumb:7.44},
 arrival:{from:2.99,to:7.49,thumb:5.78,frames:[[29.66,33.595,'中央改札']],points:[[0,'車内'],[3.083,'ホーム'],[10.24,'階段'],[24.05,'コンコース'],[34.93,'中央改札'],[41.41,'駅前広場']]},
 square:{from:.57,to:4.91,thumb:14.816,frames:[[11.866,15.856,'大岡山駅と東急病院'],[30.083,34.443,'東急ストア 大岡山店']]},
 kuramae:{thumb:44.52,frames:[[27.51,31.817,'ロイアルブルーホール'],[40.356,45.013,'くらまえホール']]},
 entrance:{thumb:24.18,frames:[[13.6,17.844,'百年記念館'],[45.2,49.942,'Taki Plaza　緑の段々屋根']]},
 plaza:{thumb:112.584,frames:[[6.544,10.864,'2階　数学時計'],[38.84,43.778,'1階　陶板レリーフ'],[67.17,72.19,'地下1階　ラウンジ'],[90.669,94.876,'図書コーナー'],[105.277,109.924,'地下2階　イベントスペース'],[143.7,147.932,'ワークショップルーム']]},
 library:{thumb:72.29,frames:[[8.267,12.503,'2階　学習棟'],[47.325,51.47,'地下1階　入館ゲート'],[66.333,70.87,'北側の閲覧席'],[108.817,113.538,'地下2階　吹き抜け'],[129.865,134.33,'書架と閲覧席']]},
 auditorium:{thumb:24.261,frames:[[19.874,24.412,'客席　中央通路'],[43.524,47.837,'舞台から']]},
 honkan:{thumb:22.465,frames:[[20.94,25.46,'本館　時計塔'],[44.643,49.221,'玄関ホール'],[58.944,63.398,'西側の廊下']]},
 classrooms:{thumb:19.96,frames:[[16.85,21.83,'M-B104'],[39.11,44.1,'M-B107']]},
 dining:{thumb:11.19},
 east:{thumb:52.621,frames:[[6.44,10.054,'東2号館'],[37.955,41.944,'東1号館'],[52.166,56.02,'サークル棟1']]},
 south:{thumb:45.211,frames:[[14.956,19.44,'南8号館'],[44.122,49.234,'南1号館']]},
 slope:{thumb:47.584,frames:[[9.216,12.952,'南6号館'],[22.224,26.826,'南5号館'],[33.447,37.862,'南講義棟'],[45.982,50.364,'石川台通用門']]},
 ridge:{thumb:19.428,frames:[[7.474,12.106,'石川台7号館　ピロティ'],[22.756,26.98,'石川台3号館'],[32.528,36.427,'石川台2号館'],[52.886,58.113,'石川台1号館']]},
 courts:{thumb:48.957,frames:[[19.334,24.195,'石川台8号館'],[46.67,50.624,'石川台9号館'],[55.526,58.864,'石川台5号館']]},
 portico:{thumb:12.542},
 residence:{thumb:3.434,frames:[[13.341,18.544,'国際交流会館　東階段']]},
 links:{thumb:43.677,frames:[[5.506,9.973,'西7号館　連絡橋'],[32.54,36.614,'西4号館　3階'],[54.377,59.822,'西講義棟1・2']]},
 west:{thumb:30.883,frames:[[16.058,21.22,'西8号館E棟'],[30.237,35.134,'西1号館前　大階段'],[56.676,60.944,'体育館前'],[67.175,71.455,'西8号館E棟　通り抜け'],[84.906,90.252,'西8号館W棟']]},
 nine:{thumb:66.287,frames:[[18.867,23.787,'西9号館　東階段'],[41.944,46.065,'2階　ホワイエ'],[52.036,57.227,'ディジタル多目的ホール']]},
 terrace:{thumb:15.134,frames:[[12.23,16.73,'2階　窓ぎわの席'],[39.417,44.23,'東デッキ']]},
 field:{thumb:24.88,frames:[[23.41,28.52,'西6号館'],[43.125,47.641,'北地区への連絡通路'],[61.867,66.266,'北地区へ']]},
 labs:{thumb:10.71,frames:[[10.223,14.815,'北3号館'],[21.076,25.788,'北1・2号館の連絡橋'],[33.28,37.679,'北2号館'],[50.566,55.672,'北実験棟の通り']]},
 pond:{thumb:20.499,frames:[[17.643,21.537,'池の南岸'],[35.081,39.256,'ワグネル記念碑'],[55.17,59.434,'東岸の園路'],[74.141,78.311,'北岸から']]},
 north:{thumb:43.224,frames:[[5.614,9.62,'80年記念館'],[30.522,34.977,'大岡山駅の掘割'],[40.519,44.921,'大井町線と目黒線']]},
 green:{thumb:25.141,frames:[[13.821,17.916,'緑が丘への連絡橋']]},
 school:{thumb:23.74,frames:[[20.921,26.237,'附属高校の新校舎']]},
 dusk:{thumb:2.548,frames:[[5.591,9.386,'大岡山図書館'],[20.546,25.071,'大階段'],[36.878,41.048,'屋上庭園']]},
 skyway:{thumb:32.049,frames:[[14.771,19.333,'蔵前会館　渡り廊下'],[32.014,36.74,'2階デッキ']]},
 home:{thumb:1.66,frames:[[11.12,15.166,'3番線　大井町行き'],[33.168,40.2,'end']]},
 window:{from:.81,to:5.12,display:'窓ぎわの席',zone:'セブン-イレブン　イートイン',thumb:15.84,points:[[0,'イートイン'],[8.43,'丸テーブル'],[14.42,'窓ぎわの席']]}
}
function get(id){
 const c=route.find(q=>q.id===id)
 if(!c)throw Error('Unknown area '+id)
 const q=require('../chapters/'+id+'.cjs')
 if(q.shots.length!==1||q.shots[0].frames!==q.n||q.shots[0].start!==0||q.id!==id)throw Error('Single roll required in '+id)
 const shot=q.shots[0],d=details[id]||{},n=q.n/60
 const list=[]
 if(id!=='daybreak')list.push([d.from??.62,d.to??5.11,'chapter'])
 list.push(...(d.frames||[]))
 let last=0
 const events=list.map(([start,end,title],i)=>{
  if(start<last||start<0||end>n||end-start<1.46)throw Error('Check timing for '+id+' / '+title)
  last=end
  const type=['chapter','start','end'].includes(title)?title:'label'
  return {id:'p-'+id+'-'+i,type,zone:d.zone??c.area,title:type==='chapter'?(d.display??c.title):title,number:c.n,start:Math.round(start*60),end:Math.round(end*60),fade:type==='start'?62:type==='end'?72:type==='chapter'?32:24}
 })
 return {...c,key:shot.id,events,markers:d.points||shot.markers||[[0,c.title]],frames:q.n,duration:n,thumb:d.thumb??n*.43,desc:q.sub||'',time:q.time}
}
async function run(){
 let ids=process.argv.slice(3)
 if(!ids.length)ids=route.filter(x=>fs.existsSync('chapters/'+x.id+'.cjs')).map(x=>x.id)
 const data=ids.map(get)
 if(process.argv[2]==='plates')await plates(data.flatMap(c=>c.events))
 if(process.argv[2]==='areas'){
  process.stdout.write(JSON.stringify(data))
  return
 }
 if(process.argv[2]==='route'){process.stdout.write(JSON.stringify(route));return}
 for(const q of data)console.log(q.id,q.frames,q.duration,q.events.length)
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
module.exports={get}
