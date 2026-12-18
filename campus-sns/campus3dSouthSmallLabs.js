// Smaller laboratory buildings facing the service drives. ssc.titech
// sl1-ent1/2, sl3-1/2-1/3/8, sl4-1/2/5 and sl5-4/5/6/13/14.
import { labFiveFlight } from "./campus3dSouthDistrictPlan.js";
import { color,enamel,tiled,glass,steel,nickel,snow,gun,scarlet,
  rubber,zinc,navy,lit,flat,label,spots,mat,ramp,pylon,sideDoor } from "./campus3dSouthPorch.js";

const pi=Math.PI,stone=color(0xccc9bd),edge=color(0xb3afa5),render=color(0xd7d4c7);
const rust=enamel(0xaa7145),dark=color(0x414040),white=color(0xdddcd4);
function downpipe(F,x,z,base=.127,diam=.04){
  F.tube([x,-.109,base],[x,-.109,z],diam,zinc,steel,7);
  for(let h=base+.22;h<z;h+=2.401)F.box(x-diam-.022,x+diam+.022,-.165,.04,h,h+.05,steel);
}
function junction(F,x,z,w,h){
  F.box(x-w/2,x+w/2,-.196,.014,z,z+h,nickel);
  F.box(x-w*.44,x+w*.44,-.212,-.196,z+.03,z+h-.032,zinc);
  F.box(x-w*.223,x+w*.24,-.23,-.212,z+h*.471,z+h*.756,gun);
  F.plane(x-w*.18,x+w*.181,-.238,z+h*.52,z+h*.691,steel);
  F.box(x+w*.26,x+w*.31,-.236,-.199,z+.078,z+.165,gun);
}
function vent(F,x,z,w,h){
  F.box(x-w/2-.027,x+w/2+.027,-.08,.026,z-.03,z+h+.03,snow);
  F.plane(x-w/2,x+w/2,-.085,z,z+h,rubber);
  for(let i=.026;i<h;i+=.05)F.box(x-w/2,x+w/2,-.112,-.083,z+i,z+i+.023,zinc);
}
function brickEntrance(G,F){
  const P=F.at(19.1,-215.51,.25);
  flat(P,-1.681,1.687,-1.358,.052,.031,tiled(0xb3a38b));
  mat(P,-.471,.456,-.714,-.17,.031,enamel(0x706f65));
  for(const sign of [-1,1]){
    const x=sign*.873;
    P.box(x-.376,x+.375,-.186,.027,-.161,2.645,tiled(0xb09b7d));
    P.box(x-.388,x+.388,-.197,.029,-.19,.068,zinc);
  }
  P.box(-.502,.499,-.183,.034,2.192,2.669,tiled(0xbaad99));
  P.box(-1.277,1.28,-1.251,.027,2.619,2.778,gun);
  P.box(-1.29,1.297,-1.286,-1.224,2.617,2.814,nickel);
  spots(P,-1.1,1.1,-.637,2.605,2);
  P.box(.639,.843,-.255,-.164,.981,1.283,gun);
  P.plane(.658,.821,-.258,1.072,1.247,snow);
  P.plane(.589,.898,-.193,1.378,1.514,scarlet);
  downpipe(P,1.391,8.255,-.19);
  P.box(1.363,1.467,-.147,.016,.203,.355,steel);
  ramp(P,1.677,4.349,-1.392,.014,-.219,2);
  for(let i=0;i<3;i++)P.box(-1.693,1.686,-1.338+i*.035,-1.325+i*.035,.031,.039,gun);
  const L=F.at(4.4,-215.5);
  L.box(.052,11.647,-.115,.007,3.061,3.166,zinc);
  L.box(.052,11.647,-.268,.025,.135,.26,tiled(0xa49787));
  for(const x of [.153,11.577])downpipe(L,x,8.76,.141);
  vent(L,12.016,1.31,.485,.492);
  label({...G,F:P.at(-1.2,-.196)},"SE1",.02,1.499,.106,navy);
}
function courtDoor(G,F){
  const P=F.at(44.7,-154.398,.27,pi/2);
  sideDoor(G,P,1.199,2.2,"se4Pair",.499);
  P.box(-1.597,1.585,-1.526,.015,2.452,2.564,color(0x9c958b));
  P.box(-1.613,1.613,-1.542,-1.481,2.49,2.873,stone);
  P.box(-1.623,1.625,-1.555,-1.474,2.854,2.89,edge);
  spots(P,-1.257,1.257,-.89,2.44,2);
  flat(P,-1.467,1.464,-1.369,.057,.03,tiled(0xbdb4a4));
  mat(P,-.455,.458,-.821,-.198,.031,enamel(0x5a554b));
  for(const [x,z,w,h] of [[-1.569,.962,.466,.617],[-1.083,1.064,.319,.458],[1.127,.785,.414,.423]]){
    junction(P,x,z,w,h);
    P.tube([x,-.116,z],[x,-.116,z-.434],.016,steel);
    P.tube([x,-.116,z-.434],[x+.239,-.116,z-.434],.016,steel);
  }
  P.box(.665,1.292,-.067,.012,1.523,1.68,gun);
  P.plane(.689,1.272,-.071,1.543,1.664,snow);
  label({...G,F:P.at(0,-.069)},"SE4",.725,1.565,.074,navy);
  downpipe(P,1.765,4.278,-.293,.048);
  pylon(G,F.at(45.633,-152.448,0,pi/2),"SE4",.416,1.674);
  P.box(-1.862,6.99,-.066,.007,3.681,3.738,zinc);
  for(const x of [-1.877,2.329]){
    P.box(x-.08,x+.08,-.132,.004,2.672,2.92,steel);
    P.box(x-.053,x+.051,-.139,.011,2.634,2.721,lit);
  }
  // Horizontal bands and wall services on the low workshop return.
  const Y=F.at(15.1,-160.2);
  Y.box(.045,23.568,-.052,.008,.141,.243,edge);
  for(const x of [.416,7.863,15.82,23.026])downpipe(Y,x,12.226,.041,.05);
}
function darkDoor(G,F){
  F.box(-.889,.889,-.114,.003,-.052,2.453,stone);
  F.box(-.819,.819,-.137,-.099,0,2.324,gun);
  for(const sign of [-1,1]){
    const x=sign*.391;
    F.box(x-.384,x+.384,-.164,-.128,.043,2.017,navy);
    F.box(x-.379,x+.379,-.16,-.126,2.05,2.282,glass(0x687578));
    F.box(x-.357,x+.357,-.168,-.154,.129,.313,gun);
    for(let i=0;i<4;i++)F.plane(x-.332,x+.332,-.172,.148+i*.045,.166+i*.045,navy);
  }
  F.box(.039,.111,-.22,-.151,.947,1.046,nickel);
  F.plane(-.247,-.062,-.168,1.181,1.331,snow);
  F.box(-.352,.351,-.136,-.1,2.397,2.506,snow);
  label({...G,F:F.at(0,-.134)},"SE3",-.152,2.421,.064,navy);
}
function airUnit(F,x,y){
  F.box(x-.455,x+.456,y,y+.49,.132,1.681,stone);
  F.box(x-.428,x+.427,y-.028,y,.194,1.594,dark);
  for(let i=0;i<9;i++){
    const p=x-.421+i*.104;
    F.box(p,p+.014,y-.055,y-.026,.199,1.598,rust);
  }
  for(let i=0;i<14;i++)F.box(x-.424,x+.432,y-.063,y-.045,.219+i*.104,.233+i*.104,rust);
  for(const p of [x-.43,x+.39])F.box(p,p+.053,y-.07,y+.52,0,1.689,edge);
}

