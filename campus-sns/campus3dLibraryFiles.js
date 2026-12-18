// IMG_1077 246–256 s from the reading room, 334–352 s from the
// return. The gold magazine boxes have a pink stripe on the hall side.
// Through the open backs on the other side the issues themselves show.
import { paint, castWall, PAPER, PLY, SATIN, CLEARCOAT } from "./campus3dLibraryFinish.js";
import { glint, nickel, dark, white } from "./campus3dLibraryDesks.js";
const sheet=paint(0xf3f1ea,SATIN),lip=paint(0xd4d4cc),toe=paint(0xb8b7ac);
const board=paint(0xe3b56c,PLY),finish=paint(0xf0bf70,CLEARCOAT),steel=paint(0x898d89,SATIN);
const cyan=paint(0x72cbe9,CLEARCOAT),blue=paint(0x3699bb),grip=paint(0x544d43);
const cases=[0xe1cda0,0xe4d2a1,0xd5ba86,0xf0debb,0xe5c5a0,0xead09c,0xffedda].map(c=>paint(c,PAPER));
const stripes=[0xcd7977,0xe8ac96,0xdca090,0xcd9b68,0x72beae,0x8fa6c8].map(c=>paint(c));
const pages=[0xdcd4c4,0xb0766c,0x636971,0xd1c199,0xbcb094,0xc0bfaf,0x657872,0xeee8e6,0xf9e3d2,0x98aea6,0xe0be70].map(c=>paint(c,PAPER));
const print=paint(0x797167);
const fills=[
  // Visible gap lengths are approximate. Rows are ordered up from the floor.
  null,[.04,.97,.973,.94,.874,.921,0],[.114,.889,.81,.843,.8,.79,0],
  [.129,.89,.964,.81,.89,.852,0],[.014,.756,.857,.893,.66,.84,0],
  [.045,.91,.854,.83,.89,.85,0],[.22,.935,.927,.902,.924,.918,0],
  [.84,.952,.962,.979,.985,.943,0],
];

function tray(g,x0,x1,y,z,d,full){
  g.box(x0,x1,y,y+d,z,z+.015,sheet);
  if(!full)return;
  for(const a of [.025,d-.042])g.box(x0,x1,y+a,y+a+.017,z-.011,z,lip);
  g.box(x0,x1,y,y+.014,z-.007,z+.013,white);
  g.box(x0,x1,y+d-.014,y+d,z-.007,z+.014,white);
}

// A run of folders with a lower open side. Only visual breaks and
// exposed issues need geometry. The stack stays light even in wide view.
function files(g,w,u,v,z,d,run,row){
  const f=fills[run][row];
  const id=run*83+row*17;
  const count=Math.round((v-u)*f/.074);
  if(!count)return;
  const b=(v-u)/Math.max(1,Math.round((v-u)/.074));
  const s=(v-u-count*b)*(row===0?.083:row%2?.64:.24);
  const gap=row===0 || f>.94 ? 0:Math.min(.069,s*.75);
  const ink=run>5?row===5?3:0:run===5&&row===2?4:run===1&&row===1?5:1;
  const h=row===0?.161:.179;
  const block=y=>g.box(u+s-gap,v-(v-u-count*b-s),y,y+.008,z,z+.049,sheet);
  block(d-.015);
  for(let k=0;k<count;k++){
    const seed=id+k*7;
    const a=u+s-gap+k*b+(k>count*.48?gap:0),c=a+b-.0015;
    const col=cases[(id+k*3)%cases.length];
    const lo=z+.038,hi=z+h+(seed%3)*.002;
    // One solid file and its coloured paper strip across the outward face.
    g.box(a,c,w,w+.26,z,hi,col);
    g.plane(a,c,w-.001,lo,lo+.034,stripes[ink]);
    if(k%4===0)g.plane(a+.011,c-.013,w-.001,hi-.034,hi-.03,print);
    // Slim periodicals stand on the aisle side; leave gaps on sparse shelves.
    if((seed+row)%8===0)continue;
    const end=z+.124+(seed*11%13)*.007;
    g.box(a+.006,c-.007,w+.156,d-.046,z+.046,end,pages[seed%pages.length]);
    if(k%3===0)g.box(a+.012,c-.009,d-.047,d-.045,z+.106,z+.116,white);
  }
}
function openRack(g,w,d,h,run){
  const x=w/2,y=d/2;
  const ys=[.034,.429,.814,1.198,1.58,1.962,h-.024];
  const start=-y+.012,end=y-.076;
  // At 254.73 s all three hangers and the unused top tier are visible.
  for(const u of [-x+.016,-x/3,x/3,x-.016]){
    g.box(u-.01,u+.01,-.018,.012,.012,3.376-.461,nickel);
    for(const z of ys){
      g.box(u-.009,u+.009,start+.037,end-.029,z-.033,z,glint);
    }
  }
  for(const [i,z] of ys.entries()){
    tray(g,-x+.003,x-.003,start,z,end-start,i<6);
    files(g,start+.018,-x+.015,x-.015,z+.015,end-.019,run,i);
  }
  if(run===5 || run===7){
    const z=ys[1]+.024,b=end+.006;
    g.box(-x+.004,x-.004,b-.006,b+.001,z-.048,z,lip);
    for(let i=0;i<9;i++){
      const a=(i-4)*.273;
      const c=i>4?stripes[5]:white;
      g.box(a-.126,a+.126,b,b+.001,z-.041,z-.004,c);
      g.box(a-.042,a+.042,b+.001,b+.002,z-.024,z-.02,print);
    }
  }
}

