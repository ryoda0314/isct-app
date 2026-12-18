// Measured centre-line of the buried river. Positive offsets go west.
// Keep school access above the valley separate from the path underneath.
import {toXY,toLngLat} from "./campusCoordinates.js";

const original={
  "nomi-grade":14759804, "nomi":1036312799, "nomi-edges":3495419423,
  "nomi-rail1":4245332244, "nomi-rail-1":546399102,
  "nomi-mark1":2066969086, "nomi-mark-1":2232055072
};

export function greenwayPlan(features,hash){
  const fixed=new Map();
  let changes=false;
  const result=features.map(f=>{
    if(!f.id?.startsWith("oky-land-"))return f;
    const id=f.id.slice(9);
    if(original[id]&&hash(f.coords)===original[id])fixed.set(id,f);
    if(f.type!=="bridge"||!f.railing||f.nomiRail||!f.groundRef||f.handrail!=="pickets"||f.steps||f.paving)return f;
    if(id==="nomi-bridge"&&f.width===3.34&&f.thickness===.54&&f.z.join()==="5.28,5.28"&&hash(f.coords)===3059289237) {
      changes=true;
      return {...f,nomiRail:"timber"};
    }
    if(id==="south-crossing"&&f.width===6.42&&f.thickness===.49&&hash(f.coords)===1833934420) {
      changes=true;
      return {...f,nomiRail:"road",name:f.name==="北2・3号館から緑が丘側へ渡る橋"?"轟橋":f.name};
    }
    return f;
  });
  if(fixed.size!==Object.keys(original).length||fixed.get("nomi")?.kind!=="redbrick"||
     fixed.get("nomi-grade")?.grade?.length!==24||fixed.get("nomi").paving||
     [1,-1].some(i=>fixed.get("nomi-rail"+i).height!==1.06||fixed.get("nomi-mark"+i).width!==.14))
    return changes?result:features;

  const grade=fixed.get("nomi-grade"),p=grade.coords.map(toXY);
  const axis=p.slice(0,12).map(([x,y],i)=>[(x+p[23-i][0])/2,(y+p[23-i][1])/2]);
  // The extra red path and low planted strip start north of Todoroki.
  // Blend out well before either end, retaining the links at the valley rim.
  const point=(y,d)=>{
    let i=1;
    while(i<11&&axis[i][1]<y)i++;
    const [x1,y1]=axis[i-1],[x2,y2]=axis[i];
    const k=(x2-x1)/(y2-y1),v=d/Math.hypot(1,k);
    return toLngLat([x1+k*(y-y1)-v,y+k*v]);
  };
  const knots=[...axis.map(q=>q[1]),235,262,268,404,424,451].sort((a,b)=>a-b);
  const way=(d,a=knots[0],b=knots.at(-1))=>[a,...knots.filter(y=>y>a+.04&&y<b-.04),b]
    .map(y=>point(y,typeof d==="function"?d(y):d));
  const band=(d,v)=>[...way(d),...way(v).reverse()];
  const fade=y=>Math.max(0,Math.min(1,(y-235)/33,(451-y)/27));
  const lane=y=>-1.492+1.926*fade(y),east=y=>-2.574-1.571*fade(y),west=y=>2.632+.6*fade(y);
  const extra=[],replace=(id,overrides)=>{const i=result.indexOf(fixed.get(id));result[i]={...result[i],...overrides};};
  const hedge=(id,name,d,h,t,a,b,bed=false)=>({type:"wall",kind:"hedge",name,id:"oky-land-nomi-"+id,
    coords:way(d,a,b),height:h,thickness:t,nomiBed:bed});
  replace("nomi-edges",{kind:"yard",paving:"asphalt",coords:band(y=>east(y)-.123,y=>west(y)+.123)});
  replace("nomi",{kind:"red",paving:"asphalt",coords:band(east,west),nomiTint:{light:"#945b58",dark:"#492f31"}});
  extra.push({type:"surface",id:"oky-land-nomi-cycle",name:"呑川 自転車通行帯",kind:"walk",paving:"asphalt",
    coords:band(y=>lane(y)-.97,y=>lane(y)+.97),nomiTint:{light:"#434c59",dark:"#262a32"}});
  for(const i of [-1,1]){
    replace("nomi-mark"+i,{name:"自転車通行帯の外側線",coords:way(y=>lane(y)+.944*i),width:.103});
  }
  extra.push({...fixed.get("nomi-mark1"),id:"oky-land-nomi-stripe",name:"自転車通行帯の中央線",coords:way(lane),width:.073});
  replace("nomi-rail-1",hedge("rail-1","呑川 東の生垣",y=>east(y)-.533,2.23,.948,264,412));
  replace("nomi-rail1",hedge("rail1","呑川 西の斜面の低木",y=>west(y)+.54,1.069,1.04,211,438));
  const lights=(f,stations,d,arms)=>{
    f.nomiLights=stations.map(y=>({foot:point(y,d),heads:arms.map(a=>point(y,d+a))}));
    extra.push(f);
  };
  lights(hedge("low","轟橋脇の植込み",y=>east(y)-.442,.88,.82,194,255),[199,226],-3.016,[1.18]);
  for(const [a,b,stations] of [[269,293,[278]],[295.5,319,[302]],[322,359,[326,350]],[362,392,[374]],[395,422,[398]]]){
    lights(hedge("island-"+a,"呑川の植栽帯",-.922,.574,.688,a,b,true),stations,-.922,[1.07,-1.07]);
  }
  // The previous north-lab tile path ran down the riverbed underneath
  // the road bridge. Join the rear path on the lab side of the hedge.
  const k=result.findIndex(f=>f.id==="oky-land-n-path"&&f.kind==="tile"&&hash(f.coords)===1284841566);
  if(k!==-1){
    const walk=[[-294.4,191.81],[-297.91,213.41],[-301.82,234.82],[-305.76,255.83],[-308.33,269.32],[-308.41,281.72]];
    const edge=d=>walk.map(([x,y])=>toLngLat([x+d,y]));
    result[k]={...result[k],coords:[...edge(-.972),...edge(.972).reverse()]};
  }
  const ids=new Set(result.map(f=>f.id));
  return [...result,...extra.filter(f=>!ids.has(f.id))];
}

// Extra canopies where the sparse neighbourhood layer loses the row.
// Clusters of multiple LiDAR returns constrain their height and radius.
// The side of each bole is inferred from the bridge images.
export const greenwayCrowns=[
  [-307.64,198.84,20.61,7.52,3.04],[-312.63,231.57,20.58,9.61,4.33],
  [-320.891,267.322,21.02,10.73,4.312],[-322.668,278.041,21.15,9.965,3.751],
  [-328.39,316.46,21.94,5.93,2.929],[-330.24,332.36,21.311,9.732,4.105],
  [-332.11,344.37,21.42,10.076,3.867],[-332.51,350.68,21.02,8.274,3.742],
  [-328.92,398.461,20.54,4.161,2.111],[-341.885,410.7,21.09,9.947,4.44],
  [-333.195,425.48,20.71,10.733,4.017],[-346.659,423.881,21.384,8.971,3.64],
  [-348.773,438.331,22.173,8.954,3.982]
].map(([x,y,ground,h,r],i)=>({x,y,ground,h,r,seed:8246182+i*3037,kind:"cherry",full:true}));
