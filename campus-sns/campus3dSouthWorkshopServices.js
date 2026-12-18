// South side of the two overhead doors. Column numbers increase
// towards the south. IMG_1138 13.41, 14.72, 16.88, 19.66, 22.53, 28.33.
import { storeColor } from "./campus3dSouthStoreMaterials.js";
import { posts,columnHalf,southMachines,hallFace } from "./campus3dSouthWorkshopPlan.js";
import { southPipe } from "./campus3dSouthPipe.js";

const cement=v=>storeColor(v,124),metal=v=>storeColor(v,125),paint=v=>storeColor(v,126);
const wall=cement(0xe0ddd2),panel=cement(0xf2eee3),foot=cement(0xbebcb0);
const white=metal(0xe2dfd5),zinc=metal(0xa7a79f),sash=metal(0xd0cfc4),iron=paint(0x837e76);
const edge=paint(0x514f4a),ink=paint(0x302d2b),enamel=paint(0xe3e1d4),cream=paint(0xc6c5ab);
const glass=metal(0x646d90),frost=metal(0x868ea7),cap=paint(0x57544e),red=paint(0xa54529);

export function condenserFan(A,z,r){
  A.tube([0,-.519,z],[0,-.539,z],r,edge,cap,16);
  for(let j=0;j<7;j++){
    const a=j*2*Math.PI/7;
    const at=(q,u)=>[q*Math.cos(a+u),-.541,z+q*Math.sin(a+u)];
    A.face(at(.061,.0),at(r*.922,.224),at(r*.889,.663),at(.071,.71),[0,-1,0],iron);
  }
  for(let j=0;j<16;j++){
    const v=(j-7.5)*r/8,b=Math.sqrt(r*r-v*v);
    A.plane(v-.004,v+.004,-.546,z-b,z+b,sash);
    A.plane(-b,b,-.547,z+v-.003,z+v+.003,cream);
  }
  A.tube([0,-.547,z],[0,-.556,z],.045,sash,enamel,8);
}

export function condenser(E,i){
  const [t,w,h,z,front]=southMachines[i],r=w/2,A=E.at(t,hallFace+.532-front,z);
  A.box(-r,r,-.508,-.063,.017,h,cream);
  A.box(-r+.004,r-.002,-.521,-.501,.008,h-.014,sash);
  A.box(-r+.009,r-.007,-.506,-.061,h-.014,h+.003,white);
  A.box(.187,r-.008,-.532,-.511,.019,h-.018,cream);
  A.plane(.213,.37,-.534,h-.152,h-.083,enamel);
  A.plane(.232,.279,-.536,h-.141,h-.11,iron);
  A.plane(.262,.337,-.536,h*.5,h*.5+.017,edge);
  for(const k of [-r+.078,r-.162]){
    A.box(k,k+.091,-.468,-.073,-.047,.031,iron);
    A.box(k+.011,k+.078,-.427,.042,-.084,-.046,zinc);
    A.box(k+.012,k+.067,-.057,.009,-.135,-.007,edge);
  }
  const rotors=h>1.1?[h*.266,h*.742]:[h*.5];
  const radius=h>1.1 ? .27 : .236;
  for(const u of rotors)condenserFan(A.at(-r+.043+radius,0),u,radius);
  for(let k=0;k<8;k++)A.box(-r-.004,-r+.002,-.387,-.147,.113+k*.053,.119+k*.053,iron);
  const low=.111-z,branch=r+.089;
  southPipe(A,[[r-.04,-.278,.157],[branch,-.28,.157],[branch,-.14,.157],[branch,-.14,low],[branch+.406,-.14,low]],.022,zinc,.065,6);
  if(i===4){
    const u=posts[7]-t+.41;
    southPipe(A,[[r,-.237,.174],[r+.115,-.24,.174],[r+.115,-.24,low],[u,-.24,low],[u,-.19,2.689-z],[u,.031,2.689-z]],.032,white,.093,7);
  }
}

