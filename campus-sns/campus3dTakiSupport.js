// Student support office furniture, front and rear of the same cabinet.
// From the PC table it is white and continuous. Approach from the service
// counter in 0723 318.19 and the eight drawer stacks become visible.
import { ALLOY, PERFORATED, BOARD, paint } from "./campus3dTakiSpace.js";
import { printPanel } from "./campus3dTakiPrints.js";
import { issue } from "./campus3dTakiBooks.js";
import { white, steel, rubber } from "./campus3dTakiJoinery.js";
const metal=paint(0xd4d3cb,ALLOY),cold=paint(0x858483,ALLOY),casework=paint(0xdad9d6),shadow=paint(0x797d80);
const smoked=paint(0x505758),paper=paint(0xf4f4ee),blue=paint(0x325074),line=paint(0xa8afb2);

function fileStack(g){
  g.box(-.159,.159,-.011,.137,.001,.176,white);
  for(let i=0;i<3;i++){
    const h=.04+.035*i;
    g.plane(-.149,.149,-.012,h,h+.017,shadow);
    for(let j=0;j<9;j++){
      const x=-.14+.032*j;
      g.plane(x,x+.012,-.013,h,h+.018,casework);
    }
  }
  g.box(-.155,.156,-.009,.113,.171,.184,paper);
}
function fileCounter(g,h,it,M){
  const x=2.167;
  g.box(-x+.031,x-.031,-.274,.251,.002,.067,shadow);
  g.box(-x,x,-.254,.283,.059,h-.017,white);
  g.box(-x,x,-.294,.297,h-.022,h,paper);
  for(let j=0;j<6;j++){
    const u=-x+.723*j;
    g.box(u+.001,u+.72,.282,.294,.064,h-.023,casework);
  }
  // Eight bays. Thin coloured lips remain visible in perspective.
  const pi=Math.PI,center=.802;
  for(let i=0;i<8;i++){
    const u=center-.329*(3.5-i);
    g.box(u-.164,u+.164,-.294,-.248,.06,h-.02,white);
    g.plane(u-.153,u+.153,-.295,.082,h-.044,smoked);
    for(let j=0;j<12;j++){
      const z=.084+.087*j;
      g.plane(u-.151,u+.151,-.2956,z,z+.008,shadow);
      g.plane(u-.113,u+.106,-.296,z+.038,z+.057,j%6?line:steel);
      g.plane(u-.127,u+.127,-.298,z+.017,z+.03,cold);
    }
  }
  g.box(-x,-.523,-.295,-.252,.058,h-.019,casework);
  const top=g.at(0,0,h);
  for(let j=0;j<10;j++){
    issue(M,top.at(-.814+.231*j,-.126,0,.039*(j%3-1)),(j*5)%8,.216,.292,.008+(j%4)*.009);
  }
  for(const a of [-1.58,-1.251,-.907,1.883]){
    fileStack(top.at(a,-.116));
  }
  const end=g.at(x+.002,0,0,pi/2);
  printPanel(M,end,"guide",-.174,.174,-.003,.632,1.119);
  printPanel(M,g.at(1.762,.298,.839,pi),"caution",-.101,.101,-.001,0,.141);
}

