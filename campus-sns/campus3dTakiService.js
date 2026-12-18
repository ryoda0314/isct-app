// 1F, student services. See IMG_0723 01:17–01:19 and 815915878 12.73.
// Roller shades span the three openings. Individual trays, clear guards,
// notices and low displays occupy the narrow band below their bottom rails.
import { paint, plazaSpace, plazaAB, ALLOY, ASH, STRIP } from "./campus3dTakiSpace.js";
import { printPanel, printTop } from "./campus3dTakiPrints.js";
import { desktop, paperwork, uprightFiles } from "./campus3dTakiOffice.js";

const oak=paint(0xaf865c,ASH),recess=paint(0x835f40),end=paint(0x926744);
const milk=paint(0xf2eee5),blind=paint(0xf1eada),edge=paint(0xc6bdae),paper=paint(0xf9f7ef);
const chrome=paint(0xb9b7ae,ALLOY),steel=paint(0x787977,ALLOY),ink=paint(0x403c39);
const strip=paint(0xfff3d8,STRIP),acrylic=[.69,.77,.78,.3],blue=paint(0x3d6281);
const pi=Math.PI;

function filesTray(g) {
  for(let i=0;i<3;i++){
    const h=i*.038;
    g.box(-.156,.156,-.113,.113,h,h+.008,blue);
    for(const s of [-.151,.151])g.box(s-.005,s+.005,-.11,.111,h,h+.037,blue);
    g.box(-.143,.143,-.106,.091,h+.008,h+.022,paper);
  }
}

function booth(M,g,w,h,which) {
  const d=.375,r=w/2;
  // Horizontal veneer fronts and a continuous dark recessed plinth.
  g.box(-r+.01,r-.01,-d+.032,d-.032,0,.103,ink);
  g.box(-r+.01,r-.01,-d+.02,d-.015,.089,h-.021,recess);
  const step=(h-.12)/13;
  for(let j=0;j<13;j++) {
    const z=.089+step*j;
    g.box(-r,r,-d,d,z,z+step*.78,j%4===2?paint(0xb49569,ASH):oak);
    g.box(-r,r,-d-.002,-d+.02,z,z+.01,end);
  }
  g.box(-r-.006,r+.006,-.409,.391,h-.034,h,paint(0xdbc79d,56));
  for(const x of [-r,r])g.box(x-.006,x+.006,-.41,.395,h-.032,h,edge);

  const n=Math.round(w/1.48),count=which===2?2:3;
  const sill=which===0?1.736:which===1?1.826:1.797;
  g.box(-r,r,-.386,-.341,2.348,2.433,edge);
  g.box(-r,r,-.371,-.253,2.409,2.422,strip);
  for(let j=0;j<n;j++){
    const l=j*w/n-r,u=l+w/n-.008,b=sill+(j%3)*.005;
    g.box(l,u,-.361,-.344,b,2.396,blind);
    g.box(l,u,-.369,-.339,b-.015,b+.013,edge);
    for(let k=0;k<7;k++){
      const z=b+.034*k+.018;
      g.plane(l,u,-.3619,z,z+.003,paint(0xe0dbd1));
    }
  }

  for(let j=0;j<count;j++){
    const x=(j+.5)*w/count-r,half=Math.min(.824,w/count*.43);
    const window=g.at(x,-.239,h);
    for(const v of [-half+.071,half-.071]){
      window.box(v-.036,v+.036,-.041,.055,.002,.016,steel);
      window.tube([v,0,.014],[v,0,.15],.008,chrome,null,6);
    }
    M.glassy?.quad([[-half,0,.112],[half,0,.112],[half,0,.751],[-half,0,.751]].map(window.pt),
      window.world([0,-1,0]),acrylic);
    window.box(-half,half,-.005,.005,.745,.754,chrome);
    if(j%2===1 || which===2) {
      window.box(-.388,.388,-.017,.003,.528,.648,blue);
      printPanel(M,window,["formsUG","formsGrad","helpdesk"][which],-.378,.378,-.019,.537,.639);
    }
    if(j===count-1 || which===1 && j===0)filesTray(window.at(-.353,.145));
    else {
      const pc=window.at(.159,.323,0,-.073+.064*j);
      pc.box(-.142,.142,-.076,.069,0,.014,steel);
      pc.box(-.029,.029,.019,.05,0,.161,chrome);
      pc.box(-.224,.224,-.021,.014,.066,.315,milk);
      printPanel(M,pc,"screen",-.214,.214,-.023,.077,.303);
    }
    const sign=window.at(.49,.063,0,-.17);
    sign.box(-.094,.094,-.014,.082,.001,.013,chrome);
    sign.box(-.092,.092,0,.009,.01,.25,milk);
    printPanel(M,sign,"forms",-.09,.09,-.002,.014,.247);
    paperwork(M,window.at(.05,.35,0,.23),2);
    if(j===0)uprightFiles(window.at(-.621,.375),5);
  }
  // Forms clipped vertically at the change of section.
  for(let j=0;j<3;j++){
    const x=.28+j*.206;
    g.box(x,x+.194,-.416,-.411,h-.27,h-.011,milk);
    printPanel(M,g,"forms",x+.006,x+.188,-.418,h-.262,h-.014);
  }
}

