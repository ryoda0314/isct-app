import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle, storeXY, standPose, planterPose } from "./campus3dSouthStorePlan.js";
import { SHOP_SASH, storeColor } from "./campus3dSouthStoreMaterials.js";
import { southPrint } from "./campus3dSouthStorePrints.js";
import { toXY } from "./campusCoordinates.js";

const metal=v=>storeColor(v,SHOP_SASH);
const glow=v=>[(v>>16)/255,((v>>8)&255)/255,(v&255)/255,.5];
const rim=metal(0xd3d1c8),grey=metal(0xa3a298),black=metal(0x3f3c39);
const light=glow(0xfff7e1),shadow=metal(0x696967);
const stripe=[glow(0xe49139),glow(0x36a66b),glow(0xe64838)];

// One mobile sign, facing both ways. The side band sits on the
// short return. Six amber lenses follow the crown of each face.
function cabinet(G,finishes){
  const skirt=metal(0x403f43),enamel=metal(0xb8b6b6);
  G.box(-.248,.248,-.225,.225,.037,.052,skirt);
  G.box(-.274,.274,-.255,.255,.049,.086,enamel);
  G.box(-.276,.276,-.256,.256,.053,.06,shadow);
  G.box(-.249,.249,-.151,.151,.086,.158,rim);
  G.box(-.267,.267,-.105,.105,.151,1.27,rim);
  const crown=x=>1.35-.778*x*x;
  for(let i=0;i<14;i++){
    const x=(i-7)*.038,y=x+.038;
    G.face([x,-.105,crown(x)],[y,-.105,crown(y)],[y,.105,crown(y)],[x,.105,crown(x)],
      [1.36*x,0,.96],grey);
  }
  for(const r of [0,Math.PI]){
    const A=G.at(0,0,0,r),B=A.at(0,0,0,Math.PI/2);
    for(const x of [-.219,.219]){
      A.tube([x-.024,-.196,.027],[x+.024,-.196,.027],.031,skirt,black,8);
      A.box(x-.018,x+.018,-.205,-.168,.032,.054,shadow);
      A.tube([x,-.115,.143],[x,-.123,.143],.006,grey,black,6);
    }
    A.face([-.276,-.257,.086],[.276,-.257,.086],[.252,-.106,.176],[-.252,-.106,.176],[0,-.51,.86],enamel);
    for(const [x,y] of [[-.193,-.192],[-.118,-.149],[.051,-.136],[.189,-.227]]){
      const z=.086+.596*(y+.257);
      A.tube([x,y,z],[x,y-.002,z+.003],.006,skirt,shadow,5);
    }
    for(let i=0;i<14;i++){
      const x=(i-7)*.038,y=x+.038;
      A.face([x,-.105,1.241],[y,-.105,1.241],[y,-.105,crown(y)],[x,-.105,crown(x)],[0,-1,0],rim);
      A.face([.91*x,-.11,1.214],[.91*y,-.11,1.214],[.91*y,-.11,crown(y)-.027],[.91*x,-.11,crown(x)-.027],[0,-1,0],light);
    }
    A.plane(-.242,.242,-.11,.244,1.223,light);
    A.box(-.257,.257,-.121,-.105,.604,.631,rim);
    A.box(-.267,-.243,-.114,-.103,.214,1.267,grey);
    A.box(.243,.267,-.114,-.103,.214,1.267,grey);
    southPrint(finishes,A,"seven",-.221,.221,-.115,.651,1.173);
    southPrint(finishes,A,"services",-.242,.242,-.115,.249,.602);
    B.plane(-.071,.071,-.269,.715,1.168,light);
    for(let j=0;j<3;j++)B.plane(-.063,.063,-.271,1.051-j*.156,1.16-j*.156,stripe[j]);
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.079,z=crown(x)-.087;
      A.tube([x,-.109,z],[x,-.122,z],.024,grey,glow(0xf29b35),10);
      A.tube([x,-.122,z],[x,-.131,z],.016,glow(0xf9912c),glow(0xffd464),9);
      A.tube([x-.004,-.131,z+.006],[x-.004,-.135,z+.006],.007,light,light,6);
    }
  }
}

