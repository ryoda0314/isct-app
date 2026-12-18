// Student desk. IMG_0723 499.47–501.69 and IMG_1462 26.90–31.90.
// Paper widths come from intersecting viewing rays with the counter
// face. The loose objects and the unseen back of the office are estimates.
import { paint, ALLOY, FELT } from "./campus3dTakiSpace.js";
import { steel, white, black, rubber, rounded, runTube } from "./campus3dTakiJoinery.js";
import { printTop, printPanel, printFace } from "./campus3dTakiPrints.js";
import { wheel } from "./campus3dTakiLanding.js";

const ivory=paint(0xf5f5ef),paper=paint(0xfafaf8),shade=paint(0xc4c3bd);
const iron=paint(0x757578,ALLOY),frame=paint(0xe7e9e5,ALLOY),silver=paint(0xb7b7b7,ALLOY);
const navy=paint(0x283458,FELT),olive=paint(0x9dba93),red=paint(0xba4945);
const kraft=paint(0xba9b63),card=paint(0xd3b67e),tape=paint(0xe4d297),umber=paint(0x775535);
const slate=paint(0x675a54),pine=paint(0x395543),honey=paint(0xe7c994);
const blue=paint(0x819cbb),oak=paint(0xb69364),gold=paint(0xc69c60,ALLOY);
const fair=paint(0xeeede8),grey=paint(0xb2b0ad);

function placards(g,M){
  // On the left the two lower edges curl away from the base. Use
  // contiguous UVs on the lip, which casts a thin separate shadow.
  for(const [x,w,name] of [[-1.307,.575,"tpgVista"],[-.713,.573,"tpgVista"],
    [-.117,.568,"tpgGreen"],[.488,.563,"tpgNews"],[1.992,.556,"tpgGreen"]]){
    const y=-.357,app=name==="tpgVista";
    const z=app?1.086:1.104,a=x-.5*w,b=x+.5*w,h=w*1.383;
    const at=q=>y-.003*q-.024*(Math.max(0,q-.81)/.19)**2;
    for(const [u,v] of [[0,.81],[.81,.938],[.938,1]]){
      const lo=z-h*v,hi=z-h*u;
      const face=[[a,at(v),lo],[b,at(v),lo],[b,at(u),hi],[a,at(u),hi]];
      const n=[0,-1,(at(u)-at(v))/(hi-lo)];
      g.face(...face,n,paper);
      printFace(M,g,name,face.map(([x,y,z])=>[x,y-.0017,z]),n,u,v);
    }
    for(const s of [-1,1]){
      const t=x+s*(w*.5-.048);
      g.box(t-.039,t+.039,y-.004,y+.002,z-.017,z+.012,fair);
    }
  }
  g.box(1.002,1.405,-.372,-.358,.409,.923,fair);
  printPanel(M,g,"ice",1.008,1.399,-.374,.414,.919);
  g.box(.975,1.436,-.38,-.368,.866,1.086,ivory);
  printPanel(M,g,"terminalSlip",1.016,1.404,-.382,.884,1.072);
  g.tube([1.202,-.37,1.05],[1.202,-.398,1.05],.017,steel,silver,8);
}

