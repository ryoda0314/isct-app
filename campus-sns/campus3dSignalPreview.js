// Local playback for the station crossing in 「3Dでたどる」. Never set the
// world clock, change directions or restrict free walking / GPS navigation.
import { toXY } from "./campusCoordinates.js";
import { cycleTime, walkStart, flashStart, period } from "./campus3dSignalCycle.js";

const pair={n:["nw","north"],w:["sw","west"],e:["ne","east"],s:["se","south"]};

// Find a real crossing of the centre line in either direction. A route
// merely passing along a kerb or across another storey must not stop.
export function signalPreview(path,features) {
  const masts=new Set(),zebras=[],stops=[];
  for(const f of features){
    if(f.junctionMast)masts.add(f.junctionMast);
    if(f.junctionCrossing)zebras.push(f);
  }
  for(const zebra of zebras){
    const side=zebra.junctionCrossing;
    if(!pair[side]?.every(k=>masts.has(k)))continue;
    const [[x,y],[u,v]]=zebra.coords.map(toXY);
    const len=Math.hypot(u-x,v-y),dx=(u-x)/len,dy=(v-y)/len;
    const along=([a,b])=>(a-x)*dx+(b-y)*dy-len/2;
    for(let j=1;j<path.xy.length;j++){
      const a=along(path.xy[j-1]),b=along(path.xy[j]);
      if((a<0)===(b<0))continue;
      const step=path.cum[j]-path.cum[j-1];
      if(Math.abs(a-b)<step*.75)continue;
      const mid=path.cum[j-1]+step*a/(a-b);
      const [mx,my]=path.at(mid);
      if(Math.abs((my-y)*dx-(mx-x)*dy)>zebra.width/2)continue;
      const at=mid-len/2-.96,end=mid+len/2+.25;
      if(at<0 || end>path.len)continue;
      // Short corner cuts and a turn back at the centre aren't crossings.
      const direction=Math.sign(b-a);
      if(direction*along(path.at(at))>-len/2 || direction*along(path.at(end))<len/2-.55)continue;
      stops.push({at,end,side});
    }
  }
  if(!stops.length)return null;
  return {path,stops:stops.sort((a,b)=>a.at-b.at),next:0,offset:0,waiting:false};
}

// Advance only the modelled junction during a wait, keeping the yellow
// and all-red phases. Don't enter on a flash or stop on the carriageway.
// Use the ordinary walking speed even when sprinting up to the kerb.
export function previewStep(p,along,z,clock,dt,speed) {
  p.waiting=false;
  while(p.next<p.stops.length && p.stops[p.next].at<along-.001)p.next++;
  const stop=p.stops[p.next];
  if(!stop || along+dt*speed<stop.at)return dt;
  if(clock.speed!==1 || z<32 || z>34.7){
    p.next++;
    return dt;
  }
  const t=cycleTime(clock.time+p.offset);
  // Leave four seconds of steady green plus six seconds of clearance.
  if(t>=walkStart && t<flashStart-4000){
    p.next++;
    return dt;
  }
  const untilGreen=(walkStart-t+period)%period;
  p.offset+=Math.min(untilGreen,dt*12000);
  p.waiting=true;
  return Math.max(0,(stop.at-along)/speed);
}
