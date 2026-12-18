// Checkout equipment. All parts are local, including the LCD and number cards.
// Geometry shared between the 14 scanner stations and the 6 payment terminals.
import { paint, rotateFrom, fruitPrint } from "./campus3dTokyuIllustration.js";

const ink="#242328", casework="#19191d", trim="#3e3b40", steel="#a9a8a3", paper="#fffdf7";
const yellow="#f6eb42", pink="#86313c", green="#41816b", navy="#262841", blue="#4c75ae";
const oak="timber:#cbb395", chalk="#eeeae2", screen="lit:#eaebfe";
const pi=Math.PI;
function swivel(m,a,x,y,fn) {
  const start=m.v.length;
  fn();
  rotateFrom(m,start,a,x,y);
}
// Angle the display and the tray around the horizontal axle.
function tilt(m,a,x,y,z,fn) {
  const start=m.v.length;
  fn();
  const s=Math.sin(a),c=Math.cos(a);
  for(let i=start;i<m.v.length;i+=10){
    const dy=m.v[i+1],dz=m.v[i+2],ny=m.v[i+4],nz=m.v[i+5];
    m.v[i]+=x; m.v[i+1]=y+c*dy+s*dz; m.v[i+2]=z-s*dy+c*dz;
    m.v[i+4]=c*ny+s*nz; m.v[i+5]=-s*ny+c*nz;
  }
}
function display(m,self) {
  m.box(0,.005,-.162,.46,.061,.325,ink);
  m.box(0,-.025,-.154,.447,.01,.309,trim);
  m.box(0,-.031,-.146,.435,.006,.292,screen);
  m.box(0,-.035,.103,.435,.003,.043,"lit:#d85948");
  m.text(self?"ポイントカード":"お支払い",0,-.038,.113,.317,.021,"lit:#fffdf6",0);
  for(let i=0;i<2;i++) {
    const x=i?.105:-.105;
    m.box(x,-.035,-.066,.201,.003,.152,"lit:#bdcaed");
    m.box(x,-.037,-.062,.196,.003,.145,"lit:#fafafa");
    if (self) {
      const c=i?"lit:#be2848":"lit:#2164b5";
      m.text(i?"R":"T",x,-.04,-.004,.084,.053,c,0);
      m.text("POINT",x,-.04,-.036,.084,.018,c,0);
    } else {
      m.box(x,-.04,-.017,.092,.002,.053,i?blue:green);
      m.box(x,-.042,.014,.084,.002,.009,i?ink:"#d9eeaa");
      m.text(i?"カード":"現金",x,-.044,-.047,.097,.018,ink,0);
    }
  }
  m.box(0,-.035,-.139,.41,.004,.062,"lit:#8acffc");
  m.text(self?"もっていない":"お支払い方法",0,-.04,-.122,.22,.022,"lit:#315588",0);
  if(m.detail) {
    m.box(0,-.047,-.197,.416,.012,.054,"#bd4026");
    m.text("録画中",0,-.056,-.181,.21,.026,"#ffdb6e",0);
    m.box(.263,-.021,-.173,.072,.021,.326,"#faf1a6");
    for(let i=0;i<4;i++){
      const z=.099-i*.075;
      m.box(.262,-.033,z,.057,.002,.033,paper);
      m.box(.262,-.035,z+.034,.057,.002,.009,pink);
      m.box(.262,-.036,z+.012,.042,.002,.014,steel);
    }
  }
}
function terminal(m,self) {
  // Cartesian footprint 1.20 x .79 m (self) or .81 x .68 (payments).
  const dx=self?.048:0, w=self?1.19:.793, d=self?.771:.655;
  m.box(0,0,.007,w-.071,d-.074,.035,ink);
  m.box(0,.008,.042,w-.108,d-.13,.636,casework);
  m.box(0,.005,.636,w-.024,d-.05,.063,trim);
  if(self) {
    // Open trolley slot, with a low side scale and curved bag supports.
    m.box(-.327,-.13,.074,.365,.268,.532,"#0e0f13");
    m.box(-.375,-.012,.65,.425,.72,.036,ink);
    m.box(-.375,-.012,.683,.4,.704,.015,"#e9ddc4");
    m.box(-.38,-.241,.698,.34,.168,.002,paper);
    m.box(-.378,-.284,.701,.29,.033,.002,"#b83a35");
    for(let i=0;i<3;i++)m.box(-.397+i*.075,-.195,.701,.064,.064,.002,"#9b9b9d");
    m.box(-.055,-.353,.579,.27,.016,.046,paper);
    m.text("カート",-.057,-.364,.589,.129,.022,ink,0);
    for(const x of [-.557,-.19]){
      m.tube([[x,-.012,.692],[x,-.012,.94],[x,.016,.976],[x,.244,.976],[x,.262,.946],[x,.262,.7]],
        .0095,steel);
    }
    m.box(-.377,.276,.701,.38,.033,.132,ink);
  }
  // White glass scanner, ticket mouth and pivoting screen.
  m.box(dx-.049,.158,.692,.41,.316,.467,chalk);
  m.box(dx-.049,-.012,.866,.384,.038,.266,"#bdbdb9");
  m.box(dx-.049,-.034,.874,.363,.024,.25,"#f9f8f1");
  m.box(dx-.049,-.05,.888,.325,.018,.223,ink);
  m.box(dx-.049,-.061,.923,.276,.01,.164,"#50555a");
  m.box(dx-.049,-.07,.931,.263,.01,.144,"#192128");
  m.box(dx-.049,-.078,1.055,.252,.006,.007,"lit:#fffdda");
  m.box(dx-.049,-.092,.738,.349,.174,.113,"#f4f3ec");
  m.box(dx-.049,-.181,.774,.177,.011,.019,"#737d8b");
  m.box(dx-.049,-.188,.79,.173,.007,.006,"lit:#5db9fe");
  m.text("レシート",dx-.05,-.184,.81,.12,.018,ink,0);
  m.turned(dx,.182,[[1.148,.049],[1.288,.049]],steel);
  tilt(m,.227,dx-.048,.019,1.354,()=>display(m,self));
  const x=dx+.238;
  m.box(x,.112,.73,.139,.248,.462,"#dfded7");
  tilt(m,.358,x,-.052,.967,()=>{
    m.box(0,.0,-.112,.121,.116,.232,"#f6f6ef");
    m.box(0,-.064,-.091,.104,.02,.181,"#d3d2c8");
    m.box(0,-.077,.033,.083,.008,.051,"#97a899");
    if(m.detail)for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)
      m.box(.027*i,-.078,.008-.022*j,.021,.009,.016,j===3?[pink,"#c09b51",green][i+1]:paper);
  });
  m.box(x,-.078,1.078,.119,.018,.133,ink);
  m.box(x,-.09,1.09,.11,.012,.051,"#83a4c0");
  m.box(x,-.063,.721,.124,.126,.119,trim);
  // Coin opening, note feeder and change trough.
  const a=self?.399:.213;
  m.box(a,-.099,.055,.364,d-.228,.663,ink);
  m.box(a,-d/2+.023,.201,.338,.039,.446,"#303037");
  m.box(a,-d/2+.008,.294,.318,.035,.309,"#101114");
  m.box(a,-d/2-.015,.281,.291,.108,.085,trim);
  m.box(a,-d/2-.058,.341,.275,.024,.041,steel);
  m.box(a,-d/2-.071,.348,.239,.017,.019,navy);
  m.box(a,-d/2-.01,.519,.249,.065,.037,blue);
  m.box(a,-d/2-.045,.531,.188,.01,.012,"lit:#76e79d");
  m.box(a,-.205,.694,.365,.312,.035,ink);
  m.box(a-.061,-.242,.726,.178,.178,.009,"#dfa063");
  m.box(a+.093,-.247,.728,.094,.116,.025,"#f5bf3a");
  m.box(a+.093,-.242,.753,.054,.019,.006,ink);
  if(m.detail) {
    m.box(a,-.084,.735,.294,.122,.002,"#8eb5df");
    for(let i=0;i<3;i++)m.box(a-.078,-.11+i*.02,.738,.107,.01,.001,paper);
    m.box(.115,-.126,.9,.139,.009,.28,yellow);
    m.box(.115,-.133,1.129,.134,.006,.048,ink);
    m.text("注意",.116,-.138,1.142,.096,.02,yellow,0);
    for(let j=0;j<7;j++)m.box(.111,-.132,1.087-j*.021,.088+j%2*.022,.002,.005,"#6d6124");
    m.box(dx-.156,.206,1.393,.201,.078,.082,trim);
    for(let i=0;i<4;i++)m.box(dx-.155,.247,1.404+i*.012,.157,.005,.006,ink);
  }
  const pole=self?.324:.262;
  m.turned(pole,.258,[[.695,.022],[1.679,.022]],paper,8);
  if(self) {
    m.turned(pole,.258,[[1.656,.032],[1.682,.036],[1.742,.036],[1.753,.03]],
      [trim,"lit:#8457ff","lit:#bbabff"],10);
    m.tube([[pole,.253,1.264],[pole,.253,1.974],[pole,.246,2.019],[pole,.2,2.032],
      [pole,-.087,2.032]],.013,paper);
    m.turned(pole,-.064,[[1.994,.02],[2.014,.038],[2.042,.038]],["#484451",paper],10);
    m.box(pole,-.063,1.977,.026,.025,.018,"#1d1828");
  }
}

