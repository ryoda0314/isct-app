// In the two open sight lines past the avenue fence, IMG_1392
// (3.22–8.46). The furniture solids and seats use the same footprints.
import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle } from "./campus3dSouthStorePlan.js";
import { storeColor } from "./campus3dSouthStoreMaterials.js";

const room=v=>storeColor(v,123);
const white=room(0xeae7dc),edge=room(0xc5c3b8),paint=room(0xd8d6cb),grey=room(0x9c9b96);
const oak=room(0xd7ac72),maple=room(0xf0d298),ply=room(0xb78d56);
const lead=room(0x423e3a),stove=room(0x2a2b2b),blue=room(0x6981a0);
const lamp=room(0xfffffd),inline=room(0x868787),lino=room(0xf0eee4);
const frame=(m,z)=>objectFrame(m,z,[0,0],storeAngle);
export const workshopSurface=()=>lino;

function press(A,w,d,h){
  // A machine with a glazed working enclosure, base cupboards, work
  // light, tool column and raised controls, visible through the south bay.
  A.box(-w,w,-d,d,.13,.862,edge);
  A.box(-w+.046,w-.046,-d+.063,d-.064,.001,.146,lead);
  A.box(-w-.094,w+.062,-d-.04,d+.04,.861,.947,inline);
  A.box(-w,-w+.282,-d,d,.944,h-.118,edge);
  A.box(-w+.07,w+.029,-d,d,h-.235,h,white);
  A.box(-w+.016,w-.256,-.286,.299,h-.737,h-.235,paint);
  A.turn(.149,0,[[1.276,.023],[1.394,.025,grey],[1.406,.081,grey],[1.597,.095,inline]],9);
  A.box(-w+.25,w-.094,-.49,.49,.943,1.037,grey);
  A.box(.136,.322,.211,.357,.966,1.156,blue);
  A.box(.288,.471,.449,.741,1.113,1.729,grey);
  A.box(.472,.484,.481,.702,1.426,1.695,lead);
  for(let i=0;i<4;i++)
    A.box(.485,.493,.489+i*.055,.523+i*.055,1.248,1.287,i===3?room(0xb3261d):paint);
  for(const v of [-d,d-.045])A.box(w-.091,w-.038,v,v+.045,.945,h-.233,white);
  for(let j=-1;j<=1;j++){
    const y=j*.485;
    A.box(w,w+.014,y-.233,y+.233,.159,.833,paint);
    A.box(w+.012,w+.029,y+.037,y+.181,.731,.755,lead);
  }
}

function cabinet(A,x,y,h,rack){
  // Open shelves, shallow parts trays, and two runs of light drawers.
  A.box(-x,-x+.034,-y,y,.054,h,grey);
  for(const t of [-y,y-.025])A.box(-x,x,t,t+.025,.021,h,edge);
  for(let j=0;j<=5;j++){
    const z=.117+j*(h-.15)/5;
    A.box(-x,x,-y,y,z,z+.033,j<2?edge:white);
    if(j===5)break;
    const n=rack?4:2;
    for(let i=0;i<n;i++){
      const a=-y+.047+i*(2*y-.067)/n,b=a+(2*y-.079)/n-.038;
      if((j+3*i)%9===4)continue;
      const d=x-.039,k=(i*7+j*3)%5,top=z+.193+.041*k;
      const fill=[edge,paint,ply,white,inline][k];
      A.box(-x+.046,d,a,b,z+.032,top,fill);
      A.box(d,d+.008,a+.03,b-.03,top-.077,top-.024,k===1?grey:white);
    }
  }
}

