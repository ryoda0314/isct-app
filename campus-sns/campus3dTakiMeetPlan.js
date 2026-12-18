// IMG_0723, through the glass looking east at 323.80 and 324.07,
// returning north at 367.42, 369.08, 370.87 and 372.29–376.99.
// The smaller rooms directly opposite the glass meeting room are labelled
// CAREER INFORMATION ROOM and CAREER ADVISER ROOM on the glass itself.
import { toLngLat } from "./campusCoordinates.js";
import { plazaXY } from "./campus3dTakiSpace.js";
import { place, centerOf } from "./campus3dTakiLayout.js";

const pi=Math.PI,xy=(x,y)=>toLngLat(plazaXY(x,y));
const stone=0xd8d9d4,sage=0x99aa8f;
function guest(x,y,t,cloth=stone,estimate=false){
  return {...place("chair","guest",x,y,.495,.51,.793,t),cloth,estimate};
}

export function meetingPlan(){
  return [
    place("table","trestle",23.256,21.766,2.422,1.096,.739),
    // 369.08 & 370.87. Near side: white, green, coat, white. Across the
    // table the fourth position (between the two laptops) is uncertain.
    guest(22.275,21.012,.104),guest(22.893,21.141,.008,sage),
    guest(23.479,20.983,-.032,sage),guest(24.007,21.137,.02),
    guest(22.386,22.526,pi+.08,sage),guest(22.967,22.305,pi,stone,true),
    guest(23.613,22.483,pi-.078),guest(24.169,22.452,pi+.041,sage),
    // Pair set aside by the east pane. Both frames visible at 324.07.
    guest(25.112,20.671,1.49),guest(25.143,21.287,1.563,sage),
    place("wboard","flipBoard",21.924,23.271,1.83,.48,1.829,.012),
    place("counter","narrowTop",22.17,23.548,2.62,.264,1.065,0,.853),
    place("screen","meetScreen",21.136,21.774,1.158,.552,1.883,1.272),
    place("box","meetBin",21.108,20.672,.295,.292,.4,.02),
    place("box","readingFan",20.857,20.945,.301,.3,.714,1.214)
  ];
}
export function oldMeeting(it){
  if(it.style || it.coords.length!==4 || it.z1>2)return false;
  const [x,y]=centerOf(it);
  if(x<20.91 || x>24.82 || y<20.17 || y>25.04)return false;
  if(it.kind==="white")return Math.abs(it.z1-.45)<.01;
  if(it.kind==="wboard")return Math.abs(it.z1-1.9)<.01;
  if(it.kind==="chair")return Math.abs(it.z1-.82)<.01;
  return it.kind==="table" && Math.abs(it.z1-.72)<.01;
}

export function corridorLabels(rooms){
  if(!rooms?.some(r=>r.name==="キャリアアドバイザールーム" && centerOf(r)[0]<26))return rooms;
  const rect=(name,x0,y0,x1,y1)=>({name,coords:[xy(x0,y0),xy(x0,y1),xy(x1,y1),xy(x1,y0)],
    at:xy((x0+x1)/2,(y0+y1)/2)});
  return rooms.filter(r=>r.name!=="キャリアアドバイザールーム" && r.name!=="就職資料室").concat(
    rect("ミーティングルーム",20.73,20.16,25.54,23.73),
    rect("学生スタッフルーム",20.73,23.73,25.54,25.63),
    rect("就職資料室",27.51,20.61,30.68,23.73),
    rect("キャリアアドバイザールーム",30.68,20.61,34.69,23.73)
  );
}

// A full-height pull and a nearly frameless door to each room. Preserve
// the original four clear openings in the two opposing walls.
export function meetingWalls(w){
  if(w.kind!=="wall" || w.coords.length!==2 || w.doors?.length!==2)return [w];
  const [x,y]=centerOf(w);
  const west=Math.abs(x-25.55)<.04 && Math.abs(y-22.71)<.05;
  const east=Math.abs(x-27.515)<.04 && Math.abs(y-22.95)<.05;
  if(!west && !east)return [w];
  const cut=xy(x,23.73);
  const parts=[[west?xy(x,27.191):w.coords[0],cut],[cut,w.coords[1]]];
  const d=west?1.55:1.56;
  return parts.flatMap((coords,i)=>{
    const [a,b]=w.doors[i],u=i===0?(west?-1.91:0):d;
    const side=west?"right":"left";
    const legend=west?(i===1?["MEETING ROOM"]:[]):
      i===1?["CAREER INFORMATION ROOM","CAREER ADVISER ROOM"]:["MEETING ROOM"];
    return [
      {kind:"glass",coords,doors:[[a-u,b-u,side]],h:2.605,t:.022,doorHeight:2.58,
        frame:"buttJoint",doorFinish:"glass",hardware:"plazaGlass",legend},
      {kind:"wall",coords,t:.196,z0:2.604}
    ];
  });
}
