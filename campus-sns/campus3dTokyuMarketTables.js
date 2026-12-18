import { castor } from "./campus3dTokyuFoyer.js";
import { rotateFrom, paint } from "./campus3dTokyuIllustration.js";
import { contactPatch } from "./campus3dTokyuMaterials.js";

const black="#27272b", nickel="#a9a7a6", cream="#fff6da", red="#b62a22", gold="#ffd65d";
const maroon="#7e3548", brite="#fffdf4", pine="#204938";
const halfTurn=Math.PI;

// Produce delivery cart. The shelves are different in size from the crates
// on top. The front casters appear in four views from 41.125 to 42.5 s.
function loadCart(m) {
  for (const side of [-1,1]) {
    for (const end of [-1,1]) {
      castor(m,side*.151,end*.339,.053,.053);
      m.turned(side*.151,end*.339,[[.083,.027],[.148,.029]],nickel,7);
    }
    const x=side*.209;
    m.tube([[x,.291,.111],[x,.399,.174],[x,.432,.671],[x,.454,.847],
      [x*.84,.451,.896],[x*.71,.44,.906]],.013,"#66696f",7);
    m.box(x,.404,.109,.022,.06,.087,nickel);
    m.box(x,.399,.633,.022,.07,.074,"#808083");
  }
  m.tube([[-.164,.441,.907],[.164,.441,.907]],.015,"#555458",7);
  for(const z of [.19,.694]) {
    m.box(0,0,z-.041,.448,.808,.034,"#74747e");
    m.box(0,0,z-.013,.462,.835,.013,"#bdbac0");
    m.box(0,-.045,z-.001,.396,.722,.003,"#93939a");
    m.box(0,-.382,z,.16,.025,.003,"#585964");
    if (m.detail)for(let j=0;j<5;j++)m.box(0,-.27+.132*j,z+.001,.375,.016,.002,"#9998a1");
  }
  function carton(w,d,h,label,tilt,x,y,z){
    const k=m.v.length;
    const light="#dabb82",paper="#e0c592",tape="#c1a06c",brown="#624538";
    const F=-d*.5;
    m.box(0,0,z,w,d,h,paper);
    m.box(0,0,z+h,.077,d,.004,tape);
    if(m.detail) {
      m.box(0,0,z+h+.004,.002,d,.002,brown);
      m.box(0,0,z+h+.005,w*.966,.07,.002,light);
    }
    for(const s of [-1,1])m.box((w/2+.001)*s,0,z+.021,.006,d-.003,h-.042,light);
    if(label===1){
      m.box(0,F-.004,z+.064,w*.764,.006,h*.424,brown);
      m.text("北海道産人参",0,F-.008,z+.082,w*.674,.039,cream,0);
    }else if(label===2){
      const {ribbon,spot,polygon}=paint(m,F-.005);
      polygon([[w*.5,z+.014],[w*.5,z+h-.008],[-w*.479,z+.009]],"#b45a36");
      spot(.087,z+.104,.063,.054,"#b74b2b");
      ribbon([-.173,z+.014],[.04,z+.071],-.017,.017,"#bc4b2c");
      m.box(0,F-.002,z+h-.032,w*.92,.007,.025,brown);
      m.text("かき",-.091,F-.008,z+.088,.106,.049,"#41332b",0);
      m.text("福岡",.107,F-.012,z+.087,.106,.049,cream,0);
    }else {
      const {spot}=paint(m,F-.004);
      spot(.027,z+.097,.055,.043,"#d79754");
      spot(0,z+.143,.017,.012,pine,.56);
      if(m.detail)m.text(label?"梨":"JA",-.102,F-.011,z+.076,.06,.064,brown,0);
    }
    if(m.detail){
      const j=m.v.length;
      m.text("青果",0,-w/2-.005,z+.063,.124,.046,"#664735",0);
      rotateFrom(m,j,-halfTurn/2);
    }
    rotateFrom(m,k,tilt,x,y);
  }
  carton(.369,.369,.222,3,.137,-.009,-.041,.191);
  carton(.386,.39,.226,2,.005,.005,-.172,.695);
  carton(.454,.401,.19,1,.041,-.043,-.165,.921);
  carton(.408,.365,.211,0,.026,-.047,.215,.695);
  const crate=(x,y,z,w,d,h,color)=>{
    m.box(x,y,z,w,d,.018,color);
    m.box(x,y,z+.027,w-.012,d-.015,h-.061,"#142522");
    for(const s of [-1,1]){
      m.box(x+s*(w/2-.015),y,z+.012,.023,d,h-.025,color);
      m.box(x,y+s*(d/2-.012),z+.037,w,.018,h-.101,color);
      for(const e of [-1,1])m.box(x+s*(w/2-.017),y+e*(d/2-.017),z,.034,.034,h,color);
      if(m.detail){
        for(let i=0;i<11;i++)
          m.box(x+(i-5)*w/12,y+s*d*.5,z,.012,.014,h-.015,"#244339");
        for(let i=0;i<7;i++)m.box(x+s*w*.5,y+(i-3)*d/8,z,.012,.013,h-.015,"#234037");
      }
      for(const a of [h-.06,h-.021,.031]){
        m.box(x,y+s*d*.5,z+a,w,.022,.017,color);
        m.box(x+s*w*.5,y,z+a,.022,d,.017,color);
      }
    }
  };
  crate(-.037,.208,.906,.538,.39,.262,"#202528");
  crate(-.058,-.165,1.11,.573,.326,.245,"#19312b");
}
// The tall offers have a separate slotted foot and two clips, seen end-on
// from the door. The smaller red arrows sit on the chilled cases.
function bannerArt(m,style,z,w=.287,h=.436) {
  const paper="#fffcf1",ink="#382e2b";
  for(const a of [0,halfTurn]){
    const k=m.v.length;
    const {polygon,spot,stroke}=paint(m,-.005,0,z);
    if(style==="sale"){
      polygon([[-w/2,h],[-w/2,.09],[0,.004],[w/2,.09],[w/2,h]],red);
      m.text("SALE",0,-.011,z+h-.115,w*.797,.079,gold,0);
      m.text("本日の",0,-.011,z+h-.182,w*.535,.047,brite,0);
      m.text("お買得品は",0,-.011,z+h-.242,w*.862,.046,brite,0);
      m.text("こちら",0,-.011,z+h-.301,w*.544,.045,brite,0);
      spot(0,.067,.026,.027,gold);
      stroke([[0,.076],[0,.057]],.004,red);
    }else{
      polygon([[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]],paper);
      if(style==="dashi"){
        m.box(0,-.008,z+h-.085,w,.002,.084,"#292948");
        m.text("店長の",-.091,-.013,z+h-.061,.094,.026,paper,0);
        m.text("激推し",.053,-.013,z+h-.068,.16,.047,gold,0);
        m.text("だしの風味を",0,-.013,z+h-.19,w*.834,.037,ink,0);
        m.text("存分に",.041,-.013,z+h-.243,.151,.041,ink,0);
        spot(.037,.088,.084,.063,"#e9cb87");
        spot(.049,.092,.068,.052,"#b87245");
        if(m.detail)for(let i=0;i<6;i++)spot(.038+.034*Math.cos(i),.089+.019*Math.sin(i),.025,.012,cream,i*1.3);
      } else if(style==="season"){
        for(let i=0;i<27;i++){
          const u=i/27*halfTurn*2;
          const bx=w*.448*Math.cos(u),by=h*.5+h*.463*Math.sin(u);
          if(Math.abs(Math.sin(u))>.559&&Math.abs(Math.cos(u))<.788)
            spot(bx,by,.034,.022,[red,gold,"#dc8946",pine][i%4],u);
          else spot(bx,by,.008,.01,[red,gold,"#77984f"][i%3],u);
        }
        m.text("Happy",0,-.016,z+h*.557,w*.551,.033,maroon,0);
        m.text("Christmas",0,-.016,z+h*.44,w*.83,.034,maroon,0);
      }else{
        m.box(0,-.009,z+h-.084,w,.004,.07,"#9db14c");
        m.text("おすすめ",0,-.015,z+h-.069,w*.791,.031,paper,0);
        m.text("こだわり",0,-.015,z+h-.143,w*.562,.028,pine,0);
        for(let i=0;i<5;i++)
          m.box(.006,-.009,z+.144+.021*i,w*(.381+.145*(i%3)),.003,.005,nickel);
        m.text("V",0,-.014,z+.041,.062,.064,pine,0);
      }
    }
    rotateFrom(m,k,a);
  }
}
function standFlag(m,style){
  // Pole centre is the local origin. The cloth extends towards negative x.
  m.box(0,0,.001,.312,.153,.009,black);
  for (const s of [-1,1]) m.box(s*.113,-.094,.001,.086,.068,.009,black);
  m.turned(0,0,[[.009,.039],[.021,.044],[.061,.023]],black,10);
  m.turned(0,0,[[.056,.009],[1.144,.009],[1.15,.006],[2.204,.006]],black,7);
  m.turned(0,0,[[1.103,.017],[1.162,.017]],black,7);
  const arm=m.v.length;
  m.tube([[0,0,2.199],[-.013,0,2.23],[-.039,0,2.236],[-.379,0,2.236]],.006,black,6);
  m.box(-.188,0,2.189,.366,.005,.004,black);
  for(const x of [-.322,-.069])m.box(x,-.003,2.154,.015,.013,.05,"#cac3bd");
  const k=m.v.length;
  bannerArt(m,style,1.735,.305,.435);
  rotateFrom(m,k,0,-.196,0);
  if(style==="season")rotateFrom(m,arm,-halfTurn/2+.024);
}
function flagClip(m) {
  m.turned(0,.175,[[.048,.006],[.398,.006]],black,6);
  m.tube([[-.134,.002,.439],[.142,.002,.439],[.143,.174,.431],[.016,.174,.396]],.006,black,6);
  bannerArt(m,"sale",0,.262,.423);
}

