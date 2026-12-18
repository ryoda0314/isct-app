// Study rooms and the double-sided educational terminal bench on 3F.
// The 2023 library guide shows the same eight-chair row but an earlier
// generation of computers. Use the black, separate displays and keyboards,
// staggered leads and a small circulator visible in IMG_1077, 783–793 s.
import { paint, SATIN, SCREEN, PANEL, PLY } from "./campus3dLibraryFinish.js";
import { white, shell, nickel, glint, dark, shade, layer, varnish } from "./campus3dLibraryDesks.js";
import { readingClock } from "./campus3dLibraryFittings.js";

const caseColor=paint(0x242630), bezel=paint(0x121519), glass=paint(0x1e2429,SCREEN);
const graphite=paint(0x414449), steel=paint(0x777c81,SATIN), coat=paint(0xe1e0dc,PANEL);
const deep=paint(0x313337), nearWhite=paint(0xf7f6f0), gray=paint(0xb8b6b4);
const paper=paint(0xf8f8f2), fine=paint(0x9a998d), cord=paint(0x222223);
const red=paint(0xe54636), blue=paint(0x345284), green=paint(0x92c4a0);
const veneer=paint(0xe4c280,PLY);
const pi=Math.PI;
const wire=(g,path,c=cord,r=.0026)=>{
  for(let j=1;j<path.length;j++)g.tube(path[j-1],path[j],r,c,null,5);
};

function readingTable(g,w,d,h,pc) {
  const x=w/2,y=d/2;
  g.box(-x,x,-y,y,h-.03,h-.004,layer);
  g.box(-x,x,-y,y,h-.004,h,pc?varnish:veneer);
  for(const side of [-1,1]) {
    const a=(x-.045)*side,b=(y-.046)*side;
    g.box(a-.019,a+.019,-y+.044,y-.044,h-.079,h-.03,nickel);
    g.box(-x+.044,x-.044,b-.018,b+.018,h-.079,h-.03,glint);
    for(const v of [-1,1]) {
      const c=v*(y-.045);
      g.box(a-.022,a+.022,c-.022,c+.022,.012,h-.03,glint);
      g.box(a-.024,a+.024,c-.024,c+.024,.001,.012,dark);
    }
  }
  if(pc) {
    g.box(-x+.01,x-.01,-.11,.11,h-.128,h-.081,steel);
    g.box(-x+.038,x-.038,-.038,.038,h,h+.002,nickel);
    g.box(-x+.043,x-.043,-.021,.021,h+.002,h+.003,gray);
  } else {
    g.box(-.04,.04,-.136,.136,h,h+.002,steel);
    for(const a of [-1,0,1]) {
      g.box(-.033,.033,.084*a-.038,.084*a+.038,h+.002,h+.003,glint);
      for(const b of [-1,1])g.box(-.011,.011,.084*a+b*.008-.002,.084*a+b*.008+.002,h+.003,h+.004,deep);
    }
  }
}

export function monitor(g,w,h,tilt) {
  // Face towards -Y. Include the bevel, rear moulding and VESA plate.
  const c=Math.cos(tilt),s=Math.sin(tilt);
  const point=(x,z,y)=>[x,y*c+z*s,z*c-y*s];
  const pane=(x,y,z,t,col)=>{
    const P=(a,b)=>point(a,b,y);
    g.face(P(-x,z),P(x,z),P(x,t),P(-x,t),[0,-c,s],col);
  };
  const x=w/2,z=h/2;
  pane(x,0,0,h,bezel);
  pane(x-.008,-.0016,.017,h-.008,glass);
  pane(.019,-.0019,.006,.009,steel);
  pane(.003,-.0019,.004,.006,green);
  for(const a of [-x,x]) {
    g.face(point(a,0,0),point(a,0,.024),point(a,h,.024),point(a,h,0),[a/x,0,0],caseColor);
  }
  for(const a of [0,h]) {
    g.face(point(-x,a,0),point(x,a,0),point(x,a,.024),point(-x,a,.024),[0,s*(a?1:-1),c*(a?1:-1)],graphite);
  }
  g.face(point(x,0,.024),point(-x,0,.024),point(-x,h,.024),point(x,h,.024),[0,c,-s],caseColor);
  const depth=.032+h*s*.5;
  g.box(-x*.61,x*.61,depth-.021,depth+.039,z*.37,z*1.53,graphite);
  g.box(-.057,.057,depth+.038,depth+.043,z-.058,z+.057,caseColor);
  for(let i=-6;i<=6;i++) {
    const t=i*x*.072;
    g.face([t,depth,z*1.531],[t+.006,depth,z*1.531],[t+.006,depth+.032,z*1.531],[t,depth+.032,z*1.531],g.up,bezel);
  }
}

