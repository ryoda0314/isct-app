// Roof returns in 09LD4666. Each end is in two pieces with a
// lower projection towards the single strip through the middle.
// The main sheets and ledges follow measured median heights.
// The posts, translucent finish and secondary steel are estimates.
export const shelterCols=[58.223,60.537,62.871,65.183];
export const shelterRuns=[-132.52,-127.332];
export const plateaus=[[57.55,61.266],[62.105,65.846]];
// The footprint of the old single rectangle extended another 3 m
// at either end and across the bin. Keep the source feature editable.
export function westShelterPlan(get,key,changes,added,bounds){
  const f=get("bike");
  if(!f||changes.has(f)||key(f)!==1719784600)return;
  const ids=["bike-nw","bike-ne","bike-sw","bike-se",
    ...Array.from({length:8},(_,i)=>"bike-post-"+i)];
  if(ids.some(get))return;
  const low={...f,base:2.18,height:2.445,members:[],shelter:true};
  changes.set(f,{...low,coords:bounds(57.619,65.892,-131.262,-128.65),shelterSpan:0});
  for(const [j,y] of shelterRuns.entries()){
    const sign=j?1:-1;
    for(const [i,[l,r]] of plateaus.entries()){
      const start=j?-128.247:-135.159,end=j?-124.719:-131.657;
      added.push({...low,id:"c1-"+ids[j?i:i+2],name:"西側駐輪場の片流れ屋根",
        coords:bounds(l,r,start,end),shelterSpan:(i+1)*sign});
    }
    for(const [i,x] of shelterCols.entries()){
      const id="c1-bike-post-"+(i+j*4);
      added.push({id,type:"building",name:"駐輪場の支柱",groundRef:f.groundRef,
        coords:bounds(x-.075,x+.075,y-.075,y+.075),height:2.358,shelterPost:[x,y,j]});
    }
  }
  if(!get("bin-screen")&&!get("west-bin")){
    // The back view in the activity guide places a grey sheet behind
    // the cabinet, with a seam and a rainwater pipe at the east end.
    added.push({id:"c1-bin-screen",type:"building",name:"集積容器の背面板",
      coords:bounds(62.127,64.476,-124.342,-124.163),groundRef:f.groundRef,
      height:2.491,binScreen:true});
  }
  if(!get("west-bin"))added.push({id:"c1-west-bin",name:"サークル棟1裏の集積容器",
    type:"building",coords:bounds(62.485,64.197,-123.414,-122.441),groundRef:f.groundRef,
    base:-.119,height:1.697,westBin:true});
}
