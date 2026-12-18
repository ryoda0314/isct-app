// West face of South 4. The court side has two open galleries, a pair
// of wired/frosted windows, clear sash windows and bicycle storage at
// the shop back. See IMG_0728 95.23, 99.58, 101.81, 103.00, 104.04.
import { objectFrame } from "./campus3dJoinery.js";
import { storeXY,storeAngle,foyerReturn } from "./campus3dSouthStorePlan.js";
import { southPipe } from "./campus3dSouthPipe.js";
import { northFitting,westPiers,westFace,westBack,westPane,westHalfWidth,westCentre,westSills } from "./campus3dSouthWestPlan.js";
import { SHOP_PANE,SHOP_SASH,SHOP_LINTEL,SHOP_BRICK,storeColor } from "./campus3dSouthStoreMaterials.js";

const metal=v=>storeColor(v,SHOP_SASH);
const paint=v=>storeColor(v,SHOP_LINTEL);
const wall=paint(0xe6e5e1),ledge=paint(0xbebcb7),shadow=metal(0x333438);
const concrete=paint(0x7f7d78),brick=storeColor(0x985f43,SHOP_BRICK);
const runner=metal(0xb4b5b3),silver=metal(0xd4d4d0),trim=metal(0x949590),steel=metal(0x5c5a57);
const x=westFace;

// Pier caps, tracks and concrete infill stop short of the light cove.
export function westPier(G,tag){
  const [,,l,r]=westPiers.find(p=>p[0]===tag);
  G.box(x,westBack,l,r,-.109,2.754,brick);
  G.box(x-.006,westBack+.018,l-.006,r+.007,2.751,2.801,ledge);
  G.box(x+.096,westBack,l,r,2.8,3.665,concrete);
  if(tag===144){
    G.box(westBack,foyerReturn,-145.265,-144.003,3.061,3.663,concrete);
    G.box(westBack,foyerReturn,-145.202,-144.946,2.798,3.069,concrete);
    G.box(westBack-.008,foyerReturn,-145.236,-144.945,2.745,2.805,ledge);
  }
}

// The two elbows line up in IMG_0728 93.61. They separate when
// viewed obliquely at 104.82. The front riser comes straight from
// the paving, with a dark plinth only below the drum at the back.
export function courtFitting(G){
  const [s,t]=northFitting,x=s-.021,y=t+.148;
  const ivory=metal(0xebece9),cover=metal(0xc6cac7),flange=metal(0xd2d4d2);
  const dark=metal(0x373a40),pad=metal(0x494c51),rubber=metal(0x525354);
  G.box(x-.164,x+.163,y-.161,y+.157,-.041,.139,pad);
  G.box(x-.148,x+.147,y-.15,y+.144,.138,.166,dark);
  G.box(x-.156,x+.155,y-.157,y+.149,.163,.177,steel);
  G.turn(x,y,[[.173,.041],[.222,.041,rubber],[.237,.062,cover],[.252,.062,ivory],
    [.258,.135,cover],[.414,.135,ivory],[.421,.155,runner],[.431,.162,cover],
    [.441,.162,ivory],[.447,.153,runner],[.599,.153,ivory],[.615,.145,ivory],
    [.625,.121,cover],[.681,.119,ivory],[.689,.128,cover],[.702,.128,ivory]],16,flange);
  for(let i=0;i<8;i++){
    const a=Math.PI*i/4;
    const u=x+.152*Math.cos(a),v=y+.152*Math.sin(a);
    G.tube([u,v,.416],[u,v,.451],.011,cover,steel,6);
  }
  // Side port, two dark plugs, the small dial cover and wire loop.
  G.tube([x-.11,y,.529],[x-.187,y,.529],.048,ivory,cover,10);
  G.tube([x-.185,y,.529],[x-.197,y,.529],.024,ivory,rubber,10);
  G.box(x-.186,x-.152,y-.093,y+.108,.49,.587,flange);
  G.box(x-.192,x-.185,y-.08,y+.091,.505,.57,ivory);
  G.tube([x-.197,y-.074,.543],[x-.197,y+.081,.543],.006,cover,steel,5);
  const u=s+.016,v=t-.226;
  southPipe(G,[[u,v,-.031],[u,v,.787],[x,y,.787],[x,y,.677]],.038,ivory,.053,9);
  const collar=(lo,hi,w,c)=>G.tube([u,v,lo],[u,v,hi],w,c,cover,10);
  for(const [z,w,h] of [[.04,.047,.034],[.087,.054,.119],[.39,.049,.049],
    [.467,.058,.032],[.582,.055,.078],[.693,.048,.028]])collar(z,z+h,w,ivory);
  for(const z of [.069,.425,.55,.671])collar(z,z+.012,.046,steel);
  G.tube([u,v,.526],[u-.079,v,.526],.043,ivory,cover,9);
  G.tube([u-.07,v,.526],[u-.091,v,.526],.028,cover,dark,9);
  G.box(u-.071,u+.033,v-.024,v+.031,.592,.648,flange);
  G.tube([u-.015,v+.065,.704],[u-.04,v+.218,.697],.017,ivory,steel,7);
  southPipe(G,[[u-.037,v+.198,.699],[u-.168,v+.194,.649],[x-.193,y-.152,.47],
    [x-.148,y-.15,.455]],.004,cover,.029,5);
}

