// Hand-formed polypropylene dining shells and bent chrome rods. Top
// surfaces, bent wirework and the small clip-on outlets are independent
// of the rectangles used for picking seats and collision.
import { fixtureAxes, nickel, glint, white, dark, shell, shade, power } from "./campus3dLibraryDesks.js";
import { paint, SATIN, LINO, PAPER, SCREEN, readingGlass } from "./campus3dLibraryFinish.js";
import { mobileBoard } from "./campus3dLibraryFittings.js";
import { periodicalStand } from "./campus3dLibraryPeriodicals.js";

const pi=Math.PI, chrome=paint(0xc0c5c4,SATIN),cable=paint(0xffffff);
const laminate=paint(0xf6f4eb,SCREEN),paper=paint(0xf5f4ef,PAPER);
const pencil=paint(0x777776),red=paint(0xba4036),black=paint(0x222127);
const wire=(g,a,b,r=.0043,col=chrome)=>g.tube(a,b,r,col,null,5);
const join=(g,line,r,c)=>{for(let j=1;j<line.length;j++)wire(g,line[j-1],line[j],r,c);};

function seat(g,color) {
  const c=paint(parseInt(color.slice(1),16),SCREEN);
  // Outer edge is swept back at the shoulders while the waist pinches in.
  // Surface and reverse are joined around all four edges.
  const rows=[
    [.221,.417,.132,-.015,.0],[.207,.426,.192,-.008,.002],
    [.154,.438,.217,0,.013],[.02,.43,.223,.003,.032],
    [-.092,.432,.216,.012,.037],[-.145,.446,.193,.046,.048],
    [-.167,.488,.17,.053,.02],[-.18,.563,.173,.061,.016],
    [-.207,.692,.203,.064,.001],[-.226,.786,.194,.044,-.012],
    [-.23,.808,.179,.033,-.011],[-.232,.814,.148,.021,-.004],
  ];
  let prev;
  for(const [i,[y,z,w,curve,rise]] of rows.entries()){
    const theta=i<4?0:i===4?.172:i===5?.692:i===6?1.308:1.419;
    const row=[-1,-.75,-.411,0,.411,.75,1].map(u=>{
      const f=[w*u,y+curve*u*u,z+rise*u*u];
      return [f,[f[0]*.988,f[1]-.007*Math.sin(theta),f[2]-.007*Math.cos(theta)]];
    });
    for(let j=1;j<row.length;j++){
      const [a,b]=row[j-1],[d,e]=row[j];
      if(prev) {
        const [A,B]=prev[j-1],[D,E]=prev[j];
        const p=d.map((v,k)=>v-D[k]),q=d.map((v,k)=>v-a[k]);
        const n=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
        const l=Math.hypot(...n);
        g.face(A,a,d,D,n.map(v=>v/l),c);
        g.face(B,E,e,b,n.map(v=>-v/l),c);
        if(j===1)g.face(A,B,b,a,[-1,0,0],c);
        if(j===row.length-1)g.face(d,e,E,D,[1,0,0],c);
      } else g.face(a,b,e,d,[0,1,0],c);
      if(i===rows.length-1)g.face(a,d,e,b,g.up,c);
    }
    prev=row;
  }
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=.174*s,y=.18*t;
    const a=[x,y,.017],b=[.111*s,.108*t,.411];
    g.turn(x,y,[[0,.013],[.015,.013,black],[.02,.008,pencil]],6);
    g.turn(b[0],b[1],[[.403,.017],[.433,.024,dark]],6);
    wire(g,a,b,.0057);
    const p=[x*.904,y*.91,.091];
    wire(g,p,[-b[0],b[1],b[2]],.0038);
    wire(g,p,[b[0],-b[1],b[2]],.0037);
  }
}