// Frosted utility windows have a sliding sash, inset from the concrete.
// The narrow opaque panel is at the outer end of the upper register.
function lights(A,i,l,r,top){
  const z=top?2.436:.538,h=top?3.928:2.056;
  const infill=top && i!==3;
  const a=l+(infill&&i>5 ? .833 : .026),b=r-(infill&&i<5 ? .791 : .026);
  const lines=i===3?3:4;
  for(const u of [l,r-.038])A.box(u,u+.038,-.054,.123,z,h,sash);
  if(a>l+.05)A.box(l+.035,a,-.025,.111,z,h,enamel);
  if(b<r-.05)A.box(b,r-.031,-.025,.108,z,h,enamel);
  A.box(l,r,-.045,.105,h-.044,h,sash);
  A.box(l,r,-.059,.122,z,z+.054,white);
  for(let k=0;k<lines;k++){
    const u=a+(b-a)*k/lines,v=a+(b-a)*(k+1)/lines;
    const d=k%2===0?-.043:-.002;
    const translucent=top&&i!==3;
    A.box(u,v,d+.026,.089,z+.044,h-.032,translucent?glass:frost);
    A.plane(u+.021,v-.017,.092,z+.045,h-.035,iron);
    for(const x of [u,v-.032])A.box(x,x+.032,d,d+.077,z+.028,h-.021,sash);
    A.box(u,v,d-.002,d+.049,z+.054,z+.083,white);
    A.box(u,v,d,d+.05,h-.079,h-.041,sash);
    A.plane(u+.028,u+.037,d-.003,z+.08,h-.079,edge);
    A.plane(u+.035,v-.036,d-.004,h-.094,h-.082,ink);
  }
}

function gate(A,l,r){
  const x=(l+r)*.5;
  A.box(l,r,-.014,.127,.002,3.931,wall);
  A.box(x-1.258,x+1.258,-.081,-.007,.013,2.248,white);
  for(const side of [-1,1]){
    const a=x+side*.591;
    A.box(a-.588,a+.588,-.096,-.077,.027,2.177,enamel);
    A.box(a-.283,a+.283,-.113,-.094,1.123,1.932,sash);
    A.plane(a-.257,a+.257,-.115,1.157,1.896,glass);
    A.plane(a-.581,a+.585,-.098,.056,.082,iron);
    for(const v of [.172,.889,1.843])
      A.box(x+side*1.18-.013,x+side*1.18+.013,-.121,-.095,v,v+.132,edge);
  }
  A.box(x+.044,x+.081,-.172,-.094,.942,.979,edge);
  A.box(x+.044,x+.211,-.183,-.168,.957,.978,zinc);
  A.box(x-.781,x+.39,-.065,-.012,2.456,3.9,edge);
  for(let k=0;k<34;k++){
    const z=2.473+.0415*k;
    A.box(x-.766,x+.375,-.092,-.065,z,z+.022,zinc);
  }
  for(let k=0;k<2;k++){
    const u=x+.42+k*.656;
    A.box(u,u+.667,-.078,-.011,2.455,3.907,sash);
    A.plane(u+.041,u+.618,-.081,2.502,3.859,glass);
  }
  A.box(x+1.338,x+1.437,-.022,.011,.644,1.459,paint(0xd4b353));
}

function extractor(A){
  // Deeper than the AC units, at the top of the frosted service bay.
  const P=A.at(-184.368,0,2.203);
  for(const z of [1.631,1.381]){
    P.box(-.342,.346,-.47,.042,z-1.775,z-1.602,zinc);
    P.tube([0,-.078,z-1.619],[0,-.08,z-1.449],.188,sash,null,8);
  }
  P.box(-.523,.529,-.531,-.267,.339,1.233,zinc);
  P.box(-.522,.529,-.544,-.529,.347,.386,edge);
  for(const u of [-.357,.326]){
    P.box(u,u+.047,-1.03,.003,.196,.239,iron);
    P.tube([u,-.881,.186],[u,-.073,-.193],.027,edge,null,5);
  }
  P.box(-.925,-.045,-1.06,-.525,.362,.795,zinc);
  P.box(-.896,-.079,-1.094,-1.059,.391,.762,ink);
  P.box(-.917,-.052,-1.184,-.538,.791,.826,sash);
  P.tube([-.078,-.784,.61],[.303,-.784,.61],.202,edge,cap,12);
  for(let i=0;i<5;i++){
    const x=.031+i*.046;
    P.tube([x,-.784,.61],[x+.016,-.784,.61],.218,iron,null,10);
  }
  southPipe(P,[[-.846,-.458,.611],[-1.017,-.671,.611],[-1.017,-.671,-.436],[-1.017,.063,-.436]],.108,zinc,.148,9);
  southPipe(P,[[.351,-.11,2.45],[.351,-.11,.093],[-.164,-.11,.093],[-.164,-.113,-.556]],.023,ink,.086,6);
}

