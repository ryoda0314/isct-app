// West 4 and 7 entrance halls at the bridge level. The furniture is
// attached to the floor, so it streams with the walls and moves with
// them when the user changes floors. See west-district.md.
import { objectFrame } from "./campus3dJoinery.js";
import { axis, lobbyEntry } from "./campus3dWestBridgePlan.js";
import { inscription } from "./campus3dWestEight.js";
import { POLISHED_STEEL } from "./campus3dSunMaterials.js";

const light=[1,.97,.911,.5],lens=[.817,.787,.621,1];
const dark=[.199,.202,.204,1],frame=[.372,.36,.312,1],birch=[.778,.63,.476,1];
const stainless=[.674,.667,.622,POLISHED_STEEL],steel=[.411,.412,.403,POLISHED_STEEL];
const warm=[.827,.766,.648,1],chalk=[.929,.921,.866,1],white=[.964,.951,.926,1];
const wall=[.833,.807,.744,1],base=[.436,.416,.369,1],stone=[.749,.721,.671,1];
const teal=[.166,.32,.278,1],blue=[.227,.324,.414,1],red=[.715,.197,.169,1];
const yellow=[.889,.686,.299,1],high=[.943,.774,.387,1];

function floor(F,x0,x1,y0,y1,color,pitch){
  F.box(x0,x1,y0,y1,-.014,.008,color);
  const line=color.map((v,k)=>k===3?v:v*.80);
  const side=(low,high,fn)=>{
    const n=Math.round((high-low)/pitch);
    for(let i=1;i<n;i++)fn(low+(high-low)*i/n);
  };
  side(y0,y1,y=>F.box(x0,x1,y-.003,y+.003,.008,.011,line));
  side(x0,x1,x=>F.box(x-.003,x+.003,y0,y1,.008,.011,line));
}
function flood(F,x,y,z){
  F.box(x-.134,x+.134,y-.732,y+.732,z-.054,z+.014,stainless);
  F.box(x-.112,x+.112,y-.713,y+.713,z-.083,z-.047,light);
  F.box(x-.007,x+.007,y-.72,y+.72,z-.087,z-.077,lens);
}
function guidance(F,n){
  // The indoor end is inferred from the turn visible behind the sash.
  for(let i=0;i<n;i++){
    const y=.066+i*.3;
    F.box(-.147,.147,y,y+.295,.009,.019,yellow);
    for(let j=-.093;j<.12;j+=.062)F.box(j-.011,j+.011,y+.016,y+.278,.018,.024,high);
  }
  const y=.066+n*.3;
  for(let i=0;i<3;i++){
    const x=-.443+i*.3;
    F.box(x,x+.294,y,y+.294,.009,.019,yellow);
    for(let j=0;j<5;j++)for(let k=0;k<5;k++){
      const a=x+.033+j*.057,b=y+.032+k*.057;
      F.tube([a,b,.016],[a,b,.024],.0135,yellow,high,5);
    }
  }
}
function bulletin(B,w,label){
  B.box(-w/2,w/2,-.069,.029,.713,2.032,stainless);
  B.plane(-w/2+.038,w/2-.038,-.074,.749,1.995,teal);
  B.box(-w/2,w/2,-.115,-.047,.709,.733,steel);
  const step=(w-.145)/5;
  for(let i=0;i<5;i++)for(let j=0;j<2;j++){
    if(i===3 && j===0)continue;
    const l=step*(i-2.5)+.023,z=.823+j*.506+.009*(i%3),r=l+step-.047;
    B.plane(l,r,-.079,z,z+.428,[chalk,stone,warm,white][(i*3+j)%4]);
    B.plane(l+.022,r-.022,-.084,z+.33,z+.372,[blue,red,frame][(i+j)%3]);
    for(let k=0;k<4;k++)B.plane(l+.027,r-.028-.02*(k%2),-.084,z+.097+k*.044,z+.113+k*.044,frame);
  }
  B.box(-w/2,w/2,-.072,.031,2.047,2.232,frame);
  inscription(B,label,0,-.084,2.097,.089,white,w-.19);
}
function casing(B,l,r,h=2.142){
  B.box(l-.064,r+.064,-.076,.049,h-.016,h+.068,base);
  for(const x of [l,r]){
    B.box(x-.049,x+.049,-.067,.047,.013,h+.035,base);
    B.box(x-.032,x+.032,-.074,-.061,.021,h+.014,stainless);
  }
}
function skirting(B,a,b){
  B.box(a,b,-.047,.049,.018,.132,base);
  B.box(a,b,-.05,.039,.132,.15,stainless);
}

