// East-facing entrances use the local coordinates of the point-cloud
// surveys (s north along the facade, t east away from the building).
import { toLngLat,toXY } from "./campusCoordinates.js";

export function entranceFrame(origin,bearing){
  const angle=Math.PI*(90-bearing)/180,c=Math.cos(angle),s=Math.sin(angle);
  const xy=(u,v)=>[origin[0]+u*c+v*s,origin[1]+u*s-v*c];
  const at=(...p)=>toLngLat(xy(...p));
  const local=coord=>{
    const [x,y]=toXY(coord),a=x-origin[0],b=y-origin[1];
    return [a*c+b*s,a*s-b*c];
  };
  return {origin,angle,xy,at,local};
}
export const one=entranceFrame([-55,62],8.5);
export const gym=entranceFrame([-105,60],8.55);
const eight=entranceFrame([-41.616,6.013],7.78);

// IMG_1382 129.400 and 131.000. The central two sheets carry fixed
// rails. Each opening previously occupied two separate, very narrow
// chords. Their centre jambs blocked even an approach along the normal.
function sportsLobby(f){
  const sheets=f.walls.slice(11,25);
  if(sheets.length!==14 || !sheets.every(w=>w.kind==="glass" && w.coords.length===2) ||
     !sheets.slice(5,9).every(w=>w.auto))return f;
  const walls=f.walls.flatMap((w,i)=>{
    const k=i-11;
    if(k<0||k>=14)return w;
    if(k===5||k===9)return [];
    if(k===4||k===8){
      const coords=[w.coords[0],sheets[k+1].coords[1]];
      const [[x,y],[a,b]]=coords.map(toXY);
      return {...w,coords,auto:true,doors:[[.048,Math.hypot(a-x,b-y)-.048]],
        doorHeight:2.17,pane:true,frame:"aluminum"};
    }
    const {doors,auto,...fixed}=w;
    return {...fixed,pane:true,frame:"dark"};
  });
  return {...f,walls};
}

export function directory(id,frame,x,t,ref,name,width=1.02){
  const coords=[[x-width/2,t+.082],[x+width/2,t+.082],[x+width/2,t-.082],[x-width/2,t-.082]];
  return {id,type:"building",name,coords:coords.map(p=>frame.at(...p)),groundRef:ref||frame.at(x,t),
    material:"charcoal",height:1.72,westDirectory:true};
}

export function entryPlan(features){
  const ids=new Map(features.map(f=>[f.id,f])),add=[];
  // IMG_1376 10.833 / 18.700 / 22.067 / 30.533. Two bollards along
  // the brick approach and three between the first two arcade piers.
  // The earlier street pass added two more, one in front of the bench.
  const apron=ids.get("w9-north-entry-floor");
  if(apron?.items?.filter(t=>t.kind==="cyl" && t.z0===0).length===5)
    features=features.filter(f=>f.streetFixture!=="courtyardPost" || !/^film-w9-post-[01]$/.test(f.id));
  const host=id=>ids.get(id)?.groundRef;
  if(ids.has("st8-plaza") && !ids.has("west-eight-board"))
    add.push(directory("west-eight-board",eight,5.94,2.856,eight.at(5.97,1.65),"西8号館（E）",1.038));
  if(host("w1-plat") && !ids.has("west-one-board"))
    add.push(directory("west-one-board",one,6.53,11.218,one.at(6.53,11.42),"西1号館"));
  return features.map(f=>{
    const id=f.id;
    if(id==="gym-1f" && f.walls?.length>24)return sportsLobby(f);
    if(id==="gym-vestibule" && f.glass && f.coords.length===15)
      return {...f,westPiece:"sportsGlass"};
    if(id==="gym-canopy")return {...f,westPiece:"sportsHood",westFinish:[.937,.902,.827,1]};
    if(/^gym-(?:arena|entrance|mid|office|pool|stepbox-\d+)$/.test(id))
      return {...f,joints:undefined,westFinish:[.943,.938,.889,235/255]};
    if(/^gst-(?:step-[1-4]|landing)$/.test(id))
      return {...f,westPiece:"sportsStep",westFinish:[.632,.61,.596,1]};
    if(id==="w1-porch")return {...f,westPiece:"arcade",westFinish:[.506,.485,.464,1]};
    if(/^w1-porch-lamp-[ns]$/.test(id))return {...f,westPiece:"lantern"};
    if(/^w1-(main|wing|tower)$/.test(id))
      return {...f,westFinish:[.864,.812,.712,239/255],westPiece:id==="w1-main"?"archWall":null};
    if(/^w1-(plat|step-[123]|cheek-[sn])$/.test(id))
      return {...f,westPiece:"dressedStone",westFinish:[.61,.594,.572,242/255]};
    if(id==="w8e-main")return {...f,joints:undefined,westFinish:[.891,.889,.855,238/255]};
    return f;
  }).concat(add);
}
