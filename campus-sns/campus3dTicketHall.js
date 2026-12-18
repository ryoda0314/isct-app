// 大岡山駅の中央改札。平面は構内図と既存の通路に合わせた駅の直交座標。
// IMG_0719 0–5 s, S__47104007–10. The left bay with the glass counter
// returns towards the gates beneath two suspended monitors. Separate
// frames, shelving, metal reveals, transoms and low frosted panels.
import { wallFrame, tintBy } from "./campus3dEnvelope.js";
import { bakeryFront } from "./campus3dBakery.js";

function stationAxes(f,xy) {
  const [x,y]=xy(f.groundRef), theta=f.grid[0]*Math.PI/180;
  const a=Math.cos(theta),b=Math.sin(theta);
  return (s,t)=>[x+s*a-t*b,y+s*b+t*a];
}

function matches(f,xy) {
  if(f.id!=="stn1fu-free" || !f.groundRef || f.grid?.[0]!==19.29 || f.coords.length!==15)return false;
  const plan=stationAxes(f,xy);
  return [[7,16.3,2.78],[8,11.18,2.78],[9,11.18,4.92]].every(([i,x,y])=>{
    const p=plan(x,y),q=xy(f.coords[i]);
    return Math.hypot(p[0]-q[0],p[1]-q[1])<.06;
  });
}

// The office closes the side of the public corridor. Keep the through
// path and tactile bands clear, with identical extents in the walk world.
export function stationLobby(f,xy,ll) {
  if(!matches(f,xy) || f.officeReturn || f.walls?.[5]?.kind!=="wains")return f;
  const plan=stationAxes(f,xy);
  const p=(s,t)=>ll(plan(s,t));
  const walls=f.walls.map((w,i)=>i>=5&&i<=7?{...w,coords:[p(9.03,2.84),w.coords[1]]}:w);
  const front=[p(9.03,2.79),p(9.03,4.94)];
  walls.push({coords:front,kind:"wains",t:.108,h:.871},
    {coords:front,kind:"glass",t:.042,h:1.57,z0:.871},
    {coords:front,kind:"wall",t:.115,h:.56,z0:2.44});
  if(!f.stationBakery)return {...f,walls,officeReturn:true};
  // Keep the display cases behind a continuous glass boundary. There
  // is no estimate for the full depth of the bakery or customer access.
  const pane=[p(3.394,10.631),p(3.394,15.946)];
  walls[19]={coords:pane,kind:"glass",t:.063,h:2.321,z0:.119};
  walls[20]={...walls[20],coords:[p(3.391,15.935),p(6.048,15.935)]};
  walls.push({coords:pane,kind:"wtile",t:.127,h:.119},
    {coords:pane,kind:"wtile",t:.152,h:.56,z0:2.44},
    {coords:[p(3.399,15.95),p(3.399,17.401)],kind:"wtile",t:.152,h:3});
  const items=f.items.filter((q,i)=>!([23,24].includes(i)&&q.kind==="rack"&&q.z1===1.2));
  return {...f,walls,items,officeReturn:true};
}

const rgb=(r,g,b)=>[r/255,g/255,b/255,.5];
const off=rgb(193,190,176), wood=rgb(134,100,76), stone=rgb(164,158,147);
const black=rgb(42,41,44), rim=rgb(65,62,61), silver=rgb(147,147,141);
const paper=rgb(233,229,210), buff=rgb(178,166,141);
const shadow=rgb(90,82,75), gold=rgb(194,156,85);
const navy=rgb(50,87,111), red=rgb(145,63,61), green=rgb(84,126,120);

// A thin recessed housing, white fluorescent core and warm diffuser.
// Kept separate from the wider pool reflected in the tiles.
export function concourseStrip(m,r,z0,z1) {
  const len=Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1]);
  const d=Math.hypot(r[3][0]-r[0][0],r[3][1]-r[0][1]);
  if(len<.07||d<.07)return false;
  const {band,at}=wallFrame(m,r[0],r[1],-1,z0);
  band(-.018,len+.018,-.005,z1-z0,-.011,d+.011,stone);
  const inner=(x0,x1,h,col)=>m.quad([[at(x0,.021),h],[at(x1,.021),h],
    [at(x1,d-.021),h],[at(x0,d-.021),h]],[0,0,-1],col);
  inner(.006,len-.006,z0-.007,rgb(243,211,165));
  inner(len*.178,len*.822,z0-.009,rgb(255,249,218));
  return true;
}