function conduits(A){
  const flue=posts[3]-.056;
  southPipe(A,[[flue-.767,.105,3.554],[flue-.767,-.526,3.554],
    [flue,-.526,3.554],[flue,-1.141,3.554],[flue,-1.141,11.965],[flue,-.251,11.965]],.151,zinc,.193,12);
  for(const z of [3.779,4.164,6.421,8.657,11.807])
    A.turn(flue,-1.141,[[z-.007,.158],[z+.021,.161,white],[z+.033,.158,iron]],12);
  for(const z of [5.307,8.994,11.955])
    A.box(flue-.066,flue+.067,-1.144,-.833,z,z+.083,edge);
  const x=posts[6];
  southPipe(A,[[x+.677,.043,3.298],[x+.677,-.528,3.298],[x,-.528,3.298],
    [x,-.528,4.252],[-201.934,-.528,4.252],[-201.934,-1.16,4.252],
    [-201.934,-1.16,11.966],[-201.934,-.15,11.966]],.159,sash,.21,11);
  southPipe(A,[[x+.502,.067,3.008],[x+.502,-.432,3.008],[x-.224,-.432,3.008],[x-.224,-.432,4.586]],.066,zinc,.093,9);
  for(const j of [3,4,6,7]){
    const u=posts[j]+.243;
    A.tube([u,-.32,.123],[u,-.32,4.561],.014,zinc,null,6);
    for(const z of [.483,1.773,3.261,4.276])A.box(u-.029,u+.027,-.34,-.285,z,z+.044,white);
  }
  for(const x of [posts[5],posts[6]]){
    A.box(x-.142,x+.128,-.372,-.276,2.315,3.046,edge);
    A.box(x-.125,x+.111,-.422,-.368,2.325,3.024,enamel);
  }
  // Small hood between the last pair of sliding windows at 22.53 s.
  A.box(-203.951,-203.431,-.313,-.021,3.364,3.598,iron);
  A.box(-203.973,-203.42,-.331,-.007,3.582,3.621,sash);
  A.plane(-203.924,-203.461,-.315,3.375,3.41,edge);
}

export function offices(A){
  for(let i=3;i<8;i++){
    const l=posts[i+1]+columnHalf,r=posts[i]-columnHalf;
    A.box(l,r,.001,.171,3.912,4.562,wall);
    if(i===5)gate(A,l,r);
    else{
      A.box(l,r,.002,.19,-.037,.551,wall);
      A.box(l,r,-.018,.19,2.031,2.447,wall);
      lights(A,i,l,r,true);
      lights(A,i,l,r,false);
    }
    A.box(l-.023,r+.023,-.103,.074,2.322,2.416,panel);
    A.box(l-.023,r+.023,-.076,.009,2.29,2.325,foot);
    A.box(l,r,-.448,.031,-.121,.108,foot);
  }
  A.box(-205.202,posts[8]-columnHalf,-.007,.148,-.038,4.56,wall);
  extractor(A);
  conduits(A);
  const B=A.at(posts[4]+.157,-.215,.574);
  B.box(-.31,.31,-.231,.018,0,.852,red);
  B.plane(-.29,.287,-.235,.018,.838,paint(0xad4a31));
  for(const x of [-.164,0,.164]){
    B.plane(x-.036,x+.03,-.239,.541,.556,enamel);
    B.plane(x-.016,x+.011,-.239,.516,.597,enamel);
  }
  B.box(-.142,.117,-.152,-.064,-.504,.042,edge);
  B.box(-.231,-.201,-.251,-.238,.316,.367,ink);
  B.box(-.21,.243,-.241,-.222,.835,.859,iron);
}

export function brow(A,f,i){
  const a=i?-205.185:-206.524,b=-170.219,z=f.base,h=f.height;
  // Folded edge and a thin drip line at each floor slab, with a
  // recess above. Keep the two existing rows of 13 upper openings.
  A.box(a,b,-.957,.173,z,z+.224,wall);
  A.box(a,b,-.953,-.793,z+.202,h,wall);
  A.box(a,b,-.961,-.789,h-.021,h+.013,panel);
  A.box(a,b,-.959,-.775,z-.004,z+.016,panel);
  A.box(a,b,-.963,-.959,z+.21,z+.221,iron);
  for(let t=posts[0];t>a;t-=2.119)A.plane(t-.004,t+.004,-.965,z+.008,z+.219,iron);
  if(i===2)return;
  for(let k=0;k<9;k++){
    const t=posts[k];
    A.box(t-.309,t+.309,-.506,.019,z+.221,i===0?8.4:11.833,foot);
    for(const sign of [-1,1]){
      if(k<2 || (k===8&&sign<0) || (k===2&&sign>0))continue;
      const x=t+.937*sign;
      A.box(x-.144,x+.146,-.219,.103,h+1.238,h+1.509,edge);
      A.box(x-.139,x+.141,-.231,-.037,h+1.307,h+1.516,cap);
      A.box(x-.129,x+.128,-.227,-.006,h+1.226,h+1.241,ink);
    }
  }
  if(i===0){
    for(const y of [-.732,-.699])
      A.tube([-204.801,y,z-.04],[-170.269,y,z-.04],.009,iron,null,6);
    for(let t=-204.52;t<-170.417;t+=1.0595)A.box(t-.017,t+.016,-.759,-.667,z-.054,z+.01,zinc);
  }
}
