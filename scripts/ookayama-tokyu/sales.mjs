import { point, points, rect, groundRef, room } from "./frame.mjs";
import { vestibule, partition } from "./vestibule.mjs";
import { W, front } from "./building.mjs";
import { fresh, grocery, counters, checkout, overhead } from "./fixtures.mjs";
import { wayfinding } from "./wayfinding.mjs";

export const rear = {end:63.23, prepStart:11.03, prepEnd:14.935, kitchen:66.48};

// The break in the planks is visible across both perimeter aisles. Its
// arc is about three metres ahead of the lip of the curved soffit.
// Samples from 68, 70, 83.875, 85, 381.5 and 401 s.
function planks(a,b) {
  const n=Math.ceil((b-a)/.36);
  const arc=Array.from({length:n+1},(_,i)=>{
    const v=a+(b-a)*i/n;
    return [36.876+Math.sqrt(21.732**2-(v-9.432)**2),v];
  });
  return points([...arc,[rear.end-.085,b],[rear.end-.085,a]]);
}

export function sales(coords,walls) {
  const {end,prepStart,prepEnd,kitchen}=rear;
  const rooms=[
    room("風除室",rect(2.63,.08,6.432,partition-.016),4.46,2.58,"marketPlanks"),
    room("青果・生花",points([[6.45,.085],[6.45,7.38],[8.4,7.38],[8.4,7.91],[19.15,7.91],
      [19.15,7.16],[28.74,7.16],[30.66,6.39],[31.5,5.57],[31.82,4.91],[31.79,4.25],
      [31.42,3.59],[31.1,3.34],[20.39,3.34],[20.39,.085]]),15.88,2.28,"marketPlanks"),
    room("サービスカウンター",points([[2.62,partition+.014],[2.62,14.03],[7.03,15.62],[7.03,7.392],[6.47,7.392],[6.47,partition+.014]]),4.35,10.03),
    room("セルフレジ",points([[7.04,12.628],[7.04,15.62],[...front[2]],[19.983,17.12],[19.983,12.628]]),14.06,15.17),
    room("有人レジ",rect(7.04,8.19,18.23,12.615),15.65,10.839),
    room("冷凍食品・アイス",rect(20,10.52,32,17.08),24.61,14.45),
    room("菓子・日用品",rect(20,8.21,35.49,10.51),23.72,9.02),
    room("日配・豆腐",points([[20.4,.085],[20.4,3.335],[33.33,3.335],[33.33,.085]]),26.82,2.06,"marketPlanks"),
    room("精肉",rect(33.34,.1,51.87,3.3),40.39,2.24),
    room("加工食品・調味料",rect(36.53,3.33,47.1,13.55),41.56,7.95),
    room("お酒",rect(47.12,7.07,53.42,13.54),49.82,10.64),
    room("牛乳・飲料",rect(32.01,13.57,53.44,17.09),44.7,14.31),
    room("鮮魚・寿司",rect(51.895,.102,56.286,6.961),53.476,3.497),
    room("鮮魚カウンター",planks(.095,6.977),60.53,3.09,"marketPlanks"),
    room("惣菜",planks(6.977,13.58),60.95,10.68,"marketPlanks"),
    room("ベーカリー",planks(13.58,17.047),59.8,14.75,"marketPlanks"),
    room("調理室",rect(end,prepStart+.08,kitchen-.1,prepEnd-.08),end+1,13.148,"marketTile")
  ];
  const items=[...vestibule(),...fresh(),...grocery(),...counters(rear),...checkout(),...overhead(),...wayfinding()];
  const signs=[];
  return {floor:{
    id:"ts-sales-1f",type:"floor",name:"東急ストア 大岡山店 1階売り場",
    host:"ts-store-e",hosts:["ts-store"],level:"1F",order:0,z:.07,height:3.63,slab:.19,
    lit:true,finish:"marketVinyl",grid:[17.75,.6],groundRef,coords,
    ceiling:{kind:"plain",z:3.075},trim:{base:.085,baseCol:"#635954"},
    cutHides:["ts-entry-canopy","ts-sign","ts-logo","ts-sign-small","ts-logo-side",...signs.map(f=>f.id)],
    rooms,walls,items
  }, signs};
}

