// W5 Mini Shop. The left opening is hidden by a pier in IMG_1078 at
// 13.500. IMG_1375 at 236.833, 239.300 and 241.833 resolves the sliding
// pane and the return at 253.300 shows the other door from inside.
import { coord, place } from "./campus3dTsubameGrid.js";
import { lettering } from "./campus3dTakiLetters.js";
import { BIRCH, GALVANIZED, MELAMINE, OPAL, PAINT, STEEL, paint } from "./campus3dTsubameFinish.js";

export const shopStart=40.898,shopEnd=46.929,storeEast=48.593;
export const paneGrid=[41.86,42.916,43.91,44.91,45.933];
export const fascia={head:3.077,jamb:3.031,front:-7.037,reveal:-7.078,sill:.05};
const glassStart=paneGrid[0],glassEnd=paneGrid[4],head=fascia.head;
const eastTransom=2.481;
const mat=paint(0x393941,BIRCH),trim=paint(0xa5a49e,STEEL);
const silver=paint(0xd0ccc4,STEEL),sash=paint(0xdedbd4,STEEL);
const white=paint(0xeeeae3,BIRCH),ivory=paint(0xe3d5aa,BIRCH);
const cool=paint(0xd8d9d5,BIRCH),slate=paint(0x656560,BIRCH);
const black=paint(0x28282d,BIRCH),ink=paint(0x55565c,BIRCH);
const milk=paint(0xf4f1ec,BIRCH),powder=paint(0xe5e1d7,BIRCH);
const lamp=paint(0xfffaeb,OPAL),frost=paint(0xf3ede7,MELAMINE);
const at=(l,r,y)=>[coord(l,y),coord(r,y)];
export function storeOpening(){
  return {kind:"opening",bottom:0,top:head,coords:at(shopStart,shopEnd,-7.005)};
}
export function storeWalls(){
  const glass={kind:"glass",h:head-.02,t:.035,tsubameCase:true};
  return [
    {...glass,auto:true,coords:at(shopStart,glassStart,-6.79),motif:"w5Shop",
      doors:[[0,glassStart-shopStart]],doorHeight:2.852,retractRight:.03},
    {...glass,coords:at(glassStart,glassEnd,-7.018),pane:true},
    {...glass,coords:at(glassEnd,shopEnd,-6.995),doorHeight:eastTransom,
      doorFinish:"glass",hardware:"w5ShopEnd",doors:[[.025,shopEnd-glassEnd-.02,"right"]]},
    {kind:"wall",coords:at(42.91,storeEast,-.407),t:.121,h:3.55},
    {kind:"wall",coords:[coord(39.073,-2.335),coord(43.718,-2.335),coord(43.718,-.407)],h:3.45,t:.076},
  ];
}

// The same rectangles locate the fixtures and the walker's collision
// hull. Their long runs are separated by the three photographed aisles.
const racks=[
  ["counter",39.997,40.713,-6.337,-2.959,.882],
  ["sink",39.211,39.868,-6.871,-6.474,.787],
  ["bags",42.324,43.621,-2.83,-2.371,1.945],
  ["water",42.322,42.781,-4.955,-4.45,.815],
  ["island",44.65,46.618,-3.091,-2.198,1.531],
  ["front",42.724,46.343,-5.268,-4.542,1.563],
  ["window",42.743,45.826,-6.912,-6.557,1.866],
  ["lunch",44.12,45.39,-1.151,-.467,1.986],
  ["ice",45.391,46.561,-1.212,-.467,2.176],
  ["cold",46.567,47.753,-1.062,-.467,2.198],
  ["drinks",47.889,48.484,-6.782,-1.21,2.181],
];
export function storeFootprints(){
  return racks.map(([id,a,b,c,d,z])=>place("box",(a+b)/2,(c+d)/2,b-a,d-c,0,z,{miniShop:id}));
}