// A continuous raking parapet on either side of the first flight. Keep
// the actual riser profile in addStairs, including the landing thresholds.
function parapet(F,x,u,y,a,b,w,h){
  const G=F.at(x,y,a,u<x?pi:0),l=Math.abs(u-x),d=b-a;
  const length=Math.hypot(d,l);
  const A=[0,-w,0],B=[l,-w,d],C=[l,-w,d+h],D=[0,-w,h];
  const far=([x,y,z])=>[x,-y,z];
  G.face(A,B,C,D,[0,-1,0],stone);
  G.face(far(D),far(C),far(B),far(A),[0,1,0],render);
  G.face(D,C,far(C),far(D),[-d/length,0,l/length],edge);
  G.face(far(A),far(B),B,A,[d/length,0,-l/length],edge);
  G.face(A,D,far(D),far(A),[-1,0,0],stone);
  G.face(B,far(B),far(C),C,[1,0,0],stone);
}
// North elevation in sl3-1-1, sl3-3 and sl3-8. Coordinates are on
// the store grid looking south. Keep the openings in the original wall.
function northRender(F){
  const skin=color(0xd5cdc0),base=color(0xa59c90),frame=color(0xa39b8c);
  const J=F.at(0,-96.394,0,pi);
  const strip=(z,h,gaps)=>{
    let a=17.37;
    for(const [left,right] of gaps){
      J.plane(-left,-a,-.011,z,h,skin);
      a=right;
    }
    J.plane(-45.603,-a,-.011,z,h,skin);
  };
  strip(-.11,1.05,[[20.992,22.603],[35.292,36.91]]);
  strip(1.05,2.35,[[17.89,19.109],[20.992,22.603],[35.292,36.91]]);
  strip(2.35,2.75,[[17.89,19.109]]);
  strip(2.75,4.6,[]);
  strip(4.6,5.6,[[18.69,19.611],[32.284,33.308]]);
  strip(5.6,6.8,[[18.69,19.611],[22.887,24.71],[32.284,33.308],[37.89,39.11],[42.38,43.62]]);
  strip(6.8,7.3,[[22.887,24.71],[37.89,39.11],[42.38,43.62]]);
  strip(7.3,8.538,[]);
  for(const [left,right] of [[17.37,20.864],[22.742,35.219],[36.933,45.562]])
    J.plane(-right,-left,-.016,-.12,.095,base);
  // The low sash behind the rising wall is absent from the editor
  // outline. Model it on this face only, preserving the interior shell.
  for(const [a,b,z,h] of [[29.99,31.717,1.088,2.647],[22.88,24.715,5.572,7.301]]){
    J.box(-b,-a,-.068,-.004,z,h,frame);
    J.plane(-b+.045,-a-.045,-.069,z+.047,h-.043,glass(0x8d9083));
    J.box(-b-.026,-a+.026,-.133,-.055,z-.024,z+.032,zinc);
    J.box(-b,-a,-.096,-.061,z+1.017,z+1.053,nickel);
    const x=-(a+b)/2;
    J.box(x-.026,x+.026,-.091,-.062,z,h,nickel);
    for(let i=0;i<12;i++)J.plane(-b+.061,-a-.061,-.071,z+.109+.122*i,z+.12+.122*i,frame);
  }
  // Lintel, railing and the condenser on the small west balcony.
  for(const x of [17.943,20.373]){
    F.tube([x,-95.437,4.59],[x,-95.437,5.634],.034,zinc,null,6);
    F.tube([x,-95.437,5.632],[x,-96.371,5.632],.03,steel,null,6);
    F.tube([x,-95.438,4.329],[x,-96.378,3.824],.032,zinc,null,6);
  }
  F.tube([17.944,-95.434,5.628],[20.377,-95.434,5.628],.031,steel,null,6);
  for(let i=1;i<15;i++){
    const x=17.946+.162*i;
    F.box(x-.011,x+.011,-95.459,-95.423,4.558,5.635,zinc);
  }
  F.box(19.322,20.278,-96.042,-95.617,4.629,5.313,base);
  F.box(19.422,20.179,-95.622,-95.592,4.7,5.239,dark);
  F.box(18.716,19.587,-96.413,-96.296,6.997,7.174,gun);
  F.box(18.82,19.485,-96.301,-96.211,7.016,7.126,lit);
}

