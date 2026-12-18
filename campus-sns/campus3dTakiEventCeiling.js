// Event space on B2. Metres along the structural grid. The roof of
// the workshop stops at the partition. Above the open desks the ribs
// change direction at the piers. Frame numbering and surveys in the QA log.
import { ALLOY, CEMENT, paint } from "./campus3dTakiSpace.js";
import { eventLine } from "./campus3dTakiWellPlan.js";
import { hallProjectors } from "./campus3dTakiProjectors.js";
import { runTube } from "./campus3dTakiJoinery.js";

const plaster=paint(0xf5f3ef),beam=paint(0xf1f0ec),milk=paint(0xe7e6df);
const grey=paint(0xa4a49f,ALLOY),wire=paint(0x868582,ALLOY),white=paint(0xf7f6f1);
const ferrule=paint(0x626260,ALLOY),band=paint(0x29282b),concrete=paint(0x827e7a,CEMENT);
const joint=paint(0x645f60,CEMENT),rail=paint(0xb7b4af,ALLOY);
const top=3.165,pi=Math.PI;

function soffit(g){
  const plate=(a,b,endA,endB)=>{
    g.face([a,13.72,top],[a,endA,top],[b,endB,top],[b,13.72,top],g.down,concrete);
  };
  plate(.13,14.85,eventLine(.13),eventLine(14.85));
  plate(14.85,20.6,eventLine(14.85),36.365);
  for(let x=1.19;x<20.6;x+=1.193){
    const end=x>14.86?38.83-.44*(x-14.86):eventLine(x)-.07;
    // Only the down-facing joint is visible.
    g.face([x-.006,13.77,top-.004],[x-.006,end,top-.004],[x+.006,end,top-.004],
      [x+.006,13.77,top-.004],g.down,joint);
  }
}

// Runs the length of a bay. The two offsets below the incline are
// deliberate. The spurs terminate in black sleeves in the cross-beams.
function pipe(f,a,b,y=0){
  const lo=a+.213,hi=b-.243,z=3.018;
  runTube(f,[[a,y-.153,2.951],[lo-.037,y-.153,2.951],[lo,y-.109,z],
    [lo,y,z],[hi,y,z],[hi,y+.086,z],[hi+.052,y+.165,2.95],[b,y+.165,2.95]],.031,grey,7);
  for(const s of [-1,1]){
    const x=s<0?a:b,k=y+s*.155;
    f.tube([x+.023*s,k,2.951],[x-.019*s,k,2.951],.066,band,band,9);
    f.tube([x-.019*s,k,2.951],[x-.067*s,k,2.951],.039,ferrule,grey,8);
  }
  for(const t of [.216,.527,.81]){
    const x=lo+t*(hi-lo);
    f.tube([x,y,z],[x,y,top+.002],.0095,wire,null,5);
    f.tube([x-.013,y,z],[x+.013,y,z],.04,wire,grey,8);
  }
}

function coneSpeaker(f,x,y){
  f.tube([x,y,3.16],[x,y,2.787],.006,ferrule,null,5);
  f.turn(x,y,[[2.624,.089],[2.626,.105,milk],[2.641,.108,white],[2.761,.083,milk],
    [2.804,.047,plaster],[2.812,.016,wire]],12);
  f.tube([x,y,2.644],[x,y,2.625],.093,rail,milk,12);
  f.tube([x,y,2.629],[x,y,2.618],.042,grey,rail,10);
}

function sideTrack(f,length,y,n,spot){
  f.box(.061,length-.051,y-.023,y+.023,3.107,top+.008,rail);
  f.box(.066,length-.056,y-.009,y+.009,3.10,3.109,ferrule);
  const lamps=[];
  for(let i=0;i<n;i++){
    const x=(i+.5)*length/n,dy=.054*Math.sign(-y),z=3.11;
    spot(f,x,y,z,dy);
    const [a,b]=f.xy(x,y+dy);
    lamps.push({x:a,y:b,z:f.z0+z-.196});
  }
  return lamps;
}

// Split the illuminated flange at the half-way points of the lamps.
// The same cone profile is used by the steep ribs at the main entrance.
function rib(f,length,r,base,side,n,spot,washSurface){
  const t=top+.036,y=side*r;
  const lamps=sideTrack(f,length,side*(r+.223),n,spot);
  const flush=washSurface(lamps),at=(x,h)=>f.pt([x,y,h]),normal=f.world([0,side,0]);
  const quad=(a,b)=>[at(a,base),at(a,t),at(b,t),at(b,base)];
  for(let i=0;i<n;i++){
    const centre=length*(i+.5)/n,width=Math.min(length*.5/n,.78);
    const a=centre-width,b=centre+width;
    flush(f.m,quad(a,b),normal,beam);
    if(width<length*.5/n){
      f.m.quad(quad(i*length/n,a),normal,beam);
      f.m.quad(quad(b,(i+1)*length/n),normal,beam);
    }
  }
  f.face([0,-y,base],[length,-y,base],[length,-y,t],[0,-y,t],[0,-side,0],beam);
  f.face([0,-r,base],[0,r,base],[length,r,base],[length,-r,base],f.down,plaster);
  for(const x of [0,length])f.face([x,-r,base],[x,r,base],[x,r,t],[x,-r,t],[x?1:-1,0,0],beam);
}