function columnRack(g,h,it,M){
  const w=.236;
  const d=z=>-.144+.204*z;
  g.face([-w,d(.024),.024],[w,d(.024),.024],[w,d(h),h],[-w,d(h),h],[0,-1,.204],white);
  g.box(-w,w,-.152,.158,.002,.067,metal);
  for(let j=0;j<3;j++){
    const z=.177+j*.39;
    g.box(-w,w,d(z)-.051,d(z),z-.032,z+.017,white);
    g.box(-w,w,d(z)-.042,d(z)-.037,z+.135,z+.139,steel);
    for(const s of [-1,1]){
      const x=.112*s;
      printPanel(M,g,["forms","guide",s===1?"cyan":"flyer"][j],x-.105,x+.105,d(z)-.027,z+.007,z+.321,.064);
    }
  }
  for(const x of [-w,w]){
    g.tube([x,-.144,.03],[x,d(h),h],.009,metal,null,6);
    g.tube([x,.15,.03],[x,d(h),h],.009,metal,null,6);
  }
}
function supportCart(g,h,it,M){
  for(const x of [-.333,.333]){
    g.box(x-.014,x+.014,-.181,.18,.051,.083,white);
    for(const y of [-.166,.167])g.tube([x-.012,y,.025],[x+.012,y,.025],.027,rubber,cold,6);
    g.tube([x,-.144,.069],[x,.145,h],.017,metal,null,5);
    g.tube([x,.135,.071],[x,.011,.754],.017,white,null,5);
  }
  g.box(-.331,.331,-.174,.17,.064,.098,white);
  g.face([-.321,-.115,.223],[.321,-.115,.223],[.321,.134,h],[-.321,.134,h],[0,1,-.24],casework);
  g.box(-.343,.343,-.141,-.089,.211,.243,white);
  g.box(-.343,.343,.11,.165,h-.029,h,white);
  printPanel(M,g,"schedule",-.312,.312,-.122,.242,h-.024,.24);
  g.box(-.288,.288,.121,.136,h-.027,h+.092,paper);
  g.plane(-.231,.021,.118,h+.024,h+.043,blue);
}
// 0723 at 302.54 and 1462 at 235.74 & 245.32. Three small silhouettes
// wrap onto the west face. The rack on the east face has a plain top.
function pcPier(g,h,it,M){
  g.box(-.251,.251,-.249,.249,.049,h,paper);
  g.box(-.252,.252,-.25,.25,.004,.052,metal);
  const colours=[paint(0x81a8c9),paint(0xa4a4a6),paint(0x19223f)];
  for(const angle of [Math.PI,-Math.PI/2]){
    const p=g.at(0,0,0,angle).at(0,-.252);
    for(let i=0;i<3;i++){
      const col=colours[i],a=.128*(i-1),z=1.571+.014*(1-i);
      const pt=(x,y)=>[a+x*.043,-.001,z+y*.043];
      p.face(pt(-.396,.228),pt(.753,.058),pt(.671,-.18),pt(-.49,-.017),[0,-1,0],col);
      p.face(pt(.27,-.223),pt(.741,-.054),pt(.368,.529),pt(-.659,1.104),[0,-1,0],col);
      p.face(pt(.27,.06),pt(.728,-.026),pt(.513,-.518),pt(-.187,-1.047),[0,-1,0],col);
      p.face(pt(-.337,.003),pt(-.765,.406),pt(-.7,-.117),pt(-.429,-.138),[0,-1,0],col);
      p.face(pt(.594,-.131),pt(.622,.209),pt(.762,.159),pt(1,.082),[0,-1,0],col);
    }
    if(angle<0)printPanel(M,p,"caution",-.093,.093,-.002,1.105,1.246);
  }
}

// In 1462 241.726 the near corners project to B=26.96, 26.06, 25.17,
// 24.30. The same small, perforated panels run under the two PC chairs
// (246.897). These are flush inserts, independent of the stair dots.
export function studyFloor(g){
  const panel=paint(0xe0d1bb,PERFORATED),rim=paint(0xc8beac,BOARD);
  const quad=(x0,x1,y0,y1,h,col)=>g.face([x0,y0,h],[x1,y0,h],[x1,y1,h],[x0,y1,h],g.up,col);
  for(const [x,y,n] of [[22.375,40.475,10],[24.825,42.275,10],
    [16.325,24.275,3],[14.275,24.275,3],[16.325,18.875,2]]){
    for(let i=0;i<n;i++){
      const a=y+i*.9;
      quad(x-.075,x+.075,a+.008,a+.892,.002,rim);
      quad(x-.073,x+.073,a+.012,a+.888,.003,panel);
    }
  }
}

export const supportFittings={fileCounter,columnRack,supportCart,pcPier};
