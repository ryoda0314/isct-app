// Fixtures on the checkout side of the produce islands. The change from
// vegetables to flowers is visible at 120.625, 121.125, 175.125 and 185 s.
import { paint, rotateFrom, fruitPrint } from "./campus3dTokyuIllustration.js";
import { castor } from "./campus3dTokyuFoyer.js";
const ink="#242027", white="#fcfaef", gray="#a6a299", nickel="#948786";
const ash="timber:#c7a689", veneer="timber:#ddc2a5", plum="#92433e";
const green="#547350", cream="#eee4bb";
function displayBase(m,w) {
  m.box(0,.021,.005,w-.029,.509,.095,ink);
  m.box(0,.005,.062,w-.005,.548,.335,ash);
  m.box(0,0,.397,w,.574,.028,veneer);
  for(let i=-1;i<=1;i++)m.box(w*(i-.5)/3,-.273,.072,.003,.005,.316,"#866653");
  m.box(0,.252,.42,w,.038,.957,"#f0dfbd");
  for (const s of [-1,1])m.box(s*(w/2-.01),.08,.068,.019,.408,1.32,ash);
  for(const x of [-w*.25,w*.25]){
    m.box(x,.025,1.326,w*.5,.442,.049,veneer);
    m.box(x,-.184,1.344,w*.5,.031,.034,nickel);
    m.box(x,-.168,1.316,w*.5-.047,.025,.012,"lit:#fffbd8");
    m.box(x,-.207,1.37,w*.5,.009,.062,"clear");
  }
}

function flowers(m) {
  const w=1.87;
  displayBase(m,w);
  m.box(.332,.131,1.37,.037,.033,.31,ink);
  m.box(-.343,.133,1.379,.029,.025,.262,ink);
  // Looking into this bay from V < 7.8, the checkout end is on the left.
  m.box(-.327,.094,1.563,.622,.059,.145,ink);
  for(const z of [1.57,1.694])m.box(-.325,.061,z,.621,.008,.005,"#c9a474");
  m.text("Flower",-.211,.059,1.607,.254,.059,white,0);
  m.text("TOKYU STORE",-.491,.059,1.628,.166,.017,white,0);
  for(let i=0;i<11;i++){
    const x=-.81+i*.162;
    if(i===1||i===2||i===9){
      for(let j=0;j<2;j++){
        const a=x+j*.062-.03;
        m.turned(a,-.022,[[1.376,.028],[1.497,.029],[1.522,.018],[1.544,.017]],"#374c71",8);
        m.turned(a,-.022,[[1.538,.018],[1.562,.019]],"#978534",8);
        m.box(a,-.049,1.403,.036,.008,.058,"#ebdfca");
      }
    }else{
      const h=.164+.036*Math.sin(i*5);
      m.box(x,.005,1.376,.148,.207,h,i%4?"#ddcdcc":"#c9c6b9");
      m.box(x,-.106,1.394,.14,.014,h-.019,white);
      if(m.detail){
        const {spot,stroke}=paint(m,-.115);
        for (const s of [-1,1]){
          stroke([[x,1.41],[x+.041*s,1.412+.59*h]],.004,green);
          spot(x+.041*s,1.425+.58*h,.018,.027,s===1?"#ad5d62":"#ab77a2",s*.1,8);
        }
      }
    }
  }
  for(const i of [0,1,3,5,6,7]){
    const x=-.792+i*.227;
    m.box(x,-.242,.707,.115,.012,.071,ink);
    if(m.detail)m.text(String([398,498,598][i%3]),x,-.252,.731,.087,.026,white,0);
  }
}
function organic(m) {
  const w=2.78;
  displayBase(m,w);
  for(let i=0;i<3;i++){
    const x=(i-1)*.913;
    m.box(x,-.274,.312,.675,.017,.021,nickel);
    m.box(x,-.282,.322,.681,.013,.009,"#efe4d4");
    for(let j=0;j<3;j++){
      const y=-.274+j*.073,z=.432+j*.307;
      m.box(x,(y+.211)/2,z,.906,.211-y,.03,veneer);
      m.box(x,(y+.211)/2,z+.027,.891,.206-y,.012,"#605345");
      m.box(x,y,z-.011,.91,.025,.046,nickel);
      if(j)m.box(x,y+.042,z-.021,.882,.026,.012,"lit:#fffbdb");
      m.box(x,y,z+.039,.909,.006,.083,"clear");
    }
  }
  m.box(.279,.112,1.37,.036,.034,.366,ink);
  m.box(.279,.055,1.579,.767,.068,.211,ash);
  m.text("有機やさい",.279,.017,1.659,.57,.076,"#503426",.002);
  m.text("ORGANIC",.279,.017,1.61,.307,.03,"#664229",0);
  for (const x of [-.951,.844]) {
    const dark=x>0?"#38502a":"#dbc199",fg=x>0?cream:"#312114";
    m.box(x,-.214,.671,.093,.029,.901,dark);
    for(const [i,c] of [...(x>0?"有機野菜":"農家のおすすめ")].entries())
      m.text(c,x,-.233,1.436-i*.089,.069,.067,fg,0);
  }
}

