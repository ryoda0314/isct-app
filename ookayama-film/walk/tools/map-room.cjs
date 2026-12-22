// A simple local index. A scene link is live once its checked screening
// file appears on the progress page. No server or viewer installation.
const fs=require('node:fs'),path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
const source=JSON.parse(fs.readFileSync('work/qa/map-anchors.json','utf8'))
const groups=[[0,'30-First-Half'],[8,'31-Honkan'],[11,'32-East-South'],[15,'33-Ishikawadai'],[19,'34-West'],[23,'35-Pond'],[26,'36-Railway'],[29,'37-Home']]
source.anchors.forEach(a=>a.link=groups.findLast(g=>g[0]<=Number(a.n))[1]+'.html')
const template=fs.readFileSync('tools/map-room.html','utf8')
const extra=fs.readFileSync('tools/index-map.css','utf8').split('.hotspot{').at(-1).split('@media')[0]
fs.copyFileSync('work/qa/map-paper.jpg','preview/36-Walk-Map.jpg')
fs.writeFileSync('preview/36-Walk-Map.html',template.replace('{{data}}',()=>JSON.stringify(source)).replace('{{style}}',()=>'.hotspot{'+extra))
