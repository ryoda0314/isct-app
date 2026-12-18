import { northPier, place } from "./campus3dTsubameGrid.js";
import { LOW } from "./campus3dTsubameDeck.js";

const wood={style:"plywood",color:"#d8b993",color2:"#312e2a",color3:"#c7a57f"};
const half=Math.PI/2;

function shell(items,x,y,angle,pullOut,z) {
  items.push(place("woodchair",x,y,.445,.446,z,z+.706,
    {...wood,dining:"ply",pullOut},angle));
}

// Each joint is a break in the laminate with two sets of legs. The
// first edge of each chair is its back, including the opposite row.
function line(items,x,y,n,z,seed,turn=0,height=.739) {
  const s=Math.sin(turn),c=Math.cos(turn);
  const local=(a,b)=>[x+c*a-s*b,y+s*a+c*b];
  for(let j=0;j<n;j++){
    const t=1.2*j;
    items.push(place("table",...local(0,t),.749,1.197,z,z+height,{dining:"long"},turn));
    for(const side of [-1,1])for(const slot of [-1,1]) {
      const k=11*seed+5*j+3*side+slot;
      const tuck=.042*Math.sin(k*3.57);
      shell(items,...local((.325-tuck)*side,t+.298*slot+.014*Math.cos(k*2.56)),
        turn+half*side+.044*Math.sin(2.91*k),.26+tuck,z);
    }
  }
}

function four(items,x,y,z,size) {
  const yaw=Math.PI/4;
  items.push(place("table",x,y,size,size,z,z+.734,{dining:"square"},yaw));
  for(let i=0;i<4;i++){
    const a=yaw+i*half, offset=size/2+.03;
    shell(items,x+offset*Math.sin(a),y-offset*Math.cos(a),a,.167,z);
  }
}

// IMG_1078.MOV. Individual centres in the grid, z above the lower slab.
// The short sightings at the east door (148.667–149.600) constrain s less
// well. Use the mean s of the pair there. See docs/ookayama-3d/w5-lamps.csv.
const opals=[
  [7.175,-6.114,1.969],[9.36,-6.117,1.97],[11.523,-6.117,1.97],[13.662,-6.11,1.958],
  [15.807,-6.114,1.967],[17.954,-6.114,1.969],[20.05,-6.107,1.963],[22.244,-6.109,1.963],
  [24.405,-6.11,1.956],[26.552,-6.122,1.951],[28.696,-6.13,1.958],[30.846,-6.142,1.955],
  [33.029,-6.138,1.961],[35.3,-6.14,1.96],[37.927,-6.141,1.951],[40.69,-6.1,1.949],
  [7.153,-4.236,1.955],[9.401,-4.189,1.979],[11.553,-4.184,1.979],[13.685,-4.174,1.977],
  [15.823,-4.175,1.967],[17.956,-4.19,1.973],[20.064,-4.188,1.974],[22.262,-4.193,1.967],
  [24.452,-4.178,1.956],[26.59,-4.178,1.955],[28.719,-4.179,1.956],[30.871,-4.182,1.954],
  [33.066,-4.192,1.954],[35.344,-4.184,1.96],[37.964,-4.189,1.961],[40.69,-4.203,1.949],
];
// The movable tables walk away from the lamp centres by a few cm.
// Offsets of the nearest four rows come from corners and joints in
// 159.37, 160.00, 161.23, 162.97, 163.63 and 165.07, in metres.
const rows=[[7.19],[9.35],[11.52],[13.68],[15.81],[17.94],[20.05],[22.23],
  [24.454,-3.730,-.002],[26.605,-3.728,.012],[28.753,-3.719,.005],[30.854,-3.753,-.021]];
const corner=[35.32,37.96,40.52];

export function lowTables(items) {
  for(const [i,[x,t=-3.724,angle=0]] of rows.entries()) {
    line(items,x+3*Math.sin(angle),t-3*Math.cos(angle),3,LOW,i,angle);
  }
  for(const [x,t,z] of opals) {
    items.push(place("globe",x,t,.34,.34,LOW+z-.17,LOW+z+.17,{dining:"opal"}));
  }
  // IMG_1078.MOV 153.87, 155.00, 157.07.
  for(const x of corner)for(const y of [-6.12,-4.19])four(items,x,y,LOW,.885);
  // One extra four-seater on the window side (159.37 and 160.00).
  four(items,32.99,-6.16,LOW,.896);
}

// The queue barriers in IMG_1078 106.87–123.0 do not appear in
// IMG_1375 140.13 or IMG_1488 75.53. Preserve the dated arrangement
// for time travel without inferring daily operating hours.
export const supperSurvey="2026-11-12";
const queue=[[-.044,.315],[3.01,.306],[5.964,.237],[8.808,.237],[11.912,.215],
  [15.146,.232],[18.407,.184],[21.376,.282],[24.263,.191],[27.03,.85]];
function barriers(items){
  for(let i=1;i<queue.length;i++){
    const [a,b]=queue[i-1],[x,y]=queue[i];
    items.push(place("box",(a+x)/2,(b+y)/2,Math.hypot(x-a,y-b),.054,0,.876,
      {dining:"belt",end:i===queue.length-1},Math.atan2(y-b,x-a)));
  }
}

export function northTables(items,supper=false) {
  // IMG_1078.MOV 107.97–121.53, IMG_1487.MOV 19.00–34.67. In the
  // last file the phone turns sideways as it passes the tray island.
  const rows=[3.187,5.251,7.615,9.876,11.989,14.188,16.367,18.589];
  const offsets=[null,[5.238,.454,-.002],[7.587,.496,.012],[9.873,.48,.001]];
  for(const [i,x] of rows.entries()){
    if(i===7)line(items,x,3.479,1,0,13);
    else if(offsets[i]){
      const [s,t,r]=offsets[i];
      line(items,s-.6*Math.sin(r),t+.6*Math.cos(r),3,0,i+1,r,.766);
    }
    else line(items,x,1.094,3,0,i+1,0,.752);
    line(items,x,5.928,3,0,i+7,0,.744);
  }
  // A fourth line appears in the two daytime approaches on 18 Nov
  // (1487 30.77–34.90 and 1488 75.53–78.27).
  if(supper)barriers(items);
  const stations=supper?[2.341,4.983,7.634]:[1.591,3.834,6.05,8.26];
  for(const x of [21.038,23.246,25.462])for(const y of stations){
    four(items,x,y,0,.908);
  }
  // Returns stop at the columns. Seat counts at the sill are estimates.
  for(const i of [5,6,7,8]) {
    const l=i===5?.379:northPier(i)+.471,r=northPier(i+1)-.477,count=i===5?2:12;
    items.push(place("table",(l+r)/2,10.731,r-l,.512,0,.734,{dining:"sill"}));
    for(let j=0;j<count;j++)shell(items,l+(j+.5)*(r-l)/count,10.30,0,.182,0);
  }
}
