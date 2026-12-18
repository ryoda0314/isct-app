import { castor } from "./campus3dTokyuFoyer.js";
import { rotateFrom } from "./campus3dTokyuIllustration.js";

const black="#2b262b", slate="#4d464a", edge="#bcb3b6", maple="timber:#d5b599", oak="timber:#ceac7f";
const white="#f6f2e8", red="#b13932", kraft="#9c714a", stone="#d3c4ad";
const pi=Math.PI;
function rim(m,x,y,z,w,d,r){
  return [[-w/2+r,-d/2],[w/2-r,-d/2],[w/2,-d/2+r],[w/2,d/2-r],
    [w/2-r,d/2],[-w/2+r,d/2],[-w/2,d/2-r],[-w/2,-d/2+r]]
    .map(([a,b])=>[x+a,y+b,z]);
}
function octagon(m,x,y,w,d,level) {
  const shape=(z,pad=0)=>rim(m,x,y,z,w-pad*2,d-pad*2,.109-pad*.44);
  const pipe=(z,h,pad,tone)=>m.loft([shape(z,pad),shape(z+h,pad)],tone);
  pipe(.012,.069,.088,black);
  pipe(.063,level-.13,.041,maple);
  pipe(level-.079,.021,.017,"#7e6c6d");
  pipe(level-.062,.057,.004,edge);
  pipe(level-.021,.018,.009,"#e3dbd9");
  pipe(level-.005,.006,.019,slate);
  const p=shape(level-.069),r=shape(level+.003),q=shape(level+.071,.01);
  for(let i=0;i<8;i++){
    const k=(i+1)%8;
    m.face([r[i],r[k],q[k],q[i]],"clear");
    m.tube([q[i],q[k]],.0021,"#babec2",4);
    if(i%2){
      m.face([p[i],p[k],r[k],r[i]],black);
      if(m.detail){
        m.tube([p[i],p[k]],.012,black,6);
        m.tube([r[i],r[k]],.004,"#d1beb8",5);
      }
    }
  }
  for (const s of [-1,1]){
    for(let j=.42;j<w-.1;j+=.42)
      m.box(x-w*.5+j,y+s*(d/2-.041),.081,.003,.003,level-.158,"#b4957c");
    for(let j=.467;j<d-.17;j+=.467)
      m.box(x+s*(w/2-.04),y-d*.5+j,.076,.003,.004,level-.155,"#bb9d83");
  }
}
function tray(m,x,y,z,w,d){
  m.box(x,y,z-.052,w,d,.033,"#aba1a3");
  m.box(x,y,z-.019,w-.009,d-.011,.019,slate);
  for(const s of [-1,1]) {
    m.box(x,y+s*d/2,z-.038,w,.023,.032,edge);
    m.box(x,y+s*d/2,z-.009,w-.007,.008,.066,"clear");
    m.box(x,y+s*(d/2-.061),z-.067,w-.04,.043,.015,"lit:#fff8e6");
  }
}
function pop(m,x,y,z,h,number,large=false){
  const w=large?.196:.142,cardH=large?.142:.071;
  m.turned(x,y,[[z,.006],[z+h,.005]],black,6);
  m.box(x,y,z+h-.021,.024,.026,.025,black);
  m.box(x,y,z+h,w,.009,cardH,white);
  m.box(x,y-.006,z+h+cardH*.712,w,.004,cardH*.224,large?"#e5ba5a":"#db9c86");
  m.box(x-w*.243,y-.007,z+h+cardH*.424,w*.31,.004,cardH*.106,stone);
  if (m.detail){
    m.text(number,x+.174*w,y-.012,z+h+.141*cardH,.425*w,cardH*.318,red,0);
    if(large)m.text("SALE",x-.174*w,y-.011,z+h+cardH*.763,w*.439,cardH*.118,"#913625",0);
  }
}
function wireBowl(m,x,y,z,r) {
  m.turned(x,y,[[z+.012,r*.72],[z+.098,r],[z+.122,r],[z+.126,r*.971],[z+.09,r*.931]],"#745040",m.detail?16:10);
  m.turned(x,y,[[z+.111,r],[z+.129,r*1.016]],"#bb9670",m.detail?16:10);
  if (!m.detail)return;
  for(let i=0;i<32;i++){
    const a=i*pi/16;
    m.tube([[x+r*.742*Math.cos(a),y+r*.742*Math.sin(a),z+.013],
      [x+r*Math.cos(a),y+r*Math.sin(a),z+.112]],.007,"#93725a",4);
  }
}
// The long case carries full length leeks, a waist-high step and a short
// top tier. The back face, seen at 201–203 s, ends with trays of mushrooms.
function vegetableStand(m) {
  octagon(m,0,0,3.668,1.82,.414);
  const slope=.375/.676;
  m.box(0,.034,.42,3.134,.252,.676,stone);
  for(const s of [-1,1]) {
    const k=m.v.length;
    const a=-.855,z=.419;
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.81,b=i===0?"#41433a":"#322e34",lo=x-.401,hi=x+.401;
      m.face([[lo,a,z],[hi,a,z],[hi,a+.676,z+.375],[lo,a+.676,z+.375]],b,[0,-1,1]);
      for(const t of [lo,hi]) {
        m.face([[t,a,z],[t,a+.676,z],[t,a+.676,z+.373]],black);
        m.face([[t,a,z],[t,a+.676,z+.373],[t,a+.676,z+.467],[t,a,z+.07]],"clear");
      }
      if (m.detail) for(let j=0;j<26;j++) {
        const u=lo+.024+.03*j;
        m.tube([[u,a,z+.001],[u,a+.676,z+slope*.676]],.0028,"#746f66",4);
      }
    }
    if (s<0) {
      pop(m,-1.031,-.541,.58,.259,"198",true);
      pop(m,.872,-.573,.548,.241,"199",true);
    } else pop(m,1.494,-.664,.529,.245,"149",true);
    rotateFrom(m,k,s>0?pi:0);
  }
  for (let j=-1;j<=1;j++){
    const x=j*.993;
    m.box(x,0,.719,.027,.141,.451,edge);
    m.box(x,0,.887,.031,.763,.024,"#82817e");
    m.box(x,0,1.121,.031,.524,.027,edge);
  }
  tray(m,0,0,.964,3.063,.806);
  tray(m,0,0,1.191,2.987,.604);
  // Tall price stand at the outside corner; the two white cards turn
  // with the edge of the case, above the small bags of aubergines.
  pop(m,1.49,-.713,.422,.414,"159");
  const k=m.v.length;
  pop(m,0,0,.421,.468,"399");
  rotateFrom(m,k,pi/2,1.706,-.394);
}
function pedestal(m,x,y){
  m.box(x,y,.007,.565,.385,.345,black);
  m.box(x,y,.345,.573,.406,.064,"#393435");
  m.box(x,y,.406,.552,.392,.025,"#514542");
  m.box(x,y,.425,.561,.387,.027,kraft);
  for(const s of [-1,1]){
    m.box(x,y+s*.184,.435,.554,.016,.093,"#b4935c");
    m.box(x,y+s*.182,.508,.574,.021,.021,"#e8cf8b");
    m.box(x+s*.276,y,.431,.015,.382,.088,"#bb9263");
    if (m.detail) for(let i=-9;i<=9;i++)
      m.box(x+i*.028,y+s*.192,.451,.004,.005,.06,"#cda86c");
  }
}

