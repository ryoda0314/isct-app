// Station junction. Local X points right as seen from the approach,
// -Y points out of a lens, and local Z is height above the pavement.
import { objectFrame } from "./campus3dJoinery.js";
import { junctionMasts } from "./campus3dJunctionPlan.js";
import { junctionPrint } from "./campus3dJunctionInk.js";
import { SIGNAL_LED, SIGNAL_LENS, SIGNAL_PAINT as coat } from "./campus3dSignalCycle.js";

const tau=2*Math.PI, rad=Math.PI/180;
const bronze=[.285,.205,.181,coat], metal=[.295,.297,.29,coat], cap=[.354,.315,.294,coat];
const box=[.18,.184,.198,coat], rim=[.105,.111,.117,1], dark=[.064,.067,.077,1];
const alloy=[.515,.525,.53,coat], back=[.648,.665,.671,coat], enamel=[.85,.84,.814,1];
const relay=[.225,.23,.246,coat], olive=[.035,.37,.26,1];
const angleOf=([x,y],[a,b])=>Math.atan2(b-y,a-x);
const along=([x,y],[a,b],t)=>[x+t*(a-x),y+t*(b-y)];
const length=([x,y],[a,b])=>Math.hypot(a-x,b-y);
const looking=b=>Math.PI-b*rad;

// Store u,v for the fine LED matrix, and the circuit number. The traffic
// light state is a uniform; the triangle and shadow buffers never change.
function emitter(g,y,id,centre,contour,fan=false,finish=SIGNAL_LED) {
  const n=g.world([0,-1,0]);
  const vert=([x,z])=>g.m.vert(...g.pt([x,y,z]),n,
    [.5+(x-centre[0])/.34,.5+(z-centre[1])/.34,id/255,finish/255]);
  for(let i=fan?0:1;i<(fan?contour.length:contour.length-1);i++){
    vert(fan?centre:contour[0]);
    vert(contour[i]);vert(contour[(i+1)%contour.length]);
  }
}
function disc(x,z,r,n) {
  return Array.from({length:n},(_,k)=>[x+r*Math.cos(tau*k/n),z+r*Math.sin(tau*k/n)]);
}

// The round hood is a half cylinder with a slanted opening. Give the
// cut edge a lip and a dark inner surface even when seen from below.
function hood(g,x) {
  const pt=(angle,r,front)=>[x+Math.cos(angle)*r,front?-.137-.173*Math.sin(angle):-.071,Math.sin(angle)*r];
  const a=-.18,step=(Math.PI-2*a)/10;
  for(let j=0;j<10;j++) {
    const b=a+step*j,c=b+step,v=(b+c)*.5;
    const n=[Math.cos(v),0,Math.sin(v)];
    const P=pt(b,.165,true),Q=pt(c,.165,true);
    g.face(pt(b,.165,false),P,Q,pt(c,.165,false),n,rim);
    g.face(P,pt(b,.156,true),pt(c,.156,true),Q,[0,-1,0],box);
    // Inside is seen looking up from the crossing.
    g.face(pt(c,.156,false),pt(c,.156,true),pt(b,.156,true),pt(b,.156,false),n.map(k=>-k),dark);
  }
}
function trafficHead(g,channel) {
  g.box(-.609,.609,-.061,.057,-.196,.196,metal);
  g.box(-.575,.575,.055,.092,-.16,.153,relay);
  for(const s of [-1,1]){
    g.box(.584*s-.022,.584*s+.022,-.078,.084,-.187,.184,box);
    g.box(.42*s-.021,.42*s+.021,.09,.124,-.19,.19,metal);
  }
  for(const [x,code] of [[-.384,2],[0,1],[.384,0]]){
    g.tube([x,-.059,0],[x,-.086,0],.164,rim,dark,18);
    emitter(g,-.091,channel+code,[x,0],disc(x,0,.138,24),true);
    hood(g,x);
  }
}

// Two distinct silhouettes, including a hat brim, elbows, boots and the
// gap between the legs. Their lower and upper lenses have separate hoods.
function person(g,z,walking) {
  const id=walking?7:6,centre=[0,z];
  const poly=(...p)=>emitter(g,-.097,id,centre,p.map(([x,h])=>[x/1000,z+h/1000]));
  const joint=(x,y,a,b,r)=>{
    const d=Math.hypot(a-x,b-y),dx=(b-y)*r/d,dy=(x-a)*r/d;
    poly([x-dx,y-dy],[a-dx,b-dy],[a+dx,b+dy],[x+dx,y+dy]);
  };
  const head=walking?-.018:0;
  emitter(g,-.097,id,centre,disc(head,z+.093,.026,10),true);
  poly([head*1000-33,105],[head*1000+32,105],[head*1000+30,113],[head*1000-34,113]);
  poly([head*1000-22,111],[head*1000+22,111],[head*1000+18,127],[head*1000-19,127]);
  if(walking) {
    poly([-34,66],[2,68],[26,-12],[-17,-23]);
    joint(-19,51,-53,11,10);joint(-53,11,-83,0,10);
    joint(-4,54,44,30,10);joint(43,33,65,-9,10);
    joint(-6,-12,-37,-54,14);joint(-37,-49,-66,-108,13);
    joint(10,-9,33,-68,14);joint(30,-64,69,-97,13);
    poly([-81,-100],[-53,-105],[-56,-124],[-96,-124],[-95,-113]);
    poly([58,-91],[80,-90],[74,-119],[61,-114]);
  } else {
    poly([-32,55],[-18,66],[18,66],[32,55],[24,-31],[-24,-31]);
    for(const s of [-1,1]) {
      joint(30*s,51,42*s,-22,10);
      joint(14*s,-20,18*s,-111,12);
      joint(7*s,-116,34*s,-116,8);
    }
  }
}

