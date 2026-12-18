// Wall facing the bicycle arcade. IMG_0728.MOV, 93.43–93.80 and
// 104.64–104.80. Heights are relative to the finished floor.
import {objectFrame} from "./campus3dJoinery.js";
import {storeAngle} from "./campus3dSouthStorePlan.js";
import {storeColor} from "./campus3dSouthStoreMaterials.js";
import {laneWall,laneGround,laneBays,lanePairs,laneReturn} from "./campus3dSouthCircleLanePlan.js";
import {southPipe} from "./campus3dSouthPipe.js";

const cast=v=>storeColor(v,124),metal=v=>storeColor(v,125),paint=v=>storeColor(v,126);
const face=(m,g)=>objectFrame(m,g+.09,[0,0],storeAngle).at(0,laneWall);
const render=cast(0xe3e6e8),cement=cast(0xd1d1d1),edge=paint(0xe6e9ea);
const steel=metal(0xa0a6ab),white=metal(0xe6e8e7),light=metal(0xc4c5c4);
const nickel=metal(0x848682),rim=paint(0x595b59),rubber=paint(0x232529);

// Rolled weather hood with a downward-facing dark mouth. Larger
// extractors flank the single narrow sash on the two lower storeys.
function hood(G,x,z,r){
  const g=G.at(x,-.023,z),d=r*1.06;
  g.tube([0,.03,0],[0,-d,0],r,steel,nickel,9);
  g.turn(0,-d,[[-r*.91,r*.984],[-r*.82,r*1.037,rim],[0,r,steel],
    [r*.58,r*.809,steel],[r*.91,r*.448,steel],[r,.01,steel]],9,steel);
  g.tube([0,-d,-r*.85],[0,-d,-r*.956],r*.943,rim,rubber,9);
}

function panel(G,bays,lo,hi,l,r){
  // The apertures cut the actual host. The 22 mm outside finish has
  // the same reveals. Extend its returns to the inner lining.
  for(const [x,w,b,t] of bays){
    const a=x-w/2,q=x+w/2;
    G.box(l,a,0,.037,lo,hi,render);
    if(b>lo)G.box(a,q,0,.037,lo,b,render);
    G.box(a,q,0,.037,t,hi,render);
    for(const e of [a-.009,q-.004])G.box(e,e+.013,.006,.215,b,t,cement);
    G.box(a,q,.008,.217,t-.003,t+.009,cement);
    if(b>.01)G.box(a,q,.03,.215,b-.009,b+.003,cement);
    l=q;
  }
  G.box(l,r,0,.037,lo,hi,render);
}

function sash(G,V,[x,w,b,t],tilt,glass){
  const l=x-w/2,r=x+w/2,narrow=w<.8;
  G.box(l-.024,r+.023,-.043,.163,b-.027,b+.016,light);
  G.box(l,r,.021,.154,t-.039,t,steel);
  for(const a of [l,r-.023])G.box(a,a+.023,.031,.159,b,t,light);
  G.box(l,r,.036,.12,t-.055,t-.033,rim);
  if(narrow){
    const y=.079,turn=tilt?.483:0;
    const a=l+.021+(tilt?(w-.042)*(1-Math.cos(turn)):0);
    const d=y-(tilt?(w-.042)*Math.sin(turn):0);
    const frame=G.at(a,d,0,turn),pane=V.at(a,d,0,turn);
    const top=t-.068,u=w-.042;
    for(const a of [0,u-.048])frame.box(a,a+.048,-.022,.017,b+.021,top,white);
    for(const a of [b+.022,top-.056])frame.box(.047,u-.047,-.022,.017,a,a+.056,white);
    frame.box(.046,u-.046,-.011,.011,b+.078,b+.091,nickel);
    frame.box(u-.061,u+.015,-.044,-.021,b+.489,b+.505,light);
    pane.plane(.041,u-.042,.002,b+.076,top-.052,glass);
    return;
  }
  for(const [a,q,d] of [[l+.021,x+.015,.068],[x-.014,r-.021,.111]]){
    for(const u of [a,q-.032])G.box(u,u+.032,d,d+.033,b+.017,t-.046,white);
    G.box(a,q,d,d+.033,b+.017,b+.079,white);
    G.box(a,q,d,d+.033,t-.082,t-.043,white);
    G.box(a,q,d+.009,d+.027,t-.091,t-.082,nickel);
    V.plane(a+.028,q-.028,d+.019,b+.068,t-.074,glass);
  }
  G.box(x-.011,x+.019,.049,.081,b+.018,t-.037,white);
  G.box(x-.051,x+.036,.139,.164,b+.512,b+.534,nickel);
}