function guide(G,finishes){
  // The transverse pair points back through the undercroft. The other
  // seven blades face across the avenue (IMG_0728 35.00 and 61.45).
  const blue=metal(0x36487c),arm=metal(0x595658),ivory=metal(0xd9d6cf);
  G.tube([0,0,.17],[0,0,2.579],.042,grey,rim,12);
  G.box(-.249,.249,-.248,.248,2.509,2.657,blue);
  for(let j=0;j<4;j++){
    const Q=G.at(0,0,0,j*Math.PI/2);
    southPrint(finishes,Q,"area",-.244,.244,-.251,2.514,2.652);
  }
  for(const [i,z] of [2.354,2.216,2.354,2.216,2.078,2.078,1.94,1.802,1.664].entries()){
    const A=G.at(0,0,0,i<2?0:Math.PI/2);
    const l=i<5?-.862:.034,u=i<5?-.034:.862;
    const ink=i<4?arm:ivory;
    A.box(l,u,-.021,.021,z,z+.133,ink);
    southPrint(finishes,A,"arm"+i,l+.003,u-.003,-.024,z+.002,z+.131);
    const x=i<5?u-.025:l+.025;
    for(const h of [.028,.105])A.tube([x,-.024,z+h],[x,-.03,z+h],.004,grey,rim,6);
    if(i>=2)continue;
    const B=A.at(0,0,0,Math.PI);
    // Same destinations, but an observer walking south sees the
    // arrow pointing to their right.
    southPrint(finishes,B,"return"+i,-u+.003,-l-.003,-.024,z+.002,z+.131);
  }
}

function notice(A,finishes){
  const body=metal(0x434142),trim=metal(0x79797b);
  A.box(-.206,.206,-.175,.175,.039,.169,body);
  A.box(-.185,.185,-.147,.147,.165,.222,body);
  for(const r of [0,Math.PI]){
    const B=A.at(0,0,0,r);
    B.tube([-.185,-.139,.046],[-.127,-.139,.046],.048,black,shadow,9);
    B.tube([.123,-.139,.046],[.184,-.139,.046],.048,black,shadow,9);
    B.box(-.207,-.181,-.039,.039,.209,1.114,trim);
    B.box(-.181,.181,-.026,.026,.265,1.083,rim);
    B.box(-.212,.212,-.05,.05,1.075,1.13,body);
    southPrint(finishes,B,"noBikes",-.174,.174,-.03,.289,1.07);
  }
}

function base(A){
  A.box(-.143,.143,-.164,.164,.01,.092,light);
  A.box(-.164,.164,-.14,.14,.011,.09,light);
  A.box(-.139,.139,-.14,.14,.093,.123,light);
  A.turn(0,0,[[.104,.04],[.139,.033,rim],[.166,.02,rim]],9,light);
}

// Small changes in heading across the fabric are made with rigid,
// individually lit strips. The pole, header and ties are separate.
function flag(A,key,finishes){
  base(A);
  const berries=key==="berries",top=berries?2.041:1.72;
  const bottom=berries ? .606 : .32;
  A.tube([0,0,.128],[0,0,top+.033],.012,rim,light,8);
  A.tube([-.032,0,top],[berries ? .461 : .347,0,top],.008,rim,rim,7);
  for(let i=0;i<5;i++){
    const z=bottom+.006+i*(top-bottom-.078)*.25;
    A.box(-.014,.044,-.014,.014,z,z+.016,light);
  }
  let x=.029,y=0;
  const turns=berries ? [.104,.213,.042,-.149,-.276,-.045] : [.104,.222,-.106,-.373,-.27,.031];
  for(const [i,b] of turns.entries()){
    const L=berries ? .066 : .048,B=A.at(x,y,0,b);
    const h=j=>bottom+.009*Math.sin(j*1.168)+j*.0024;
    southPrint(finishes,B,key,0,L,0,h(i),top-.01,[.23,.16,.12,.025+.19*Math.abs(b)],
      [h(i+1),top-.01,berries?1-i/6:i/6,berries?1-(i+1)/6:(i+1)/6]);
    x+=Math.cos(b)*L;y+=Math.sin(b)*L;
  }
}

