import { market, item, placed, box } from "./frame.mjs";

function suspended(u,v,w,d,yaw,base,z,stock) {
  return item("market",placed(u,v,w,d,yaw),base,z,{style:"detail",stock});
}

function rail(out,spans,dairy) {
  // Label heights from matched pairs at 158.875–161.125 and 251–253 s.
  const add=(a,b,key,lo,hi,near,far)=>{
    const bounds=dairy ? [a,17.174-far,b,17.174-near,"left"] : [a,near,b,far,"right"];
    out.push(market("detail",key,bounds,hi,lo));
  };
  for (const [a,b,labels] of spans){
    const n=Math.ceil((b-a)/2.2),width=(b-a)/n;
    const meat=!dairy&&a>34.6;
    const z=meat?1.692:1.716;
    for(let j=0;j<n;j++)add(a+j*width,a+(j+1)*width,meat?"meatRail":"caseRail",z,z+.349,.898,1.168);
    for(const [center,key,span=.425] of labels)
      add(center-span*.5,center+span*.5,"case_"+key,z+.028,z+.124,1.153,1.174);
  }
}
export function produceWall(){
  const out=[];
  for(let i=0;i<8;i++){
    const a=8.686+5.389*i, b=a+5.389;
    out.push(box([a,.139,b,.876],2.036,3.075,"#b19d81"),
      market("detail",i%2?"panelA":"panelB",[a,.846,b,.94,"right"],3.075,2.033));
  }
  // V of the leading letter is slightly smaller than the trailing one.
  // The MEAT sign at U≈42.7 is in front of the turn into lanes 6 and 7.
  out.push(
    suspended(15.832,1.147,3.628,.134,-88.7,2.247,3.074,"letters_vegetables"),
    suspended(42.68,1.121,1.58,.134,-80.9,2.243,3.074,"letters_meat"),
    suspended(45.795,1.557,1.277,.112,-31.8,2.119,3.066,"monitorPromo")
  );
  for(const [u,v,stock] of [[10.43,1.694,"monitorFresh"],[27.784,1.663,"monitorPromo"]])
    out.push(suspended(u,v,1.05,.111,-34,2.122,3.065,stock));
  for (const u of [11.73,16.61,20.115,24.928,31.463,40.869,44.304,47.288,50.678]) {
    out.push(suspended(u,1.312,.327,.032,0,1.963,u<34?2.511:2.474,u<34?"specialProduce":"specialMeat"));
  }
  rail(out,[
    [8.68,16.769,[[9.973,"cut",.53],[12.214,"indoor"],[13.178,"salad"],[14.183,"leaves"],[15.26,"mushroom"],[16.29,"green"]]],
    [19.865,23.228,[[20.72,"pickle"],[22.27,"fermented"]]],
    [23.23,28.669,[[23.921,"tofu"],[25.012,"fried"],[26.899,"fishpaste"]]],
    [28.677,34.604,[[29.641,"soba"],[31.217,"ramen"],[33.201,"ham",.566]]],
    [34.605,39.442,[[35.528,"chicken"],[37.347,"chicken"],[38.787,"mince"]]],
    [39.446,44.375,[[39.928,"steak",.526],[41.273,"thin"],[42.863,"pork"],[43.858,"chop",.63]]],
    [44.382,51.77,[[45.485,"pork"],[46.833,"thin"],[48.206,"steak",.536],[49.689,"beef"],[50.986,"beef"]]]
  ],false);
  return out;
}

export function dairyWall(){
  const out=[suspended(30.734,15.925,1.912,.134,90,2.243,3.074,"letters_drink")];
  rail(out,[
    [25.63,31.56,[[26.793,"fruit"],[27.871,"juice",.541],[29.02,"juice",.544],[30.82,"milk"]]],
    [31.57,36.28,[[31.985,"milk"],[33.139,"soy"],[34.779,"coffee"],[35.687,"low"]]],
    [36.29,41.198,[[37.476,"milk"],[39.5,"milk"],[40.68,"yogurt"]]],
    [41.22,45.471,[[41.763,"butter"],[43.21,"cream"],[44.891,"cheese",.547]]],
    [45.48,50.999,[[46.215,"yogurt"],[47.753,"dessert"],[49.627,"fruit"]]],
    [51.009,56.906,[[51.74,"egg"],[53.19,"pizza"],[54.425,"bread"],[56.24,"bread"]]]
  ],true);
  return out;
}
