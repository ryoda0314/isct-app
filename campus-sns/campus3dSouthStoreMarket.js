// West of the eat-in aisle, IMG_1393.MOV 13.133–21.39. Back-project
// the feet on the floor before using the higher handles or the sign faces.
// Each item starts at the edge facing the aisle (local -y).
const west=-Math.PI/2,north=Math.PI,east=Math.PI/2;
export const coffeeLine=[
  [87.3,.223,"plain"],[87.544,.252,"cream"],
  [87.769,.193,"cup"],[88.001,.268,"blend"],
  [88.242,.212,"cup"],[88.495,.287,"espresso"],[88.807,.317,"notice"]
];

export function marketLayout(put,drop,enabled){
  if(enabled(84,96,286460625)){
    drop(84,96);
    // IMG_1393 14.500, 14.767, 14.933, 15.100. The stack of sleeves
    // separates the small curved head units. Both bins are at the west.
    put("box","coffeeBench",88.179,-153.69,2.156,.623,0,.755,north);
    for(const [x,w,finish] of coffeeLine){
      const cups=finish==="cup";
      put(cups?"rack":"coffee",cups?"cups":"brewer",x,-153.679,w,.502,.755,cups?1.563:1.616,
        north,{style:cups?"cups":"sevenCafe",finishCode:finish});
    }
    for(const x of [87.421,88.075])put("bincab","cafeBin",x,-153.252,.295,.18,0,.691,north);
    put("mat","rug",88.208,-152.929,2.076,.821,.001,.01);
    put("box","tissues",89.088,-153.516,.196,.245,.756,.928,north);
    put("rack","coupons",89.452,-153.344,.379,.106,0,1.463,north);
    put("box","guard",89.253,-153.682,.013,.632,.757,1.769);
    put("freezer","lidded",86.654,-153.356,.61,.827,0,.749,north,{stock:"iceCream"});
    put("rack","miniRack",86.601,-152.78,.548,.176,0,.844,north);
  }
  if(enabled(76,84,397273821)){
    drop(76,84);
    // Seen to the right from outside at IMG_0728 76.20, 80.72, 81.51.
    // Looking west at IMG_1393 15.55 and 16.12 confirms which jamb.
    put("machine","copier",85.059,-151.13,.797,.592,0,1.135,east);
    put("rack","water",84.441,-151.685,.735,.615,0,.926,east);
    put("box","service",87.601,-151.01,.929,.559,0,1.209,0);
    put("aframe","caution",87.363,-151.439,.267,.153,0,.594,-.142);
    put("cooler",null,82.193,-151.085,1.844,.696,0,1.68,0,{stock:"iceCream",goods:true});
    put("poster",null,82.178,-150.793,1.083,.035,1.757,2.123,0,{print:"newArrival"});
    put("crates","smallBox",82.181,-152.564,.342,.302,0,.402,-.136);
  }
  if(enabled(96,101,1713554435)){
    drop(96,101);
    // 16.833, 17.233 and 18.05. The crossed feet run parallel to the
    // long side of the island. The red-on-yellow board faces the door.
    put("stack",null,84.285,-153.77,2.385,.809,0,1.648,north,{stock:"stationery",rows:6,goods:true});
    put("stack",null,83.492,-154.751,1.005,.777,0,1.575,west,{stock:"snacks",rows:5,goods:true});
    put("stack",null,85.478,-153.773,.783,.151,0,1.627,east,{stock:"drinks",rows:6,goods:true});
    put("table","basketTable",85.057,-153.113,.762,.371,0,.676,north,{style:"marketStand"});
    put("poster",null,85.024,-153.234,.453,.024,.946,1.234,north-.185,{print:"newArrival"});
    put("crates","trolley",83.137,-153.25,.408,.252,0,.785,.014,{style:"baskets",color:"#ef7d2b",n:15});
  }
  if(enabled(101,103,2944274287)){
    drop(101,103);
    // 21.43, 23.83 and 68.97. The endcap is flush with the short
    // end of the double-sided island, south of the next pair of marks.
    put("stack",null,83.958,-157.46,2.05,.775,0,1.616,north,{stock:"snacks",rows:6,goods:true});
    put("stack",null,85.099,-157.447,.743,.274,0,1.554,east,{stock:"snacks",rows:6,goods:true});
  }
  if(enabled(110,113,3620441354)){
    drop(110,113);
    // The case at 25.33, 26.47 and 69.53 is the same white display
    // from opposite ends. A low basin and a stepped high centre share
    // a base. The boxes at 31.37 are on a narrow wheeled dolly.
    put("chiller","dessertCase",84.075,-159.455,2.312,.722,0,1.354,0,{stock:"desserts",low:true});
    put("crates","cartons",85.4,-159.571,.417,.355,0,.912,east,
      {style:"cartons",color:"#c7a26b",n:5});
  }
}
