// B2 light well in the 563–572 s pass. A single linear lamp is shared
// by each PAIR of seats. The broad square tables have clear dividers.
import { fixtureAxes, power, raisedPower, studyLight, dark, shade, glint, nickel, white, varnish } from "./campus3dLibraryDesks.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";
import { paint, PLY, SATIN, PAPER, PANEL, castWall, readingGlass } from "./campus3dLibraryFinish.js";

const amber=paint(0xeab943,PLY), endGrain=paint(0xc69848,PLY), feet=paint(0x555452);
const pole=paint(0xacadab,SATIN), socket=paint(0xd8d8d0), clear=paint(0xebeee8);
const hem=paint(0xc2c0b6), cloth=paint(0xebe7df,PANEL), thread=paint(0xc8c6c0);
const graphite=paint(0x292625), strip=paint(0x554737), slip=paint(0x504945);
const trim=paint(0x827c70,SATIN), zinc=paint(0xa8a6a2), face=paint(0x8b8884);
const label=paint(0xefc521),brick=paint(0xe3ded0,PANEL),smoke=paint(0x343437,SATIN);
const paper=paint(0xfcfcf5,PAPER), guideInk=paint(0x4b5261);

function top(g,w,d,h,four) {
  const x=w*.5,y=d*.5;
  g.box(-x,x,-y,y,h-.029,h-.006,endGrain);
  g.box(-x,x,-y,y,h-.006,h,four?amber:varnish);
  for(const s of [-1,1]) {
    const a=s*(x-.027),b=s*(y-.025);
    g.box(-x+.029,x-.029,b-.014,b+.014,h-.071,h-.029,nickel);
    g.box(a-.015,a+.015,-y+.01,y-.01,h-.071,h-.029,glint);
    for(const v of [-b,b]){
      g.box(a-.015,a+.015,v-.015,v+.015,.009,h-.069,nickel);
      g.box(a-.014,a+.014,v-.014,v+.014,0,.009,feet);
    }
  }
}
function square(M,g,w,d,h){
  const x=w*.5;
  top(g,w,d,h,true);
  for(const side of [-1,1]){
    const a=side<0?-x+.021:.004,b=side<0?-.004:x-.021;
    if(M.glassy)M.glassy.quad([[a,0,h],[b,0,h],[b,0,h+.52],[a,0,h+.52]].map(g.pt),
      g.world([0,-1,0]),readingGlass.plain);
    g.box(a,b,-.0018,.0018,h+.518,h+.521,clear);
    g.box(a,a+.0019,-.0018,.0018,h,h+.52,clear);
    g.box(b-.0019,b,-.0018,.0018,h,h+.52,clear);
    for(const u of [a+.065,b-.065]){
      // The edge of each transparent foot spreads beyond the screen
      // on both sides. The triangular brace is distinct at 567.6 s.
      g.box(u-.017,u+.017,-.086,.086,h,h+.003,clear);
      g.box(u-.013,u+.013,-.006,.006,h+.003,h+.046,clear);
      for(const s of [-1,1]){
        const a=[u,s*.005,h+.046],b=[u,s*.068,h+.003];
        g.tube(a,b,.0022,clear,null,5);
        if(M.glassy)M.glassy.quad([a,b,[u,s*.005,h+.003],a].map(g.pt),
          g.world([1,0,0]),readingGlass.plain);
      }
    }
    power(g,0,side*.065,h,1);
  }
  g.box(-.081,.081,-.12,.12,h-.083,h-.024,shade);
  // The flexible supply descends from the socket, turns onto the floor
  // and ends in the flush circular gland, visible at 566.03 s.
  const cord=[[0,-.039,h-.074],[-.007,-.031,.46],[-.047,.058,.192],
    [-.072,.087,.073],[-.098,.082,.025],[-.12,.047,.011],[-.149,-.026,.009],
    [-.161,-.107,.009],[-.193,-.199,.009],[-.197,-.265,.009]];
  for(let i=1;i<cord.length;i++)g.tube(cord[i-1],cord[i],.0096,socket,null,6);
  g.tube([-.197,-.265,.002],[-.197,-.265,.006],.071,trim,pole,16);
  g.tube([-.197,-.265,.004],[-.197,-.265,.019],.019,graphite,dark,10);
}
function desk(g,w,d,h,n) {
  top(g,w,d,h,false);
  g.box(-w/2,w/2,d/2-.018,d/2,.131,h-.031,graphite);
  for(let i=1;i<n;i+=2){
    const x=w*(i/n-.5);
    raisedPower(g.at(x-.112,d*.5-.118,h));
    studyLight(g,x,d*.5-.127,h,Math.min(1.143,w*1.692/n));
  }
}
function rules(M,g,w,h) {
  const a=w*.5;
  g.tube([0,0,.002],[0,0,.017],.145,pole,glint,28);
  g.tube([0,0,.016],[0,0,.029],.026,nickel,pole,13);
  g.tube([0,0,.022],[0,0,h-.039],.0097,pole,glint,12);
  for(const s of [-1,1]) {
    const x=s*(a-.01);
    g.tube([x,-.018,h-.364],[x,-.018,h-.012],.0093,glint,glint,8);
  }
  for(const top of [true,false]) {
    const z=h-(top?.342:.661),u=h-(top?.008:.347);
    const x=a-(top?.009:.004);
    g.box(-x,x,-.031,-.019,z,u,top?glint:paper);
    g.plane(-x,x,-.0315,z,u,paper);
    cardFace(M,g,top?"roomRules":"quiet",-x,x,-.032,z,u);
  }
  g.box(-a-.008,a+.008,-.021,.012,h-.347,h-.331,guideInk);
  g.box(-a,a,-.023,-.004,h-.015,h,nickel);
}