function walkHead(g,key) {
  const slim=key==="north",shortHood=key==="west";
  const y=slim ? .037 : .094,x=slim ? .158 : .173;
  const shell=key==="sw"?[.106,.114,.135,coat]:box;
  g.box(-x,x,-.066,y-.02,-.356,.356,shell);
  g.box(.011-x,x-.011,y-.023,y,-.346,.346,(slim||key==="sw") ? shell : relay);
  // S__47104042 has four pressed ribs. The shallow case at the station
  // has a plain rear sheet, visible at 186.120 and 187.105 of IMG_1549.
  if(!slim){
    for(const x of [-.131,-.099,.099,.131])g.box(x-.005,x+.005,y,y+.009,-.309,.318,rim);
    for(const z of [-.306,.31])g.box(-.129,.13,y,y+.007,z-.006,z+.006,rim);
  }
  g.box(-.047,.047,y+.001,y+.009,-.021,.032,[.738,.668,.576,coat]);
  for(const z of [-.012,.001,.014])g.box(-.034,.024,y+.009,y+.011,z,z+.004,metal);
  for(const x of [-.036,.036])g.tube([x,y+.008,.006],[x,y+.012,.006],.005,metal,alloy,5);
  g.tube([0,.002,.352],[0,.002,.396],.041,metal,box,7);
  for(const s of [-1,1]){
    const z=s*.178;
    g.box(-.163,.163,-.085,-.066,z-.166,z+.166,rim);
    // Separate optical plate just behind the solid walking or standing
    // figure. Its scattered light shares that figure's supply circuit.
    emitter(g,-.089,s<0?7:6,[0,z],[[-.146,z-.145],[.146,z-.145],
      [.146,z+.145],[-.146,z+.145]],false,SIGNAL_LENS);
    for(const t of [-1,1]) {
      g.box(x*t-.007,x*t+.007,-.049,slim ? .014 : .038,z-.036,z+.036,metal);
      if(slim){
        g.box(x*t-.01,x*t+.01,-.079,-.032,z-.029,z+.03,relay);
        g.tube([x*t,-.058,z],[x*t+.015*t,-.058,z],.013,alloy,metal,7);
        continue;
      }
      const edge=.163*t;
      if(shortHood){
        // S__47104038 is almost edge-on. Only the upper corners of
        // these visors turn down. A deep side wall obscures the LED.
        g.face([edge,-.087,z+.049],[edge,-.103,z+.049],[edge,-.184,z+.151],[edge,-.087,z+.151],[t,0,0],rim);
        g.box(edge-.007,edge+.007,-.104,-.085,z-.142,z+.054,box);
        g.box(.173*t-.009,.173*t+.009,-.021,.024,z-.016,z+.024,alloy);
      }else g.face([edge,-.087,z-.13],[edge,-.122,z-.13],[edge,-.201,z+.151],[edge,-.087,z+.151],[t,0,0],rim);
    }
    g.box(-.168,.168,slim?-.108:shortHood?-.186:-.205,-.071,z+.149,z+.166,box);
    person(g,z,s<0);
  }
}

// S__47104038 from the station side and 41 across the roadway.
// There is a flared opening over the outer end and a separate white
// vertical fitting at the pivot, both above the hanging red lens.
function westSpeaker(w,H,d,j){
  const x=d-.228;
  w.box(x-.047,x+.04,-.039,.035,H+.035,H+.104,metal);
  const tip=y=>[x,y,H+.103+y*.157];
  for(const [a,b,r,c] of [[.044,.012,.041,metal],[.012,-.031,.052,box],
    [-.031,-.057,.061,box],[-.057,-.081,.068,rim],[-.081,-.096,.077,box]]){
    w.tube(tip(a),tip(b),r,c,c,10);
  }
  w.tube(tip(-.096),tip(-.098),.068,rim,dark,10);
  w.tube(tip(-.098),tip(-.103),.022,box,metal,8);
  w.tube([j,0,H+.034],[j,0,H+.217],.026,back,enamel,8);
  w.tube([j,0,H+.184],[j,0,H+.216],.039,enamel,back,8);
  const path=[[-.101,-.058,.881],[-.151,-.088,.447],[-.212,-.126,.26],
    [-.206,-.151,.133],[-.104,-.152,.051],[.039,-.147,.043],[.104,-.117,.087],
    [.087,-.115,.153],[.019,-.097,.162],[-.051,-.112,.101],[-.179,-.119,-.182]];
  const at=([u,v,z])=>[u,v,H+z];
  for(let i=1;i<path.length;i++)w.tube(at(path[i-1]),at(path[i]),.012,dark,null,5);
}