export function workshopItem(m,it,z){
  const [s,t,w,d]=it.workshopPose,A=frame(m,z).at(s,t);
  const x=w*.5,y=d*.5,h=it.z1;
  switch(it.workshopPart){
    case "bench":
      A.box(-x,x,-y,y,h-.057,h,maple);
      A.box(-x+.016,x-.016,-y+.016,y-.016,h-.095,h-.056,edge);
      for(const i of [-1,1]){
        const u=(x-.05)*i;
        for(const v of [y-.049,.049-y]){
          A.box(u-.023,u+.023,v-.023,v+.023,.016,h-.093,paint);
          A.box(u-.025,u+.025,v-.025,v+.025,.002,.043,lead);
        }
        A.box(u-.02,u+.02,-y+.029,y-.028,.12,.153,edge);
      }
      break;
    case "seat":
      A.box(-x,x,-y,y,h-.034,h,oak);
      A.box(-x+.004,x-.004,-y+.004,y-.004,h-.008,h+.001,maple);
      for(const u of [-x+.021,x-.021]){
        A.box(u-.014,u+.014,-y+.018,y-.018,.017,h-.033,oak);
        A.box(u-.015,u+.015,-y+.018,y-.018,.012,.038,ply);
      }
      A.box(-x+.031,x-.031,-.032,.002,.068,h-.068,ply);
      A.box(-x+.031,x-.031,-y+.028,-y+.044,h-.107,h-.034,oak);
      break;
    case "press": press(A,x,y,h);break;
    case "rack":
    case "wallRack":
      cabinet(A,x,y,h,it.workshopPart==="wallRack");break;
    case "cart":
    case "tool": {
      const cart=it.workshopPart==="cart";
      A.box(-x,x,-y,y,.146,h-.536,cart?grey:maple);
      A.box(-x-.023,x+.026,-y-.029,y+.029,h-.552,h-.507,white);
      for(const a of [-x+.069,x-.069])for(const b of [-y+.079,y-.079]){
        A.box(a-.023,a+.023,b-.023,b+.023,.056,.148,inline);
        A.tube([a-.02,b,.064],[a+.02,b,.064],.056,lead,lead,8);
      }
      A.box(-x+.028,x-.084,-y+.039,y-.149,h-.508,h-.101,white);
      A.box(-x+.087,x-.136,-y+.076,y-.196,h-.105,h,edge);
      A.box(x-.084,x-.042,-y+.071,y-.167,h-.384,h-.328,inline);
      A.box(x-.041,x-.026,-y+.096,-y+.22,h-.379,h-.334,blue);
      if(!cart){
        for(let i=0;i<5;i++){
          A.box(x,x+.018,-y+.022,y-.022,.18+i*.181,.348+i*.181,oak);
          A.box(x+.018,x+.031,-.091,.091,.291+i*.181,.312+i*.181,lead);
        }
      }
      break;
    }
    case "guide":
      // The free-standing A-board sits inside the northern leaf.
      for(const i of [-1,1]){
        const u=i*(x-.01);
        for(const v of [y-.015,.015-y])
          A.tube([u,v,.016],[0,v,h],.016,lead,null,5);
        const a=[u*.94,-y,.059],b=[u*.94,y,.059];
        A.face(a,b,[0,y,h],[0,-y,h],[i*.98,0,.19],stove);
      }
      A.box(-.021,.021,-y-.006,y+.006,h-.02,h+.005,grey);
      break;
    case "stand":
      for(const u of [-.196,.196])for(const v of [-.249,.249]){
        A.box(u-.014,u+.014,v-.014,v+.014,.022,h-.048,grey);
        A.box(u-.058,u+.058,v-.031,v+.031,.001,.022,lead);
      }
      A.box(-x,x,-y,y,h-.047,h,edge);
      A.box(-x+.055,x-.053,-y+.071,y-.062,h,h+.158,white);
      break;
  }
}