function stool(g,color) {
  const seat=paint(parseInt(color.slice(1),16),LINO);
  g.turn(0,0,[[.67,.133],[.676,.164,nickel],[.68,.173,seat],[.695,.176,seat],[.706,.168,seat],
    [.712,.132,seat]],17,seat);
  g.tube([0,0,.676],[0,0,.67],.137,shade,nickel,12);
  for(const x of [-.137,.137]){
    const xx=x*1.14;
    g.tube([xx,-.169,0],[xx,-.169,.024],.009,dark,null,6);
    g.tube([xx,.169,0],[xx,.169,.024],.009,dark,null,6);
    join(g,[[xx,.169,.022],[x,.125,.642],[x,.105,.673],[x,-.071,.673],
      [x,-.128,.642],[xx,-.169,.022]],.008);
    wire(g,[xx*.93,-.156,.29],[xx*.93,.156,.29],.0057);
  }
  wire(g,[-.146,.154,.29],[.146,.154,.29],.006);
  wire(g,[-.146,-.157,.29],[.146,-.157,.29],.005);
  // Separate low loop to pull the seat back from the counter.
  join(g,[[-.138,-.073,.671],[-.131,-.151,.715],[-.113,-.181,.815],[-.099,-.185,.844],
    [-.072,-.188,.858],[.072,-.188,.858],[.099,-.185,.844],[.113,-.181,.815],
    [.131,-.151,.715],[.138,-.073,.671]],.0086);
}

function notice(g,x,y,h) {
  const p=g.at(x,y,h);
  p.box(-.104,.104,-.074,.074,.0005,.0016,paper);
  p.box(-.084,-.058,.004,.057,.0016,.0023,red);
  for(let i=0;i<5;i++){
    const y=.039-i*.019;
    p.box(i<3?-.039:-.084,i%3?.069:.084,y,y+.004,.0016,.0027,i?pencil:dark);
  }
}

function desk(g,w,d,h,index) {
  const x=w*.5,y=d*.5;
  g.box(-x,x,-y,y,h-.027,h,laminate);
  for(const s of [-1,1]){
    const a=(x-.041)*s;
    g.box(a-.012,a+.012,-y+.046,y-.046,h-.064,h-.027,glint);
    const b=(y-.041)*s;
    g.box(-x+.044,x-.044,b-.016,b+.016,h-.06,h-.027,nickel);
    for(const t of [-1,1]){
      const v=b*t;
      g.box(a-.018,a+.018,v-.018,v+.018,.009,h-.028,chrome);
      g.box(a-.018,a+.018,v-.018,v+.018,0,.009,black);
    }
  }
  // Two lids separated by the cable brush in the centre of each top.
  g.box(-.289,.289,-.058,.058,h,h+.0019,nickel);
  g.box(-.267,.267,-.044,.044,h+.0019,h+.0029,dark);
  for(const sign of [-1,1]) {
    const y=.024*sign;
    g.box(-.263,.263,y-.018,y+.018,h+.0029,h+.005,glint);
  }
  g.box(-.248,.248,-.066,.066,h-.09,h-.027,shade);
  power(g,.099,-.033,h-.091);
  if(index===1 || index===4)notice(g,-.284,-.391,h);
}

// In the last bay both silver bases and the clear front lip are
// visible (508.54). At 513.8 only the left clamp has a lead. The
// three bays to the west have paired clamps and a shared floor lid.
const clips=[[-.576,.548],[-.609,.532],[-.628,.533],[-.606],[],[],[]];
const socket=paint(0x818588,SATIN), tag=paint(0xe6bf36,LINO);

