// IMG_1077, 249 and 362–366 s. The end of the two rows of low shelving
// faces the skylight. Opposite view in the 2023 introduction, slide 4.
// The library shows two DVD stations on alternate sides of one table.
// Both high backs are visible. The far side of the AV desk and the
// depth of the rear pair are less certain.
import { stacks as S } from "./campus3dLibraryGrid.js";

const pi=Math.PI;
const mediaX=23.804,mediaY=22.16;
export const avFront=-.416,avRear=.746;

const row=it=>{
  if(it.kind!=="chair"&&it.kind!=="table")return false;
  const [x,y]=S.center(it);
  return x>20 && y>18 && y<24.044;
};

export function mediaBay(items,original) {
  if(original(items.filter(row))!==2711519266)return items;
  const next=items.filter(it=>!row(it));
  const add=(item,attrs)=>next.push({...item,...attrs});
  const chair=(x,y,angle,slot,sighting,gap,high=false)=>{
    const it=S.place("chair","readingShell",x,y,high?.691:.401,high?.692:.49,high?1.18:.824,angle);
    add(it,{desk:high?"mediaRear":"media",slot,sighting,color:"#d9b963",
      shell:high?"wingBack":"black",pullOut:high?.032:Math.max(.021,.267-gap)});
  };
  // The green symbol on p.6 of the 2021 guide spans y=20.94–23.31.
  // The near metal foot projects to y=23.39 in both 363.83 and
  // 364.47 s. Keep both ends between the oval piers, not over them.
  add(S.place("table","mediaDesk",mediaX,mediaY,2.485,.79,.717,pi/2),{desk:"media"});
  // The row on the wall side is tucked well under the top. The
  // opposite viewpoint on the library AV page shows a station chair,
  // another back at the edge, and the intervening equipment.
  const side=(slot,s,y,gap,t,yaw=0)=>chair(mediaX+s*(.395+gap),y,
    s*pi/2+yaw*pi/180,slot,t,gap);
  side(0,1,21.217,.012,363.83,1);
  side(1,-1,mediaY+avFront,.169,0);
  side(2,1,21.828,.032,364.47,-2);
  side(3,-1,22.518,.063,0,3);
  side(4,1,mediaY+avRear,.093,363.6);
  add(S.place("table","mediaEnd",24.342,18.694,1.892,.745,.714,pi),{desk:"mediaRear"});
  chair(23.884,19.328,pi+.028,0,363.58,0,true);
  chair(24.818,19.302,pi-.022,1,364.34,0,true);
  // Four tiers per bay. Allow for the return of the post at 20.54.
  for(let i=0;i<2;i++){
    add(S.place("stack","books",21.852,19.646+i*2.948,2.791,.536,1.194,pi/2),
      {mediaLow:true,rows:4,books:.841,group:i});
  }
  add(S.place("stack","books",21.984,24.616,.949,.53,1.194,pi),
    {mediaLow:true,rows:4,books:.764,group:2,openBase:true});
  add(S.place("shelf","mediaDVD",23.84,24.607,.942,.53,1.193,pi),{group:3});
  for(const [x,y] of [[22.514,18.483],[22.547,23.304]]) {
    const it=S.place("hatch","floorDiffuser",x,y,.204,.204,0,0,-.01);
    add(it,{slotted:true,mediaVent:true});
  }
  // The opposite side of the well drops to B2, behind the glass guard.
  for(const x of [24.815,23.237,21.659])
    add(S.place("white","wellFin",x,14.938,.154,.628,3.06),{});
  next.push(S.place("white","wellChannel",23.502,15.1,4.318,.157,3.06,0,2.928));
  return next;
}