function westFour(F,open){
  // w4ent1-3.jpg: counter on the left, bulletin board behind it,
  // glazed gate, warm landing and a straight view to the return stair.
  floor(F,-1.618,2.122,.122,7.83,[.763,.704,.603,1],.483);
  F.box(-1.034,1.034,.137,1.031,.01,.022,[.354,.321,.281,1]);
  for(let i=0;i<27;i++)F.box(-1.027,1.027,.162+i*.032,.17+i*.032,.022,.025,frame);
  const L=F.at(-1.612,0,0,Math.PI/2),R=F.at(2.133,0,0,-Math.PI/2);
  skirting(L,0,5.616);
  skirting(R,-.161,0);skirting(R,-3.934,-1.348);skirting(R,-10.529,-7.12);
  casing(R,-1.33,-.245);
  // Low bank of pigeonholes. Occluded row and column counts are
  // estimates. The backs and slots have different depths.
  const mail=L.at(1.147,0);
  mail.box(-.888,.89,-.356,.037,.028,1.473,frame);
  for(let i=0;i<5;i++)for(let j=0;j<8;j++){
    const x=-.864+.347*i,z=.173+.157*j;
    mail.plane(x,x+.329,-.363,z,z+.147,[.668,.557,.401,1]);
    mail.plane(x+.018,x+.307,-.371,z+.085,z+.117,dark);
    mail.plane(x+.038,x+.198,-.367,z+.022,z+.062,chalk);
    mail.box(x+.261,x+.302,-.389,-.364,z+.027,z+.057,steel);
  }
  mail.box(-.918,.909,-.396,.019,1.47,1.533,birch);
  bulletin(L.at(3.668,0),2.43,"西４号館");
  // Red glass decal is on the outer door. The interior cabinet
  // represented by the red plan marker is inferred.
  const cabinet=L.at(1.047,0,.945);
  cabinet.box(-.216,.215,-.212,.008,.673,1.244,white);
  cabinet.plane(-.183,.183,-.218,.719,1.209,red);
  cabinet.plane(-.12,.122,-.227,.767,1.023,[.313,.269,.18,1]);
  inscription(cabinet,"AED",0,-.228,1.06,.093,white,.305);
  const stand=F.at(1.51,1.557);
  stand.box(-.179,.18,-.138,.15,0,.048,base);
  stand.box(-.131,.13,-.103,.112,.047,.739,[.115,.299,.514,1]);
  stand.plane(-.086,.084,-.109,.599,.692,white);
  stand.box(-.137,.14,-.099,.118,.741,.807,stainless);
  stand.box(-.048,.048,-.045,.071,.804,1.027,chalk);
  stand.tube([0,0,1.025],[0,0,1.08],.02,stainless);
  stand.box(-.014,.017,-.078,.01,1.067,1.086,white);
  // Nine approximately 31 cm treads per half flight in the floor plan.
  // Keep the upper flight clear of the lower walking headroom.
  const railX=.354;
  F.tube([railX,7.54,.819],[railX,7.672,.938],.031,steel);
  F.tube([railX,7.672,.938],[railX,7.923,.938],.031,steel);
  F.tube([railX,7.924,.938],[railX,10.706,2.599],.031,steel);
  for(let j=0;j<9;j++){
    const y=7.903+j*2.8/9,z=(j+1)*1.68/9;
    F.box(.414,2.037,y-.015,y+.013,z-.041,z+.004,[.449,.367,.279,1]);
    F.box(.417,2.042,y+.013,y+.038,z,z+.005,stainless);
    F.tube([railX,y,z-.203],[railX,y,z+.757],j%4===0?.024:.011,stainless);
  }
  // Open return flight. Keep the two edges free of transoms and
  // door hardware, including when seen from below.
  F.box(-1.431,.25,7.836,7.869,-.023,.021,steel);
  // Looking towards the lift across the adjacent doorway.
  const hall=F.at(-2.647,6.912);
  hall.box(-.827,.829,-.04,.035,2.242,2.482,dark);
  inscription(hall,"3F",0,-.049,2.286,.119,white,.72);
  if(!open){
    for(const y of [1.173,3.55,6.22])flood(F,.042,y,2.927);
    for(let j=0;j<9;j++)F.box(-1.65,2.16,.37+j*.916,.384+j*.916,2.935,2.952,stone);
  }
}

