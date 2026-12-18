// Refit only the original, complete assemblies. The original ID of every
// gallery, blind block and bicycle is retained. A moved piece or a room
// hosted on one of them leaves the edited set entirely in the editor frame.
import { toLngLat, toXY } from "./campusCoordinates.js";
import { lectureXY } from "./campus3dSouthLecturePlan.js";

const ll=(s,d)=>toLngLat(lectureXY(s,d));
const decks=[-777723977,-1924445222,2043857197,783970958,485019330,95320121,1406584654,1524336341,-213466164,-2039740962,2111189070,1638298822,-1381801880];
const blinds=[-1954922989,-1779092268,1955250106,1530855280,1791603155,-1046273356,-1282216653,-1085444780,-290264094,100842248,980284588,220741588];
const wheels=[-808189504,2078394740,-1794522618,-825762641,1918076273,492152709,1944464590,1297106113,-107612432,1617443588,279651163,1543742823,-995473851,767551398,-2115175612,1208473277];
const deckID="ave-south5-lab-bay-",sashID="ave-s5-sashes-",bikeID="ave-cycle-south5-";
const chart=[1227267008,170606124,-16795308,1100624223,-1347551955,441730594,825976771,1681581277,-263156056,-138173598,-1768585533,589354392,1187228766,-363501996,-662329437,-146175572,1747508259,1771782056,-1342139674,-1465760209,421727119,-1640116990,544276291,-425389793,-894806829,-1662472687,-61752012,792079876,-449861441,-1811773454];

function rect(s,d,w,t){
  return [ll(s+t/2,d+w/2),ll(s+t/2,d-w/2),ll(s-t/2,d-w/2),ll(s-t/2,d+w/2)];
}

// The positions of the first three machines are a snapshot of 13 November.
// The SSC view has a longer, denser row. Keep the site's 16 bicycle models
// and move the less certain ones down to the other observed stands.
const parking=[
  [33.228,2.086,.173,"southCross","#ebc040"],[33.32,.542,.108,"fiveFamily","#41605d"],
  [33.174,-3.834,.311,"southCross","#302f36"],
  [33.132,-8.809,.316],[33.103,-9.864,.201],[33.187,-10.902,.188],
  [33.079,-11.836,.315],[33.087,-12.749,.284],[33.141,-13.694,.245],
  [33.117,-14.609,.198],[33.114,-15.598,.167],[33.079,-16.596,.245],
  // The walking line to the Park 13 pin crosses the racks at d=-18..-20.
  [33.116,-20.954,.282],[33.105,-21.885,.109],[33.041,-22.813,.134],[33.135,-23.895,.239]
];

function cycles(map,changes){
  for(const [i,[s,d,angle,model,color]] of parking.entries()){
    const id=bikeID+(i+1),f=map.get(id),c=Math.cos(angle),r=Math.sin(angle);
    // Front hubs point towards the raised lip. Keep the front wheel
    // on the asphalt side of the continuous handrail.
    const xy=(u,v)=>ll(s-c*u+r*v,d+r*u+c*v);
    const coords=[xy(-.88,-.275),xy(.88,-.275),xy(.88,.275),xy(-.88,.275)];
    changes.set(id,{...f,coords,...(color?{streetFixture:model,cycleColor:color,
      height:model==="fiveFamily"?1.28:1.04}:null)});
  }
}

