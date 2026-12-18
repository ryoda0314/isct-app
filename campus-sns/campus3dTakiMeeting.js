// B1 in the return through the small glass meeting room. The joinery,
// the rolling TV and the white frames are visible together at 369.08.
import { paint, ASH, ALLOY, BOARD } from "./campus3dTakiSpace.js";
import { white, steel, black, rubber, rounded, bentBack, runTube } from "./campus3dTakiJoinery.js";
import { rollerBase, notebook, paperwork } from "./campus3dTakiOffice.js";
import { printPanel } from "./campus3dTakiPrints.js";

const rail=paint(0xf0f0e9),birch=paint(0xc8ab82,ASH),maple=paint(0xe1c697,BOARD);
const surface=paint(0xeee0c2,BOARD),metal=paint(0x656468,ALLOY),screen=paint(0x1a1d20);
const side=paint(0xb8b6b1),chalk=paint(0xf6f5ef),cord=paint(0x28272c);

function guest(g,h,it){
  const color=paint(it.cloth);
  const back=g.at(0,.294);
  // Narrow white tube runs horizontally behind the bent ply. The top
  // edge of the shell floats about 8 cm above the tube.
  bentBack(back,[[.001,.431],[0,.492],[.032,.637],[.058,h-.012],
    [.06,h],[.075,h],[.068,h-.076],[.041,.561],[.016,.458]],.488,.418,color,10);
  rounded(g.at(0,.021),.435,.421,.045,.414,.023,color,color,4);
  for(const s of [-1,1]){
    const x=.208*s;
    const bar=(x,y)=>[x,y,.009];
    const a=bar(s*.227,-.235),b=bar(s*.224,.217);
    runTube(g,[a,[x,-.172,.376],[x,-.156,.398],[x,-.119,.406],[x,.152,.406],
      [x,.173,.39],b],.0115,rail,7);
    runTube(g,[[x,-.145,.405],[x,-.174,.42],[x,-.216,.674],
      [x,-.232,.69],[x-.024*s,-.238,.691]],.011,rail,7);
    for(const p of [a,b])g.tube(p,[p[0],p[1],.001],.011,rubber,steel,6);
  }
  g.tube([-.207,.153,.401],[.207,.153,.401],.011,rail,null,6);
  const bar=[];
  for(let i=-4;i<=4;i++){
    const t=i*.092;
    bar.push([.558*Math.sin(t),.294-.558*Math.cos(t),.691]);
  }
  runTube(g,bar,.011,rail,7);
}

function trestle(g,h,it,M){
  rounded(g,2.422,1.096,.042,h-.034,.034,surface,maple,4);
  g.box(-1.075,1.075,-.276,.276,h-.087,h-.034,birch);
  for(const s of [-1,1]){
    const a=g.at(s*.982,0,0,s<0?Math.PI:0);
    a.box(-.048,.056,-.434,.434,h-.073,h-.034,birch);
    for(const t of [-1,1]){
      const foot=[.089,.443*t,.013];
      a.tube(foot,[.089,.443*t,.004],.022,black,rubber,7);
      a.tube(foot,[0,.31*t,h-.044],.033,birch,maple,10);
      a.tube([.102,.454*t,.008],[.098,.45*t,.07],.006,metal,null,6);
    }
  }
  // Neutral screens and working papers. No names or captured screen data.
  for(const [x,y,angle] of [[-.881,-.319,-.113],[.216,-.254,.025],[-.812,.284,3.25],[.245,.318,3.05]]){
    notebook(M,g.at(x,y,h,angle));
  }
  paperwork(M,g.at(-.338,.143,h,.108),1);
  g.box(-.283,.244,-.054,.054,h,h+.014,metal);
  g.box(-.276,.237,-.046,.046,h+.012,h+.017,white);
  for(let j=0;j<6;j++)g.plane(-.247+j*.082,-.204+j*.082,-.049,h+.007,h+.015,black);
  g.turn(.549,.245,[[h,.034],[h+.18,.036,white],[h+.189,.038,side],[h+.215,.036,chalk]],10,white);
  runTube(g,[[-.127,.04,h+.018],[-.178,.107,h+.027],[-.246,.106,h+.031],
    [-.299,.041,h+.022],[-.359,-.087,h+.003],[-.715,-.107,h+.004]],.002,black,5);
}

function meetScreen(g,h,it,M){
  for(const s of [-1,1])rollerBase(g,s*.328);
  g.box(-.347,.347,-.038,.038,.119,.158,black);
  g.box(-.346,.346,-.096,.053,.604,.634,black);
  g.box(-.061,.061,-.033,.035,.139,h-.087,screen);
  g.box(-.288,.289,-.173,.091,.905,.928,black);
  g.box(-.059,.059,-.157,-.012,.929,.968,metal);
  g.box(.111,.239,-.086,-.009,.929,.954,screen);
  g.box(-.548,.548,-.088,-.038,h-.643,h,screen);
  g.box(-.18,.18,-.049,.023,h-.516,h-.123,black);
  g.plane(-.053,.053,-.09,h-.639,h-.633,steel);
  printPanel(M,g,"meeting",-.533,.533,-.09,h-.62,h-.016);
  for(const s of [-1,1]){
    runTube(g,[[.279*s,-.033,1.428],[.298*s,-.017,1.258],[.238*s,.066,1.166],
      [.087*s,.079,1.122],[.061*s,.068,.97],[.068*s,-.022,.94]],.006,cord,6);
  }
  runTube(g,[[.05,.036,.942],[.079,.07,.227],[.141,.147,.024],[.273,.233,.003],
    [.27,.297,.003],[.16,.315,.004]],.006,cord,6);
}
function meetBin(g,h){
  rounded(g,.255,.258,.046,0,h-.038,side,white,3);
  rounded(g,.27,.273,.052,h-.038,.038,chalk,white,3);
  rounded(g,.203,.206,.048,h+.001,.003,metal,steel,3);
}
function narrowTop(g,h){
  g.box(-1.31,1.31,-.132,.132,h-.027,h,maple);
  for(const x of [-1.204,0,1.204]){
    g.box(x-.017,x+.017,-.101,.114,h-.056,h-.022,steel);
    g.box(x-.017,x+.017,.095,.115,h-.198,h-.043,steel);
  }
  g.turn(1.112,-.05,[[h,.038],[h+.148,.038,chalk],[h+.18,.013,white],
    [h+.206,.014,side]],10,white);
  g.box(1.061,1.127,-.06,-.04,h+.215,h+.225,white);
}
export const meetingFittings={guest,trestle,meetScreen,meetBin,narrowTop};