function rootStand(m) {
  // Looking along +U: the twin pedestals are separate, with an open
  // gap below the pale wooden table. A second, low base faces the return.
  for(const s of [-1,1]){
    pedestal(m,.476*s,-1.39);
    for(const j of [-1,1]){
      const x=s*.848,y=-.705+.42*j;
      castor(m,x,y);
      m.box(x,y,.082,.062,.059,.615,oak);
      m.box(x*.974,y,.096,.044,.041,.037,nickel);
    }
    m.box(s*.859,-.703,.51,.061,.926,.144,oak);
    m.box(s*.854,-.633,.023,.036,.733,.035,oak);
    m.box(s*.848,-.414,.669,.025,.041,.471,edge);
    m.box(s*.79,.344,.431,.027,.042,.715,edge);
    for(const [y,z,d] of [[-.454,.848,.586],[-.402,1.062,.427],[.431,.856,.541],[.381,1.096,.426]])
      m.box(s*(y>0?.787:.848),y,z,.032,d,.029,edge);
    m.box(s*.839,-.063,.692,.021,.738,.031,"#86674c");
  }
  m.box(0,-.704,.57,1.754,1.01,.082,"#7d5b3f");
  m.box(0,-1.134,.536,1.772,.084,.152,oak);
  m.box(0,-.707,.651,1.684,.837,.018,"#be9563");
  m.box(0,-.079,.242,1.727,.069,1.094,"timber:#e2c18d");
  tray(m,0,-.479,.929,1.761,.57);
  tray(m,0,-.391,1.141,1.751,.431);
  octagon(m,0,.798,1.79,1.607,.437);
  tray(m,0,.43,.936,1.686,.526);
  tray(m,0,.39,1.175,1.639,.413);
  m.box(0,.31,.466,1.528,.396,.411,oak);
  m.box(0,.222,.923,1.506,.156,.206,"#927b66");
  m.box(0,.155,.871,1.548,.127,.068,oak);
  m.box(0,.273,1.095,1.612,.035,.029,oak);
  m.box(0,-.191,.702,1.624,.249,.155,oak);
  for(const x of [-.598,.581])for(const y of [.867,1.305])
    wireBowl(m,x,y,.441,.248);
  m.turned(.565,.895,[[.468,.149],[.644,.195]],black,9);
  wireBowl(m,.565,.895,.626,.265);
  for(const x of [-.516,.582])pop(m,x,-1.29,.438,.169,x>0?"198":"298");
  const k=m.v.length;
  pop(m,-.071,-.905,.469,.286,"198",true);
  pop(m,-.734,-.418,.618,.147,"99");
  rotateFrom(m,k,pi);
}
const nickel="#958f86";
function rootBag(m){
  for (let i=0;i<3;i++){
    const a=i*2.094;
    const x=.229*Math.cos(a),y=.197*Math.sin(a),z=.292+.06*Math.cos(i*4.28);
    m.oval(x,y,z,.238,.244,.205,i?1:2,m.detail?10:6,m.detail?6:4);
    m.turned(x,y,[[z+.151,.073],[z+.246,.026]],"#ab6d31",6);
    if(m.detail) for(let k=0;k<6;k++) {
      const c=Math.cos(k*pi/3),s=Math.sin(k*pi/3);
      m.tube([[x+.19*c,y+.19*s,z-.112],[x+.237*c,y+.236*s,z],
        [x+.153*c,y+.154*s,z+.147],[x+.081*c,y+.081*s,z+.198]],.006,"#c38d4e",3);
    }
  }
  if(m.detail) {
    m.loft([m.ring(0,0,.03,.26,.311,8),m.ring(0,0,.275,.486,.46,8),
      m.ring(0,0,.492,.466,.419,8),m.ring(.031,-.041,.738,.121,.146,8),
      m.ring(.049,-.019,.971,.35,.329,8)],"clear");
    m.box(.02,-.002,.728,.229,.291,.035,"#b89328");
    m.box(-.012,-.447,.238,.283,.015,.157,white);
    m.box(-.033,-.456,.302,.199,.008,.034,"#bb7243");
  }
}
export const greenTableModels={
  vegetableStand:{size:[3.668,1.82,1.4],draw:vegetableStand},
  rootStand:{size:[1.79,3.201,1.35],draw:rootStand},
  onionBag:{size:[1,1,1],draw:rootBag}
};

