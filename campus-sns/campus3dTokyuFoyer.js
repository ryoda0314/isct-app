import { paint, rotateFrom, fruitPrint } from "./campus3dTokyuIllustration.js";

const white="#edece6", ink="#27252b", metal="#b7b9b1", wheel="#454343", hairline="#828783";

export function castor(m,x,y,z=.042,r=.042) {
  m.tube([[x-.014,y,z],[x+.014,y,z]],r,wheel,m.detail?11:7);
  if(m.detail)m.tube([[x-.019,y,z],[x+.019,y,z]],r*.53,hairline,8);
  m.box(x,y+.008,z,.042,.027,.047,metal);
  m.turned(x,y+.008,[[z+.04,.026],[z+.056,.027]],metal,6);
}

// Japanese basket carriers. Tapered frames, with space for the next trolley's
// front wheels and lower basket rack. The rear rail is the hand grip.
function trolley(m,child) {
  const n=m.detail?7:5;
  const pipe=(ps,r=.013,col=white)=>m.tube(ps,r,col,n);
  for(const s of [-1,1]) {
    const v=s*.184;
    pipe([[v,-.269,.124],[v,-.251,.143],[s*.154,.218,.124],[s*.147,.25,.123]],.017);
    castor(m,v,-.234); castor(m,s*.143,.209);
    pipe([[v,-.243,.134],[v,-.214,.785],[s*.187,-.239,.901],
      [s*.161,-.245,.938],[s*.09,-.244,.943]],.018);
    pipe([[v,-.207,.742],[s*.168,.197,.777],[s*.16,.216,.829]],.011);
    pipe([[s*.152,.211,.829],[s*.192,-.204,.813],[s*.19,-.22,.852]],.013);
    pipe([[v,-.215,.208],[s*.145,.218,.207],[s*.15,.221,.267]],.009);
    if(m.detail){
      pipe([[v,-.212,.51],[s*.186,-.24,.693]],.02,metal);
      for(const d of [-.14,-.047,.045,.139])
        pipe([[s*(.178-d*.06),d,.742],[s*(.181-d*.06),d+.009,.824]],.0045);
    }
  }
  for(const [y,z,w]of [[-.214,.756,.186],[.204,.778,.156],[-.223,.206,.182],[.211,.208,.146],[.218,.825,.154],[.217,.266,.147]]){
    pipe([[-w,y,z],[w,y,z]],.0095);
  }
  pipe([[-.142,-.244,.943],[.142,-.244,.943]],.019,"#282629");
  if(m.detail){
    for(const x of [-.123,.123])pipe([[x-.01,-.244,.943],[x+.01,-.244,.943]],.0196,"#bdbbbb");
    for(const z of [.21,.755]) for(let j=-2;j<=2;j++){
      const col=j%2?"#caccce":white;
      pipe([[j*.06,-.216,z],[j*.055,.209,z+(z>.7?.022:0)]],.0046,col);
    }
    for(const z of [.215,.76])for(let j=0;j<3;j++)
      pipe([[-.142,-.144+j*.122,z+.003],[.14,-.144+j*.122,z+.003]],.0044,metal);
    m.box(0,-.207,.742,.274,.012,.041,"#ebeddf");
    m.box(0,-.216,.754,.179,.009,.013,"#8b8e90");
  }
  if(child){
    m.box(0,-.082,.478,.351,.258,.038,"#8b7771");
    m.box(0,-.082,.515,.333,.235,.028,"#beb5af");
    for(const x of [-.167,.167])pipe([[x,-.21,.511],[x,-.01,.702],[x,.067,.767]]);
    m.box(0,.049,.537,.348,.044,.187,"#d8dbdb");
    for(const d of [-.09,.09])m.box(d,.02,.573,.087,.029,.032,"#973828");
  }
}

