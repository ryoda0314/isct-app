import { paint, fruitPrint, rotateFrom } from "./campus3dTokyuIllustration.js";

const cream="#e5d8b8", slate="#2c2c32", milk="lit:#fdfdf6";
const measures={
  // First and last letters were measured separately. The three white
  // suspension bars can be seen through and above the cut-out letters.
  vegetables:["VEGETABLES",3.641,.596,.827,"#232335"],
  meat:["MEAT",1.596,.596,.824,"#222333"],
  drink:["DRINK",1.892,.595,.826,"#b88541"]
};
function channelLetters(m,kind){
  const [word,w,h,H,mat]=measures[kind];
  const bounds=Array.from(word,c=>({I:.43,M:1.14,T:.92,L:.83,E:.88,K:1.03,R:.976}[c]||1));
  const gap=kind==="vegetables"?.044:.064;
  const s=(w-gap*(word.length-1))/bounds.reduce((a,b)=>a+b,0);
  const rightEdge=w/2;
  const gold=kind==="drink";
  for (const x of [-.458,0,.468]){
    if (x===0&&kind==="meat")continue;
    m.box(x*w,.038,.191,.041,.049,H-.196,gold?"#b79564":"#faf5e9");
    m.box(x*w,.038,H-.011,.085,.092,.011,"#faf7ed");
  }
  for(const z of [.118,h-.101])m.box(0,.044,z,w-.121,.035,.045,gold?"#bea788":milk);
  let x=-rightEdge;
  for (let i=0;i<word.length;i++){
    const width=s*bounds[i];
    const glyph=(y,depth,margin,color)=>{
      const mark=m.v.length;
      m.text(word[i],0,y,0,.7,.7,color,depth);
      let l=Infinity,r=-Infinity,a=Infinity,b=-Infinity;
      for(let j=mark;j<m.v.length;j+=10){
        l=Math.min(l,m.v[j]); r=Math.max(r,m.v[j]);
        a=Math.min(a,m.v[j+2]); b=Math.max(b,m.v[j+2]);
      }
      for(let j=mark;j<m.v.length;j+=10){
        m.v[j]=x-margin+(m.v[j]-l)*(width+2*margin)/(r-l);
        m.v[j+2]=-margin+(m.v[j+2]-a)*(h+2*margin)/(b-a);
      }
    };
    glyph(.032,.068,.012,"lit:#edf6ff");
    glyph(-.036,.022,0,mat);
    x+=width+gap;
  }
}

// A repeated run of patterned cream panels, interrupted by frame joints.
// Arcs, triangular fields and punched inserts sit on independent planes.
function wallPanel(m,variant) {
  const W=5.43, half=W/2, H=1.02;
  m.box(0,.026,0,W,.074,H,"marketStone:#c6b699");
  const f=paint(m,-.014);
  const points=(start,end,x,z,r,n=17)=>Array.from({length:n+1},(_,i)=>{
    const t=start+(end-start)*i/n;
    return [x+r*Math.cos(t),z+r*Math.sin(t)];
  });
  const arch=points(0,-Math.PI*.5,-2.684,.998,.963);
  f.polygon([...arch,[-2.684,.998]],"marketStone:#dfcbaa");
  f.stroke(arch,.012,cream);
  f.polygon([[-1.661,.009],[-.541,.009],[-.541,.993]],"marketStone:#d8c3a3");
  f.stroke([[-1.68,.02],[-.519,1.006]],.013,cream);
  f.polygon([[-.486,.018],[.736,.018],[.736,1.012],[-.486,1.012]],"marketScreen:#bbab8c");
  f.polygon([[.762,.01],[1.667,.01],[1.667,.995],[.762,.995]],"marketStone:#dac7a7");
  f.stroke([[.764,.744],[1.667,.744]],.008,cream);
  f.polygon([[1.694,.222],[half,.222],[half,1.008],[1.694,1.008]],"marketScreen:#aa9b82");
  f.stroke([[1.694,.195],[half,.195]],.018,cream);
  for(const x of [-half,-1.698,-.509,.75,1.68,half]){
    m.box(x,-.013,.007,.018,.017,1.003,cream);
    if(m.detail)m.box(x+.011,-.011,.007,.004,.009,1.003,"#9f9072");
  }
  m.box(0,-.018,.006,W,.053,.037,slate);
  if(variant){
    // The louvre turns around the second rhythm of the wall.
    for(let i=0;i<m.v.length;i+=10){
      m.v[i]*=-1;
      m.v[i+3]*=-1;
    }
  }
}

