// 北口商店街。東京都の航空レーザ測量を0.5m角に集計し、正面の地表から
// 各棟の屋根までの比高を測った。IMG_1546 / 1549 の段差と照合。
// [輪郭と店先の照合値、元の高さ、道路側の高さ、後退距離、奥の高さ] 単位 m
import { toXY, toLngLat } from "./campusCoordinates.js";

const roofLines = {
  matsuyaelec: [3651213716, 12.75, 18.38],
  dental: [392219881, 9.75, 9.13],
  kenkodo: [1143247583, 9.75, 6.87],
  shingen: [1995441366, 9.75, 12.21],
  ongaku: [2981513891, 9.75, 6.71],
  tsuchiya: [558358495, 6.75, 11.72],
  kikuya: [3225681540, 6.75, 12.83],
  megane: [4130448130, 12.75, 6.88],
  rusk: [3429482486, 6.75, 6.45],
  satake: [3387909737, 9.75, 9.98],
  hidakaya: [1987810767, 12.75, 9.89],
  kaldi: [761954191, 9.75, 7.22, 3.9, 15.56],
  sundrug: [3910007736, 9.75, 4.94, 3.96, 13.26],
  rion: [2556403034, 9.75, 6.48],
  honma: [3546903157, 6.75, 6.69],
  rkobo: [365763526, 6.75, 8.83],
  cut: [2672466664, 9.75, 9.21],
  matsusaka: [382657001, 6.75, 7.32],
  marutaka: [816331938, 6.75, 7.51],
  hirugao: [3323435749, 6.75, 6.54],
  suzuya: [3973598845, 6.75, 8.66],
  kohikan: [671244609, 6.75, 9.78, 5.2, 11.87],
  anytime: [3118238002, 9.75, 9.91],
  kamio: [1608145353, 9.75, 11.86, 6, 13.58],
  metro: [1443263087, 6.75, 11.82],
  daigen: [821835095, 9.75, 10.67],
  diff: [154736150, 6.75, 6.91],
  ohsho: [1437299073, 9.75, 7.12],
  ulive: [644809184, 9.75, 8.94],
  top1: [3438211039, 9.75, 6.84],
  boutique: [898988103, 9.75, 7.03],
  town: [2141397269, 9.75, 6.68],
  softbank: [3359460797, 12.75, 10.83],
  balleggs: [179281908, 9.75, 4.1],
  fame: [3303339712, 9.75, 11.78],
  bonheur: [3511549300, 6.75, 9.05],
  melon: [116224082, 6.75, 8.09],
  matsuya: [1492382796, 9.75, 9.82, 6.12, 12.6],
  chiyoda: [2244719928, 6.75, 10.01, 2.25, 11.55],
  office: [2556793404, 6.75, 11.32],
  limoges: [602768844, 9.75, 9.96],
  couleur: [4276915457, 9.75, 7.18],
  second: [2882067697, 9.75, 8.67, 4.27, 12.1],
  kitapharma: [3228090094, 9.75, 7.36, 4.84, 9.16],
  soleil: [2470003794, 6.75, 10.21],
  capsule: [729391255, 6.75, 11.49],
  dshop: [209455359, 9.75, 9.44, 3.17, 12.84],
  otakara: [45302254, 6.75, 9.32],
  able: [2287673501, 9.75, 11.54],
  aeru: [1269956870, 6.75, 9.34],
  plus: [4191766364, 9.75, 9.15],
  delivery: [1738333433, 6.75, 11.65],
  coco: [1057995653, 6.75, 9.86, 2.56, 12.65],
  bamboo: [826617458, 6.75, 9.33],
  school: [524707373, 9.75, 14.65],
  torikatsu: [452265133, 6.75, 10.04],
  cando: [1258077788, 9.75, 9.32],
  sakano: [12977172, 6.75, 9.68],
  iroha: [1047701037, 6.75, 6.99],
  anita: [2174248652, 6.75, 7.46],
};

