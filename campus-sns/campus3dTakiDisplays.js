// Movable information and seating at the two 1F entrances.
import { plazaSpace, paint, ALLOY } from "./campus3dTakiSpace.js";
import { lobbyFixtures } from "./campus3dTakiLobbyFurniture.js";
import { rubber, steel, white, black } from "./campus3dTakiJoinery.js";
import { printPanel, printTop, printFace } from "./campus3dTakiPrints.js";

const paper=paint(0xf9f6ea),edge=paint(0xc3bfb5),wood=paint(0xe8cd98,56);
const silver=paint(0xbab9b3,ALLOY),iron=paint(0x585856,ALLOY);
const frame=paint(0xf2f1eb),chalk=paint(0xe6e2d6),marker=paint(0x395d9e);

function caster(g,x,y,r=.036){
  const z=r+.002;
  g.tube([x-r/2,y,z],[x+r/2,y,z],r,rubber,black,8);
  g.tube([x-r/2,y,z],[x-r*.52,y,z],r,black,black,8);
  g.box(x-.017,x+.017,y-.018,y+.018,z+.012,z+.064,silver);
}

// A strip of a solid curved sign. The inks use the same interpolated
// sections as the carrier so a cut cannot reveal a free-floating sheet.
function leaf(g,a,b,y0,y1,z0,z1,d,color,first,last){
  const k=(y1-y0)/(z1-z0);
  g.face([a,y0,z0],[b,y0,z0],[b,y1,z1],[a,y1,z1],[0,-1,k],color);
  g.face([b,y0+d,z0],[a,y0+d,z0],[a,y1+d,z1],[b,y1+d,z1],[0,1,-k],color);
  for(const x of [a,b]){
    const s=x===a?-1:1,u=x===a?d:0;
    g.face([x,y0+u,z0],[x,y0+d-u,z0],[x,y1+d-u,z1],[x,y1+u,z1],[s,0,0],color);
  }
  if(first)g.face([a,y0+d,z0],[b,y0+d,z0],[b,y0,z0],[a,y0,z0],[0,0,-1],color);
  if(last)g.face([a,y1,z1],[b,y1,z1],[b,y1+d,z1],[a,y1+d,z1],[0,0,1],color);
}

function entry(M,g,w,h,variant){
  const r=w*.5,dir=variant==="directory",screen=variant==="schedule";
  const y=dir?-.019:-.144,lo=dir?.115:h-.901;
  for(const s of [-1,1]){
    for(const t of [-1,1])caster(g,s*w*.416,t*(dir?.129:.155),.03);
    if(screen)continue;
    const x=s*(r-.03);
    g.box(x-.018,x+.018,dir?-.161:-.187,dir?.161:.232,.043,.078,white);
    g.box(x-.018,x+.018,y,y+.042,.073,lo,white);
    if(!dir)g.box(x-.014,x+.014,.082,.113,.075,h-.18,white);
  }
  if(screen){
    g.box(-.263,.263,-.177,.202,.055,.096,black);
    g.box(-.24,.24,-.113,.126,.094,.231,iron);
    for(let i=-7;i<=7;i++)g.plane(.024*i-.006,.024*i+.006,-.114,.124,.15,rubber);
    leaf(g,-r,r,-.142,.083,.175,h,.076,black,true,true);
    const at=z=>-.144+.225*(z-.175)/(h-.175),a=.2722,b=h-.1276;
    printPanel(M,g,variant,-r+.019,r-.019,at(a),a,b,at(b)-at(a));
    g.plane(r-.047,r-.038,-.141,.193,.198,paint(0x7dbe93));
    return;
  }
  g.box(-r,r,.039,.065,.18,.204,white);
  if(dir){
    g.box(-r,r,y,.039,lo,h,frame);
    printPanel(M,g,variant,-r+.025,r-.025,y-.002,lo+.03,h-.03);
    return;
  }
  const height=.901,margin=.026,span=1-2*margin,side=r-.025;
  for(let i=0;i<7;i++){
    const a=i/7,b=(i+1)/7,ya=y+.258*a*a,yb=y+.258*b*b;
    leaf(g,-r,r,ya,yb,lo+height*a,lo+height*b,.044,white,i===0,i===6);
    const t0=Math.max(margin,a),t1=Math.min(1-margin,b);
    const point=(x,t)=>[x,ya+(yb-ya)*(t-a)/(b-a)-.0015,lo+t*height];
    printFace(M,g,variant,[point(-side,t0),point(side,t0),point(side,t1),point(-side,t1)],
      [0,-1,(yb-ya)/((b-a)*height)],(1-margin-t1)/span,(1-margin-t0)/span);
  }
}

const covers=[["cyan","yellow","green"],["forms","cyan","flyer"],["flyer","guide","cyan"],
  ["orange","forms","flyer"],["green","orange","guide"]];