function flap(m,fresh){
  m.box(0,.019,.008,.016,.012,.611,"#3c3830");
  m.box(-.142,.007,.585,.317,.021,.011,"#6b634f");
  for(const sign of [0,Math.PI]){
    const i=m.v.length;
    m.box(0,-.008,0,.298,.008,.538,"#f4ce81");
    m.box(0,-.014,.022,.279,.005,.369,"#fff2db");
    if(fresh){
      fruitPrint(m,-.016,-.086,.453,.131,2);
      m.text("野菜フェア",.046,-.019,.43,.176,.039,"#95402b",0);
      m.box(0,-.018,.334,.277,.003,.052,"#b04922");
      m.text("おすすめ",0,-.021,.343,.211,.028,milk,0);
      for(const [j,k] of [2,1,4,3].entries())fruitPrint(m,-.025,j%2?.061:-.062,j>1?.099:.233,.13,k);
    } else {
      m.box(0,-.017,.018,.276,.006,.497,"#ae3229");
      m.text("本 日",0,-.023,.451,.163,.044,milk,0);
      m.text("対象商品",0,-.023,.365,.221,.049,milk,0);
      m.text("20",-.042,-.023,.129,.165,.165,"#ffe473",0);
      m.text("%",.082,-.023,.157,.085,.081,"#ffe473",0);
      m.text("引き",.076,-.023,.083,.079,.034,milk,0);
    }
    rotateFrom(m,i,sign);
  }
}

const sections = {
  cut:"カットフルーツ",indoor:"室内野菜",salad:"サラダ野菜",leaves:"葉物野菜",mushroom:"きのこ",
  green:"洋野菜", packs:"カット野菜", pickle:"漬物", fermented:"納豆", tofu:"豆腐",fried:"油揚げ", fishpaste:"練物",
  soba:"そば・うどん",ramen:"ラーメン",ham:"ハム・ソーセージ",chicken:"鶏肉",mince:"ひき肉",
  steak:"ステーキ・焼肉", thin:"しゃぶしゃぶ",beef:"牛肉",pork:"豚肉",chop:"生姜焼き・とんかつ",
  juice:"ナチュラルジュース",fruit:"果汁飲料",milk:"牛乳",soy:"豆乳",coffee:"コーヒー",low:"低脂肪乳",
  yogurt:"ヨーグルト",butter:"バター・チーズ",cream:"チーズ",cheese:"ナチュラルチーズ",water:"ミネラルウォーター",
  beverage:"清涼飲料", tea:"お茶",egg:"たまご",bread:"サンドイッチ", dessert:"デザート",pizza:"ピザ"
};
const meatNames=new Set(["chicken","steak","thin","beef","pork","chop","mince"]);
function stripLabel(m,key){
  const meat=meatNames.has(key), word=sections[key];
  m.box(0,0,.004,.384,.012,.085,meat?"#4e3946":"#464448");
  if(meat) {
    const p=paint(m,-.008,-.153,.045);
    p.spot(0,0,.028,.031,"#fcc4d4");
    p.spot(-.005,0,.018,.012,"#96556c");
    p.spot(.008,.007,.012,.011,"#96556c");
    p.stroke([[0,0],[0,-.017]],.002,paperColor);
  }
  const width=Math.min(word.length*.06,meat?.272:.351);
  m.text(word,meat?.031:0,-.008,.026,width,.041,meat?"lit:#ffe7f3":milk,0);
}
const paperColor="#eee8dc";
function caseRail(m,light) {
  m.box(0,.012,0,1.98,.226,.321,"#242329");
  m.box(0,-.113,.018,1.987,.019,.134,"#16151c");
  m.box(0,-.108,.157,1.989,.036,.089,"#8e8881");
  m.box(0,-.135,.153,1.967,.027,.041,light);
  m.box(0,-.119,.215,1.979,.015,.016,"#eceae1");
  m.box(0,-.114,.255,1.982,.033,.075,"#4b4643");
  m.box(0,-.046,-.008,1.97,.088,.011,light);
  if(m.detail)for(let i=-5;i<=5;i++){
    m.box(i*.17,-.133,.016,.002,.015,.021,"#bcbaba");
    m.box(i*.17,-.132,.015,.037,.01,.004,"#e2e1e1");
  }
}
export const departmentModels = {
  ...Object.fromEntries(Object.entries(measures).map(([k,[,w,,h]])=>
    ["letters_"+k,{size:[w,.134,h],draw:m=>channelLetters(m,k)}])),
  ...Object.fromEntries(Object.keys(sections).map(k=>
    ["case_"+k,{size:[.384,.018,.095],draw:m=>stripLabel(m,k)}])),
  panelA:{size:[5.43,.09,1.02],draw:m=>wallPanel(m,false)},
  panelB:{size:[5.43,.09,1.02],draw:m=>wallPanel(m,true)},
  caseRail:{size:[1.99,.276,.322],draw:m=>caseRail(m,"lit:#f7fbff")},
  meatRail:{size:[1.99,.276,.322],draw:m=>caseRail(m,"lit:#ffe4f9")},
  specialProduce:{size:[.319,.034,.606],draw:m=>flap(m,true)},
  specialMeat:{size:[.319,.034,.606],draw:m=>flap(m,false)}
};