function bagCart(m){
  for(const s of [-1,1]) {
    const x=s*.126;
    m.tube([[x,-.114,.058],[x,.137,.127],[x,.131,.791],[x*.86,.124,.846],[x*.54,.116,.866]],.01,ink);
    m.tube([[x*.74,-.11,.068],[x*.74,.147,.184]],.008,"#747373");
    m.tube([[x-.016,.111,.075],[x+.016,.111,.075]],.075,ink,11);
    m.tube([[x-.023,.111,.075],[x+.023,.111,.075]],.038,"#737472",9);
  }
  m.tube([[-.087,.122,.866],[.087,.116,.866]],.015,ink);
  m.loft([m.rect(0,.003,.161,.257,.178),m.rect(0,0,.508,.278,.233)],"#787875");
  m.loft([m.rect(0,-.016,.429,.298,.259),m.rect(0,-.012,.488,.29,.257),m.rect(0,.019,.527,.27,.2)],"#9a9994");
  m.box(0,-.142,.42,.298,.006,.015,ink);
}
function ficus(m){
  m.turned(0,0,[[.004,.107],[.026,.112],[.368,.139],[.421,.145],[.429,.14]],"#453733",13);
  m.turned(0,0,[[.43,.131],[.437,.129]],"#2f231c");
  for(let i=0;i<6;i++){
    const a=2.39*i,X=Math.cos(a),Y=Math.sin(a),h=1.59-i*.089;
    m.tube([[0,0,.42],[.052*X,.066*Y,.82],[.168*X,.19*Y,h]],.009,"#887848",5);
    for(let j=0;j<(m.detail?11:6);j++){
      const x=(.164+.073*Math.sin(j*4.36))*X,y=.16*Y+.046*Math.cos(j),z=h-.032*j;
      const k=m.v.length;
      const leaf=["#54733b","#748945","#a8aa57","#738839","#386541"][(i+j)%5];
      m.face([[0,0,z],[-.046,-.073,z+.03],[0,-.193,z-.038],[0,-.083,z+.054]],leaf,[0,0,1]);
      m.face([[0,0,z],[.042,-.084,z+.049],[0,-.193,z-.038],[0,-.083,z+.054]],leaf,[0,0,1]);
      rotateFrom(m,k,a+j*2.31,x,y);
    }
  }
}

function screen(m) {
  m.box(0,0,.036,.485,.403,.067,ink);
  m.loft([m.rect(0,.036,.094,.457,.243),m.rect(0,.097,.765,.396,.084)],"#343335");
  m.box(0,-.023,.617,.483,.077,1.033,ink);
  m.box(0,-.066,.648,.45,.013,.976,"lit:#c1c2fa");
  for(const x of [-.162,.162])for(const y of [-.149,.149])castor(m,x,y,.019,.019);
  m.box(0,-.076,1.404,.445,.007,.214,"lit:#914496");
  m.text("東急ストア",0,-.083,1.528,.337,.054,"lit:#fcf2ff",0);
  m.text("キャンペーン",0,-.083,1.448,.387,.048,"lit:#fff5f5",0);
  m.box(0,-.075,.818,.423,.006,.542,"lit:#efedfe");
  m.box(0,-.081,.968,.396,.006,.268,"lit:#cdc0e4");
  m.text("10",-.072,-.09,1.033,.196,.153,"lit:#8c50a8",0);
  m.text("倍",.092,-.09,1.033,.089,.087,"lit:#8c50a8",0);
  m.text("ポイント",0,-.09,1.265,.269,.059,"lit:#762966",0);
  for(let j=0;j<5;j++)m.box(.006,-.086,.845+j*.02,.328+(j%2)*.06,.003,.009,"#82669e");
  m.box(0,-.081,.657,.445,.007,.119,"lit:#87539d");
  m.text("TOKYU STORE",0,-.086,.694,.342,.034,"lit:#e8e0ff",0);
}
function notice(m) {
  m.box(0,0,0,.624,.025,1.034,"#eceadf");
  m.box(0,-.014,.096,.592,.015,.776,"#303039");
  m.box(0,-.013,.883,.599,.013,.12,"#4b7c54");
  m.text("東急ストア",-.034,-.023,.922,.343,.044,white,0);
  m.text("お知らせ",0,-.025,.759,.351,.062,white,0);
  for(let j=0;j<4;j++){
    const y=.429+j*.077;
    m.box(0,-.024,y,.547,.003,.006,"#bbb7a8");
    m.box(-.141,-.024,y+.038,.192,.003,.018,white);
    m.box(.161,-.024,y+.038,.11,.003,.015,white);
  }
  m.box(.01,-.025,.128,.55,.006,.26,"#fce5c9");
  m.text("カード",-.081,-.03,.301,.2,.046,"#752653",0);
  m.text("ポイント",-.071,-.03,.213,.261,.058,"#cb3540",0);
  fruitPrint(m,-.032,.174,.267,.173,1);
}