export function keyboard(g) {
  g.box(-.194,.194,-.069,.069,0,.009,caseColor);
  for(let j=0;j<6;j++) {
    const y=.045-j*.0201;
    for(let i=0;i<20;i++) {
      if(j===5 && i>=5 && i<=8)continue;
      const x=-.187+i*.01845+(i>=16?.006:0)+(i>=14?.004:0);
      const end=x+(j===5 && i===4?.0908:.0168);
      const top=.016-j*.00087;
      const color=j===0 || i>13?graphite:dark;
      g.face([x,y,top],[end,y,top],[end,y+.017,top],[x,y+.017,top],g.up,color);
      g.face([x,y,.009],[end,y,.009],[end,y,top],[x,y,top],[0,-1,0],deep);
    }
  }
}

function terminal(g,reverse) {
  const f=g.at(.002,.074);
  f.box(-.128,.128,-.111,.096,.002,.014,deep);
  f.box(-.036,.036,.024,.073,.013,.239,caseColor);
  f.box(-.016,.016,.07,.108,.037,.214,graphite);
  f.box(-.06,.06,.016,.063,.182,.259,graphite);
  monitor(f.at(0,-.047,.083),.485,.288,.129);
  keyboard(g.at(-.016,-.188,.001,-.014));
  const mouse=g.at(.23,-.186,0,-.081);
  mouse.turn(0,0,[[.002,.027],[.008,.031,caseColor],[.026,.024,graphite],[.034,.012,graphite]],10,graphite);
  mouse.box(-.006,.006,.006,.026,.024,.033,deep);
  g.box(-.35,-.211,-.21,-.016,.001,.0018,paper);
  for(let i=0;i<7;i++)g.box(-.342,i===6?-.277:-.228,-.083-.013*i,-.08-.013*i,.0018,.0024,fine);
  wire(g,[[.23,-.162,.013],[.254,-.061,.003],[.247,.053,.006],[.221,.119,.006],[.14,.182,.003],[0,.198,.007]]);
  wire(g,[[-.061,-.128,.012],[-.147,-.07,.006],[-.137,.081,.004],[-.094,.142,.003],[0,.169,.009]]);
  for(const s of [-1,1]) {
    const x=.072*s;
    wire(g,[[x,.127,.153],[x,.189,.095],[x*1.2,.187,.031],[x*1.43,.234,.019],
      [x*1.18,.267,.008],[x*.84,.283,.008],[x*.57,.243,.003],[x*.17,.254,.005],[0,.28,-.05]],
      reverse=== (s>0)?white:cord,.0036);
  }
}

function roller(g,x,y) {
  g.tube([x-.02,y,.029],[x+.02,y,.029],.0285,caseColor,deep,8);
  g.box(x-.014,x+.014,y-.011,y+.011,.031,.073,steel);
}

function display(g) {
  // 50-inch 16:9 panel on a mobile stand.
  const r=1.27/Math.sqrt(337);
  monitor(g.at(0,-.071,.936),r*16+.023,r*9+.03,.03);
  for(const s of [-1,1]) {
    const x=.313*s;
    g.box(x-.026,x+.026,-.211,.211,.067,.101,deep);
    for(const a of [-.187,.187])roller(g,x,a);
    g.box(x*.41-.034,x*.41+.034,-.001,.05,.073,1.44,caseColor);
  }
  g.box(-.359,.359,-.162,.168,.682,.711,deep);
  g.box(-.301,.301,.023,.071,1.091,1.372,graphite);
  g.box(-.295,.295,-.171,.163,.084,.121,caseColor);
  g.box(-.188,.188,-.134,.087,.711,.75,graphite);
  const line=[[.22,.04,1.091],[.193,.129,.968],[.169,.129,.78],[.211,.161,.721]];
  for(let i=0;i<=22;i++) {
    const t=2*pi*i/11;
    line.push([.216+Math.cos(t)*.075,-.013+Math.sin(t)*.096,.718+i*.0008]);
  }
  wire(g,line,cord,.0034);
}