function doorway(F){
  const {box,tube}=F;
  box(shopStart-.062,shopEnd+.072,-7.191,-6.892,head,head+.092,trim);
  // Door pocket set behind the first clear pane. The three remaining
  // lights have pale blinds just behind the glass.
  for(let i=0;i<4;i++){
    const a=paneGrid[i],b=paneGrid[i+1];
    if(i>0){
      box(a,b,-6.978,-6.962,.083,head-.021,frost);
      box(a,b,-6.982,-6.953,.15,.177,silver);
      box(a,b,-6.989,-6.936,head-.099,head-.052,trim);
    }
    for(let j=0;j<5;j++){
      const x=a+.103+(b-a-.206)*j/4;
      box(x-.013,x+.013,-7.047,-7.035,1.151,1.182,sash);
    }
  }
  for(const x of [shopStart,...paneGrid,shopEnd]){
    const y=x===glassStart ? fascia.reveal : fascia.front;
    const h=x===glassStart ? fascia.jamb : head;
    box(x-.019,x+.019,y,-6.95,fascia.sill,h,trim);
    box(x-.018,x-.006,y-.003,y+.006,fascia.sill,h,sash);
  }
  box(glassStart-.037,glassStart+.048,-7.081,-6.825,0,head,silver);
  box(glassStart+.042,glassStart+.053,-7.082,-6.85,.035,head,sash);
  box(glassStart,glassEnd,fascia.front,-6.956,.018,fascia.sill,sash);
  box(glassStart,shopEnd,-7.067,-6.945,head-.03,head,silver);
  box(glassEnd,shopEnd,-7.072,-6.905,eastTransom,eastTransom+.088,trim);
  box(shopStart,glassStart,-7.146,-6.775,.012,.036,silver);
  box(shopStart,glassStart-.022,-7.14,-6.751,2.882,head,sash);
  box(shopStart+.33,glassStart-.26,-7.032,-6.973,2.862,2.887,ink);
  box(shopStart-.02,glassStart+.956,-6.838,-6.671,2.848,3.023,trim);
  box(shopStart,glassStart+.887,-6.668,-6.651,2.869,2.991,sash);
  box(shopStart-.04,glassStart+.087,-6.792,-5.978,.021,.036,mat);
  box(glassEnd+.01,shopEnd-.057,-6.921,-6.191,.021,.036,mat);
  box(shopStart,shopEnd,-7.224,-7.146,.015,.026,trim);
  for(let i=0;i<5;i++)box(shopStart,shopEnd,-7.221+.015*i,-7.216+.015*i,.026,.029,sash);
  box(shopStart-.391,shopStart-.273,-7.183,-7.136,1.302,1.49,black);
  box(shopStart-.381,shopStart-.282,-7.186,-7.177,1.315,1.479,silver);
  box(shopStart-.37,shopStart-.293,-7.188,-7.181,1.346,1.459,paint(0xb8ffcc,PAINT));
  // Folded umbrella leaning under the call plate in both sequences.
  const a=[40.338,-7.396,.021],b=[40.281,-7.184,.795];
  tube(a,b,.009,ink,null,6);
  tube([40.332,-7.371,.123],[40.294,-7.239,.615],.038,cool,white,7);
  for(let i=0;i<6;i++){
    const p=j=>[b[0]+Math.cos(Math.PI*j/6)*.039-.039,b[1],b[2]+Math.sin(Math.PI*j/6)*.042];
    tube(p(i),p(i+1),.009,black,null,5);
  }
}


// The west counter is parallel to the glass front of the drinks cases.
// These are the long fixtures on the two opposite walls of the room.
export const storeStrips=[
  [39.732,48.197,-5.934],
  [39.732,48.197,-3.744],
  [44.215,48.197,-1.668],
];
function shell(F,cut) {
  const {box,tube}=F;
  box(39.165,storeEast-.129,-6.966,-.55,.019,.025,paint(0xe0dcd2,GALVANIZED));
  if(!cut){
    box(39.16,storeEast-.126,-6.97,-.519,3.247,3.28,white);
    for(const [l,r,y] of storeStrips){
      box(l,r,y-.044,y+.044,3.171,3.261,trim);
      box(l,r,y-.035,y+.035,3.149,3.179,lamp);
    }
    for(const [x,y] of [[42.91,-4.769],[46.52,-2.904]]){
      box(x-.451,x+.451,y-.451,y+.451,3.206,3.26,cool);
      box(x-.389,x+.389,y-.39,y+.39,3.199,3.214,trim);
      box(x-.311,x+.311,y-.311,y+.311,3.184,3.206,powder);
    }
    for(const [x,y] of [[39.46,-6.161],[39.61,-2.769],[44.578,-2.472],[48.04,-6.54]]){
      tube([x,y,3.249],[x,y,3.18],.086,white,white,9);
      tube([x,y,3.181],[x,y,3.123],.057,black,ink,8);
    }
  }
  const h=cut?1.27:3.247;
  box(39.15,39.216,-6.955,-2.38,.024,h,white);
  box(39.215,39.222,-6.955,-2.38,.024,.074,slate);
  box(39.19,43.768,-2.397,-2.369,.024,h,milk);
  box(43.754,43.793,-2.393,-.461,.024,h,white);
  box(43.782,48.481,-.542,-.467,.024,h,white);
  box(48.41,48.473,-6.964,-.47,.024,h,white);
  box(47.682,48.41,-6.963,-6.774,.02,h,white);
  box(46.944,47.71,-6.936,-6.846,.02,h,milk);
  box(39.173,shopStart,-6.969,-6.846,.02,h,white);
  // Two push-through panels and two small rounded lights, 243.233.
  box(41.036,42.31,-2.448,-2.396,.026,2.128,silver);
  for(let i=0;i<2;i++){
    const x=41.361+i*.624;
    box(x-.307,x+.307,-2.46,-2.433,.029,2.095,paint(0xafaaa3,BIRCH));
    box(x-.033,x+.033,-2.468,-2.455,2.009,2.066,cool);
    for(const [w,y,col] of [[.166,-2.468,white],[.151,-2.471,slate]]){
      const p=x-w,r=x+w;
      F.plane(p,r,y,1.318,1.714,col);
      F.plane(p+.025,r-.025,y,1.295,1.737,col);
    }
    box(x+.263,x+.272,-2.475,-2.462,.327,.837,silver);
  }
  box(41.119,42.222,-2.981,-2.449,.024,.033,ink);
  // Irregularly spaced grooves on the actual floor are panel joints.
  // Relief is carried in the finish so the walker sees one level.
  const arrow=(x,y,u,v)=>{
    const A=F.at(x,y,.027,Math.atan2(v-y,u-x)),d=Math.hypot(v-y,u-x);
    const tape=paint(0xebe15a,BIRCH);
    A.box(0,d,-.023,.023,0,.002,tape);
    for(const side of [-1,1])A.line(d-.16,.115*side,d,0,0,.003,.045,tape);
  };
  arrow(42.684,-3.331,41.706,-3.541);
  arrow(42.684,-3.331,41.905,-4.381);
  box(42.406,43.04,-3.53,-3.114,.026,.029,paint(0xe9db58,BIRCH));
  box(42.443,43.001,-3.496,-3.151,.029,.031,milk);
  for(let i=0;i<3;i++)box(42.496,42.781,-3.431+i*.058,-3.418+i*.058,.031,.033,slate);
}

