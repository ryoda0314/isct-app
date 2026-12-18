// AXS 02 / 03, IMG_1077 at 883.77 s and the return intensities along
// the west edge. The narrow grey path is between the cast wall and
// the basement stair. A separate row of shrubs overhangs the street.
import { northAisle as A } from "./campus3dLibraryGrid.js";

const outside=-13.89,inside=-13.634;
export const planting={outside,inside,first:-3.186,last:23.09,start:-9.814,end:23.12,height:1.124};

function westWall(f) {
  const {start,end,height}=planting;
  const coords=[[outside,start],[outside,end],[inside,end],[inside,start]].map(A.coord);
  const letters=f.letters.map(l=>({...l,coords:l.coords.map(p=>{
    const [,b]=A.plan(p);
    return A.coord([inside+.003,b+start+10.366]);
  })}));
  // This nib sits above the west retaining wall and must not obstruct
  // a chair or a visitor on either of the underground levels.
  return {...f,coords,letters,height,base:.002,material:"concrete",libraryWest:true};
}

function westGarden(f) {
  const {first,last}=planting;
  return {...f,coords:[[-14.247,first],[-14.243,last]].map(A.coord),
    height:2.784,thickness:1.179,libraryPlanting:true};
}

const pathBias=.00220747;
const across=t=>3.23127+pathBias*t;
const west=-5.769,east=25.516,junction=9.337;
const start=[-1.765,-20.217];
export const guide={
  junction:[junction,across(junction)],elbow:[west,across(west)],
  end:[east,across(east)],apron:[west,7.537],start,
  drain:t=>across(t)-1.048,
};

// A continuous measured line, nested into the well guard and joined
// at a warning square to the diagonal approach from the zebra crossing.
// Only fit the unchanged group. Both sets of markers are also visible
// without WebGL on the ordinary plan, so update their paths together.
function courses(features,find) {
  const plaza=find("lib-plaza",1896479187),run=find("lib-promenade",1644427038);
  const turn=find("lib-tactile-1",4037640564),diagonal=find("lib-tactile-2",2986535157);
  const drain=find("lib-drain",1300543813),stop=find("oky-light-lib-warning",1834239023);
  if(plaza?.kind!=="brick" || run?.kind!=="tile" || drain?.kind!=="gravel" ||
     [plaza,run,drain].some(f=>f.grade || f.paving || f.terrainOnly) ||
     [turn,diagonal].some(f=>f?.kind!=="tactile" || f.width || f.finish) ||
     !find("lib-entr-platform",2384379961) || !find("lib-entr-rail",2432063550) ||
     (features.some(f=>f.id==="oky-light-lib-warning") && stop?.kind!=="tactileWarning"))return null;
  const {start,junction,end,elbow,apron}=guide;
  const lane=(t,w)=>[t,guide.drain(t)+w];
  const warning=s=>[start[0]+s*.471,start[1]-s*.22];
  const move=(f,pts)=>({...f,coords:pts.map(A.coord)});
  return new Map([
    [turn,move(turn,[end,elbow,apron])],[diagonal,move(diagonal,[start,junction])],
    [run,move(run,[[-8.094,-18.04],[1.153,-22.142],[12.482,1.996],[1.356,1.971]])],
    [drain,move(drain,[lane(-6.315,.236),lane(east,.236),lane(east,-.236),lane(-6.315,-.236)])],
    ...(stop?[[stop,move(stop,[warning(-1),warning(1)])]]:[]),
    [plaza,{...plaza,readingCourt:true}],
  ]);
}

export function forecourtPlan(features,original) {
  const find=(id,hash)=>features.find(q=>q.id===id && original([q])===hash);
  const wall=find("lib-west-wall",3622085085),hedge=find("lib-west-hedge",2659498619);
  const path=find("lib-west-path",846339153),pit=find("lib-entr-pit",427209948);
  const ground=find("lib-plaza-ground",1739437748);
  if(!ground || ground.elev!==33.9 || ground.side!==2 || !pit || pit.elev!==29.4)return features;
  const west=wall?.type==="building" && wall.material==="stone" && !wall.base &&
    wall.height===1.25 && wall.letters?.length===1 && wall.letters[0].coords.length===2 &&
    original(wall.letters)===107813707 &&
    hedge?.kind==="hedge" && hedge.height===1.7 && hedge.thickness===1 &&
    path?.kind==="tile" && !path.grade && !path.paving;
  const layout=west && courses(features,find);
  if(!west)return features;
  return features.map(f=>{
    if(layout?.has(f))return layout.get(f);
    if(f===wall)return westWall(f);
    if(f===hedge)return westGarden(f);
    if(f===path)return {...f,coords:[[inside,-5.96],[inside,21.09],[-11.657,21.09],[-11.657,-5.96]].map(A.coord)};
    return f;
  });
}
