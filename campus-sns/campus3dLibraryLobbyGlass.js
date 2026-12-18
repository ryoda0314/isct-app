// The glazed envelope of the ground-floor vestibule. Keep the large
// clear panes, alternating structural fins and the shorter inner door
// on distinct planes. Door motion is driven by campus3dDoors.
import { objectFrame } from "./campus3dJoinery.js";
import { paint, readingGlass, SATIN, PAPER } from "./campus3dLibraryFinish.js";
import { hallGrade as h } from "./campus3dLibraryLobbyPlan.js";

const satin=paint(0xb4afa4,SATIN),chrome=paint(0xd3d1c8,SATIN),pale=paint(0xe0dbd3);
const dark=paint(0x595653),rubber=paint(0x302e29),rim=paint(0x8aa6a0);
const paper=paint(0xfefdf9,PAPER),blue=paint(0x6d9fac),faint=paint(0x989a92);

function glass(M,g,x0,x1,y,z0,z1){
  if(z1<=z0+.012 || x1<=x0+.002)return;
  M.glassy.quad([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]].map(g.pt),
    g.world([0,-1,0]),x1-x0>.46?readingGlass.frit:readingGlass.plain);
}

function tag(g,x,y,z){
  g.plane(x-.1,x+.1,y,z-.053,z+.053,paper);
  g.plane(x-.074,x+.072,y-.0007,z+.018,z+.028,blue);
  for(let j=0;j<4;j++)g.plane(x-.072,x+.047+.009*(j%3),y-.001,z-.008*j,z-.008*j+.004,faint);
}

function door(M,g,length,limit){
  const a=h.fixed,b=h.opening,c=h.hinge;
  const head=2.286,z=Math.min(limit,head);
  const m=.014;
  if(z<.02)return;
  glass(M,g,a,b,.003,.066,z);
  glass(M,g,c+.189,length,0,.038,z);
  g.box(0,a,-.081,.113,.004,z,satin);
  g.box(c,c+.189,-.078,.109,.004,z,satin);
  for(const x of [.007,a-.012,c+.004,c+.177]){
    g.box(x,x+.006,-.082,.115,.005,z,chrome);
  }
  if(limit>.11){
    g.box(a,b,-.044,.041,.002,.076,satin);
    g.box(a,b,-.023,.022,.076,.082,dark);
    g.box(b-.016,b+.014,-.023,.018,.052,z,chrome);
    g.box(c-.013,c,-.061,.116,.008,z,rubber);
    g.box(c+.189,length,-.026,.032,0,.037,satin);
    g.box(length-m,length+m,-.02,.021,.037,z,rim);
  }
  if(limit>head+.025){
    const box=Math.min(head+.284,limit);
    g.box(0,c+.189,-.083,.127,head,box,satin);
    g.box(0,c+.189,-.084,.132,head,head+.013,chrome);
    g.box(a,b+h.span,.052,.098,head-.008,head+.004,dark);
    if(limit>head+.159){
      for(const y of [-.097,.131]) {
        g.box(b+.423,b+.889,y,y+.013,head+.104,head+.149,dark);
        g.box(b+.61,b+.749,y-.001,y+.014,head+.112,head+.144,rubber);
      }
      g.box(0,c+.189,-.084,.129,box-.006,box,chrome);
    }
    glass(M,g,0,c+.184,0,box,limit);
    glass(M,g,c+.19,length,0,head,limit);
  }
  if(limit<1.73)return;
  // Low-mounted stop, intercom and the paper sign to the right
  // of the portal. Marks on the moving panel move separately.
  for(const x of [c+.055,c+.124]) {
    g.box(x-.027,x+.027,-.084,-.077,.795,.891,chrome);
    g.plane(x-.015,x+.016,-.085,.823,.87,dark);
    g.plane(x-.009,x+.01,-.086,.835,.856,faint);
  }
  g.plane(c+.027,c+.156,-.081,1.035,1.134,paper);
  g.plane(c+.035,c+.148,-.082,1.097,1.126,blue);
  for(const z of [1.069,1.056])g.plane(c+.048,c+.123,-.082,z,z+.007,dark);
  tag(g,a+.53,-.005,1.521);
  g.plane(.537,1.025,.01,1.383,1.72,paper);
  for(const [x,y] of [[.541,1.389],[1.021,1.389],[.541,1.713],[1.021,1.713]])
    g.box(x-.032,x+.032,.009,.011,y-.014,y+.014,pale);
  for(let j=0;j<4;j++)g.plane(.601,.972-.023*(j%3),-.005,1.46-.017*j,1.463-.017*j,faint);
  // Circular door pictograms, pale on clear glass.
  for(let i=0;i<4;i++){
    const x=.987+i%2*.089,z=1.016-.094*Math.floor(i/2);
    g.tube([x,0,z],[x,-.005,z],.037,paper,paper,15);
    g.tube([x,-.004,z],[x,-.006,z],.029,faint,faint,13);
    g.plane(x-.006,x+.006,-.007,z-.014,z+.016,paper);
  }
}

// The west return at 884.23 s has a single deep metal post. The
// remaining lines are the green ends of thin glass blades.
function returnBay(M,g,L,low,high,n,post,tagAt){
  if(high<low+.02)return;
  glass(M,g,0,L,0,low+.038,high);
  g.box(0,L,-.026,.034,low,low+.039,chrome);
  g.box(0,L,-.019,.02,low+.039,low+.043,rubber);
  g.box(0,L,-.024,.033,high-.041,high,chrome);
  for(let i=0;i<n;i++){
    const x=i*L/n;
    g.box(x-.003,x+.004,-.007,.009,low+.03,high,rim);
    if(i===post){
      const u=g.at(x,0);
      u.box(-.102,.102,-.04,.158,low,high,chrome);
      for(const a of [-.092,.058]){
        u.box(a,a+.034,.158,.181,low,high,satin);
        u.box(a+.005,a+.009,.179,.183,low,high,pale);
      }
    }else{
      const u=g.at(x,0,0,Math.PI/2);
      glass(M,u,-.167,-.009,0,low+.032,high-.017);
      u.box(-.176,-.165,-.007,.008,low+.036,high-.015,rim);
      u.box(-.174,-.035,-.014,.015,low,low+.032,satin);
      u.box(-.145,-.028,-.014,.015,high-.034,high,chrome);
    }
  }
  if(tagAt && high>low+.746)tag(g.at(tagAt,0,low,Math.PI),0,-.01,.536);
}

export function lobbyGlass(M,w,pts,zf,cutTop) {
  const side=w.librarySash,west=side==="west";
  const high=Math.min(3.119,cutTop-zf);
  for(let j=1;j<pts.length;j++){
    const from=pts[j-1],dx=pts[j][0]-from[0],dy=pts[j][1]-from[1];
    const len=Math.hypot(dx,dy);
    if(len<.012)continue;
    const g=objectFrame(M.m,zf,from,Math.atan2(dy,dx));
    if(side==="portal"){
      door(M,g.at(0,0,h.rise),len,high-h.rise);
      continue;
    }
    const n=west?10:Math.max(1,Math.round(len/1.112));
    const low=west || side==="turn"?0:h.rise;
    returnBay(M,g,len,low,high,n,west?6:-1,west?8.755:0);
  }
}