export function courtBayWall(G){
  const paint=metal(0xb5b4ad),sleeve=metal(0x777572);
  const t=-138.886;
  G.box(77.289,foyerReturn+.012,-138.817,-137.51,-.074,2.814,brick);
  G.box(77.289,foyerReturn+.012,-145.28,-144.013,-.074,2.814,brick);
  G.box(77.289,foyerReturn+.018,-145.282,-137.51,2.79,3.614,concrete);
  G.box(foyerReturn-.025,foyerReturn+.053,-144.013,-138.817,2.693,2.783,ledge);
  // Route the grey line across both planes, clear of the cycle row.
  southPipe(G,[[75.908,-138.583,.042],[75.908,-138.583,2.565],[75.908,t,2.565],
    [76.979,t,2.565],[76.979,t,2.79]],.033,paint,.082,10);
  for(const z of [.201,.922,1.883,2.436]){
    G.turn(75.908,-138.583,[[z-.012,.039],[z+.012,.039,sleeve]],11,sleeve);
    G.box(75.924,76.041,-138.599,-138.561,z-.012,z+.012,sleeve);
  }
  for(const x of [76.267,76.896])G.box(x-.011,x+.011,t-.027,-138.806,2.541,2.783,sleeve);
  G.box(foyerReturn-.073,foyerReturn+.013,-139.396,-139.247,1.501,1.654,paint);
  // The isolated T-shaped stem stands above the paired handlebars.
  // No additional wheels or inferred vehicle behind it.
  const a=[76.529,-140.414,.471],b=[76.38,-140.308,1.261];
  G.tube(a,b,.014,runner,null,8);
  G.tube([76.161,-140.303,1.25],[76.597,-140.312,1.273],.015,shadow,null,8);
  G.tube([76.579,-140.455,.136],[76.529,-140.414,.511],.022,shadow,null,8);
  G.box(76.495,76.758,-140.505,-140.406,.107,.142,shadow);
}

export function westCurtain(m,g0){
  const G=objectFrame(m,g0,storeXY(0,0),storeAngle);
  // The concrete return behind the bike shelter is continuous. Closing
  // this wall on the inside also keeps the stockroom behind the glazing.
  for(let i=0;i<2;i++){
    const u=westPiers[i][3],v=westPiers[i+1][2];
    const A=G.at(westPane,v,0,-Math.PI/2),w=v-u;
    for(const wall of [u,v]){
      const edge=wall===u?-1:1;
      G.box(westBack,westPane+.045,wall+Math.min(.372*edge,0),wall+Math.max(.372*edge,0),
        -.118,2.802,metal(0x554c42));
    }
    G.box(westBack,westPane+.042,u,v,2.779,3.667,concrete);
    A.box(0,w,-.013,.04,-.068,.118,steel);
    A.plane(0,w,0,.096,2.673,metal(0x927c71));
    A.box(0,w,-.042,.036,.08,.142,steel);
    A.box(0,w,-.041,.035,2.636,2.768,trim);
    A.box(0,w,-.072,.036,2.718,2.781,steel);
    A.box(w*.173,w*.664,-.086,-.039,2.733,2.757,runner);
    // Three posts in this bay triangulate to t=-154.05, -155.77
    // and -156.80. The near post is out of shot. The other bay uses
    // the four equal fields visible beyond the brick pier.
    const bars=i?[0, .773,2.437,4.143,w-.052]:[0,w/4,w/2,3*w/4,w];
    for(const s of bars){
      A.box(s-.045,s+.045,-.019,.024,.128,2.694,steel);
      A.box(s-.039,s-.025,-.027,.025,.131,2.663,runner);
      A.box(s-.028,s+.028,-.026,.027,.138,2.645,trim);
      A.plane(s-.023,s+.008,-.028,.141,2.64,runner);
    }
  }
}