function parcel(g,w,d,h,open=false){
  const a=w/2,b=d/2;
  if(!open){
    g.box(-a,a,-b,b,0,h,card);
    g.box(-.029,.029,-b-.001,b+.001,h-.013,h+.001,tape);
    g.plane(-.029,.029,-b-.002,h-.074,h,tape);
    g.plane(-.045,.044,-b-.002,.062,.151,umber);
    for(let j=0;j<4;j++)g.plane(.008-a,a-.013,-b-.002,.025+j*.006,.028+j*.006,umber);
    return;
  }
  g.box(-a+.004,a-.004,-b+.006,b-.006,.003,h-.053,umber);
  for(const s of [-1,1]){
    const t=s*(a-.003),u=s*(b-.003);
    g.box(t-.003,t+.003,-b,b,0,h,kraft);
    g.box(-a+.006,a-.006,u-.003,u+.003,0,h,card);
    const x=s*(a+.13),y=s*(b+.091);
    g.face([t,-b,h],[x,-b,h+.113],[x,b,h+.113],[t,b,h],[-s*.654,0,.754],tape);
    g.face([-a,u,h],[a,u,h],[a,y,h+.125],[-a,y,h+.125],[0,-s*.807,.59],s>0?card:kraft);
  }
  g.plane(-a,a,-b-.001,.01,.03,olive);
  g.plane(-a,a,-b-.001,h*.511,h*.545,umber);
  g.plane(-.032,.032,-b-.002,h-.074,h,tape);
  g.face([-a-.002,b-.04,.072],[-a-.002,-b+.026,.072],[-a-.002,-b+.026,h-.016],[-a-.002,b-.04,h-.016],[-1,0,0],paper);
}
function bottle(g){
  g.turn(0,0,[[0,.04],[.009,.049,white],[.11,.049,blue],[.157,.049,white],
    [.176,.023,white],[.2,.021,ivory],[.204,.012,grey],[.222,.012,ivory]],10,paper);
  g.box(-.064,.026,-.009,.009,.222,.235,paper);
  g.box(-.066,-.051,-.009,.009,.212,.229,paper);
}
function cup(g,dark=false){
  g.turn(0,0,[[0,.033],[.091,.041,dark?navy:red],[.096,.042,white]],8,black);
  for(let j=0;j<5;j++){
    const t=j*2.4,x=.021*Math.cos(t),y=.021*Math.sin(t);
    g.tube([x,y,.091],[x*2.15,y*2.15,.166+.027*Math.sin(t*.72)],.006,[silver,red,black,blue,white][j],black,5);
  }
}
function mascot(g,r,c){
  g.turn(0,0,[[0,r*.65],[r,r,c],[r*1.46,r*.61,c],
    [r*1.8,r,c],[r*2.63,r,c],[r*3.06,r*.59,c]],10,c);
  for(const s of [-1,1]){
    const x=s*.673*r;
    g.tube([x,0,2.66*r],[x*1.14,0,3.31*r],r*.28,c,c,6);
    g.tube([x*.56,0,2.37*r],[x*.56,-r*.975,2.37*r],r*.1,black,rubber,6);
  }
  g.tube([0,-r*.89,r*1.93],[0,-r*1.07,r*1.93],r*.175,honey,umber,6);
}
function counterTop(g,M){
  const drum=g.at(-2.144,-.028,.162,-.53);
  drum.tube([0,.094,0],[0,-.087,0],.149,slate,black,18);
  drum.tube([0,-.088,0],[0,-.097,0],.128,gold,kraft,18);
  drum.tube([0,-.097,0],[0,-.099,0],.1,umber,rubber,18);
  for(const [j,c] of [umber,black].entries())mascot(g.at(-1.873+.193*j,.015,0,-.236+j*.176),.081,c);
  for(let j=0;j<4;j++){
    const x=-1.983+.097*j;
    g.box(x,x+.089,-.285,-.235,0,.061,j%2?white:olive);
    g.plane(x+.019,x+.07,-.287,.023,.047,pine);
  }
  g.box(-1.628,-1.329,-.203,.116,0,.027,white);
  printTop(M,g,"tpgVista",-1.588,-1.36,-.197,.111,.028);
  parcel(g.at(-1.045,-.049,0,-.061),.387,.319,.346,true);
  for(let j=0;j<3;j++){
    const x=-.601+j*.012,y=j*.022;
    g.box(x,x+.318,-.211+y,.044+y,j*.022,j*.022+.021,j===1?red:black);
  }
  g.box(-.541,-.366,.132,.172,0,.245,navy);
  printPanel(M,g,"tpgNews",-.53,-.369,.13,.011,.24);
  cup(g.at(-.212,.019));cup(g.at(-.118,-.073),true);
  g.box(-.011,.177,-.031,.202,0,.014,white);
  printTop(M,g,"tpgGreen",-.008,.174,-.028,.198,.015);
  parcel(g.at(.432,-.124,0,.09),.346,.273,.347);
  for(let i=0;i<2;i++){
    const p=g.at(.8+.312*i,-.127,0,.102-i*.19);
    p.box(-.143,.143,-.094,.1,.004,.139,umber);
    p.box(-.142,.142,-.114,-.092,.015,.146,card);
    p.box(-.142,.142,.1,.113,.016,.144,kraft);
    p.box(-.13,.13,-.078,.087,.113,.144,fair);
  }
  cup(g.at(1.351,-.053),true);
  for(const [i,c] of [slate,ivory,umber].entries())mascot(g.at(1.493+i*.138,-.093,0,-.1*i),.056,c);
  bottle(g.at(1.943,-.131));bottle(g.at(2.082,-.06,.003,-.318));
  g.turn(2.221,-.144,[[0,.064],[.043,.073,slate],[.046,.064,black]],10,rubber);
}
function gardenerDesk(g,h,it,M){
  g.box(-2.29,2.29,-.317,.319,0,.07,shade);
  g.box(-2.296,2.296,-.316,.302,.066,h-.035,shade);
  for(let j=0;j<5;j++){
    const x=-2.298+j*.919;
    g.box(x,x+.917,-.352,-.308,.049,h-.012,ivory);
    g.box(x+.006,x+.909,.302,.32,.079,h-.084,fair);
    g.box(x+.38,x+.55,.321,.334,h-.136,h-.121,silver);
  }
  for(const x of [-2.293,2.293])g.box(x-.008,x+.008,-.342,.32,.049,h-.001,ivory);
  rounded(g,4.607,.709,.006,h-.031,.031,paper,ivory,1);
  placards(g,M);
  counterTop(g.at(0,0,h),M);
}