// 元の側窓のうち減築分だけ。編集済みなら棟の高さを保つ。
const excess = {
  ongaku: [6, 2163649248],
  megane: [12, 428542109]
};

function rearVolume(f, shop, depth, top) {
  const [a,b] = f.shopfronts[0].coords.map(toXY);
  const vx=b[0]-a[0], vy=b[1]-a[1], span=Math.hypot(vx,vy);
  const inset = p => ((p[1]-a[1])*vx - (p[0]-a[0])*vy)/span - depth;
  const mix = (u,v,t) => [u[0]+(v[0]-u[0])*t, u[1]+(v[1]-u[1])*t];
  const outline=f.coords.map(toXY);
  const rim=[];
  // Keep the footprint's actual turns on the back street.
  for(let i=0;i<outline.length;i++){
    const u=outline[i],v=outline[(i+1)%outline.length],s=inset(u),t=inset(v);
    if(s>=0)rim.push(u);
    if((s<0)!==(t<0))rim.push(mix(u,v,s/(s-t)));
  }
  if(rim.length<3)return null;
  const windows=[];
  const levels=Math.max(1,Math.round((top-f.height)/3.04));
  const pitch=(top-f.height)/levels;
  for(let i=0;i<rim.length;i++){
    const u=rim[i],v=rim[(i+1)%rim.length],width=Math.hypot(v[0]-u[0],v[1]-u[1]);
    if(width<2 || pitch<2.24 || (Math.abs(inset(u))+Math.abs(inset(v))>.012 && shop!=="matsuya"))continue;
    const count=Math.max(1,Math.round(width/2.72));
    for(let k=0;k<levels;k++){
      const bottom=Number((f.height+(k+.21)*pitch).toFixed(3));
      const head=Number((bottom+Math.min(1.67,.58*pitch)).toFixed(3));
      for(let j=0;j<count;j++)windows.push({
        coords:[.14,.86].map(d=>toLngLat(mix(u,v,(j+d)/count))),
        bottom,top:head,kind:"dark",panes:2,recess:.08,sill:.055
      });
    }
  }
  return {
    type:"building", id:f.id+"-recessed", name:f.name+" 奥の上階",
    coords:rim.map(toLngLat), base:f.height-.046, height:top, groundRef:f.groundRef||f.coords[0],
    material:shop==="sundrug"?"brick":"tile",windows
  };
}

export function kitaguchiPlan(features, key) {
  let moved=false;
  const upper=[];
  const result=features.map(f=>{
    if(!f.shopfronts?.length || f.type!=="building" || !f.id?.startsWith("kitaguchi-") || f.kitaguchiRoof)return f;
    const shop=f.shopfronts[0].shop;
    const fit=roofLines[shop];
    if(!fit || f.height!==fit[1] || f.base || f.roof || f.panels?.length ||
       f.carves?.some(c=>c.top>fit[2]) ||
       key([...f.coords,...f.shopfronts.flatMap(s=>s.coords)])!==fit[0])return f;
    const shell={...f,height:fit[2],kitaguchiRoof:true};
    const above=f.windows?.filter(w=>w.top>=fit[2]-.02);
    if(above?.length){
      const rule=excess[shop];
      if(!rule || above.length!==rule[0] || key(above.flatMap(w=>w.coords))!==rule[1] ||
        above.some(w=>w.kind!=="dark" || w.panes!==2 || w.recess!==.09 || ![.085,.09].includes(w.sill) || w.rows ||
          !((w.bottom===6.8 && w.top===8.06)||(w.bottom===9.7 && w.top===10.96))))return f;
      shell.windows=f.windows.filter(w=>!above.includes(w));
    }
    if(fit[3]){
      const rear=rearVolume(shell,shop,fit[3],fit[4]);
      if(!rear || features.some(other=>other.id===rear.id))return f;
      upper.push(rear);
    }
    moved=true;
    return shell;
  });
  return moved ? result.concat(upper) : features;
}
