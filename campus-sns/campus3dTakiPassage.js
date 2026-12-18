// Glazed student staff room and careers counter. 0723 at 323.80,
// 372.29 (seen through two layers of glass), 374.91 and 376.92.
import { paint, FELT, ALLOY } from "./campus3dTakiSpace.js";
import { rollerBase, uprightFiles } from "./campus3dTakiOffice.js";
import { white, black, steel, rubber, runTube } from "./campus3dTakiJoinery.js";
import { issue, volumes } from "./campus3dTakiBooks.js";
import { printPanel } from "./campus3dTakiPrints.js";
import { lettering } from "./campus3dTakiLetters.js";

const metal=paint(0x91918d,ALLOY),rim=paint(0xb5b7b6,ALLOY),wire=paint(0x5c5d5a,ALLOY);
const paper=paint(0xf6f4e7),chalk=paint(0xeae9e4),dark=paint(0x464444);
const blue=paint(0x4d6196),grey=paint(0xb2b4ba),kraft=paint(0xb99e70),tape=paint(0xd1b985);
const pen=paint(0x475371),vinyl=paint(0xefefe5);
const navy=[0x2b2f49,0x202339,0x242844,0x393869].map(v=>paint(v,FELT));
const pi=Math.PI;

// Each hanger has a hooked top, a shallow shoulder ramp, a collar, two
// hanging sleeves and a folded hem. The rail remains visible between hooks.
function jacket(g,i){
  const cloth=navy[i%4],fold=navy[(i+1)%4];
  runTube(g,[[-.011,-.023,-.013],[-.003,-.021,.015],[0,.004,.024],[0,.028,.011],
    [.001,.022,-.016],[0,.003,-.04],[0,0,-.092]],.005,black,5);
  runTube(g,[[0,-.179,-.163],[0,-.048,-.098],[0,0,-.084],
    [0,.061,-.103],[0,.174,-.168]],.014,black,5);
  const ring=(z,w,d,u)=>[[-w+u,-d,z],[w+u,-d,z],[w+u,d,z],[-w+u,d,z]];
  const skin=(lower,higher,c)=>{
    for(let j=0;j<4;j++){
      const a=(j+1)%4;
      g.face(lower[j],lower[a],higher[a],higher[j],[[0,-1,0],[1,0,0],[0,1,0],[-1,0,0]][j],j===2?fold:c);
    }
  };
  const a=ring(-.081,.021,.058,0),b=ring(-.159,.034,.164,.002);
  const c=ring(-.41,.036,.151,.009),d=ring(-.751,.023,.174,-.004),e=ring(-.787,.016,.163,-.005);
  skin(e,d,cloth);skin(d,c,cloth);skin(c,b,cloth);skin(b,a,fold);
  g.face(...a,[0,0,1],cloth);
  g.face(...e,[0,0,-1],cloth);
  for(const t of [-1,1]){
    const sleeve=[[0,.143*t,-.152],[.003,.174*t,-.212],[.006,.211*t,-.398],
      [-.007,.195*t,-.588],[-.004,.176*t,-.701]];
    runTube(g,sleeve,.041,cloth,6);
    g.tube(sleeve[4],[0,.169*t,-.732],.039,fold,black,6);
    g.tube([-.006,.179*t,-.685],sleeve[4],.042,grey,null,6);
  }
  g.box(.036,.042,-.003,.006,-.431,-.142,wire);
  g.box(.023,.031,-.03,.066,-.229,-.216,paper);
}

