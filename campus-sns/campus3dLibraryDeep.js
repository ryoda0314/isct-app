// Lower journal room. The backs flare out near the top, with the
// lower silver rim of the seat still showing behind the black shell.
import { baffle, baffleHeight } from "./campus3dLibrarySeatAccess.js";
import { journalBasin } from "./campus3dLibraryWash.js";
import { stacks as S } from "./campus3dLibraryGrid.js";
import { wellFurniture } from "./campus3dLibraryWell.js";
import { lowerSouthMasonry } from "./campus3dLibraryRollingStep.js";
import { paint, LINO, PLY, SATIN, readingGlass } from "./campus3dLibraryFinish.js";
import { fixtureAxes, nickel, glint, white, dark, maple, varnish, power, studyLight } from "./campus3dLibraryDesks.js";

const pi=Math.PI;
const upholstery=paint(0x222329,LINO), shell=paint(0x1c1f29), rolled=paint(0x363745);
// The blue lining turns over the rolled lip. Look across the empty
// place just after the service cupboard (IMG_1077 at 431.3 s).
const lining=paint(0x546ea9), piping=paint(0x435c8d);
const foot=paint(0xe2e1da), shadow=paint(0x484649), frame=paint(0xbbbcb8,SATIN);
const stile=paint(0xafaead), board=paint(0xf1dfb4,PLY), edge=paint(0xdbc496,PLY);
const rim=paint(0xb09759,PLY), acrylic=paint(0xdfe2dd), bushing=paint(0x797976);

function chair(g,w,d,h,pale) {
  const x=w*.5,y=d*.5;
  // Each horizontal section of the seat gets narrower near the front.
  // Use the side spacing of the steel frame for the width of the seat.
  const profile=[[-.828,.39,.766],[-.69,.442,.868],[.775,.45,.884],[.941,.429,.817]];
  const slices=[-1,-.56,0,.56,1];
  let last;
  for(const [v,z,s] of profile) {
    const row=slices.map(t=>{
      const a=t*s*x,b=y*v-t*t*v*.019;
      return [[a,b,z+t*t*.011],[a,b,.376+.011*t*t+.018*v]];
    });
    for(let k=1;k<row.length;k++) {
      const [a,b]=row[k-1],[c,e]=row[k];
      if(!last)g.face(b,e,c,a,[0,-1,0],nickel);
      else {
        const [p,q]=last[k-1],[r,t]=last[k];
        g.face(p,r,c,a,[-.04*(slices[k-1]+slices[k]),0,1],upholstery);
        g.face(q,b,e,t,g.down,shadow);
        if(k===1)g.face(p,a,b,q,[-1,0,0],rolled);
        if(k===row.length-1)g.face(c,r,t,e,[1,0,0],rolled);
      }
      if(v>.9)g.face(e,b,a,c,[0,1,0],shell);
    }
    last=row;
  }
  // Transverse camber, slight reverse rake and a rounded bottom lip.
  const pt=(t,v,i)=>[t*x*(.773+.178*v),-y*(.738+.255*v)+t*t*.034+i*.011,
    .403+v*(h-.422)+t*t*(.018+.001*v)];
  for(let k=0;k<6;k++){
    const a=k/3-1,b=a+1/3;
    for(const [l,u] of [[-.059,.062],[.062,1]]) {
      const n=[(a+b)*.161,-.973,-.165];
      g.face(pt(a,l,0),pt(b,l,0),pt(b,u,0),pt(a,u,0),n,u<1?frame:shell);
      g.face(pt(b,l,1),pt(a,l,1),pt(a,u,1),pt(b,u,1),n.map(v=>-v),lining);
      if(k===0)g.face(pt(a,l,1),pt(a,l,0),pt(a,u,0),pt(a,u,1),[-1,0,0],piping);
      if(k===5)g.face(pt(b,l,0),pt(b,l,1),pt(b,u,1),pt(b,u,0),[1,0,0],piping);
    }
    g.face(pt(a,1,0),pt(b,1,0),pt(b,1,1),pt(a,1,1),g.up,piping);
  }
  for(const a of [-1,1]){
    const u=a*(x-.037);
    g.tube([u,-.133,.399],[u,.151,.401],.011,glint,null,5);
    if(pale)g.tube([u,-.162,.294],[u,.165,.293],.0065,foot,null,6);
    for(const b of [-1,1]){
      const low=[a*(x-.012),b*(y-.019),.009];
      g.tube(low,[u,b*.14,.4],.009,pale?foot:nickel,null,7);
      g.tube([low[0],low[1],0],low,.016,foot,foot,6);
    }
  }
}

function shield(M,g,w,h,sanded) {
  const a=w*.5;
  if(M.glassy)M.glassy.quad([[-a,0,0],[a,0,0],[a,0,h],[-a,0,h]].map(g.pt),
    g.world([0,-1,0]),sanded?readingGlass.frit:readingGlass.plain);
  g.box(-a,a,-.0022,.0022,h-.0025,h,acrylic);
  for(const s of [-1,1]) {
    const u=s*a;
    g.box(u-.0016,u+.0016,-.002,.002,0,h-.002,acrylic);
    if(!sanded) {
      const b=u*.764;
      g.box(b-.014,b+.014,-.083,.083,0,.004,glint);
      g.box(b-.012,b+.012,-.005,.005,.004,.044,acrylic);
    }
  }
}