export function westUpper(m,g0){
  const G=objectFrame(m,g0,storeXY(0,0),storeAngle);
  // A thin, projecting weathered lip and the deeper soffit behind it.
  G.box(x-.027,x+.203,-164.422,-137.486,2.752,2.926,ledge);
  G.box(x,x+.19,-164.401,-137.498,2.924,3.667,wall);
  for(let j=0;j<4;j++){
    const a=westPiers[j][3],b=westPiers[j+1][2];
    if(j===2)G.box(x+.195,x+.346,a,b,2.783,3.063,concrete);
    else G.box(x+.194,77.352,a,b,2.779,3.667,concrete);
  }
  for(const h of westSills){
    G.box(x-.006,x+.004,-164.407,-137.496,h-.244,h-.229,trim);
    G.box(x-.007,x+.006,-164.409,-137.494,h-.048,h-.038,trim);
  }
  for(let i=0;i<8;i++){
    const t=westCentre(i)-westHalfWidth;
    G.box(x-.007,x+.009,t-.007,t+.007,2.924,21.93,runner);
  }
  G.box(x-.031,x+.128,-164.401,-137.497,21.968,22.084,runner);
  return wall;
}

function gallery(G,r,top,depth){
  const rail=metal(0x363536),back=paint(0x646263);
  G.plane(-r,r,.002,0,top,back);
  G.box(-r,r,-depth+.023,.009,.001,.038,steel);
  const a=-depth+.135;
  for(const z of [.257,.515,.776,.931])
    G.box(-r,r,a-.024,a+.016,z-.013,z+.013,rail);
  for(const x of [-r+.084,0,r-.084])
    G.box(x-.013,x+.013,a,a+.039,.034,.942,rail);
  G.box(-r,r,a-.034,a+.04,.925,.963,steel);
  // Cable tray and return pipes visible below the upper slab.
  for(const y of [-.756,-.226]){
    G.box(-r,r,y-.04,y+.046,top-.395,top-.319,rail);
    for(const s of [-.79,.822])G.box(s-.017,s+.017,y,y+.027,top-.38,top,rail);
  }
  for(let i=0;i<13;i++){
    const s=(i-6)*.168;
    G.box(s-.012,s+.012,-.792,-.203,top-.4,top-.376,steel);
  }
  for(const y of [-.63,-.526,-.389])
    G.tube([-r,y,top-.293],[r,y,top-.293],.049,rail,null,6);
}

export function westSash(m,w,g0){
  const [row,i,t]=w.westSash,top=w.top-w.bottom,r=westHalfWidth;
  const A=objectFrame(m,g0+w.bottom,storeXY(westFace+w.recess,t),storeAngle-Math.PI/2);
  if(i>=6)return gallery(A,r,top,w.recess);
  const h=top-.384,b=.842;
  const frosted=i===4||i===5;
  const glass=storeColor(frosted?0xadadac:0x738987,SHOP_PANE);
  A.plane(-r,r,.003,0,h,glass);
  A.plane(-r,r,.003,h,top,shadow);
  for(const s of [-r,r-.041])A.box(s,s+.041,-.047,.009,0,h,runner);
  A.box(-r,r,-.069,.009,.006,.042,trim);
  A.box(-r,r,-.058,.009,h-.035,h+.007,runner);
  A.box(-r,r,-.04,.003,b-.049,b+.056,steel);
  A.box(-r,r,-.063,-.037,b-.041,b+.048,silver);
  A.box(-.026,.03,-.032,.002,.04,b-.049,runner);
  A.box(-.043,.007,-.035,.001,b+.05,h-.032,runner);
  A.box(.002,.05,-.055,.002,b+.05,h-.032,silver);
  for(let k=0;k<6;k++){
    const z=h+.04+.058*k;
    A.face([-r,-.073,z],[r,-.073,z],[r,-.003,z+.031],[-r,-.003,z+.031],[0,-.405,.914],trim);
    A.plane(-r,r,-.072,z-.017,z,steel);
  }
  if(!frosted){
    for(const z of [.432,1.364])A.plane(-r,r,-.012,z,z+.009,runner);
    for(const s of [-.613,.633])A.plane(s-.003,s+.003,-.016,.069,h-.038,runner);
  }else if(i===5&&row===0){
    A.plane(-.811,-.327,-.001,1.452,1.671,metal(0xecebe5));
  }
}