function selfBadge(m,n) {
  m.box(0,0,0,.172,.011,.225,paper);
  m.box(0,-.006,.006,.163,.004,.214,pink);
  paint(m,-.009).spot(0,.112,.069,.074,paper);
  m.text(String(n),0,-.01,.065,n<10?.077:.117,.097,pink,0);
  const hand=n<=8?1:-1;
  m.box(0,.003,.219,.011,.009,.071,paper);
  m.tube([[0,0,.279],[hand*.12,0,.279],[hand*.159,0,.257],[hand*.159,0,-.59]],.011,paper,7);
}
function paymentBadge(m,n) {
  m.box(0,0,0,.133,.015,.243,paper);
  m.box(0,-.009,.003,.127,.009,.184,navy);
  paint(m,-.014).spot(0,.095,.058,.071,paper);
  m.text(String(n),0,-.016,.046,.098,.102,navy,0);
  m.text("お支払",0,-.016,.202,.124,.029,navy,0);
  m.turned(0,.017,[[-.08,.017],[.317,.017]],paper);
  m.turned(0,.017,[[.299,.029],[.309,.038],[.367,.038],[.38,.029]],
    [trim,"lit:#6a4af9","lit:#b7a6ff"],12);
}
function counterLight(m,n) {
  m.turned(0,0,[[.408,.014],[.826,.014]],ink);
  m.box(0,0,.408,.354,.354,.022,trim);
  m.box(0,0,.009,.347,.347,.401,"lit:#ebf0ff");
  for(let i=0;i<4;i++)swivel(m,i*pi/2,0,0,()=>{
    m.text(String(n),0,-.175,.132,.188,.251,navy,0);
    m.text("CHECKOUT",0,-.176,.041,.294,.036,"#6a7191",0);
  });
  tilt(m,-pi/2,0,0,.007,()=>m.text(String(n),0,0,-.098,.135,.206,navy,0));
}
function checkLane(m) {
  m.box(0,0,.005,1.444,.522,.066,ink);
  m.box(0,0,.069,1.4,.533,.656,"#201d20");
  m.box(0,0,.722,1.48,.596,.042,trim);
  m.box(0,0,.755,1.482,.593,.026,"#fff8e1");
  m.box(.187,.051,.779,.315,.309,.285,"#cfcfc3");
  m.box(.18,-.025,1.025,.285,.162,.232,"#e7dfd0");
  m.turned(.118,.04,[[1.114,.036],[1.369,.036]],"#7a7478");
  m.box(.086,.021,1.221,.4,.077,.302,"#f3f0e8");
  m.box(.086,-.019,1.234,.38,.013,.272,ink);
  m.box(.084,-.03,1.242,.335,.012,.253,"lit:#ecf4fc");
  m.box(.084,-.038,1.257,.336,.003,.042,"lit:#719dd1");
  m.text("東急ストア",.087,-.04,1.393,.265,.031,pink,0);
  m.box(-.527,.071,.781,.133,.159,.154,"#9e998e");
  m.box(-.529,.036,.926,.184,.191,.11,"#ecebe7");
  m.box(-.539,-.064,.975,.139,.008,.023,ink);
  m.box(-.539,-.067,.988,.1,.007,.005,"lit:#75dbd0");
  m.turned(.315,-.174,[[.776,.046],[1.249,.018]],chalk);
  m.box(.316,-.18,.879,.187,.019,.352,paper);
  m.text("お知らせ",.316,-.192,1.126,.139,.026,pink,0);
  for(let i=0;i<5;i++)m.box(.316,-.192,.928+i*.032,.134,.005,.009,i===0?pink:steel);
  if(!m.detail)return;
  m.box(.585,-.034,.778,.164,.34,.024,steel);
  m.box(.586,-.039,.798,.15,.236,.013,"#34373a");
  m.box(.572,-.018,.81,.112,.012,.003,"lit:#e03822");
  for(const x of [-.566,-.32,.358]) {
    m.box(x,.263,.062,.017,.014,.654,"#484446");
    m.box(x+.103,.266,.577,.166,.003,.026,steel);
  }
}
function suspend(m,self) {
  for(const x of [-.329,.329]) m.turned(x,0,[[.342,.004],[.636,.004]],trim,6);
  m.box(0,0,0,.948,.032,.367,"#927558");
  m.box(0,-.015,.005,.94,.01,.357,"lit:#f7e2ab");
  const tone=self?"#984231":"#332b26";
  m.text(self?"セルフレジ":"有人レジ",0,-.024,.132,.819,.146,tone,.006);
  m.text(self?"Self-checkout":"Staffed-checkout",0,-.024,.035,.609,.058,tone,0);
}
function clock(m) {
  const disk=paint(m,-.05);
  m.turned(0,.004,[[0,.012],[.504,.012]],ink);
  m.oval(0,0,.246,.244,.053,.244,"#88847d",24);
  disk.spot(0,.246,.238,.238,"#adafab",0,48);
  disk.spot(0,.246,.218,.218,chalk,0,48);
  for(let i=0;i<60;i++) {
    const a=i*pi/30,x=Math.sin(a),z=Math.cos(a),len=i%5?.191:.176;
    disk.stroke([[x*len,.246+z*len],[x*.207,.246+z*.207]],i%5?.0016:.0044,ink);
  }
  // Fixed reference setting for the analog clock.
  disk.stroke([[0,.246],[-.066,.134]],.009,ink);
  disk.stroke([[0,.246],[.037,.413]],.006,ink);
  disk.spot(0,.246,.016,.016,trim);
}
function checkoutPost(m,tall) {
  m.turned(0,0,[[.004,.183],[.018,.183],[.031,.106],[.044,.026],[.82,.019],[.83,.037],[.931,.037]],ink);
  if(!tall)return;
  m.box(0,0,.047,.128,.058,1.597,ink);
  m.box(0,-.031,1.114,.12,.008,.518,"#263462");
  m.text("有人",0,-.04,1.471,.112,.053,paper,0);
  m.text("レジ",0,-.04,1.355,.116,.058,paper,0);
  for(const [i,c] of [..."こちらでお待ちください"].entries())
    m.text(c,0,-.033,1.024-.071*i,.07,.052,paper,0);
}
function strap(m) {
  const n=16;
  for(let i=0;i<n;i++){
    const strip=k=>{
      const x=k/n-.5, z=.13*x*x*4;
      return [[x,0,z],[x,0,z+.063]];
    };
    m.face([...strip(i),...strip(i+1).reverse()],"#ca382f",[0,-1,0]);
  }
  m.box(.138,-.016,.006,.42,.006,.22,paper);
  m.text("お並びください",.138,-.022,.151,.399,.034,ink,0);
  paint(m,-.024).polygon([[-.013,.056],[.198,.056],[.198,.035],[.288,.083],[.198,.13],
    [.198,.106],[-.013,.106]],"#b44c3a");
}
function wing(m,notice) {
  m.box(0,0,.014,.967,.064,.979,trim);
  m.box(0,-.033,.067,.916,.007,.891,oak);
  m.box(0,.033,.067,.916,.007,.891,oak);
  m.box(-.281,-.043,.587,.253,.01,.354,paper);
  m.text("ご案内",-.281,-.052,.878,.16,.032,ink,0);
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const x=i*.102-.332,z=.626+j*.125;
    m.box(x,-.05,z,.096,.004,.086,j?"#dfd5d1":"#d2d8db");
    m.box(x,-.05,z-.015,.096,.004,.011,"#bea774");
    m.box(x,-.054,z+.022,.058,.003,.04,i?steel:"#9f7e83");
  }
  if(!notice)return;
  m.tube([[.185,0,.981],[.185,0,2.282],[.182,0,2.309],[.144,0,2.322],[-.252,0,2.322]],.008,ink);
  m.box(-.038,-.01,1.392,.378,.008,.879,paper);
  m.box(-.038,-.016,2.155,.362,.006,.111,pink);
  m.text("フルセルフレジ",-.038,-.022,2.19,.34,.037,paper,0);
  m.box(-.038,-.016,1.992,.363,.006,.161,"#fff3a7");
  m.text("ご利用案内",-.038,-.021,2.086,.28,.031,ink,0);
  for(let i=0;i<13;i++){
    m.box(-.038,-.016,1.471+i*.038,.329,.006,i%5?.009:.021,i%5?steel:pink);
  }
  for(let i=-2;i<=2;i++)m.box(i*.051,-.065,.029,.005,.006,1.142,trim);
  for(let j=0;j<17;j++)m.box(0,-.065,.053+j*.068,.205,.006,.004,trim);
  m.box(0,-.077,.399,.285,.063,.175,paper);
  m.box(0,-.112,.517,.245,.007,.024,"#c3d983");
  for(const x of [-.105,.105])m.turned(x,-.12,[[.005,.09],[.08,.09],[.088,.035],[.059,.034]],
    [chalk,paper,steel]);
}