function westSeven(F,open){
  // w7ent1-2: tactile guide continues beyond the two hinged leaves.
  floor(F,-2.418,2.401,.147,5.441,[.677,.636,.587,1],.378);
  const left=F.at(-2.413,0,0,Math.PI/2),right=F.at(2.487,0,0,-Math.PI/2);
  skirting(left,0,2.784);skirting(left,3.96,11.01);
  skirting(right,-2.012,0);skirting(right,-5.396,-3.333);
  casing(left,2.914,3.916);casing(right,-3.272,-2.228);
  bulletin(right.at(-1.05,0),1.895,"西７号館");
  // Steel storage cabinet behind the left sidelight, as visible in
  // the doorway photo. The shallow rack on the right is approximate.
  const C=left.at(1.069,0);
  C.box(-.781,.752,-.434,.01,0,2.086,[.663,.642,.572,1]);
  for(let i=0;i<3;i++){
    const x=-.762+i*.504;
    C.plane(x,x+.492,-.442,.091,2.053,wall);
    C.box(x+.409,x+.448,-.471,-.443,1.039,1.165,steel);
    for(let j=0;j<4;j++)C.plane(x+.152,x+.359,-.45,.226+j*.033,.244+j*.033,base);
  }
  guidance(F,14);
  F.box(-1.341,-.15,4.709,6.892,.009,.019,[.676,.636,.584,1]);
  const wallEnd=F.at(.148,5.401);
  wallEnd.box(-.079,.078,-.02,.083,-.015,open?1.37:3.33,stone);
  if(!open){
    const hall=F.at(1.193,5.307);
    hall.box(-.819,.814,-.052,.009,1.93,2.282,blue);
    inscription(hall,"3F",-.47,-.058,2.019,.159,white,.541);
    hall.plane(-.062,.584,-.058,2.069,2.119,white);
    for(const sign of [-1,1]){
      const p=(x,z)=>[x,-.063,2.094+z*sign];
      hall.face(p(-.14,0),p(-.002,.131),p(.031,.099),p(-.078,0),[0,-1,0],white);
    }
    for(const y of [1.437,3.892])flood(F,-.462,y,3.326);
  }
  // The down flight is around the corner, not directly behind the
  // entrance. Do not bridge the opening in the existing slab.
  const D=F.at(.117,6.321,0,-Math.PI/2);
  D.tube([.549,-.083,.877],[.549,.218,.877],.031,steel);
  D.tube([.549,.218,.877],[.549,3.007,-1.237],.031,steel);
  for(let j=0;j<=6;j++){
    const y=.218+j*.464,z=.873-j*.352;
    D.tube([.549,y,z-.953],[.549,y,z],.019,stainless);
  }
}

export function westLobby(m,zf,which,cut){
  const F=objectFrame(m,zf,axis.origin,axis.angle);
  const {s,t,yaw}=lobbyEntry[which];
  (which===4?westFour:westSeven)(F.at(s,-t,0,yaw),cut);
}