function roller(g,w,h) {
  const x=w*.5,a=x-.078;
  g.box(-x+.004,-a+.02,-.032,.04,-.707,h,graphite);
  g.box(a-.02,x-.004,-.032,.04,-.707,h,graphite);
  for(const s of [-1,1]){
    const u=s*(a-.025);
    g.box(u-.011,u+.011,-.042,.008,-.677,h,strip);
    g.box(u-.009,u+.009,-.0428,-.042,.042,h-.072,slip);
  }
  g.box(-a+.012,a-.012,-.017,-.013,.021,h-.068,cloth);
  g.box(-a+.001,a-.001,-.027,-.004,0,.025,hem);
  g.box(-a+.005,a-.005,-.028,-.008,.017,.021,glint);
  for(const s of [-1,1]) {
    const u=s*(a-.015);
    g.box(u-.002,u+.002,-.019,-.015,.026,h-.07,thread);
  }
  g.tube([-a,-.017,h-.055],[a,-.017,h-.055],.041,cloth,hem,10);
}

function reveal(g,w,d,h) {
  const a=w*.5,b=d*.5;
  // Both sides are visible from the stair. Keep the cast return narrow
  // at the pilaster, with an aluminium glazing stop on the desk side.
  g.box(-a,a,-b,b,0,h,castWall);
  g.box(-a,a,-b-.005,b+.005,.002,.079,trim);
  g.box(-a,a,-b-.006,b+.006,.074,.086,face);
  // The dark return under the transom is visible behind the pier from
  // the end of the magazine aisle (552.83–553.34). It is not a passage.
  g.box(-a,-.229,-b-.011,-b,.014,2.148,smoke);
  g.box(-a,-.213,-b-.029,-b,2.108,2.172,graphite);
  g.box(-a,-.239,-b-.025,-b,.013,.043,nickel);
  g.box(-a+.013,-.253,-b-.024,-b,1.368,1.397,trim);
  for(const u of [-.222,.024]) {
    g.box(u-.049,u+.049,-b-.022,b+.022,0,h,graphite);
    g.box(u-.043,u+.043,-b-.023,-b-.021,.015,h-.013,strip);
    g.box(u+.034,u+.038,-b-.025,-b-.023,.053,h-.021,slip);
  }
  g.box(a-.115,a,-b-.007,b+.007,0,h,graphite);
}

function back(g,w,d,h){
  const a=w*.5,b=d*.5;
  g.box(-a,a,-b,b,0,h,brick);
  g.box(-a,a,-b-.012,b,.002,.079,trim);
  g.box(-a,a,-b-.014,b,.077,.084,face);
  g.box(-a,a,-b-.023,b,3.181,3.502,castWall);
}

// The printed strip follows the four front facets of the elliptical end
// of the pier. The piecewise linear interpolation matches Structure.pier.
// Placing a flat rectangle here left both outer corners in mid-air.
function notice(M,g,w,h){
  const pitch=Math.PI/10;
  const r=.223*Math.sin(pitch);
  const axis=[-w*.5,-r,0,r,w*.5];
  function y(x){
    const k=Math.abs(x),i=k>r?1:0;
    const u=(k-.223*Math.sin(i*pitch))/(.223*(Math.sin((i+1)*pitch)-Math.sin(i*pitch)));
    return .261*(1.-(1.-u)*Math.cos(i*pitch)-u*Math.cos((i+1)*pitch));
  }
  for(let i=1;i<axis.length;i++){
    const a=axis[i-1],b=axis[i],v=y(a),t=y(b);
    const f=g.at(a,v,0,Math.atan2(t-v,b-a));
    const len=Math.hypot(b-a,t-v);
    f.plane(-.0003,len+.0003,0,0,h,label);
    cardFace(M,f,"cameraSign",0,len,-.0006,0,h,0,.5+a/w,.5+b/w);
  }
}