function flex(g,line){
  const pts=[line[0]];
  for(let j=1;j<line.length-1;j++){
    const p=line[j],a=line[j-1],b=line[j+1];
    for(const t of [0,.5,1])pts.push(p.map((x,i)=>
      x+.41*((a[i]-x)*(1-t)*(1-t)+(b[i]-x)*t*t)));
  }
  pts.push(line.at(-1));
  join(g,pts,.0045,cable);
}
function bar(g,w,d,h,index) {
  const a=d*.5,b=w*.5;
  g.box(-b,b,-a,a,h-.022,h,laminate);
  g.box(-b+.162,b-.162,-.056,.056,h-.055,h-.022,glint);
  for(const s of [-1,1]){
    const x=s*.495;
    g.turn(x,0,[[0,.212],[.008,.221,nickel],[.012,.221,glint],[.018,.048,chrome],
      [.037,.033,glint],[.042,.026,chrome],[h-.055,.026,nickel]],20);
  }
  const ports=clips[index]||[];
  const end=index===3?-.228:index===2?.126:index===0?-.137:0;
  if(ports.length){
    const lid=g.at(end,-.064,0);
    lid.box(-.103,.103,-.066,.066,.001,.003,socket);
    lid.box(-.095,.095,-.058,.058,.003,.005,glint);
    for(const s of [-1,1]){
      lid.box(s*.042-.032,s*.042+.032,-.04,.04,.005,.006,socket);
      lid.box(s*.042-.025,s*.042+.025,-.033,.034,.006,.007,nickel);
      lid.box(s*.042-.013,s*.042+.013,-.029,-.016,.007,.008,dark);
    }
  }
  for(const x of ports) {
    const v=x>0?1:-1;
    const p=g.at(x,-a+.016,h);
    p.box(-.066,.066,-.033,.046,0,.048,white);
    p.box(-.026,.026,-.035,-.017,-.056,.028,white);
    p.box(-.026,.026,-.017,.036,-.056,-.043,glint);
    p.box(-.011,.011,-.006,.015,-.081,-.025,nickel);
    p.box(-.033,.033,-.012,.024,-.084,-.072,white);
    p.box(-.052,-.03,-.036,-.033,-.006,.032,tag);
    power(p,0,.005,.048);
    // Clear the disc before turning towards the flush outlet. One
    // side has a loose loop, the other takes the short route.
    const bend=v*.288,dir=v*(index===3?.077:.025),k=end+v*.042;
    flex(g,[[x,-a-.015,h+.028],[x+dir,-a-.054,h-.109],
      [x-dir,-a-.042,.642],[x+dir,-a-.047,.41],[x-.092*v,-a-.027,.189],
      [bend,-a+.013,.009],[bend*.86,-.101,.009],
      ...(v<0&&index!==3?[[k-.102,-.004,.009],[k-.055,.071,.009],[k+.035,.074,.009]]:[]),
      [k,-.052,.012],[k,-.085,.012]]);
  }
  if(index<5)notice(g,index===4?-.024:.083,-.093,h);
}

