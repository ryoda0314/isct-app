// The five individual seats are separated by short gaps at their
// seams. Build rounded covers in the radial plane, including the exposed
// end caps, instead of bending a rectangular mesh around a single curve.
import { paint, ASH, BOARD, FELT, plazaSpace } from "./campus3dTakiSpace.js";
import { white, steel, rubber, rounded, runTube, bentBack } from "./campus3dTakiJoinery.js";
import { cloud } from "./campus3dTakiGlobalPlan.js";
import { centerOf } from "./campus3dTakiLayout.js";
import { wovenRed } from "./campus3dTakiChairs.js";
import { pad } from "./campus3dTakiLounge.js";

const pi=Math.PI;
const fabric=paint(0xb3b2ad,FELT),seat=paint(0xb9b8b5,FELT);
const mist=paint(0xadaeb6,FELT),edge=paint(0xa4a3a2,FELT),seam=paint(0x9c9ca1,FELT);
const pebble=paint(0xa7a7af,FELT),birch=paint(0xd5bc8a,ASH),maple=paint(0xe4c993,BOARD);
const clay=paint(0xc2a174,BOARD),light=paint(0xe1e0da),casework=paint(0xeae4d6,BOARD);
const ebony=paint(0x413e41,ASH),frame=paint(0x423e3b,BOARD),dark=paint(0x39383a,FELT);
const ink=paint(0x332f2e),label=paint(0xf7f3e6);
const R=cloud.radius;

// The covers have a nearly vertical skirt, a seam under the crown,
// a soft upper edge and a short return at each end. Use smooth normals
// around the plan arc. A flat support is recessed underneath.
function cover(g,from,to,h,cloth) {
  const profile=(k)=>[
    [from+.019+k,.024+k],[from+.006+k,.032+k],[from+k,.057+k],[from+k,h-.056-k],
    [from+.003+k,h-.032-k],[from+.008+k,h-.029-k],[from+.012+k,h-.016-k],
    [from+.025+k,h-.006-k],[from+.062+k,h-.001-k],[(from+to)*.5,h-k],
    [to-.059-k,h-.002-k],[to-.03-k,h-.006-k],[to-.015-k,h-.014-k],
    [to-.007-k,h-.025-k],[to-.006-k,h-.029-k],[to-.002-k,h-.036-k],
    [to-k,h-.057-k],[to-k,.055+k],[to-.004-k,.036+k],[to-.016-k,.024+k]
  ];
  const ring=(a,k,t)=>{
    const c=Math.cos(a),s=Math.sin(a);
    return profile(k).map(([d,z])=>{
      const r=R-d;
      return g.pt([s*r+c*t,-c*r+s*t,z]);
    });
  };
  const border=cloud.half-.027;
  const stations=[[-border,.019,-.017],[-border,.005,-.013],[-border,0,0]];
  for(let j=1;j<=11;j++)stations.push([border*(2*j/11-1),0,0]);
  stations.push([border,.005,.013],[border,.019,.017]);
  const shape=profile(0);
  const normal=(a,k,lean)=>{
    const [x,y]=shape[k],[u,v]=shape[(k+1)%shape.length],r=Math.hypot(v-y,u-x);
    const c=Math.cos(a),s=Math.sin(a),f=Math.cos(lean),b=Math.sin(lean);
    return g.world([s*f*(v-y)/r+c*b,-c*f*(v-y)/r+s*b,f*(u-x)/r]);
  };
  let prev;
  for(let j=0;j<stations.length;j++){
    const [a,k,t]=stations[j],loop=ring(a,k,t);
    if(prev)for(let m=0;m<loop.length;m++){
      const next=(m+1)%loop.length;
      const lean=j===1?-1.34:j===2?-.365:j===14?.365:j===15?1.34:0;
      const col=m===4 || m===13?edge:cloth;
      const left=normal(stations[j-1][0],m,lean),right=normal(a,m,lean);
      g.m.vert(...prev[m],left,col);g.m.vert(...loop[m],right,col);g.m.vert(...loop[next],right,col);
      g.m.vert(...prev[m],left,col);g.m.vert(...loop[next],right,col);g.m.vert(...prev[next],left,col);
    }
    if(j===0 || j===stations.length-1){
      const sign=j===0?-1:1,n=g.world([sign*Math.cos(a),sign*Math.sin(a),0]);
      const d=R-(from+to)*.5;
      const p=g.pt([d*Math.sin(a)+t*Math.cos(a),-d*Math.cos(a)+t*Math.sin(a),h*.54]);
      for(let m=0;m<loop.length;m++){
        g.m.vert(...p,n,cloth);g.m.vert(...loop[m],n,cloth);
        g.m.vert(...loop[(m+1)%loop.length],n,cloth);
      }
    }
    prev=loop;
  }
}