// Wall mounted paper notices and insets are vectors, with abstract print.
// No camera frames, personal details, or live announcements.
function notice(front,x,z,w,h,d,i) {
  const title=[navy,red,green,gold][i%4];
  front.face(x-.011,x+w+.011,z-.012,z+h+.013,d,stone);
  front.face(x,x+w,z,z+h,d+.004,paper);
  front.face(x+w*.075,x+w*.83,z+h*.777,z+h*.914,d+.008,title);
  for(let j=0;j<5;j++){
    const y=z+h*(.135+j*.122);
    front.face(x+w*.085,x+w*(j%3===1?.62:.87),y,y+.032*h,d+.009,j===3?title:stone);
  }
}

function office(m,glass,plan,z) {
  // Looking east from the machines. Local horizontal axis points north.
  const n=wallFrame(m,plan(9.03,0),plan(9.03,1),-1,z);
  const {band,face}=n;
  band(2.77,5.01,0,.138,.045,.111,rim);
  band(2.805,4.973,.138,.88,.057,.095,wood);
  for(let i=0;i<18;i++) {
    const p=2.82+.117*i;
    face(p,p+.09,.152,.851,.107,tintBy(wood,.86+.026*(i%7)));
  }
  band(2.71,5.03,.854,.922,-.18,.228,stone);
  band(2.739,5.05,.901,.934,-.17,.226,off);
  band(2.828,4.998,2.314,2.444,.014,.115,rim);
  for(const x of [2.77,2.918,3.618,4.624,4.919]){
    band(x,x+.047,.93,2.358,-.025,.089,black);
    face(x+.013,x+.027,.945,2.344,.099,off);
  }
  band(2.814,4.972,1.937,1.986,-.022,.077,silver);
  band(2.807,4.926,2.231,2.269,-.022,.077,stone);
  // Shelf and slats behind the actual glass, not on the window surface.
  for(let k=0;k<3;k++){
    band(2.8,4.914,1+k*.376,1.042+k*.376,-1.58,-1.316,wood);
    for(let j=0;j<8;j++) {
      const x=3.1+j*.195;
      face(x,x+.167,1.046+k*.376,1.345+k*.376,-1.293,[silver,navy,buff,rim][(j+k)%4]);
    }
  }
  for(let j=0;j<6;j++){
    const y=1.013+.115*j;
    face(3.02,3.56,y,y+.044,.07,j%2?off:silver);
  }
  notice(n,4.689,1.62,.207,.274,.105,3);
  const side=wallFrame(m,plan(0,2.84),plan(1,2.84),1,z);
  side.band(9.01,16.29,.038,.158,.045,.116,rim);
  side.band(9.03,16.28,.865,.939,.047,.176,stone);
  side.band(9,16.28,2.366,2.457,.038,.127,rim);
  for(let i=0;i<8;i++) {
    const x=9.04+1.02*i;
    side.band(x,x+.052,.936,2.394,.006,.129,silver);
    side.face(x+.019,x+.034,.953,2.384,.141,off);
  }
  for(let i=0;i<4;i++)notice(side,12.2+i*.51,1.223,.414,.55,.072,i);
  // Overhead brackets on both sides of the existing monitors.
  for(const x of [3.35,4.45]) {
    band(x-.053,x+.053,2.834,3,-.013,.252,black);
    band(x-.521,x+.521,2.408,2.457,.016,.171,black);
    band(x-.521,x+.521,2.43,2.968,.024,.155,rim);
    face(x-.477,x+.477,2.461,2.921,.165,black);
    if(x<4) {
      face(x-.438,x+.44,2.487,2.902,.174,navy);
      for(let j=0;j<3;j++) {
        face(x-.39,x+.232,2.54+.117*j,2.568+.117*j,.189,j===2?gold:paper);
        face(x+.275,x+.366,2.539+.117*j,2.593+.117*j,.189,off);
      }
    } else {
      face(x-.27,x+.27,2.548,2.84,.172,off);
      face(x-.238,x+.198,2.727,2.774,.184,black);
      for(let j=0;j<3;j++)face(x-.22,x+.21,2.6+.032*j,2.612+.032*j,.184,shadow);
    }
  }
  // Ingress through the glass is intentionally blocked by the office wall.
  if(glass) {
    const pane=wallFrame(glass,plan(9.03,0),plan(9.03,1),-1,z);
    pane.face(3.676,4.61,1.142,1.932,.067,[.34,.338,.297,.5],[.2,.247,.243,.5]);
  }
}