function vehicleArm(m,ground,s,finishes,night,channel) {
  const {p,end,armZ:z,plateZ,face,reverse}=s;
  const a=angleOf(p,end),d=length(p,end),g=objectFrame(m,ground,p,a);
  g.tube([.052,0,z-.11],[d+.14,0,z],.051,metal,alloy,8);
  g.tube([.086,0,z+.88],[d+.13,0,z+.079],.009,metal,null,5);
  g.tube([.056,0,z-.348],[.5,0,z-.078],.033,box);
  for(const h of [z-.13,z+.82]) {
    g.box(.07,.174,-.082,.082,h-.049,h+.049,metal);
    g.tube([0,0,h-.036],[0,0,h+.036],.124,metal,null,10);
  }
  // S__47104035 shows a pair of brackets supporting opposing faces.
  g.box(d-.056,d+.056,-.04,.04,z-.16,z+.16,metal);
  for(const h of [-.126,.126]){
    g.box(d-.042,d+.042,-.233,.233,z+h-.021,z+h+.021,relay);
  }
  for(const b of [face,reverse]){
    if(b==null)continue;
    const w=objectFrame(m,ground,end,looking(b));
    trafficHead(w.at(0,-.269,z),channel);
  }
  // The thin upper pipe and its raised lettering plate are absent
  // on the Tokyu Store side (S__47104037).
  if(plateZ){
    // The NE station name is closer to the shaft than the lamp. Its
    // upper support ends at y≈260.6 in 09LD4656 and S__47104027.
    const u=d-.047-(s.plateInset||0);
    g.tube([.016,0,plateZ-.028],[u+.06,0,plateZ],.036,metal,alloy,8);
    g.tube([0,0,plateZ-.062],[0,0,plateZ+.018],.117,metal,null,10);
    const t=objectFrame(m,ground,along(p,end,(u-.565)/d),looking(face));
    t.box(-.626,.626,-.114,-.076,plateZ-.253,plateZ+.253,back);
    for(const x of [-.444,0,.444]) {
      t.box(x-.019,x+.019,-.079,-.047,plateZ-.244,plateZ+.244,alloy);
      t.box(x-.03,x+.03,-.051,.048,plateZ-.063,plateZ+.058,metal);
    }
    junctionPrint(finishes,t,"name",0,-.119,plateZ,1.227,.485,night);
  }
  const c=objectFrame(m,ground,along(p,end,(d-.954-(s.plateInset||0))/d),looking(face));
  c.box(-.141,.141,-.118,-.074,z-.54,z+.54,back);
  c.box(-.062,.062,-.08,.03,z-.046,z+.05,metal);
  junctionPrint(finishes,c,"separate",0,-.124,z,.27,1.06,night);
}

export function parkingPlate(g,finishes,night,lorry=false){
  const red=[.754,.107,.175,1],blue=[.067,.205,.48,1];
  if(lorry)for(const z of [1.983,2.41]){
    g.box(-.574,-.064,.018,.056,z-.018,z+.016,alloy);
    g.box(-.151,-.089,-.041,.083,z-.037,z+.037,back);
  }
  const h=g.at(lorry?-.48:0,0,2.451);
  h.tube([0,-.043,0],[0,-.017,0],.208,back,alloy,20);
  h.tube([0,-.042,0],[0,-.049,0],.208,alloy,red,20);
  h.tube([0,-.048,0],[0,-.054,0],.164,red,blue,20);
  h.face([-.13,-.057,.102],[.11,-.057,-.134],[.139,-.057,-.102],[-.101,-.057,.137],[0,-1,0],red);
  h.box(-.174,.174,-.046,-.021,lorry?-.777:-.389,-.211,enamel);
  if(lorry){
    h.tube([0,-.047,-.386],[0,-.055,-.386],.149,alloy,red,18);
    h.tube([0,-.056,-.386],[0,-.059,-.386],.116,red,enamel,18);
    for(const z of [-.395,-.633]){
      h.box(-.08,.019,-.069,-.06,z,z+.056,blue);
      h.box(-.084,.08,-.069,-.06,z-.03,z+.002,blue);
      h.box(.03,.07,-.069,-.06,z,z+.034,blue);
      for(const x of [-.056,.055])h.tube([x,-.068,z-.033],[x,-.073,z-.033],.018,blue,blue,8);
    }
    for(let j=0;j<7;j++)h.box(-.14+j*.04,-.12+j*.04,-.062,-.054,-.731,-.709,blue);
  }else junctionPrint(finishes,h,"arrow",0,-.052,-.30,.302,.162,night);
}

function pushButton(w,finishes,night) {
  // S__47104038, 42. The loop below the sealed push-button housing
  // joins the rear conduit instead of continuing through the pavement.
  w.box(-.068,.068,-.163,-.1,.918,1.106,enamel);
  w.box(-.059,.059,-.175,-.163,.933,1.05,olive);
  w.tube([0,-.174,.996],[0,-.19,.996],.045,alloy,metal,12);
  w.tube([0,-.189,.996],[0,-.202,.996],.035,metal,enamel,12);
  w.box(-.048,.048,-.17,-.162,1.062,1.094,[.065,.221,.354,1]);
  w.box(-.072,.072,-.135,-.088,1.10,1.136,enamel);
  w.box(-.061,.061,-.14,-.102,1.19,1.587,enamel);
  junctionPrint(finishes,w,"button",0,-.144,1.388,.115,.389,night);
  for(const z of [1.007,1.262,1.528])w.tube([0,0,z-.009],[0,0,z+.009],.111,metal,null,10);
  const wire=[[0,-.141,.94],[.008,-.147,.843],[.023,-.144,.805],[.067,-.122,.786],
    [.104,-.091,.796],[.133,-.065,.847],[.124,0,1.04]];
  for(let j=1;j<wire.length;j++)w.tube(wire[j-1],wire[j],.013,rim,null,5);
}

