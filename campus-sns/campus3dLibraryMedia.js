// Low shelves and the listening area beside the B2 well. The DVD
// station has a wire cradle under the worktop. Neither the frosted panels
// nor the headphones are screens with a photograph on them.
import { fixtureAxes, varnish, layer, nickel, glint, white, shade, dark } from "./campus3dLibraryDesks.js";
import { LINO, PLY, paint, readingGlass } from "./campus3dLibraryFinish.js";
import { avFront, avRear } from "./campus3dLibraryMediaPlan.js";
import { monitor } from "./campus3dLibraryStudios.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";

const pi=Math.PI;
const coat=paint(0x262528),lead=paint(0x18191a),ash=paint(0xa79f8f);
const metal=paint(0x6b706f),label=paint(0xf6f3e5),tab=paint(0x888580);
const caseEdge=paint(0x4d4c4a),stripe=paint(0x8b473c);
const leather=paint(0xf7f6eb,LINO),belt=paint(0xdeddd4,LINO),back=paint(0xd4ae5c,PLY);
const blue=paint(0x383c50),brown=paint(0xc09056,PLY);
const point=(g,a,b,r,c=lead)=>g.tube(a,b,r,c,null,6);

function dvdEnd(M,g,w,d,h) {
  const x=w/2,y=d/2-.004;
  g.box(-x,x,-y,y,h-.022,h,coat);
  for(const s of [-1,1]){
    const xx=(x-.011)*s;
    g.box(xx-.011,xx+.011,-y,y,0,h-.022,coat);
  }
  g.box(-x+.022,x-.022,-y+.016,y-.016,0,.076,coat);
  for(let j=0;j<4;j++){
    const base=.094+j*.272;
    g.box(-x+.021,x-.021,-y+.017,y-.017,base-.018,base,glint);
    g.box(-x+.021,x-.021,-.013,.013,base,base+.049,shade);
    const start=-x+.039;
    // Two filled rows above a sparse lower row. Box counts and
    // spine markings are representative, not a catalogue inventory.
    const count=[3,27,27,0][j];
    for(let k=0;k<count;k++){
      const a=start+k*.032,b=a+.0302,v=-y+.029+.004*Math.cos(k*7+j);
      const t=base+.243+.002*Math.cos(2*k);
      g.box(a,b,v,-.021,base,t,coat);
      g.plane(a+.006,a+.011,v-.0005,base+.061,t-.044,caseEdge);
      g.plane(a+.002,b-.002,v-.0007,base+.012,base+.051,label);
      g.plane(a+.002,b-.002,v-.0007,base+.055,base+.059,stripe);
      g.plane(a+.005,b-.005,v-.0005,t-.024,t-.022,glint);
    }
    let u=j%2?-.346:-.377;
    for(let k=0;k<16;k++){
      const b=u+.024+.029*(.5+.5*Math.sin(k*1.609+j));
      const c=k===3&&j===0?brown:k%3?blue:dark;
      g.box(u,b,.022,y-.042,base,base+.223+.021*Math.sin(k*3.79),c);
      u=b+.002;
    }
  }
  g.box(-.309,-.067,-.227,-.219,h,h+.139,tab);
  g.box(-.309,-.067,-.235,-.118,h,h+.002,glint);
  cardFace(M,g,"dvd",-.309,-.067,-.2276,h,h+.139);
  g.box(.011,.295,-.223,-.218,h,h+.203,white);
  g.box(.011,.295,-.231,-.118,h,h+.004,glint);
  for(let k=0;k<6;k++)g.plane(.045,k%3?.276:.205,-.2237,h+.048+k*.015,h+.052+k*.015,shade);
  g.plane(.027,.082,-.2237,h+.144,h+.185,ash);
}

