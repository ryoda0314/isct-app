// The piano end of the B2 event space. IMG_1462 from 64.2 to
// 72.2 s shows both wall outlets, the trailing cords and the printed
// notices on the base, screen and wall. The two screens out in the
// main room stand on other types of cart.
import { paint, ALLOY, LCD, PERFORATED, plazaSpace } from "./campus3dTakiSpace.js";
import { rounded, runTube, steel, rubber, white } from "./campus3dTakiJoinery.js";
import { sunflower } from "./campus3dTakiTeaching.js";
import { printPanel } from "./campus3dTakiPrints.js";
import { wheel } from "./campus3dTakiLanding.js";

const jet=paint(0x17171e),wire=paint(0x29282b),rack=paint(0x26262d);
const rim=paint(0x38383e,ALLOY),bezel=paint(0x12121a),card=paint(0xeee9db);
const pale=paint(0xe0dad0,ALLOY),screen=paint(0xe3efff,LCD),sticker=paint(0xf6df96);
const top=paint(0x303034),tape=paint(0xf2e441);

function pianoDisplay(g,h,it,M){
  // The tray has a rolled lip on the three visible sides, five ribs
  // and a shallow steel channel stiffening the uprights at the rear.
  for(const i of [-1,1])for(const j of [-1,1]){
    wheel(g,.32*i,.309*j,.45*i-.72*j);
    g.tube([.32*i,.309*j,.043],[.32*i,.309*j,.081],.018,jet,rubber,6);
  }
  rounded(g,.721,.704,.049,.073,.049,top,rack,4);
  rounded(g,.712,.695,.047,.121,.005,rim,rack,4);
  rounded(g,.698,.682,.04,.125,.003,top,jet,4);
  for(let j=0;j<5;j++){
    const y=-.24+.071*j;
    rounded(g.at(0,y),.529,.019,.009,.127,.004,rack,rack,2);
  }
  g.box(-.347,.347,.104,.184,.126,.147,rack);
  for(const s of [-1,1]){
    const x=.222*s;
    g.box(x-.014,x+.014,.097,.15,.144,1.394,jet);
    g.box(x-.016,x+.016,.106,.141,.144,.166,rack);
    g.box(x-.023,x+.023,-.032,.141,1.219,1.538,rack);
  }
  g.box(-.212,.212,.116,.132,.882,.943,jet);
  g.box(-.212,.212,.116,.132,1.133,1.371,jet);
  for(const s of [-1,1]){
    const x=.122*s;
    for(const i of [-1,1]){
      const a=x+.074*i;
      g.box(a-.028,a+.028,.116,.132,.939,1.135,jet);
    }
    for(let j=0;j<7;j++){
      const z=.941+.0301*j;
      g.box(x-.049,x+.049,.116,.132,z,z+.023,jet);
    }
  }
  g.box(-.282,.282,-.034,.021,1.25,1.723,rack);
  g.box(-.606,.606,-.077,-.018,1.145,h,bezel);
  g.box(-.605,.605,-.08,-.076,1.146,1.17,jet);
  g.plane(-.595,.595,-.081,1.175,h-.012,screen);
  printPanel(M,g,"careerSign",-.594,.594,-.082,1.176,h-.013);
  g.box(.528,.549,-.081,-.078,1.146,1.15,paint(0x78d79f,LCD));
  g.box(.284,.513,-.078,-.075,.973,1.146,card);
  printPanel(M,g,"terminalSlip",.294,.504,-.079,.986,1.126);
  for(const x of [.31,.397,.484])g.plane(x-.021,x+.021,-.082,1.126,1.151,sticker);
}

function plug(p,x){
  p.box(x-.069,x+.069,-.018,-.003,.138,.263,card);
  for(const a of [x-.03,x+.03]) {
    p.box(a-.023,a+.023,-.021,-.017,.157,.242,white);
    for(const y of [.179,.219]){
      for(const t of [-1,1])p.plane(a+t*.006-.0017,a+t*.006+.0017,-.022,y-.005,y+.005,wire);
    }
  }
  p.box(x+.011,x+.047,-.046,-.019,.203,.233,rubber);
  p.tube([x+.031,-.045,.214],[x+.031,-.057,.204],.007,jet,jet,7);
}

