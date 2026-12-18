// Join the map's two timetables once per operating day. The train table
// is keyed by route and time at the reference station. The station table
// carries the through destination, which the short track model lacks.
import { trainStops } from "./campus3dTrains.js";

const track={"MG-hiyoshi":"1","OM-mizonokuchi":"2","OM-oimachi":"3","MG-meguro":"4"};
// 2026-03-14 timetable. There are additional expresses to Nagatsuta
// (e.g. 19:37, 21:27) that do not carry the reserved-seat service.
// https://www.tokyu.co.jp/railway/ticket/q-seat/om/
const reserved=new Set(["17:07","17:37","18:07","18:52","19:22","20:07","20:37","21:07","21:47"]
  .map(s=>Number(s.slice(0,2))*60+Number(s.slice(3))));
const cache=new WeakMap();
export function stationService(prep,data,day){
  if(!prep || !data?.days)return null;
  const days=prep.days[day] && data.days[day] ? day : "weekday";
  let saved=cache.get(prep);
  if(saved?.source!==data){
    saved={source:data,day:new Map(),cabs:[],cabIndex:new Map()};
    // Reserve eight direction-only fallbacks in the train atlas.
    for(const d of Object.values(data.days))for(const list of Object.values(d))for(const [,k,j] of list){
      if(saved.cabIndex.has(k+":"+j))continue;
      saved.cabIndex.set(k+":"+j,8+saved.cabs.length);
      saved.cabs.push({type:data.types[k],dest:data.termini[j]});
    }
    cache.set(prep,saved);
  }
  if(saved.day.has(days))return saved.day.get(days);
  const schedule=prep.days[days]||[],index=new Map(),destinations=[],special=new Set();
  for(let i=0;i<schedule.length;i++){
    const [pi,min]=schedule[i],pat=prep.patterns[pi],r=prep.routes[pat.route];
    const no=track[r.key];
    if(!no)continue;
    const k=pat.ev.findIndex(([si])=>r.stops[si].name==="大岡山");
    if(k<0)continue;
    const e=trainStops(prep,pat,min)[k];
    const id=no+":"+(min+pat.ev[k][1])+":"+pat.type;
    if(index.has(id))index.set(id,null); // never guess on an ambiguous match
    else index.set(id,{i,cars:pat.cars,dep:e.dep,arr:e.arr});
  }
  let matched=0;
  const tracks={};
  for(const [no,list] of Object.entries(data.days[days])){
    tracks[no]=list.map(([min,t,d])=>{
      const v=index.get(no+":"+min+":"+data.types[t]);
      if(v){
        destinations[v.i]=saved.cabIndex.get(t+":"+d);
        if(days==="weekday" && no==="2" && v.cars===7 && reserved.has(min) &&
           data.types[t]==="急行" && data.termini[d]==="長津田"){
          special.add(v.i);
          v.reserved=true;
        }
        matched++;
      }
      return [min,t,d,v || {dep:min*60}];
    }).sort((a,b)=>a[3].dep-b[3].dep);
  }
  const result={matched,destinations,special,cabs:saved.cabs,table:{...data,days:{[days]:tracks}}};
  saved.day.set(days,result);
  return result;
}
