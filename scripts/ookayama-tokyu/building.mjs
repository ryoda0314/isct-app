import { point, points, rect, building, sign, glass, wall } from "./frame.mjs";
import { partition } from "./vestibule.mjs";

// U=0 under the leading edge of the canopy. The entrance plane is 2.6 m
// further in. The parapet visible in the street photos is higher than the roof.
const X = 2.6;
export const W = 17.14;
export const corner = 11.03;
export const front = [[X,0],[X,14.08],[corner,W]];
const cut = (a,b,bottom,top) => ({coords:points([a,b]),bottom,top,kind:"opening"});
const slope = points([[10,W],[10,0]]);
export function envelope({ end, prepStart, prepEnd, kitchen }) {
  const boundary = [[end,W],[end,prepEnd],[kitchen,prepEnd],[kitchen,prepStart],[end,prepStart],[end,0]];
  const outer = [
    building("ts-store-e","東急ストア 大岡山店 正面",points([...front,[corner,0]]),4.18,"stone",{
      slope,low:3.83,
      windows:[
        cut([X,1.65],[X,7.31],-.07,2.98),cut([X,8.37],[X,12.61],-.07,2.98),
        cut([3.44,0],[10.58,0],.3,2.98)
      ]
    }),
    building("ts-store","東急ストア 大岡山店",points([[corner,0],[corner,W],...boundary]),4.11,"stone",{slope,low:3.75}),
    building("ts-store-rear","東急ストア 大岡山店 バックヤード",points([
      ...boundary.slice().reverse(),[98.28,W],[98.28,8.03],[82.78,8.03],[82.78,0]
    ]),4.11,"stone",{slope,low:3.75}),
    building("ts-loading","東急ストア 搬入口の庇",rect(82.73,6.08,89.52,8.12),3.52,"steel",{base:3.3}),
    building("ts-entry-canopy","東急ストア 赤い軒天と白い縁",rect(-.11,.82,2.62,13.41),3.615,"red",{base:3.01}),
    building("ts-col-s","東急ストア 南側の赤い円柱",rect(.015,.925,.455,1.365),3.025,"red"),
    building("ts-col-n","東急ストア 北側の赤い円柱",rect(.015,12.865,.455,13.305),3.025,"red"),
    building("ts-photo","東急ストア 証明写真機",rect(.77,-.32,2.40,.87,"left"),2.18,"white"),
    building("ts-bin","東急ストア 回収ボックス",rect(.65,1.14,1.82,1.58,"right"),1.16,"green"),
    building("ts-table","東急ストア 店先の平台",rect(1.13,6.51,2.04,10.18),.92,"wood"),
    building("ts-leaflets","東急ストア チラシラック",rect(2.02,12.74,2.56,13.48),1.26,"steel"),
    sign("ts-sign","東急ストア WELCOME TO THE FOOD MARKET",-.128,7.115,3.066,12.55,.492,"entry",
      {style:"dark",face:"#19191c",thickness:.026,lit:true,relief:"marketWelcome"}),
    sign("ts-logo","東急ストア 正面の切り文字",.236,7.16,3.754,5.06,.854,"entry",
      {style:"red",thickness:.08,lit:true,relief:"facadeWordmark"}),
    sign("ts-sign-small","東急ストア 入口欄間の内照看板",2.46,3.95,2.352,4.43,.545,"entry",
      {thickness:.12,face:"#f5f6f2",lit:true,relief:"entranceWordmark"}),
    sign("ts-logo-side","東急ストア 南側通りの店名",6.96,-.082,3.414,3.42,.586,"left",
      {style:"red",thickness:.068,lit:true,relief:"facadeWordmark"}),
    {id:"ts-sales-subgrade",type:"terrace",name:"東急ストア 売り場の床スラブ下",elev:33.29,side:.45,
      coords:points([...front,...boundary])}
  ];
  const auto={auto:true,doorHeight:2.12,pane:true};
  const interior = [
    // The left slider and the two pull handles are separate openings.
    glass([X,4.21],[X,1.67],2.94,{...auto,doors:[[.988,2.455]]}),
    wall([[X,4.21],[X,6.15]],2.94,{kind:"curtain",frame:"dark",t:.062,auto:true,swing:true,doors:[[.07,1.87]]}),
    glass([X,6.15],[X,7.31],2.94,{pane:true}),
    glass([X,8.37],[X,10.68],2.94),
    glass([X,10.68],[X,12.61],2.94,{...auto,doors:[[.13,1.8]]}),
    glass([3.44,.04],[10.58,.04],2.60,{z0:.25,frame:"recessed"}),
    wall([[X,1.67],[X,.08],[3.44,.08]],3.17),
    wall([[X,7.31],[X,8.37]],3.17),
    wall([[X,12.61],[X,14.0],[corner,W-.08],[end-.07,W-.08],[end-.07,prepEnd],[kitchen-.08,prepEnd],
      [kitchen-.08,prepStart],[end-.07,prepStart],[end-.07,.07],[10.58,.07]],3.17),
    // Side screen of the vestibule. Both passages lead back to the same mat.
    glass([6.44,.10],[6.44,4.15],3.05,{auto:true,doorHeight:2.17,doors:[[1.58,3.15]],frame:"aluminum"}),
    wall([[6.44,6.08],[6.44,4.15]],3.05,{kind:"curtain",t:.055,auto:true,swing:true,frame:"aluminum",doors:[[.075,1.805]]}),
    glass([6.44,6.08],[6.44,7.015],3.05,{frame:"aluminum"}),
    glass([6.44,7.015],[6.44,partition],3.05,{frame:"aluminum"}),
    ...[2.61,3.39,4.39,5.394].map((u,i)=>glass([u,partition],[[3.39,4.39,5.394,6.44][i],partition],3.05,{frame:"aluminum"})),
    glass([end-.12,prepStart+.09],[end-.12,prepEnd-.09],1.42,{z0:1.14,pane:true,frame:"aluminum"})
  ];
  return {outer,interior,coords:points([...front,...boundary])};
}