const packets=[0xd35737,0xc0983c,0x534842,0xb93c54,0x77a27a,0x797eb0,
  0xd38ba2,0x977bb5,0x49676d,0xeac680,0xede2d2,0x6f9fc2].map(x=>paint(x,BIRCH));
const pack=i=>packets[(i+packets.length)%packets.length];
const drink=[0x622924,0xf2efe9,0x86ac49,0x9f451d,0x474b36,0x417394,
  0x992f24,0xa0b7c1,0x40642d,0xae7029,0x452d2b,0xc3b144,0x657b88].map(x=>paint(x,BIRCH));
const greyCap=paint(0xb2babe,BIRCH);
const liquids=[0x633828,0xadbcc1,0xcb8c36,0x4b392e,0x726529,0xccd1c5,0x46382f,0xbabdb6].map(x=>paint(x,BIRCH));

// Only the visible first rank has necks. A shared back row gives the
// cooler volume in oblique views without hundreds of hidden caps.
function bottles(A,len,t,z,height,seed,thin=false,stock=true) {
  const n=Math.floor((len-.042)/(thin?.066:.077)),pitch=(len-.042)/n;
  let x=.023;
  while(x<len-.041){
    const i=Math.round((x-.023)/pitch),code=seed+Math.floor(i/4);
    const end=Math.min(n,i+4);
    if(end<=i)break;
    const ink=drink[code%drink.length],tint=liquids[code%liquids.length];
    const h=height*(.826+.025*(code*7%5));
    const label=code%3?.63:.56;
    // Behind the first row the name band continues into the case.
    if(stock)A.box(x,x+(end-i)*pitch,t+.07,t+.213,z,z+h*.72,tint);
    for(let j=i;j<end;j++,x+=pitch){
      if((j*17+seed*3)%67===1)continue;
      const c=x+pitch*.5,y=t+.027,r=pitch*.467;
      const p=col=>[z+h*col,r,tint];
      A.turn(c,y,[
        p(.01),p(.154),[z+h*label,r,ink],[z+h*.736,r,tint],
        [z+h*.906,.015,tint],[z+h,.015,code%5?milk:greyCap]
      ],5,code%5?milk:greyCap);
      // A slim band faces the aisle beneath the shoulder.
      const v=y-r*.937;
      A.plane(c-r*.56,c+r*.422,v,z+.292*h,z+.408*h,code%3?milk:ivory);
      if(code%4!==1)A.plane(c-r*.375,c+r*.283,v,z+.44*h,z+.493*h,code%2?silver:milk);
    }
  }
}

function chiller(A,len,h,n,seed){
  const {box}=A;
  box(0,len,.257,.556,.027,h,slate);
  box(0,len,.006,.486,.032,.197,white);
  box(.029,len-.021,.003,.01,.06,.14,ink);
  const vents=Math.round(len/.117);
  for(let i=1;i<vents;i++)box(i*len/vents,i*len/vents+.009,-.001,.01,.059,.144,trim);
  box(0,len,-.02,.494,h-.168,h,white);
  box(.005,len-.005,-.025,-.018,h-.142,h-.051,milk);
  box(.02,len-.02,.014,.045,h-.186,h-.163,lamp);
  const span=len/n;
  for(let i=0;i<=n;i++)box(i*span-.012,i*span+.012,-.007,.475,.19,h-.164,silver);
  const pitch=(h-.36)/5;
  for(let j=0;j<5;j++){
    const z=.188+j*pitch;
    box(0,len,.016,.411,z,z+.022,white);
    box(0,len,-.007,.023,z-.019,z+.02,powder);
    for(let i=0;i<n;i++){
      const A0=A.at(i*span,0);
      bottles(A0,span,.042,z+.022,pitch-.03,seed+7*j+2*i);
      for(let k=0;k<5;k++){
        const u=span*(k+.3)/5;
        A0.plane(u,u+span*.076,-.009,z-.018,z+.01,k%3?milk:pack(j+4));
        A0.plane(u+.009,u+span*.057,-.011,z-.012,z-.004,slate);
      }
    }
  }
}