// Leaves in the air, a small butterfly, and an opened lily. All the
// shapes lie within millimetres of the backing plaster.
function leaf(p,x,z,u,v,w,light,shade){
  const n=Math.hypot(u,v)/w,a=x+u*.507,b=z+v*.507;
  for(const s of [-1,1])p.face([x,-.012,z],[a-s*v/n,-.014,b+s*u/n],[x+u,-.011,z+v],
    [a,-.017,b],[0,-1,0],s>0?light:shade);
}
const greens=[paint(0x78823f),paint(0x98a54c),paint(0xb2ba52),paint(0xd7d966),paint(0xe8e89a)];
function meadow(p){
  const [sage,fern,moss,lime,citron]=greens;
  for(const [x,z,a,b,w] of [[4.09,1.436,.057,-.019,.013],[4.326,.96,.073,.04,.014],
      [4.55,.769,-.009,-.171,.019],[4.77,.913,.064,.218,.032],[4.67,.45,.039,.125,.013],
      [.342,.625,.019,-.011,.011],[.981,.429,-.041,-.047,.009],
      [5.777,.356,.047,-.05,.012],[6.221,.34,.013,.076,.008],[6.444,.425,-.044,-.025,.012]]){
    leaf(p,x,z,a,b,w,w>.012?lime:fern,w>.012?moss:sage);
  }
  for(const x of [4.232,.365]){
    const z=x<1?.623:.667;
    leaf(p,x,z,-.041,.048,.017,lime,moss);
    leaf(p,x,z,.025,.053,.013,moss,sage);
    leaf(p,x,z,-.033,.022,.016,sage,lime);
    p.tube([x,-.018,z-.003],[x+.006,-.017,z+.028],.002,sage,null,5);
  }
  runTube(p,[[4.795,-.014,.04],[4.78,-.014,.107],[4.804,-.013,.265]],.004,sage,5);
  for(let i=0;i<5;i++)leaf(p,4.823,.31,(i-1.28)*.04,.15-.01*i,.024,
    i===0?citron:lime,i>1?citron:moss);
  for(const x of [4.819,4.83,4.858]){
    p.tube([4.819,-.017,.333],[x,-.019,.465],.0019,fern,null,4);
    p.tube([x,-.017,.465],[x+.008,-.017,.47],.005,sage,null,5);
  }
}

function pianoWall(g,h,it,M){
  const p=plazaSpace(g.m,g.z0,[14.05,13.781],Math.PI);
  p.box(.035,5.353,-.011,.011,0,.042,pale);
  p.box(6.68,9.528,-.011,.011,0,.042,pale);
  sunflower(p.at(.984,0));
  meadow(p);
  p.box(2.667,2.93,-.012,.014,1.418,1.666,card);
  printPanel(M,p,"pianoNote",2.668,2.93,-.013,1.419,1.665);
  plug(p,.679);
  // A loose cord drops to the floor before going behind the sign.
  runTube(p,[[.71,-.055,.212],[.723,-.083,.164],[.737,-.104,.092],
    [.752,-.127,.044],[.784,-.148,.014],[.815,-.149,.006],[.957,-.152,.01],
    [1.084,-.169,.073],[1.12,-.174,.142],[1.194,-.192,.213],[1.23,-.194,.314],
    [1.265,-.195,.547],[1.306,-.204,.959],[1.337,-.231,1.074],[1.426,-.282,1.376]],
    .0045,wire,5);
  p.box(.818,.836,-.207,-.124,.001,.005,tape);
  plug(p,7.923);
  runTube(p,[[7.954,-.057,.211],[7.925,-.074,.19],[7.909,-.099,.152],
    [7.914,-.133,.119],[7.966,-.153,.055],[7.973,-.155,.017],
    [7.945,-.198,.004],[7.877,-.348,.005],[7.918,-.467,.006]],.004,jet,5);
  const brick=p.at(7.919,-.511,0,-.19);
  brick.box(-.027,.027,-.066,.063,.001,.034,rubber);
  runTube(p,[[7.908,-.573,.022],[7.911,-.607,.006],[7.997,-.702,.007],
    [8.026,-.694,.005],[8.046,-.644,.007],[8.022,-.617,.008],[8.,-.64,.005],
    [8.023,-.703,.009],[8.059,-.724,.01]],.0036,jet,5);
  p.box(8.033,8.094,-.74,-.719,.003,.016,rubber);
}
function hallVent(g,h){
  g.box(-.557,.557,-.015,.03,.004,h,steel);
  g.plane(-.545,.545,-.017,.014,h-.01,paint(0x93938e,PERFORATED));
  g.box(-.548,.548,-.021,-.016,2.121,2.139,rim);
  g.box(-.007,.007,-.021,-.016,2.139,h,steel);
}
export const pianoWallFittings={pianoWall,pianoDisplay,hallVent};