function hoist(f,len){
  const h=3.008;
  f.tube([.055,0,h],[len-.039,0,h],.022,wire,grey,8);
  for(let i=0;i<3;i++){
    const x=(i+.55)*len/3,d=i===1?.161:.285;
    f.tube([x,0,h],[x,0,top+.005],.008,grey,null,5);
    f.tube([x,0,h],[x,0,h-d],.013,wire,grey,7);
    f.tube([x,0,h-d+.03],[x,0,h-d],.021,ferrule,wire,7);
  }
}

function diagonalBeam(g,spot,wash){
  const angle=Math.atan(9.2/11.37);
  // At the entrance to the grand stair a pair of tracks is visible
  // under the deep head. The suspended part projects into the hall.
  for(const [a,b] of [[.142,6.992],[7.006,14.855]]){
    const f=g.at(a,eventLine(a),0,angle);
    const length=(b-a)/Math.cos(angle);
    const p=f.at(0,-.24);
    rib(p,length,.214,2.636,-1,4,spot,wash);
    hoist(f.at(0,-.777),length);
    f.box(.02,length,-.127,-.028,2.462,2.661,plaster);
    for(const y of [-.062,-.105])
      f.box(.026,length-.042,y-.009,y+.009,2.459,2.466,band);
    for(let x=.436;x<length-.1;x+=1.536){
      f.tube([x,-.49,top],[x,-.49,2.68],.007,grey,null,5);
      f.box(x-.026,x+.026,-.52,-.285,2.654,2.693,grey);
    }
  }
}

function centreSpans(g,spot,wash){
  // Three piers on the axis nearest the piano, two on the TV axis.
  for(const [x,end,h] of [[6.967,eventLine(6.967),2.585],[13.81,38.056,2.609]]){
    g.box(x-.226,x+.226,13.669,end,h,top+.086,beam);
  }
  for(const [a,b,y,lo] of [
    [.13,20.619,13.614,2.62],[.135,13.632,20.207,2.592],
    [7.08,20.632,22.489,2.613],[.21,13.67,27.079,2.591],
    [6.878,20.6,31.703,2.612]
  ])g.box(a,b,y-.209,y+.208,lo,top+.044,plaster);

  // 63.73 and 82.73 s. Around the piano the lights run across the
  // short bays. West of the first column they continue up to the wall.
  for(const [y,side] of [[15.39,-1],[17.445,-1],[19.526,-1],[22.51,1],[24.764,1]]){
    const end=6.735;
    const left=g.at(.163,y);
    rib(left,end-.163,.139,2.75,side,3,spot,wash);
    if(y<20)rib(g.at(7.188,y),6.391,.143,2.746,side,3,spot,wash);
  }
  // Bright spots above the projection wall.
  sideTrack(g.at(.883,13.872,0,pi/2),12.695,-.263,6,spot);
  for(const y of [14.859,16.3,18.373,21.164,24.044,26.354]){
    const f=g.at(0,y);
    pipe(f,.185,6.758,0);
    if(y<20)pipe(f,7.172,13.594);
  }
  hoist(g.at(.237,22.9),6.375);
  hoist(g.at(.234,17.593),6.351);
  for(const x of [9.275,11.743]){
    const f=g.at(x,20.364,0,pi/2);
    const len=eventLine(x)-20.364-.419;
    // Break at transverse girders to avoid putting lenses in concrete.
    const spans=[[.043,1.92],[2.32,6.46],[6.949,11.102],[11.602,len]];
    for(const [u,v] of spans)if(v-u>.579)
      rib(f.at(u,0),v-u,.152,2.731,-1,v-u>3.35?2:1,spot,wash);
  }
  for(const [x,a,b] of [[8.133,20.432,22.33],[12.346,20.432,22.33],[8.133,22.641,26.946],
    [12.346,22.641,26.946],[8.133,27.202,31.576],[12.346,27.202,31.576]]){
    pipe(g.at(x,a,0,pi/2),0,b-a);
  }
  for(const y of [23.98,25.158,28.322,30.1])hoist(g.at(7.23,y),6.329);
  for(const [x,y] of [[6.465,19.926],[5.735,26.428],[11.202,17.879],[10.313,29.964],
    [17.481,26.51],[17.152,30.567],[16.969,35.742]])coneSpeaker(g,x,y);
}

function eastSpans(g,spot,wash){
  // Wide white service strips towards the workshop. The three deep
  // recesses continue from the movable partition up to the first bay.
  for(const [a,b] of [[14.091,14.398],[15.648,16.269],[17.59,18.293],[19.001,19.568]]){
    g.box(a,b,13.84,22.298,2.80,top+.015,beam);
  }
  for(const [x,p] of [[14.94,15.486],[16.831,17.247],[18.622,18.47],[20.008,20.342]]){
    const f=g.at(x,13.878,0,pi/2);
    sideTrack(f,8.131,.062,4,spot);
    pipe(g.at(p,13.785,0,pi/2),0,8.571);
  }
  for(const [y,side] of [[24.847,1],[27.086,-1],[29.394,-1],[34.061,1],[36.17,-1]]){
    const f=g.at(14.012,y);
    rib(f,6.43,.167,2.766,side,3,spot,wash);
    pipe(f,.012,6.496,-side*.59);
  }
  for(const y of [23.13,26.363,30.836,32.642])hoist(g.at(14.097,y),6.272);
  g.line(14.842,38.792,20.667,36.234,2.581,top+.05,.37,beam);
}

export function eventCeiling(g,spot,washSurface){
  soffit(g);
  centreSpans(g,spot,washSurface);
  eastSpans(g,spot,washSurface);
  diagonalBeam(g,spot,washSurface);
  hallProjectors(g);
}
