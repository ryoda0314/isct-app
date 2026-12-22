// Moving, open-sided 3D carriages for MG and OM. Local x points toward
// the cab, y to its left, z is height over the rail. Window apertures and
// side pockets are hollow. A whole door leaf slides behind the jamb.
// Dimensions and door spacing: SUBWAY 3020 pp.28–29. External profiles:
// https://www.tokyu.co.jp/railway/trains/01/ and IMG_1009 at 75–106 s.
// This is a shared visual approximation, not a fleet assignment database.
import { MarketModel } from "./campus3dMarketGeometry.js";
import { CAB_REACH, MID_HALF, doorOffsets } from "./campus3dRailDoors.js";
import { reservedSeats, reservedLettering, wrap, hatch } from "./campus3dQSeat.js";

const W=1.394, FLOOR=1.13, HIGH=3.53, A=-MID_HALF;
const skin="#bdc2c3", dark="#292c30", iron="#575b5d", rubber="#191f25";
const rim="#d7d9d8", tile="#e5e5e0", ivory="#eeede4";
const finish=(type,color)=>({type,color});
const line=finish(1,"#ffffff"), metal=finish(2,skin);
const pane=finish(3,"#739da0"), tube=finish(4,"#fffef4");
const wood=finish(5,"#b89572"), cushion=finish(6,"#4e886b"), wall=finish(5,ivory);
const lamp=finish(7,"#fffef8"), glass=finish(8,"#14232d"), destination=finish(9,"#f3c28c");
const marker=finish(10,"#1c7cbd"), trim=finish(11,"#b5babb");

class Coach extends MarketModel {
  vertex(p,n,mat) {
    const i=super.vertex(p,n,mat.color || mat);
    // Bits 4–5 encode travel of the left/right sliding leaf. Which side
    // of the train opens is set per instance, independently of travel.
    this.v[10*i+9]=(mat.type || 0)+(this.motion || 0);
    if(mat.type===15){
      // Preserve the existing vertex format. This panel takes its colour
      // from the service atlas. U increases to a passenger's right on
      // either side of the aisle, including the reverse-facing rear cab.
      this.v[10*i+6]=.5+Math.sign(p[1])*(p[0]-mat.center)/.784;
      this.v[10*i+7]=(3.24-p[2])/.091;
    }
    return i;
  }
  side(y,x0,x1,z0,z1,mat) {
    if(x1<=x0 || z1<=z0)return;
    this.face([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],mat,[0,Math.sign(y),0],
      mat===pane ? this.glassIndices : this.i);
  }
  end(x,y0,y1,z0,z1,mat) {
    this.face([[x,y0,z0],[x,y1,z0],[x,y1,z1],[x,y0,z1]],mat,[Math.sign(x),0,0]);
  }
  lengthwise(x0,x1,y,z,Y,Z,mat) {
    this.face([[x0,y,z],[x1,y,z],[x1,Y,Z],[x0,Y,Z]],mat,[0,y+Y,Z>HIGH?1:0]);
  }
}

function doors(m,x,side) {
  const face=(x0,x1,low,high,material,off=0)=>m.side(side*(W-.039+off),x+x0,x+x1,low,high,material);
  // Yellow nosing runs below the open passage. A folded reveal on each
  // side separates the outer steel from the warm inside lining.
  m.box(x,side*(W-.064),FLOOR-.008,1.336,.14,.018,"#ddba5e");
  face(-.68,.68,3.062,3.09,rubber,.051);
  face(-.684,.684,3.088,3.107,rim,.052);
  for(const s of [-1,1]) {
    const c=s*.33;
    m.box(x+.67*s,side*(W-.008),FLOOR,.027,.04,2.01,iron);
    m.box(x+.67*s,side*(W-.109),FLOOR,.031,.065,2.01,wall);
    if(m.detail)face(s*.818-.039,s*.818+.039,2.01,2.56,marker,.046);
    // Reserved car 3 boards through the doorway nearest Oimachi.
    m.motion=m.reserved && x!==doorOffsets(20)[0] ? 0 : s===1 ? 16 : 32;
    const p=c-.33,q=c+.33;
    const win=.208;
    const skin=m.reserved?hatch:trim;
    face(p,q,FLOOR,2.016,skin);
    face(p,q,2.92,3.121,skin);
    face(p,c-win,2.016,2.92,skin);
    face(c+win,q,2.016,2.92,skin);
    face(c-win,c+win,2.016,2.92,pane,-.004);
    face(s>0?p:q-.018,s>0?p+.018:q,FLOOR,3.112,rubber,.009);
    face(c-win-.021,c+win+.021,1.99,2.021,rubber,.006);
    face(c-win-.021,c+win+.021,2.91,2.94,rubber,.006);
    for(const edge of [c-win,c+win])face(edge-.012,edge+.012,2.02,2.921,rubber,.006);
    if(m.detail){
      face(c-.198,c+.198,1.375,1.392,rim,.008);
      face(c-.106,c+.106,1.83,1.90,s===1?"#ad6962":"#64909e",.006);
      face(c-.077,c+.077,1.852,1.879,ivory,.009);
      face(p+.034,q-.034,1.153,1.168,iron,.005);
      face(s>0?p+.019:q-.044,s>0?p+.044:q-.019,FLOOR,1.50,"#e1b950",.007);
    }
    m.motion=0;
  }
}

