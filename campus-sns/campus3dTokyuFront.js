const trim = "#d9d9d3", steel = "#a3aaa9", frame = "#292728", dark = "#17171c";
const acrylic = "lit:#fff5d9", yellow = "lit:#ffdf97";
const stucco = "stucco:#e6c9b1";
// Apron tiles have the observed 15 cm module. Put the LED spill and the
// contact shadows on the individual vertices instead of a second decal.
function apron(m, night) {
  const lightX = [1.14,4,6.09,8.29,10.44,12.69];
  m.box(7.1,1.237,.012,12.6,2.68,.051,night?"#7d7670":"#aba799");
  const dx=.15, dy=2.68/18;
  for(let i=0;i<84;i++)for(let j=0;j<18;j++){
    const x=.8+dx*(i+.5),y=-.1+dy*(j+.5);
    const shade=Math.sin(i*111+j*37)*.018;
    for(const [X,Y]of m.rect(x,y,.066,dx-.002,dy-.002)){
      let value=(night?.71:.92)+shade;
      for(const l of lightX) {
        value+=(night?.25:.054)*Math.exp(-.73*((l-X)**2+(Y-1.3)**2));
      }
      value-=.156*Math.exp(-5.37*(2.59-Y));
      for(const c of [1.15,13.08])value-=.46*Math.exp(-5*((X-c)**2+(Y-.24)**2));
      if(X>6.32 && X<10.31)value-=.30*Math.exp(-2.85*(Y-1.57)**2);
      const k=m.vertex([X,Y,.068],[0,0,1],"lit:#f0eada");
      for(let n=6;n<=8;n++)m.v[k*10+n]*=value;
    }
    const k=m.v.length/10;
    m.i.push(k-4,k-3,k-2,k-4,k-2,k-1);
  }
  for (const y of [-.095,-.045])m.box(7.093,y,.066,12.616,.027,.006,trim);
  for (const x of [2.40,8.61]) {
    m.box(x,.396,.068,.46,.456,.002,"#928b7e");
    m.box(x,.396,.07,.431,.427,.002,"#cbc5b8");
  }
}

// A pair of off-white folded flashings encloses the power rail, fascia
// and burgundy soffit. The channel letters and their steel arms sit above it.
function canopy(m, night) {
  m.box(0,0,0,12.59,2.73,.604,dark);
  for(const h of [0,.555]){
    m.box(0,-1.376,h,12.62,.046,.051,trim);
    m.box(0,-1.357,h+.003,12.63,.052,.012,"#797677");
    for(const x of [-6.285,6.285]) m.box(x,0,h,.048,2.76,.051,trim);
  }
  m.box(0,.03,-.01,12.546,2.58,.026,"#85263a");
  for(const x of [-5.97,-3.11,-1.02,1.18,3.33,5.58]) {
    m.turned(x,.082,[[-.047,.096],[-.037,.109],[-.009,.11]],"#9b8880");
    m.turned(x,.082,[[-.053,.072],[-.044,.083]],acrylic);
    if(m.detail) {
      m.turned(x,.082,[[-.051,.079],[-.052,.087]],"#fcf0dc",18);
      m.turned(x,.082,[[-.04,.094],[-.032,.105]],steel,16);
    }
  }
  // Painted soffit panels with a smooth bounce of light around each downlight.
  const slit=night ? .39 : .19;
  for(let i=0;i<=100;i++)for(let j=0;j<=20;j++){
    const x=12.53*(i/100-.5), y=2.548*(j/20-.5)+.03;
    let light = .05;
    for(const a of [-5.97,-3.11,-1.02,1.18,3.33,5.58])light+=Math.exp(-((x-a)**2+(y-.082)**2)*3.2);
    const k=m.vertex([x,y,-.015],[0,0,-1],"lit:#691827");
    const tone=1-.2*Math.abs(y)-.14*(x/6)**8;
    for(let n=0;n<3;n++)m.v[k*10+6+n]=m.v[k*10+6+n]*tone+slit*light*(n===0?.93:.77);
    if(i&&j)m.i.push(k,k-1,k-22, k,k-22,k-21);
  }
  m.box(0,0,.599,12.47,2.64,.01,"#827873");
  for(let j=0;j<=15;j++)m.box(-6.155+j*.82,-.05,.609,.021,2.51,.023,"#8b827c");
  for(const x of [-2.07,.04,2.0]){
    m.box(x,-.943,.604,.23,.28,.037,steel);
    m.box(x,-.968,.641,.063,.09,.53,"#625b56");
  }
  for (const z of [.946,1.184])m.box(.02,-1.019,z,4.64,.069,.026,"#685f5b");
  if(!m.detail)return;
  for(const x of [-6.03,5.81]){
    m.turned(x,.77,[[-.084,.067],[-.052,.08],[-.012,.093]],"#eee9d8");
    m.oval(x,.77,-.078,.059,.059,.06,"#272327");
  }
  m.box(-5.29,.88,-.021,.48,.48,.011,"#5f1d28");
  m.box(-5.29,.88,-.025,.459,.46,.008,"#822039");
}