// The trays and the individual packets share the shelf reference. The
// product assortment changes. Use grouped colours, not photographed labels.
// Fold a sealed pouch around a shallow middle. The top seam moves
// with the packet when it hangs from a wire. Variation is deterministic.
function pouch(A,x,t,z,w,h,key,hung=false) {
  const shade=pack(key),trim=pack(key+4);
  const angle=(key*7%9-4)*.009;
  const dx=angle*(hung?-.66:.87),d=Math.min(w*.71,.056);
  const edge=(a,b,c)=>[x+a*w+dx*(c-.55),t+b*d,z+h*c];
  const l=[edge(-.79,.37,.018),edge(-1,0,.439),edge(-.928,.72,.903),edge(-1,.69,1.)];
  const r=[edge(.84,.37,.018),edge(1,0,.439),edge(.928,.72,.903),edge(1,.69,1.)];
  const L=edge(-.87,1.45,.028),R=edge(.86,1.45,.028);
  A.face(l[0],r[0],r[1],l[1],[0,-.952,-.306],shade);
  A.face(l[1],r[1],r[2],l[2],[0,-.933,.36],shade);
  A.face(l[2],r[2],r[3],l[3],[0,-1,0],key%3?trim:shade);
  A.face(L,l[0],l[1],l[2],[-1,0,0],shade);
  A.face(r[0],R,r[2],r[1],[1,0,0],shade);
  A.face(R,L,l[2],r[2],[0,.96,.28],shade);
  const mark=(a,b,c,f,col,lift=0)=>{
    const p=(u,v)=>edge(u,(v<.439?(.439-v)*.879:(v-.439)*1.55)-.074-lift,v);
    const n=c>.438?[0,-.933,.36]:[0,-.952,-.306];
    A.face(p(a,c),p(b,c),p(b,f),p(a,f),n,col);
  };
  if(key%3===0){
    mark(-.72,.67,.502,.75,milk);
    mark(-.54,.32,.569,.639,shade===pack(2)?trim:ink,.072);
    mark(-.61,.62,.166,.357,pack(key+5));
  }else{
    mark(-.77,.68,.5,.583,milk);
    mark(-.54,.46,.63,.79,key%2?ivory:ink);
    mark(-.75,.066,.137,.397,pack(key+7));
    mark(.17,.61,.096,.334,trim);
  }
}
function packetsOn(A,l,t,z,h,key,n,bags=false){
  const pitch=l/n;
  for(let i=0;i<n;i++){
    if((i+key*5)%19===12)continue;
    const m=i*pitch+.5*pitch,w=.449*pitch,k=key+Math.floor(i/3),j=k*5+i*3;
    const height=h*(.849+.039*(j%5)),front=t+((j*5%9)-3)*.005;
    const top=z+height,col=pack(k),end=front+Math.min(.109,pitch*1.28);
    if(bags && k%4!==2){
      pouch(A,m,front,z,w,height*(1.+.029*(i%4)),k);
      continue;
    }
    A.box(m-w,m+w,front,end,z,top,col);
    const back=front-.002;
    A.plane(m-w*.91,m+w*.91,back,z+.32*height,z+.588*height,k%4?milk:pack(k+3));
    A.plane(m-w*.81,m+w*.81,back,top-.013,top-.007,cool);
    if(pitch>.12){
      A.plane(m-w*.705,m+w*.46,back-.002,z+.42*height,z+.501*height,k%4?col:ink);
      A.plane(m-w*.54,m+w*.62,back,z+.119*height,z+.20*height,pack(k+5));
    }
  }
}