function rack(M,g,w,h){
  const r=w*.5;
  for(const x of [.014-r,r-.014]){
    g.box(x-.014,x+.014,-.172,.193,.018,.042,black);
    g.tube([x,-.164,.033],[x,.188,h],.013,iron,black);
    g.tube([x,.167,.036],[x,.179,h-.048],.01,iron,iron);
    for(const y of [-.15,.172])g.box(x-.013,x+.013,y-.015,y+.015,.002,.022,rubber);
  }
  for(let i=0;i<5;i++){
    const y=-.17+.052*i,z=.134+.25*i;
    g.box(-r,r,y,y+.1,z,z+.014,iron);
    g.box(-r,r,y+.104,y+.116,z+.05,z+.269,black);
    for(let j=0;j<3;j++){
      const x=(j-1)*.245;
      leaf(g,x-.104,x+.104,y+.013,y+.072,z,z+.284,.033,paper,true,true);
      printPanel(M,g,covers[i][j],x-.103,x+.103,y+.011,z+.008,z+.282,.059);
      g.box(x-.106,x+.106,y+.074,y+.108,z+.272,z+.283,paper);
    }
    g.tube([-r,y-.005,z+.072],[r,y-.005,z+.072],.009,iron,steel);
    for(const x of [-r+.012,r-.012])g.tube([x,y,z+.072],[x,y+.108,z+.072],.008,iron);
  }
}

function rollingSupport(g,x,arched=false){
  for(const y of [-.209,.209])caster(g,x,y,arched?.029:.036);
  if(arched){
    // The boards, unlike the handout table, stand on inverted Y feet.
    // IMG_0723, 42.20 from the front, 78.40 from the side.
    for(const s of [-1,1]){
      const p=g.at(x,0,0,s<0?Math.PI:0);
      p.box(-.015,.015,.194,.224,.076,.144,white);
      p.tube([0,.209,.13],[0,.193,.156],.017,white,null,7);
      p.tube([0,.193,.156],[0,0,.306],.017,white,null,7);
    }
    g.box(x-.019,x+.019,-.019,.019,.285,.322,frame);
  }else g.box(x-.019,x+.019,-.239,.239,.092,.119,silver);
  g.box(x-.014,x+.014,-.016,.016,arched?.311:.112,.628,white);
}

function mobile(M,g,w,h,variant){
  const r=w*.5;
  g.box(-r+.032,r-.032,-.019,.019,.568,h-.012,chalk);
  for(const x of [.031-r,r-.031]){
    rollingSupport(g,x,true);
    g.box(x-.021,x+.021,-.026,.026,.43,h,white);
    g.tube([x,-.025,.891],[x,-.046,.891],.02,steel,silver);
  }
  g.box(-r,r,-.023,.023,h-.024,h,white);
  g.box(-r+.039,r-.039,-.078,.02,.568,.589,white);
  g.tube([-.41,-.046,.601],[-.268,-.046,.601],.011,marker,white);
  const prints=variant==="cyan"?["cyan","forms","orange","guide"]:["yellow","forms","green","schedule"];
  for(let j=0;j<4;j++){
    const right=j%2,x=right?.1:-.418,y=x+(right?.312:.36),z=(right?1.175:1.168)-(j>=2?.488:0);
    printPanel(M,g,prints[j],x,y,-.021,z,z+.444);
    for(const u of [x+.021,y-.021])g.tube([u,-.021,z+.426],[u,-.03,z+.426],.012,iron,black,8);
  }
}

function leaflets(M,g,n,name){
  const h=.006*n;
  g.box(-.105,.105,-.147,.147,0,h,paper);
  for(let j=1;j<n;j+=2)g.plane(-.104,.104,-.148,j*.006-.001,j*.006,edge);
  printTop(M,g,name,-.105,.105,-.147,.147,h+.001);
}

function handouts(M,g,w,h){
  g.box(-w*.5,w*.5,-.25,.25,.705,.733,wood);
  g.box(-.759,.759,-.176,-.162,.266,.712,chalk);
  for(const s of [-1,1]){
    const x=s*.737,u=s*.4643;
    rollingSupport(g,x);
    g.box(x-.023,x+.023,-.024,.024,.542,.71,white);
    g.box(x-.024,x+.024,-.216,.216,.672,.709,white);
    printPanel(M,g,"forms",u-.114,u+.114,-.179,.329,.622);
    leaflets(M,g.at(.521*s,.033,.733,.027*s),8,s<0?"flyer":"green");
  }
  leaflets(M,g.at(-.198,-.074,.733,-.124),3,"forms");
  g.box(.085,.298,-.009,.008,.733,h,white);
  printPanel(M,g,"forms",.098,.286,-.011,.747,h-.009);
}

const fixtures={entry,rack,mobile,handouts,...lobbyFixtures};
export function addFitting(M,it,z0,z1){
  const {type,x,y,yaw,w,d,variant}=it.fitting;
  const g=plazaSpace(M.m,z0,[x,y],yaw);
  if(Object.hasOwn(fixtures,type))fixtures[type](M,g,w,z1-z0,variant,d);
}