function column(m) {
  const n=m.detail?36:18;
  m.turned(0,0,[[.014,.23],[.069,.23],[.146,.22]],"#969393",n);
  m.turned(0,0,[[.135,.221],[.148,.234],[2.236,.234],[2.25,.231]],"#ca1740",n);
  m.turned(0,0,[[2.25,.234],[2.265,.234],[2.273,.209]],"#65162d",n);
  m.box(0,0,2.26,.323,.35,.766,"#ded7ca");
  m.box(0,0,2.956,.345,.367,.048,"#938678");
  if(m.detail) {
    for (const z of [.071,.127])m.turned(0,0,[[z,.227],[z+.005,.227]],"#d7d8d2",n);
    m.box(-.09,-.176,2.27,.004,.004,.68,"#a09489");
  }
}
function coping(m, mid, length, high, night, light=false) {
  m.box(mid,-.012,high-.175,length,.206,.038,"#796c63");
  m.box(mid,-.024,high-.143,length,.237,.139,trim);
  m.box(mid,-.148,high-.139,length,.036,.078,night&&light?yellow:"#c7c7c4");
  m.box(mid,-.151,high-.035,length+.008,.047,.035,night&&light?acrylic:"#f8f7ee");
  for(let x=mid-length/2+.7;x<mid+length/2;x+=2.9)
    m.box(x,-.172,high-.135,.008,.007,.135,"#7f8584");
}

