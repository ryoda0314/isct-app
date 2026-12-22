// Validate the platform transfer against the map's passenger train and
// platform doors. The ground-only walk test has no floor inside a vehicle.
import assert from 'node:assert/strict'
export function alight({frame,shot,roster,prep,service,psd,trainsAt,projectOnRoute,doorDistance,psdOpen}){
 const trip=roster.find(q=>q.no===1&&q.arr<=shot.sec&&q.dep>=shot.sec+3)
 assert.ok(trip)
 const route=prep.routes[trip.k]
 const positions=[],doors=new Set()
 for(let k=0;k<=4*60;k++){
  const {a,sec}=frame(shot,k)
  const p=a.slice(0,2),t=k/60
  const moving=trainsAt(prep,{day:'weekday',sec},service)
  const train=moving.find(tr=>tr.route===trip.k&&Math.abs(tr.s-trip.s)<.05)
  assert.ok(train&&train.cars===trip.cars,'no coach at '+t)
  assert.equal(service.cabs[train.cab-8]?.dest,trip.sign.dest,'arrival destination at '+t)
  const foot=projectOnRoute(route,p)
  const along=Math.abs(doorDistance(train,foot.s))
  const current={k,dist:foot.d,door:along}
  if(foot.d>=1.19&&foot.d<=2.11){
   const close=psd.map(({d},j)=>{
    const x=(d.a[0]+d.b[0])/2,y=(d.a[1]+d.b[1])/2
    return {j,d,dist:Math.hypot(x-p[0],y-p[1]),x,y}
   }).sort((a,b)=>a.dist-b.dist)[0]
   const {d,j,x,y}=close
   doors.add(j)
   const dx=d.b[0]-d.a[0],dy=d.b[1]-d.a[1],w=Math.hypot(dx,dy)
   const side=Math.abs((p[0]-x)*dx+(p[1]-y)*dy)/w
   Object.assign(current,{j,track:d.track,open:train.open,barrier:psdOpen([psd[j]],[train])[0],side,room:Math.min(train.open*w/2-side,.65*train.open-along)})
  }
  positions.push(current)
 }
 const passage=positions.filter(v=>v.j!=null)
 assert.ok(passage.length>22&&doors.size===1)
 const first=passage[0].k,last=passage.at(-1).k
 const overview={
  startSecond:shot.sec,platform:trip.no,train:trip.sign.dest,coachCount:trip.cars,opening:passage[0].j,
  start:positions[0].dist,end:positions.at(-1).dist,first:first/60,last:last/60,through:passage.length,
  trainOffset:Math.max(...passage.map(v=>v.door)),platformOffset:Math.max(...passage.map(v=>v.side)),
  nearestEdge:Math.min(...passage.map(v=>v.room))
 }
 console.log('alighting',JSON.stringify(overview))
 assert.ok(positions[0].dist<1.17&&positions.at(-1).dist>2.5)
 assert.equal(passage.length,last-first+1)
 for(const v of passage){
  assert.equal(v.track,'stntrk-1')
  assert.equal(v.open,1)
  assert.equal(v.barrier,1)
  assert.ok(v.room>.28,JSON.stringify(v))
  assert.ok(positions[v.k-1].dist<v.dist)
 }
 return overview
}
