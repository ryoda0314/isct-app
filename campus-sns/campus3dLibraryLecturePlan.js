// レクチャースペース. IMG_1077.MOV 417.66–420.34 and 529.70–531.43.
// Heights are measured from the grey floor. The grid runs along the
// concrete wall bearing the clock. The pairs show a centre joint and
// two sets of C frames. In the closer three-place runs only the ends
// are clear. Treat them as shared spans, leaving the wheels free.
import { stacks as S } from "./campus3dLibraryGrid.js";

const a=Math.atan2(16.35418,34.27956),c=Math.cos(a),s=Math.sin(a),pi=Math.PI;
const xy=(t,b)=>[t*c-b*s,t*s+b*c];
const coord=([t,b])=>S.coord(xy(t,b));
const local=([x,y])=>[x*c+y*s,y*c-x*s];
const rect=(kind,style,t,b,w,d,h,angle=0,z=0)=>S.place(kind,style,...xy(t,b),w,d,h,a+angle,z);

// Front positions remain estimates where the far legs disappear behind
// the next row. Retain 40 places in this section of the supplied plan.
const groups=[
  // t, b, pitch per seat, seats, angle in degrees
  [-4.047,10.681,.695,2,1],[-4.018,11.776,.518,3,-1],
  [-4.013,12.859,.708,2,1],[-4.001,13.947,.535,3,.5],
  [-3.989,15.048,.724,2,-1],[-3.987,16.129,.533,3,.5],
  [-3.984,17.278,.533,3,-1.2],[-3.987,18.566,.689,2,-2.2],
  [-1.984,10.824,.646,2,-3.2],[-1.808,11.86,.663,2,-3.5],
  [-1.767,12.929,.663,2,-2.8],[-1.757,13.977,.684,2,-2.7],
  [-1.729,15.037,.686,2,-2.3],[-1.728,16.172,.682,2,-1],
  [-1.716,17.357,.694,2,-1.6],[-1.707,18.602,.692,2,-2.7],
  // The two pairs along the open edge fan back towards the curtain.
  [-.126,15.549,.691,2,-10.66],[.122,17.264,.69,2,-16.88],
];
// (lateral displacement, centre to centre depth, twist in degrees,
// time in IMG_1077). A zero time preserves an inferred place. The
// two clock-side chairs in row 8 are separated by their legs and
// casters at 529.23, even where a coat covers the polypropylene back.
const positions=[
  [[-.018,.411,2,419.63],[0,.367,0,0]],
  [[.051,.381,1,419.63],[0,.368,0,0],[-.05,.368,0,0]],
  [[-.022,.349,-3,419.17],[0,.368,0,0]],
  [[.035,.368,0,0],[.003,.317,-2,418.43],[-.04,.362,3,419.17]],
  [[-.012,.29,2,417.67],[-.016,.405,-4.5,419.17]],
  [[.033,.402,1,418.43],[.004,.326,-1.7,417.67],[-.043,.308,3.8,418.43]],
  [[.039,.345,-1.9,529.43],[.007,.302,.6,417.67],[-.046,.296,3.2,530.27]],
  [[-.014,.49,-3,528.77],[.041,.415,5.8,529.23]],
  [[-.042,.425,1.5,420.17],[-.008,.349,-1.2,419.63]],
  [[0,.354,0,0],[.024,.325,3.4,420.17]],
  [[0,.366,0,0],[.023,.31,5.3,419.63]],
  [[0,.366,0,0],[.063,.469,3.8,418.43]],
  [[-.035,.264,-4.4,419.63],[-.035,.356,2.7,419.17]],
  [[.006,.419,3.2,418.43],[.031,.388,-3,419.17]],
  [[.042,.254,2,417.67],[.049,.292,-3.5,418.43]],
  [[.019,.339,1.2,529.23],[-.045,.286,-2.5,417.67]],
  [[.281,.315,-4.6,419.63],[.163,.284,2.3,420.17]],
  [[.038,.251,2.9,418.43],[.044,.297,-1.3,419]],
];
function seats(items){
  let index=0;
  for(const [group,[t,b,width,n,deg]] of groups.entries()){
    const yaw=deg*pi/180,l=Math.cos(yaw),r=Math.sin(yaw);
    for(let i=0;i<n;i++,index++){
      const u=width*(i-(n-1)/2);
      const [d,v,turn,sighting]=positions[group][i];
      const x=t+l*u,y=b+r*u;
      const bank="lecture";
      const desk=rect("table","lectureDesk",x,y,width-.006,group>=16?.535:.466,.717,yaw);
      items.push({...desk,bank,index,group,lead:i===0,span:n,slot:i});
      const twist=turn*pi/180;
      const seat=rect("chair","lectureChair",x-r*v+l*d,y+l*v+r*d,.465,.478,.817,pi+yaw+twist);
      items.push({...seat,bank,index,group,slot:i,sighting,pullOut:((group>=16?.553:.528)-v)/Math.cos(twist),color:"#4256a8"});
    }
  }
}