function sideBay(m,sg,l,r,driver=false) {
  const outer=sg*W, inner=sg*(W-.136);
  const span=r-l, mid=(l+r)/2;
  const vw=driver ? .61 : Math.min(span-.54,2.77);
  const x0=mid-vw*.5,x1=mid+vw*.5;
  const windows=vw>.4;
  const low=driver?1.98:2.015,high=2.956;
  for(const [y,material] of [[outer,m.reserved?wrap:metal],[inner,wall]]){
    m.side(y,l,r,FLOOR,low,material);
    m.side(y,l,r,high,3.164,material);
    if(windows){
      m.side(y,l,x0,low,high,material);
      m.side(y,x1,r,low,high,material);
    }else m.side(y,l,r,low,high,material);
  }
  if(!windows)return;
  // The sash has depth, a rubber seal and a central joint.
  const y=sg*(W-.056);
  for(const edge of [x0,x1])m.box(edge,y,low,.053,.158,high-low,rubber);
  for(const h of [low,high])m.box(mid,y,h-.029,vw+.048,.158,.058,rubber);
  m.side(sg*(W-.008),x0,x1,low+.018,high-.018,driver?glass:pane);
  if(span>2.36){
    m.side(outer+.009*sg,mid-.023,mid+.023,low,high,rubber);
    m.side(outer+.012*sg,mid-.007,mid+.007,low,high,rim);
  }
  if(!m.detail)return;
  for(const h of [low-.031,high+.031])m.side(outer+.025*sg,x0-.027,x1+.027,h,h+.014,rim);
  if(driver) {
    for(const v of [x0-.156,x1+.156])m.side(outer+.012*sg,v-.012,v+.012,FLOOR,3.137,iron);
    m.side(outer+.015*sg,x0-.118,x0-.083,1.664,1.853,rim);
    m.side(outer+.009*sg,x0-.136,x1+.136,FLOOR+.056,FLOOR+.091,iron);
  }
}

function seats(m,sg,x0,x1) {
  const w=x1-x0-.249, cx=(x0+x1)*.5;
  m.box(cx,sg*1.057,1.275,w-.12,.331,.23,iron);
  m.box(cx,sg*.996,1.50,w,.47,.125,cushion);
  m.box(cx,sg*1.191,1.61,w,.10,.463,cushion);
  if(!m.detail)return;
  const n=Math.max(2,Math.round(w/.47));
  for(const x of [x0+.117,x1-.117]){
    m.box(x,sg*1.022,1.343,.04,.537,.825,wood);
    m.tube([[x,sg*.738,1.41],[x,sg*.738,2.84],[x,sg*.625,3.051]],.018,rim,6);
  }
  for(let j=1;j<n;j++){
    const x=cx+w*(j/n-.5);
    m.box(x,sg*.993,1.620,.009,.47,.008,"#345957");
    m.box(x,sg*1.133,1.625,.01,.007,.451,"#385a5a");
  }
  // Triangular straps and a narrow luggage rack. Seen through the
  // far side windows when the doors on the near side are fully open.
  m.box(cx,sg*.952,2.902,w,.36,.032,trim);
  for(let j=0;j<n;j++){
    const x=cx+w*((j+.5)/n-.5), y=.593*sg, h=2.761;
    m.side(y,x-.024,x+.024,h,3.061,ivory);
    m.tube([[x,y,h],[x-.079,y,h-.13],[x+.079,y,h-.13],[x,y,h]],.014,wall,4);
  }
}