function umbrellas(m) {
  for(const x of [-.221,.221]){
    for(const y of [-.22,.22])m.oval(x,y,.042,.03,.017,.039,trim,7,4);
    m.box(x,0,.068,.024,.517,.027,paper);
    m.tube([[x,-.14,.078],[x,-.14,1.132],[x,-.124,1.191],[x,-.09,1.209],
      [x,.119,1.209],[x,.145,1.177],[x,.145,.078]],.011,paper);
  }
  m.box(0,0,.097,.456,.318,.039,steel);
  for(const [y,h] of [[-.103,1.026],[.123,1.167]]){
    m.box(0,y,h-.158,.464,.017,.024,steel);
    for(let i=-4;i<=4;i++){
      const x=i*.047,z=h-.016*((i+4)%3);
      m.turned(x,y,[[.118,.006],[.217,.017],[z-.217,.023],[z-.184,.018],[z-.161,.012]],
        [ink,"#e5e7e6",steel,ink],7);
      m.tube([[x,y,z-.17],[x,y,z-.051],[x,y-.016,z-.011],[x,y-.041,z],
        [x,y-.073,z-.017],[x,y-.077,z-.066]],.0105,steel);
      if(m.detail) {
        m.box(x,y-.023,z-.461,.034,.004,.237,paper);
        for(let j=0;j<5;j++)m.box(x,y-.026,z-.343-.017*j,.02,.003,.006,ink);
      }
    }
  }
}
function information(m) {
  m.box(0,.028,0,5.46,.06,.48,oak);
  m.box(0,-.008,.004,5.46,.045,.048,"#947663");
  m.box(0,-.009,0,5.44,.041,.011,"lit:#ffeebc");
  m.text("INFORMATION",0,-.014,.084,1.894,.16,"#fff8ea",.029);
}
function oakScreen(m) {
  // The corner of the foyer is bevelled. Install one continuous skin in
  // the direction of each wall and return a shallow plinth at the floor.
  m.box(0,.009,.047,5.46,.035,3.004,"timber:#ccb28d");
  for(let i=-3;i<=3;i++){
    const x=i*.777;
    m.box(x,-.013,.053,.774,.011,2.989,i%2?"timber:#d3bb97":"timber:#cead85");
    m.box(x-.387,-.009,.057,.004,.017,2.992,"#998062");
  }
  m.box(0,-.015,.008,5.46,.042,.076,"#635349");
  m.box(0,-.013,3.048,5.46,.04,.027,"#917e65");
}
function counterSign(m) {
  m.box(0,0,.009,1.344,.032,.301,"#997f57");
  m.box(0,-.019,.016,1.326,.012,.288,"#e4cf9e");
  const d=paint(m,-.028,-.526,.161);
  d.spot(0,0,.101,.101,ink);
  m.text("i",-.526,-.03,.094,.083,.15,paper,0);
  m.text("サービスカウンター",.117,-.027,.158,.966,.091,ink,0);
  m.text("Service Counter",.117,-.027,.064,.65,.051,ink,0);
  for(const x of [-.39,.39])m.turned(x,0,[[.29,.005],[.764,.005]],ink,6);
}
function serviceBay(m) {
  for(let i=0;i<4;i++) {
    const x=(i-1.5)*.699;
    m.box(x,0,.061,.695,.76,.818,"timber:#c4af8a");
    m.box(x,.365,.1,.603,.04,.711,"#968268");
    for(const s of [-1,1])m.box(x+s*.163,-.37,.054,.009,.052,.8,"#6f5740");
    m.box(x,-.396,.05,.684,.021,.02,trim);
    m.box(x,0,.004,.677,.675,.079,ink);
  }
  m.box(0,0,.837,2.828,.874,.067,"#3e3634");
  m.box(0,0,.904,2.828,.874,.015,"#746a61");
  for(const x of [-.875,.695]){
    m.box(x,.076,.918,.212,.24,.031,ink);
    m.box(x,.121,.935,.049,.059,.301,trim);
    m.box(x,.093,1.106,.384,.076,.293,ink);
    m.box(x,.056,1.126,.358,.009,.244,"#868486");
    m.box(x,.045,1.137,.348,.015,.224,"#2b3433");
    m.box(x,.024,1.143,.347,.016,.069,"#92b9bc");
    m.box(x,-.168,.924,.24,.15,.036,"#dfdcd3");
    m.box(x,-.185,.959,.196,.071,.003,steel);
  }
  m.box(-.141,.023,.916,.667,.54,1.019,"#3c3939");
  m.box(-.141,-.251,.947,.589,.024,.684,"#181719");
  m.box(-.141,-.271,1.45,.334,.041,.137,"#504a45");
  m.box(-.141,-.293,1.49,.299,.009,.033,"lit:#e94239");
  for(let i=0;i<3;i++){
    const x=.292+i*.169;
    m.box(x,-.284,.928,.122,.055,.316,paper);
    m.box(x,-.315,1.124,.105,.005,.054,[pink,blue,green][i]);
    for(let j=0;j<4;j++)m.box(x,-.315,.963+j*.029,.08,.004,.01,steel);
  }
}
function infoPillar(m){
  m.box(0,0,0,.626,.626,3.074,oak);
  m.box(0,0,0,.638,.638,.092,trim);
  swivel(m,pi/2,0,0,()=>fruitPrint(m,-.32,0,1.716,.592,0));
}
const numbered = (prefix,n,size,draw) => Object.fromEntries(
  Array.from({length:n},(_,i)=>[prefix+(i+1),{size,draw:m=>draw(m,i+1)}]));
