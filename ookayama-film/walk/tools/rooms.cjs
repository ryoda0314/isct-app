// A fixed list for the entire film. Never stream interiors by camera proximity.
const floors=require('../../../public/map-3d/features.json').features.filter(f=>f.type==='floor')
if(floors.some(f=>!f.host))throw Error('Unnamed interior')
const hosts=[...new Set(floors.map(f=>f.host))]
if(!hosts.includes('s4-7e-box')||!hosts.includes('s8-bridge'))throw Error('Southern interiors missing')
module.exports=hosts