// The day walk sees the clean side, with the two large wheels on the
// left. In the other film the board has been turned round. A narrow
// rigid frame continues over the opening above its writing surface.
function gardenerBoard(g,h){
  const rim=paint(0xf3f4ef,ALLOY),panel=paint(0xf6f7f5);
  const wide=.741,lo=.181,r=.076,q=wide-r;
  const edge=[];
  for(const [j,x,z] of [[0,q,h-r],[1,-q,h-r],[2,-q,lo+r],[3,q,lo+r]]){
    for(let i=0;i<=4;i++){
      const a=(j+i/4)*Math.PI*.5;
      edge.push([x+r*Math.cos(a),0,z+r*Math.sin(a)]);
    }
  }
  runTube(g,edge.concat([edge[0]]),.012,rim,7);
  g.box(-.737,.737,-.011,.011,.269,h-.127,panel);
  g.box(-.735,.735,-.017,.017,.978,.992,rim);
  for(const x of [-.641,.641]){
    for(const s of [-1,1]){
      if(x<0){
        g.tube([x,.206*s,.075],[x,.235*s,.075],.076,shade,rim,16);
        g.tube([x,.235*s,.075],[x,.239*s,.075],.054,frame,ivory,12);
      }else wheel(g,x,.201*s,.219+s*1.411);
      runTube(g,[[x,0,.184],[x,.061*s,.086],[x,.212*s,.066]],.014,rim,6);
    }
  }
}

