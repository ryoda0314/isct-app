import { buildingRoof, toXY, offsetLine, prepareBridge } from "./campus3dFeatures.js";
import { sunFrame } from "./campus3dSun.js";
import { entranceCanopy, stationPlan } from "./campus3dStationVolume.js";
import { pavingCoverage } from "./campus3dPaverShade.js";
import { shadeTiles } from "./campus3dShadeClient.js";
import { SHADE_TILE } from "./campus3dShadeRaster.js";
export { projectBlock } from "./campus3dShadeRaster.js";

let nextSource = 0;
const TAU = 2 * Math.PI;

// Concave courtyards stay open. Project the actual perimeter and the roof
// separately, never its bounding rectangle or the convex hull of a block.
export function groundCasters(features,ground) {
  const out=[];
  for (const f of features) {
    if (f.type==="bridge"&&ground&&f.id?.startsWith("oky-")) {
      const d=prepareBridge(f,ground);
      if(!d)continue;
      const left=offsetLine(d.xy,f.width*.5),right=offsetLine(d.xy,-f.width*.5);
      const height=f.coords.map((p,i)=>Math.max(0,d.elev[i]-ground(p)));
      for(let i=1;i<d.xy.length;i++) {
        const a=height[i-1],b=height[i],base=Math.min(a,b);
        if(!Number.isFinite(a+b)||Math.max(a,b)<.52)continue;
        const xy=[left[i-1],left[i],right[i],right[i-1]];
        out.push({xy,base:Math.max(.14,base-f.thickness),heights:[a,b,b,a],deck:true});
      }
      continue;
    }
    // Opaque hedges and benches can cast a short shadow, unlike chain
    // barriers, open mesh fencing and translucent handrails.
    if(f.type==="wall" && ["hedge","bench",undefined].includes(f.kind) && f.height>.18 && f.coords.length>1) {
      const path=f.coords.map(toXY), r=Math.max(.05,(f.thickness||.16)*.5);
      const xy=[...offsetLine(path,r), ...offsetLine(path,-r).reverse()];
      out.push({xy,base:0,heights:xy.map(()=>f.height),fine:true});
      continue;
    }
    if(f.type!=="building" || f.height<.31 || f.vaults || f.frame || f.coords.length<3) continue;
    const xy=f.coords.map(toXY);
    let area=0;
    for (let i=0,j=xy.length-1;i<xy.length;j=i++) area+=xy[j][0]*xy[i][1]-xy[i][0]*xy[j][1];
    area=Math.abs(area)*.5;
    const base=Math.max(0,f.base||0);
    const fine=area<2.5||f.height<1.6;
    if (area<.004 || (fine && base>.46)) continue;
    if(f.stationApron && f.groundRef) {
      const {at}=stationPlan(f.groundRef,toXY);
      const {depth,end}=entranceCanopy(f);
      out.push({xy:[at(-depth,6.4),at(-depth,end),at(-.03,end),at(-.03,6.4)],
        base:f.stationWestEntry?4.45:4.13,heights:[4.61,4.61,4.686,4.686],suspended:true});
    }
    const roof=buildingRoof(f);
    const heights=xy.map(p=>Math.max(base,roof.hAt(p)));
    const suspended=base>.46 && base<12 && area>base*base*.74;
    out.push({xy,base,heights,fine,suspended});
    if(f.streetFixture==="deckSaucer" && f.groundRef) {
      const [x,y]=toXY(f.groundRef);
      const rim=Array.from({length:12},(_,i)=>[x+.26*Math.cos(i*TAU/12),y+.26*Math.sin(i*TAU/12)]);
      out.push({xy:rim,base:f.height-.085,heights:rim.map(()=>f.height-.015),fine:true});
    }
    if(/^oky-light-lib-disc-|^deck-disc-lamp-/.test(f.id)) {
      const shade=f.panels?.at(-1);
      if(shade?.coords?.length>=3) {
        const top=shade.zs[0];
        out.push({xy:shade.coords.map(toXY),base:top-.04,heights:shade.zs,fine:true});
      }
    }
  }
  return out;
}

export function attachTreeShade(map, ml, bounds, {lite=false,onPaving}={}) {
  const protocol="campusshade"+(++nextSource), source="cbTreeShade", layer="cb-tree-shade";
  let scene, env, key="", densityKey="", opacity=-1, version=0, current=null;
  const tiles=shadeTiles(atlas=>{
    current=atlas;
    onPaving?.(atlas,opacity);
  });
  const url=()=>protocol+"://{z}/{x}/{y}?v="+version;
  function refresh() {
    if (!env || !map.getSource(source)) return;
    const sun=sunFrame(env);
    const {az,el,strength:gain}=sun;
    const strength=Math.max(.30,.53*gain);
    if(strength!==opacity){
      map.setPaintProperty(layer,"raster-opacity",strength);
      opacity=strength;
      if(current)onPaving(current,opacity);
    }
    if (!strength || !scene) return;
    // Weather changes the direct/ambient ratio but leaves projected
    // branches, roof edges and foliage at the same solar angles. In full
    // sun only the opacity above changes. Keep contact shade in overcast.
    const sunKey=gain?[az,el,Math.floor(env.doy)].join("/"):"ambient";
    const ratio=Math.min(1,.53*gain/strength);
    const density=ratio===1 ? "full" : Math.round(10*gain);
    if(key===sunKey && densityKey===density)return;
    key=sunKey;
    densityKey=density;
    ++version;
    tiles.setFrame({version,projection:key,direct:ratio,sun,day:env.doy,plants:env.plants},scene);
    map.getSource(source).setTiles([url()]);
  }
  ml.addProtocol(protocol,async ({url},controller)=>({data:await tiles.request(url,controller?.signal)}));
  map.addSource(source,{type:"raster",tiles:[url()],tileSize:SHADE_TILE,minzoom:15,maxzoom:21,bounds:[bounds.w,bounds.s,bounds.e,bounds.n]});
  map.addLayer({id:layer,type:"raster",source,minzoom:15,paint:{"raster-opacity":0,"raster-fade-duration":0}},"cb-passage-shade");
  map.once("remove",()=>{
    tiles.close();
    scene=current=null;
    ml.removeProtocol(protocol);
  });
  return {
    setScene(trees,features=[],surroundings=[],ground=null) {
      const blocks=groundCasters(features,ground).concat(surroundings);
      key="";
      if(!trees.length && !blocks.length) {
        scene=current=null;
        tiles.setFrame(null,null);
        onPaving?.(null,0);
        ++version;
        map.getSource(source)?.setTiles([url()]);
      } else {
        scene={trees,blocks,lite,hasRelief:features.some(f=>f.id==="oky-land-courts"),
          coverage:onPaving ? pavingCoverage(features) : null};
        refresh();
      }
    },
    setEnv(value) { env=value; refresh(); },
  };
}