function doubleDesk(M,g,w,d,h,n) {
  const x=w*.5,y=d*.5;
  g.box(-x+.019,x-.019,-y+.015,y-.015,h-.074,h-.024,shadow);
  g.box(-x+.013,x-.013,-.069,.069,h-.04,h-.003,frame);
  for(const s of [-1,1]) {
    const f=g.at(0,0,0,s<0?0:pi);
    f.box(-x,x,-y,-.063,h-.029,h-.005,edge);
    f.box(-x,x,-y,-.063,h-.005,h,board);
    f.box(-x+.016,x-.016,-.064,-.057,h-.011,h+.002,nickel);
    // The end frame stops short of the bottom of the maple top.
    const a=x-.035;
    f.box(a-.012,a+.012,-y+.01,y-.01,h-.189,h-.066,stile);
    for(const t of [-1,1]) {
      const b=t*(y-.061);
      f.box(a-.012,a+.012,b-.051,b+.051,.013,h-.184,stile);
      f.box(a-.009,a+.01,b-.05,b+.05,0,.013,dark);
      f.box(a-.001,a+.014,t*.24-.006,t*.24+.006,h-.122,h-.109,bushing);
    }
  }
  for(let j=0;j<n;j++) {
    const u=w*((j+.5)/n-.5);
    g.box(u-.106,u+.106,-.056,.056,h-.005,h+.001,glint);
    for(const s of [-1,1]) {
      g.box(u-.06,u+.06,s*.031-.003,s*.031+.003,h+.001,h+.002,bushing);
    }
    shield(M,g.at(u,0,h),w/n-.014,.422,false);
  }
}

// A loose supply folded into a flush slot (482.11 s). The strip lies
// against the SIDE of the screen, with the short face towards the reader.
function outlet(g) {
  g.box(-.022,.022,-.076,.076,0,.005,stile);
  g.box(-.021,.021,-.075,.075,.005,.026,white);
  g.box(-.017,.017,-.073,.073,.026,.029,white);
  for(const v of [-.044,0,.044]){
    g.box(-.014,.014,v-.019,v+.019,.029,.03,acrylic);
    for(const s of [-1,1]){
      const u=s*.0064;
      g.box(u-.0015,u+.0015,v-.006,v+.006,.03,.0308,bushing);
    }
  }
  g.box(-.006,.006,-.089,-.073,.008,.019,acrylic);
  const cable=[[0,-.087,.014],[-.006,-.104,.01],[-.004,-.132,.005],[.007,-.153,.005],[.009,-.161,.002]];
  for(let i=0;i<cable.length-1;i++)g.tube(cable[i],cable[i+1],.0045,white,null,6);
  g.box(-.012,.023,-.17,-.154,-.002,.0014,shadow);
  g.box(-.025,.029,-.166,-.162,.001,.002,frame);
}

function screened(M,g,w,d,h) {
  const x=w*.5,y=d*.5;
  g.box(-x,x,-y,y,h-.031,h-.005,rim);
  g.box(-x,x,-y,y,h-.005,h,varnish);
  for(const s of [-1,1]){
    const u=(x-.024)*s,v=(y-.024)*s;
    g.box(u-.016,u+.016,-y+.01,y-.01,h-.061,h-.03,glint);
    g.box(-x+.04,x-.04,v-.016,v+.016,h-.06,h-.031,frame);
    for(const k of [-v,v]){
      g.box(u-.015,u+.015,k-.015,k+.015,.009,h-.057,frame);
      g.box(u-.015,u+.015,k-.015,k+.015,0,.009,shadow);
    }
  }
  for(let j=0;j<3;j++){
    const {lo,hi,v,s,edge}=baffle(w,d,j);
    shield(M,g.at((lo+hi)*.5,s*v,h),hi-lo,baffleHeight,true);
    if(edge!=null)shield(M,g.at(edge,0,h,pi/2),2*v,baffleHeight,true);
    const end=j===0?hi-.028:lo+.028;
    outlet(g.at(end,s*.206,h,j===1?pi:0));
  }
}

const bamboo=paint(0xe7bf66,PLY),sand=paint(0xd8ddd6);
const gasket=paint(0x323437),liner=paint(0xd4d5ce),panel=paint(0xc5c2bb);