function gardenerFlag(g,h,it,M){
  const t=h-.021,w=.516;
  rounded(g,.366,.373,.063,.017,.052,white,white,3);
  rounded(g,.241,.243,.063,.069,.032,ivory,white,3);
  g.turn(0,0,[[.08,.068],[.112,.052,white],[.14,.023,white],[.193,.023,white]],10,white);
  g.tube([0,0,.172],[0,0,h],.014,frame,paper,7);
  for(const z of [.52,1.429,h-.087])g.tube([0,0,z],[0,0,z+.053],.022,white,ivory,7);
  g.tube([.029,0,t],[-w-.055,0,t],.007,frame,white,6);
  for(let i=0;i<4;i++){
    const x=-w*i/3;
    g.box(x-.012,x+.012,-.012,.003,t-.071,t+.007,white);
  }
  const left=-w-.016,right=-.018;
  for(const z of [.641,1.094,1.694,2.106])g.box(-.03,.013,-.018,.009,z,z+.019,white);
  // The free corner of the cloth pulls forward at the hem.
  const p=(x,u)=>[x,-.012-.027*Math.sin(u*4.81)*x+.069*u*u*x,t-.042-1.816*u];
  for(let j=0;j<8;j++){
    const u=j/8,v=(j+1)/8,n=[0,-1,.013];
    const face=[p(left,v),p(right,v),p(right,u),p(left,u)];
    g.face(...face,n,white);
    printFace(M,g,it.art,face.map(([x,y,z])=>[x,y-.003,z]),n,u,v);
  }
}
function gardenerRack(g,h,it,M){
  for(const x of [-.355,.355]){
    g.box(x-.014,x+.014,-.078,.312,.008,.044,iron);
    g.box(x-.012,x+.012,.169,.197,.014,h-.051,grey);
  }
  g.box(-.423,.423,.095,.172,.218,h,oak);
  printPanel(M,g,"tpgFlyer",-.392,.391,.093,.246,h-.03);
  // Rectangular umbrella holder and loose folded canopies.
  g.box(-.105,.165,-.211,.066,.002,.355,shade);
  g.box(-.101,.161,-.207,.062,.348,.368,silver);
  g.box(-.089,.149,-.197,.054,.368,.371,slate);
  for(let i=0;i<4;i++){
    const x=-.071+i*.06,j=x+.19*Math.sin(i*1.8-1.7),z=.686+i*.031;
    const tone=[navy,white,rubber,paper][i];
    g.tube([x,-.052,.252],[j,-.096,z],.027,tone,steel,7);
    g.tube([j-.012,-.097,z-.054],[j,-.096,z-.024],.033,grey,tone,7);
    runTube(g,[[j,-.096,z],[j,-.096,z+.111],[j,-.117,z+.131],
      [j,-.153,z+.131],[j,-.169,z+.109],[j,-.169,z+.071]],.009,i===3?black:tone,5);
  }
}

function gardenerScreen(g,h,it){
  if(it.cupboard){
    g.box(-.838,.838,-.221,.241,.069,h,shade);
    for(let i=0;i<4;i++){
      const x=-.837+i*.419;
      g.box(x,x+.416,-.249,-.218,.071,h-.002,fair);
      const a=x+(i%2?.06:.347);
      g.box(a,a+.009,-.272,-.244,.874,.985,steel);
    }
    g.box(-.801,.801,-.202,.212,0,.076,grey);
    return;
  }
  for(const s of [-1,1]){
    const p=g.at(.469*s,0,0,s*.041);
    p.box(-.455,.455,-.081,.079,.056,h,umber);
    p.box(-.449,.449,-.088,-.079,.062,h-.005,s<0?kraft:card);
    p.plane(-.451,.451,-.089,1.497,1.5,kraft);
    p.box(-.415,.415,-.093,.093,0,.071,slate);
  }
  // The green sprig over the boards is visible in both films.
  g.turn(.825,-.027,[[h,.046],[h+.09,.064,umber]],9,slate);
  for(let j=0;j<7;j++){
    const t=j*2.327,x=.825+.077*Math.cos(t),y=-.027+.052*Math.sin(t);
    g.tube([.825,-.027,h+.063],[x,y,h+.121+j*.024],.018,pine,pine,5);
  }
}

export const gardenerFittings={gardenerDesk,gardenerBoard,gardenerFlag,gardenerRack,gardenerScreen};
