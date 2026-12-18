import {points,rect,placed,building,sign} from "./frame.mjs";

// The white returns in the airborne scan are at V 4.1, 6.6, 9.1, 11.6,
// 14.1, 16.6, 19.1. Vehicles enter from the side street and turn left.
const fence = (id,name,coords,h=.88) => ({id,name,type:"wall",kind:"mesh",height:h,thickness:.04,coating:"white",bay:1.56,coords:points(coords)});
const line = (id,name,coords) => ({id,name,type:"marking",kind:"thin",coords:points(coords)});
export function forecourt() {
  const lot=rect(-25.48,-2.18,2.68,19.51);
  const result = [
    {id:"tsf-g-park",type:"terrace",name:"東急ストア 店前舗装の基盤",coords:lot,elev:33.4,side:0},
    {id:"tsf-park-asph",type:"surface",name:"東急ストア 駐車場",kind:"road",paving:"campusAsphalt",coords:lot,pavingHost:"tsf-g-park",pavingLift:.015},
    {id:"tsf-park-brick",type:"surface",name:"東急ストア 歩行帯と駐輪場のインターロッキング",kind:"redbrick",
      paving:"walkBond",pavingBearing:72.25,pavingHost:"tsf-g-park",pavingLift:.035,
      coords:points([[-25.46,-2.18],[-25.46,19.51],[-20.44,19.51],[-20.44,3.99],[-14.78,3.99],[-14.78,-.6],[-8.63,-.6],[-8.63,13.58],[2.57,13.58],[2.57,-2.18]])},
    fence("tsf-fence-e","東急ストア 駐車場の歩道沿いの柵",[[-20.43,4.14],[-20.43,19.20],[-19.74,19.2]],1.04),
    fence("walkfilm-store-front-fence","駐輪禁止の立て札の背後の白い柵",[[-20.43,4.14],[-14.85,4.14]],.8),
    fence("tsf-fence-s","東急ストア 駐輪場との境の白い柵",[[-8.54,2.99],[-8.54,13.69],[-.29,13.69]],.85),
    line("tsf-park-aisle","東急ストア 駐車場進入路の端部",[[-13.74,4.1],[-10.11,4.1]]),
    sign("ts-pole-sign","東急ストア 駐車場の突出看板",-20.39,4.74,1.96,1.035,2.25,"entry",{thickness:.16,lit:true}),
    sign("tsf-banner","東急ストア 駐車場のフェンスの表示",-20.51,8.47,.65,5.24,.67,"entry",{thickness:.02,lit:true}),
    sign("tsf-flag-1","東急ストア 駐車場ののぼり旗",-18.42,19.11,.81,.48,1.78,"entry",{bearing:120,style:"red",thickness:.02,legs:1}),
    sign("tsf-flag-2","東急ストア 駐車場ののぼり旗",-20.28,18.77,.8,.46,1.71,"entry",{bearing:120,thickness:.02,legs:1}),
    building("tsf-pay","東急ストア 駐車場の精算機",rect(-8.27,14.03,-7.58,14.83,"entry"),1.87,"steel"),
    building("tsf-pay-roof","東急ストア 精算機の片流れ屋根",rect(-8.94,13.73,-7.24,15.14),2.64,"steel",{base:2.23}),
    building("tsf-fore-lamp","東急ストア 駐車券案内と歩行灯",rect(-8.64,2.67,-8.50,2.81),4.75,"steel"),
    building("tsf-bench","東急ストア 通りに面した木のベンチ",rect(-11.93,-1.97,-9.98,-1.41,"right"),.85,"wood"),
    building("walkfilm-market-drive-channel","駐車場入口のグレーチング",rect(-14.8,-.82,-8.58,-.57,"right"),.041,"steel"),
  ];
  for(let i=0;i<=6;i++) {
    const v=4.1+2.5*i;
    result.push(line("tsf-park-n"+i,"東急ストア 歩道側の駐車区画線",[[-19.60,v],[-14.86,v]]));
    if(i<6) result.push(building("tsf-carstop-"+i,"東急ストア 駐車場の輪止め",rect(-18.96,v+.46,-18.8,v+2.04,"back"),.136,"concrete"));
  }
  for (const [i,u] of [-20.04,-18.62,-17.27,-16.07,-15.13].entries()) {
    result.push(building("tsf-stand-"+(i+1),"駐輪禁止の立て札（黄色い台）",placed(u,3.67,.485,.345,36+i*4),1.146,"red",{streetFixture:"cycleWarningStand"}));
  }
  result.push(building("ts-stand","柱脇の駐輪禁止の立て札",placed(.22,1.63,.371,.29,-14),.936,"red",{streetFixture:"cycleWarningStand"}));
  // Two ranks of wheel channels, with the central approach left open.
  const enamel=["#827567","#3b4851","#508580","#b4bdb8","#533840","#383735","#afb19b","#636770"];
  let serial=0;
  for (const [row,u] of [-7.17,-1.69].entries()) {
    result.push(building("tsf-channels-"+row,"東急ストア 駐輪場のタイヤ受け",rect(u-.9,3.70,u+.9,13.06,row?"back":"entry"),.41,"steel"));
    for (let i=0;i<16;i++) {
      if ((row?[0,4,7,10,11,13]:[0,3,5,9,11,14]).includes(i)) continue;
      const v=3.99+i*.585;
      result.push(building("walkfilm-market-cycle-"+serial,"東急ストア 店前の駐輪列",placed(u,v,1.755,.49,(row?90:-90)+((i*7)%9-4)),1.088,"steel",
        {streetFixture:"parkedCycle",cycleColor:enamel[(i+row*5)%enamel.length],base:.048}));
      serial++;
    }
  }
  return result;
}

