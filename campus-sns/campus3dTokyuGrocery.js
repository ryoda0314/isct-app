import { paint } from "./campus3dTokyuIllustration.js";

const ink="#29282c", paper="#faf7e8", honey="#c49a62", dark="#554036", steel="#9b9c97";
const fills=["#efdfba","#ffc889","#ead3bf","#f0d8a5","#f7e5cd","#e8d4aa","#ffca84"];

// A narrow wire rack on the end of the frozen food case. The two
// courses of clip strips are visible from both ends of the dairy aisle.
function clipRack(m) {
  m.box(0,.025,0,.991,.032,1.93,ink);
  if(m.detail) {
    for(let j=-9;j<=9;j++)m.box(.052*j,.008,.047,.003,.005,1.838,"#474747");
    for(let j=1;j<=30;j++)m.box(0,.007,.062*j,.965,.005,.003,"#434543");
  }
  for(let row=0;row<2;row++)for(let i=0;i<6;i++){
    const x=(i-2.5)*.152, z=.869+.774*row;
    const n=[6,5,4,6,6,4][(i+row)%6];
    const color=["#343f68","#deb33e","#8f2c36","#688859","#cb5c32","#b88842","#883c68"][(i+3-row*3)%7];
    m.box(x,-.003,z,.011,.075,.014,steel);
    m.box(x,-.043,z+.02,.085,.014,.047,paper);
    m.box(x,-.051,z+.029,.07,.004,.028,"#575656");
    for(let j=0;j<n;j++){
      const h=z-.139-.099*j;
      const u=x+.014*Math.sin(j*1.352+i);
      const y=-.016-.0025*j;
      m.box(u,y,h,.134,.033,.137,color);
      m.box(u,y-.017,h+.061,.125,.002,.026,paper);
      if(m.detail){
        m.box(u,y-.019,h+.003,.132,.004,.012,"#d9b15c");
        paint(m,y-.02,u,h+.044).spot(.007,0,.044,.022,"#efcd90",.2,7);
      }
    }
  }
}

function babyPanel(m) {
  for(const x of [-.53,.53])m.box(x,.015,0,.014,.018,.259,steel);
  m.box(-.461,0,.042,.568,.025,.168,paper);
  m.text("食物アレルギーに配慮した",-.461,-.015,.134,.514,.032,ink,0);
  m.text("商品をご用意しました",-.461,-.015,.084,.442,.029,ink,0);
  m.box(.286,0,.038,.878,.027,.233,paper);
  m.text("離乳食の進め方の目安",.291,-.016,.209,.555,.041,ink,0);
  for(const [i,range] of ["5・6","7・8","9~11","12~18"].entries()){
    const x=-.023+i*.205;
    m.text(range,x,-.017,.138,.151,.051,["#90a54b","#c9576b","#93603f","#3c8686"][i],0);
    m.text("か月",x,-.017,.092,.084,.025,dark,0);
    if(i<3)m.box(x+.104,-.015,.075,.002,.002,.115,"#cfc5ac");
    m.box(x,-.015,.069,.148,.002,.004,honey);
  }
}

// The rectangular cartons on the adjacent bay are not repeated on this
// sliver of wire shelving, which has hanging pouches down both sides.
function careRack(m) {
  m.box(0,.077,0,.39,.109,1.9,ink);
  m.box(0,-.006,1.23,.381,.034,.234,paper);
  m.text("やさしい献立",-.024,-.025,1.329,.277,.041,dark,0);
  for(let i=0;i<3;i++)for(let j=0;j<6;j++){
    const x=(i-1)*.12,z=.055+j*.192;
    m.box(x,.007,z,.112,.151,.172,fills[(i+j)%6]);
    m.box(x,-.069,z+.141,.11,.003,.031,["#aaa56f","#cd8767","#a8976a"][j%3]);
    m.box(x,-.07,z+.101,.075,.004,.023,paper);
    paint(m,-.073,x,z+.052).spot(0,0,.041,.029,"#ad6d3d",-.14,8);
    if(m.detail)m.box(x,-.058,z+.171,.073,.042,.035,steel);
  }
  m.box(0,.011,1.456,.372,.054,.369,"#635955");
  for(let j=-4;j<=4;j++)m.box(j*.048,-.065,1.45,.006,.005,.459,ink);
  for(let j=0;j<5;j++)m.box(0,-.064,1.53+.084*j,.385,.006,.006,ink);
}

function cookieBay(m) {
  m.box(0,.072,.009,1.006,.045,1.809,"timber:#9e7550");
  for(const side of [1,-1]){
    m.box(side*.488,.002,.016,.039,.233,1.791,"timber:#b48d5b");
    m.box(side*.489,-.121,.085,.037,.015,1.662,honey);
  }
  m.box(0,-.02,.006,.995,.176,.078,ink);
  for(let j=0;j<6;j++){
    const z=.096+j*.267;
    m.box(0,-.028,z,.971,.217,.016,honey);
    m.box(0,-.129,z-.031,.978,.022,.051,"#cbc7bb");
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.155;
      const fill=fills[(j+Math.floor(i/3))%7];
      const h=.209+.009*Math.sin(i*j+1);
      if(m.detail){
        m.loft([m.rect(x,-.061,z+.017,.141,.095),m.rect(x,-.048,z+.16,.145,.076),
          m.rect(x,-.03,z+h,.135,.015)],fill);
        for(const d of [-1,1]){
          const p=paint(m,-.111,x+.03*d,z+.078);
          p.spot(0,0,.029,.03,j%2?"#c2804e":"#d2a04b",0,8);
          p.spot(.007,-.005,.0045,.0045,dark,0,5);
        }
        m.box(x,-.082,z+.161,.082,.036,.028,paper);
      } else m.box(x,-.045,z+.017,.144,.116,h,fill);
      m.box(x,-.146,z-.024,.097,.013,.039,paper);
      m.box(x,-.154,z-.02,.077,.002,.027,steel);
      if(m.detail)m.text(["298","198","170"][j%3],x,-.156,z-.016,.064,.018,ink,0);
    }
  }
  const start=m.v.length;
  m.box(0,-.063,1.676,1.014,.14,.172,dark);
  m.box(0,-.136,1.681,1.009,.007,.009,"#eac990");
  m.text("米粉のクッキー・おからのクッキー",0,-.139,1.731,.974,.061,paper,0);
  // Slight arch on the dark wood surround.
  for(let j=start;j<m.v.length;j+=10)m.v[j+2]+=.034*(1-(m.v[j]/.514)**2);
}

export const groceryModels = {
  clipRack:{size:[.994,.094,1.94],draw:clipRack},
  babyPanel:{size:[1.49,.055,.274],draw:babyPanel},
  careRack:{size:[.402,.24,1.92],draw:careRack},
  cookieBay:{size:[1.027,.269,1.887],draw:cookieBay}
};
