// Two movable monitors beside the B2 pillars. The frame on the south
// cart catches the white movable wall. From the opposite side only
// the rear grille and bracket extend beyond the column (1462 92.23).
import { ALLOY, LCD, paint } from "./campus3dTakiSpace.js";
import { rounded, rubber, runTube, steel, white } from "./campus3dTakiJoinery.js";
import { printPanel, printTop } from "./campus3dTakiPrints.js";

const bezel=paint(0x111115),inside=paint(0x07070a),caseTone=paint(0x242528);
const slot=paint(0x08090b),flat=paint(0x424143),cart=paint(0x373638);
const upright=paint(0x74716c,ALLOY),bracket=paint(0x36363a,ALLOY),tire=paint(0x18181a);
const plug=paint(0x1c1c1e),darkScreen=paint(0x101114,LCD);
const tag=paint(0x142e55),paper=paint(0xf7f7ef);

function eventTV(g,h,it) {
  const w=it.width/2;
  g.box(-w,w,-.025,.009,.001,h,bezel);
  g.box(.191,w-.052,-.028,-.022,.003,.019,inside);
  g.plane(-w+.012,w-.012,-.028,.019,h-.011,darkScreen);
  g.box(w-.081,w-.068,-.029,-.027,.004,.007,paint(0x862421));
  g.box(-w+.017,w-.017,.007,.024,.014,h-.014,caseTone);
  g.box(-w+.061,w-.061,.023,.038,.106,h-.097,bezel);
  g.box(-w+.131,w-.131,.037,.057,.188,h-.152,caseTone);
  for(const s of [-1,1]){
    const x=s*.213;
    g.box(x-.039,x+.039,.052,.098,.158,h-.146,bracket);
    g.box(x-.016,x+.016,.096,.123,.238,h-.265,cart);
    for(const z of [.2,h-.171]){
      g.tube([x,.096,z],[x,.104,z],.008,slot,steel,7);
    }
    const a=s*.502;
    for(let j=0;j<13;j++){
      const u=a+(j-6)*.018;
      g.box(u-.004,u+.004,.035,.041,.14,.184,slot);
    }
    for(let i=0;i<3;i++){
      const z=.231+i*.016;
      g.box(s*.43-.052,s*.43+.052,.056,.059,z,z+.009,slot);
    }
  }
  for(let i=0;i<5;i++){
    const z=h-.092+.009*i;
    g.box(-w+.057,w-.057,.024,.026,z,z+.004,slot);
  }
  g.box(-.33,.33,.113,.139,.314,h-.322,rubber);
  g.box(-.138,.138,.129,.228,.02,.493,cart);
  g.box(-.081,.081,.205,.238,.393,.56,bracket);
  g.box(.337,.48,.057,.061,.30,.353,flat);
  g.box(.377,.48,.061,.062,.32,.343,steel);
  g.box(.294,.399,.057,.081,.13,.21,inside);
  g.box(.291,.393,.08,.083,.135,.15,white);
  runTube(g,[[.326,.08,.16],[.32,.126,.09],[.295,.157,.033],[.235,.186,.024],
    [.167,.18,.057],[.119,.211,.128]],.006,plug,6);
}
function roller(g,x,y,a){
  const p=g.at(x,y,0,a);
  p.tube([0,0,.06],[0,0,.112],.011,bracket,null,7);
  for(const s of [-1,1]){
    const k=.019*s;
    p.tube([k-.01,.005,.048],[k+.01,.005,.048],.048,tire,cart,11);
  }
  p.tube([-.031,.005,.048],[.031,.005,.048],.013,steel,bracket,7);
  p.box(-.017,.017,-.012,.024,.052,.089,rubber);
}

function eventStand(g,h,it,M){
  for(const s of [-1,1]){
    const x=s*.466;
    roller(g,x,.329,s*.57);
    roller(g,x,-.333,s*.33+.18);
    g.box(x-.029,x+.029,-.389,.389,.104,.142,cart);
    g.box(x-.028,x+.028,-.392,-.386,.109,.137,tire);
    g.box(x-.022,x+.022,-.31,-.242,.142,.145,flat);
    const k=s*.113;
    g.box(k-.019,k+.019,.168,.268,.165,h+.287,bracket);
    g.box(k-.01,k+.01,.161,.174,.168,h+.161,upright);
    g.box(k-.022,k+.022,.173,.309,.152,.201,cart);
    g.face([k,.233,.152],[k,.367,.158],[k,.35,.204],[k,.247,.326],[s,0,0],bracket);
  }
  // The open end of the U faces the aisle. Two folded sheet metal ribs
  // carry the stem behind the display and join the caster outriggers.
  g.box(-.492,.492,-.021,.388,.127,.166,cart);
  g.face([-.482,-.099,.104],[.482,-.099,.104],[.482,-.021,.166],
    [-.482,-.021,.166],[0,-.62,.78],bracket);
  g.box(-.114,.114,.19,.232,.165,h+.259,flat);
  g.box(-.052,.052,.172,.201,.166,h+.189,upright);
  for(const z of [.259,.652,h-.022])
    g.box(-.011,.011,.169,.172,z,z+.067,slot);
  const shelf=.904;
  rounded(g.at(0,-.035),.444,.438,.012,shelf-.019,.019,cart,bracket,2);
  g.box(-.061,.061,-.081,.213,shelf-.046,shelf-.016,cart);
  for(const x of [-.131,.131])g.box(x-.021,x+.021,.087,.186,shelf-.044,shelf+.022,bracket);
  if(it.tag) {
    const side=g.at(-.218,-.037,0,-Math.PI/2);
    side.box(-.143,.151,-.01,0,.618,.897,tag);
    side.plane(-.109,.115,-.011,.734,.766,bracket);
    g.box(-.193,.065,-.26,-.256,.728,.891,paper);
    printPanel(M,g,"terminalSlip",-.189,.061,-.261,.732,.886);
  } else {
    const card=g.at(-.023,-.092,0,.036);
    card.box(-.15,.15,-.112,.112,shelf,shelf+.002,paper);
    printTop(M,card,"terminalSlip",-.149,.149,-.11,.109,shelf+.003);
  }
  // A stowed power lead, lying in a loop inside the front of the base.
  const points=[];
  for(let j=0;j<=19;j++){
    const a=j*.43;
    points.push([-.102+Math.sin(a)*.159,.074+.294*Math.cos(a),.007+.0016*j]);
  }
  points.push([.041,.112,.054],[.046,.213,.163],[.033,.233,.202]);
  runTube(g,points,.0054,tire,5);
}
export const displayFittings={eventTV,eventStand};
