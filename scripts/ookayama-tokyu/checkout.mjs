import { rect, placed, market, item } from "./frame.mjs";

export function checkout(){
  const out=[];
  const stock=(kind,bounds,h,z=0)=>out.push(market("detail",kind,bounds,h,z));
  // Two distinct runs, not a rectangular grid. 111-114 s identifies 1-4
  // and 13-14. 478 s shows 5, 6, 8, 11, 12 and the bend against the wall.
  for(let i=0;i<4;i++){
    const u=15.85-1.21*i;
    out.push(market("selfCheckout",null,[u-.597,16.168,u+.597,16.963,"left"],2.05,0,{n:i+1}));
  }
  // U ≈ 11 is the change in bearing of the external wall. The first
  // machine alongside the bend is tucked back from the straight bank.
  for(let i=0;i<4;i++){
    const u=10.752-i*1.119, v=16.293-i*.406;
    out.push(item("market",placed(u,v,1.176,.78,109.95),0,2.047,{style:"selfCheckout",n:i+5}));
  }
  for(let i=0;i<6;i++){
    // A structural column separates the last two bays. The intermediate
    // positions obscured by it are inferred from the clear machine width.
    const u=15.643-1.204*i-(i>3?.627:0);
    out.push(market("selfCheckout",null,[u-.598,12.954,u+.598,13.73,"right"],2.048,0,{n:14-i}));
  }
  stock("infoPillar",[10.773,13.206,11.4,13.828,"entry"],3.075);
  stock("oakScreen",[11.019,16.91,18.65,16.991,"left"],3.075);
  stock("infoLetters",[11.124,16.819,16.555,16.972,"left"],2.403,2.109);
  out.push(item("market",placed(6.806,15.463,8.874,.069,109.95),0,3.075,
      {style:"detail",stock:"oakScreen"}),
    item("market",placed(8.354,15.948,5.382,.134,109.95),2.109,2.402,
      {style:"detail",stock:"infoLetters"}));
  stock("oakScreen",[2.695,12.632,2.765,13.992,"back"],3.075);
  stock("counterSign",[5.619,10.396,5.682,11.756,"back"],3.076,2.339);
  stock("serviceBay",[4.207,8.024,5.189,10.367,"back"],1.831);
  stock("wallClock",[2.77,13.29,2.881,13.817,"back"],2.955,2.455);
  stock("selfBoard",[14.667,14.737,14.713,15.629,"back"],3.075,2.451);
  stock("laneBoard",[14.026,9.731,14.073,10.781,"back"],3.075,2.642);
  stock("selfNotice",[16.414,13.802,16.506,14.79,"back"],2.323);
  stock("checkoutWing",[16.47,16.031,16.562,16.973,"back"],.993);
  stock("umbrellas",[16.433,13.259,16.973,13.745,"back"],1.266);
  out.push(market("wallCase","soda",[15.989,12.445,16.427,13.198,"back"],1.645),
    market("lowShelf","snacks",[16.681,15.93,18.641,16.982,"left"],1.439));

  // Staff scan the items on three separate desks. Each desk connects to
  // two terminals. Hanging number lamps do not indicate terminal positions.
  for(const [n,u,v,z] of [[1,16.26,12.03,2.463],[2,16.22,9.612,2.46],[3,12.404,9.636,2.452]])
    stock("laneCube"+n,[u-.177,v-.177,u+.177,v+.177,"back"],3.075,z-.209);
  for(const [u,v,face] of [[15.806,12.061,"left"],[15.767,9.772,"right"],[11.938,9.776,"right"]]){
    stock("scanCounter",[u-.746,v-.298,u+.746,v+.298,face],1.532);
  }
  for(const [i,u] of [14.003,13.199,14.004,13.191,10.32,9.511].entries()){
    const v=i<2?11.687:i<4?9.174:9.114;
    out.push(market("payment",null,[u-.657,v-.102,u+.143,v+.57,"right"],2.083,0,{n:i+1}));
  }
  for(const [a,b,c,d] of [[16.519,12.427,17.041,11.871],[16.459,10.109,17.018,10.27]]){
    stock("cordPost",[a-.178,b-.178,a+.178,b+.178,"back"],.938);
    stock("lanePost",[c-.175,d-.175,c+.175,d+.175,"back"],1.649);
    const angle=Math.atan2(c-a,b-d)*180/Math.PI;
    out.push(item("market",placed((a+c)/2,(b+d)/2,Math.hypot(a-c,b-d),.051,angle+(b>d?180:0)),.706,.936,
      {style:"detail",stock:"queueBelt"}));
  }
  stock("cordPost",[16.385,15.748,16.749,16.112,"back"],.931);
  stock("sweetPotatoes",[8.618,7.542,9.404,8.386,"left"],1.022);
  out.push(market("sideShelf","specials",[15.97,7.557,16.607,9.459,"back"],1.653));
  // Queue centre lines on the vinyl. The paired arrows upstream occupy
  // one joint in each run, by the cross aisle near 27.5 m.
  const mark=(coords,relief)=>out.push(item("mat",coords,0,.003,{relief}));
  const foot=(u,v,grey=false,yaw=180)=>out.push(item("mat",placed(u,v,.322,.322,yaw),0,.008,
    {style:"queue",color:grey?"#474845":"#bb4b46"}));
  mark(rect(16.582,15.032,17.074,15.791,"back"),"queueLead");
  mark(placed(17.517,15.066,.122,.805,146.37),"queueRedStripe");
  mark(placed(17.067,10.988,.115,.443,202.5),"queueGreyStripe");
  mark(placed(17.735,11.249,.115,.447,198.5),"queueGreyStripe");
  mark(rect(15.755,10.797,16.557,10.918,"back"),"queueGreyStripe");
  mark(rect(15.589,10.203,15.865,11.635,"right"),"queueBranch");
  for(let i=0;i<10;i++) {
    foot(18.143+i*.914,14.765);
    foot(18.113+i*.926,11.353,true);
  }
  foot(17.374,11.131,true,202.5);
  foot(16.665,10.836,true);
  for(const [u,v,first,second]of [[27.64,14.837,"selfArrow","rightStaffedArrow"],
    [27.43,11.337,"leftSelfArrow","staffedArrow"],[27.45,8.944,"leftSelfArrow","staffedArrow"]]){
    mark(rect(u-.253,v,u+.253,v+.379,"back"),first);
    mark(rect(u-.253,v-.379,u+.253,v,"back"),second);
  }
  return out;
}