// Southern post, IMG_0720 33.832–34.467 s. The label is taller than the
// plate on the other side of the junction, with a separate blue unit below.
function touchSwitch(w,finishes,night){
  const shell=[.856,.85,.849,1],sleeve=[.253,.216,.218,1];
  const stainless=[.852,.835,.787,.625];
  w.tube([0,0,.68],[0,0,1.843],.12,sleeve,relay,32);
  for(let i=-33;i<=33;i++){
    const a=.045*i;
    const p=(d,z)=>[.1208*Math.sin(a+d),-.1208*Math.cos(a+d),z];
    w.face(p(-.008,.68),p(.008,.68),p(.008,1.836),p(-.008,1.836),[Math.sin(a),-Math.cos(a),0],box);
  }
  for(const z of [.912,1.041,1.154,1.245,1.568,1.891]){
    w.tube([0,0,z-.009],[0,0,z+.009],.125,stainless,alloy,24);
    for(const a of [-1.276,-.737,.636,1.141]){
      const p=(d,h)=>[.1256*Math.sin(a+d),-.1256*Math.cos(a+d),z+h];
      w.face(p(0,-.009),p(.074,-.009),p(.074,.009),p(0,.009),
        [Math.sin(a),-Math.cos(a),0],[.99,.963,.87,.625]);
    }
    w.box(.104,.133,.012,.032,z-.011,z+.011,metal);
  }
  w.tube([-.147,.022,-.07],[-.147,.022,2.181],.023,box,metal,7);
  for(const z of [1.155,1.924]){
    w.box(-.15,-.095,.019,.041,z-.008,z+.008,alloy);
    w.tube([-.147,.022,z-.009],[-.147,.022,z+.009],.026,back,null,7);
  }
  // Chamfer the plate and the smaller projecting control unit. Fasteners
  // are proud of the printed face, visible in profile as the walker passes.
  const plate=(z,r,h,front,rear)=>{
    const outline=[];
    for(let i=0;i<4;i++)for(let t=0;t<=3;t++){
      const a=(i+t/3)*Math.PI/2;
      outline.push([(i===1||i===2?-1:1)*(r-.013)+.013*Math.cos(a),
        (i>1?-1:1)*(h-.013)+.013*Math.sin(a)]);
    }
    for(let i=0;i<outline.length;i++){
      const [x,a]=outline[i],[u,b]=outline[(i+1)%outline.length],d=Math.hypot(u-x,b-a);
      w.face([x,front,z+a],[x,rear,z+a],[u,rear,z+b],[u,front,z+b],[(b-a)/d,0,(x-u)/d],back);
      for(const [y,n,c] of [[front,-1,shell],[rear,1,alloy]]){
        const normal=w.world([0,n,0]);
        for(const [v,t] of [[x,a],[u,b],[0,0]])w.m.vert(...w.pt([v,y,z+t]),normal,c);
      }
    }
  };
  plate(1.403,.062,.206,-.14,-.117);
  junctionPrint(finishes,w,"touch",0,-.141,1.403,.122,.409,night);
  for(const z of [1.211,1.589])for(const x of [-.024,.024]){
    w.tube([x,-.14,z],[x,-.144,z],.0053,alloy,stainless,8);
    w.box(x-.0023,x+.0023,-.145,-.144,z-.0007,z+.0007,box);
    w.box(x-.0007,x+.0007,-.145,-.144,z-.0023,z+.0023,box);
  }
  plate(1.03,.073,.109,-.179,-.101);
  plate(1.062,.055,.043,-.196,-.177);
  w.box(-.047,.047,-.198,-.195,1.03,1.094,[.075,.103,.282,1]);
  junctionPrint(finishes,w,"touchIcon",0,-.2,1.062,.08,.048,night);
  w.tube([0,-.178,.971],[0,-.192,.971],.032,metal,alloy,12);
}

// S__47587336 shows the strap and the U-shaped return to the conduit.
// Only the backs of the disc and supplementary plate are clear in 26/36.
function southWiring(w,H,angle,finishes,night){
  const x=-.178,y=.081;
  w.tube([x,y,-.056],[x,y,H-.132],.043,bronze,metal,9);
  for(const z of [.306,1.155,1.629,2.44,H-.463,H+.284,H+.629]){
    w.tube([0,0,z-.012],[0,0,z+.012],.118,metal,null,12);
    if(z<H){
      w.tube([x,y,z-.009],[x,y,z+.009],.047,cap,null,8);
      w.box(x-.004,-.044,.043,.081,z-.009,z+.009,metal);
    }
  }
  w.box(x-.076,x+.036,y-.059,y+.099,H-.208,H-.125,box);
  for(let i=0;i<4;i++){
    const t=i*.023,wire=[[x-.053+t,y+.093,H-.181],[x-.021+t,.154,H-.261-t*.4],
      [.012+t,.129,H-.297-t*.5],[.125+t,.092,H-.244-t*.65],[.166+t,.068,H-.129],
      [.179+t,.059,H+.244],[.149+t,.05,H+.492],[.101+t,.052,H+.629]];
    for(let j=1;j<wire.length;j++)w.tube(wire[j-1],wire[j],.012,dark,null,5);
  }
  w.line(-.079,.036,-.461,.23,2.41,2.465,.04,alloy);
  const sign=w.at(-.438,.224,.205,looking(138)-angle);
  parkingPlate(sign,finishes,night);
  sign.tube([0,.012,2.061],[0,.012,2.657],.027,back,alloy,8);
  for(const z of [2.145,2.364,2.545]){
    sign.box(-.098,.09,-.022,-.011,z-.015,z+.014,metal);
    sign.tube([0,.012,z-.017],[0,.012,z+.017],.034,alloy,null,8);
  }
}

