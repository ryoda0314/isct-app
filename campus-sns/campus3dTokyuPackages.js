// Reused metrical product families for the grocery, chilled-food and household
// aisles. One instance is a facing, not a unique object or a photographed SKU.
// The first two swatches come from the shelf group.
const white = "#fff9eb", blue = "#334f67", gold = "#d7ad61", ink = "#3e3431", beige = "#dec69b";
const berry = "#b73933", green = "#39634c";
const paper = [["#5e95cb","#a9dcdb"],["#7fac95","#bde6bc"],["#d38485","#ffd4b2"]];
const soup = [["#b53132","#eda341"],["#246648","#c7ab55"],["#262a3f","#d55836"],["#cb762f","#f5d865"]];
const sealed = [["#b33e30","#dfbd71"],["#275384","#7ab0c8"],["#38613f","#bbab60"]];
const malt = [["#1e3f60","#c2a36b"],["#1c694b","#cfb052"],["#c2a154","#77273b"]];

// Thin print is on the package surface. No thickness is needed for glyphs
// that will usually be only a handful of pixels high, even at eye distance.
const print=(m,s,y,z,w,h,mat=ink,x=0)=>m.text(s,x,y,z,w,h,mat,0);
function band(m,y,x,z,w,h,col) {
  m.face([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y,z+h],[x-w/2,y,z+h]],col,[0,-1,0]);
}
function badge(m,x,y,z,w,h,col,n=12) {
  m.face(m.ring(x,z,y,w/2,h/2,n).map(([a,b,c])=>[a,c,b]),col,[0,-1,0]);
}
function packet(m,type) {
  const rice=type==="riceBag",flat=type==="sobaPack";
  const bulk=type==="ramenPack";
  if(!m.detail){
    m.box(0,0,.03,.95,.91,.93,flat?beige:bulk?1:white);
    band(m,-.46,0,.25,.8,.49,flat?1:2);
    return;
  }
  const main=flat?"#dcc594":bulk?1:white;
  m.loft([m.rect(0,0,.04,.95,.06),m.rect(0,0,.124,.89,.876),
    m.rect(0,0,.68,.9,.983),m.rect(0,.055,.893,.92,bulk?.78:.17),
    m.rect(0,.064,.984,.98,.044)],main);
  m.box(0,.064,.912,.98,.065,.072,1);
  m.box(0,0,.005,.95,.071,.064,1);
  if(flat){
    for(let i=0;i<7;i++)
      band(m,-.495,-.349+i*.117,.164,.063,.504,i%2?"#f5edca":"#c6a87f");
    band(m,-.501,0,.186,.658,.464,white);
    band(m,-.51,-.29,.191,.049,.451,1);
    print(m,"そば",-.52,.296,.506,.24,1);
  } else if(bulk){
    band(m,-.499,0,.432,.757,.217,white);
    print(m,"ラーメン",-.507,.453,.69,.151,ink);
    badge(m,0,-.501,.267,.6,.281,gold);
    for(let i=0;i<4;i++)band(m,-.506,-.043,.196+i*.048,.392,.024,"#ffea9f");
    badge(m,.105,-.514,.25,.137,.101,berry);
    badge(m,-.069,-.514,.324,.111,.077,green);
    badge(m,.314,-.513,.322,.182,.179,white);
    print(m,"5",-.519,.26,.12,.131,berry,.314);
  } else{
    band(m,-.499,0,.118,.891,.172,1);
    band(m,-.501,0,.29,.884,.03,2);
    badge(m,.039,-.501,.493,.658,.363,rice?"#f4ecdc":2);
    print(m,rice?"米":"小麦粉",-.51,.374,.638,rice?.27:.164,1);
    if(rice)for(let i=0;i<6;i++)badge(m,-.316+i*.015,-.507,.367+i*.053,.091,.037,gold,6);
  }
}
function shortTub(m,kind) {
  const stack=kind==="natto", col=stack?white:"#b9793f";
  if(!m.detail){
    m.box(0,0,.026,.96,.936,.845,col);
    m.box(0,0,.869,1,.975,.12,1);
    return;
  }
  const N=stack?3:1;
  for(let j=0;j<N;j++){
    const z=j/N;
    m.loft([m.rect(0,0,z+.016,.862,.844),
      m.rect(0,0,z+.82/N,.957,.938)],col);
    m.box(0,0,z+.818/N,.998,.986,.16/N,stack?"#ebe0ca":1);
  }
  band(m,-.503,0,.049,stack?.539:.872,.885,stack?1:white);
  if(stack) {
    for(let i=0;i<3;i++)band(m,-.507,0,.122+i*.284,.398,.123,white);
    m.box(0,0,.989,.57,.992,.009,1);
  } else{
    band(m,-.508,0,.06,.867,.116,1);
    badge(m,0,-.509,.52,.781,.664,"#faf1db");
    print(m,"みそ",-.517,.33,.676,.34,ink);
    badge(m,.324,-.517,.78,.115,.16,berry,6);
  }
}
function cup(m) {
  const n=m.detail?12:6;
  m.turned(0,0,[[.013,.393],[.069,.38],[.92,.477],[.974,.499],[.99,.499]],
    [1,white,1,2],n);
  if(!m.detail) return;
  m.turned(0,0,[[.103,.394],[.185,.402],[.209,.407]], [1,2],n);
  m.turned(0,0,[[.78,.468],[.824,.473],[.862,.479]], [1,2],n);
  band(m,-.477,0,.253,.725,.478,white);
  print(m,"CUP",-.486,.516,.658,.182,1);
  print(m,"NOODLE",-.486,.348,.678,.128,1);
  for(let i=0;i<5;i++)band(m,-.49,-.261+.13*i,.273,.056,.031,gold);
  m.box(.037,-.466,.956,.17,.138,.034,1);
}
function tallGlass(m,kind) {
  const shoyu=kind==="soy",beer=kind==="beerBottle",sake=kind==="sake";
  const glass=shoyu?"#341c12":beer?"#502a16":sake?"#173d34":"#263a27";
  const neck=shoyu?.255:.167;
  m.turned(0,0,[[.008,.409],[.029,.455],[.639,.455],[.718,.34],
    [.746,neck],[.93,neck],[.935,neck+.048],[.993,neck+.048]],
    [glass,glass,glass,glass,glass,1,shoyu?berry:beer?gold:1],m.detail?12:6);
  m.turned(0,0,[[.124,.467],[.164,.467],[.561,.467],[.577,.467]],[2,sake?white:1,2],m.detail?12:6);
  if(!m.detail) return;
  band(m,-.466,0,.192,.592,.342,white);
  if(sake||shoyu) {
    print(m,shoyu?"醤油":"純米",-.474,.259,.525,.19,ink);
    badge(m,.232,-.476,.228,.065,.052,berry,6);
  } else{
    badge(m,0,-.475,.436,.192,.11,gold,8);
    print(m,beer?"LAGER":"VINO",-.48,.3,.569,.094,ink);
    band(m,-.481,0,.245,.381,.011,gold);
  }
  if(!shoyu&&!beer)m.turned(0,0,[[.777,.18],[.885,.18],[.903,.18]],[1,gold]);
  if(shoyu)for(const z of [.093,.6,.677])m.turned(0,0,[[z,.458],[z+.014,.46]],"#5b3929");
}
function wrapped(m,kind) {
  const film=kind==="clingFilm",ice=kind==="iceBox",choc=kind==="chocolateBar";
  m.box(0,0,.012,.999,.96,.976,film||ice?white:1);
  band(m,-.483,.316,.012,.367,.97,film||ice?1:2);
  if(!m.detail)return;
  if(film){
    band(m,-.488,-.413,.02,.173,.962,2);
    print(m,"ラップ",-.493,.264,.384,.51,1,-.093);
    print(m,"30",-.497,.27,.226,.53,white,.327);
  } else if(ice){
    print(m,"アイス",-.49,.656,.524,.167,blue,-.159);
    for(let i=0;i<3;i++){
      const x=-.297+i*.223;
      band(m,-.494,x,.109,.044,.16,beige);
      band(m,-.495,x,.227,.188,.323,i===0?2:i===1?"#d69472":ink);
      badge(m,x,-.496,.523,.186,.102,i===0?2:i===1?"#d69472":ink);
    }
  } else if(choc){
    band(m,-.488,0,.05,.99,.032,gold);
    band(m,-.488,0,.902,.99,.03,gold);
    print(m,"CHOCOLATE",-.496,.603,.857,.157,white);
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const x=-.244+.164*i;
      band(m,-.491,x,.151+j*.171,.164,.168,"#482926");
      band(m,-.498,x,.178+j*.171,.137,.141,"#744137");
    }
  } else{
    band(m,-.489,-.144,.336,.645,.41,white);
    print(m,"Tissue",-.494,.454,.484,.207,1,-.145);
    for(const [x,z]of[[.304,.481],[-.268,.172],[.147,.785]])
      badge(m,x,-.495,z,.283,.185,white);
    badge(m,.208,-.502,.312,.237,.161,2);
    m.box(0,0,.988,.637,.254,.011,white);
  }
}
function rolls(m) {
  if(!m.detail)m.box(0,0,.016,.96,.934,.944,white);
  else for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const x=(i-1)*.318,y=(j-.5)*.484;
    m.turned(x,y,[[.009,.155,.237],[.98,.155,.237]],white,9);
    m.turned(x,y,[[.98,.048,.083],[.992,.048,.083]],"#c6ae89",8);
  }
  band(m,-.488,0,.213,.975,.556,1);
  band(m,-.493,0,.278,.975,.202,2);
  if(m.detail){
    badge(m,-.264,-.498,.538,.317,.322,white);
    print(m,"6",-.506,.43,.162,.186,1,-.266);
    print(m,"Soft",-.504,.458,.496,.196,white,.144);
  }
}
function laundry(m) {
  m.turned(-.074,0,[[.011,.36,.392],[.047,.419,.461],[.63,.403,.446],
    [.75,.311,.364],[.819,.174,.202],[.967,.189,.21],[.998,.188,.21]],
    [white,white,white,white,1,2],m.detail?10:6);
  if(!m.detail)return;
  m.tube([[.28,0,.295],[.426,0,.355],[.428,0,.674],[.199,0,.74]],.072,white,6);
  badge(m,-.081,-.461,.42,.755,.592,1);
  badge(m,-.052,-.465,.353,.62,.379,2);
  print(m,"洗剤",-.474,.287,.514,.213,white,-.069);
}
function chilledMeat(m,kind) {
  const frank=kind==="franks",pickles=kind==="pickles";
  const body=frank?"#8e4228":pickles?"#809044":"#dfa298";
  m.loft([m.rect(0,0,.012,.844,.836),m.rect(0,0,.525,.988,.969)],white);
  if(!m.detail){
    m.box(0,0,.525,.94,.897,.272,body);
    m.box(0,0,.808,.932,.317,.069,1);return;
  }
  if(frank)for(let i=0;i<5;i++){
    const x=-.351+i*.175;
    m.tube([[x,-.335,.617],[x+.013,0,.677],[x,.335,.617]],.081,body,7);
  }else for(let i=0;i<6;i++){
    const x=(i%2-.5)*.416,y=(Math.floor(i/2)-1)*.29;
    m.oval(x,y,.586,.233,.175,.164,i%3===0?2:body,7,3);
  }
  m.box(0,-.228,.817,.96,.246,.034,1);
  m.box(.25,.1,.827,.29,.315,.027,white);
  band(m,-.49,0,.28,.893,.24,1);
}
function chilledBag(m) {
  m.loft([m.rect(0,0,.008,.89,.056),m.rect(0,0,.158,.946,.888),
    m.rect(0,0,.727,.922,.984),m.rect(0,.03,.939,.92,.141),m.rect(0,.033,.999,.92,.065)],
    [1,1,2,1]);
  if(!m.detail)return;
  band(m,-.496,0,.264,.791,.393,white);
  badge(m,0,-.506,.43,.584,.263,2);
  print(m,"冷凍",-.513,.362,.44,.177,1);
}
// Boxes of roux, cookies, infant meals and tea have distinct dimensions
// and artwork, but share the construction of the carton.
function illustrated(m,kind) {
  const [title,field]=({
    curryBox:["カレー","#b27134"],
    biscuitBox:["ビスケット","#f2b66b"],
    teaLeaves:["緑茶","#559453"],
    coffeePack:["珈琲","#703925"],
    infantBox:["ベビーフード","#e98376"],
    petBox:["おさかな","#679fbb"],
    riceCracker:["せんべい","#c68636"],
    stockBag:["だし","#b66b52"],
    nori:["焼のり","#234839"],
    furikake:["ふりかけ","#d08b4e"]
  })[kind];
  const bag=["stockBag","riceCracker","furikake","coffeePack","petBox"].includes(kind);
  if(!m.detail){
    m.box(0,0,.02,.94,.94,.963,bag||kind==="infantBox"?white:1);
    band(m,-.473,0,.27,.724,.513,field);
    return;
  }
  if(bag){
    m.loft([m.rect(0,0,.01,.941,.343),m.rect(0,0,.12,.873,.923),
      m.rect(0,0,.789,.896,.996),m.rect(0,.053,.93,.975,.203),
      m.rect(0,.054,.992,.967,.095)],[1,white,1,1]);
  }else{
    m.box(0,0,.009,.97,.96,.975,1);
    m.box(0,-.002,.963,.969,.977,.022,2);
  }
  const light=kind==="infantBox";
  const plate=light?"#fffef6":kind==="nori"?"#253335":"#fff2c8";
  band(m,-.501,0,.146,.836,.639,plate);
  band(m,-.506,0,.171,.816,.04,2);
  band(m,-.506,0,.76,.816,.059,1);
  if(kind==="petBox"||kind==="infantBox") {
    badge(m,0,-.509,.409,.518,.313,field);
    badge(m,0,-.514,.386,.421,.234,white);
    for(const dir of [-1,1]){
      badge(m,dir*.102,-.518,.422,.038,.023,ink,6);
      if(!light)badge(m,.186*dir,-.507,.563,.111,.115,field,8);
    }
    badge(m,0,-.519,.361,.051,.024,berry,7);
    if(light) {
      badge(m,-.277,-.512,.73,.234,.147,1);
      print(m,"7",-.523,.692,.11,.081,white,-.277);
    }
  }else if(kind==="riceCracker"||kind==="biscuitBox"){
    for(const j of [-1,0,1]){
      const x=j*.195,z=.395+(j===0?.066:0);
      badge(m,x,-.512-j*.002,z,.269,.231,"#b36d34");
      badge(m,x,-.516-j*.002,z+.014,.244,.197,field);
      for(const dir of [-1,1])band(m,-.519,x+.043*dir,z,.015,.014,ink);
    }
  }else if(kind==="curryBox") {
    badge(m,0,-.509,.39,.714,.283,white);
    badge(m,.066,-.515,.371,.52,.211,"#934e26");
    for (const [x,z] of [[.08,.414],[-.057,.356],[.21,.356]])badge(m,x,-.518,z,.08,.049,gold,6);
  }else {
    badge(m,0,-.509,.397,.608,.293,field);
    badge(m,.113,-.512,.401,.26,.116,2);
    for(let j=0;j<3;j++)band(m,-.516,-.13,.34+.041*j,.204,.014,white);
  }
  print(m,title,-.513,.586,.717,kind==="infantBox"?.091:.138,kind==="nori"?gold:ink);
  for(let i=0;i<6;i++)band(m,.484,.145+i*.033,.112,.015,.138,ink);
}
function toothbrush(m) {
  m.box(0,.073,.012,.957,.31,.974,white);
  band(m,-.09,0,.752,.949,.219,1);
  m.box(-.036,-.136,.056,.291,.222,.641,2);
  m.box(.099,-.147,.527,.116,.212,.183,1);
  m.box(.166,-.138,.646,.222,.32,.09,"#b0cada");
  if(!m.detail)return;
  print(m,"歯",-.1,.797,.609,.123,white);
  m.box(-.046,-.267,.119,.185,.056,.265,1);
  for(let i=0;i<7;i++)band(m,-.131,-.361,.078+i*.019,.116,.014,blue);
}
function spice(m) {
  const n=m.detail?10:5;
  m.turned(0,0,[[.023,.393],[.09,.475],[.719,.473],[.765,.372]],
    ["#a2905e","#b37b49","#987249"],n);
  m.turned(0,0,[[.765,.48],[.96,.476],[.983,.453]],1,n);
  if(!m.detail)return;
  m.turned(0,0,[[.144,.479],[.632,.481]],white,n);
  band(m,-.484,0,.481,.541,.132,2);
  print(m,"香辛料",-.49,.28,.631,.128,ink);
}
// Width, depth, height in metres, a generator and, optionally, a palette.
export const packageModels = {
  curryBox:      [.178,.04,.114,illustrated,soup],
  biscuitBox:    [.152,.066,.179,illustrated,sealed],
  teaLeaves:     [.095,.068,.176,illustrated,[["#246638","#baac62"],["#3b7037","#96b149"]]],
  coffeePack:    [.117,.079,.186,illustrated,[["#633f30","#d49952"],["#402e24","#b56939"]]],
  infantBox:     [.105,.055,.155,illustrated,paper],
  petBox:        [.148,.094,.231,illustrated,paper],
  riceCracker:   [.147,.094,.227,illustrated,sealed],
  stockBag:      [.146,.083,.251,illustrated,sealed],
  nori:          [.148,.043,.221,illustrated,[["#223d32","#cea551"],["#393637","#bca25c"]]],
  furikake:      [.126,.053,.187,illustrated,soup],
  toothbrush:    [.052,.044,.244,toothbrush,paper],
  spiceTin:      [.051,.05,.117,spice,soup],
  riceBag:       [.205,.121,.307,packet,sealed],
  flourBag:      [.154,.106,.24,packet,sealed],
  sobaPack:      [.156,.074,.167,packet,sealed],
  ramenPack:     [.23,.149,.152,packet,soup],
  noodleCup:     [.105,.106,.111,cup,soup],
  beerBottle:    [.075,.076,.249,tallGlass,malt],
  wineBottle:    [.081,.082,.293,tallGlass,[["#872f3d","#c7a170"],["#20282a","#c0a17b"],["#48603f","#ebd7b1"]]],
  soy:           [.087,.088,.257,tallGlass,[["#9f3024","#ce9b53"],["#192727","#be9f69"]]],
  sake:          [.087,.087,.298,tallGlass,sealed],
  miso:          [.129,.128,.108,shortTub,[["#ac3131","#ddba65"],["#755135","#d9ab6a"]]],
  natto:         [.114,.105,.09,shortTub,soup],
  clingFilm:     [.266,.061,.062,wrapped,[["#c33436","#f2d357"],["#1d844e","#b8d752"]]],
  iceBox:        [.173,.074,.163,wrapped,[["#458fa6","#775548"],["#ad2b33","#dba261"]]],
  tissueBox:     [.215,.128,.069,wrapped,paper],
  chocolateBar:  [.148,.034,.076,wrapped,[["#992b29","#c94938"],["#523529","#946746"],["#3a3541","#27202a"]]],
  laundry:       [.153,.093,.253,laundry,paper],
  rolls:         [.278,.193,.251,rolls,paper],
  franks:        [.199,.147,.092,chilledMeat,[["#c74027","#e1a57d"]]],
  poultryTray:   [.213,.179,.074,chilledMeat,[["#e69e66","#e6b1a9"]]],
  pickles:       [.155,.152,.081,chilledMeat,[["#397649","#aeaf4c"],["#6b913f","#bcc67d"]]],
  frozenPouch:   [.161,.095,.211,chilledBag,sealed]
};

