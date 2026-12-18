import { northAisle as A, stacks as H } from "./campus3dLibraryGrid.js";

// Geometry tied to the surveyed rim and entrance recess. Draw the
// evergreen even if the wall was edited. A moved cedar keeps its own
// position, dimensions and renderer. No change to the editor's source.
export function eastPlan(find,changes,original){
  const cedar=find("ent-conifer",970367051);
  if(cedar?.type==="tree" && cedar.kind==="cedar" && cedar.height===16 &&
      cedar.crown===14 && !cedar.trunkDiameter && !cedar.forkHeight &&
      !cedar.staked && !cedar.grate && !cedar.base)
    changes.set(cedar,{...cedar,libraryCedar:true,height:19.22,crown:16.37,trunkDiameter:1.026});
  const f=find("libx-east-box",3189121576);
  const s=f?.shells?.[0],win=f?.windows?.[0],cv=f?.carves?.[0];
  const walk=find("libx-east-walk",2491381394);
  if(!s || !win || !cv || !f.groundRef || f.material!=="glazed" || f.base ||
      f.height!==4.57 || f.roof!=="green" || f.glass || f.shells.length!==1 ||
      f.windows.length!==1 || win.kind!=="door" || win.bottom || win.top!==2.2 ||
      f.carves.length!==1 || cv.rail!==false || cv.bottom || cv.top!==2.6 ||
      original(f.windows)!==617869036 || original(f.carves)!==152746407 ||
      s.z || !s.apex || !s.rim || !s.inner || !s.tops ||
      original([{coords:[f.groundRef,s.apex]}])!==643409328 ||
      original([{coords:s.rim}])!==2698222736 || original([{coords:s.inner}])!==4014204341 ||
      original([{coords:s.tops.map(z=>[z,1])}])!==3634973805 ||
      walk?.elev!==34.15 || walk.side!==3 || walk.faces)return;
  changes.set(f,{...f,libraryEast:true});
  // The standard 1.20 m retaining wall would run straight through
  // the rear of the recess. End the two returns inside the masonry.
  const roof=find("libx-box-top",329041763);
  if(roof?.side===0 && roof.elev===38.7 && !roof.deckRim && !roof.faces && !roof.ceiling)
    changes.set(roof,{...roof,faces:[{returnDepth:.218},{returnDepth:.218},null,null]});
  const plain=p=>p && !p.grade && !p.paving && !p.terrainOnly && !p.plant;
  const paving=find("libx-east-walk-pave",839876386);
  const ridge=find("libx-shell-hedge",1570917079);
  if(ridge?.kind==="hedge" && ridge.height===1.5 && ridge.thickness===1.2 &&
      !ridge.base && !ridge.curb && !ridge.groundRef && !ridge.crest){
    const lip=s.rim.slice(0,25).map((p,j)=>[...H.plan(p),s.tops[j]+.25]);
    changes.set(ridge,{...ridge,libraryPlanting:"crest",libraryRim:lip});
  }
  const roofBed=find("libx-box-shrubs",3472144524);
  if(plain(roofBed) && roofBed.kind==="shrubs" && changes.has(roof))
    changes.set(roofBed,{...roofBed,libraryBank:"box"});
  const rail=find("libx-shell-rail",414114996);
  if(rail?.kind==="rail" && rail.height===1.1 && rail.thickness===.05 && !rail.base &&
      !rail.bars && !rail.style && !rail.groundRef && !rail.rim)
    changes.set(rail,{...rail,libraryBank:"guard",height:1.036,bars:3,thickness:.026});
  if(plain(paving) && paving.kind==="tile")changes.set(paving,{...paving,libraryBank:"lane"});
  const bed=find("libx-cedar-bed",1603569316),soil=find("libx-cedar-soil",1603569316);
  if(plain(soil) && soil.kind==="soil" && bed?.elev===34.57 && bed.side===1 && !bed.faces &&
      changes.get(cedar)?.libraryCedar)changes.set(soil,{...soil,libraryBank:"roots"});
}

// The cross passage is the gap between the clipped beds, opposite
// the museum. Dimensions are from strips of returns parallel to the
// east face. Register each long edge against the existing walk.
export const borders=[
  [[46.393,24.532],[48.311,24.576],[50.062,24.411],[52.23,23.058],[54.141,22.874],
   [54.141,26.717],[49.863,26.717],[47.766,26.267],[46.916,25.612]],
  [[50.33,29.768],[54.141,29.768],[54.141,37.731],[50.602,37.731],[50.33,36.994]],
];
// The blue, low temporary barrier next to the end of the rail in
// S__47112214, 15, 21. The ring without a bar sits closer to the
// museum and is largely hidden by foliage. Approximate elevations
// are the low points on the surveyed apron, measured from 33.90 m.
export const markers=[[40.159,33.78,-.067],[39.038,35.424,.009],[40.108,35.723,.026]];
export const railStations=[
  [29.994,31.889,.528],[30.856,31.349,.249],[31.798,30.955,.168],
  [32.797,30.737,.113],[33.811,30.678,.082],[34.825,30.809,.061],
  [35.772,31.032,.047],[36.72,31.244,.02],[37.658,31.465,-.017],
  [38.606,31.677,-.056],[39.553,31.899,-.078],[40.492,32.11,-.102],
  [41.439,32.333,-.099],[42.385,32.555,-.085],
];
export function guardEdges(add){
  for(const [i,p] of railStations.entries())if(i){
    const a=railStations[i-1];
    add(H.xy(...a),H.xy(...p),33.8+Math.min(a[2],p[2]),35.014+Math.max(a[2],p[2]),.02);
  }
  for(const p of markers)add(H.xy(...p),H.xy(...p),33.872+p[2],34.351+p[2],.119);
  add(H.xy(...markers[0]),H.xy(...markers[1]),33.801,34.304,.026);
}
export function laneEdges(add) {
  for(const p of borders)for(const [i,a] of p.entries()){
    const b=p[(i+1)%p.length];
    add(A.xy(...a),A.xy(...b),34.098,34.831,.018);
  }
}