// In 47104028 the button is seen head-on. In 34/35 the metal bands
// and two conduits are in profile. The short cross-piece above the
// pedestrian arm carries a small loop of spare wire on the north side.
function cornerWiring(w,H,top) {
  const cable=(path,r=.014,color=dark)=>{
    for(let j=1;j<path.length;j++)w.tube(path[j-1],path[j],r,color,null,5);
  };
  w.tube([-.182,.018,-.106],[-.182,.018,H-.052],.039,bronze,metal,8);
  for(const z of [.37,.815,1.234,1.562,2.302,3.044]){
    w.tube([-.182,.018,z-.012],[-.182,.018,z+.012],.044,alloy,null,8);
    w.box(-.189,-.08,.012,.043,z-.012,z+.012,metal);
  }
  cable([[.106,.062,.794],[.039,.115,.765],[-.033,.125,.795],[-.066,.122,.896],
    [-.067,.114,1.94],[-.055,.103,3.393],[-.147,.068,H-.135]],.018);
  for(const z of [.882,1.147,1.348,1.562,2.498,3.013])
    w.tube([0,0,z-.009],[0,0,z+.009],.121,alloy,null,10);
  const h=H+1.038;
  w.box(-.434,.502,-.049,.058,h-.025,h+.026,box);
  for(const x of [-.401,.47]){
    w.tube([-.032,0,top-.018],[x,0,h+.023],.007,metal,null,4);
    w.tube([x,0,h+.035],[x*.872,0,h+.13],.013,metal,alloy,5);
  }
  w.box(-.104,.116,.065,.146,h-.081,h+.164,relay);
  w.tube([.039,.135,h+.069],[.039,.189,h+.069],.037,rim,alloy,8);
  const ring=Array.from({length:19},(_,i)=>{
    const a=tau*i/9;
    return [.342+(.091+i*.001)*Math.cos(a),.032+i*.001,h-.101+.098*Math.sin(a)];
  });
  cable(ring,.006,cap);
  cable([[.436,.038,h-.09],[.425,.04,h-.026],[.344,.04,h]],.008);
  const run=[[.057,.096,top],[.145,.128,h+.175],[.133,.142,H+.679],[.136,.148,H+.302],
    [.179,.13,H+.111],[.154,.133,H-.114],[.057,.123,H-.203],[-.13,.101,H-.228],[-.186,.06,H-.122]];
  for(const s of [0,1])cable(run.map(([x,y,z])=>[x+.018*s,y+.01*s,z-.028*s]),.013);
  w.box(-.209,-.083,-.059,.112,H-.196,H-.089,metal);
}

// S__47104042 viewed from the gate, and IMG_1549 at 202.860 s.
// A second, slimmer tube stands clear of the main shaft. The leads
// loop down in front of it, then turn upwards past the low arm.
function gateWiring(w,H){
  const paint=[.2,.132,.11,1];
  w.tube([-.173,-.017,-.079],[-.173,-.017,H-.216],.043,paint,metal,9);
  w.box(-.238,-.122,-.077,.052,H-.313,H-.161,box);
  w.box(-.271,-.111,-.091,.069,H-.174,H-.147,rim);
  for(const height of [.26,.883,1.187,1.53,1.907,2.647,H-.521]){
    w.tube([-.173,-.017,height],[-.173,-.017,height+.018],.048,metal,null,8);
    w.box(-.176,-.056,-.04,.009,height,height+.021,metal);
  }
  w.tube([0,0,.33],[0,0,1.986],.102,bronze,cap,12);
  w.tube([0,0,1.991],[0,0,2.052],.099,cap,cap,12);
  for(const z of [.352,.507,2.651,H+.437]){
    w.tube([0,0,z],[0,0,z+.019],.114,rim,null,12);
    w.box(-.13,-.084,-.076,-.022,z-.006,z+.023,metal);
  }
  const path=[[-.209,H-.17],[-.265,H-.248],[-.268,H-.359],[-.238,H-.454],
    [-.183,H-.523],[-.102,H-.558],[-.013,H-.562],[.079,H-.547],
    [.152,H-.488],[.198,H-.372],[.221,H-.21],[.225,H-.026],[.207,H+.212],[.178,H+.591],[.162,H+.956]];
  for(let n=0;n<3;n++){
    const p=([x,z])=>[x+n*.021,-.121-.009*n,z+n*.013];
    for(let k=1;k<path.length;k++)w.tube(p(path[k-1]),p(path[k]),.012,dark,null,5);
  }
  for(const z of [H-.094,H+.566,H+.866])w.box(.11,.259,-.143,.039,z-.017,z+.013,metal);
  w.tube([0,0,H+.565],[0,0,H+.607],.116,metal,null,10);
  w.box(.071,.224,-.05,.061,H+.561,H+.614,rim);
}