function store(m,glass,plan,z) {
  const w=wallFrame(m,plan(0,-4.87),plan(1,-4.87),-1,z);
  // Etched lower panes on the shop. Leave the corner door clear between
  // the first bay and the short bevel in the return.
  const {band,face}=w;
  for (const [a,b] of [[8.918,12.984],[14.796,16.28]]) {
    band(a,b,.021,.136,.071,.127,shadow);
    face(a,b,.135,.803,.104,rgb(145,143,124),rgb(183,184,157));
    for(let i=0;i<Math.floor((b-a)/.38);i++) {
      const x=a+.147+i*.38, y=.279+.03*(i%3);
      face(x,x+.124,y,y+.075,.114,stone);
      face(x+.05,x+.094,y+.079,y+.16,.114,silver);
    }
    band(a,b,.79,.829,.052,.132,silver);
  }
  band(8.81,16.293,2.347,2.457,.049,.117,rim);
  for(let j=0;j<9;j++) {
    const x=8.88+j*.914;
    band(x,x+.031,.1,2.446,.044,.122,silver);
    face(x+.012,x+.023,.106,2.397,.137,paper);
  }
  const ret=wallFrame(m,plan(7.67,-12.06),plan(7.67,-11.06),-1,z);
  ret.band(0,6.19,.018,.139,.07,.132,shadow);
  ret.band(0,6.18,2.387,2.463,.02,.129,rim);
  for(let j=0;j<7;j++){
    const p=.059+j*.997;
    ret.band(p,p+.037,.13,2.403,.04,.119,silver);
    ret.face(p+.009,p+.018,.135,2.377,.126,off);
  }
  for(const side of [w,ret]){
    const [a,b]=side===w?[8.88,16.29]:[0,6.18];
    for(let j=0;j<6;j++) {
      const y=2.121+j*.044;
      side.face(a,b,y,y+.024,.079,j%2?stone:off);
    }
    if(!glass)continue;
    const pane=wallFrame(glass,side.a,side.b,-1,z);
    pane.face(a,b,.82,2.35,.085,[.137,.179,.195,.5],[.439,.48,.49,.5]);
  }
  // Glazed display, edge rails and stacked notices on the clear surface.
  for(const x of [10.269,11.844,15.54]){
    notice(w,x,.889,.27,.383,.132,1);
    notice(w,x+.31,.889,.27,.383,.132,0);
  }
  for(let i=0;i<3;i++)notice(ret,2.6+i*.476,1.06,.415,.492,.128,i);
  for(let j=0;j<3;j++){
    const x=13.211+j*.51;
    w.band(x,x+.073,.084,1.482,.312,.472,red);
    for(let k=0;k<5;k++)
      w.face(x+.061,x+.439,.215+k*.192,.252+k*.192,.391,wood);
  }
}

export function concourseDetails(m,glass,f,z,xy,cutTop) {
  if(!f.officeReturn || !matches(f,xy))return;
  const plan=stationAxes(f,xy);
  office(m,glass,plan,z);
  store(m,glass,plan,z);
  if(f.stationBakery)bakeryFront(m,plan,z,notice,Number.isFinite(cutTop));
  if(Number.isFinite(cutTop))return;
  const front=wallFrame(m,plan(0,0),plan(0,1),-1,z);
  // A dark recessed line and parallel fins in the ceiling. The slim
  // notice display is suspended clear of the gate sightline.
  const {band,face}=front;
  band(-2.831,-2.398,2.912,2.997,-12.71,-5.05,black);
  for(let j=0;j<5;j++)band(-2.79+j*.077,-2.771+j*.077,2.9,2.937,-12.704,-5.06,rim);
  for(const y of [-1.95,-.72])band(y,y+.046,2.85,3,-10.87,-10.765,rim);
  band(-2.108,-.572,2.302,2.91,-10.902,-10.8,black);
  face(-2.048,-.63,2.349,2.852,-10.784,red);
  face(-1.279,-.644,2.351,2.85,-10.765,rgb(165,184,198));
  for(let i=0;i<3;i++) {
    const d=-1.928+i*.204;
    face(d,d+.138,2.538,2.709,-10.751,off);
    face(d,d+.132,2.479,2.504,-10.751,gold);
  }
}