function carriage(m,end,cab) {
  const mid=(A+end)*.5, length=end-A, stops=doorOffsets(20);
  // Floor, linings, strips of light, partitions and gangway doors.
  m.box(mid,0,.928,length,2*W,.202,iron);
  m.box(mid,0,FLOOR-.025,length-.007,2*W-.061,.027,finish(12,"#d5b696"));
  m.box(mid,0,3.264,length,2*W-.023,.236,wall);
  for(const z of [A+.028,end-.028]) {
    const driver=cab && z>0;
    const x=driver?end-.94:z;
    m.box(x,0,FLOOR,.054,W*1.97,2.16,wall);
    m.end(x-Math.sign(x)*.036,-.52,.52,1.145,3.254,iron);
    m.end(x-Math.sign(x)*.042,-.466,.466,1.19,3.20,rim);
    m.end(x-Math.sign(x)*.051,-.41,.41,1.76,3.073,glass);
  }
  for(const sg of [-1,1]){
    const y=sg*W;
    m.side(y,A,end,.99,FLOOR,iron);
    m.side(y,A,end,3.12,HIGH,metal);
    m.side(sg*(W+.003),A,end,3.161,HIGH,m.reserved?wrap:tile);
    if(m.reserved)m.side(sg*(W+.009),A,end,3.388,HIGH,tile);
    m.side(sg*(W+.006),A,end,3.067,3.172,line);
    m.side(sg*(W+.006),A,end,FLOOR-.012,FLOOR+.009,rim);
    m.side(sg*(W-.129),A,end,3.098,3.275,wall);
    m.box(mid,.57*sg,3.232,length-.48,.16,.036,tube);
    for(let j=0;j<stops.length;j++){
      const x=stops[j];
      doors(m,x,sg);
      m.side(sg*(W-.141),x-.412,x+.412,3.135,3.25,"#303640");
      m.side(sg*(W-.145),x-.392,x+.392,3.149,3.24,{type:15,color:"#ffffff",center:x});
      const l=x+.65,r=j+1<stops.length ? stops[j+1]-.65:end;
      const driver=j===stops.length-1&&cab;
      sideBay(m,sg,l,r,driver);
      if(!driver&&!m.reserved)seats(m,sg,l,r);
    }
    sideBay(m,sg,A,stops[0]-.65);
    if(m.reserved){
      reservedSeats(m,sg);
      reservedLettering(m,sg,W);
    }else seats(m,sg,A,stops[0]-.65);
    if(m.detail){
      m.box(mid,sg*.591,3.024,length-.46,.039,.032,trim);
      for(let k=1;k<11;k++){
        const x=A+.24+(length-.48)*k/11;
        m.box(x,.57*sg,3.221,.034,.176,.019,iron);
      }
    }
  }
}

function runningGear(m,end) {
  const base=(A+end)/2;
  m.box(base,0,.762,end-A-.39,2.56,.198,dark);
  for(const sg of [-1,1]){
    const x=sg*6.9;
    m.box(x,0,.279,3.572,2.04,.467,dark);
    for(const side of [-1,1]){
      m.box(x,side*1.025,.422,2.951,.151,.31,iron);
      if(m.detail){
        m.box(x,side*1.095,.338,1.4,.169,.35,"#353a40");
        m.box(x,side*1.187,.38,1.161,.065,.133,iron);
      }
      for(const dx of [-1.08,1.08]){
        const wheel=x+dx;
        m.tube([[wheel,side*.44,.40],[wheel,side*.599,.40]],.40,"#24272b",m.detail?16:8);
        if(m.detail) {
          m.tube([[wheel,side*.51,.40],[wheel,side*.538,.40]],.405,"#94908b",16);
          m.tube([[wheel,side*.61,.40],[wheel,side*1.176,.40]],.164,iron,10);
          m.tube([[wheel,side*1.085,.40],[wheel,side*1.201,.40]],.086,rubber,8);
        }
      }
    }
    for(let i=0;i<3;i++){
      const a=sg*(.87+i*1.65);
      m.box(a,sg*.50,.374,1.57,1.168,.425,i===1?dark:"#57595d");
      m.box(a,-sg*.50,.39,1.512,1.163,.405,i===2?"#595d60":"#404143");
      if(m.detail)for(const side of [-1,1]){
        for(let k=0;k<4;k++)m.side(side*1.093,a-.53,a+.53,.46+.062*k,.479+.062*k,iron);
      }
    }
  }
}