function purifier(g,w,d,h,index) {
  const x=w*.5,y=d*.5;
  const housing=(z0,z1,col)=>{
    const r=.05;
    g.box(-x+r,x-r,-y,y,z0,z1,col);
    for(const a of [-1,1]){
      const u=a*(x-r);
      g.box(Math.min(u,a*x),Math.max(u,a*x),-y+r,y-r,z0,z1,col);
      for(const v of [-y+r,y-r])
        g.turn(u,v,[[z0,r],[z1,r,col]],12,col);
    }
  };
  g.box(-x+.028,x-.028,-y+.028,y-.028,.006,.031,nickel);
  housing(.03,h-.16,shell);
  housing(h-.16,h-.093,black);
  housing(h-.093,h-.02,white);
  g.turn(0,0,[[h-.02,.143],[h-.012,.14,shade],[h-.01,.124,dark]],24,dark);
  for(let j=-8;j<=8;j++){
    const p=j*.013,l=Math.sqrt(.121**2-p*p);
    g.box(-l,l,p-.003,p+.003,h-.011,h-.004,nickel);
  }
  g.plane(-.042,.042,-y-.0009,h-.12,h-.109,index?paint(0x5fbd83):paint(0x99c6d2));
  for(let j=0;j<18;j++){
    const z=.076+j*.0053;
    g.plane(-.075,.075,-y-.0007,z,z+.002,pencil);
  }
}
const fronds=[0x477239,0x799345,0x537837,0x617d32,0x47643a].map(c=>paint(c));
function palm(g,h,index){
  g.turn(0,0,[[0,.146],[.012,.156,shade],[.324,.166,white],[.337,.168,shell],
    [.342,.165,white],[.342,.155,shell],[.317,.154,shade]],19,paint(0x5b6637,LINO));
  // Pair the narrow leaves along each bent midrib. The tips of the
  // outside fronds turn back down over the pot.
  for(let j=0;j<11;j++){
    const a=j*2.39996,stem=g.at(0,0,0,a);
    const t=(j*.327+index*.219)%1;
    const rise=h-.33-t*.401,reach=.145+.289*t;
    const line=u=>[.039+reach*u*u,.023*Math.sin(6*u),.318+rise*u+u*(1-u)*(.256+.61*t)];
    let p=line(0);
    for(let k=1;k<=5;k++){
      const q=line(k/5);
      wire(stem,p,q,.0038,fronds[(j+3)%5]);
      p=q;
    }
    for(let k=0;k<11;k++)for(const s of [-1,1]){
      const u=.288+.061*k+s*.011;
      const [x,y,z]=line(u),l=.053+.124*Math.sin((u-.26)*4.09);
      const tab=stem.at(x,y,z,s*(.923+.038*k));
      const color=fronds[(j+k)%5];
      const high=.102*(1-t)-u*.022;
      tab.face([0,0,0],[.37*l,-.011,.039],[l,-.003,high-.047],[.52*l,.009,.031],
        [0,.24*s,.97],color);
    }
  }
}

function slider(M,g,w,h) {
  const a=w*.5;
  M.glassy?.quad([[-a,0,.012],[a,0,.012],[a,0,h],[-a,0,h]].map(g.pt),
    g.world([0,-1,0]),readingGlass.plain);
  g.box(-a,a,-.017,.017,.012,.073,shell);
  g.box(-a,a,-.018,.018,h-.072,h,shell);
  for(const s of [-1,1]){
    const x=s*(a-.021);
    g.box(x-.021,x+.021,-.018,.018,.074,h-.072,white);
    const u=s*(a-.104);
    for(const b of [.898,1.239])wire(g,[u,-.052,b],[u,.052,b],.009);
    for(const y of [-.052,.052])wire(g,[u,y,.879],[u,y,1.26],.011,glint);
  }
}

const porcelain=paint(0xf5f2eb),frame=paint(0xbfbdb8),plaster=paint(0xe2dfd5);

export function refreshFurniture(M,it,r,z0,z1){
  if(!it.style?.startsWith("refresh") || r.length!==4)return false;
  const {g,w,d}=fixtureAxes(M.m,r,z0),h=z1-z0;
  const x=w*.5,y=d*.5;
  switch(it.style){
    case "refreshDesk":desk(g,w,d,h,it.index);break;
    case "refreshBar":bar(g,w,d,h,it.index);break;
    case "refreshStool":stool(g,it.color);break;
    case "refreshShell":seat(g,it.color);break;
    case "refreshPurifier":purifier(g,w,d,h,it.index);break;
    case "refreshPalm":palm(g,h,it.index);break;
    case "refreshBoard":mobileBoard(g,w,h,false);break;
    case "refreshSlider":slider(M,g,w,h);break;
    case "refreshCeiling":
      g.face([-x,-y+it.inset[0],0],[-x,y,0],[x,y,0],[x,-y+it.inset[1],0],g.down,porcelain);
      break;
    case "refreshHatch":
      g.box(-x,x,-y,y,.005,h,frame);
      g.box(-x+.004,x-.004,-y+.004,y-.004,.004,.005,porcelain);
      break;
    case "refreshBeam":
      g.box(-x,x,-y,y,0,h,plaster);
      for(const side of [-1,1])g.box(x*side-.004,x*side+.004,-y,y,.047,.05,shade);
      break;
    default:return periodicalStand(M,g,w,d,h,it);
  }
  return true;
}