export function workshopLights(m,z){
  const G=frame(m,z);
  G.box(99.33,100.406,-174.284,-172.766,.006,.022,room(0x994236));
  // Ceiling-mounted tracks on the two glazed shutters.
  for(const y of [-182.724,-179.481,-178.455,-175.323]){
    G.box(94.687,99.746,y-.037,y+.037,3.923,4.042,inline);
    G.box(94.688,99.714,y-.088,y+.088,3.908,3.936,edge);
    for(const x of [94.772,97.287,99.535])
      G.box(x-.027,x+.027,y-.036,y+.036,4.039,4.704,grey);
  }
  // The metal bridge and its coiled cable are behind the transom.
  G.box(92.535,100.366,-172.198,-171.827,3.743,3.93,edge);
  G.box(92.534,100.367,-172.221,-172.18,3.731,3.762,white);
  for(let i=0;i<5;i++){
    const x=95.838+i*.161;
    let last=[x,-172.258,3.806];
    for(let k=1;k<=9;k++){
      const a=k*Math.PI*2/9,end=[x+.143*Math.sin(a)+.156*k/9,-172.276,3.804-.217*(1-Math.cos(a))];
      G.tube(last,end,.012,lead,null,4);
      last=end;
    }
  }
  G.box(95.299,95.999,-172.639,-171.946,3.604,3.823,lead);
  G.box(95.557,95.896,-172.445,-172.108,3.529,3.607,inline);
  G.tube([95.74,-172.25,3.57],[95.74,-172.25,2.454],.012,lead,null,5);
  // Painted beams and ducts continue to the original ceiling grid.
  for(const x of [92.715,95.729,98.476]){
    G.box(x-.115,x+.115,-183.859,-171.049,4.221,4.694,white);
    G.box(x-.379,x-.172,-183.831,-171.046,4.021,4.246,edge);
    for(const t of [-181.121,-176.878,-173.543]){
      const z0=t< -174?4.106:4.112;
      G.turn(x,t,[[z0,.148],[z0+.028,.164,paint],[4.24,.158,edge]],12);
      const P=G.at(x,t);
      P.tube([0,0,z0+.01],[0,0,z0-.006],.148,lamp,lamp,14);
    }
  }
  for(const t of [-182.72,-180.114,-177.091,-173.748,-171.73]){
    G.box(92.593,99.696,t-.072,t+.072,3.853,3.916,paint);
    G.box(92.6,99.677,t-.049,t+.049,3.827,3.855,lamp);
    for(const x of [92.768,95.795,98.541])G.turn(x,t,[[3.892,.011],[4.159,.011,grey]],5);
  }
  for(const x of [93.38,97.574]){
    G.tube([x,-183.867,4.022],[x,-171.019,4.022],.052,white,null,8);
    for(const t of [-181.796,-179.067,-176.291,-173.731])
      G.box(x-.076,x+.071,t-.032,t+.032,3.97,4.712,edge);
  }
  G.box(93.896,95.139,-179.878,-178.705,3.912,4.376,paint);
  for(let i=0;i<4;i++){
    const P=G.at(94.516,-179.297,0,i*Math.PI/2);
    P.box(-.429,.429,-.553,-.418,3.89,3.915,inline);
    P.box(-.421,.421,-.491,-.458,3.885,3.894,lead);
  }
  // The far blue beam is interrupted by the existing room divider.
  G.box(92.553,92.759,-180.613,-172.198,2.503,2.727,blue);
  G.box(92.549,92.778,-180.612,-172.199,2.727,2.747,edge);
  for(const t of [-178.344,-176.264,-174.139,-172.367]){
    const u=t+.054,v=Math.min(-171.03,t+1.763);
    G.box(92.574,92.6,u,v,2.854,3.867,inline);
    for(let i=0;i<5;i++)
      G.box(92.604,92.641,u,v,2.888+.185*i,3.034+.185*i,grey);
    G.box(92.617,92.641,.5*(u+v)-.013,.5*(u+v)+.013,2.875,3.872,edge);
  }
  for(const t of [-178.231,-175.134,-172.336]){
    G.box(92.554,92.606,t-.142,t+.142,2.744,4.683,white);
    G.box(92.61,92.709,t-.237,t+.245,2.744,3.227,edge);
  }
  // Work light, coiled lead and laboratory support arm to the right of
  // the benches. Only the visible head and base are dimensioned here.
  G.box(94.766,95.441,-174.392,-174.209,2.718,2.892,grey);
  G.box(94.794,95.428,-174.381,-174.212,2.701,2.72,lamp);
  G.tube([95.012,-174.273,2.889],[95.012,-174.273,4.711],.027,inline,null,6);
  G.tube([95.012,-174.329,1.21],[95.012,-173.86,2.517],.048,blue,null,6);
  G.tube([95.012,-173.86,2.517],[95.012,-174.267,2.724],.037,inline,null,6);
}
