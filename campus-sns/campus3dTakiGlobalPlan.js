// B1 Global Lounge, in the same plan_ab axes as the two adjacent courts.
// Fit to opposite views of the TV, service doors and cushion seams in
// IMG_1462 (192.055 s, 194.087 s, 203.875 s). Rounded metre dimensions.
// Use the actual curved footprints for walking, picking and drawing.
import { toLngLat } from "./campusCoordinates.js";
import { plazaXY } from "./campus3dTakiSpace.js";
import { centerOf, place } from "./campus3dTakiLayout.js";

const pi=Math.PI;
const ll=(x,y)=>toLngLat(plazaXY(x,y));
const along=(x,y,a,u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)];
const sign=(i)=>i<0?-1:1;
export const cloud={x:22.46,y:47.26,yaw:-pi/2-.326,width:1.35,depth:.735,
  radius:1.466,half:.449,height:.638,top:.4};

function curvedEnd(i) {
  const {x,y,yaw,width,depth,radius,half,height,top}=cloud;
  // Each arm ends in two separate upholstered bends. The outermost
  // unit on the doorway side sits slightly askew (1087 at 16.86 s).
  const end=Math.abs(i)===2,side=sign(i),turn=side*(end?3:1)*half;
  const gap=end?(side>0?.078:.044):0;
  const o=along(x,y,yaw,side*(width/2+(side>0?.052:.017)+gap*Math.cos(2*half)),
    radius+gap*Math.sin(2*half));
  const a=yaw+turn+(end && side>0?.023:0);
  const edge=(r,t)=>ll(...along(...o,a,r*Math.sin(t),-r*Math.cos(t)));
  const coords=[];
  for(let j=0;j<=10;j++)coords.push(edge(radius,(j/5-1)*half));
  for(let j=10;j>=0;j--)coords.push(edge(radius-depth,(j/5-1)*half));
  return {kind:"lounge",style:"cloudArc",coords,z0:0,z1:height,
    bend:{o,a},variant:i,sitting:{pivot:ll(...o),radius:radius-.461,half,height:top}};
}

function disc(x,y,radius,variant) {
  const coords=Array.from({length:28},(_,i)=>{
    const t=i*pi/14;
    return ll(x+radius*Math.cos(t),y+radius*Math.sin(t));
  });
  return {kind:"seat",style:"cloudDisc",coords,z0:0,z1:.404,variant,
    sitting:{height:.404,radius}};
}

function sofas() {
  const {x,y,yaw,width,depth,height}=cloud;
  const at=along(x,y,yaw,0,depth/2);
  return [
    curvedEnd(2),curvedEnd(1),place("lounge","loungeSofa",...at,width,depth,height,yaw),
    curvedEnd(-1),curvedEnd(-2),disc(24.112,46.516,.633,0),
    ...[45.04,46.641].map(y=>place("lounge","wallCushion",20.808,y,1.264,.7,.713,-pi/2)),
    // Tuck the freestanding cantilevers just under the front lip, as
    // when the seats are empty (1087, 19.71). The C frame clears the
    // board at its foot and leaves the camera a way to the printer.
    place("table","laptopStand",21.342,45.345,.53,.414,.603,.163-pi/2),
    place("table","laptopStand",21.327,46.819,.53,.414,.603,-.043-pi/2)
  ];
}

function helpDesk(){
  return [
    ...[20.852,21.465].flatMap((x,i)=>[
      {...place("table","helpDesk",x,43.116,.608,.555,.732),variant:i},
      place("chair","helpChair",x+(i?.039:-.03),43.709,.456,.472,.788,pi+(i?.028:-.07))
    ]),
    place("aframe","helpSign",22.069,43.009,.515,.414,1.031,.032),
    place("rack","helpRoll",20.042,43.104,.656,.516,1.358,.015)
  ];
}

// Two stacks, five distinct rims. The colours and order here are those
// of 1087 at 13.88 s. In 1462 at 198.85 s one has moved to the left.
// The mint seat at the side of the copier is separate (1087 15.76, 20.90).
const mint=0xc9dcd2,grey=0xa9aaa5,ash=0xdbc496,yellow=0xe3bf4c;
function stools(){
  return [
    ...[[grey,ash],[grey,yellow,ash]].map((layers,j)=>({
      ...place("box","loungeStack",25.071+.428*j,51.503,.362,.362,.438+.049*(layers.length-1),j?.02:-.035),
      stack:layers.length,layers
    })),
    {...place("stool","mintStool",21.904,48.728,.374,.374,.438,-.153),layers:[mint]}
  ];
}

function walls(){
  return [
    place("rack","plazaCopier",21.26,48.127,.759,.747,1.211,.284),
    place("box","copyCard",21.436,48.812,.267,.31,1.065,.475),
    place("box","loungeAED",22.306,49.571,.345,.342,.781,.681),
    place("rack","loungeTV",26.779,47.49,1.737,.133,2.069,-pi/2,1.092),
    place("rack","leafletShelf",26.636,47.455,1.39,.392,.884,-pi/2),
    place("aframe","loungeSign",26.482,46.301,.501,.392,.964,-pi/2-.103),
    place("wboard","loungeMobile",26.502,49.081,.9,.493,1.784,-pi/2-.081),
    place("wboard","loungeBoard",26.542,50.077,.886,.454,1.766,-pi/2+.023),
    place("box","loungeTree",26.557,50.845,.368,.369,1.682),
    place("rack","courtMap",16.917,43.043,.494,.463,1.371,.03)
  ];
}

// Only replace the previous diagram for this room. Retain any new
// authored styles, the actual table outline and the stair geometry.
const templates=new Set(["grey","chair","table","white","red","dark","wood","green","screen",
  "rack","aframe","poster","wboard","louver","sdoor","stool","woodcut"]);
function previous(it) {
  if(it.style || !templates.has(it.kind))return false;
  const [x,y]=centerOf(it);
  return (x>20.33 && x<26.86 && y>42.74 && y<51.79) ||
    (it.kind==="aframe" && y>43.98 && y<44.1 && x>18.9 && x<19.8) ||
    (it.kind==="grey" && Math.abs(x-22.04)<.024 && Math.abs(y-41.27)<.03);
}

export function globalLounge(items){
  if(!items.some(i=>i.kind==="woodcut" && i.shape==="world" && previous(i)))return items;
  const active=items.filter(i=>!previous(i)).map(it=>{
    if(it.kind!=="woodchair" || it.style!=="webbed")return it;
    const [x,y]=centerOf(it);
    if(x<21 || x>24 || y<37.9 || y>40.9)return it;
    return {...it,style:"loungeWeave",z1:.774,rust:true};
  });
  return active.concat(sofas(),disc(23.881,40.36,.602,1),stools(),helpDesk(),walls());
}