export const checkoutModels={
  selfTerminal:{size:[1.2,.79,2.05],draw:m=>terminal(m,true)},
  payTerminal:{size:[.81,.68,2.09],draw:m=>terminal(m,false)},
  ...numbered("selfBadge",14,[.172,.026,.29],selfBadge),
  ...numbered("payBadge",6,[.133,.082,.38],paymentBadge),
  ...numbered("laneCube",3,[.354,.354,.826],counterLight),
  scanCounter:{size:[1.487,.6,1.525],draw:checkLane},
  selfBoard:{size:[.948,.043,.636],draw:m=>suspend(m,true)},
  laneBoard:{size:[.948,.043,.636],draw:m=>suspend(m,false)},
  wallClock:{size:[.492,.11,.501],draw:clock},
  lanePost:{size:[.367,.367,1.65],draw:m=>checkoutPost(m,true)},
  cordPost:{size:[.367,.367,.939],draw:m=>checkoutPost(m,false)},
  queueBelt:{size:[1,.052,.23],draw:strap},
  checkoutWing:{size:[.967,.091,.995],draw:m=>wing(m,false)},
  selfNotice:{size:[.967,.091,2.33],draw:m=>wing(m,true)},
  umbrellas:{size:[.478,.561,1.224],draw:umbrellas},
  oakScreen:{size:[5.46,.066,3.075],draw:oakScreen},
  serviceBay:{size:[2.83,.874,1.94],draw:serviceBay},
  counterSign:{size:[1.344,.057,.764],draw:counterSign},
  infoLetters:{size:[5.46,.12,.48],draw:information},
  infoPillar:{size:[.626,.626,3.075],draw:infoPillar}
};