function rackAisle(F,len,h){
  const {box}=F,rows=[.177,.483,.832,1.182];
  box(.019,len-.017,-.006,.362,.059,.163,white);
  box(.018,len-.019,.327,.36,.167,h,milk);
  const bays=Math.round(len/.91);
  for(let i=0;i<=bays;i++){
    const x=i*len/bays;
    box(x-.014,x+.014,.296,.346,.039,h+.014,cool);
  }
  for(let i=0;i<rows.length;i++){
    const z=rows[i];
    box(.018,len-.018,.014,.354,z-.021,z,white);
    box(.014,len-.014,-.009,.016,z-.034,z+.004,powder);
    if(i<3)packetsOn(F,len,.061,z,.216+i*.017,i*4,Math.floor(len/.136),true);
    else {
      const k=Math.floor(len/.25),pitch=len/k;
      for(let j=0;j<k;j++){
        const l=j*pitch,r=l+pitch;
        const tray=pack(j%3?11:9);
        box(l+.009,r-.009,.041,.274,z,z+.076,tray);
        box(l+.008,l+.018,.041,.274,z+.076,z+.135,tray);
        packetsOn(F.at(l+.016,0),pitch-.032,.078,z+.063,.238,4+j,3,true);
      }
    }
    for(let j=0;j<len-.158;j+=.288){
      F.plane(j+.041,j+.121,-.01,z-.025,z-.003,milk);
      F.plane(j+.052,j+.094,-.012,z-.019,z-.013,ink);
    }
  }
}
function lattice(F,w,h,y=0){
  for(const x of [.008,w-.008])F.box(x-.01,x+.01,y-.017,y+.015,.057,h,silver);
  for(let i=1;i<w/.069;i++)F.plane(i*.069-.003,i*.069+.003,y,.139,h,cool);
  for(let i=.142;i<h;i+=.063)F.plane(.017,w-.017,y,i,i+.005,cool);
  F.box(0,w,y-.012,y+.012,h-.015,h,white);
}
// At the short end there are two empty light-coloured trays and four
// round labels in a row above (245.100). Keep both visible from the door.
function island(A,len,depth,cut){
  const {box}=A;
  const low=paint(0xbfb08b,BIRCH),basket=paint(0xf7ebce,BIRCH);
  box(.039,len-.039,.024,depth-.027,.031,.104,low);
  box(.011,len-.011,.017,depth-.017,.062,.376,ivory);
  box(.011,len-.014,.006,depth-.007,.367,.399,low);
  for(const y of [.13,depth-.145])box(.008,.015,y-.053,y+.053,.333,.358,ink);
  box(.889,.897,.015,depth-.015,.056,.353,low);
  for(const x of [.35,len-.353])box(x-.033,x+.033,depth*.5-.036,depth*.5+.036,.397,1.542,ink);
  for(const s of [0,1]){
    const y=.055+s*(depth*.5-.032),e=y+depth*.5-.084;
    box(.024,.427,y,e,.412,.444,basket);
    for(const x of [.024,.416])box(x,x+.011,y,e,.443,.456,ivory);
    for(const t of [y,e-.009])box(.031,.42,t,t+.009,.443,.456,ivory);
  }
  const rows=[.413,.759,1.046,1.32,1.569];
  for(let i=0;i<rows.length;i++){
    const z=rows[i],d=i===0?.009:.099+i*.028;
    const a=i===0?.001:.033+.028*i;
    box(d,len-d,a,depth-a,z-.039,z,i<1?ivory:milk);
    if(i<4){
      for(const side of [0,1]){
        const G=side?A.at(len-d-.039,depth-a-.021,0,Math.PI):A.at(d+.042,a+.021);
        const offset=i<2?.434:i===2?.321:.239;
        const span=len-d*2-.078-offset;
        packetsOn(G.at(side?0:offset,0),span,.012,z,i>1?.099:.114,i*4+side+3,Math.round(span/.125));
      }
      const G=A.at(d+.027,depth-a-.041,0,-Math.PI/2);
      if(i===1){
        const pitch=(depth-2*a-.082)/4;
        for(let j=0;j<4;j++){
          const x=(j+.5)*pitch;
          G.box(x-pitch*.487,x+pitch*.487,.017,.145,z,z+.147,slate);
          G.tube([x,.017,z+.073],[x,.012,z+.073],.067,ivory,milk,10);
          G.plane(x-.039,x+.039,.009,z+.068,z+.084,pack(0));
        }
      }
      if(i===3)bottles(G,.339,.041,z,.153,2);
      for(const t of [a+.011,depth-a-.015])
        box(d,len-d,t,t+.005,z+.041,z+.045,trim);
      for(const x of [d,len-d]){
        box(x,x+.004,a,depth-a,z+.041,z+.045,trim);
        for(const t of [a+.011,depth*.5,depth-a-.01])
          box(x,x+.004,t,t+.004,z,z+.043,silver);
      }
    }
    if(i){
      for(const t of [a+.034,depth-a-.057])box(d,len-d,t,t+.023,z-.061,z-.038,lamp);
      box(d+.021,d+.055,a+.044,depth-a-.044,z-.054,z-.038,lamp);
    }
  }
  const sign=A.at(.225,depth*.5,0,-Math.PI/2);
  sign.box(-.197,.198,-.009,.009,1.626,1.936,milk);
  sign.box(-.202,.205,-.015,.015,1.586,1.629,cool);
  sign.tube([-.093,-.008,1.761],[-.093,-.013,1.761],.081,ink,ink,18);
  sign.tube([-.093,-.014,1.761],[-.093,-.016,1.761],.073,milk,milk,18);
  for(const [x,z,u,v] of [[-.142,1.77,-.132,1.741],[-.132,1.741,-.106,1.759],
    [-.106,1.759,-.11,1.792],[-.089,1.736,-.088,1.79],[-.071,1.786,-.047,1.742],[-.047,1.742,-.089,1.742]]){
    sign.tube([x,-.018,z],[u,-.018,v],.0041,ink,null,4);
  }
  lettering(sign.at(.082,-.014,1.779),"HALAL",.133,.034,ink,.006);
  lettering(sign.at(.082,-.014,1.721),"FOOD",.124,.034,ink,.006);
  // The upper shelf is suspended with a fine white supply cord.
  for(const y of [-.084,.079])sign.box(y-.002,y+.002,.012,.018,1.569,1.631,silver);
  if(!cut)A.tube([.267,.213,1.554],[.29,.202,3.248],.0036,cool,null,5);
}