function vegetableScanner(m) {
  const lime="#c7d96c";
  for(const x of [-.174,.174])for(const y of [-.14,.139])castor(m,x,y,.023,.022);
  m.box(0,0,.05,.428,.356,.092,ash);
  m.box(0,0,.137,.433,.351,.388,"#eef4e8");
  m.box(0,0,.512,.445,.362,.02,white);
  m.box(0,.159,.51,.424,.032,.409,white);
  for(const x of [-.198,.198]){
    m.box(x,-.13,.529,.024,.037,.412,white);
    m.box(x,.145,.873,.035,.061,1.033,lime);
  }
  m.loft([m.rect(0,0,.851,.444,.367),
    [[-.222,-.181,.895],[.222,-.181,.895],[.222,.182,.938],[-.222,.182,.938]]],lime);
  m.turned(.044,-.061,[[.895,.041],[.915,.046],[.917,.041]],ink,13);
  m.box(-.114,.047,.915,.121,.067,.01,white);
  m.box(0,.159,.914,.443,.046,.851,lime);
  m.box(0,.131,1.048,.369,.023,.277,ink);
  m.box(0,.115,1.061,.34,.016,.254,"lit:#c2d0e8");
  m.text("ベジチェック",0,.102,1.211,.29,.04,"lit:#33547f",0);
  for(const [i,color] of ["#cd6c56","#f1bc59","#d9d869","#5b9554"].entries())
    m.box((i-1.5)*.072,.098,1.094,.049,.009,.021*(i+1),color);
  m.box(0,.131,1.411,.399,.021,.279,white);
  m.text("野菜摂取量",0,.114,1.559,.336,.062,green,0);
  m.text("測ってみよう",0,.114,1.472,.291,.043,ink,0);
  const {spot}=paint(m,.118);
  for(const [a,b,r] of [[-.151,1.775,.072],[-.067,1.818,.093],[.066,1.821,.107],[.153,1.764,.07],[0,1.779,.112]])
    spot(a,b,r,r,white);
  m.text("ベジチェック",0,.107,1.761,.363,.049,green,0);
  m.text("KAGOME",0,.107,1.707,.177,.031,plum,0);
  for (const i of [0,1,-1]){
    const k=m.v.length;
    const y=i?-.218:-.178;
    for(const [x,z,type] of [[-.106,.268,2],[.084,.384,1],[-.048,.43,4],[.051,.221,3]])
      fruitPrint(m,y,x,z,.087,type);
    m.text("KAGOME",0,y-.004,.316,.143,.026,plum,0);
    rotateFrom(m,k,i*Math.PI/2);
  }
  if(m.detail){
    m.box(0,.082,.528,.125,.131,.012,"#bbbaa1");
    m.turned(.124,-.039,[[.532,.032],[.628,.032],[.659,.015],[.697,.013]],white);
    m.box(.124,-.039,.695,.054,.012,.016,"#eeeeec");
    m.box(.124,-.074,.568,.039,.004,.033,plum);
  }
}
function roasted(m){
  const red="#9c2b25", chalk="#f1ede7";
  for(const x of [-.343,.343])for(const y of [-.376,.376])castor(m,x,y,.041,.039);
  m.box(0,0,.094,.788,.82,.755,red);
  m.box(0,0,.851,.794,.821,.15,ash);
  m.box(0,0,.88,.744,.767,.13,white);
  m.box(0,0,.889,.708,.731,.129,"#949089");
  if(m.detail)for(let j=0;j<9;j++)for(let i=0;i<9;i++){
    const k=Math.sin(i*74.789+j*13.8);
    m.oval((i-4)*.077+.006*k,(j-4)*.081,1.013,.038,.05,.016+.008*k,k<-.4?"#72716d":"#a8a8a6",6,3);
  }
  m.box(0,-.421,.222,.582,.021,.551,ink);
  m.text("本日の焼きいも",0,-.436,.682,.503,.061,chalk,0);
  for(let j=0;j<3;j++){
    const x=(j-1)*.168;
    m.box(x,-.437,.391,.127,.005,.206,"#ac9480");
    m.box(x,-.441,.395,.117,.006,.198,j?ink:white);
  }
  m.text("次回焼きあがり時間",0,-.444,.333,.471,.039,chalk,0);
  m.box(0,-.445,.251,.479,.003,.074,white);
  for(const z of [.269,.305])m.box(0,-.45,z,.014,.004,.014,ink);
  const k=m.v.length;
  m.box(0,-.396,.201,.736,.014,.529,white);
  m.text("焼きいも",0,-.406,.648,.481,.057,"#8d352e",0);
  if(m.detail)for(let j=0;j<4;j++)for(let i=0;i<4;i++)
    m.text(String(9+4*j+i),(i-1.5)*.173,-.409,.549-j*.092,.081,.049,ink,0);
  rotateFrom(m,k,Math.PI/2);
}
function bagging(m){
  for (const x of [-.391,.391])for(const y of [-.231,.231])castor(m,x,y,.027,.028);
  m.box(0,0,.067,.867,.533,.754,ink);
  m.box(0,0,.817,.879,.573,.042,"#d8d7d1");
  for (const x of [-.409,.409])m.box(x,0,.831,.029,.568,.132,ink);
  m.box(-.207,.119,.862,.086,.067,.288,"#28252b");
  m.box(-.207,.121,1.044,.315,.073,.189,ink);
  m.box(-.207,.082,1.061,.281,.012,.15,"lit:#cfd6dc");
  m.box(-.207,.076,1.159,.281,.012,.022,"lit:#555087");
  m.box(-.182,-.079,.862,.261,.125,.025,nickel);
  if(m.detail)for(let i=0;i<6;i++)m.box(-.283+.041*i,-.081,.887,.027,.069,.005,ink);
}

