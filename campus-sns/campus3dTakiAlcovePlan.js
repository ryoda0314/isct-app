// B1 exchange collection and low seating. 1081 at 0.08 & 1.86 s constrains
// both tabletops and the clearances at the bend. Cross-check the loose
// chair backs in 1462 at 231.94, 238.35 and 239.34. Metres on A,B.
import { toLngLat } from "./campusCoordinates.js";
import { plazaXY } from "./campus3dTakiSpace.js";
import { centerOf, place } from "./campus3dTakiLayout.js";

const bend=.585;
const cornerX=11.026,cornerY=29.895,miter=Math.tan((Math.PI/2-bend)/2);
// s runs along the bookshelf and d extends toward the seated reader.
// Keep the inside mitre shared by the plinth, back and seat fabric.
const runs=[{angle:Math.PI/2,length:3.09,splits:[0,1.044,2.067,3.09]},
  {angle:bend,length:2.926,splits:[0,1.43,2.926]}];
export const banks=runs.map(({angle,length,splits},side)=>{
  const u=Math.cos(angle),v=Math.sin(angle);
  const a=cornerX-(side?0:u*length),b=cornerY-(side?0:v*length);
  const left=d=>side?miter*d:0,right=d=>side?length:length-miter*d;
  const xy=(s,d)=>[a+u*s+v*d,b+v*s-u*d];
  const plank=(d1,d2)=>[[right(d1),d1],[left(d1),d1],[left(d2),d2],[right(d2),d2]];
  const coords=sd=>sd.map(([s,d])=>toLngLat(plazaXY(...xy(s,d))));
  return {a,b,angle,length,splits,left,right,xy,plank,coords};
});

export const readingSeats=[
  [13.303,27.386,1.595],[13.422,28.126,1.679],[13.853,28.956,.63]
];
export const oldAlcove=it=>{
  const [x,y]=centerOf(it);
  if(x<10.53 || x>14.7 || y<26.4 || y>31.03)return false;
  if(it.kind==="box")return !!it.pillow;
  if(it.kind==="woodchair")return !!it.folding;
  if(it.kind==="table")return it.z1<.45;
  if(it.kind==="globe")return it.stand;
  return ["openshelf","wood","seat"].includes(it.kind);
};

export function alcovePlan(){
  const items=readingSeats.map(([x,y,a])=>place("woodchair","walnut",x,y,.585,.729,.724,a));
  items.push(
    place("table","chromeLow",12.327,27.89,.601,1.2,.384,-.014),
    {...place("table","chromeLow",13.214,29.981,.616,.612,.384,.559),variant:1},
    place("box","readingFan",13.733,30.681,.287,.292,.72,-1.822)
  );
  for(const [side,b] of banks.entries()){
    items.push({kind:"openshelf",style:"readingStack",variant:side,z0:0,z1:1.052,
      coords:b.coords(b.plank(-.331,0))});
    // Each cushion stays independently selectable. The panels next to
    // the knee are trapezoids, so use the back edge to determine yaw.
    for(let j=1;j<b.splits.length;j++){
      const l=b.splits[j-1],r=b.splits[j],d=.584;
      const sd=[[r,0],[l,0],[Math.max(b.left(d),l),d],[Math.min(b.right(d),r),d]];
      items.push({kind:"lounge",style:"readingPad",variant:side,part:j-1,
        coords:b.coords(sd),z0:0,z1:.429});
    }
  }
  return items;
}