function returnCore(F){
  // The door under the upper landing is visible beside the first
  // tread in sl3-2-1. A cast concrete return closes the high side of
  // the inner run so there is no open slot above the first flight.
  const J=F.at(31.737,-95.731,0,pi/2);
  J.box(-.622,.63,-.029,.092,-.06,4.323,stone);
  J.box(-.476,.434,-.054,-.011,-.031,2.27,gun);
  J.box(-.426,.382,-.073,-.052,.061,1.942,enamel(0x555554));
  J.plane(-.411,.371,-.079,1.976,2.206,glass(0x514b3f));
  J.tube([-.337,-.081,.925],[-.337,-.164,.925],.033,zinc,nickel);
  J.box(-.565,-.505,-.067,-.023,1.239,1.333,gun);
  J.box(-.565,-.505,-.069,-.061,1.298,1.332,lit);
  F.box(31.464,31.761,-96.339,-95.066,2.316,4.369,render);
  // Integral shuttered wall under the inner flight, with its lower edge
  // following the first flight so its underside stays open by the fan.
  const Y=-95.079;
  F.face([28.071,Y,1.538],[28.071,Y,3.449],[31.58,Y,5.579],[31.58,Y,.107],[0,1,0],render);
  F.box(27.51,31.604,-95.216,-95.068,3.421,4.333,render);
  F.box(27.51,31.61,-95.151,-95.039,4.296,4.316,edge);
  F.box(26.013,26.13,-95.253,-95.074,2.13,3.366,stone);
  F.box(27.653,27.831,-95.129,-94.993,3.047,3.752,white);
  F.box(27.676,27.8,-95.006,-94.973,3.075,3.724,lit);
  F.box(27.599,28.489,-95.084,-95.048,2.524,2.711,enamel(0xc27b48));
  // A cone and the pipes directly under the landing, behind its edge.
  F.box(26.271,26.678,-95.235,-94.861,-.031,.043,dark);
  F.turn(26.47,-95.035,[[.039,.151,rust],[.663,.041,color(0xb94a23)],[.709,.024,rust]],8,rust);
}