function gangway(m,x,sg) {
  m.box(x+sg*.128,0,1.13,.264,1.34,2.39,rubber);
  m.box(x+sg*.125,0,.71,.261,.61,.31,iron);
  m.end(x+.002*sg,-W+.02,W-.02,.98,3.526,iron);
  for(const s of [-1,1]){
    m.side(s*.693,x+sg*.13-.126,x+sg*.13+.126,1.13,3.413,"#393c41");
    if(m.detail)for(let j=0;j<4;j++)
      m.box(x+sg*(j+.5)*.064,s*.70,1.138,.021,.044,2.25,iron);
  }
}

function roof(m,end,cab) {
  // Shallow radiused shoulders and a ribbed, dull roof. The condenser
  // grilles are separate solids so they also read in the B1 plan view.
  for(const s of [-1,1]){
    m.lengthwise(A,end,s*W,HIGH,s*1.369,3.596,metal);
    m.lengthwise(A,end,s*1.369,3.596,s*1.281,3.684,rim);
    m.lengthwise(A,end,s*1.281,3.684,s*.946,3.742,"#aaaead");
    m.lengthwise(A,end,s*.946,3.742,0,3.768,"#9b9e9d");
    m.box((A+end)/2,s*1.333,3.607,end-A,.048,.053,"#969997");
    m.side(s*(W+.008),A,end,3.50,3.53,trim);
    for(let j=0;j<3;j++){
      m.box((A+end)/2,s*(.94+.077*j),3.738-j*.014,end-A,.023,.021,rim);
    }
  }
  for(const x of [A,end]){
    const sign=Math.sign(x);
    for(const sg of [-1,1])m.face([[x,0,3.483],[x,sg*W,3.483],[x,sg*1.36,3.59],
      [x,sg*1.281,3.684],[x,sg*.946,3.742],[x,0,3.768]],skin,[sign,0,0]);
  }
  m.box(0,0,3.739,5.68,1.57,.073,"#666b6d");
  m.loft([m.rect(0,0,3.792,5.57,1.573),m.rect(0,0,3.948,5.37,1.498),
    m.rect(0,0,3.977,5.22,1.415)],["#9a9e9b","#c2c2b9"]);
  for(const s of [-1,1]){
    m.box(s*1.661,0,3.971,1.593,1.28,.025,"#50565c");
    for(let j=0;j<10;j++)m.box(s*(.956+.151*j),0,3.994,.047,1.29,.027,"#a7abab");
    m.box(0,s*.302,3.973,1.57,.57,.022,skin);
    if(m.detail){
      for(let j=0;j<4;j++)m.side(.796*s,-2.46,2.46,3.819+j*.03,3.836+j*.03,"#65696b");
      m.box(s*6.15,0,3.759,3.53,.65,.032,"#a2a6a5");
      for(const y of [-.3,.3])m.box(s*6.15,y,3.787,3.49,.021,.03,rim);
    }
  }
  if(cab){
    m.box(8.024,0,3.753,.49,.392,.07,iron);
    m.turned(8.024,0,[[3.81,.115],[3.942,.082]],"#c2c2bc",8);
  }
}