const colors={
  onion:["#d69858","#e5b673"],yellow:["#dea74c","#f8d076"],
  white:["#dad28c","#f3f3da"],leek:["#558d47","#9cc477"],bag:["#98694b","#c78c6b"],
  dark:["#694868","#422c49"],orange:["#f89233","#de6b16"],head:["#bbcc89","#e1e6b2"],
  brown:["#8a6646","#eadcc2"]
};
export function arrangeGreenTable({L,D,z0,H,it,put,tag,random,seed}){
  const root=it.stock==="roots",unit=root?"rootStand":"vegetableStand";
  const [w,d,h]=greenTableModels[unit].size,sx=L/w,sy=D/d,sz=H/h;
  const U=x=>L*.5+x*sx,V=y=>D*.5+y*sy,Z=z=>z0+z*sz;
  let n=seed;
  const rand=()=>random(n+=199);
  function piece(model,x,y,z,size,tint,yaw=0,hidden=false,scatter=.079) {
    const [a,b,c]=size,j=(rand()-.5)*scatter;
    put(model,U(x+j*.079),V(y+j*.04),Z(z),a*sx,b*sy,c*sz,
      yaw+j,tint,1.083+.128*rand(),hidden);
  }
  put("tokyu/"+unit,L/2,D/2,z0,L,D,H,0,[white,black],1.165);
  function ticket(x,y,z,sign,i){
    tag(U(x),V(y),Z(z),sign>0?pi:0,seed+i,.113,.053);
  }
  if (!root) {
    // Wall side. A bundle of leeks runs almost the whole distance up
    // the sloping deck. On the far side the packs face the inner aisle.
    for(let i=0;i<25;i++) {
      const x=(i-12)*.128;
      const a=.284+rand()*.047;
      if(i>7&&i<20) {
        const length=.535+rand()*.127;
        piece("tokyu/tilt/leek",x,-.855+a,.423+.555*a,[.128,length,.118+.032*rand()],colors.leek);
      } else {
        for(let j=0;j<3;j++) {
          const u=.11+j*.197;
          if (i>19) {
            piece("tokyu/tilt/eggplants",x,-.855+u,.423+.555*u,[.139,.216,.207],colors.dark,0,false,.17);
          } else if(i%3!==2) {
            const b=Math.floor(i/3)*.381+(i%3)*.187+.031-1.517;
            piece("tokyu/tilt/cabbage",b,-.855+u,.421+.555*u,[.184,.213,.191],
              i%2===1?colors.white:colors.head,0,false,.272);
          }
        }
      }
    }
    for(const s of [-1,1]) {
      for(let j=0;j<17;j++){
        const x=(j-8)*.173;
        const side=s>0?pi:0;
        const leek=j>7&&j<15&&s<0;
        const kind=leek?"leek":j>10&&s<0?"tokyu/cucumber":j<6?"cabbage":"mushrooms";
        piece(kind,x,s*.279,.966,[.163,.217,.176],leek?colors.leek:j<6?colors.head:colors.brown,side);
        const tall=j>10 && s<0;
        const name=tall?"tokyu/scallions":s<0&&j<8?"tokyu/sweetBag":j%3?"greens":"mushrooms";
        const c=tall?colors.leek:s<0&&j<8?colors.orange:j%3?colors.leek:colors.brown;
        piece(name,x,s*.147,1.193,[.157,.207,tall?.38:.224],c,side);
        if(j%3===0){
          ticket(x,s*.411,.92,s,j);
          ticket(x,s*.316,1.145,s,j+7);
        }
      }
      for(let i=0;i<7;i++) {
        const y=(i-3)*.208;
        if(i<3)piece("tokyu/eggplants",s*1.711,y,.42,[.211,.193,.198],colors.dark,s*pi/2);
        else piece(s>0?"mushrooms":"leek",s*1.656,y,.422,[.201,.338,.125],
          s>0?colors.brown:colors.leek,s*pi/2);
      }
    }
    for(let j=0;j<3;j++)for(let i=0;i<19;i++) {
      const x=(i-9)*.166,u=.111+.202*j;
      if(i<4&&j>0&&i%3)continue;
      piece(i<4?"tokyu/tilt/mushrooms":"tokyu/tilt/greens",x,.855-u,.421+u*.555,
        [.157,.208,.144],i<4?colors.brown:colors.white,pi);
    }
    return;
  }
  // Two low black pedestals carry bags and loose carrots. The taller
  // wooden table is visible through the gap between them.
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    piece("mushrooms",-.648+i*.173,-1.497+j*.186,.454,[.173,.169,.157],colors.brown);
    piece("carrots",.317+i*.127,-1.453+j*.156,.459,[.131,.168,.149],colors.orange);
  }
  for(let t=0;t<3;t++) {
    const y=[-1.023,-.631,-.492][t],z=[.673,.932,1.143][t];
    for(let i=0;i<10;i++){
      const x=(i-4.5)*.16;
      for(let j=0;j<2;j++) {
        const kind=t===2?"tokyu/sweetBag":i<5?"mushrooms":"tokyu/onionBag";
        piece(kind,x,y+j*.161,z,[.159,.156,t===2?.264:.179],t===2?colors.bag:i<5?colors.brown:colors.onion,0,j===1);
      }
      if(i%3===1)ticket(x,y-.102,z-.045,-1,t*11+i);
    }
  }
  for(let i=0;i<8;i++) {
    const x=(i-3.5)*.195;
    piece("tokyu/onionBag",x,.404,1.177,[.184,.187,.251],colors.onion,pi);
    piece(i%2?"cabbage":"greens",x,.501,.942,[.191,.219,.19],colors.head,pi);
    if(i%3===1) {
      ticket(x,.707,.891,1,i+17);
      ticket(x,.613,1.13,1,i);
    }
  }
  for(const side of [-1,1]) {
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const a=side*.586+(i-1.5)*.103, y=.727+.207*j;
      if (side>0&&j<2)continue;
      piece("tokyu/onion",a,y,.554,[.113,.115,.113],i<2?colors.onion:colors.yellow,pi,false,.362);
    }
    for(let j=0;j<5;j++)for(let i=0;i<3;i++){
      const y=.657+.177*j;
      piece("tokyu/onion",side*(.688+.058*i),y,.496+.082*i,[.108,.113,.109],colors.yellow,pi/2*side);
    }
    for(let j=0;j<3;j++)for(let i=0;i<2;i++){
      const x=side*.551+(i-.5)*.195,y=.796+.248*j;
      piece("tokyu/onionBag",x,y,side===1&&j<2?.716:.621,[.212,.223,.259],colors.onion,pi,false,.58);
    }
  }
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    const x=(i-1.5)*.169,y=.738+j*.204;
    piece("tokyu/onionBag",x,y,.442,[.189,.205,.259],i%2?colors.brown:colors.onion,pi,false,.418);
    if((i+j)%3)piece("tokyu/onionBag",x+.031,y+.023,.587,[.184,.195,.247],colors.onion,pi,false,.629);
  }
}
