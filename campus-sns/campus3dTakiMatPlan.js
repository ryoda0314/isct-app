// Two hori-gotatsu areas in Attic Lab. Coordinates refer to the edges of
// the tatami. Each opening is two modules long, one wide. Neither the
// head count nor a row of virtual chairs can be inferred from the mats.
import { place,centerOf,footprint } from "./campus3dTakiLayout.js";
const pi=Math.PI;

export const wells=[
  // IMG_0723 119.04, 185.42 and 195.52. The long edge goes all the way
  // to the core. A single row of tiles remains on the gallery side.
  {x:2.246,y:7.671,w:4.692,d:2.741,nx:5,ny:3,h:.365,across:false},
  // 116.97, 216.63 and IMG_1080 58.79. The opening is a full tile in
  // from the south edge. Two rows between the pit and the two boards.
  {x:9.596,y:6.624,w:3.797,d:3.778,nx:4,ny:4,h:.364,across:true}
];

function raised(mat){
  const {x,y,w,d,h,nx,ny,across}=mat;
  const u=w/nx,v=d/ny;
  const items=[];
  const block=(ix,iy,cols,rows,face=null)=>{
    const a=x+u*(ix+cols/2),b=y+v*(iy+rows/2),width=u*cols,depth=v*rows;
    // Only the two long inside edges are interactive. They are continuous
    // strips. The position is chosen by aiming, without fixed seats.
    const it=place("tatami","reed",a,b,width,depth,h);
    if(face!=null)it.floorSeat={
      coords:footprint(a,b,across?2*u:depth,across?depth:width,face),inset:.232
    };
    items.push({...it,ix,iy,cols,rows,u,v,nx,ny});
  };
  if(across){
    block(0,0,4,1,0);
    block(0,2,4,2,pi);
    block(0,1,1,1);
    block(3,1,1,1);
  }else{
    block(0,0,2,2,-pi/2);
    block(3,0,2,2,pi/2);
    block(0,2,5,1);
  }
  items.push({...place("table","sunken",x+(across?2:2.5)*u,y+(across?1.5:1)*v,
    (across?u:v)*2-.043,(across?v:u)-.108,h+.316,across?0:pi/2),
    length:(across?u:v)*2-.043,width:(across?v:u)-.108});
  return items;
}

export function matPlan(items) {
  const result=items.filter(it=>{
    if(it.kind==="tatami")return false;
    if(it.kind!=="table" && it.kind!=="screen" || it.style)return true;
    const [x,y]=centerOf(it);
    if(it.kind==="screen")return x<12.8 || (x>14 && x<25);
    return x>13.43 || y<7.66 || y>10.43;
  });
  result.push(...wells.flatMap(raised),
    // Reflected ceiling strips at 1080 69.45 locate the glossy face.
    // Width and elevation fitted to the opposite end (0723 195.52).
    {...place("screen","wallFlat",13.352,8.541,1.667,.134,2.238,-pi/2,1.286),width:1.667},
    {...place("screen","wallFlat",25.276,8.714,1.22,.115,1.786,-pi/2,1.086),width:1.22});
  return result;
}