function cabEnd(m,end) {
  const X=CAB_REACH,front=[1,0,0];
  // Each profile section is a strip around the gently swept nose.
  const section=(z,w,x)=>[
    [end,-w,z],[x-.163,-.954*w,z],[x-.034,-w*.611,z],[x,0,z],
    [x-.034,w*.611,z],[x-.163,w*.954,z],[end,w,z]
  ];
  const skinRows=[
    [.397,1.169,X-.127],[.554,1.308,X-.065],[.695,1.342,X-.032],
    [.792,1.369,X-.016],[1.132,W,X],[1.44,W,X],[3.235,W,X-.109],
    [3.518,1.347,X-.16],[3.675,1.226,X-.256],[3.749,.809,X-.377]
  ].map(r=>section(...r));
  for(let i=1;i<skinRows.length;i++){
    const lo=skinRows[i-1],hi=skinRows[i];
    for(let k=0;k<6;k++) {
      const tint=i===3 ? line : i>=6&&k>0&&k<5 ? rubber : tile;
      m.face([lo[k],lo[k+1],hi[k+1],hi[k]],tint,front);
    }
  }
  m.face(skinRows.at(-1),iron,[0,0,1]);
  const p=(y,h,extra=0)=>[X+.032-(Math.max(0,h-1.44)*.051)-.047*y*y+extra,y,h];
  const panel=(a,b,lo,hi,k,col)=>m.face([p(a,lo,k),p(b,lo,k),p(b,hi,k),p(a,hi,k)],col,front);
  // The lower mask curves upward at both corners. Two pairs of round
  // lamps flank the slit above the coupler. No textures or photo decals.
  for(const s of [-1,1]) {
    const frame=[[0,.898],[.62,.913],[.76,1.001],[.96,1.299],[1.22,1.429],[1.3,1.585]];
    for(let i=1;i<frame.length;i++){
      const [y,z]=frame[i-1], [v,h]=frame[i];
      m.face([p(s*y,z,.011),p(s*v,h,.011),p(s*v,1.831,.011),p(s*y,1.831,.011)],rubber,front);
    }
    for(const [y,h,r] of [[1.124,1.672,.078],[.960,1.583,.061]]) {
      const [x,b,c]=p(s*y,h,.073);
      m.tube([[x-.14,b,c],[x,b,c]],r+.047,rubber,12);
      m.tube([[x,b,c],[x+.012,b,c]],r,lamp,12);
    }
    m.tube([p(0,1.448,.081),p(s*.412,1.485,.078),p(s*.751,1.562,.067)],.019,rim,6);
    // Tapered returns of the line colour and the black side window.
    const face=(pts,mat,k)=>m.face(pts.map(([x,z])=>[x,s*(W+k),z]),mat,[0,s,0]);
    face([[end-.59,3.171],[end-.246,3.161],[end+.12,2.655],[end+.16,2.272],
      [end-.21,2.959],[end-.51,3.066]],line,.012);
    face([[end-.171,3.491],[end+.062,3.396],[end+.181,2.056],[end-.103,2.261]],glass,.015);
  }
  panel(-1.17,1.17,1.966,3.239,.116,rubber);
  panel(-1.102,-.468,2.065,3.177,.151,glass);
  for(const [a,b] of [[-.397,.305],[.305,1.071]])panel(a,b,2.065,3.177,.148,glass);
  panel(-1.094,-.473,2.049,2.065,.152,iron);
  panel(-.399,1.077,2.049,2.065,.150,iron);
  panel(-.454,-.43,1.623,3.21,.165,dark);
  panel(.474,.952,3.045,3.157,.158,marker);
  panel(-.80,.80,3.284,3.554,.118,dark);
  panel(-.668,.633,3.301,3.505,.142,destination);
  panel(-.411,-.38,1.634,3.199,.167,iron);
  m.box(X+.088,0,.991,.306,.454,.321,dark);
  m.box(X+.229,0,1.026,.071,.30,.255,iron);
  if(m.detail)for(const y of [-.818,-.097,.68]){
    m.tube([p(y+.119,1.984,.183),p(y-.116,2.583,.189)],.022,rubber,5);
    m.tube([p(y-.153,2.307,.186),p(y-.178,2.89,.186)],.014,dark,5);
  }
}

export function railVehicle(cab,detail,reserved=false) {
  const m=new Coach(detail);
  m.reserved=reserved&&!cab;
  const end=cab?CAB_REACH-.58:MID_HALF;
  carriage(m,end,cab);
  roof(m,end,cab);
  runningGear(m,end);
  gangway(m,A,-1);
  if(cab)cabEnd(m,end);
  else gangway(m,end,1);
  return m.finish();
}
