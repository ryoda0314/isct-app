// B1 by the foot of the stairs. IMG_1462 at 221.61, 252.99, 254.86
// and 258.45, plus IMG_0723 at 436.38 and 439.56. Model one arrangement
// of the movable displays. The letters and graphics are local drawings.
import { paint, ALLOY, ASH } from "./campus3dTakiSpace.js";
import { white, steel, rubber } from "./campus3dTakiJoinery.js";
import { printPanel, printTop } from "./campus3dTakiPrints.js";
import { issue } from "./campus3dTakiBooks.js";

const oak=paint(0xd1b37b,ASH),board=paint(0xc9b082),chocolate=paint(0x443a32,ASH);
const casework=paint(0xe2e1dc),metal=paint(0xc2c1bb,ALLOY),coal=paint(0x383633);
const red=paint(0xb35049),green=paint(0x497359),gold=paint(0xf3cf66),blue=paint(0x506697);
const ink=paint(0x999793),paper=paint(0xf6f4ec);

function paperTree(g,x,y,z,r,hue){
  for(let l=0;l<3;l++){
    const dy=y-.0011*l,d=(.44+.144*l)*r,u=z+(.05-l*.46)*r;
    g.face([x-d,dy,u],[x+d,dy,u],[x+.08*r,dy,u+.971*r],[x-.08*r,dy,u+.971*r],[0,-1,0],hue);
  }
}
export function exchangeWall(g,M){
  for(const [i,x] of [-.914,-.61,-.33,-.044,.26].entries()){
    paperTree(g,x,-.562,1.879,.097,i%2?green:red);
    if(i>0)printPanel(M,g,"flake",x-.206,x-.089,-.563,1.768,1.881);
  }
  for(const [x,z,w,h,tile] of [[.403,1.83,.313,.229,"peer"],[.399,1.553,.258,.196,"forms"],
    [.705,1.309,.258,.318,"listing"],[.409,1.266,.253,.276,"guide"],[.711,1.637,.239,.324,"world"]]){
    printPanel(M,g,tile,x,x+w,-.562,z,z+h);
  }
}
function replyChalk(g,h,it,M){
  for(const x of [-.219,.219]){
    for(const s of [-1,1])g.tube([x,s*.209,.009],[x,0,h],.018,chocolate,chocolate,4);
    g.box(x-.012,x+.012,-.162,.162,.252,.266,coal);
  }
  const p=[[-.221,-.163,.187],[.221,-.163,.187],[.221,0,h],[-.221,0,h]];
  g.face(...p,[0,1,-.204],chocolate);
  g.box(-.221,.221,-.016,.014,h-.034,h,chocolate);
  g.box(-.221,.221,-.174,-.147,.191,.232,chocolate);
  printPanel(M,g,"chalk",-.202,.202,-.169,.22,h-.016,.158);
}