// The wine-coloured bin next to the refrigerated case projects into the
// inner aisle by 45 cm. The bin is visible through the whole 214–216 s turn.
function steamedBuns(m) {
  m.box(0,0,.005,.454,.452,.644,maroon);
  for(let j=0;j<4;j++) {
    const k=m.v.length;
    m.box(0,-.225,.649,.455,.005,.008,"#bf8d8b");
    for(const [i,line] of ["新宿中村屋","本格の味わい","包み込みました"].entries()){
      const x=i===0?.122:.081-i*.054;
      if(!m.detail&&i)continue;
      for(const [q,ch] of [...line].entries()){
        const small=i===0&&q<2,w=small?.027:i===0?.048:.034;
        m.text(ch,x,-.23,.585-q*(i===0?.051:.041),w,w,cream,0);
      }
    }
    const {spot,ribbon}=paint(m,-.231);
    spot(0,.146,.167,.114,"#d7c5b0");
    spot(-.064,.163,.094,.094,"#fffbeb",.33);
    spot(.078,.169,.081,.097,"#efe3c6",.3);
    ribbon([-.009,.259],[.036,.064],-.009,.026,"#71452f");
    if(m.detail)for(let i=0;i<17;i++){
      spot(.012+.024*Math.sin(i*2.31),.155+.077*Math.cos(i*4),.012,.009,
        ["#c39a6a","#e9c68b","#82523c"][i%3],i);
    }
    rotateFrom(m,k,j*halfTurn/2);
  }
  // Wrapped buns with knotted tops.
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const x=.142*(i-1),y=.139*(j-1),z=.713+.022*Math.sin(i+j*1.2);
    m.oval(x,y,z,.068,.067,.065,"#f7ead8",m.detail?11:6,5);
    if(m.detail) {
      m.loft([m.ring(x,y,z-.042,.066,.066,8),m.ring(x,y,z+.025,.074,.079,8),
        m.ring(x,y,z+.069,.032,.029,8),m.ring(x,y,z+.087,.026,.021,8),m.ring(x,y,z+.124,.062,.054,8)],"clear");
      m.box(x,y-.069,z-.036,.042,.011,.09,"#c74c32");
      m.box(x,y-.076,z-.022,.021,.004,.053,cream);
      m.box(x,y,z+.082,.058,.05,.014,"#dc9d48");
    }
  }
}
function dumplingCase(m){
  const width=1.786,depth=1.382,steel="#bab7b2",body="#62616b",slate="#3a3638";
  m.box(0,0,0,1.436,1.148,.308,"#232224");
  m.box(0,0,.275,width,depth,.382,body);
  for(const side of [-1,1]) {
    const y=.688*side;
    m.box(0,y,.642,width,.018,.03,steel);
    m.box(.534*side,y,.463,.233,.01,.119,cream);
    m.box(.534*side,y*1.006,.595,.312,.014,.036,"#939495");
    m.box(0,y,.676,width,.011,.183,"clear");
    m.box(0,y,.851,width,.019,.023,"#201c24");
    m.box(side*.887,0,.648,.019,depth,.027,steel);
    m.box(side*.887,0,.671,.012,depth,.18,"clear");
    m.box(side*.887,0,.851,.019,depth,.023,black);
    m.box(side*.89,0,.65,.029,.045,.532,black);
    m.box(side*.89,side*.039,.898,.043,.454,.023,body);
    for(const end of [-1,1]){
      m.box(end*.842,y,.279,.094,.021,.369,steel);
      m.box(end*.884,y,.666,.036,.035,.201,black);
      if(m.detail){
        m.box(end*.687,y*.819,.084,.118,.021,.025,nickel);
        m.box(end*.684,y*.819,.084,.048,.022,.019,slate);
      }
    }
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.279;
      const k=m.v.length;
      m.box(x,-.701,.591,.189,.013,.069,"#e6ddd4");
      m.box(x-.034,-.71,.625,.071,.005,.009,"#a48473");
      m.box(x+.052,-.711,.599,.062,.006,.019,slate);
      if(m.detail)m.text(i%2?"398":"298",x+.031,-.713,.619,.083,.03,"#382d2b",0);
      rotateFrom(m,k,side===1?halfTurn:0);
    }
  }
  m.box(0,0,.652,width-.05,.631,.24,slate);
  m.box(0,0,.883,width,.673,.041,"timber:#9e7e61");
  m.box(0,0,.947,width-.06,.042,.041,black);
  for (const s of [-1,1]) {
    m.box(0,s*.347,.921,width,.014,.033,"clear");
    m.box(0,s*.324,.912,width,.022,.021,steel);
    m.box(.506,s*.355,.869,.238,.016,.081,cream);
    m.box(-.513,s*.355,.869,.238,.016,.081,cream);
    m.box(.566,s*.483,.655,.503,.329,.013,"#b23b33");
    m.box(-.387,s*.483,.655,.693,.321,.013,"#e7dece");
    if(m.detail)for(let i=-3;i<=3;i++) {
      const x=i*.226;
      m.box(x,s*.531,.664,.004,.293,.121,"clear");
      m.box(x,s*.332,.91,.004,.182,.081,"clear");
    }
  }
  // Independent price cards on thin stalks.
  for (const x of [-.668,.36]) {
    m.box(x,0,.923,.008,.009,.371,black);
    m.box(x,0,1.273,.222,.018,.139,cream);
    for(const a of [0,Math.PI]) {
      const k=m.v.length;
      m.box(0,-.013,1.289,.206,.007,.019,"#b99b58");
      m.text(x>0?"298":"368",.039,-.019,1.317,.076,.039,red,0);
      rotateFrom(m,k,a,x,0);
    }
  }
  contactPatch(m,0,0,.666,1.89,.769,.49);
}
export const marketTableModels={
  loadCart:{size:[.462,.836,1.355],draw:loadCart},
  bunTower:{size:[.454,.452,.867],draw:steamedBuns},
  dumplingCase:{size:[1.786,1.382,1.412],draw:dumplingCase},
  saleFlag:{size:[.312,.156,2.242],draw:m=>standFlag(m,"sale")},
  christmasFlag:{size:[.312,.156,2.242],draw:m=>standFlag(m,"season")},
  soupFlag:{size:[.312,.156,2.242],draw:m=>standFlag(m,"dashi")},
  greenFlag:{size:[.312,.156,2.242],draw:m=>standFlag(m,"green")},
  saleClip:{size:[.262,.174,.446],draw:flagClip}
};
export function arrangeDumplings(L,D,z,H,put,random,seed){
  const sx=L/1.786,sy=D/1.382,h=H/1.412;
  put("tokyu/dumplingCase",L/2,D/2,z,L,D,H,0,[cream,maroon],1.174);
  let n=seed;
  function pack(name,x,y,a,dim,angle,color,back=false) {
    put(name,L*.5+x*sx,D*.5+y*sy,z+a*h,dim[0]*sx,dim[1]*sy,dim[2]*h,
      angle+(random(n+=47)-.5)*.15,color,1.085+.095*random(n++),back);
  }
  for (const s of [-1,1]) {
    const turn=s===1?halfTurn:0;
    for(let i=0;i<10;i++){
      const x=(i-4.5)*.168;
      const color=i<3?["#496749","#adbb87"]:i<7?["#ad4935","#dd9d67"]:["#882a2a","#f2b842"];
      for(let j=0;j<2;j++) {
        pack(i%2?"pickles":"poultryTray",x,s*(.447+.154*j),.665,[.16,.143,.084],turn,color);
        if(i<5&&j) pack("franks",x,s*.583,.737,[.159,.129,.074],turn,color);
      }
      pack(i<3?"ramenPack":i<5?"sobaPack":i<9?"frozenPouch":"riceBag",
        x,s*.158,.926,[.152,.193,.181+.042*random(n++)],turn,color);
    }
  }
}