function electronicBoard(g,w,h) {
  const x=w*.5;
  for(const s of [-1,1]) {
    const u=s*(x-.192);
    g.box(u-.018,u+.018,-.235,.235,.064,.101,gray);
    for(const v of [-.212,.212])roller(g,u,v);
    g.box(u-.019,u+.019,.022,.063,.092,h-.03,nickel);
    g.tube([u,.045,.188],[u,.187,.078],.01,nickel);
  }
  g.box(-x,x,-.047,.031,.72,h,gray);
  g.box(-x+.044,x-.046,-.05,-.046,.79,h-.058,nearWhite);
  g.box(-x+.058,x-.056,.03,.035,.801,h-.055,shell);
  for(const a of [h-.063,.721])g.box(-x-.009,x+.009,-.067,.059,a,a+.067,glint);
  g.box(-x+.063,x-.051,-.152,-.063,.725,.754,steel);
  g.box(-.274,.274,-.143,.04,.598,.709,gray);
  g.box(-.201,.202,-.146,-.143,.651,.688,deep);
  for(const s of [-1,1]) {
    g.box(s*x-.025,s*x+.025,-.062,.042,.738,h-.009,white);
    g.tube([x*s,-.05,.752],[x*s,.052,.752],.0135,nickel,shade);
  }
  for(const [i,C] of [red,blue,blackPen].entries())g.tube([-.6+i*.17,-.115,.767],[-.471+i*.17,-.115,.767],.011,white,C,7);
  wire(g,[[-x+.112,.059,1.003],[-x+.127,.08,.651],[-x+.172,.082,.341],[-x+.18,.099,.073],
    [-x+.22,.13,.016],[-x+.321,.097,.011],[-x+.363,.144,.012]],cord,.0038);
}
const blackPen=paint(0x373737);

function accessories(g,w,d,h) {
  const x=w*.5,y=d*.5;
  for(const u of [-x+.008,x-.008])for(const v of [-y+.008,y-.008]) {
    g.box(u-.009,u+.009,v-.009,v+.009,.002,.822,caseColor);
  }
  for(const z of [.019,.257,.832])g.box(-x,x,-y,y,z-.015,z,deep);
  g.box(-x,x,-y-.014,-y,.378,h,graphite);
  g.plane(-x+.025,x-.025,-y-.015,.462,h-.091,ink);
  g.box(-x+.053,x-.048,-.11,.128,.832,.846,white);
  g.box(-.082,.083,-.022,.11,.847,.869,gray);
}
const ink=paint(0x373639);

function coreFitting(g,w,d,h,vent,clocks) {
  const x=w*.5,y=d*.5;
  g.box(-x,x,-y,y,0,h,coat);
  const f=g.at(0,-y,0);
  if(vent) {
    f.plane(-x+.031,x-.031,-.002,.104,h-.113,dark);
    for(let j=0;j<76;j++) {
      const z=.127+j*(h-.245)/76;
      f.box(-x+.031,x-.031,-.015,-.003,z,z+.009,nickel,false);
    }
    f.box(-x,x,-.015,0,h*.496,h*.524,white);
    f.box(-.021,.021,-.014,0,.1,h-.1,white);
  } else {
    readingClock(f.at(.717,0,1.892),clocks,.198);
    f.box(-1.021,-1.017,-.005,0,0,h,shade);
    f.box(.207,.211,-.005,0,0,h,shade);
    f.box(.028,.105,-.017,0,1.019,1.118,steel);
    f.plane(-1.249,-1.056,-.002,1.34,1.65,paper);
    for(let i=0;i<8;i++)f.plane(-1.232,-1.069,-.003,1.361+.031*i,1.369+.031*i,i===7?red:fine);
  }
}

export function studioFitting(it,g,w,d,h,clocks) {
  switch(it.style) {
    case "educationPC":terminal(g,it.reverse);break;
    case "studioDesk":readingTable(g,w,d,h,false);break;
    case "terminalDesk":readingTable(g,w,d,h,true);break;
    case "roomDisplay":display(g);break;
    case "rollingBoard":electronicBoard(g,w,h);break;
    case "roomStand":accessories(g,w,d,h);break;
    case "roomBin":g.box(-w/2,w/2,-d/2,d/2,.015,h,nearWhite);break;
    case "studyVent":coreFitting(g,w,d,h,true,clocks);break;
    case "clockWall":coreFitting(g,w,d,h,false,clocks);break;
    case "caseBase":g.box(-w/2,w/2,-d/2,d/2,0,h,steel);break;
    case "eastReturn":g.box(-w/2,w/2,-d/2,d/2,0,h,coat);break;
    default:return false;
  }
  return true;
}