function serviceDoor(G,[x,w,,h],add){
  const l=x-w/2,r=x+w/2;
  G.box(l,r,-.013,.25,-.012,.008,steel);
  G.box(l+.035,r-.035,-.021,.116,.002,.013,light);
  for(const a of [l,r-.027])G.box(a,a+.027,.009,.207,0,h,white);
  G.box(l,r,.013,.21,h-.026,h,white);
  G.box(l+.027,r-.027,.048,.121,h-.038,h-.025,rim);
  for(const s of [-1,1])hood(G,x+s*.402,2.742,.088);
  G.box(x-.284,x+.277,-.074,.004,2.095,2.182,light);
  G.box(x-.269,x+.264,-.081,-.039,2.091,2.161,edge);
  G.box(x-.224,x+.224,-.068,-.017,2.077,2.092,paint(0xfffced));
  G.box(r+.025,r+.112,-.015,.003,1.503,1.539,steel);
  G.box(r+.036,r+.102,-.017,-.012,1.509,1.531,edge);
  add({a:G.xy(l+.018,.069),b:G.xy(r-.018,.069),off:0,width:w-.036,
    n:G.world([0,1,0]).slice(0,2),z0:G.z0+.014,z1:G.z0+h-.036,
    kind:"room",split:.5,motif:"circleService",glazed:true});
}

export function laneFacade(m,g,look,add,rear){
  const G=face(m,g),V=look.pane?face(look.glassy,g):G;
  const glass=storeColor(look.pane?0x50514d:0xe4ddcd,108);
  panel(G,laneGround,0,3.65,67.698,81.5);
  G.box(67.698,81.5,-.002,.051,-.214,.006,cement);
  for(const [a,b] of [[67.698,74.977],[76.842,78.897],[80.769,81.5]])
    G.box(a,b,-.006,.019,.001,.078,cement);
  sash(G,V,laneGround[0],false,glass);
  for(const x of [71.33,71.91,72.46])hood(G,x,2.69,.061);
  for(const d of laneGround.slice(1))serviceDoor(G,d,add);
  if(rear){
    panel(G,[laneReturn],-.047,3.645,81.499,84.998);
    sash(G,V,laneReturn,false,glass);
    hood(G,83.89,2.682,.103);
    G.box(81.491,85.017,-1.175,.024,2.912,3.67,cement);
    G.box(81.491,85.011,-1.183,-1.166,-.143,2.919,render);
    G.box(81.494,81.546,-1.183,-.962,2.767,2.919,render);
    G.box(81.503,84.995,-1.163,.003,-.125,-.04,nickel);
  }
  G.box(74.613,74.651,-.029,.008,.483,.567,steel);
  G.box(74.616,74.644,-.036,-.018,.532,.558,light);
}

export function laneUpper(m,g,look,wing){
  const G=face(m,g),V=look.pane?face(look.glassy,g):G;
  const glass=storeColor(look.pane?0x424858:0xe1ddc4,108);
  if(wing)G.box(67.697,69.598,0,.038,3.65,16.131,render);
  for(const z of [4,8,12]){
    const bays=laneBays(z);
    const F=G.at(0,0,z),T=V.at(0,0,z),h=z===12?2.865:2.96;
    panel(F,bays,-.35,3.65,69.598,81.502);
    for(const win of bays)sash(F,T,win,z===8&&win[1]<.8,glass);
    if(z===12)for(const x of [70.877,71.447,73.159,73.667])hood(F,x,h,.072);
    else for(const x of [71.955,73.145])hood(F,x,h,.108);
    for(const x of [74.743,77.149])hood(F,x,h,.066);
    if(z===12&&look.pane){
      const lamp=paint(0xfffdef);
      // Bright disk from four oblique views. Keep below the 2.8 m ceiling.
      F.tube([75.948,1.557,2.806],[75.948,1.557,2.765],.249,light,lamp,16);
      F.tube([75.948,1.557,2.768],[75.948,1.557,2.757],.23,lamp,lamp,16);
    }
  }
  G.box(69.598,81.502,0,.039,15.65,17.391,render);
  G.box(69.598,81.502,.034,.21,16.416,17.386,cement);
  G.box(69.581,81.522,-.039,.231,17.376,17.412,light);
}

export function laneEave(m,g){
  const G=face(m,g).at(0,-1.969);
  const l=73.954,r=81.508;
  G.box(l,r,0,2,3.546,3.742,render);
  G.box(l-.011,r,.012,2,3.54,3.562,edge);
  G.box(l-.02,r,-.026,2,3.726,3.763,light);
  G.box(l-.008,r,-.011,.007,3.657,3.674,steel);
  for(const x of lanePairs)G.box(x-.561,x+.561,.812,.923,3.498,3.549,light);
}

// The passage behind the lift is also visible in c1-side. The bar
// in that view may have been temporary. Keep the pole and the drain
// fixed and preserve a continuous walking line past the service area.
export function lanePipe(m,g,post){
  const G=objectFrame(m,g+.09,[0,0],storeAngle);
  if(post){
    const x=81.293,y=-131.711;
    G.box(x-.131,x+.132,y-.129,y+.126,-.118,-.081,light);
    G.tube([x,y,-.128],[x,y,3.202],.038,steel,light,12);
    G.tube([x,y,-.09],[x,y,-.034],.056,nickel,steel,10);
    return;
  }
  const x=82.077,y=-130.994;
  southPipe(G,[[x,y,-.093],[x,y,2.631],[x,-130.78,2.631]],.054,white,.094,9);
  for(const h of [.179,1.286,2.363]){
    G.tube([x,y,h-.019],[x,y,h+.019],.065,light,steel,10);
    G.box(x-.009,x+.009,y,-130.802,h-.012,h+.011,steel);
  }
  G.tube([x,-130.913,2.631],[x,-130.813,2.631],.078,steel,light,10);
}