function raisedArm(w,H,d,rise){
  // Sloping rectangular section. Keep the hanging head vertical.
  const a=.082,b=d-.041;
  const corner=(x,y,z)=>[x,y,H+z+rise*x/d];
  const section=x=>[[-.04,-.04],[.04,-.04],[.04,.04],[-.04,.04]].map(([y,z])=>corner(x,y,z));
  const A=section(a),B=section(b);
  const normals=[[rise/d,0,-1],[0,1,0],[-rise/d,0,1],[0,-1,0]];
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    w.face(A[i],A[j],B[j],B[i],normals[i],i===0?rim:box);
  }
  w.face(...B,[1,0,0],metal);
  w.tube([.081,0,H+.585],[d-.281,0,H+rise+.018],.007,dark,null,6);
  w.tube(corner(d-.276,.061,.036),corner(d-.276,-.062,.036),.024,relay,dark,8);
  const e=w.at(d-.113,0,H+rise);
  e.box(-.029,.029,-.048,.047,-.053,.047,metal);
  e.tube([0,.058,.013],[0,-.056,.013],.018,rim,alloy,7);
  e.tube([0,0,-.032],[0,0,-.078],.036,box,null,8);
  e.tube([0,0,-.073],[0,0,-.104],.055,relay,dark,9);
}

// At the station side, S__47104027 shows the feeder on the side of the
// shaft, a hanging return under the arm and a ribbed upper cabinet.
// The strands merge behind the pole. Their hidden run is inferred.
function stationWiring(w,H){
  const cable=(path,r=.012,c=dark)=>{
    for(let i=1;i<path.length;i++)w.tube(path[i-1],path[i],r,c,null,5);
  };
  w.tube([-.142,-.055,-.05],[-.142,-.055,H-.111],.039,bronze,metal,8);
  for(const z of [1.325,2.031,H-.37,H+.154,H+.918,H+1.008,H+1.429,H+1.907]){
    w.tube([0,0,z-.009],[0,0,z+.009],z>H+.89?.106:.115,z===H+.918?alloy:metal,null,12);
  }
  const boxZ=H+1.929;
  w.box(-.105,.122,-.287,.276,boxZ-.234,boxZ-.165,box);
  const b=w.at(.105,.166,boxZ,.494);
  b.box(-.129,.129,-.103,.128,-.183,.21,relay);
  b.box(-.134,.134,-.118,-.102,-.176,.204,box);
  b.tube([0,-.116,.047],[0,-.126,.047],.082,metal,alloy,12);
  b.tube([0,-.124,.047],[0,-.129,.047],.068,back,relay,12);
  for(const x of [-.137,.137])for(let j=0;j<6;j++){
    const z=j*.054-.135;
    b.box(x-.022,x+.022,-.108,.067,z,z+.017,rim);
  }
  for(let i=0;i<4;i++){
    const t=(i-1.5)*.038;
    cable([[-.139+t,-.078,H-.11],[-.13+t,.003,H-.318],[-.069+t,.091,H-.429],
      [.014+t,.201,H-.436],[.055+t,.263,H-.354],[.061+t,.28,H-.107],
      [.055+t,.267,H+.342],[.085+t,.34,H+.69],[.092+t,.378,H+1.117],
      [.091+t,.34,H+1.388],[.096+t,.204,H+1.58],[.113+t,.184,boxZ-.166]],.012,i%2?rim:box);
  }
  for(const a of [[.061,.279,H-.106],[.092,.378,H+1.117],[.111,.185,H+1.605]]){
    const [x,y,z]=a;
    w.box(x-.077,x+.077,y-.025,y+.025,z-.011,z+.011,metal);
  }
  cable([[.122,-.015,H+.027],[.153,-.072,H-.103],[.243,-.075,H-.16],
    [.335,-.067,H-.091],[.318,-.012,H-.029]],.01);
  w.box(.063,.144,.022,.123,H+.693,H+.738,box);
  cable([[.104,.096,H+.713],[.152,.126,H+.669],[.176,.164,H+.496],
    [.182,.214,H+.431],[.169,.284,H+.455],[.143,.334,H+.679]],.009);
}

