// Updating GeoJSON for each change of sky re-triangulates even white
// stripes and the thousands of dots on the tactile path. Bind their
// colours once per layout. Material IDs are local to these display-only
// sources. properties.id remains the original feature's editor ID.
import { paintFeatures } from "./campus3dPaint.js";

const sources=[
  ["surfaces","cbPaveSurf"],["paint","cbPaveMark"],["fine","cbPaveFine"],
];
const recipes={
  tone:(light,dark)=>[light,dark],
  ground:({light,dark},kind)=>[light,dark,kind],
};

function shade([light,dark,kind],look) {
  if(kind && look?.ground)return look.ground({light,dark},kind);
  if(look?.tone)return look.tone(light,dark);
  return look ? dark : light;
}

export function mountPavement(map,features,look,clip) {
  const data=paintFeatures(features,recipes,clip);
  const groups=[];
  for(const [name,source] of sources){
    const layer=map.getSource(source);
    if(!layer)continue;
    const palette=new Map();
    for(const f of data[name].features) {
      const {color,curb}=f.properties;
      const key=JSON.stringify([color,curb]);
      let group=palette.get(key);
      if(!group){
        const state={color:shade(color,look)};
        if(curb)state.curb=shade(curb,look);
        group={target:{source,id:palette.size+1},color,curb,state};
        palette.set(key,group);
        groups.push(group);
      }
      f.id=group.target.id;
      f.properties={...f.properties,...group.state};
    }
    // Discard overrides from the previous layout before reusing IDs.
    map.removeFeatureState({source});
    layer.setData(data[name]);
  }
  // The regular paint layer retains its geometry. Share just the
  // fitted strip outlines with the paving worker, without copying any
  // of that extra detail into the GeoJSON sent to the map.
  const stripes=data.paint.features.filter(f=>f.properties.junctionStripe);
  return {
    surfaces:data.surfaces,
    tiles:stripes.length ? {...data.surfaces,stripes} : data.surfaces,
    update(next){
      for(const g of groups){
        const color=shade(g.color,next);
        const curb=g.curb ? shade(g.curb,next) : undefined;
        if(color===g.state.color && curb===g.state.curb)continue;
        g.state=g.curb ? {color,curb} : {color};
        map.setFeatureState(g.target,g.state);
      }
    },
  };
}
