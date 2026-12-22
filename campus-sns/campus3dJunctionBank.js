// Southward view from the crossing. The roof returns of 09LD4656 and
// S__47587336/37 measure different planes. The blade hides the last jamb.
// Coordinates are metres along the shopfront, from the north corner.
import { toLngLat } from "./campusCoordinates.js";

const az=5.543;
const s=Math.sin(az*Math.PI/180),c=Math.cos(az*Math.PI/180);
const at=(u,d=0)=>toLngLat([163.605-s*u-c*d,226.01-c*u+s*d]);
export const bankBays=[9.436,10.39,12.54,13.62,14.61,16.86,17.97,19.16,21.26,22.58];
const base="ok-mizuho";
const signs=[
  // id, old outline/height above ground/width/height, surveyed left,
  // right, lower edge, height, projection (or blade direction).
  ["band-1",3729515610,3.32,7.1,.3,.30,6.25,2.48,.167,.121],
  ["band-2",1620810886,3.32,5.3,.3,6.61,11.95,2.39,.274,.172],
  ["band-3",4079640393,3.32,4.3,.3,12.89,18.26,2.48,.167,.121],
  ["banner",713340142,5.65,9.5,1.3,.62,8.08,5.747,1.057,.117],
  ["blade-n",3451203004,4.5,.72,4.4,22.18,null,4.016,4.744,1],
  ["blade-s",105424876,4.5,.72,4.4,22.28,null,4.016,4.744,-1]
];

// One structural group. A moved wall, sign, window or canopy opts the
// facade out together. Keep the existing sign artwork, including edits.
export function bankApproach(features,key){
  const body=features.find(f=>f.id===base);
  if(!body || body.bankSurvey || body.type!=="building" || body.height!==9.6 ||
      body.material!=="tile" || body.base || body.carves?.length || body.panels?.length ||
      key(body.coords)!==1198127259 || body.windows?.length!==6 ||
      body.windows.map(w=>w.kind).join("/")!=="frost/frost/glassdoor/frost/glass/glass" ||
      key(body.windows.flatMap(w=>[...w.coords,[w.top,w.bottom,w.panes??1]]))!==2439135938 ||
      body.canopies?.length!==1 || key(body.canopies[0].coords)!==452261960)return features;
  const canopy=body.canopies[0];
  if(canopy.z!==3.85 || canopy.depth!==1.5 || canopy.thickness!==.28)return features;
  const parts=new Map(features.filter(f=>f.id?.startsWith(base+"-")).map(f=>[f.id.slice(base.length+1),f]));
  const top=parts.get("upper"), fence=parts.get("fence");
  if(top?.type!=="building" || top.height!==12.7 || top.base!==9.6 || top.material!=="tile" ||
      top.windows?.length || top.canopies?.length || top.carves?.length || key(top.coords)!==3322663200 ||
      fence?.kind!=="fence" || fence.height!==1.7 || fence.thickness!==.06 || key(fence.coords)!==1759792015)return features;
  const updates=new Map();
  for(const [id,hash,oldZ,oldW,oldH,a,b,z,height,d] of signs){
    const f=parts.get(id), blade=b==null;
    if(f?.type!=="sign" || f.width!==oldW || f.height!==oldH || f.z!==oldZ ||
       f.thickness!==(blade?.07:id==="banner"?.12:.06) || f.bearing!==(blade?(d>0?4.2:184.2):274.2) ||
       f.legs || f.tilt || f.elev!=null || key(f.coords)!==hash || !f.texts?.length)return features;
    const width=blade?oldW:b-a, sx=width/oldW, sy=height/oldH;
    const texts=f.texts.map(t=>({...t,x:t.x*sx,y:t.y*sy,h:t.h*sy,...(t.w?{w:t.w*sx}:{})}));
    const panels=f.panels?.map(([x,y,w,h,color])=>[x*sx,y*sy,w*sx,h*sy,color]);
    updates.set(f,{...f,coords:[blade?at(a,.418):at((a+b)/2,d)],width,height,z,texts,
      ...(panels?{panels}:{}),bearing:az+(blade?(d>0?0:180):270),assemblyRef:body.groundRef});
  }
  const pane=(i,a,b,bottom,top,panes=1)=>({...body.windows[i],coords:[at(a),at(b)],bottom,top,panes});
  updates.set(body,{...body,coords:[at(0),at(23.01),...body.coords.slice(2)],height:8.594,
    bankSurvey:true,stationShop:base,windows:[
      pane(0,.297,2.665,.071,2.52,2),pane(1,2.665,6.253,.071,2.52,3),
      pane(2,6.608,11.935,0,2.426,4),pane(3,12.87,18.26,.072,2.52,3),
      pane(4,19.26,20.22,.72,1.818),pane(4,20.79,21.84,.62,1.824),
      ...bankBays.slice(1).map((b,i)=>pane(5,bankBays[i],b,5.029,6.804))],
    canopies:[{...canopy,coords:[at(6.43),at(12.218)],depth:.945,z:2.94,thickness:.151}]});
  updates.set(top,{...top,bankSurvey:true,stationShop:top.id,base:8.594,height:12.19,
    coords:[toLngLat([166.835,221.709]),toLngLat([165.375,206.799]),...top.coords.slice(2)]});
  updates.set(fence,{...fence,height:1.432,coords:[fence.coords[0],at(0,.392)]});
  return features.map(f=>updates.get(f)??f);
}
