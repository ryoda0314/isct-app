import {NAV_SPOTS,computeRoute,navGraph} from '../../campus-sns/hooks/useNavigation.js'
import {toXY} from '../../campus-sns/campusCoordinates.js'
import fs from 'node:fs'
const graph=navGraph()
const route=computeRoute(graph,{origin:'gate_main',destination:'main'})
const morning=route.coords.map(({lng,lat})=>{
 const [x,y]=toXY([lng,lat])
 return [x,y,34.32-Math.min(1,Math.max(0,(y-135)/60))*.415]
})
const markers={}
for(const p of NAV_SPOTS.filter(s=>['main','main_lec','taki','lib','gate_main','sakura'].includes(s.id)))markers[p.id]=[p.label,...toXY([p.lng,p.lat])]
fs.writeFileSync('work/routes.json',JSON.stringify({morning,distance:route.distance,markers}))
console.log('Front gate to Main',route.distance,'m',morning.length,'points',markers)