function replyBoard(g,h,it,M){
  const start=.557;
  for(const x of [-.216,.216]){
    for(const s of [-1,1])g.tube([x,.219*s,.006],[x,-.012,1.153],.027,coal,coal,4);
    g.box(x-.017,x+.017,-.196,.196,.071,.112,coal);
  }
  for(const y of [-.196,.196])g.box(-.22,.22,y-.016,y+.016,.062,.106,coal);
  g.box(-.187,.187,-.178,-.146,.128,.435,coal);
  printPanel(M,g,"peer",-.172,.172,-.18,.141,.421);
  g.box(-.595,.595,-.149,-.103,start,h,oak);
  g.plane(-.579,.579,-.15,start+.013,h-.011,board);
  g.box(-.098,.098,-.144,-.111,h,h+.156,casework);
  printPanel(M,g,"peer",-.091,.091,-.146,h,h+.155);
  // Cards are pinned individually, so the lower edges curl out toward
  // the viewer. No private questions or replies are reproduced.
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
    const x=-.537+i*.16+.004*((j+i)%3),z=h-.225*(j+1)-.002*(i%3);
    const a=.012+.017*((i+j)%4)/3;
    g.face([x,-.16-a,z],[x+.157,-.16-a,z],[x+.157,-.16,z+.218],[x,-.16,z+.218],
      [0,-1,a/.218],(i+3*j)%4?paper:white);
    g.tube([x+.078,-.158,z+.209],[x+.078,-.167,z+.209],.004,steel,coal,5);
    for(let l=0;l<3;l++){
      const b=z+.138+l*.013,y=-.162-a*(1-(b-z)/.218);
      g.plane(x+.016,x+.094+(l+i)%3*.019,y,b,b+.002,ink);
    }
  }
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const z=.643+.323*j;
    paperTree(g,.555*s,-.166,z,.067,j%2?red:green);
    printPanel(M,g,"flake",.539*s-.049,.539*s+.049,-.166,z+.082,z+.175);
  }
  for(let j=0;j<2;j++)printPanel(M,g,["guide","forms"][j],.394,.584,-.19,h-.239-j*.222,h-.009-j*.222);
}
function replyCase(g,h,it,M){
  for(const x of [-.335,.335])for(const y of [-.198,.198])g.box(x-.012,x+.012,y-.012,y+.012,0,h,white);
  for(const z of [.071,.371,.663,h])g.box(-.348,.348,-.21,.21,z-.021,z,white);
  for(const [x,y,z,i] of [[-.181,.02,.371,1],[.143,.018,.371,4],[.186,0,.663,2],[-.089,.03,.663,5],
    [.223,.016,h,5],[.038,.015,h,3]])issue(M,g.at(x,y,z),i,.159,.229,i===2?.072:.025);
  g.box(-.314,-.102,-.126,.096,h,h+.248,red);
  g.plane(-.28,-.13,-.129,h+.195,h+.208,rubber);
  g.plane(-.274,-.172,-.128,h+.058,h+.137,paper);
  // Freestanding, pictorial peer-support marker with a rounded top.
  g.box(.254,.386,-.297,-.118,.002,.029,white);
  g.box(.279,.358,-.255,-.22,.007,.575,white);
  g.box(.169,.464,-.262,-.234,.064,.327,white);
  g.tube([.317,-.246,.469],[.317,-.27,.469],.172,white,paper,20);
  g.tube([.317,-.27,.469],[.317,-.272,.469],.143,gold,gold,20);
  g.plane(.242,.386,-.272,.175,.326,blue);
  g.plane(.209,.411,-.273,.146,.199,red);
  for(const s of [-1,1]){
    g.tube([.316,-.274,.198],[.316+s*.087,-.274,.04],.012,coal,coal,5);
    g.tube([.316+s*.071,-.274,.046],[.316+s*.117,-.274,.046],.017,coal,coal,6);
  }
}
function replyDesk(g,h,it,M){
  g.box(-.229,.229,-.273,.273,h-.027,h,white);
  g.box(-.191,.191,.17,.19,.246,h-.014,white);
  for(const x of [-.177,.177]){
    g.box(x-.026,x+.026,-.267,.248,0,.029,white);
    g.box(x-.024,x+.024,.079,.151,.028,h-.017,white);
  }
  printTop(M,g,"forms",-.19,.054,-.232,.102,h+.001);
  g.box(.071,.084,-.178,-.049,h,h+.009,coal);
}
function replyBox(g,h){
  g.box(-.172,.172,-.205,.197,.004,.05,casework);
  g.box(-.187,.187,-.207,.201,.044,h-.054,white);
  g.box(-.192,.192,-.21,.205,h-.061,h,casework);
  g.turn(0,.028,[[h,.094],[h+.002,.092,rubber]],18,rubber);
  g.plane(-.063,.063,-.209,h-.139,h-.117,coal);
}