function island(M,g,i) {
  // Documents and storage sit on the existing desks. The back of the
  // office is occluded, so retain the editor's desk and seat counts there.
  for(const s of [-1,1]) {
    const p=g.at(s*.689,s*.117,.72,s>0?pi:0);
    desktop(M,p,false);
    uprightFiles(g.at(s*.904,s*.152,.72,s>0?0:pi),4);
    paperwork(M,g.at(s*.441,-s*.151,.72,.12*s+.036*i),2);
  }
}

export function studentService(M,it,r,z0,z1) {
  if(r.length!==4 || it.style!=="serviceDesk" && it.kind!=="screen")return false;
  const [x,y]=plazaAB([(r[0][0]+r[2][0])/2,(r[0][1]+r[2][1])/2]);
  if(it.kind==="screen" && Math.abs(y-9.597)<.1 && x>=9.5 && x<23.2) {
    island(M,plazaSpace(M.m,z0-.72,[x,y]),Math.round(x/6));
    return true;
  }
  if(it.style!=="serviceDesk")return false;
  const w=Math.hypot(r[0][0]-r[1][0],r[0][1]-r[1][1]);
  booth(M,plazaSpace(M.m,z0,[x,y],pi),w,z1-z0,x<14?0:x>21?2:1);
  return true;
}

export function firstFloorSigns(M,zf){
  const g=plazaSpace(M.m,zf);
  // The flier on the centre pillar and the placard on the table tops
  // appear on both tours. The small text is illustrative.
  for(const [x,y] of [[13.86,22.273],[20.60,24.629],[27.5,26.976]]) {
    const a=g.at(x,y);
    printPanel(M,a,"caution",-.185,.181,-.001,1.462,1.737);
    printPanel(M,a,"badge",-.116,.114,-.001,1.286,1.446);
    for(let k=0;k<7;k++){
      const u=Math.cos(k*7.416)*.153,v=.617+k*.084;
      a.tube([u,.023,v],[u,.001,v],k%4?.008:.021,
        edge,paint([0xa5a35a,0xb19458,0x9b9997,0x8caa94][k%4]),7);
    }
    printPanel(M,g.at(x+.267,y+.254,0,pi/2),"loungeNotice",-.108,.108,-.001,1.47,1.742);
  }
  for(const x of [13.87,20.74]) {
    const a=g.at(x,13.479);
    printPanel(M,a,"flyer",-.138,.138,0,1.134,1.522);
    a.box(-.144,.144,.002,.015,1.127,1.532,paper);
  }
  for(const x of [7.57,13.5,14.252,20.365,21.16,25.172]){
    g.box(x-.026,x+.026,12.867,13.019,.045,2.458,milk);
  }
}