function fascia(A,f,finishes){
  const w=f.width*.5,z=f.z,h=f.height,t=f.thickness;
  A.box(-w,w,0,t,z,z+h,rim);
  A.plane(-w+.017,w-.017,-.003,z+.017,z+h-.017,glow(0xf8f5fe));
  for(const [i,c] of stripe.entries()){
    const a=z+h*(.754-i*.308);
    for(const [l,r] of [[-w+.032,-.447],[.447,w-.032]])
      A.plane(l,r,-.009,a,a+.109,c);
  }
  A.box(-.463,.463,-.017,.011,z+.003,z+h-.003,light);
  southPrint(finishes,A,"seven",-.305,.305,-.023,z+.017,z+h-.017);
  for(const x of [-w+.01,-.464,.464,w-.01])
    A.box(x-.009,x+.009,-.021,.013,z,z+h,rim);
  for(const x of [-w+.46,w-.46]){
    A.box(x-.045,x+.045,.044,.203,z+h,z+h+.025,shadow);
  }
}

function parking(A,finishes){
  const blue=metal(0x8998ae),faded=metal(0xa7b1be),rust=metal(0x946847);
  A.turn(0,0,[[.003,.235],[.016,.263,shadow],[.037,.267,blue],
    [.128,.232,blue],[.17,.189,faded],[.225,.16,blue],[.237,.149,faded],[.237,.037,faded]],16,blue);
  A.tube([0,0,.218],[0,0,.997],.021,rim,rim,8);
  A.tube([0,0,.298],[0,0,.455],.0216,rust,null,8);
  A.tube([0,0,.568],[0,0,.921],.023,rim,null,8);
  // Cast elbow and ties just under the white rim.
  A.tube([0,0,.591],[0,.105,.591],.031,rim,rim,8);
  A.tube([0,.102,.591],[0,.151,.692],.02,rim,null,8);
  for(const z of [.298,.582,.861])A.tube([0,0,z],[0,0,z+.028],.029,rim,rim,9);
  A.box(-.185,.185,-.036,.038,.928,1.518,rim);
  for(const x of [-.191,.184])A.box(x,x+.009,-.042,.046,.927,1.528,grey);
  for(const z of [.919,1.517])A.box(-.191,.193,-.039,.044,z,z+.011,grey);
  southPrint(finishes,A,"parking",-.179,.179,-.039,.933,1.516);
}
function directory(A,finishes,district){
  const w=district ? .437 : .383, h=district ? 1.403 : 1.454, t=district ? .126 : .073;
  const blue=metal(0x52659a),plate=metal(0xb8b5ab),casework=metal(0x454343);
  A.box(-w+.016,w-.016,-t+.008,t-.008,.015,h,casework);
  A.box(-w,w,-t+.014,t,.006,.066,shadow);
  for(const x of [-w,w-.018])A.box(x,x+.018,-t,t,.044,h,casework);
  if(district){
    A.box(-w,w,-t,t,1.174,h,blue);
    for(const b of [0,Math.PI]){
      const F=A.at(0,0,0,b);
      southPrint(finishes,F,"area",-w+.006,w-.006,-t-.004,1.177,h-.004);
      southPrint(finishes,F,"district",-w+.017,w-.017,-t,.407,1.17);
      F.box(-w+.021,w-.024,-t+.001,0,.102,.394,grey);
    }
    for(const x of [-w,w-.006])A.box(x-.002,x+.008,-t+.007,t-.007,.058,1.168,plate);
  }else{
    A.box(-w+.017,w-.017,-t,0,.173,1.327,plate);
    southPrint(finishes,A,"building",-w+.017,w-.017,-t-.004,.657,h-.005);
    A.box(-w+.018,w-.018,-t,.006,.04,.183,shadow);
  }
}