// S__47104027–28 and IMG_0720 near 4.67 s. Two small black enclosures
// flank the post. Only the edge of the lower round plate is legible.
function eastWiring(w,H,top){
  w.tube([-.126,.005,-.05],[-.126,.005,H-.15],.03,bronze,cap,8);
  const z=top-.98;
  for(const a of [-1.12,.583]){
    const b=w.at(0,0,z,a);
    b.box(-.094,.094,-.211,-.082,-.148,.169,box);
    b.plane(-.089,.089,-.217,-.137,.162,rim);
    b.tube([0,-.212,.059],[0,-.225,.059],.042,metal,alloy,9);
    b.tube([0,-.223,.059],[0,-.23,.059],.028,metal,dark,9);
    b.plane(-.047,.047,-.219,-.094,-.069,alloy);
  }
  for(const h of [.732,1.707,2.196,2.886,H+.091,H+.588,H+1.39,z-.179,z+.173,top-.458])
    w.tube([0,0,h-.011],[0,0,h+.011],h>4.8?.101:.117,metal,null,10);
  const feed=[[.047,-.178,z-.135],[.067,-.159,z-.382],[.081,-.135,H+1.392],
    [.133,-.093,H+.576],[.176,-.065,H+.025],[.169,-.053,H-.171],
    [.106,-.052,H-.266],[.013,-.052,H-.28],[-.124,-.026,H-.177]];
  for(let j=1;j<feed.length;j++)w.tube(feed[j-1],feed[j],.018,dark,null,5);
  for(const [x,y,h] of [feed[2],feed[3],feed[4]]){
    w.tube([0,0,h],[x,y,h],.013,alloy,cap,6);
    w.tube([x,y,h-.021],[x,y,h+.021],.027,metal,alloy,6);
  }
  w.tube([-.075,0,2.886],[-.536,-.051,2.886],.022,alloy,metal,7);
  w.tube([-.53,-.051,2.886],[-.548,-.051,2.886],.127,alloy,back,12);
  w.tube([-.541,-.051,2.886],[-.519,-.051,2.886],.064,metal,alloy,9);
}

// Back of the short walking arm, IMG_1549 183.182, 186.120, 187.105
// and 188.105. The weatherhead bends away from the mast. Its downpipe
// is distinct from the narrow black wire going up past the arm.
function northWiring(w,H,top){
  const run=(points,r,colour,n=6)=>{
    for(let i=1;i<points.length;i++)w.tube(points[i-1],points[i],r,colour,null,n);
  };
  const pipe=[[-.142,.051,-.042],[-.142,.051,H-.414],
    [-.151,.051,H-.366],[-.182,.051,H-.331],[-.241,.051,H-.302]];
  run(pipe,.04,bronze,8);
  w.tube([-.234,.051,H-.299],[-.3,.051,H-.279],.069,cap,dark,9);
  run([[-.288,.051,H-.296],[-.337,.051,H-.361],[-.365,.052,H-.462],
    [-.353,.066,H-.548],[-.299,.071,H-.649],[-.212,.066,H-.737],[-.092,.069,H-.788]],.011,dark);
  for(const z of [.156,.816,1.203,2.213,H-.47]){
    w.tube([-.142,.051,z-.014],[-.142,.051,z+.014],.046,cap,null,7);
    w.box(-.146,-.082,.027,.086,z-.007,z+.01,bronze);
  }
  for(const z of [.694,.771,.887,1.003,1.88,2.381,H-.047,H+.022,H+.597]){
    w.tube([0,0,z-.01],[0,0,z+.01],.115,z<2.4?back:rim,null,12);
    w.box(-.093,-.029,.068,.112,z-.015,z+.014,metal);
  }
  run([[.232,.037,H-.011],[.199,.06,H-.153],[.171,.077,H-.173],
    [.146,.09,H-.165],[.099,.114,H-.033],[.078,.102,H+.383],[.072,.088,top-.34]],.009,dark);
  // Two dark rectangular plates with a common bracket. The shaft
  // protrudes nearly a metre above them in 1549 179.243–183.182.
  const high=top-.967;
  for(const h of [high-.127,high+.127]){
    w.tube([0,0,h-.016],[0,0,h+.016],.101,metal,null,10);
    w.box(-.066,.066,-.207,.207,h-.019,h+.019,relay);
  }
  for(const side of [-1,1]){
    const y=side*.196;
    w.box(-.089,.089,y-.035,y+.035,high-.205,high+.204,box);
    w.box(-.077,.077,y-.038,y+.038,high-.184,high+.184,rim);
    for(const z of [high-.128,high+.127])
      w.tube([-.093,y,z],[.093,y,z],.014,alloy,metal,6);
  }
  w.tube([0,0,top-.423],[0,0,top-.39],.092,rim,null,10);
  const j=length(junctionMasts.north.p,junctionMasts.north.walk)*junctionMasts.north.pivot;
  w.box(j-.019,j+.019,-.055,.054,H+.041,H+.089,box);
  w.tube([j,-.063,H+.068],[j,.063,H+.068],.012,alloy,metal,6);
  // Small white housing tucked behind the end of the barrier in 188.105 s.
  w.box(.075,.158,-.043,.077,.65,1.017,alloy);
  w.box(.113,.184,-.067,.077,.71,.995,enamel);
  w.box(.184,.187,-.041,.061,.893,.934,[.109,.193,.34,1]);
  run([[.15,.04,.717],[.166,.041,.608],[.144,.047,.563],[.101,.046,.556],[.06,.048,.594]],.014,rim);
}

