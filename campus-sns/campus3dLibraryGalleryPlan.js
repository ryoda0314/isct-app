// Reading room south of the periodical display. Geometry from IMG_1077
// in the same frame as the vents, piers and bridge (metres).
import { stacks as S } from "./campus3dLibraryGrid.js";

const pi=Math.PI;
const bayOf=it=>{
  if(it.style!=="readingLamp"&&it.style!=="readingShell")return;
  const [x,y]=S.center(it);
  if(x>15.2&&x<19.1&&y<16.81)return x>17.5?"edge":"pair";
  if(x> -4.1&&x<13.4&&y< -11.1)return "south";
  if(x> -5.4&&x< -4.38&&y<5.2)return "wall";
};
const fingerprints={
  pair:[1172889272,943804531],edge:[569606563,1690376849],
  south:[2522679071,2312810905],wall:[1837506801,1993419052],
};
function place(items,bay) {
  const placeTable=(index,x,y,w,d,angle,opts={})=>{
    items.push({...S.place("table","readingLamp",x,y,w,d,.72,angle),
      color:"#e6ca77",readingBay:bay,index,...opts});
  };
  const placeSeat=(index,slot,x,y,a,estimated=false)=>{
    items.push({...S.place("chair","readingShell",x,y,.412,.487,.834,a),
      color:"#d9b963",readingBay:bay,index,slot,estimated,shell:"beech"});
  };
  return [placeTable,placeSeat];
}

// Reading-table position from opposite edges, going south 203–224 s
// and north 227–243 s. Each tuple is one side of a table: first and
// second seat centres in S.x, offsets from the centre line in S.y.
// A visible back does not necessarily imply an unoccupied chair.
// The final pair by the bridge is only visible over the nearer table.
const islands=[
  [15.014,[15.864,16.608,1.085,.962],[15.916,16.519,.963,.934]],
  [11.854,[15.912,16.528,.949,1.051],[15.895,16.694,.951,.958]],
  [8.686, [15.883,16.595,.948,.991],[15.887,16.725,.957,.94]],
  [5.529, [15.897,16.667,.951,.94],[15.856,16.657,.948,.951]],
  [2.372, [15.927,16.665,.948,.959],[15.881,16.674,1.078,.961]],
  [-.786, [15.89,16.609,.954,1.086],[15.931,16.634,.962,.937]],
  [-3.94, [15.866,16.596,.951,.955],[15.891,16.668,1.037,.967]],
  [-7.088,[15.923,16.708,.955,.941],[15.921,16.72,.955,.951]],
  [-11.215,[16.089,16.872,.741,.882],[16.073,16.867,.923,.928]],
  [-13.782,[15.93,16.705,.949,.947],[15.932,16.709,1.053,.941]],
];

function facing(items){
  const [table,seat]=place(items,"pair");
  for(const [j,[y,n,s]] of islands.entries()) {
    // At 150–153 s the jacket conceals one back. Its two rear feet
    // are visible on the other side at 222.03 and 223.63 s.
    const x=j===8?16.469:j<8?16.306:16.333;
    table(j,x,y,1.575,1.389,0,{feed:j===1||j===3||j===4||j===6||j===7});
    for(const [k,side] of [n,s].entries()) {
      for(let i=0;i<2;i++) {
        const sign=k?-1:1;
        const slot=2*k+i;
        const uncertain=(j===0&&slot===1)||(j===5&&slot===3)||
          (j===7&&k===1)||(j===8&&k===1)||(j===9&&k===1&&i===1);
        seat(j,slot,side[i],y+sign*side[i+2],k?0:pi,uncertain);
      }
    }
  }
}

// A socket strip and a single T lamp serve a pair of places. The
// interruption from -8.5 to -10.3 is the clear path to the gates.
const railBacks=[
  [16.331,15.405,14.707,13.862],
  [13.042,12.391,11.79,10.651],
  [9.864,9.075,8.272,7.549],
  [6.772,6.013,5.162,4.312],
  [3.573,2.791,1.976,1.202],
  [.415,-.377,-1.156,-1.933],
  [-2.741,-3.565,-4.342,-5.091],
  [-5.911,-6.694,-7.464,-8.151],
  [-10.778,-11.506,-12.314],
  [-13.116,-13.943,-14.706],
];
// Seats with identifiable backs in one of the traversals. Retain
// estimated status for the others, even where the light is visible.
const visible=new Set([0,1,2,4,5,6,7,9,10,12,13,14,15,17,19,20,21,24,25,27,32]);
function rail(items){
  const [table,seat]=place(items,"edge");
  railBacks.forEach((row,j)=>{
    const y=j<8?15.071-j*3.156:-11.531-(j-8)*2.408;
    table(j,18.744,y,j<8?3.156:2.408,.669,-pi/2,{places:row.length});
    row.forEach((v,i)=>{
      const k=4*j+i;
      const x=[0,5,10,12,15,16,18,21,25,32].includes(k)?18.058:18.172;
      seat(j,i,x,v,-pi/2,!visible.has(k));
    });
  });
}

// Round column between the third and fourth runs. At the west end
// two single-sided tables back up against the end of this row.
const cross=[11.913,9.049,6.192,2.448,-.418,-2.942];
function transverse(items) {
  const [table,seat]=place(items,"south");
  for(const [j,x] of cross.entries()){
    for(let k=0;k<2;k++){
      const index=2*j+k,wide=j!==5;
      const y=k?-14.331:-12.154;
      table(index,x,y,1.578,wide?1.388:.695,pi/2,{single:!wide});
      for(const sign of wide?[-1,1]:[-1]){
        for(let pos=0;pos<2;pos++){
          const slot=(sign>0?2:0)+pos;
          const used=!k && ((j===1&&slot===0)||(j===2&&slot===0)||(j===4&&slot===2));
          const back=wide?(used?1.035:.944):.616;
          const seen=k?((j===0&&sign===1)||(j===1&&sign===1)||(j===4&&sign===1)):
            (j<3||j===4||j===3&&sign===1||j===5&&pos===0);
          seat(index,slot,x+sign*back,y+(pos?-.391:.392),sign*pi/2,!seen);
        }
      }
    }
  }
}

function recess(items){
  const [table,seat]=place(items,"wall");
  const groups=[[-9.463,-10.383,-9.537,-8.594],[-6.311,-7.204,-6.32,-5.421],
    [.004,-.904,-.035,.893],[3.164,2.279,3.186,4.027]];
  groups.forEach(([cy,...places],j)=>{
    table(j,-5.069,cy,2.646,.695,pi/2);
    places.forEach((y,i)=>{
      const occupied=j<2?i===2:(j===2?i!==1:i===0);
      seat(j,i,occupied?-4.389:-4.504,y,pi/2,j===1&&i===1);
    });
  });
}

export function galleryPlan(f,original) {
  let items=f.items;
  for(const [bay,draw] of Object.entries({pair:facing,south:transverse,edge:rail,wall:recess})){
    const [tables,seats]=fingerprints[bay];
    const only=it=>bayOf(it)===bay;
    const group=items.filter(only);
    if(original(group.filter(q=>q.kind==="table"))!==tables||
       original(group.filter(q=>q.kind==="chair"))!==seats)continue;
    items=items.filter(it=>!only(it));
    draw(items);
    if(bay==="wall"){
      items.push(S.place("white","galleryExtinguisher",-4.568,-11.037,.211,.211,.558,pi/2));
      items.push(S.place("white","galleryConduit",-4.675,-1.611,.097,.052,1.265,pi/2));
    }
  }
  return items===f.items?f:{...f,items};
}