function lectureRoof(items){
  const z=2.51;
  items.push({...rect("white","lectureSoffit",-.57,15.66,8.76,11.62,z+.08,0,z),
    outline:[[-4.954,9.85],[-4.954,21.46],[3.808,21.46],[3.808,15.17],[1.155,15.17],[-1.38,9.85]]});
  for(let j=0;j<6;j++){
    const b=10.64+1.568*j;
    for(let i=0;i<4;i++){
      const t=-4.138+1.556*i;
      if(t*c-b*s> -5.97)continue;
      items.push(rect("dlight","readingSpot",t,b,.148,.148,z+.002,0,z-.013));
    }
    if(j===2 || j===4)items.push(rect("white","ceilingDisc",-2.121,b+.62,.154,.154,z+.003,0,z-.03));
  }
  for(let i=0;i<6;i++)items.push(rect("dlight","readingSpot",3.062-i*1.536,20.54,.124,.124,z+.004,0,z-.013));
  items.push(rect("white","lectureLens",1.955,20.42,.108,.108,z+.01,0,z-.11));
  items.push(rect("white","lectureLens",-2.608,20.42,.108,.108,z+.01,0,z-.11));
  items.push(rect("white","soffitGrille",-.842,16.556,.302,.138,z+.005,0,z-.02));
  items.push(rect("white","lectureTrack",-.492,19.621,8.691,.065,z+.004,0,z-.036));
}

function boundary(items){
  // Metal storage wall interrupted by the exposed concrete pilaster.
  items.push({...rect("white","lecturePanels",-4.907,15.195,1.835,.209,2.533,pi/2),panels:2});
  items.push(rect("white","lecturePier",-4.934,16.412,.594,.233,2.53,pi/2));
  items.push({...rect("white","lecturePanels",-4.912,18.146,2.89,.216,2.533,pi/2),panels:4});
  items.push(rect("white","stackClock",-4.778,16.415,.411,.054,2.447,pi/2,2.036));
  items.push(rect("white","lectureCurtain",-3.154,9.942,3.339,.122,2.517,pi));
  items.push(rect("white","lectureCurtain",-.137,12.546,5.761,.126,2.517,3*pi/2-a));
  items.push(rect("white","lectureCurtain",1.193,15.346,.412,.185,2.529,pi*1.5));
  items.push(rect("white","lectureBoard",-2.722,10.162,1.796,.414,1.85,pi));
  items.push(rect("white","endExtinguisher",-4.562,20.017,.196,.195,.579,pi/2));
  items.push(rect("white","endExtinguisher",4.067,21.845,.196,.195,.565,pi*.7));
}

export function lecturePlan(f,original) {
  const old=it=>it.kind==="chair" && !it.bank && it.style==="readingShell" &&
    S.center(it)[0]<-5.83 && S.center(it)[1]>7.33;
  if(original(f.items.filter(old))!==2578774906)return f;
  const items=f.items.filter(it=>{
    if(old(it))return false;
    if(it.style!=="suspended")return true;
    const [t,b]=local(S.center(it));
    return t>1.7 || b<9.81 || b>21.5;
  });
  seats(items);
  boundary(items);
  lectureRoof(items);
  // Continue the black floor from the aisle to the door of the lift;
  // the grey insert ends directly under the folded curtain.
  const grid=[(S.angle+a)*180/pi,.5];
  // 417.67 / 417.97 / 530.70 s. On the floor plane the two
  // tangencies lie at (1.99,18.95) and (1.50,19.57). Use the
  // same vertices for the return of the dark studded surface.
  const angle=-Math.atan(.251);
  const turn=Array.from({length:16},(_,i)=>{
    const r=angle+(pi/2-angle)*i/15;
    return [1.495+.505*Math.cos(r),19.067+.505*Math.sin(r)];
  });
  const start=[1.058,15.258];
  const hall=[[-5.818,19.78],[-4.877,19.78],[-4.877,19.572],[2.393,19.572],
    [2.393,21.536],[-5.818,21.536]];
  const edge=[start,[2.393,15.258],[2.393,19.572],...turn.slice().reverse()];
  const carpet=[[-4.827,9.884],[-1.395,9.884],start,...turn,[-4.827,19.572]];
  const v=items.findIndex(it=>it.kind==="hatch" && it.style==="floorDiffuser" &&
    original([it])===985543333);
  if(v>=0)items[v]={...items[v],...rect("hatch","floorDiffuser",1.877,16.786,.204,.204,0,0,-.01),slotted:true};
  return {...f,items,rooms:[...f.rooms,...[hall,edge].map(r=>({coords:r.map(coord),finish:"studdedRubber",grid})),
    {coords:carpet.map(coord),finish:"rubber",grid}]};
}