function produceSign(m,vegetables) {
  const bottom=vegetables?.292:.286,width=.61,height=vegetables?.214:.136;
  m.turned(0,0,[[.0,.008],[bottom+.038,.008]],ink,7);
  m.box(0,0,bottom,width,.012,height,white);
  for (const a of [0,Math.PI]) {
    const k=m.v.length;
    if(vegetables) {
      for (const x of [-.217,.212])for (const z of [.354,.428]){
        fruitPrint(m,-.01,x,z,.19,z>.4?2:1);
      }
      m.box(0,-.014,.352,.318,.005,.097,green);
      m.box(0,-.019,.358,.303,.007,.087,white);
      m.text("野菜をとろう",0,-.027,.377,.277,.04,"#35553a",0);
    } else {
      for(let i=0;i<10;i++)for(let j=0;j<2;j++){
        const x=(i-4.5)*.059,z=bottom+.02+.096*j;
        m.box(x,-.008,z-.016,.057,.004,.033,["#d88343","#964835","#ce8936","#b34735","#99a646"][i%5]);
        if(m.detail)fruitPrint(m,-.011,x,z,.037,(i+2*j)%5);
      }
      m.text("今が食べごろ",-.161,-.014,.335,.218,.027,"#64493a",0);
      m.text("旬がおいしい",.103,-.014,.335,.305,.033,"#537546",0);
    }
    rotateFrom(m,k,a);
  }
}
export const gardenModels={
  seasonCard:{size:[.614,.047,.422],draw:m=>produceSign(m,false)},
  eatVeg:{size:[.609,.052,.506],draw:m=>produceSign(m,true)},
  scanner:{size:[.445,.369,1.921],draw:vegetableScanner},
  packingDesk:{size:[.88,.577,1.238],draw:bagging},
  sweetPotatoes:{size:[.793,.84,1.038],draw:roasted},
  flowerStand:{size:[1.87,.575,1.71],draw:flowers},
  organicStand:{size:[2.78,.575,1.791],draw:organic}
};
export function arrangeGarden(flowers,L,D,z,H,put,tag) {
  const size=flowers?gardenModels.flowerStand.size:gardenModels.organicStand.size;
  const sx=L/size[0],sy=D/size[1],sz=H/size[2];
  put("tokyu/"+(flowers?"flowerStand":"organicStand"),L/2,D/2,z,L,D,H,0,[white,ash.slice(-7)],1.18);
  if (flowers) {
    const colors=[["#bc658e","#e0a4ab"],["#fff3d9","#e9ddc9"],["#f2ce5b","#f7ae83"],["#dc8959","#c66d8d"]];
    for(let i=0;i<8;i++)for(let j=0;j<2;j++) {
      const h=.68+.142*j+.105*Math.cos(i*1.413+j*.73);
      put("bouquet",L*(i+.5)/8,D*(.229+j*.401),z+.425*sz,
        .232*sx,.241*sy,h*sz,(i+8*j)*2.39,colors[(i+(i>>2)+j*3)%4],1.18);
    }
  } else {
    for(let t=0;t<4;t++) for(let bay=0;bay<3;bay++){
      const slots=t===3?5:6;
      const pitch=.852/slots;
      const u=(bay-1)*.913;
      const deck=t===3?1.376:.471+t*.307;
      const y=t===3?.282:.177+t*.038;
      for(let i=0;i<slots;i++){
        const x=u+(i-(slots-1)/2)*pitch;
        const name=t===3?"greens":t===1&&bay>0?"carrots":t===0&&bay===1?"leek":
          (bay+t)%3===1?"mushrooms":i%3===0?"cabbage":"greens";
        const [d,h,p]=name==="leek"?[.32,.133,["#639547","#adbc61"]]:
          name==="mushrooms"?[.137,.129,["#cbb292",cream]]:
          name==="carrots"?[.217,.142,["#ee8546","#ca822b"]]:
          name==="cabbage"?[.153,.159,["#aad082","#6b9e57"]]:
          t===3?[.164,.277,["#476d3d","#77a052"]]:[.204,.163,["#689c48","#a2b757"]];
        put(name,L/2+x*sx,y*sy,z+deck*sz,pitch*.953*sx,d*sy,h*sz*(.94+.11*Math.sin(i*4.338+bay)),(i%4-1.5)*.062,p,1.18);
      }
      tag(L/2+u*sx,t===3?.069*sy:(.006+t*.072)*sy,z+(deck-.016)*sz,0,t*3+bay,.109,.053);
    }
  }
}