function headphones(g) {
  // The headband hangs off the outer rail, with the lead looping
  // back into the basket. Pads face one another.
  const arc=t=>[.074*Math.cos(t),.031*Math.cos(t),.092*Math.sin(t)-.075];
  for(let j=0;j<12;j++){
    const a=j*pi/12,b=a+pi/12;
    point(g,arc(a),arc(b),.007,coat);
  }
  for(const s of [-1,1]){
    const a=s*.077,b=s*.031;
    point(g,[a,b,-.073],[a,b,-.102],.007,metal);
    g.tube([a,b,-.105],[s*.058,b,-.105],.042,coat,coat,12);
    g.tube([s*.058,b,-.105],[s*.037,b,-.105],.045,dark,lead,12);
    g.tube([a,b,-.105],[s*.078,b,-.105],.026,caseEdge,caseEdge,10);
  }
  let prev;
  for(let i=0;i<=12;i++) {
    const f=i/12,a=[-.072+.231*f,-.031+.153*f,-.117+.125*f-1.28*f*(1-f)];
    if(prev)point(g,prev,a,.0021);
    prev=a;
  }
}
function station(g) {
  g.box(-.163,.163,.089,.297,0,.034,coat);
  g.plane(-.126,.061,.0886,.016,.018,shade);
  g.plane(.126,.134,.0886,.013,.018,white);
  g.box(-.034,.034,.209,.269,.03,.214,lead);
  monitor(g.at(0,.167,.049),.513,.316,.081);
  point(g,[.114,.231,.12],[.216,.283,.016],.0033);
  point(g,[.216,.283,.016],[.329,.396,.013],.0033);
  point(g,[.329,.396,.013],[.327,.399,-.134],.0033);
  point(g,[.327,.399,-.134],[.217,.184,-.128],.0033);
  g.box(-.211,.211,.045,.173,-.131,-.081,coat);
  // Small wire tray and two laterally projecting hooks.
  for(let i=0;i<=12;i++){
    const x=-.334+i*.0557;
    point(g,[x,-.103,-.149],[x,.226,-.149],.002,metal);
    point(g,[x,-.103,-.149],[x,-.103,-.066],.002,metal);
  }
  for(const y of [-.103,.036,.178,.226])point(g,[-.339,y,-.147],[.339,y,-.147],.003,metal);
  point(g,[-.339,-.103,-.066],[.339,-.103,-.066],.003,metal);
  point(g,[.259,-.103,-.074],[.259,-.347,-.074],.0038,nickel);
  headphones(g.at(.258,-.305,-.084));
}

// The AV booth photograph shows a wire basket at the apron, a pale
// flexible conduit with dark ties and a power lead that loops back
// under the desk. Keep the coils inside the footprint of the top.
function mediaWiring(g,h) {
  const z=h-.144;
  const route=(p,r=.0026,c=lead)=>{
    for(let i=1;i<p.length;i++)point(g,p[i-1],p[i],r,c);
  };
  // A shared power strip, recessed behind the two separate wire trays.
  g.box(-.021,.302,-.043,.021,z+.009,z+.074,coat);
  g.plane(.252,.277,-.0436,z+.041,z+.06,stripe);
  for(let i=0;i<3;i++){
    const x=.022+.086*i;
    g.box(x-.019,x+.019,-.063,-.041,z+.02,z+.062,dark);
    route([[x,-.061,z+.039],[x,-.096,z+.003],[x-.034,-.108,z-.059],
      [x-.107,-.09,z-.092],[-.178+.031*i,-.029,z-.071],[-.31,.039,z+.007]]);
  }
  for(let k=0;k<2;k++){
    const points=[];
    for(let i=0;i<=18;i++){
      const t=i/18;
      points.push([-.717+.987*t,.124+.025*k+.077*Math.cos(t*2*pi),
        z+.034-t*.016-(.52+.111*k)*t*(1-t)]);
    }
    route(points,.0028);
  }
  const hose=[];
  for(let i=0;i<=22;i++){
    const t=i/22;
    hose.push([-.775+.028*t-.022*Math.sin(t*pi),.076+.023*t,z+.031-(z-.041)*t]);
  }
  for(let i=1;i<=19;i++){
    const t=i/19,a=t*.966*pi;
    hose.push([-.747+.172*(1-Math.cos(a))-.071*Math.sin(a),.099+.149*Math.sin(a),
      .014+.027*Math.exp(-14*t)]);
  }
  route(hose,.012,white);
  for(const j of [2,5,9,13,17,21,28,32,36]) {
    const a=hose[j],b=hose[j+1];
    point(g,a,a.map((q,i)=>q*.78+.22*b[i]),.0126,j===21?dark:shade);
  }
  g.box(-.481,-.327,.034,.162,.001,.006,nickel);
  g.box(-.437,-.372,.082,.138,.006,.024,shade);
  const cable=[];
  for(let i=0;i<=28;i++){
    const f=i/28;
    cable.push([-.391+1.369*f-.264*Math.sin(f*2*pi),.105+.128*Math.sin(3*f*pi),
      .006+.014*Math.exp(-21*f)+.531*Math.pow(f,13)]);
  }
  route(cable,.003);
}