export function junctionSignal(m,f,groundAt,finishes,night) {
  const s=junctionMasts[f.junctionMast],ground=groundAt(f.coords[0]);
  if(!s || !Number.isFinite(ground))return;
  const {p,walk,ped,height:h}=s,a=angleOf(p,walk),d=length(p,walk);
  const w=objectFrame(m,ground,p,a),tube=w.tube;
  const key=f.junctionMast,gate=key==="sw",west=key==="west";
  w.turn(0,0,[[-.132,.122],[.083,.122,bronze],[.106,gate?.096:.113,cap],[3.521,gate?.091:.104,bronze],
    [3.551,.109,cap],[h-.038,.078,bronze],[h,.084,cap]],18,metal);
  const H=s.walkH??(s.end?3.681:3.665);
  for(const z of [.29,1.81,3.35,H,H+.67,h-1.21]){
    tube([0,0,z-.017],[0,0,z+.017],z>4.6?.099:.116,cap,null,10);
  }
  // Separate cable raceway, stainless bands, termination and junction box.
  if(key==="ne")stationWiring(w,H);
  else if(key==="east")eastWiring(w,H,h);
  else if(key==="north")northWiring(w,H,h);
  else if(key==="se")cornerWiring(w,H,s.armZ);
  else if(gate)gateWiring(w,H);
  else if(s.touchFace!=null)southWiring(w,H,a,finishes,night);
  else tube([-.121,0,-.04],[-.121,0,H-.14],.033,bronze,metal,7);
  w.box(-.172,-.061,-.065,.066,H-.276,H-.149,cap);
  const cable=[[-.13,0,H-.21],[-.212,-.048,H-.291],[-.21,-.096,H-.372],
    [-.147,-.129,H-.439],[-.045,-.143,H-.482],[.073,-.136,H-.474],
    [.155,-.117,H-.431],[.218,-.079,H-.329],[.251,-.051,H-.187],[.259,-.021,H-.032]];
  if(west || key==="nw")for(const r of s.end?[0,1]:[0]){
    const lead=([x,y,h])=>[x,y-.021*r,h-.031*r];
    for(let k=1;k<cable.length;k++)tube(lead(cable[k-1]),lead(cable[k]),r?.012:.017,dark,null,5);
  }
  w.box(.212,.297,-.056,.026,H-.139,H-.022,relay);
  tube([0,0,H-.23],[0,0,H-.204],.114,cap,null,10);
  const boxZ=h-1.118;
  if(key!=="east" && key!=="ne" && key!=="north"){
    w.box(-.12,.119,.081,.218,boxZ-.174,boxZ+.177,relay);
    w.plane(-.08,.079,.079,boxZ-.108,boxZ-.08,alloy);
  }
  if(s.cabinet) {
    w.box(-.21,.21,.093,.327,.43,1.119,box);
    for(const x of [-.131,-.054,.093])tube([x,.202,.43],[x,.202,.003],.029,rim);
    w.box(-.161,-.061,.33,.333,.901,.972,back);
  }
  // Rectangular arm, suspension wire, pivot, and speaker.
  if(s.walkRise)raisedArm(w,H,d,s.walkRise);
  else{
    w.box(.082,d,-.04,.04,H-.044,H+.044,box);
    tube([.08,0,H+.664],[d-.083,0,H+.041],.008,metal,null,5);
    if(key==="ne"){
      tube([d-.059,0,H+.02],[d+.016,.033,H-.002],.043,relay,dark,8);
      tube([d+.014,.031,H],[d+.079,.138,H-.071],.067,box,dark,9);
    }else if(!west)tube([d-.105,.088,H+.078],[d-.105,-.092,H+.078],.044,relay,dark,8);
  }
  w.box(.084,.209,-.068,.068,H-.077,H+.077,metal);
  const j=d*(s.pivot??.548),pivot=H+(s.walkRise||0)*j/d;
  if(west)westSpeaker(w,H,d,j);
  if(key==="north" || gate){
    // The fork is hollow beneath the square beam. Two clamp plates
    // carry the cross bolt, a swivel collar and the short vertical pin.
    const f=w.at(j,0,pivot);
    f.box(-.062,.062,-.054,.054,-.051,.051,box);
    for(const sign of [-1,1]){
      const x=sign*.049;
      f.box(x-.009,x+.009,-.048,.048,-.135,-.035,relay);
      for(const side of [-1,1])
        f.tube([x,side*.046,-.105],[x,side*.057,-.105],.013,metal,alloy,6);
    }
    f.tube([-.069,0,-.121],[.069,0,-.121],.015,metal,alloy,7);
    f.tube([0,0,-.185],[0,0,-.117],.021,relay,null,8);
    f.tube([0,0,-.148],[0,0,-.127],.046,box,metal,9);
  }else{
    w.box(j-.061,j+.061,-.054,.054,pivot-.071,pivot+.069,metal);
    w.box(j-.044,j+.044,-.044,.041,pivot-.127,pivot-.079,relay);
    tube([j,-.053,pivot-.096],[j,.056,pivot-.096],.016,alloy,metal,7);
    tube([j,0,pivot-.193],[j,0,pivot-.052],.041,box,null,7);
  }
  const pos=w.xy(j,0),r=objectFrame(m,ground,pos,looking(ped));
  walkHead(r.at(0,0,pivot-(key==="north" ? .573 : .559)),key);
  // Edge-on from the west (47104034/35), face-on from the north (28).
  if(f.junctionMast==="se")parkingPlate(objectFrame(m,ground,p,looking(358)),finishes,night,true);
  if(s.button)pushButton(objectFrame(m,ground-(gate?.078:0),p,looking(s.buttonFace??(ped+180))),finishes,night);
  if(s.touchFace!=null)touchSwitch(objectFrame(m,ground,p,looking(s.touchFace)),finishes,night);
  if(s.end)vehicleArm(m,ground,s,finishes,night,f.junctionMast==="sw"||f.junctionMast==="ne"?0:3);
}