function carrelScreen(M,g,w,d,h,side) {
  const x=w*.5,y=d*.5;
  const cap=.896;
  g.box(-x,x,-y,y,.009,cap,bamboo);
  g.box(-x+.004,x-.004,-y+.002,y-.002,0,.009,rim);
  g.box(-x,x,-y,y,cap,cap+.006,edge);
  for(const s of [-1,1]) {
    const f=g.at(0,0,0,s<0?pi:0);
    if(s===1 && M.glassy)M.glassy.quad([[-x,-.002,cap],[x,-.002,cap],[x,-.002,h],[-x,-.002,h]].map(f.pt),
      f.world([0,-1,0]),readingGlass.frit);
    f.box(x-.004,x+.001,-.0029,.0029,cap,h,sand);
    // The hatch follows the join, including the short end panes.
    f.box(-x,x,-.003,.002,cap,cap+.005,liner);
    f.box(-x,x,-.003,.002,h-.003,h,sand);
    if(side) {
      f.plane(x-.161,x-.063,-y-.001,.753,.798,white);
      f.plane(x-.143,x-.081,-y-.0015,.769,.774,panel);
    }
  }
}
function carrelTop(g,w,d,h,shared) {
  const x=w*.5,y=d*.5;
  g.box(-x,x,-y,y,h-.04,h-.005,rim);
  g.box(-x,x,-y,y,h-.005,h,shared?maple:board);
  g.box(-x,x,y-.061,y,.02,h-.037,panel);
  g.box(-x,x,y-.077,y-.06,.051,.11,gasket);
  if(shared){
    g.box(-x,x,-y+.023,-y+.051,h-.062,h-.04,stile);
    g.box(-x,x,y-.136,y-.049,.093,.139,gasket);
    g.box(-x,x,y-.144,y-.131,.097,.13,frame);
  }
  for(const s of [-1,1]){
    const a=s*(x-.024);
    if(!shared)g.box(a-.014,a+.014,-y+.017,y-.061,.006,h-.04,edge);
    else {
      g.box(a-.016,a+.016,-y+.014,y-.054,h-.126,h-.038,nickel);
      g.box(a-.016,a+.016,y-.117,y-.064,.082,h-.126,nickel);
    }
    studyLight(g,s*(shared?.621:.379),y-.093,h,shared?1.127:.63,shared);
    power(g,s*(shared?.914:.183),y-.107,h,1);
  }
}
function fanAccessories(g,w,h,notice){
  if(notice){
    g.box(-w*.5,w*.5,-.006,.026,0,h,white);
    // At 496 s only the heading, three short lines and a faint rule
    // can be resolved. Do not invent a room name or instructions.
    g.plane(-.058,.058,-.007,h-.054,h-.044,stile);
    for(const [v,right] of [[.128,.068],[.102,.057],[.074,.031]])
      g.plane(-.078,right,-.007,v,v+.005,panel);
    g.plane(-.076,.076,-.007,.038,.041,frame);
    return;
  }
  g.tube([0,-.007,.005],[0,-.007,h-.103],.012,frame,dark,9);
  for(const z of [.042,.539,1.051]){
    g.box(-.022,.022,-.021,.034,z,z+.012,glint);
    g.box(-.007,.007,-.022,-.019,z+.003,z+.009,bushing);
  }
  g.box(-.051,.051,-.032,.031,h-.145,h,stile);
  g.box(-.05,.05,-.037,-.031,h-.141,h-.003,white);
  g.plane(.013,.044,-.038,h-.117,h-.021,rim);
  g.box(-.031,.009,-.052,-.037,h-.115,h-.024,acrylic);
  g.plane(-.028,.006,-.053,h-.112,h-.028,white);
}

export function deepFurniture(M,it,r,z0,z1) {
  if(r.length!==4)return false;
  if(wellFurniture(M,it,r,z0,z1))return true;
  if(["fanNotice","fanSwitch","boothPanel","boothSide","fanDesk","boothDesk","compactDesk"].includes(it.style)){
    const {g,w,d}=fixtureAxes(M.m,r,z0),h=z1-z0;
    if(it.style==="compactDesk"){
      g.box(-w/2,w/2,-d/2,d/2,h-.032,h,board);
      for(const s of [-1,1]){
        const u=s*(w*.5-.014);
        g.box(u-.012,u+.012,-d*.47,d*.49,.009,h-.032,liner);
      }
      g.box(-w/2,w/2,d*.5-.022,d*.5,.063,h+.41,liner);
      power(g,0,d*.5-.107,h);
    } else if(it.style==="fanSwitch" || it.style==="fanNotice")fanAccessories(g,w,h,it.style==="fanNotice");
    else if(it.style==="fanDesk" || it.style==="boothDesk")carrelTop(g,w,d,h,it.style==="fanDesk");
    else carrelScreen(M,g,w,d,h,it.style==="boothSide");
    return true;
  }
  if(it.kind==="white" || it.kind==="glow")return lowerSouthMasonry(M,it,r,z0,z1);
  if(!["journalDesk","journalChair","screenRow","journalReturn"].includes(it.style))return false;
  const {g,w,d}=fixtureAxes(M.m,r,z0),h=z1-z0;
  if(it.style==="journalChair")chair(g,w,d,h,it.bank==="north");
  else if(it.style==="journalDesk")doubleDesk(M,g,w,d,h,it.places);
  else if(it.style==="journalReturn")journalBasin(M,g,w,d,h,S.center(it));
  else screened(M,g,w,d,h);
  return true;
}
