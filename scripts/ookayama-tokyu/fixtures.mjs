import { rect, placed, market, box, item, floorMat } from "./frame.mjs";
import { produceWall, dairyWall } from "./departments.mjs";

const row=(a,b,c,d,face,style,stock,h)=>market(style,stock,[a,b,c,d,face],h);
const poster=(bounds,z0,z1,relief)=>item("poster",rect(...bounds),z0,z1,{relief});
export function fresh() {
  const out=[];
  // Measurements in the entrance frame. The tight camera turns at 144-148,
  // 170-177 and 188-193 s all pass *between* these cases.
  for (const [a,b,stock] of [[8.71,10.94,"cutFruit"],[10.98,16.75,"vegetables"],
    [16.78,19.84,"vegetables"],[19.87,23.21,"pickles"],[23.24,28.65,"tofu"],[28.68,31.94,"noodles"],
    [31.97,34.59,"sausages"],[34.62,39.42,"poultry"],[39.45,44.36,"meat"],[44.39,51.75,"beef"]]) {
    out.push(row(a,.20,b,stock==="vegetables"&&a>16?1.49:1.374,"right",
      a===16.78?"glassFreezer":"wallCase",stock,a===16.78?2.066:a>=34.61?1.693:1.717));
  }
  for (const [a,b,c,d,stock,h] of [
    [8.95,3.38,10.82,6.15,"oranges",1.4],
    [12.22,3.44,13.83,6.17,"bananas",1.4],
    [15.055,3.42,16.69,6.22,"cabbage",1.4]
  ]) out.push(row(a,b,c,d,"entry","produce",stock,h));
  out.push(
    market("detail","salesMat",[14.772,2.623,16.006,3.528],.01),
    market("detail","entryMat",[14.543,3.404,14.768,3.526],.01),
    market("detail","salesMat",[14.543,3.529,15.119,4.368],.01),
    // The near bumper appears in six views (36.25–37, 193.5–194.5).
    // The opposite lip is at U=22.165 and V=5.368 (201–203 s).
    row(18.516,3.546,22.184,5.366,"left","produce","vegetables",1.4),
    row(23.831,3.56,27.032,5.349,"entry","produce","roots",1.35),
    item("market",placed(24.69,3.067,.462,.836,-10.23),0,1.355,{style:"detail",stock:"loadCart"}),
    row(28.664,3.481,31.009,5.27,"entry","produce","dry",1.46),
    // The small maroon bin of buns is outside the rim of the refrigerated
    // table (214.5, 214.875, 215.125, 215.75 and 216 s).
    market("dumplings",null,[32.458,3.483,33.829,5.265],1.412),
    market("detail","bunTower",[33.472,5.278,33.926,5.736],.867),
    // Reverse 121–125 s and transverse 174, 185 s. The join between
    // cut flowers and the vegetables is at U≈14.13, not at the column.
    row(9.423,7.705,10.626,8.37,"left","lowShelf","cutFruit",1.17),
    row(11.405,7.769,14.128,8.397,"left","organic",null,1.791),
    row(14.132,7.776,15.968,8.397,"left","flowers",null,1.71),
    market("detail","fruitColumn",[10.717,7.786,11.386,8.456,"back"],3.07),
    market("detail","scanner",[10.939,7.433,11.387,7.781,"left"],1.922),
    market("detail","packingDesk",[7.677,7.123,8.527,7.697,"left"],1.234),
    market("detail","bagCart",[8.297,6.787,8.579,7.111,"left"],.936),
    market("detail","basketStack",[6.644,7.29,7.191,7.679,"left"],.968),
    // The fruit sign reads from both directions (142.375–146.25, 155.125).
    item("market",placed(9.964,4.683,.614,.047,6.07),1.221,1.643,{style:"detail",stock:"seasonCard"}),
    item("market",placed(15.892,5.447,.609,.052,102),1.158,1.664,{style:"detail",stock:"eatVeg"}),
    // Nine frames at the turn. Diagonal face 1.31 m long. The top of
    // its bracket and the screen's image area are at different levels.
    item("market",placed(18.865,7.137,1.31,.133,49.6),2.095,3.066,{style:"detail",stock:"monitorFresh"}),
    // POPs stand on narrow black feet, independent of the fixtures.
    market("detail","saleFlag",[18.853,3.431,19.165,3.587,"left"],2.242),
    market("detail","greenFlag",[29.86,3.293,30.172,3.449,"left"],2.24),
    market("detail","christmasFlag",[29.889,5.28,30.201,5.436,"right"],2.239),
    market("detail","soupFlag",[33.064,3.341,33.376,3.497,"left"],2.25),
    item("market",placed(21.957,6.575,.262,.174,19.4),1.94,2.386,
      {style:"detail",stock:"saleClip"})
  );
  out.push(...produceWall());
  return out;
}
export function grocery() {
  const out=[];
  // The fridge facing the produce stands and the household aisle share a
  // spine. The next two banks have a transverse passage at U≈27.5 (271-273,
  // 288-293 s). Bread has a second opening at U≈32. The low baskets below
  // the ice-cream doors are opposite the chilled soft drinks (105-111 s).
  for (const [a,b,stock] of [[18.58,21.97,"tofu"],[22.0,26.94,"pickles"],
      [26.97,30.6,"noodles"],[30.63,34.5,"noodles"]])
    out.push(row(a,6.74,b,7.828,"left","wallCase",stock,2.104));
  out.push(
    row(18.52,7.84,23.45,8.298,"right","sideShelf","toiletries",1.933),
    row(23.46,7.84,28.46,8.298,"right","sideShelf","household",1.933),
    row(28.47,7.84,30.08,8.298,"right","sideShelf","household",1.933),
    row(30.095,7.84,32.48,8.298,"right","sideShelf","wrap",1.933),
    row(32.495,7.84,34.54,8.298,"right","sideShelf","pet",1.933),
    row(18.26,6.45,18.55,8.31,"entry","sideShelf","soda",1.63),
    market("gondola","household",[18.48,9.617,26.866,10.72,"left"],1.946,0,{stock2:"crackers"}),
    market("gondola","snacks",[28.317,9.617,34.415,10.72,"left"],1.954,0,{stock2:"chocolate"}),
    row(18.553,12.115,25.57,12.56,"left","sideShelf","biscuits",1.968),
    row(25.59,11.86,26.31,12.57,"left","glassFreezer","dairy",2.046),
    row(18.548,12.575,26.31,13.799,"right","wallCase","soda",2.04),
    row(26.33,12.55,26.654,13.765,"back","lowShelf","soda",1.7),
    market("gondola","bread",[28.23,11.955,31.3,13.72,"right"],1.65,0,{stock2:"jam"}),
    row(32.65,12.045,34.23,13.744,"right","island","dairy",1.116),
    market("detail","basketStack",[34.65,6.78,35.13,7.28,"back"],1.20)
  );
  // Lower chest with a glazed front, topped by shallower hinged freezers.
  // Rim at V≈15.79, Z≈.66 from three views at 446, 447.125 and 448.125 s.
  for (const [a,b,stock] of [[18.655,22.389,"iceCups"],[22.399,25.608,"frozen"]]) {
    out.push(market("glassFreezer",stock,[a,16.115,b,16.987,"left"],2.061,.718),
      row(a,15.777,b,16.973,"left","chest",stock,.68));
  }
  for (const [a,b,stock] of [[25.635,28.79,"juice"],[28.82,31.57,"milk"],[31.6,36.27,"dairy"],
    [36.3,41.19,"milk"],[41.22,45.46,"dairy"],[45.49,50.98,"juice"],[51.01,56.92,"sandwich"]]) {
    out.push(row(a,a<31?15.662:15.77,b,16.99,"left","wallCase",stock,1.717));
  }
  // The first row has baby food and an allergy display next to the
  // frozen-food doors (240-246 s). The opposite side is a dry goods bay.
  out.push(
    row(36.42,3.58,38.235,4.005,"left","sideShelf","seasoning",1.94),
    market("detail","careRack",[36.296,4.011,36.582,4.429,"entry"],1.948),
    row(36.59,4.009,37.629,4.431,"entry","sideShelf","infant",1.913),
    row(36.521,4.452,37.63,6.04,"entry","sideShelf","infant",1.948),
    market("detail","babyPanel",[36.394,4.5,36.479,6.069,"entry"],1.977,1.691),
    row(36.517,6.064,37.63,9.151,"entry","glassFreezer","frozen",2.05),
    row(36.517,9.18,37.63,12.546,"entry","glassFreezer","frozen",2.05),
    row(37.64,4.035,38.126,12.546,"back","sideShelf","dried",1.992),
    // The final case turns to face the dairy wall. Bottom corners at
    // (36.52,13.59) and (38.20,13.59) are common to 97, 97.5 and 98 s.
    row(36.507,12.567,38.198,13.595,"right","glassFreezer","frozen",2.05),
    market("detail","clipRack",[38.19,12.583,38.257,13.579,"back"],1.985,.052)
  );
  // Full runs 7-9, followed by drinks and wine. The low frozen meat and
  // seafood bins are independent. The turn at 370-373 s has clear floor
  // at V=6, directly in line with the fish case on the far wall.
  // The product faces sit 12–17 cm behind the plinth. The medians of
  // the inner planes are 40.41/42.23, 43.18/45.00 and 45.96/47.78.
  // Each end display projects a different distance beyond the spine.
  for (const [a,b,front,reverse,v0,low,high,end0,end1] of [
    [39.374,40.575,"soyShelf","canned",4.042,"seasoning","canned",39.345,40.823],
    [42.044,43.344,"seasoning","cerealShelf",4.042,"specials","pantry",42.018,43.575],
    [44.81,46.139,"curry","tea",4.042,"soups","tea",44.755,46.329],
    [47.642,49.055,"soups","wine",7.602,"soups","wine",47.591,49.131]
  ]) {
    out.push(
      market("gondola",front,[a,v0,b,12.985],1.966,0,{stock2:reverse,endShelves:false}),
      row(end0,v0-.507,b+.038,v0-.012,"left","sideShelf",low,1.888),
      row(a-.034,13.004,end1,13.539,"right","sideShelf",high,1.941)
    );
  }
  out.push(
    row(50.512,7.514,51.193,13.049,"entry","sideShelf","spirits",1.997),
    row(51.212,7.51,52.37,13.20,"back","wallCase","liquor",2.086),
    row(50.52,13.064,51.186,13.395,"right","sideShelf","wine",1.967),
    row(47.938,3.493,50.007,5.205,"left","island","meat",.976),
    row(50.037,3.498,52.51,5.206,"right","island","frozen",.93),
    row(52.556,3.544,53.036,5.135,"back","island","fish",.95)
  );
  for(const [u,v,yaw,stock] of [[26.453,15.354,145,"monitorPromo"],
      [40.348,15.397,139,"monitorFresh"],[54.485,15.254,144,"monitorPromo"]])
    out.push(item("market",placed(u,v,1.074,.103,yaw),2.114,3.065,{style:"detail",stock}));
  out.push(box([26.1,16.26,56.962,16.99],2.077,3.075,"#6a5a50"));
  for(let i=0;i<7;i++)out.push(box([26.1,16.062,56.96,16.212],2.157+.136*i,2.215+.136*i,"#bc956d"));
  for(let u=26.26;u<56.96;u+=1.545)out.push(box([u,16.20,u+.034,16.284],2.113,3.072,"#6a6258"));
  out.push(...dairyWall());
  return out;
}
export function counters({end,prepStart,prepEnd,kitchen}) {
  // At the back, two small transverse pairs face the doors and the
  // bakery. The case under the blue mural continues to the right up
  // to the staff doors. Four different aisles border these islands.
  const out=[
    row(51.78,.236,54.541,1.29,"right","island","fish",1.062),
    row(54.577,.282,58.565,1.29,"right","island","fish",1.062),
    row(58.60,.238,61.891,1.296,"right","island","fish",1.067),
    row(61.926,.255,63.036,4.876,"entry","island","fish",1.064),
    row(61.926,4.915,63.036,8.242,"entry","island","fish",1.064),
    row(54.578,3.465,59.702,4.212,"left","island","sushi",1.043),
    row(54.579,4.244,59.703,5.128,"right","island","fish",1.064),
    row(54.367,7.038,56.104,7.679,"left","island","sushi",1.041),
    row(54.497,7.709,56.1,10.393,"entry","island","sushi",1.135),
    row(54.428,10.425,56.108,13.572,"entry","island","bread",1.144),
    row(57.973,7.047,59.734,10.348,"back","island","deli",1.16),
    row(57.93,11.91,59.731,13.546,"back","island","deli",1.16),
    row(62.1,10.645,63.021,15.836,"entry","island","deli",1.124),
    row(end+1.01,prepStart+.13,kitchen-.16,prepEnd-.09,"entry","prep",null,2.453),
    row(56.961,15.864,62.079,16.922,"left","island","bread",1.142),
    box([end-.13,prepStart,end+.12,prepEnd],0,1.1,"#c1b298"),
    box([end-.14,prepStart,end+.12,prepEnd],2.39,3.12,"#d5bf9d"),
    market("detail","counterCeiling",[59.6,.27,63.1,16.86],3.082,2.487),
    market("detail","fishBrick",[51.786,.151,53.225,.26,"right"],3.075,.634),
    market("detail","fishWaves",[53.238,.16,56.383,.261,"right"],3.075,1.078),
    market("detail","fishBadge",[56.39,.141,58.592,.272,"right"],3.075,1.078),
    market("detail","fishBrick",[58.597,.151,63.103,.26,"right"],3.075,.638),
    market("detail","fishBrick",[63.047,.203,63.124,1.568],2.545,.198),
    market("detail","fishShoal",[62.928,1.591,63.109,7.103],2.458,1.096),
    poster([62.849,7.115,62.934,8.239],1.09,2.472,"fishingFlag"),
    market("detail","staffDoor",[62.899,8.305,63.117,10.104],2.185),
    floorMat([61.113,3.857,61.904,6.198],"#696968"),
    floorMat([61.113,6.216,61.904,8.227],"#696968"),
    floorMat([61.563,8.364,62.973,10.195],"#777474"),
    item("market",placed(62.23,.775,.875,.085,15),1.552,2.177,{style:"detail",stock:"monitorFresh"}),
    item("market",placed(62.808,10.572,.835,.085,-2),1.242,1.952,{style:"detail",stock:"monitorPromo"}),
    market("detail","fishBrick",[54.351,7.675,55.048,8.318,"entry"],3.075,1.06),
    box([54.43,7.759,54.982,8.264],0,3.072,"#c6c2bd"),
    market("detail","basketStack",[53.859,7.777,54.369,8.16,"entry"],.969),
    row(54.058,7.016,54.323,7.652,"entry","sideShelf","seasoning",1.431),
    poster([57.031,16.731,58.73,16.812,"left"],1.69,2.79,"bakeryIllustration"),
    poster([58.743,16.72,60.227,16.802,"left"],1.74,3.068,"bakerySign"),
    poster([60.245,16.73,62.309,16.804,"left"],1.701,2.735,"bakeryIllustration")
  ];
  return out;
}
export { checkout } from "./checkout.mjs";
export { overhead } from "./lighting.mjs";