function checkouts(F,a,b,c,d,h,cut) {
  const A=F.at(b,c,0,Math.PI/2);
  const len=d-c,w=b-a;
  A.box(.043,len-.043,.033,w-.04,.028,.104,ink);
  A.box(.021,len-.021,.016,w-.021,.091,h-.014,white);
  A.box(0,len,0,w,h-.047,h,powder);
  for(let j=1;j<=2;j++)A.box(j*len/3-.003,j*len/3+.003,.011,.018,.095,h-.047,trim);
  // Two matching checkouts. The narrower terminal sits on a separate
  // stand at the right end of the same counter (259.967 and 260.767).
  for(const [i,x] of [.482,1.833,len-.31].entries()){
    if(i<2){
      A.box(x-.252,x+.231,.068,w-.069,h,h+.035,ink);
      A.box(x-.184,x+.152,.122,.449,h+.029,h+.17,black);
      A.box(x-.219,x-.11,.088,.133,h+.079,h+.173,pack(0));
      A.box(x-.041,x+.042,.295,.368,h+.15,h+.347,ink);
      A.box(x-.213,x+.183,.266,.324,h+.299,h+.526,black);
      A.box(x-.185,x+.156,.328,.333,h+.327,h+.492,pack(11));
      A.box(x-.276,x-.236,.113,.147,h+.076,h+.343,ink);
      A.box(x-.344,x-.146,.046,.075,h+.267,h+.406,black);
      A.plane(x-.338,x-.153,.042,h+.278,h+.399,paint(0xb4cadf,BIRCH));
      A.box(x+.17,x+.275,.066,.223,h,h+.178,slate);
    }else{
      A.box(x-.098,x+.125,.227,.489,h,h+.081,black);
      A.box(x-.044,x+.035,.235,.307,h+.07,h+.221,ink);
      A.box(x-.132,x+.163,.196,.259,h+.20,h+.456,black);
      A.plane(x-.125,x+.154,.194,h+.209,h+.45,slate);
    }
  }
  A.box(1.129,1.171,.178,.223,h,1.564,trim);
  A.box(1.016,1.284,.16,.174,1.173,1.552,white);
  for(let i=0;i<4;i++)A.plane(1.035,1.256,.158,1.495-i*.085,1.535-i*.085,pack(2*i));
  if(cut)return;
  // Notice board, loose papers, small dark wreath and timetable.
  const B=F.at(39.233,-6.386,0,Math.PI/2);
  B.box(.13,len+.02,0,.029,1.314,2.336,slate);
  B.box(.091,len+.041,-.014,.031,1.301,1.349,silver);
  for(let i=0;i<8;i++){
    const x=.241+i*.373;
    if(i===2)continue;
    const z=i<3?1.391:1.564;
    B.box(x,x+.341,-.008,0,z,2.235,i===3?pack(9):milk);
    B.plane(x+.019,x+.327,-.01,2.1,2.214,pack(3*i));
    for(let k=1;k<=4;k++)B.plane(x+.041,x+.266,-.011,2.1-k*.085,2.123-k*.085,slate);
  }
  B.tube([1.094,-.01,1.969],[1.094,-.101,1.969],.124,pack(8),ink,12);
  B.tube([1.094,-.104,1.969],[1.094,-.105,1.969],.056,ink,slate,8);
  B.box(3.253,3.941,-.155,.012,1.947,2.415,black);
  B.plane(3.28,3.912,-.158,1.973,2.394,slate);
}

// The window rack rises well above the shorter drinks cage. Its
// horizontal bars and pale blind are visible through the contents.
function windowRack(A,len,depth,h) {
  const {box}=A;
  box(.012,len-.016,.017,depth,.046,.137,milk);
  box(.021,len-.028,.021,depth-.027,.028,.05,trim);
  box(0,len,.002,depth,.137,.16,powder);
  const head=A.at(0,0,0,Math.PI/2);
  lattice(head,depth,h,.008);
  for(let k=0;k<=3;k++){
    const x=Math.max(.016,Math.min(len-.016,k*len/3));
    box(x-.011,x+.011,depth-.048,depth,.15,h,powder);
    if(!k)box(x-.018,x-.006,.008,.032,.154,h,white);
  }
  lattice(A,len,h,depth-.031);
  for(const [j,z] of [.391,.612,.837,1.061,1.312].entries()){
    box(.014,len-.014,.017,depth-.02,z-.013,z,white);
    if(j===0){
      for(let k=0;k<4;k++){
        const p=.081+k*.698;
        for(let i=0;i<3+k%2;i++)box(p,p+.222,.059,.271,z+i*.036,z+.034+i*.036,pack((k+i)%2?4:8));
      }
    }else if(j===1){
      for(let i=0;i<4;i++){
        const x=.222+i*.661;
        if(!i || i===3)box(x-.111,x+.079,.109,.283,z,z+.137,white);
        A.tube([x+.211,.139,z+.118],[x+.211,.067,z+.118],.108,trim,i%2?cool:milk,12);
      }
    }else if(j===2){
      for(let j=0;j<21;j++){
        const x=.043+.14*j;
        if(j%9===7)continue;
        box(x,x+.12,.072,.14,z,z+.167,white);
        A.plane(x+.004,x+.114,.07,z+.109,z+.162,j<5?pack(11):pack(9));
        A.plane(x+.008,x+.098,.07,z+.051,z+.078,j<5?pack(6):cool);
      }
    }else{
      for(let i=0;i<16;i++){
        if((i+2*j)%7>=4)continue;
        const x=.043+i*.18;
        const width=j===3?.153:.121;
        box(x,x+width,.092,.257,z,z+.097,white);
        if(j===3)A.plane(x+.014,x+width-.012,.09,z+.043,z+.085,pack(5));
        else for(const v of [.02,.041,.085]){
          box(x+v,x+v+.009,.114,.128,z+.095,z+.183,pack(i+j));
        }
      }
    }
  }
  for(let i=0;i<26;i++){
    if(i>4 && i%5===3)continue;
    const u=.069+i*.116;
    box(u-.004,u+.004,.074,depth-.015,h-.05,h-.043,trim);
    box(u-.038,u+.038,.069,.076,h-.067,h-.035,milk);
    pouch(A,u,.073,h-.246,.041,.195,7+i%4,true);
  }
}