function feet(g){
  for(const x of [-.29,.29])for(const r of [R-.084,R-.61]){
    const y=-r*Math.cos(x),u=r*Math.sin(x);
    g.tube([u,y,.001],[u,y,.044],.029,rubber,null,6);
  }
}

function roundSeat(g,h,r){
  g.turn(0,0,[[.002,r-.09],[.021,r-.083,rubber],[.021,r-.019,edge],
    [.028,r-.008,pebble],[.052,r-.002,mist],[h-.062,r,mist],
    [h-.038,r-.002,mist],[h-.034,r-.004,seam],[h-.019,r-.009,mist],
    [h-.008,r-.022,mist],[h-.002,r-.051,mist],[h,r*.77,mist]],40,mist);
  for(let k=0;k<4;k++) {
    const a=k*pi/2-.32;
    const u=(r+.001)*Math.sin(a),v=-(r+.001)*Math.cos(a);
    g.tube([u,v,.052],[u,v,h-.049],.0017,seam,null,4);
  }
}

// The small round pictograms are attached to the fabric. An enamel
// rim surrounds a simple crossed out glass and cup, with no image.
export function medallion(g,u,y,h,r,flat=false) {
  const p=g.at(u,y,h);
  const pt=(x,t,d)=>[r*x,flat?r*t:-d,flat?d:r*t];
  p.tube(pt(0,0,0),pt(0,0,.005),r,label,label,24);
  p.tube(pt(0,0,.005),pt(0,0,.006),r*.87,ink,ink,24);
  p.tube(pt(0,0,.006),pt(0,0,.007),r*.78,label,label,24);
  const seg=(a,b,w,col=ink,d=.009)=>p.tube(pt(...a,d),pt(...b,d),r*w,col,null,5);
  for(const a of [-.32,.19]){
    seg([a-.096,.29],[a-.055,-.4],.033);
    seg([a+.159,.29],[a+.11,-.4],.033);
    seg([a-.045,-.388],[a+.135,-.388],.033);
    seg([a-.13,.29],[a+.194,.29],.053);
  }
  seg([.244,.286],[.287,.5],.029);seg([.287,.5],[.413,.555],.029);
  seg([-.591,-.585],[.591,.585],.096,label,.014);
  seg([-.592,-.585],[.591,.585],.068,ink,.018);
}

export function cloudSeat(M,it,z0) {
  if(it.style==="cloudArc"){
    const {o,a}=it.bend,g=plazaSpace(M.m,z0,o,a);
    feet(g);
    cover(g,0,.225,cloud.height,fabric);
    cover(g,.22,cloud.depth,cloud.top,seat);
    if(it.variant===-2 || it.variant===1)medallion(g,.051,-R-.002,.344,.092);
    return true;
  }
  if(it.style==="cloudDisc"){
    const g=plazaSpace(M.m,z0,centerOf(it));
    roundSeat(g,it.z1-it.z0,it.sitting.radius);
    if(!it.variant)medallion(g,.32,.135,.405,.096,true);
    return true;
  }
  return false;
}

function loungeSofa(g,h) {
  for(const x of [-.56,.56])for(const y of [-.276,.251])
    g.tube([x,y,.001],[x,y,.045],.028,rubber,null,6);
  pad(g.at(0,-.255),cloud.width,.224,.044,.024+(h-.024)/2,h-.024,fabric);
  pad(g.at(0,.11),cloud.width,.515,.047,.212,.376,seat);
  medallion(g,.12,-.369,.337,.092);
}

