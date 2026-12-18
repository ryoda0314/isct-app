// Dry garden under the roof cut-out. Compare IMG_1462 at 03.94,
// 11.17, 23.97, 34.48, 37.15 and 39.05 s, and IMG_0723 at 557.32 s.
// No rail half way up these panes. At the south bend the glass meets
// glass. The projecting posts are on the room side of the assembly.
import { plazaSpace, plazaAB, paint, ALLOY, CEMENT, LCD } from "./campus3dTakiSpace.js";
import { black, steel, rubber } from "./campus3dTakiJoinery.js";

const cap=paint(0x827e78,ALLOY),alum=paint(0x5b5852,ALLOY);
const trim=paint(0xb4b2af),iron=paint(0x454440),plaster=paint(0xebeae7);
const sill=paint(0xdfdcd2),lining=paint(0xe4e3df,CEMENT);
const glass=paint(0x394344,LCD),white=paint(0xffffff);
const beam=paint(0xf4f4f3),dark=paint(0x222323),thread=paint(0xaba8a4,ALLOY);

function curtain(M,g,p0,p1,h,mullions,left=false,right=false,door=false){
  const dx=p1[0]-p0[0],dy=p1[1]-p0[1],w=Math.hypot(dx,dy);
  const q=g.at(...p0,0,Math.atan2(dy,dx));
  const top=Math.min(2.676,h-.06);
  const points=[0,...mullions.map(t=>t*w),w];
  q.box(.003,w-.003,-.049,.053,.004,.036,alum);
  q.box(.002,w-.002,-.053,.05,top,top+.058,iron);
  q.box(0,w,-.133,.045,top+.058,h,beam);
  q.box(.004,w-.004,-.054,.023,.039,.054,iron);
  for(let i=0;i<points.length;i++){
    const x=points[i];
    if(i){
      const a=points[i-1]+.004,b=x-.004;
      M.glassy.quad([q.pt([a,0,.045]),q.pt([b,0,.045]),q.pt([b,0,top]),q.pt([a,0,top])],
        q.world([0,-1,0]),glass);
    }
    if(!i && !left || i===points.length-1 && !right){
      q.box(x-.011,x+.011,-.023,.018,.013,top+.024,iron);
      continue;
    }
    q.box(x-.035,x+.035,-.216,.023,.028,top+.049,alum);
    q.box(x-.031,x+.031,-.222,-.214,.037,top+.018,cap);
    q.box(x-.046,x+.046,-.04,.014,.031,top+.011,iron);
    q.box(x-.033,x+.033,.018,.035,.044,top,black);
  }
  if(door){
    const last=points[1];
    q.box(.045,last-.045,-.041,.036,.044,.076,alum);
    q.box(.046,last-.045,-.04,.036,top-.04,top,alum);
    for(const z of [.23,1.309,2.432])q.box(last-.046,last-.021,-.096,-.034,z,z+.071,iron);
    q.box(last-.083,last-.037,-.049,-.032,.814,1.132,iron);
    q.tube([last-.078,-.075,.851],[last-.078,-.075,1.071],.014,alum,cap,8);
  }
}

function wellLamp(g,x,y,ax,ay){
  const socket=[x,y,.098];
  g.turn(x,y,[[.002,.063],[.024,.055,iron],[.031,.019,steel],[.109,.014,black]],8);
  const dx=ax-x,dy=ay-y,k=.143/Math.hypot(dx,dy);
  const point=d=>[x+dx*k*d,y+dy*k*d,.098+d*.025];
  g.tube(point(-.45),socket,.052,iron,iron,10);
  g.tube(socket,point(.8),.057,black,dark,10);
  g.tube(point(.79),point(.83),.042,rubber,white,10);
}

export function gardenWall(M,pts,z,h){
  const g=plazaSpace(M.m,z);
  const [sw,se,,north,nw]=pts.map(plazaAB);
  curtain(M,g,sw,se,h,[.334,.666],false,true);
  curtain(M,g,north,nw,h,[.184,.351,.674],true,false,true);
  curtain(M,g,nw,sw,h,[.164,.327,.501,.67,.833],false,false);
  // Only the short end of the thin, solid return is visible from
  // the kitchen. A wider rebate houses the garden door at the north.
  g.box(25.528,25.85,27.275,39.195,0,h,plaster);
  g.box(25.511,25.531,27.261,39.184,.016,h,lining);
  g.box(25.446,25.516,27.17,39.13,.002,.076,trim);
  g.box(25.847,25.865,27.301,39.179,.005,.067,sill);
  g.box(25.85,25.878,28.771,28.844,.143,.22,plaster);
  g.box(25.878,25.881,28.784,28.827,.166,.198,trim);
  g.box(25.498,25.825,39.171,39.202,.002,h,plaster);
  // The two ground-mounted lamps light opposite shoulders of the stone.
  // Their beam and grazing light are local to the open-air courtyard.
  wellLamp(g,21.75,35.31,24.16,32.49);
  wellLamp(g,21.893,29.894,24.34,32.51);
  for(const [x,y] of [[25.24,27.924],[25.227,38.582]]){
    g.box(x-.16,x+.16,y-.155,y+.155,.007,.02,iron);
    for(let j=0;j<7;j++)g.box(x-.154,x+.154,y-.138+.044*j,y-.116+.044*j,.016,.024,steel);
  }
}

// Corridor behind the white wall, looking to the kitchen at 39.05 s.
export function gardenPassage(g,spot){
  g.box(25.859,27.565,27.193,39.205,3.17,3.202,paint(0x85817e,CEMENT));
  g.box(26.917,26.972,27.261,39.113,3.006,3.07,thread);
  g.tube([26.177,27.364,3.024],[26.177,39.134,3.024],.061,steel,trim,9);
  for(let i=0;i<8;i++){
    const y=27.954+1.496*i;
    spot(g,26.946,y,3.006,i%2 ? .08:-.065);
    g.box(26.922,26.963,y+.192,y+.229,3.048,3.186,trim);
    g.box(26.083,26.269,y-.022,y+.021,2.954,2.973,steel);
    g.box(26.084,26.103,y-.018,y+.018,2.973,3.183,thread);
    g.box(26.252,26.269,y-.018,y+.018,2.973,3.183,thread);
  }
  for(const y of [28.9,33.451,36.604]){
    g.tube([26.64,y,3.166],[26.64,y,3.115],.076,white,sill,10);
    g.tube([26.64,y,3.123],[26.64,y,3.082],.042,white,trim,9);
  }
}