function jamb(g,w,d,h,clock){
  const x=w*.5,y=d*.5;
  g.box(-x,x,-y+.008,y,0,h,face);
  g.plane(-x+.029,x-.029,-y+.007,.088,h-.041,zinc);
  for(const s of [-1,1]){
    const u=s*(x-.015);
    g.box(u-.015,u+.015,-y-.004,y,.008,h,trim);
    g.box(u-.003,u+.003,-y-.006,-y-.004,.021,h-.021,glint);
  }
  g.box(-x+.014,x-.014,-y+.001,y,0,.083,trim);
  if(!clock)return;
  const a=g.at(-.134,-y,1.12);
  a.box(-.028,.028,-.027,.003,0,.136,white);
  a.box(-.019,.019,-.031,-.026,.083,.115,shade);
  a.box(-.017,.017,-.036,-.026,.027,.066,glint);
}

// Grey folding leaves and the aluminium wheel channels on either
// jamb, seen nearly square-on at 457.17 s. The narrow black joint
// is offset from the post. No mechanical door action is implied.
const leaf=paint(0xb9bab9), baseKick=paint(0x868688,SATIN);
const runner=paint(0x535457,SATIN), joint=paint(0x3b3936);
function endScreen(g,w,d,h,it) {
  const a=w*.5,y=d*.5;
  const split=it.south?a-.791:0;
  g.box(-a,a,-y+.018,y-.018,.012,h,runner);
  for(const f of [g,g.at(0,0,0,Math.PI)]) {
    const mid=f===g?split:-split;
    for(const [lo,hi] of [[-a+.021,mid-.006],[mid+.006,a-.021]]) {
      f.box(lo,hi,-y,-y+.019,.071,h-.036,leaf);
      f.box(lo,hi,-y-.003,-y+.019,.012,.071,baseKick);
      f.plane(lo+.001,lo+.004,-y-.001,.072,h-.039,glint);
    }
    f.plane(mid-.005,mid+.005,-y+.016,.012,h-.036,joint);
    for(const u of [-a+.013,a-.013]) {
      f.box(u-.014,u+.014,-y-.005,-y+.022,.002,h,trim);
      f.box(u-.004,u+.003,-y-.009,-y-.005,.005,h,glint);
    }
  }
  const u=it.south?-a:a;
  const sign=it.south?-1:1;
  const edge=g.at(u,0,0);
  for(const s of [-1,1]){
    const v=s*(y-.013);
    edge.box(-.036,.036,v-.013,v+.013,.001,h,baseKick);
    edge.box(-.038,.038,v-.008,v+.008,.012,h,nickel);
  }
  edge.box(-.003,.003,-y+.027,y-.027,.012,h,joint);
  // The south end (beside the extinguisher) also carries a rail.
  if(it.south)g.box(a-.019,a+.031,-y+.029,y-.032,.005,h,joint);
  else {
    // Two separate surface mounted rocker plates on the north leaf.
    for(const delta of [.324,.613]) {
      const p=g.at(u-sign*delta,-y,1.152);
      p.box(-.048,.048,-.017,.001,0,.148,baseKick);
      p.box(-.046,.046,-.022,-.017,.002,.145,nickel);
      p.box(-.03,.03,-.027,-.021,.064,.133,white);
      p.plane(-.019,.019,-.028,.09,.093,smoke);
      p.plane(-.018,.018,-.023,.025,.047,face);
    }
  }
}

function openTrack(g,w,d,h) {
  const x=w*.5,y=d*.5;
  g.box(-x,x,-y,y,.032,h,face);
  g.box(-x,x,-y+.021,y-.021,.011,.033,joint);
  for(const v of [-y+.031,y-.031]){
    g.box(-x,x,v-.028,v+.028,.005,.036,runner);
    g.box(-x,x,v-.012,v+.012,0,.008,nickel);
  }
}

export function wellFurniture(M,it,r,z0,z1){
  if(!["mapleFour","wellDesk","wellRules","wellBlind","wellReveal","wellBack","wellNotice","lowerClockPier","wellReturn","wellLintel","endScreen","openTrack"].includes(it.style))
    return false;
  const {g,w,d}=fixtureAxes(M.m,r,z0),h=z1-z0;
  switch(it.style) {
    case "mapleFour":square(M,g,w,d,h);break;
    case "wellDesk":desk(g,w,d,h,it.places);break;
    case "wellRules":rules(M,g,w,h);break;
    case "wellBlind":roller(g,w,h);break;
    case "wellReveal":reveal(g,w,d,h);break;
    case "wellBack":back(g,w,d,h);break;
    case "wellNotice":notice(M,g,w,h);break;
    case "endScreen":endScreen(g,w,d,h,it);break;
    case "openTrack":openTrack(g,w,d,h);break;
    case "wellReturn":
    case "lowerClockPier":jamb(g,w,d,h,it.style==="lowerClockPier");break;
    case "wellLintel":
      g.box(-w*.5,w*.5,-d*.5,d*.5,0,h,face);
      g.box(-w*.5,w*.5,-d*.5,d*.5,-.023,0,trim);
      break;
  }
  return true;
}