// The two folding panels stand side by side at the entrance to the
// bicycle rows, on the avenue side of the path. IMG_0728 31.58–32.85.
function foldSigns(A){
  const plastic=metal(0xd6c28b),cream=metal(0xd8ceaa),stop=metal(0xb1473e);
  for(const x of [-.216,.216]){
    for(const r of [0,Math.PI]){
      const B=A.at(x,0,0,r);
      B.face([-.157,-.137,.126],[.157,-.137,.126],[.157,-.041,.558],[-.157,-.041,.558],
        [0,-.977,.217],rim);
      B.tube([0,-.074,.342],[0,-.102,.348],.122,stop,stop,18);
      B.face([-.093,-.11,.333],[.093,-.11,.333],[.093,-.103,.367],[-.093,-.103,.367],[0,-.977,.217],rim);
      for(const u of [-.189,.189]){
        B.tube([u,-.141,.038],[u,-.017,.603],.026,plastic,cream,7);
        B.box(u-.023,u+.023,-.148,-.107,.008,.061,plastic);
      }
      for(const z of [.112,.557]){
        const y=-.155+z*.224;
        B.box(-.184,.184,y-.019,y+.025,z,z+.021,plastic);
      }
      B.box(-.209,.209,-.037,0,.618,.641,cream);
      for(const u of [-.167,-.075,.075,.167])B.box(u-.018,u+.018,-.037,0,.56,.623,plastic);
    }
  }
}

// IMG_0728 90.62 and 108.85, at grade. The cord loops once, then
// runs along the wall. Only model the portion visible from both sides.
function lead(m,z){
  const G=objectFrame(m,z,storeXY(0,0),storeAngle);
  const pts=[
    [83.245,-150.241,.066],[83.138,-150.286,.016],
    [83.037,-150.295,.008],[82.904,-150.246,.007],[82.78,-150.188,.007],
    [82.664,-150.178,.007],[82.454,-150.201,.007],[82.294,-150.192,.007],
    [82.19,-150.134,.007],[82.084,-150.018,.008],[81.992,-149.925,.008],
    [81.905,-149.888,.009],[81.851,-149.916,.009],[81.814,-149.991,.008],
    [81.824,-150.066,.008],[81.903,-150.188,.007],[81.941,-150.244,.006],
    [81.949,-150.298,.006],[81.922,-150.336,.006],[81.759,-150.334,.006],
    [81.456,-150.316,.006],[81.021,-150.333,.006],[80.926,-150.358,.008]
  ];
  const rubber=metal(0x584a47);
  for(let j=1;j<pts.length;j++)G.tube(pts[j-1],pts[j],.0047,rubber,null,5);
}

export function storeSign(m,f,g0,finishes){
  if(f.storeSign==="fascia"){
    const F=objectFrame(m,g0,toXY(f.coords[0]),storeAngle+Math.PI);
    fascia(F,f,finishes);
    return;
  }
  const pole=f.storeSign==="guide";
  const [x,y,r]=f.storePose||(pole?planterPose:standPose);
  const A=objectFrame(m,g0,storeXY(x,y),storeAngle+r);
  if(f.storeLead)lead(m,g0);
  if(pole)guide(A,finishes);
  else if(f.storeSign==="parking")parking(A,finishes);
  else if(f.storeSign==="building"||f.storeSign==="district")directory(A,finishes,f.storeSign==="district");
  else if(f.storeSign==="barrier")foldSigns(A);
  else if(f.storeSign==="cabinet")cabinet(A,finishes);
  else if(f.storeSign==="noBikes")notice(A,finishes);
  else flag(A,f.storeSign,finishes);
}
