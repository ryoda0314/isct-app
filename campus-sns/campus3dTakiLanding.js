// Stair-side equipment. The blue screens are curved both in silhouette
// and in their lighting, including when seen through the opposite glass.
import { paint, ALLOY, FELT } from "./campus3dTakiSpace.js";
import { runTube, steel, rubber, white } from "./campus3dTakiJoinery.js";
import { printPanel, printTop } from "./campus3dTakiPrints.js";
import { leaflets, issue, volumes, stand } from "./campus3dTakiBooks.js";

const lip=paint(0xc6c4bf,ALLOY),silver=paint(0xe0dfdb,ALLOY);
const ivory=paint(0xf4f3eb),slate=paint(0x38383a),paper=paint(0xf9f8ed);
const lead=paint(0x494948,ALLOY),navy=paint(0x2d324f),grey=paint(0x979690);
const trays=paint(0xe0ded1);
const foam=[0x7ea2c1,0x446698,0x506ea5,0x8daabe,0xe0e2df,0x6592b9].map(h=>paint(h,FELT));
export function wheel(g,x,y,c){
  const p=g.at(x,y,0,c);
  p.tube([0,0,.026],[0,0,.062],.01,steel,null,5);
  p.tube([-.013,0,.026],[.013,0,.026],.027,rubber,slate,7);
  p.tube([.012,0,.026],[.016,0,.026],.009,steel,lip,5);
}

function curvedPanel(g,h,it){
  // A shallow arc. The rail at the top of each panel projects further
  // south than its feet, so the panels nest without touching.
  const tone=foam[it.variant],w=.391,low=.491;
  const profile=t=>[.107-.284*t*t,low+(h-low-.02)*t];
  for(const s of [-1,1]){
    const x=w*s,p=g.at(x,0);
    p.box(-.012,.012,-.151,.139,.05,.072,white);
    for(const a of [-.117,.109])wheel(p,0,a,s+a);
    p.box(-.011,.011,.098,.118,.059,low+.024,ivory);
    runTube(p,[[0,-.054,.068],[0,.037,.092],[0,.083,.135],[0,.103,.216]],.01,white,5);
    runTube(p,Array.from({length:9},(_,i)=>[0,...profile(i/8)]),.012,white,5);
  }
  for(let j=0;j<8;j++){
    const [a,b]=profile(j/8),[u,v]=profile((j+1)/8),l=Math.hypot(v-b,u-a);
    const side=(s,d)=>g.face([-w,a+d,b],[w,a+d,b],[w,u+d,v],[-w,u+d,v],
      [0,s*(v-b)/l,s*(a-u)/l],tone);
    side(-1,-.008);side(1,.008);
  }
  for(const t of [0,1]){
    const [y,z]=profile(t);
    g.box(-w-.013,w+.013,y-.019,y+.019,z-.012,z+.015,white);
  }
  g.box(-w,w,.094,.119,.059,.081,lip);
}

function rollBoard(g,h){
  const wide=h>1.45,x=wide?.476:.289,d=wide?.216:.158,z=wide?.115:.432;
  for(const s of [-1,1]){
    const a=x*s;
    g.box(a-.014,a+.014,-d,d,.056,.076,lip);
    for(const b of [-d+.024,d-.024])wheel(g,a,b,.206+s*.649);
    g.box(a-.011,a+.011,-.009,.009,.053,h,silver);
  }
  g.box(-x,x,-.013,.013,z,h,wide?silver:steel);
  g.box(-x+.012,x-.012,-.016,.016,z+.013,h-.012,ivory);
  g.box(-x+.017,x-.017,-.058,-.01,z,z+.009,lip);
  if(wide){
    for(let i=0;i<3;i++)g.tube([.158+i*.031,-.028,h-.061],[.296+i*.031,-.028,h-.061],.014,navy,slate,7);
    g.box(.223,.37,-.036,-.016,h-.112,h-.073,navy);
    g.box(.242,.279,-.039,-.037,h-.101,h-.084,grey);
  }else{
    for(const s of [-1,1]){
      g.box(s*x-.02,s*x+.02,-.03,-.012,.87,.887,steel);
      g.tube([s*x,0,.882],[s*(x+.025),0,.882],.016,steel,rubber,6);
    }
  }
}

// Three open bays, two rows of forms in removable trays. There are
// standing folders at both ends and upright notices on top.
function trayBank(g,h,it,M){
  const board=paint(0xd7d5ca);
  for(const x of [-.54,-.18,.18,.54]){
    for(const y of [-.197,.19]){
      g.box(x-.011,x+.011,y-.011,y+.011,.003,.892,white);
      g.box(x-.013,x+.013,y-.013,y+.013,0,.014,lead);
    }
  }
  for(const z of [.052,.462,.891])g.box(-.56,.56,-.213,.214,z-.02,z,board);
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const x=(i-1)*.36,z=j?.462:.052;
    const t=g.at(x,0,z),count=i===2?3:i===1?2:1;
    for(let k=0;k<count;k++){
      const u=t.at(i===2?-.006:.042,-.008,.117*k,.008*(i-k));
      u.box(-.117,.117,-.17,.172,0,.013,trays);
      for(const s of [-1,1])u.box(s*.115-.006,s*.115+.006,-.166,.167,.009,.093,white);
      u.box(-.115,.115,-.168,-.162,.012,.025,ivory);
      issue(M,u.at(.004,-.003,.013),5*j+7*i+k,.204,.284,.045+.011*((3*i+k)%4));
    }
    if(i<2)volumes(t.at(-.156,-.16),3,i+7*j);
    if(i===0)volumes(t.at(-.062,-.144,.123),6,j?4:2,true);
  }
  const p=g.at(0,0,.891);
  for(let j=0;j<4;j++)issue(M,p.at(-.37+j*.246,-.066,0),j+2,.21,.272,.015);
  for(let j=0;j<3;j++)stand(M,p.at(-.33+.209*j,.127),["yellow","forms","orange"][j],.204,.275);
  stand(M,p.at(.36,.131,0,-.17),"schedule",.199,.298);
  printPanel(M,p,"badge",.204,.466,-.22,-.176,-.025);
}

