// South Lab 1, west stairs. Measurements from the upper and lower returns
// in the block 09LD4665/66 cloud. The former white cage was 10 m south
// of the flights and only half as tall. This plan describes the outside
// walk and the full footprint of the fittings, independent of rendering.
import { toXY } from "./campusCoordinates.js";

export const labSteel={
  west:1.856,east:4.368,center:3.102,top:-197.65,
  start:-199.938,turn:-202.709,end:-204.437,
  levels:[.25,2.434,4.5,6.492,8.764]
};

export function laboratorySections(cut=2){
  const {west,east,center,top,start,turn,end,levels}=labSteel;
  const plates=[],guards=[],flights=[],posts=[];
  const count=Math.min(4,2*cut+1);
  const quad=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
  const rail=(a,b,z,h=z)=>guards.push({a,b,z,h,deck:z===h});
  for(let j=0;j<=count;j++){
    const z=levels[j],odd=j%2;
    const ring=quad(west,east,odd?end:start,odd?turn:top);
    plates.push({ring,z,story:j});
    if(j>0){
      const sides=odd?[0,1,3]:[1,2,3];
      for(const k of sides)rail(ring[k],ring[(k+1)%4],z);
    }
    if(j===count){
      if(odd)rail([west,turn],[center,turn],z);
      else rail([center,start],[east,start],z);
      break;
    }
    const h=levels[j+1],n=[13,12,12,13][j];
    const [x,u]=odd?[west+.037,center-.046]:[center+.046,east-.025];
    const [a,b]=odd?[turn,start]:[start,turn];
    const going=(b-a)/n,rise=(h-z)/n;
    flights.push({x,u,a,b,z,h,n,going,rise});
    for(let i=0;i<n;i++){
      const l=a+i*going,r=l+going;
      plates.push({ring:quad(x,u,Math.min(l,r),Math.max(l,r)),z:z+rise*(i+1),rise});
    }
    for(const v of [x,u])rail([v,a],[v,b],z,h);
  }
  for(const x of [west+.059,center,east-.059])
    for(const t of [start+.058,turn-.065])posts.push({x,t,z:levels[count]+.061});
  return {plates,guards,flights,posts};
}

export function laboratoryWest(groups,changes,added,ok,bounds,patch,st){
  if(!ok("se1-stair-w",312616863)||!ok("se1-2f",4149166638))return;
  const main=groups.get("se1-main"),base=changes.get(main);
  const {west,east,top,end}=labSteel;
  patch("se1-stair-w",{labSteel:true,coords:bounds(west,east,end,top),height:9.925,levels:[4.5,8.764]});
  // sl1-1 shows two service doors and a narrow fixed pane on the lower
  // wall under the balcony. Retain the public door at its existing offset.
  patch("se1-main",{labPlant:true,windows:base.windows.filter(w=>{
    const [x,t]=st(toXY(w.coords[0]));
    return !(t< -215.454&&x<17.295||x<4.53&&t< -199.241&&t> -215.46);
  })});
  for(const id of ["se1-1f","se1-2f"]){
    const floor=groups.get(id);
    if(!floor)continue;
    patch(id,{walls:floor.walls.map((w,i)=>{
      if(i===0)return {...w,wins:id==="se1-1f"?(w.wins||[]).filter(([a])=>a>12.9):[]};
      return i===3?{...w,wins:[]}:w;
    })});
  }
  const solid=(suffix,x,u,y,v,height,base=0)=>{
    const id="se1-west-"+suffix;
    if(!groups.has(id))added.push({id,type:"building",precinctPart:true,coords:bounds(x,u,y,v),
      groundRef:main.groundRef,height,base});
  };
  solid("tank",.19,2.062,-206.89,-205.07,5.328);
  solid("tray",2.07,4.372,-210.35,-204.551,1.364);
  solid("plinth",2.116,4.413,-215.161,-210.32,1.369);
  solid("fence",.028,.107,-208.667,-204.677,1.886);
  solid("balcony",4.806,17.383,-216.754,-215.488,4.5,4.237);
}