function wallCushion(g){
  for(const x of [-.529,.529])for(const y of [-.278,.256]){
    g.tube([x,y,.002],[x,y,.277],.017,steel);
  }
  for(const y of [-.23,.231])g.box(-.629,.629,y-.024,y+.024,.191,.242,light);
  g.box(-.743,.743,-.35,.353,.234,.263,casework);
  pad(g.at(0,.075),1.264,.55,.039,.336,.146,pebble,-.032);
  pad(g.at(0,-.251),1.261,.147,.035,.494,.439,pebble,.117);
}

// One C-shaped bent tube under a plywood top. The side towards the
// bench is open so the foot can slide underneath it (1087, 7.56 s).
function laptopStand(g,h){
  const p=[[-.192,.139,.014],[-.212,.158,.021],[-.222,.169,.043],[-.222,.169,h-.094],
    [-.222,.158,h-.063],[-.222,.133,h-.047],[-.222,.101,h-.044],[-.222,-.175,h-.044]];
  for(const s of [-1,1]){
    runTube(g,p.map(([x,y,z])=>[x*s,y,z]),.0136,white,6);
    g.box(.202*s-.018,.202*s+.018,-.128,.111,h-.04,h-.027,light);
  }
  runTube(g,[[-.192,.139,.014],[-.202,-.151,.014],[-.191,-.177,.014],[-.169,-.19,.014],
    [.169,-.19,.014],[.191,-.177,.014],[.202,-.151,.014],[.192,.139,.014]],.0136,white,6);
  rounded(g,.527,.409,.041,h-.032,.022,maple,clay,4);
  rounded(g,.523,.405,.04,h-.01,.008,maple,maple,4);
  rounded(g,.515,.392,.036,h-.002,.002,maple,maple);
}

function helpChair(g){
  for(const s of [-1,1]){
    g.tube([s*.172,-.201,.005],[s*.167,-.196,.755],.02,ebony,frame);
    g.tube([s*.196,.189,.004],[s*.181,.156,.425],.019,ebony);
    g.box(s*.174-.012,s*.174+.012,-.177,.181,.339,.408,ebony);
    g.box(-.168,.168,.158*s-.013,.158*s+.013,.36,.403,frame);
  }
  rounded(g,.443,.423,.052,.385,.033,frame,ebony,3);
  pad(g,.433,.42,.058,.42,.038,dark);
  bentBack(g.at(0,.248),[[0,.682],[.002,.764],[.012,.779],[.022,.777],[.027,.766],[.027,.686]],
    .452,.504,ebony,10);
}

function stacked(g,h,it){
  it.layers.forEach((v,j)=>{
    const t=.438+j*.049,top=paint(v,v===0xdbc496?BOARD:undefined);
    const p=g.at(0,0,0,j*.587);
    p.turn(0,0,[[t-.027,.152],[t-.024,.158,birch],[t-.004,.158,birch],
      [t,.154,top]],18,top);
    for(let k=0;k<3;k++){
      const q=p.at(0,0,0,k*2*pi/3),y=.178;
      q.box(-.021,.021,y-.013,y+.013,t-.435,t-.079,birch);
      q.box(-.021,.021,.045,.133,t-.049,t-.027,maple);
      // Offset the bend outside the seat below. Three rotated sets
      // of legs nest in the open sectors between the lower legs.
      const bend=[[.126,.038],[.14,.039],[.155,.042],[.167,.049],[.175,.06],[y,.078]];
      for(let l=1;l<bend.length;l++){
        const [a,b]=bend[l-1],[c,d]=bend[l];
        const n=Math.hypot(d-b,c-a),u=(d-b)/n,v=(c-a)/n;
        const side=(p,s,x)=>[x,p[0]+s*u*.012,t-p[1]+s*v*.012];
        const P=(s,x)=>side(bend[l-1],s,x),Q=(s,x)=>side(bend[l],s,x);
        for(const s of [-1,1]){
          q.face(P(s,-.021),P(s,.021),Q(s,.021),Q(s,-.021),[0,s*u,s*v],birch);
          q.face(P(1,s*.021),P(-1,s*.021),Q(-1,s*.021),Q(1,s*.021),[s,0,0],birch);
        }
      }
      q.box(-.02,.02,y-.013,y+.013,t-.437,t-.432,rubber);
    }
  });
}
export const cloudFittings={loungeSofa,wallCushion,laptopStand,helpChair,mintStool:stacked,
  loungeStack:stacked,loungeWeave:wovenRed};
