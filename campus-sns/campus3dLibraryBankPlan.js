// 11月4日の映像の4本のコーンと、植栽の足元。軸は緑の丘の
// 階段と平行。黒い石の見切りと刈込みの頭を別々に測る。
// 写真で隠れるところの丸み・樹種・色や、コーンの間隔は近似。
import { laneEdges,guardEdges } from "./campus3dLibraryEastPlan.js";
import { stacks as H } from "./campus3dLibraryGrid.js";

// Front edge in metres, rounded from the first returns above 34.36.
// The eastern tip meets the flaring wall by the cedar.
export const toe=[
  [6.61,12.536],[7.697,12.687],[8.677,13.071],[10.151,13.814],
  [11.774,14.905],[13.236,16.102],[14.417,17.011],[16.464,18.951],
  [18.578,20.972],[20.008,22.222],[22.081,23.379],[24.38,24.977],
  [27.413,26.854],[29.214,27.775],[31.231,28.327],[32.887,28.573],
];
export const cones=[[-5.228,8.538],[-3.898,9.14],[-2.809,10.159],[-2.301,11.522]];
export const westToe=[[-5.985,10.584],[-.262,10.648],[.33,10.975],[.33,12.734]];

export function verge(points,x) {
  const i=points.findIndex(p=>p[0]>=x);
  if(!i)return points[0][1];
  if(i<0)return points.at(-1)[1];
  const [a,b]=points[i-1],[u,v]=points[i];
  return b+(v-b)*(x-a)/(u-a);
}

export function bankPlan(find,opening) {
  const changes=new Map();
  const wall=find("lib-planter-wall",3573696977),hedge=find("lib-planter-hedge",1029723280);
  const bed=find("libx-shrub-w",2393452909),west=find("libx-gravel-foot-w",4079492406);
  const bushes=[3828902841,1539029277,3530287426].map((hash,j)=>find("lib-shrub-"+(j+1),hash));
  const shifted=points=>points.map(H.coord);
  const plain=f=>f && !f.grade && !f.terrainOnly && !f.plant && !f.paving;
  if(wall?.height===.9 && !wall.base && wall.material==="stone" && hedge?.kind==="hedge" &&
      hedge.height===1.7 && hedge.thickness===1.2 && plain(hedge) &&
      bushes.every((b,i)=>b?.kind==="round" && b.crown===[2.6,2.4,2.8][i] &&
        b.height===[2.2,2,2.4][i] && !b.grate) &&
      plain(bed) && bed.kind==="shrubs" && plain(west) && west.kind==="gravel") {
    // The curb is behind the loose stone. The former rectangular
    // approximation crossed both the stairs and the cone line.
    changes.set(wall,{...wall,coords:shifted([[-4.884,12.742],[.124,12.71],[.133,12.815],[-4.884,12.849]]),
      base:.008,height:.098,libraryToe:true});
    changes.set(hedge,{...hedge,coords:shifted([[-4.388,13.315],[-.278,13.22]]),
      thickness:.904,libraryBank:"hidden"});
    changes.set(west,{...west,coords:shifted([...westToe,[.21,13.174],[-5.88,13.204]])});
    changes.set(bed,{...bed,libraryBank:"west"});
    for(const b of bushes)changes.set(b,{...b,libraryBank:"hidden"});
  }
  const lawn=find("libx-shrub-e1",3327654704),rim=find("libx-shrub-e2",786124450);
  const stone=find("libx-gravel-foot",666182304);
  if(opening && plain(lawn) && plain(rim) && plain(stone) && lawn.kind==="shrubs" &&
      rim.kind==="shrubs" && stone.kind==="gravel"){
    changes.set(lawn,{...lawn,libraryBank:"east"});
    changes.set(rim,{...rim,libraryBank:"hidden"});
    changes.set(stone,{...stone,coords:shifted([...toe,...toe.slice().reverse().map(([x,y])=>[x,y+.736])])});
  }
  return changes;
}

export function bankEdges(area,add) {
  if(area==="lane")return laneEdges(add);
  if(area==="guard")return guardEdges(add);
  const path=(line,r,h)=>{
    for(let k=1;k<line.length;k++)add(H.xy(...line[k-1]),H.xy(...line[k]),33.846,33.9+h,r);
  };
  if(area==="west"){
    path(cones,.049,.653);
    for(const q of cones)path([q,q],.154,.694);
    path([[-5.024,12.847],[-4.918,18.04],[-.049,18.23],[-.022,13.055]],.041,2.58);
  }
  if(area==="east")path(toe.map(([x,y])=>[x,y+.441]),.04,1.36);
}