export function fiveLaboratories(map,same,changes,next){
  const intact=(prefix,keys,start=0)=>keys.every((key,i)=>same(prefix+(i+start),key));
  if(!intact(deckID,decks)||!intact(sashID,blinds,1)||!intact(bikeID,wheels,1)||
     !same("ave-south5-rail",7659913)||!same("ave-south5-direction",-244651361))return false;
  // The catalogue contains 13 upper and 12 lower modules. Group 4 m
  // sections to span the full 80 m, leaving the stair bay open at grade.
  const groundRef=ll(22.272,5.848);
  let x=0;
  for(const [i,n] of [2,2,1,2,1,2,1,1,2,2,1,2,1].entries()){
    const id=deckID+i,streetFixture=n===1?"fiveLabDeck":"fiveLabDoubleDeck";
    const coords=rect(30.775,3.946-x-2*n,4*n,1.336);
    changes.set(id,{...map.get(id),streetFixture,coords,groundRef,base:3.153,height:14.333,fiveDeck:n});
    x+=4*n;
  }
  x=0;
  for(const [i,n] of [2,2,1,2,2,1,2,2,1,1,1,1].entries()){
    if(i===7)x+=8;
    const id=sashID+(12-i),streetFixture=n===1?"fiveLabBlind":i===1?"fiveLabHighPair":"fiveLabBlindPair";
    const coords=rect(30.213,3.946-x-2*n,4*n,.26);
    changes.set(id,{...map.get(id),streetFixture,coords,groundRef,base:1.219,height:2.855,fiveSash:n});
    x+=4*n;
  }
  // The rail and the two end returns are part of the rim below.
  // Keep the wall ID on the long run, with its measured plan position.
  const rail=map.get("ave-south5-rail");
  changes.set(rail.id,{...rail,height:1.096,coords:[ll(30.103,4.044),ll(32.035,4.044),ll(32.035,-14.632)]});
  const sign=map.get("ave-south5-direction");
  changes.set(sign.id,{...sign,coords:[ll(32.657,3.802)],height:1.552,bearing:7.672});
  cycles(map,changes);
  if(same("ave-south5-lid",1758880327)){
    const lid=map.get("ave-south5-lid");
    changes.set(lid.id,{...lid,coords:rect(36.329,-.154,.63,.63)});
  }
  if(!map.has("s5-lab-trench")){
    const coords=rect(31.074,-5.294,18.638,1.881);
    next.push({type:"surface",id:"s5-lab-trench",name:"南5号館北面の設備溝",kind:"slab",
      coords,grade:[30.188,30.132,30.107,30.154],groundBlend:.027});
  }
  return true;
}

// Recut the 30 original graded panels across the whole of the road.
// The route of the edging in the editor used to stop some 2.3 m
// short of the planted strip. Preserve individual edits to the group.
const apron="film-south5-junction-grade-";
export function junctionIntact(same){
  return chart.every((key,i)=>same(apron+i,key));
}

// 09LD4666, strips 54–57. Column 0 is transverse offset (d).
// Remaining columns are heights over TP31.05 at the four stations.
// The lowest central strip is the gutter at the edge of the cycle apron.
// The two outermost rows are blended back to the neighbouring pavement.
const lines=[32.31,34.697,37.31,40.69];
const course=[
  [-16.25, .172,.128,.171,.249],
  [-12.00, .197,.097,.127,.274],
  [ -9.04, .191,.089,.172,.322],
  [ -5.11, .279,.164,.251,.384],
  [ -3.18, .305,.213,.302,.421],
  [ -1.28, .269,.247,.328,.448],
  [  .541, .316,.289,.349,.461],
  [  2.198, .372,.312,.363,.451],
  [  4.655, .379,.342,.378,.446],
  [  6.17, .344,.334,.376,.412],
  [  9.37, .293,.319,.346,.372]
];

export function gradeLabApron(map,changes){
  for(let j=1;j<course.length;j++){
    const lo=course[j-1],hi=course[j];
    for(let i=1;i<lines.length;i++){
      const a=lines[i-1],b=lines[i],id=apron+(3*(j-1)+i-1);
      const road=j<6||(i===1&&j<9);
      changes.set(id,{...map.get(id),
        name:road?"南5号館北の駐輪列と車道":"南5号館角の杉綾の敷石",
        kind:road?"road":"brick",paving:road?"campusAsphalt":"avenueHerring",
        coords:[ll(a,lo[0]),ll(b,lo[0]),ll(b,hi[0]),ll(a,hi[0])],
        grade:[lo[i],lo[i+1],hi[i+1],hi[i]].map(t=>31.05+t),
        groundBlend:j===1?1.34:.31});
    }
  }
}