function bookDrive(g,h,it,M){
  for(const x of [-.334,.334]){
    g.box(x-.012,x+.012,-.241,.239,.041,.073,metal);
    g.box(x-.012,x+.012,-.005,.016,.054,h,metal);
    for(const s of [-1,1])g.tube([x-.013,s*.204,.026],[x+.014,s*.204,.026],.026,coal,rubber,7);
  }
  g.box(-.33,.33,.0,.014,.378,h,white);
  g.box(-.341,.342,-.074,.02,.361,.399,metal);
  printPanel(M,g,"bookDrive",-.312,.312,-.004,.414,h-.003);
}
function landingNotice(g,h,it,M){
  g.turn(0,0,[[0,.139],[.008,.144,steel],[.019,.129,metal],[.024,.022,steel]],15);
  g.tube([0,0,.021],[0,0,h-.111],.012,metal,null,7);
  g.box(-.186,.186,-.015,.019,h-.267,h,metal);
  g.box(-.172,.172,.017,.021,h-.249,h-.013,casework);
  printPanel(M,g,"access",-.171,.171,-.016,h-.255,h-.012);
}

function standingMap(g,h,it,M){
  const lean=.412;
  for(const x of [-.259,.259]){
    g.box(x-.007,x+.007,-.258,.253,.002,.028,white);
    g.tube([x,-.243,.013],[x,.183,h],.014,white,white,5);
    g.tube([x,.16,.009],[x,-.083,.545],.013,casework,null,5);
  }
  g.face([-.255,-.22,.064],[.255,-.22,.064],[.255,.192,h],[-.255,.192,h],[0,1,-.3],casework);
  printPanel(M,g,"floors",-.253,.253,-.223,.068,h,lean);
  for(const y of [-.232,.102])g.box(-.26,.26,y-.009,y+.009,.001,.018,white);
  g.box(-.269,.269,.164,.184,h-.012,h+.01,white);
}
function serviceNotice(g,h,it,M){
  for(const x of [-.262,.262]){
    g.box(x-.009,x+.009,-.172,.169,0,.023,casework);
    g.box(x-.01,x+.01,-.011,.009,.017,h,casework);
  }
  g.box(-.265,.265,-.013,.008,.242,h,white);
  printPanel(M,g,"guide",-.223,.223,-.015,.674,h-.038);
  printPanel(M,g,"caution",-.225,.224,-.016,.322,.633);
}
const prints=["voyage","flyer","study","schedule","directory","abroad","green","world",
  "forms","frontend","listing","design","guide","yellow","botany","orange"];
function leafletCart(g,h,it,M){
  const k=it.variant;
  for(const x of [-.353,.353]){
    g.box(x-.014,x+.014,-.194,.185,.057,.092,metal);
    for(const y of [-.164,.157])g.tube([x-.009,y,.032],[x+.009,y,.032],.033,rubber,coal,8);
    g.tube([x,-.159,.061],[x,.11,h],.012,steel,metal,5);
    g.tube([x,.13,.067],[x,-.023,.732],.012,metal,null,5);
  }
  g.face([-.352,-.132,.089],[.352,-.132,.089],[.352,.124,h],[-.352,.124,h],[0,1,-.214],casework);
  g.box(-.369,.369,.092,.113,h-.027,h,metal);
  for(let j=0;j<4;j++){
    const z=.103+.317*j,y=-.191+.063*j;
    g.box(-.356,.356,y,y+.073,z-.021,z,metal);
    g.box(-.356,.356,y,y+.012,z-.022,z+.017,steel);
    g.box(-.356,.356,y,y+.005,z+.098,z+.103,casework);
    for(let i=0;i<3;i++){
      const x=(i-1)*.231;
      const tile=prints[(5*i+7*j+3*k+j*k)%prints.length];
      g.face([x-.109,y+.019,z],[x+.106,y+.019,z],[x+.106,y+.079,z+.314],
        [x-.109,y+.079,z+.314],[0,-1,.19],paper);
      printPanel(M,g,tile,x-.102,x+.101,y+.016,z+.005,z+.303,.058);
    }
  }
  if(k===0){
    g.box(-.124,.124,.091,.112,h-.01,h+.141,white);
    printPanel(M,g,"counter",-.12,.12,.089,h,h+.132);
  }
}

export const exchangeFittings={
  replyChalk,replyBoard,replyCase,replyDesk,replyBox,bookDrive,
  standingMap,landingNotice,serviceNotice,leafletCart
};
