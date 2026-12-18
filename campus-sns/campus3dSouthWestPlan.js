// S4 seen looking back from the narrow court. IMG_0728 93.04–105.71.
// The west edge and the levels of all four sills are constrained by
// 09LD4666-lp.las. t runs north. The first and last bays are partly cut
// off in the videos. Their dimensions follow the adjacent structural bay.
export const westFace=76.025,westBack=77.294;
export const westSills=[4.541,8.547,12.546,16.54];
export const westPiers=[
  [164,2982200245,-164.437,-163.191],
  [158,2826100863,-158.084,-156.833],
  [152,432762802,-151.645,-150.357],
  [144,3803775329,-145.282,-144.013],
  [138,1959323045,-138.817,-137.518]
];
export const westPitch=3.25;
export const westCentre=i=>-163.998+(i+.5)*westPitch;
export const westHalfWidth=1.067;
// Multipoint estimates from the rear pass. The near mullions lie
// 0.4 m behind the inside corner of the brick returns. The two halves
// of the rear wall have different glass and different panel widths.
export const westPane=77.676;
export const stockEdge=westPane+.31;
export const rearLids=[
  [75.686,-152.511,.261],[75.681,-153.226,.266],[75.681,-153.845,.272],
  [75.700,-154.418,.264],[75.695,-154.948,.26],
  [75.801,-159.648,.242],[75.768,-160.264,.237],
  [75.551,-160.69,.246],[75.813,-161.22,.23]
];
// IMG_0728 98.20, 98.85, 99.58 and 100.39. Count the visible rear
// rims only once. The partially hidden front wheels follow the baskets.
// The near end is off camera. Do not infer extra bikes from empty space.
const commuter="southCity",sport="southCross";
export const rearCycles=[
  [76.735,-152.806,.049,sport,"#24242c"],
  [76.674,-153.159,.075,commuter,"#1d1e27",1.717],
  [76.746,-153.559,.162,sport,"#5c202a",1.726],
  [76.765,-154.138,-.018,"southMini","#f1f0ed",1.572],
  [76.654,-154.583,-.165,commuter,"#8f877b",1.724],
  [76.619,-155.256,.219,"southDarkHood","#cbc6ba",1.764],
  [76.583,-155.745,.076,commuter,"#e4e6e5",1.716],
  [76.477,-156.319,.137,commuter,"#36363c",1.765],
  [76.697,-158.503,-.048,commuter,"#5e5a53"],
  [76.778,-159.097,-.085,commuter,"#e2e2d7",1.696],
  [76.675,-159.62,.106,sport,"#393333"],
  [76.691,-160.105,.052,commuter,"#443b37"],
  [76.719,-160.745,.072,commuter,"#9f333b"],
  [76.541,-161.946,.167,"southMini","#27252c"]
];
export const courtDisc=[75.96,-165.885];

export function westParking(at,changes,added,ll,rect,circle){
  if(!changes.get(at("7e-brick-w"))?.westCurtain||
    !westPiers.slice(0,3).every(([tag])=>changes.get(at("pier-"+tag))?.westPier===tag))return;
  for(const [i,[x,y,a,streetFixture,cycleColor,length]] of rearCycles.entries()){
    if(at("7e-cycle-w-"+i))continue;
    const small=streetFixture==="southMini";
    added.push({id:"s4-7e-cycle-w-"+i,type:"building",name:"南4号館西側の駐輪自転車",
      height:small ? .939:streetFixture==="southDarkHood"?1.41:1.039,streetFixture,cycleColor,
      groundRef:ll(x,y),coords:rect(x,y,length||(small?1.578:1.732),.484,a)});
  }
  for(const [i,[x,y,d]] of rearLids.entries()){
    if(!at("7e-cover-w-"+i))added.push({id:"s4-7e-cover-w-"+i,type:"surface",
      name:"南4号館西側の丸蓋",kind:"slab",roadInset:"ironCover",coords:rect(x,y,d,d)});
  }
  // 09LD4666 at the south end of the same row. The pole and the
  // shade are separate clusters. Do not widen the collision to the cap.
  if(!at("court-disc-s"))added.push({id:"s4-court-disc-s",type:"building",storeArcade:"disc",
    name:"南4号館南西角の街灯",groundRef:ll(...courtDisc),coords:circle(...courtDisc,.108),
    material:"charcoal",height:3.842,westLamp:true});
}

// IMG_0728 93.375–93.55 and 104.367–105.24. The covered area
// NORTH of the passage is a third, separate bay. Seven rear tyres
// and a long silver handlebar stem can be followed around the turn.
export const courtBikes=[
  [76.967,-139.666,.086,commuter,"#d5d2c7",1.70],
  [76.83,-140.802,.044,commuter,"#212534",1.695],
  [76.596,-141.422,.015,sport,"#21304b",1.716],
  [76.878,-141.976,.049,sport,"#222730",1.727],
  [76.973,-142.458,.038,sport,"#eee9dd",1.707],
  [77.048,-143.02,.112,commuter,"#ecece6",1.668],
  [76.813,-143.63,-.09,sport,"#2b2d2c",1.746]
];
export const northFitting=[75.565,-138.307];
export function northwestParking(at,changes,added,ll,rect){
  const north=at("1f-n");
  if(!changes.get(north)?.courtBay)return;
  for(const [i,[x,y,a,streetFixture,cycleColor,length]] of courtBikes.entries()){
    if(at("7e-cycle-nw-"+i))continue;
    added.push({id:"s4-7e-cycle-nw-"+i,type:"building",name:"西口北の自転車",
      height:1.038,streetFixture,cycleColor,groundRef:ll(x,y),coords:rect(x,y,length,.472,a)});
  }
  if(!at("west-fitting"))added.push({id:"s4-west-fitting",type:"building",name:"北西隅の配管",
    height:.836,storeArcade:"fitting",groundRef:ll(...northFitting),coords:rect(...northFitting,.433,.674)});
  for(const [i,[x,y,d]] of [[75.397,-143.576,.276],[75.537,-145.53,.289]].entries()){
    if(!at("7e-cover-nw-"+i))added.push({id:"s4-7e-cover-nw-"+i,type:"surface",
      name:"西口脇の丸蓋",kind:"slab",roadInset:"ironCover",coords:rect(x,y,d,d)});
  }
}

export function westElevation(at,changes,key,bounds,ll){
  for(const [tag,hash,y,v] of westPiers){
    const f=at("pier-"+tag);
    if(!f||key(f)!==hash)continue;
    changes.set(f,{...f,coords:bounds(westFace,westBack,y,v),storeArcade:"westPier",westPier:tag});
  }
  const roof=at("screen");
  if(roof&&key(roof)===716700570)
    changes.set(roof,{...roof,coords:bounds(westFace+.146,76.789,-164.43,-137.494)});
  const upper=at("up-w");
  if(!upper||key(upper)!==4280223573)return;
  // Keep the authored windows on the perpendicular wall facing S2.
  const windows=upper.windows.filter((_,i)=>i%11>=8);
  for(const [row,bottom] of westSills.entries()){
    for(let i=0;i<8;i++){
      const t=westCentre(i),gallery=i>=6;
      const coords=[ll(westFace,t+westHalfWidth),ll(westFace,t-westHalfWidth)];
      windows.push({coords,bottom,top:bottom+2.616,kind:"glass",panes:2,
        recess:gallery?1.256:.167,sill:.026,westSash:[row,i,t]});
    }
  }
  changes.set(upper,{...upper,windows,westUpper:true,eave:.049,
    coords:bounds(westFace,88.004,-164.398,-137.5)});
}