function coatRail(g,h){
  for(const x of [-.863,.863]){
    rollerBase(g,x);
    g.tube([x,0,.127],[x,0,h-.02],.016,rim,metal,8);
  }
  g.tube([-.882,0,h-.029],[.882,0,h-.029],.017,metal,rim,8);
  g.tube([-.862,0,.123],[.862,0,.123],.012,steel,null,6);
  for(const [i,x] of [-.348,-.174,.012,.241,.354,.462,.565,.663,.766].entries()){
    jacket(g.at(x,0,h-.027,(i%3-1)*.092-.066),i);
  }
}
function carton(g,w,d,h){
  const a=w/2,b=d/2;
  g.box(-a,a,-b,b,0,h,kraft);
  g.plane(-a*.61,a*.62,-b-.001,h*.31,h*.69,paper);
  g.plane(-a*.42,a*.44,-b-.002,h*.505,h*.536,dark);
  g.box(-a,a,-.035,.024,h-.004,h+.001,tape);
}
function coatCart(g,h,it,M){
  for(const x of [-.301,.301])rollerBase(g,x);
  for(const z of [.121,.702]){
    g.box(-.344,.344,-.218,.218,z-.028,z,metal);
    g.box(-.342,.342,-.217,-.198,z,z+.046,black);
  }
  for(const x of [-.327,.327])for(const y of [-.198,.199])
    g.tube([x,y,.117],[x,y,.745],.016,dark,null,6);
  runTube(g,[[-.327,-.197,.724],[-.327,-.198,.898],[-.327,.199,.898],[-.327,.199,.726]],.014,dark,6);
  carton(g.at(.014,0,.122),.531,.357,.39);
  carton(g.at(.084,.025,.702),.381,.319,.207);
  for(let j=0;j<7;j++){
    const q=g.at(-.027+.039*j,-.018,.908);
    q.box(-.017,.017,-.08,.08,.001,.103+(j%2)*.024,blue);
    q.plane(-.009,.007,-.081,.033,.077,paper);
  }
  issue(M,g.at(-.214,-.007,.703,.019),3,.153,.21,.038);
}
function coatCases(g,h){
  for(let i=-1;i<=1;i++){
    const p=g.at(.549*i,0),top=i===1?.446:.332;
    p.box(-.251,.251,-.25,.25,0,top,grey);
    for(const x of [-.227,-.178,.178,.227])p.box(x-.011,x+.011,-.259,-.251,.009,top,white);
    p.plane(-.113,.097,-.252,.093,.24,paper);
    p.box(-.266,.266,-.262,.262,top,top+.028,i<0?blue:dark);
    p.plane(-.034,.034,-.263,top+.006,top+.017,pen);
  }
}
function careers(g,h,it,M){
  g.box(-1.08,1.08,.164,.19,.012,h,white);
  for(let k=0;k<4;k++){
    const x=(k-1.5)*.712;
    g.box(x-.013,x+.013,-.19,.174,.003,h,chalk);
  }
  for(let j=0;j<7;j++){
    const z=.06+(h-.06)*j/6;
    g.box(-1.08,1.08,-.188,.174,z-.021,z,white);
    if(j===6)break;
    for(let k=0;k<3;k++){
      const p=g.at(-.711+.711*k,0,z);
      if(j===5 && k===2 || j===0 && k===1)continue;
      if((j+k)%4===1 || j===0){
        uprightFiles(p.at(-.281,-.141),[7,6,9][k]);
      }else if(j===3){
        for(let a=0;a<2;a++){
          const t=p.at(.306*a-.148,-.142);
          t.box(-.103,.103,-.007,.084,.001,.294,white);
          printPanel(M,t,"career"+(a+k*2),-.102,.102,-.009,.005,.29);
        }
      }else if((2*j+k)%4===0)issue(M,p.at(.034,.008),j,.211,.289,.069);
      else volumes(p.at(-.28,-.122),7+(j*5+k)%8,k+j,true);
    }
  }
}
export const passageFittings={coatRail,coatCart,coatCases,careers};

// Small, off-white lettering on the fixed pane beyond the second door.
export function staffPassage(g){
  const pane=g.at(25.563,26.058,1.512,pi/2);
  lettering(pane.at(0,0,.095),"STUDENT SUPPORT CENTER",1.257,.065,vinyl,.0042);
  lettering(pane,"STUDENT STAFF ROOM",1.069,.065,vinyl,.0042);
  const wall=g.at(27.231,30.125,0,-pi/2);
  wall.box(-1.123,1.128,-.006,.024,.01,2.21,white);
  for(const x of [-1.117,1.117])wall.plane(x-.003,x+.003,-.007,.013,2.211,metal);
  const t=wall.at(.719,-.009,1.31);
  t.plane(-.112,.112,0,0,.217,paper);
  lettering(t.at(0,-.003,.11),"PUSH",.146,.067,black,.007);
  t.plane(-.067,.067,-.004,.045,.082,paint(0xe7ce54));
  for(let i=0;i<7;i++){
    const x=-.053+i*.016;
    t.plane(x,x+.008,-.005,.054,.073,dark);
  }
  const a=t.at(.219,.0,.025);
  a.plane(-.079,.079,0,0,.134,paper);
  a.plane(-.079,.079,-.001,.087,.132,paint(0xa74231));
  for(let i=0;i<3;i++)a.plane(-.068,.061,-.001,.012+i*.018,.021+i*.018,dark);
}