function front(m,night) {
  // Width coordinates use the same V datum as the doors on the walk mesh.
  m.box(7.04,.005,2.96,14.08,.142,1.59,stucco);
  for (const [a,b] of [[0,1.67],[7.31,8.37],[12.59,14.08]]){
    m.box((a+b)/2,-.007,.066,b-a,.144,2.905,"stucco:#b69c89");
    m.box((a+b)/2,-.033,.025,b-a,.15,.105,"#71685e");
  }
  for(let i=1;i<=24;i++){
    const x=i*.553;
    m.box(x,-.073,2.966,.006,.004,1.59,"#ba9d8a");
  }
  coping(m,7.04,14.30,4.684,night,true);
  if(night) {
    for(let j=0;j<=12;j++) {
      const f=j/12, i=m.v.length/10;
      for (const x of [.018,14.072]){
        const k=m.vertex([x,-.082,4.54-.94*f],[0,-1,0],"lit:#ffda93");
        for(let q=0;q<3;q++)m.v[k*10+6+q]*=.40+.60*Math.exp(-f*3.25);
      }
      if(j)m.i.push(i-2,i-1,i,i-1,i+1,i);
    }
  }
  m.box(7.105,-.076,2.9,11.07,.153,.12,dark);
  for(const x of [1.67,4.202,6.139,7.31,8.37,10.68,12.59])m.box(x,-.035,.066,.076,.146,2.88,frame);
  for(const [a,b] of [[1.685,6.13],[7.32,8.365],[10.67,12.587]]) {
    m.box((a+b)/2,-.082,2.19,b-a,.166,.166,dark);
    m.box((a+b)/2,-.108,2.34,b-a,.121,.016,"#393939");
  }
  m.box(7.84,-.096,.165,1.033,.081,1.964,"stucco:#948276");
  for(const x of [2.23,2.87,11.5]) {
    m.box(x,-.186,2.238,.18,.065,.042,"#141518");
    m.box(x+.036,-.22,2.25,.013,.008,.009,"lit:#7d8eff");
  }
  for(const x of [1.66,4.223,6.13,10.74,12.57])m.box(x,-.11,.07,.043,.114,2.12,frame);
  // Threshold tracks and the fixed panes beside the sliding doors.
  for(const [a,b] of [[1.74,6.10],[10.79,12.51]]) {
    m.box((a+b)/2,0,.069,b-a,.207,.008,steel);
    for(const y of [-.056,-.018,.036])m.box((a+b)/2,y,.077,b-a,.008,.002,"#53514f");
  }
  for(const [a,b] of [[3.24,4.17],[6.17,7.26],[8.42,10.64]]) {
    m.windowPane(a,b,.128,2.16,-.111,"#5d5751","tintedglass");
    m.box((a+b)/2,-.078,.067,b-a,.116,.074,frame);
  }
  if(!m.detail)return;
  for(const [x,lo,w,h] of [[3.687,.46,.47,.256],[6.609,.63,.72,.51],[6.607,1.24,.756,.18]]) {
    m.box(x,-.139,lo,w,.009,h,lo<.5?"#c63c22":"#e2e0d4");
    if(h>.4) {
      m.box(x,-.147,lo+.186,w*.98,.009,h*.55,"#6f5474");
      m.text("ポイント",x,-.157,lo+.363,w*.89,.07,acrylic,.001);
      m.text("10倍",x,-.157,lo+.23,w*.67,.122,"lit:#fdeb93",.002);
    } else if(lo<.5) {
      m.text("自動ドア",x,-.153,lo+.122,w*.87,.06,"#fffaf2",.002);
      m.box(x,-.154,lo+.067,w*.8,.01,.007,"#fffcea");
    } else for (let i=-2;i<=2;i++)m.oval(x+i*.135,-.15,lo+.09,.05,.008,.05,"#af6656",10,4);
  }
}

