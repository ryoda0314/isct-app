import { stacks as S } from "./campus3dLibraryGrid.js";
import { fanRibs, vaultHeight, spring, ridge, wallFace, reception, wellLamps, brickLamps } from "./campus3dLibraryVaultShape.js";

const rib=it=>it.kind==="white" && it.z0===2.47 && it.mount==="ceiling";
const glow=it=>it.kind==="glow" && it.z0===3.01 && it.mount==="ceiling";
const check=it=>it.kind==="white"&&it.z0===0&&it.color==="#c9c8c3";

function linedWall(walls,original) {
  const i=walls.findIndex(w=>w.kind==="conc" && original([w])===3376498656);
  if(i<0)return walls;
  const wall={...walls[i],h:3.06,stacksBrick:true,
    coords:[[wallFace+.15,39.456],[wallFace+.15,14.466]].map(S.coord)};
  return walls.map((w,j)=>j===i?wall:w);
}

function sources(items,lamps,style) {
  for(const [x,y,z] of lamps){
    items.push(S.place("dlight",style,x,y,.118,.118,z+.134,0,z-.025));
  }
}

// Two passes across the reception desk and one down the end aisle.
// Locations are on the finished ceiling, including the diagonal row
// over the entry gates. The hidden ends of the runs are interpolated.
function soffit(items,sections) {
  const low=[[reception,8.714],[reception,24.407],[-7.068,24.407],
    [-11.124,22.462],[-11.193,15.139],[-9.172,15.139],[-9.172,8.714]];
  sections.push({coords:low.map(S.coord),z:2.755});
  const add=(x,y)=>items.push({...S.place("dlight","readingSpot",x,y,.131,.131,3.06,0,3.039),
    mount:"ceiling"});
  for(const y of [14.924,16.267,18.525,20.632,22.999])add(-5.118,y);
  for(let j=0;j<5;j++)add(-5.559-j*.421,17.172+j*.864);
  for(const x of [-5.466,-6.435])add(x,12.116);
  add(-9.567,16.838);add(-9.772,16.831);
  for(let j=0;j<5;j++) {
    const x=24.207+j*.011,y=j?24.449-1.571*j:24.774;
    add(x,y);add(x+.293,y);
  }
  for(const y of [21.291,19.719,18.147]) {
    add(19.595,y);add(19.868,y);
  }
  for(const y of [18.913,22.069,24.021]){
    items.push(S.place("white","panelJoin",22.682,y,5.835,.009,3.06,0,3.052));
  }
}

export function coverHall(f,original) {
  const c=f.ceiling;
  const [,,ledge,top,well]=c?.sections || [];
  if(!well || top.finish!=="daylit" || well.finish!=="frosted" ||
    original([top])!==3503927695 || original([well])!==2379882877 ||
    original([ledge])!==4184799952 || original(f.items.filter(rib))!==550905315 ||
    original(f.items.filter(glow))!==2195090671)return f;
  const cast=original(f.items.filter(check))===3933604609;
  const items=f.items.filter(it=>!rib(it) && !glow(it)).map(it=>{
    if(cast && check(it) && it.coords.length===16 && it.mount==="ceiling"){
      const [x,y]=S.center(it);
      if(x>22 && y>17 && y<24.9)return {...it,style:"castPier",mount:undefined,z1:3.064};
      if(x< -2.8 || y<13.)return it;
      const tall=y>spring(x)+4.5;
      return {...it,mount:undefined,style:tall?"galleryPier":"fanPier",
        z1:tall?vaultHeight(x,y):3.067};
    }
    return it;
  });
  const rim=[];
  for(let i=0;i<=70;i++){
    const x=reception+i*(wallFace+.01-reception)/70;
    rim.push(S.coord([x,spring(x)]));
  }
  rim.push(S.coord([wallFace+.01,ridge(wallFace+.01)]),S.coord([reception,ridge(reception)]));
  const sections=c.sections.map(s=>{
    if(s===top)return {...s,coords:rim,vault:true};
    if(s===well)return {...s,vault:true};
    return s;
  });
  for(let j=0;j<fanRibs.length-1;j++) {
    const a=fanRibs[j],b=fanRibs[j+1];
    const x=(a.x+b.x)/2, y=(a.y+b.y)/2;
    const h=vaultHeight(x,y)-.082;
    const g=Math.atan2(b.y-a.y,b.x-a.x);
    const lamp=S.place("glow","coveBar",x+.19*a.u,y+.19*a.v,.512,.057,h,g,h-.061);
    items.push(lamp);
  }
  soffit(items,sections);
  sources(items,wellLamps,"wellLight");
  sources(items,brickLamps,"brickLight");
  return {...f,items,walls:linedWall(f.walls,original),ceiling:{...c,sections},readingHall:true};
}