function concreteStair(G,F,complete){
  northRender(F);
  for(const x of [21.8,36.101])darkDoor(G,F.at(x,-96.396,.048,pi));
  const N=F.at(31.47,-96.394,0,pi);
  for(const x of [-12.637,14.077])downpipe(N,x,8.778,.028,.043);
  for(const x of [-13.98,-10.177,-3.36,2.68,9.56])N.box(x,x+.024,-.032,-.018,.15,8.538,edge);
  for(const z of [.176,4.336,8.412])N.box(-14.115,14.098,-.046,-.004,z,z+.044,edge);
  vent(N,-7.114,1.674,.531,.295);
  vent(N,3.856,1.098,.781,.604);
  for(const x of [-5.786,8.273])N.box(x-.061,x+.061,-.105,.015,1.983,2.421,lit);
  if(!complete)return;
  parapet(F,31.607,26.037,-94.045,-.257,1.996,.079,1.391);
  parapet(F,31.607,26.037,-95.163,-.257,1.996,.079,.529);
  parapet(F,26.046,31.573,-95.16,1.989,4.295,.078,1.388);
  // The visible chiller below the intermediate landing, pipes and hood.
  airUnit(N,6.161,-1.57);
  for(let j=0;j<3;j++){
    const y=-1.157+j*.089;
    N.tube([3.641,y,.166],[5.744,y,.166],.027,zinc);
  }
  F.box(24.49,24.693,-96.37,-94.02,-.052,2.04,stone);
  returnCore(F);
  F.box(31.662,32.394,-95.08,-94.982,2.427,4.3,stone);
  F.box(27.503,33.663,-94.9,-94.113,4.291,4.591,stone);
  F.box(27.473,33.698,-94.226,-93.99,5.782,5.853,edge);
  F.box(24.476,26.112,-94.232,-93.987,3.397,3.448,edge);
  // Return the white render around the exposed edges of both landings,
  // including the soffit. The earlier generic stone guard was tiled.
  F.box(27.488,33.712,-94.226,-93.98,4.277,5.811,render);
  F.box(24.471,26.108,-94.222,-93.977,1.988,3.402,render);
  F.box(33.495,33.717,-96.405,-94.119,4.289,5.807,render);
  F.box(31.537,31.709,-95.138,-94.183,4.297,5.719,stone);
  for(const x of [27.532,31.818])F.box(x,x+.018,-94.004,-93.971,4.322,5.806,edge);
  F.box(27.513,33.671,-94.037,-93.974,4.509,4.528,edge);
  F.box(24.472,26.031,-94.226,-93.965,3.386,3.427,edge);
  pylon(G,F.at(32.019,-93.812,.03,pi/2),"SE3",.276,1.495);
}
function whiteStair(G,F,complete){
  const Y=F.at(-7.951,-107.602);
  for(const h of [.22,4.47]){
    sideDoor(G,Y.at(0,0,h),1.593,2.2,"se5Pair",.5);
    Y.box(-.85,.846,-.095,.01,h+2.199,h+2.737,glass(0x7c776a));
    Y.box(-.866,.855,-.118,-.031,h+2.678,h+2.744,steel);
    for(const x of [-.843,0,.844])Y.box(x-.027,x+.027,-.113,-.036,h+2.194,h+2.689,nickel);
    Y.box(-.592,.592,-.68,-.532,h+2.816,h+2.944,gun);
    Y.box(-.551,.553,-.689,-.537,h+2.788,h+2.816,lit);
    Y.box(-.91,.911,-.932,-.079,h+2.94,h+3.038,render);
  }
  Y.box(-.954,-.848,-.983,.02,-.03,8.22,white);
  Y.box(.849,.964,-.989,.016,-.03,8.22,white);
  const front=F.at(-17.838,-108.609);
  for(const x of [.301,4.006,8.47,11.234,15.591,19.31]){
    front.box(x-.111,x+.123,-.138,.004,.054,8.688,white);
  }
  for(const z of [.296,4.381,8.243])front.box(.034,19.602,-.112,.008,z,z+.188,render);
  for(const x of [4.217,11.64,18.903])downpipe(front,x,8.791);
  for(const z of [4.024,4.108])front.tube([11.403,-.201,z],[19.605,-.201,z],.018,steel);
  if(!complete)return;
  // The underside and both rails have the same short level break as the
  // walking profile. The slats step back with the concrete edge above them.
  const {foot,mid,resume,top,lower,upper}=labFiveFlight;
  const bottom=.174,middle=bottom+(4.47-bottom)*lower/(lower+upper);
  const turns=[[foot,bottom],[mid,middle],[resume,middle],[top,4.47]];
  // sl5-1: a separate shallow plinth and sign at the lower end.
  F.box(-.422,1.481,-109.766,-108.604,-.03,.166,stone);
  F.box(-.422,1.477,-109.759,-109.697,.16,.181,edge);
  F.box(-.403,1.422,-109.689,-108.672,.167,.171,color(0x978d82));
  pylon(G,F.at(1.68,-109.033,.085),"SE5",.297,1.57);
  // Continuous dark backing behind the separated timber blades. Follow
  // the side beam in three sections, without protruding at the break.
  const backing=color(0x201c1b);
  for(let i=1;i<turns.length;i++){
    const [x,z]=turns[i-1],[u,h]=turns[i],y=-109.803;
    F.face([u,y,-.04],[x,y,-.04],[x,y,z-.183],[u,y,h-.183],[0,-1,0],backing);
  }
  const steelEdge=color(0xaaa49b), rail=color(0xc8c3bb);
  const iFace=-109.812;
  for(let j=1;j<turns.length;j++){
    const [x,z]=turns[j-1],[u,h]=turns[j];
    const n=Math.ceil((x-u)/.119);
    parapet(F,x,u,iFace,z-.345,h-.345,.077,.37);
    F.tube([x,iFace,z+.982],[u,iFace,h+.982],.032,rail,white,6);
    F.tube([x,iFace,z+.129],[u,iFace,h+.129],.014,steelEdge,null,5);
    for(let k=0;k<n;k++){
      const f=k/n,s=x+(u-x)*f,v=z+(h-z)*f,rad=k===0||k===Math.floor(n/2)?.024:.012;
      F.box(s-rad,s+rad,iFace-.018,iFace+.018,v+.018,v+.976,rail);
    }
  }
  // Thirty or so horizontal blades can be followed on sl5-1. The last
  // two at the toe are partly behind a kerb. Inclined return in shadow.
  for(let i=0;i<32;i++){
    const h=.067+.125*i, y=h+.434;
    const x=y<middle ? foot+(mid-foot)*(y-bottom)/(middle-bottom)
      : resume+(top-resume)*(y-middle)/(4.47-middle);
    if(x<=top)break;
    F.box(top,x,-109.851,-109.763,h,h+.089,color(i%3?0x382f2d:0x413634));
    F.box(top,x,-109.872,-109.826,h+.084,h+.104,color(0x554942));
  }
  // Handrail, return, ladder, and wall lighting. The two paired windows
  // and the doors behind the landing remain part of the original shell.
  F.box(top-.023,top+.023,iFace-.021,iFace+.021,4.464,5.472,rail);
  F.box(foot-.085,foot+.086,iFace-.094,iFace+.08,-.02,.268,stone);
  for(let i=0;i<=26;i++){
    const x=-9.863+.132*i;
    F.box(x-.011,x+.011,-110.218,-110.182,4.473,5.497,rail);
  }
  F.box(-9.924,top,-110.235,-110.202,4.098,4.455,render);
  F.box(-9.947,top,-110.238,-110.09,4.435,4.483,steelEdge);
  for(const x of [-8.997,-8.554]){
    F.box(x-.021,x+.021,-110.421,-110.369,4.168,9.515,steel);
    for(const z of [4.321,5.311])F.box(x-.022,x+.022,-110.386,-110.161,z,z+.056,zinc);
    F.tube([x,-110.395,9.511],[x,-108.413,9.511],.021,zinc,null,5);
    F.tube([x,-108.406,9.511],[x,-108.406,8.723],.021,zinc,null,5);
  }
  for(let i=0;i<17;i++){
    const z=4.527+.292*i;
    F.tube([-8.997,-110.406,z],[-8.554,-110.406,z],.015,steel,null,5);
  }
  F.box(-6.816,-6.56,-109.247,-108.781,7.586,7.673,zinc);
  F.tube([-6.68,-109.24,7.637],[-6.68,-109.37,7.486],.123,steel,lit,9);
  for(const h of [1.181,5.428]){
    F.box(-.045,1.438,-108.797,-108.575,h,h+.062,steel);
    F.box(.674,.725,-108.714,-108.558,h,h+1.635,gun);
  }
  for(const z of [2.877,7.211]){
    F.box(-8.791,-7.138,-108.602,-107.947,z,z+.027,color(0x746f66));
  }
}
function fiveFront(G,F){
  const E=F.at(102.599,-234.404,0,pi/2);
  E.box(-2.172,2.172,-1.427,.075,2.961,3.104,gun);
  spots(E,-2.151,2.151,-.819,2.953,4);
  E.box(-2.212,2.207,-1.445,-1.393,3.148,4.248,tiled(0xbcb5a8));
  label({...G,F:E.at(0,-1.445)},"S5",-.282,3.51,.356,navy);
  for(const x of [-1.181,1.184]){
    E.box(x-.085,x+.081,-.069,1.203,-.079,2.734,tiled(0xb0a797));
    E.box(x-.086,x+.087,-.077,1.205,-.075,.175,gun);
  }
  E.box(-1.142,1.148,-.096,1.216,2.563,2.798,gun);
  E.box(-1.079,1.078,1.101,1.159,2.258,2.525,zinc);
  for(const x of [-1,0,1])E.box(x-.029,x+.028,1.084,1.199,.007,2.321,nickel);
  for(const x of [-.089,.089])E.box(x-.016,x+.017,1.024,1.091,.743,1.307,steel);
  for(const x of [-5.674,7.734])downpipe(E,x,16.925,-.336,.056);
}
export function labFront(G,F,f){
  switch(f.southDistrict){
    case "se1":return brickEntrance(G,F);
    case "se4":return courtDoor(G,F);
    case "se3":return concreteStair(G,F,f.surveyStair);
    case "se5":return whiteStair(G,F,f.surveyStair);
    case "s5":return fiveFront(G,F);
  }
}