function giftShelf(m){
  // The narrow bay alongside the double doors has four sloping trays of
  // wrapped gifts. Keep the near rail clear of the adjacent handles.
  for(const x of [-.425,.425]){
    for(const y of [-.154,.154])castor(m,x,y,.027,.027);
    m.tube([[x,-.156,.072],[x,.022,1.561],[x,.149,1.561],[x,.157,.046]],.015,metal,5);
    for(let j=0;j<7;j++)m.box(x,.01+j*.022,.118,.007,.006,1.404,hairline);
  }
  m.box(0,.142,.127,.836,.051,1.332,"#61564c");
  for(let j=0;j<4;j++){
    const z=.104+j*.351,y=-.174+.033*j;
    m.box(0,(y+.166)/2,z,.91,.166-y,.032,"#c6c5ba");
    m.box(0,y,z,.909,.017,.073,"#fbf3db");
    for(let i=0;i<3;i++){
      const x=(i-1)*.278;
      m.box(x,y-.01,z+.017,.229,.006,.007,hairline);
      m.box(x+.066,y-.011,z+.041,.056,.005,.009,"#9f2e1d");
      if(j===3&&i!==1)continue;
      const b=z+.035,d=y+.148;
      m.box(x,d,b,.249,.182,.07,i%2?"#80463e":"#694636");
      m.loft([m.rect(x,d,b+.066,.223,.169),m.rect(x+.012,d,b+.26,.164,.078)],i%2?"#d4b46d":"#d2ba95");
      m.oval(x,d-.063,b+.16,.081,.039,.088,"#fae2b8",9,5);
      m.tube([[x-.027,d-.118,b+.057],[x,d-.103,b+.245]],.016,"#aa4039",6);
      if(m.detail){
        m.loft([m.rect(x,d,b+.05,.252,.185),m.rect(x,d,b+.238,.196,.12),
          m.rect(x+.012,d,b+.265,.072,.076),m.rect(x,d,b+.299,.15,.137)],"clear");
        for(const side of [-1,1])m.oval(x+.028*side,d-.067,b+.25,.03,.008,.02,"#9d3330",7,4);
      }
    }
  }
  for(const x of [-.445,.445]){
    const k=m.v.length;
    m.box(0,-.023,.215,.187,.014,1.126,"#b4422a");
    for(let j=0;j<4;j++)m.box(0,-.035,.285+.266*j,.153,.012,.19,"#f3d3aa");
    rotateFrom(m,k,x>0?Math.PI/2:-Math.PI/2,x,0);
  }
}
function ceiling(m){
  m.box(0,0,.016,3.775,7.759,.022,"#90795b");
  for(let j=0;j<26;j++){
    const y=(j-12.5)*.298;
    m.box(0,y,.012,3.763,.298,.016,"timber:"+["#dec9a7","#dfc7a0","#d8bd95","#e2cba5"][j%4]);
  }
  for(const y of [-2.837,.966]) {
    m.box(.11,y,.004,.41,.415,.016,"#d6d3c3");
    m.box(.11,y,0,.366,.371,.013,"timber:#d6bd95");
  }
}
function base(m){
  m.box(0,0,0,3.02,.047,1.015,"#dedbc6");
  m.box(0,0,.009,3.02,.056,.061,"#9a917d");
  m.box(0,0,.973,3.024,.069,.046,metal);
}
function mat(m,color) {
  m.box(0,0,0,1.4,1,.0094,"#cecac0");
  m.box(0,0,.008,1.381,.968,.0025,"aisleMat:"+color);
}
const carpet=color=>({size:[1.4,1,.011],draw:m=>mat(m,color)});
export const foyerModels={
  trolley:{size:[.435,.574,.965],draw:m=>trolley(m,false)},
  childTrolley:{size:[.439,.574,.965],draw:m=>trolley(m,true)},
  bagCart:{size:[.344,.366,.893],draw:bagCart},
  ficus:{size:[.266,.273,1.599],draw:ficus},
  foyerScreen:{size:[.491,.434,1.658],draw:screen},
  giftShelf:{size:[.936,.391,1.745],draw:giftShelf},
  notice:{size:[.626,.047,1.04],draw:notice},
  cabinetSkirt:{size:[3.02,.056,1.015],draw:base},
  partitionBase:{size:[3.02,.056,1.015],draw:base},
  foyerCeiling:{size:[3.777,7.757,.039],draw:ceiling},
  entryMat:carpet("#9a9898"), dryMat:carpet("#444348"), salesMat:carpet("#7b7e85")
};