function device(g,w,d){
  const x=w/2,y=d/2,h=.112;
  for(const b of [-1,1]){
    const c=b*(y-.034);
    g.box(-x,x,c-.017,c+.017,0,.074,steel);
    g.box(-x,x,c-.018,c+.018,.052,.063,glint);
    for(const a of [-1,1])g.box(a*(x-.068)-.022,a*(x-.068)+.022,-y+.024,y-.024,0,.073,nickel);
  }
  g.box(-x,x,-y,y,.071,h,board);
  g.box(-x,x,-y,y,h-.004,h+.001,finish);
  const a=g.at(.857,-.023,h,-.055);
  a.box(-.22,.22,-.199,.199,.006,.018,dark);
  a.box(-.236,.236,-.214,.214,.021,.114,white);
  a.box(-.235,.235,-.214,.214,.262,.434,white);
  a.box(-.21,.233,-.213,-.071,.114,.262,white);
  a.box(.18,.235,-.073,.206,.113,.26,white);
  a.box(-.228,.185,-.069,.166,.126,.246,lip);
  a.box(-.226,.162,.147,.169,.151,.164,dark);
  a.box(-.211,.159,.061,.212,.113,.126,sheet);
  a.box(-.191,.145,.101,.229,.128,.13,white);
  a.box(-.237,.236,.214,.217,.019,.112,cyan);
  a.box(-.237,.236,.214,.217,.262,.432,cyan);
  a.box(.163,.236,.212,.217,.111,.263,cyan);
  a.box(-.237,-.176,.211,.217,.111,.263,cyan);
  a.box(-.238,-.229,-.119,.215,.112,.265,white);
  a.box(-.225,.218,.217,.22,.018,.027,blue);
  a.box(-.16,.173,-.151,-.102,.433,.485,glint);
  a.box(-.148,.16,-.151,-.14,.471,.688,white);
  for(let i=0;i<15;i++){
    const b=-.15+.018*i;
    a.box(-.238,-.235,b,b+.004,.301,.39,grip);
  }
  for(const k of [0,1]){
    const u=.648+k*.028;
    const P=[[u,.117,h+.014],[u-.022,.307,h+.006],[u-.023,.319,h-.016],
      [u-.022,.315,.011],[u-.034,.273,-.119],[u+.004,.19,-.139],[u+.07,.086,-.081],[u+.102,.059,.016]];
    for(let i=1;i<P.length;i++)g.tube(P[i-1],P[i],.0035,k?white:dark,null,5);
  }
  for(const [u,yaw] of [[.096,.142],[-.511,-.157]]){
    const p=g.at(u,.154,h,yaw);
    p.box(-.108,.108,-.042,.044,.002,.009,lip);
    p.box(-.098,.098,-.011,-.006,.008,.182,white);
    for(const off of [0,.014,.028])p.box(-.064,.077,-.005,-.004,.106+off,.108+off,print);
  }
}


// Overhead steel walkway on white cantilever brackets. The beam is
// above the cross-aisle, so no collision surface spans the room below.
export function upperGallery(g,it,w,d,h){
  const x=w/2,y=d/2;
  if(it.style==="northBeam" || it.style==="northHead"){
    g.box(-x,x,-y,y,0,h,castWall);
    if(it.style==="northHead"){
      g.box(-x,x,-y-1.556,.33,2.091,2.136,white);
      g.box(9.8,x,-.483,.051,.001,2.128,castWall);
    }
    return;
  }
  if(it.style==="northDeck"){
    g.box(-x,x,-y,y,h-.046,h,lip);
    g.box(-x,x,-y-.007,-y+.046,h-.072,h+.013,white);
    for(let j=0;j<=16;j++){
      const c=(w-.053)*(j/16-.5);
      g.box(c-.024,c+.024,-y+.026,y,0,h-.045,white);
      g.box(c-.03,c+.03,-y+.028,y,0,.026,white);
      g.box(c-.079,c+.079,y-.079,y,-.033,h-.053,sheet);
    }
    return;
  }
  if(it.style!=="northEmpty")return;
  // T=21.8 m in 244.43 s. Recessed dark opening, small light surround.
  const door=it.run===4;
  const b=door?x-.803:x;
  g.box(-x,x,y-.029,y,.006,h,lip);
  if(door){
    g.box(b,x,-.167,y,.006,h,white);
    g.box(b+.161,x-.153,-.173,-.164,.031,h-.14,grip);
    g.box(b+.164,b+.184,-.18,-.173,.036,h-.14,steel);
  }
  for(let i=0;i<=5;i++){
    const z=.093+i*.376;
    g.box(-x,b,-y,y-.022,z,z+.02,sheet);
    g.box(-x,b,-y,-y+.017,z-.011,z+.007,glint);
  }
  for(let i=0;i<=(door?2:3);i++){
    const t=-x+(x+b)*i/(door?2:3);
    g.box(t-.012,t+.012,-y+.014,y-.026,.01,h,sheet);
  }
}

export function fileWall(g,it,w,d,h){
  if(it.style==="northDevice")device(g,w,d);
  else openRack(g,w,d,h,it.run);
}