function flank(m,night) {
  m.box(0,.009,2.957,8.47,.123,1.606,stucco);
  for(const [a,b] of [[-4.23,-3.75],[3.37,4.23]])m.box((a+b)/2,-.012,.12,b-a,.114,2.842,stucco);
  m.box(0,-.043,.026,8.46,.154,.288,"#837768");
  m.box(0,-.09,.31,8.465,.158,.053,steel);
  m.box(-.2,-.07,2.891,7.19,.132,.078,"#65584f");
  for(let i=0;i<=8;i++)m.box(-3.765+i*.891,-.065,.34,.046,.153,2.583,"#534d45");
  for(let x=-4.01;x<4.15;x+=.556)m.box(x,-.056,2.99,.009,.006,1.565,"#ad917e");
  m.windowPane(-3.743,3.335,.365,2.883,-.102,"#868e85","tintedglass");
  coping(m,0,8.66,4.684,night,true);
}
function returnWall(m) {
  m.box(0,.02,.19,8.984,.16,4.43,stucco);
  m.box(0,-.038,.018,8.99,.125,.32,"#7b6c60");
  for(let x=-4.29;x<4.49;x+=.556)m.box(x,-.061,.36,.009,.007,4.16,"#bca794");
  coping(m,0,9.1,4.68);
}
function wallBay(m) {
  m.box(0,0,.266,8.48,.096,4.283,"stucco:#c5af94");
  m.box(0,0,0,8.48,.145,.272,"#887e71");
  for(let i=0;i<14;i++)m.box(-4.24+i*8.48/14,-.049,.286,.009,.009,4.25,"#a99078");
  m.box(0,-.04,2.14,8.49,.065,.085,"#a29073");
  m.box(0,-.04,3.94,8.49,.065,.045,"#9a8269");
  m.turned(-4.16,-.138,[[.01,.052],[4.405,.052]],"#928572",8);
  coping(m,0,8.48,4.656);
}
function roofSeams(m, short) {
  // The delta in the scan is 0.36 m over the width of the building.
  for(let i=0;i<16;i++) {
    const y=(i-7.5)*.53;
    const z=short ? .409 : .403;
    m.tube([[-8.52,y,z],[8.52,y,z-.35]],.019,"#a7a59c",4);
  }
  m.box(8.67,0,.016,.35,8.48,.068,"#817f77");
  m.box(8.85,0,.061,.038,8.48,.11,"#9b9a93");
}
function roofPlant(m) {
  const post="#65676a";
  for (const x of [-8.15,8.17]){
    const span=x<0?3.64:18.83;
    m.box(x,-5.3+span/2,.59,.125,span,.065,post);
    m.box(x,-5.3+span/2,1.05,.065,span,.063,post);
    for(let i=0;i<=Math.floor(span/1.8);i++)m.box(x,-5.25+i*1.8,.446,.069,.069,.658,steel);
  }
  for(const [a,b,c,d] of [[-8.2,8.21,-5.3,-1.84],[.25,8.16,-1.8,9.29]]) {
    for(const x of [a,b])m.box(x,(c+d)/2,.57,.17,d-c,.18,post);
    for(let i=0;i<=9;i++){
      const y=c+(d-c)*i/9;
      m.box((a+b)/2,y,.61,b-a,.114,.092,post);
      for (const x of [a,b])m.box(x,y,.15,.078,.07,.86,steel);
    }
    for(let i=0;i<4;i++)m.box(a+.95+i*(b-a-1.9)/3,(c+d)/2,.69,.071,d-c,.044,steel);
  }
  for (const [x,y] of [[-6.6,-4.11],[-4.7,-4.11],[2.11,.34],[3.98,.34],[5.89,.34],[2.11,4.34],[4.03,4.34]]) {
    m.box(x,y,.712,1.68,1.29,.92,"#b6b6aa");
    m.box(x,y,1.61,1.73,1.33,.063,trim);
    for (const dx of [-.41,.41]) {
      m.turned(x+dx,y,[[1.672,.36],[1.7,.361]],"#5b605b",14);
      m.turned(x+dx,y,[[1.688,.067],[1.73,.069]],steel,8);
      for(let i=-3;i<=3;i++)m.box(x+dx,y+i*.081,1.708,Math.sqrt(.126-i*i*.0066)*2,.014,.012,steel);
    }
    for(let i=0;i<8;i++)m.box(x,y-.65,.83+.085*i,1.47,.018,.02,"#737671");
  }
}

// Position and spacing of the posts and lights from S__47104038–43 and
// IMG_1508 at 17.125 s. The roof equipment is an envelope, not a component survey.
export const frontModels = {
  apron:{size:[12.63,2.7,.074],center:[7.10,1.24,0],draw:apron,nightVariant:true},
  canopy:{size:[12.59,2.73,.605],draw:canopy,light:1.27,night:.74,nightVariant:true},
  column:{size:[.44,.44,3.025],draw:column,light:1.26,night:.82},
  front:{size:[14.28,.58,4.69],center:[7.04,0,0],draw:front,light:1.165,nightVariant:true},
  flank:{size:[8.42,.38,4.69],draw:flank,light:1.13,nightVariant:true},
  return:{size:[9,.32,4.69],draw:returnWall},
  streetWall:{size:[8.48,.33,4.66],draw:wallBay},
  longRoof:{size:[17.74,8.48,.45],draw:m=>roofSeams(m,false)},
  shortRoof:{size:[17.74,8.45,.45],draw:m=>roofSeams(m,true)},
  plant:{size:[16.6,19.9,1.76],center:[0,1.52,0],draw:roofPlant}
};

