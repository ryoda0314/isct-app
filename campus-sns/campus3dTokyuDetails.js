import { fruitPrint, paint, rotateFrom } from "./campus3dTokyuIllustration.js";
import { ceilingModels } from "./campus3dTokyuCeiling.js";
import { seafoodModels } from "./campus3dTokyuSeafood.js";
import { counterCeiling } from "./campus3dTokyuSoffit.js";
import { checkoutModels } from "./campus3dTokyuCheckout.js";
import { wayfindingModels } from "./campus3dTokyuWayfinding.js";
import { groceryModels } from "./campus3dTokyuGrocery.js";
import { departmentModels } from "./campus3dTokyuDepartments.js";
import { foyerModels } from "./campus3dTokyuFoyer.js";
import { gardenModels } from "./campus3dTokyuGarden.js";
import { marketTableModels } from "./campus3dTokyuMarketTables.js";

const ink="#272628",red="#bd3625",yellow="#ffe265",paper="#faf8ec",silver="#b7bcbf";
function baskets(m) {
  for (const x of [-.201,.201])for(const y of [-.136,.136]){
    m.turned(x,y,[[.06,.014],[.118,.014]],silver,6);
    m.oval(x,y,.045,.043,.022,.043,"#3d4141",8,4);
  }
  m.box(0,0,.105,.55,.402,.038,"#737b82");
  m.loft([m.rect(0,0,.14,.47,.33),m.rect(0,0,.349,.542,.394)],"#adb4b9");
  if(m.detail)for(let j=0;j<3;j++){
    for(const sign of [-1,1]) {
      const a=.173+.011*j,b=.246+.0115*j;
      for(let i=-6;i<=6;i++)m.box(i*.034,a*sign,.167+j*.056,.017,.012,.031,"#62676b");
      for(let i=-4;i<=4;i++)m.box(b*sign,i*.034,.167+j*.056,.012,.017,.031,"#727b80");
    }
  }
  m.box(0,0,.339,.534,.372,.825,"#808690");
  for(let j=0;j<=24;j++) {
    const z=.341+.033*j;
    m.box(0,0,z,.552,.404,.019,j%3===0?"#c9cdcd":"#d7d9d8");
    if(m.detail)for(const d of [-1,1])m.box(0,d*.204,z-.002,.333,.009,.011,"#a4a9ad");
  }
  m.box(0,0,1.15,.492,.326,.021,"#8a9090");
  for(const d of [-1,1]){
    m.box(0,.189*d,1.15,.548,.027,.043,"#e0e1dc");
    m.box(d*.26,0,1.15,.027,.366,.043,"#d2d4d3");
  }
}
function flyer(m,x,y,z,w,h,idx) {
  const color=[red,"#388852","#db7440","#6e477c"][idx%4];
  m.box(x,y,z,w,.007,h,paper);
  m.box(x,y-.004,z+h*.804,w,.003,h*.183,color);
  if(!m.detail)return;
  const {spot}=paint(m,y-.006,x,z);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++) {
    const dx=(i-1)*w*.307,dy=h*(.15+j*.249);
    spot(dx,dy,w*.12,h*.084,[color,"#e4bc54","#669045","#bb5133"][(idx+i+j)%4],-.1,8);
    m.box(x+dx,y-.008,z+dy-h*.1,w*.24,.003,h*.022,i%2?ink:red);
  }
  m.text(idx%2?"SALE":"東急ストア",x,y-.007,z+h*.847,w*.86,h*.102,"#fffef9",0);
}
function leaflets(m) {
  m.box(0,0,.105,.606,.476,.028,ink);
  for(const a of [-1,1]) {
    m.tube([[a*.276,-.212,.066],[a*.276,.146,1.54],[a*.276,.197,.08]],.016,ink,5);
    for(const s of [-1,1])m.oval(a*.265,.194*s,.06,.032,.036,.06,"#393b3d",7,4);
  }
  m.box(0,.135,1.348,.609,.048,.155,ink);
  m.text("ご自由にお持ちください",0,.109,1.424,.568,.045,paper,0);
  m.text("TAKE ONE",0,.109,1.373,.44,.031,paper,0);
  for(let i=0;i<4;i++) {
    const x=.24+i*.28,y=-.236+.069*i;
    m.box(0,y,x,.592,.022,.257,ink);
    for(let j=0;j<3;j++)flyer(m,(j-1)*.183,y-.017,x+.022,.171,.224,i*3+j);
    m.box(0,y-.028,x,.60,.043,.02,"#333237");
    m.box(0,y-.034,x+.114,.60,.008,.009,silver);
  }
  for(const j of [-1,0,1])flyer(m,j*.185,.153,1.495,.18,.152,j+2);
}
function saleBoard(m) {
  m.box(0,0,.01,.326,.283,.035,ink);
  m.box(0,0,.036,.031,.031,1.28,ink);
  m.box(0,-.021,.17,.384,.036,1.14,"#efeae1");
  for(const [i,value] of ["10","20","10"].entries()) {
    const z=.195+i*.376;
    m.box(0,-.044,z,.343,.008,.325,red);
    m.text("ポイント",0,-.051,z+.234,.28,.046,paper,0);
    m.text(value,0,-.051,z+.068,.291,.133,yellow,.001);
    m.box(0,-.055,z+.043,.269,.002,.008,paper);
  }
}
function sanitize(m){
  for(const x of [-.145,.145])for(const s of [-1,1])
    m.tube([[x,.15*s,.006],[x,-.15*s,.758]],.012,"#44433d",5);
  m.box(0,0,.743,.356,.334,.042,"#caaf83");
  for(const s of [-1,1]){
    const x=s*.072;
    m.turned(x,0,[[.784,.057],[.941,.057],[.97,.029],[.996,.024]],paper);
    m.turned(x,0,[[.85,.058],[.91,.058]],s>0?"#86b2cd":"#a9c88c");
    m.turned(x,0,[[.98,.019],[1.042,.009]],silver);
    m.box(x+.022,0,1.036,.096,.021,.012,paper);
  }
}
function threshold(m) {
  m.box(0,0,0,6.624,.105,.194,"#aaa7a0");
  m.box(0,-.051,.005,6.63,.012,.013,"#464743");
  for(const x of [-1.765,-1.48,-1.11]){
    m.box(x,-.068,.076,.176,.065,.044,"#161517");
    m.box(x+.024,-.104,.084,.018,.008,.012,"lit:#96da75");
  }
  m.box(1.647,0,.572,.37,.16,.274,"lit:#e3f6dc");
  for(const s of [-1,1]){
    const i=m.v.length;
    m.box(0,-.082,.589,.32,.015,.241,"lit:#28ae7e");
    m.box(-.085,-.093,.596,.106,.007,.186,"lit:#f5fff5");
    const {spot,stroke}=paint(m,-.098,0,.6);
    const w="lit:#f3fff0";
    spot(.015,.169,.025,.027,w);
    stroke([[.05,.027],[-.012,.085],[.025,.137],[.093,.088],[.123,.1]],.016,w);
    stroke([[.018,.128],[-.055,.12],[-.071,.074]],.013,w);
    stroke([[.001,.08],[-.034,.014],[-.083,.015]],.016,w);
    rotateFrom(m,i,s===1?0:Math.PI,1.647);
  }
}
function pillar(m) {
  m.box(0,0,0,.674,.674,3.065,"timber:#d8c89f");
  m.box(0,0,.01,.694,.694,.131,"#786957");
  for(let j=0;j<4;j++) {
    const i=m.v.length;
    const {spot,ribbon,stroke}=paint(m,-.343);
    for(const sign of [-1,1]){
      for (let h=0;h<3;h++){
        const z=1.021+h*.438;
        for (let n=0;n<3;n++){
          const p=[-.048*sign,z+.109*n];
          const q=[sign*(.244+.06*Math.sin(n+j)),z+.124+.13*n];
          ribbon(p,q,-.067*sign,.049+(n===2?.022:.01),["#438249","#216e43","#8fb43b"][(j+n+h)%3]);
        }
      }
    }
    stroke([[0,.867],[-.017,1.421],[.054,1.932],[.029,2.141]],.015,"#89b647");
    for (let h=0;h<3;h++) {
      const a=h%2?-1:1,x=(h%2?.035:-.011),z=1.435+.401*h;
      const p=[x-a*.229,z+.102],q=[x+a*.205,z+.181];
      ribbon([p[0]+.014,p[1]-.045],[q[0]+.017,q[1]-.035],-.166*a,.068,"#292626");
      ribbon(p,q,-.16*a,.069,"#ebdf33");
      ribbon(p,[q[0]-.061*a,q[1]-.022],-.094*a,.055,"#f1ec48");
      spot(p[0],p[1],.014,.017,"#563d20");
      stroke([q,[q[0]+a*.01,q[1]+.044]],.02,"#90a72e");
    }
    if(j%2)for(const [k,s] of ["BA","NA","NA"].entries()) {
      const z=2.293-k*.273;
      m.text(s,.012,-.36,z-.023,.494,.235,"#202424",.007);
      m.text(s,0,-.373,z,.494,.233,"#fffdf4",.006);
    }
    rotateFrom(m,i,j*Math.PI/2);
  }
}
function monitor(m,fresh) {
  m.turned(0,0,[[.416,.018],[.944,.018]],"#2e2f34",7);
  m.box(0,0,.012,1.041,.087,.607,ink);
  m.box(0,-.047,.034,1.005,.012,.558,"lit:#f7efcf");
  if(fresh){
    m.box(.215,-.055,.045,.554,.005,.529,"lit:#417245");
    fruitPrint(m,-.061,.312,.32,.471,2,"lit:");
    fruitPrint(m,-.067,.083,.275,.365,4,"lit:");
    m.text("旬の野菜",-.275,-.060,.342,.384,.077,"lit:#37733d",0);
    m.text("VEGETABLES",-.275,-.060,.235,.359,.043,"lit:#8c5439",0);
  } else {
    m.box(0,-.055,.046,.998,.004,.133,"lit:#8870ad");
    m.text("キャンペーン",0,-.061,.077,.806,.076,"lit:#fffbea",0);
    m.text("100",-.064,-.061,.248,.54,.224,"lit:#d34839",0);
    m.text("ポイント",.352,-.061,.278,.211,.05,"lit:#d34839",0);
  }
  for(const x of [.387,.416])m.box(x,-.048,.019,.01,.006,.006,"lit:#8fc599");
}
export const detailModels = {
  ...ceilingModels,
  ...seafoodModels,
  ...checkoutModels,
  ...wayfindingModels,
  ...groceryModels,
  ...departmentModels,
  ...foyerModels,
  ...gardenModels,
  ...marketTableModels,
  counterCeiling,
  basketStack:{size:[.56,.406,1.2],draw:baskets},
  leafletBoard:{size:[.61,.52,1.64],draw:leaflets},
  saleBoard:{size:[.394,.28,1.33],draw:saleBoard},
  sanitize:{size:[.356,.334,1.05],draw:sanitize},
  threshold:{size:[6.64,.17,.886],draw:threshold},
  fruitColumn:{size:[.694,.694,3.066],draw:pillar},
  monitorFresh:{size:[1.05,.111,.944],draw:m=>monitor(m,true)},
  monitorPromo:{size:[1.05,.111,.944],draw:m=>monitor(m,false)}
};