function drinksCage(A,w,depth,h) {
  const len=.346;
  const G=A.at(w,depth,0,Math.PI);
  const {box}=G;
  box(.007,len,.008,depth-.006,.025,.123,white);
  // The broad face is opposite the long chiller. The narrow side
  // points at the camera on the approach to the manual door.
  lattice(G, len,h);
  const H=G.at(0,depth,0,-Math.PI/2);
  for(const y of [.003,len-.008])lattice(H,depth,h,y);
  for(let i=0;i<5;i++){
    const z=[.124,.46,.729,1.005,1.265][i];
    const tint=[5,2,6,2,1][i];
    H.box(0,depth,.009,len-.01,z-.022,z,white);
    H.box(.006,depth-.009,.004,.022,z-.025,z+.013,powder);
    bottles(H,depth,.041,z,i===0?.31:.244,tint,false,false);
    const c=i===4?cool:pack([7,2,8,1][i]);
    for(const x of [depth-.124,depth-.052]){
      for(let k=0;k<3;k++){
        const u=.147+k*.074,top=z+(i===0?.271:.203);
        H.turn(x,u,[[z,.03],[top-.062,.03,c],[top-.038,.014,c],[top,.014,i===4?pack(4):milk]],5,milk);
      }
    }
  }
  H.box(.397,.602,.206,.222,h-.014,h+.071,pack(4));
}

function endDisplay(F,len) {
  // Narrow hooked display to the right of the pair of grey leaves.
  const A=F;
  A.box(.023,len-.023,.014,.444,.046,.192,milk);
  lattice(A,len,1.94,.388);
  for(const x of [.008,len-.008])A.box(x-.015,x+.015,.018,.429,.09,1.932,white);
  for(let j=0;j<2;j++){
    const h=.211+j*.216;
    A.box(.02,len-.02,.016,.387,h-.022,h,white);
    packetsOn(A,len-.015,.079,h,.106,8+j,12);
  }
  for(let j=0;j<5;j++){
    const h=.608+j*.262;
    A.box(.02,len-.02,.166,.377,h+.117,h+.127,silver);
    for(let i=0;i<10;i++){
      const x=(i+.5)*len/10;
      A.box(x-.006,x+.006,.095,.342,h+.212,h+.221,silver);
      A.box(x-.037,x+.037,.09,.103,h+.205,h+.235,powder);
      if((j===0 && (i===2 || i===3)) || (j===3 && (i===5 || i===6)))continue;
      const k=(j*8+Math.floor(i/2)*3+i%2*12)%17;
      pouch(A,x,.108+i%3*.008,h,.058,.219,k,true);
      pouch(A,x,.214,h+.012,.059,.208,k,true);
    }
  }
}
function wireCart(F,w,d,h){
  const A=F.at(0,0);
  for(const x of [.029,w-.029])for(const y of [.03,d-.03]){
    A.tube([x,y,.061],[x,y,h],.009,trim,null,6);
    A.tube([x-.014,y,.078],[x+.014,y,.078],.042,ink,black,7);
  }
  for(let j=0;j<=8;j++){
    const z=.159+j*(h-.176)/8;
    for(const x of [0,w])A.box(x-.003,x+.003,0,d,z,z+.005,trim);
    for(const y of [0,d])A.box(0,w,y-.003,y+.003,z,z+.005,trim);
  }
  for(let j=1;j<=7;j++){
    for(const x of [0,w])A.box(x-.003,x+.003,j*d/8,j*d/8+.005,.133,h,trim);
    for(const y of [0,d])A.box(j*w/8,j*w/8+.005,y-.003,y+.003,.133,h,trim);
  }
  A.box(0,w,0,d,.508,.545,cool);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    const x=.057+i*.082,y=.058+j*.089;
    A.tube([x,y,.54],[x,y,.839],.036,greyCap,cool,6);
    A.tube([x,y,.834],[x,y,.881],.016,milk,milk,6);
  }
}