function postcardRack(g,h,it,M){
  // A narrow black rack with paired pockets. The bottom row takes taller
  // leaflets. Its steel wedges are visible through the other trolley.
  g.box(-.221,.221,.056,.081,.033,h,slate);
  for(const a of [-.215,.215]){
    g.box(a-.009,a+.009,-.169,.185,.005,.021,lead);
    g.box(a-.009,a+.009,.043,.091,.008,h,silver);
    g.tube([a,.178,.018],[a,.07,h-.059],.009,lead,null,5);
  }
  for(let i=0;i<10;i++){
    const r=i===0?.252:.123,z=i===0?.102:.386+.128*(i-1);
    g.box(-.218,.218,-.067,.067,z-.009,z+.009,slate);
    for(const s of [-1,1]){
      if((i===6||i===7)&&s===1)continue;
      const x=.105*s;
      const name=i>0?"card"+((i+2*s+2)%5):"forms";
      g.face([x-.092,-.045,z],[x+.092,-.045,z],[x+.092,.036,z+r],
        [x-.092,.036,z+r],[0,-1,.3],paper);
      printPanel(M,g,name,x-.09,x+.09,-.048,z+.005,z+r-.001,.08);
    }
    g.box(-.218,.218,-.052,-.048,z+.022,z+.032,lead);
    g.box(-.006,.006,-.048,.063,z,z+r,slate);
  }
  g.box(-.221,.221,.032,.082,h-.012,h,lip);
}

function slimRack(g,h,it,M){
  const y=z=>-.187+.261*z;
  for(const x of [-.218,.218]){
    g.box(x-.011,x+.011,-.21,.214,0,.019,steel);
    g.tube([x,-.188,0],[x,y(h),h],.011,lip,steel,6);
  }
  g.box(-.222,.222,y(h)-.013,y(h)+.012,h-.014,h,steel);
  for(let i=0;i<4;i++){
    const z=.112+.315*i,d=y(z);
    g.box(-.22,.22,d-.049,d+.005,z-.018,z,lip);
    for(let j=0;j<2;j++){
      if(i===3 && j===1)continue;
      const x=j?.106:-.106;
      g.face([x-.104,d-.014,z],[x+.104,d-.014,z],
        [x+.104,d+.062,z+.295],[x-.104,d+.062,z+.295],[0,-1,.26],paper);
      printPanel(M,g,leaflets[(i*5+j*7+3)%8],x-.099,x+.099,d-.016,z+.003,z+.29,.075);
    }
    g.box(-.222,.222,d-.031,d-.027,z+.097,z+.104,steel);
  }
}
function metalFrame(g,h,it,M){
  g.box(-.183,.183,-.172,.172,0,.012,slate);
  for(const x of [-.113,.113])g.box(x-.008,x+.008,-.005,.009,.012,h-.051,slate);
  g.box(-.182,.182,-.032,.021,h-.371,h,slate);
  g.plane(-.172,.172,-.035,h-.353,h-.022,trays);
  printPanel(M,g,"flyer",-.161,.004,-.036,h-.264,h-.032);
  for(const x of [-.092,.092]){
    g.plane(x-.089,x+.089,-.04,h-.62,h-.353,paper);
    g.plane(x-.088,x+.088,-.042,h-.363,h-.342,navy);
    for(let k=0;k<7;k++)g.plane(x-.077,x+.071-.011*(k%3),-.041,h-.39-k*.03,h-.385-k*.03,slate);
  }
}

export function stairLabels(M,g){
  // Small folded notice hanging below the landing beam (0723 307.78).
  const p=g.at(17.614,29.986,1.76,-Math.PI/2);
  p.box(-.081,.081,-.006,.004,0,.28,ivory);
  for(const x of [-.059,.059])p.tube([x,0,.266],[x,.06,.302],.005,steel,null,4);
  printPanel(M,p,"clearance",-.078,.078,-.007,.003,.276);
  // The lit inset in the floor sits between trolleys three and four.
  const q=g.at(16.967,32.731,0,-Math.PI/2);
  q.box(-.171,.171,-.09,.09,.002,.006,lead);
  printTop(M,q,"exit",-.155,.155,-.073,.073,.007);
}

export const landingFittings={trayBank,postcardRack,slimRack,metalFrame,rollBoard,curvedPanel};