function desk(M,g,w,d,h,end) {
  const x=.5*w,y=.5*d;
  g.box(-x,x,-y,y,h-.032,h-.005,layer);
  for(let k=0;k<3;k++){
    const z=h-.011-.008*k;
    g.box(-x-.0005,x+.0005,-y-.0005,y+.0005,z,z+.002,brown);
  }
  g.box(-x,x,-y,y,h-.005,h,varnish);
  for(const s of [-1,1]){
    const v=(y-.024)*s;
    g.box(-x+.014,x-.014,v-.011,v+.011,h-.064,h-.032,nickel);
    for(const u of [-x+.029,x-.029]){
      g.box(u-.018,u+.018,v-.017,v+.017,.012,h-.051,nickel);
      g.box(u-.016,u+.016,v-.016,v+.016,0,.013,dark);
    }
  }
  if(end)return;
  mediaWiring(g,h);
  for(const [u,side] of [[avFront,-1],[avRear,1]]) {
    const a=g.at(u,0,h,side<0?pi:0);
    station(a);
    for(const k of [-1,1]){
      const b=a.at(k*.392,-.013,0,pi/2);
      if(M.glassy)M.glassy.quad([[-.344,0,0],[.344,0,0],[.344,0,.536],[-.344,0,.536]].map(b.pt),
        b.world([0,-1,0]),readingGlass.frit);
      b.box(-.344,.344,-.003,.003,.533,.536,white);
      for(const dx of [-.342,.342])b.box(dx-.002,dx+.002,-.003,.003,0,.534,white);
      for(const dx of [-.265,.265])b.box(dx-.028,dx+.028,-.01,.01,0,.021,glint);
    }
  }
}

// The cream upholstered side is visible from between the cases. The
// curved yellow backs and white skids face into the reading room.
function deepSeat(g,w,d,h){
  const x=w*.49,y=d*.46;
  g.box(-x+.014,x-.014,-y+.121,y,.357,.447,leather);
  g.box(-x+.021,x-.021,-y+.118,y-.011,.333,.359,shade);
  for(const k of [-1,1]){
    const a=k*(x-.044);
    for(const b of [-y+.091,y-.037]){
      point(g,[a,b,.023],[a,b,.346],.011,nickel);
    }
    point(g,[a,-y+.033,.024],[a,y-.01,.024],.015,white);
    for(const v of [-y+.042,y-.019])
      g.box(a-.013,a+.013,v-.019,v+.019,.001,.018,shade);
  }
  const p=(u,z,off)=>[u*x*(.978+.021*z),-y+.072-.096*z+.044*u*u+off,z];
  for(let k=0;k<10;k++){
    const u=k*.2-1,v=u+.2,n=[.136*(u+v),-.99,-.093];
    g.face(p(v,.105,0),p(u,.105,0),p(u,h-.009,0),p(v,h-.009,0),n,back);
    const z0=.393;
    for(let j=0;j<15;j++){
      const a=z0+(h-z0)*j/15,b=z0+(h-z0)*(j+1)/15;
      const face=(s,t,e,f,c)=>g.face(p(u,s,e),p(v,s,e),p(v,t,f),p(u,t,f),n.map(i=>-i),c);
      face(a,a+.007,.032,.04,belt);face(a+.007,b-.003,.04,.039,leather);
      face(b-.003,b,.039,.032,white);
    }
    g.face(p(u,h-.009,0),p(v,h-.009,0),p(v,h,.032),p(u,h,.032),g.up,white);
    g.face(p(u,.112,.011),p(v,.112,.011),p(v,.401,.011),p(u,.401,.011),n.map(i=>-i),back);
  }
  for(const u of [-1,1])g.face(p(u,.105,0),p(u,.11,.011),p(u,h,.034),p(u,h-.009,0),[u,0,0],back);
}
export function mediaFurniture(M,it,r,z0,z1) {
  if(it.style!=="mediaDesk"&&it.style!=="mediaEnd"&&it.style!=="mediaDVD"&&it.shell!=="wingBack")return false;
  const {g,w,d}=fixtureAxes(M.m,r,z0),h=z1-z0;
  if(it.shell==="wingBack")deepSeat(g,w,d,h);
  else if(it.style==="mediaDVD")dvdEnd(M,g,w,d,h);
  else desk(M,g,w,d,h,it.style==="mediaEnd");
  return true;
}