function fittings(F,[id,a,b,c,d,h],cut) {
  const A=F.at(a,c);
  const w=b-a,depth=d-c;
  switch(id){
    case "drinks":
      chiller(F.at(a,d,0,-Math.PI/2),depth,h,4,3);
      break;
    case "cold":chiller(A,w,h,1,6);break;
    case "lunch":
      A.box(0,w,.274,.652,.039,h,ink);
      A.box(.008,w-.008,.005,.301,.039,.417,silver);
      for(let i=0;i<5;i++){
        const z=.423+i*.277;
        A.box(.012,w-.011,.028,.41,z,z+.027,trim);
        packetsOn(A,w-.016,.047,z+.027,.119,3+2*i,5);
      }
      for(let i=0;i<=2;i++){
        const x=i*w/2;
        A.box(x-.019,x+.019,-.013,.116,.411,h,trim);
      }
      A.box(0,w,0,.648,h-.198,h,white);
      A.box(.013,w-.013,-.017,0,h-.146,h-.062,pack(5));
      A.box(.123,w-.134,.025,.041,h,h+.363,pack(9));
      A.plane(.171,w-.189,.023,h+.111,h+.206,ink);
      break;
    case "ice":
      A.box(0,w,.041,.651,.044,.87,cool);
      A.box(.01,w-.01,.021,.04,.218,.75,white);
      A.box(.041,w-.041,.021,.634,.841,.892,ink);
      A.box(.065,w-.066,.042,.619,.891,.897,greyCap);
      A.box(0,w,.493,.644,.894,h-.213,slate);
      for(let j=0;j<3;j++){
        A.box(0,w,.309,.518,.919+j*.294,.935+j*.294,white);
        packetsOn(A,w,.356,.935+j*.294,.133,j*3,7);
      }
      for(const x of [0,w/2,w])A.box(x-.023,x+.023,.255,.349,.891,h-.173,trim);
      A.box(0,w,.242,.668,h-.219,h,white);
      break;
    case "counter":checkouts(F,a,b,c,d,h,cut);break;
    case "island":island(A,w,depth,cut);break;
    case "water":wireCart(A,w,depth,h);break;
    case "bags":endDisplay(A,w);break;
    case "front":{
      const len=w-.349;
      rackAisle(A,len,h);
      rackAisle(F.at(a+len,d,0,Math.PI),len,h);
      lattice(F.at(a,d,0,-Math.PI/2),depth,h);
      drinksCage(A,w,depth,h);
      break;
    }
    case "window":windowRack(F.at(b,d,0,Math.PI),w,depth,h);break;
    case "sink":
      A.turn(.164,.193,[[.574,.064],[.703,.163,cool],[h,.171,white]],12,milk);
      A.tube([.169,.174,.084],[.169,.174,.762],.018,trim,null,7);
      A.tube([.048,.247,h],[.048,.247,h+.154],.016,silver,null,7);
      A.tube([.048,.247,h+.154],[.169,.215,h+.146],.014,trim,trim,7);
      A.box(.008,.118,.005,.346,1.055,1.083,white);
      for(const z of [.093,.437]){
        for(const x of [.397,.578]){
          const p=t=>[x+.087*Math.cos(t),.139+.087*Math.sin(t),z];
          if(z<.1)A.tube([x,.139,z-.04],[x,.139,z],.087,ink,black,10);
          for(let k=0;k<12;k++)A.tube(p(k*Math.PI/6),p((k+1)*Math.PI/6),.004,trim,null,5);
        }
      }
      for(const x of [.314,.482,.661])A.tube([x,.141,.057],[x,.141,.441],.006,trim,null,5);
      break;
  }
}
// The notice and the lever travel with the east leaf. The frame, closer
// and paper are visible from both sides in IMG_1375 250.733 and 253.300.
export function storeDoor(solid,glass,point,beam,normal,s0,s1,z0,z1){
  const pane=[.794,.81,.797,1],trim=[.732,.712,.682,.5],edge=[.509,.507,.486,.5];
  const A=point(s0+.052,0),B=point(s1-.066,0);
  glass.quad([[A,z0+.074],[B,z0+.074],[B,z1-.087],[A,z1-.087]],[...normal,0],pane);
  beam(s0,s0+.052,z0,z1,0,.052,trim);
  beam(s1-.067,s1,z0,z1,0,.052,trim);
  beam(s0,s1,z0,z0+.075,0,.052,trim);
  beam(s0,s1,z1-.089,z1,0,.052,trim);
  const x=(s0+s1)*.5;
  beam(s0+.052,s0+.331,z1-.083,z1-.019,-.052,.077,edge);
  beam(s0+.129,s0+.412,z1-.019,z1-.008,-.083,.019,edge);
  for(const k of [-1,1]){
    beam(s1-.068,s1-.039,z0+.984,z0+1.018,k*.046,.084,edge);
    beam(s1-.183,s1-.041,z0+.99,z0+1.012,k*.086,.027,trim);
    for(const z of [1.087,1.59])beam(s1-.07,s1-.035,z0+z-.017,z0+z+.017,k*.033,.018,edge);
  }
  const paper=[.909,.887,.818,.5],ink=[.519,.248,.213,.5];
  beam(x-.181,x+.181,z0+1.748,z0+2.041,0,.009,paper);
  // Shallow strokes printed through the paper. The 10:00–17:30
  // inscription records the hours on the shoot, not an operating rule.
  const stroke=(l,r,b,t)=>{
    for(const k of [-1,1]){
      const pts=[[l,b],[r,b],[r,t],[l,t]].map(([u,h])=>[point(x-u,k*.008),z0+h]);
      solid.quad(pts,normal.map(v=>v*k).concat(0),ink);
    }
  };
  const strokes=[[0,1,.89,1],[.82,1,.48,1],[.82,1,0,.51],[0,1,0,.105],
    [0,.18,0,.51],[0,.18,.48,1],[0,1,.457,.556]];
  const active={0:[0,1,2,3,4,5],1:[1,2],3:[0,1,2,3,6],7:[0,1,2]};
  let u=-.166;
  for(const ch of "10:00-17:30"){
    if(ch===":"){
      for(const h of [1.851,1.877])stroke(u+.003,u+.01,h,h+.007);
      u+=.018;
    }else if(ch==="-"){
      stroke(u+.002,u+.032,1.862,1.867);u+=.039;
    }else{
      for(const i of active[ch]){
        const [l,r,b,t]=strokes[i];
        stroke(u+.026*l,u+.026*r,1.835+.055*b,1.835+.055*t);
      }
      u+=.032;
    }
  }
}

export function storeFixtures(F,cut){
  shell(F,cut);
  doorway(F);
  for(const item of racks)fittings(F,item,cut);
}
