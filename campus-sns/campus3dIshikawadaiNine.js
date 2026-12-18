// I9: west entrance opposite the circular laboratory, facing the court
// south of ELSI-2. Dimensions and uncertainty in ishikawadai-9.md.
import { clippedBed, fanPalm } from "./campus3dIshikawadaiSouthBeds.js";
import { SOUTH_PAVING, SOUTH_BOND } from "./campus3dIshikawadaiSouthMaterials.js";
import { nineVestibule, NINE_BACK } from "./campus3dIshikawadaiNineVestibule.js";
import { nineShelter } from "./campus3dIshikawadaiShelters.js";
import { nineCourt } from "./campus3dIshikawadaiNineCourt.js";
import { NINE_WEST } from "./campus3dIshikawadaiSouthGlass.js";
import { wallFrame, tintBy, up, down, serviceBox } from "./campus3dEnvelope.js";
import { ROOF, SOLAR } from "./campus3dSunMaterials.js";
import { approach, exteriorPalette } from "./campus3dEntrance.js";
import { originalShell } from "./campus3dEntrancePlan.js";

const outline=[[128.70,-451.12],[125.45,-476.31],[127.62,-476.64],[127.26,-479.41],
  [133.95,-480.30],[134.32,-477.31],[139.66,-477.97],[142.82,-452.90]];
// The roof edge and three rows of sill returns are offset from the
// simplified map footprint. Keep the approach in survey metres and use
// an independent frame for the actual wall and the recessed door.
const threshold=.527,westOffset=.923;
const archStart=3.36,archEnd=6.24;
const xOf=(j)=>archStart+(archEnd-archStart)*j/14;
const crown=(j)=>.27*(1-((j-7)/7)**2);

function westLanding(mesh,F,S,api){
  const {pt,face,band}=F;
  const {block,box,slab,stairs,rail}=approach(mesh,F,S,api);
  const ochre=S.color(0xd49173,SOUTH_PAVING),clay=S.color(0xe1ac8e,SOUTH_PAVING),stone=S.color(0xf0eae2);
  const top=threshold;
  const chrome=S.color(0x999993);
  // Four rises, a flat entry mat, the ramp on the north return.
  stairs(3.315,6.504,2.721,4.021,.014,top,4,ochre,.165);
  slab(3.315,6.504,westOffset-.728,2.721,top,top,ochre,{step:.166,grout:S.dark});
  slab(.025,1.567,2.53,8.62,.393,.03,clay,{step:.184});
  slab(.025,1.567,1.045,2.531,.393,.393,clay,{step:.185});
  slab(1.567,3.315,1.045,2.72,.393,top,clay,{step:.185,along:true});
  for(const a of [.027,1.45]){
    slab(a,a+.115,2.53,8.62,.53,.167,stone,{step:0});
    rail([a+.058,8.57,.047],[a+.058,2.53,.392],{posts:5,bars:[.86],radius:.019,paint:chrome});
  }
  box(.019,.144,1.031,2.54,-.21,.53,stone);
  rail([.08,2.54,.393],[.08,1.074,.393],{posts:2,paint:chrome});
  box(1.51,3.314,2.618,2.79,-.27,.65,stone);
  rail([1.51,2.656,.392],[3.318,2.694,top],{posts:3,paint:chrome});
  rail([3.366,3.741,.221],[3.366,2.751,top],{posts:2,paint:chrome});
  // The short return stops on the stair side of the clear landing.
  rail([3.366,2.751,top],[3.366,2.242,top],{posts:2,paint:chrome});
  box(6.496,7.1,1.035,3.041,-.21,.657,stone);
  block(6.981,11.421,1.137,3.723,-.144,1.512);
  // The southern bed recedes where it faces the I5 entrance. The
  // outer LiDAR returns at d=4.4 belong to the first planting.
  block(11.423,15.296,1.829,4.439,-.031,.475);
  block(15.296,19.392,1.829,3.924,-.031,1.504);
  if(!mesh)return;
  // Yellow guidance strips visible across the red paving in i9ent1.
  const guide=S.color(0xecd59f,SOUTH_PAVING);
  band(3.314,5.063,top+.014,top+.021,1.58,1.869,guide,false);
  mesh.quad([pt(1.567,1.58,.414),pt(3.315,1.58,top+.021),
    pt(3.315,1.869,top+.021),pt(1.567,1.869,.414)],up,guide);
  for(let j=0;j<5;j++){
    const d=1.59+.058*j;
    band(3.315,5.026,top+.02,top+.028,d,d+.026,clay,false);
  }
  band(4.799,5.063,top+.011,top+.02,westOffset-.666,3.033,guide,false);
  band(4.12,5.51,top+.016,top+.037,1.21,1.708,S.shadow,false);
  for(let j=0;j<22;j++)face(4.151+j*.06,4.18+j*.06,top+.021,top+.034,1.722,S.dark);
}

function portal(mesh,F,S,api){
  const {block,label,line}=approach(mesh,F,S,api);
  const {at,pt,face,band}=F;
  const top=threshold;
  // Ground-level safety and door recess, independent of transparency.
  nineVestibule(mesh,F,S,api,top);
  block(archStart,archStart+.21,-.722,.18,top,3.95);
  block(archEnd-.21,archEnd,-.722,.18,top,3.95);
  for(const [a,b] of [[3.532,4.193],[5.647,6.126]])block(a,b,-.714,-.595,top,3.252);
  block(archStart,archEnd,-.771,.17,3.18,4.45);
  if(!mesh)return;
  band(6.443,7.296,1.955,2.164,.19,.256,S.color(0x69372b));
  band(6.465,7.279,1.974,2.147,.257,.265,S.color(0x803627));
  // i9ent1 and the 2022 campus guide. The freestanding sign carries
  // the newer building name. The metal plaque retains the older one.
  label(6.87,.269,2.028,"学術国際情報センタ―",.069,S.gold,{gap:.006,stroke:.087});
  // Reveal behind the stone arch. Fixed sidelights and a sliding pair.
  const shade=tintBy(S.ivory,.648);
  band(archStart,archStart+.19,top,3.387,-.742,.174,shade);
  band(archEnd-.19,archEnd,top,3.387,-.742,.174,shade);
  for(const x of [archStart,archEnd-.19])face(x,x+.19,top,3.358,.178,S.ivory);
  // The jambs and the partially enclosed floor receive only indirect
  // light, with a narrow return visible between the arch and door.
  band(3.507,6.104,top+.008,top+.025,-.749,.047,S.color(0x855440));
  for(const x of [3.542,6.029]){
    band(x,x+.052,top+.104,3.253,-.461,-.295,tintBy(S.bronze,.762));
    for(let j=0;j<3;j++)band(x-.006,x+.064,top+.131+.073*j,top+.173+.073*j,-.262,-.139,S.frame);
  }
  band(3.576,6.026,3.057,3.179,-.78,-.589,S.frame);
  for(const x of [3.529,4.19,5.638,6.079])band(x-.032,x+.032,top,3.274,-.756,-.597,S.bronze);
  for(const [a,b] of [[3.556,4.176],[5.663,6.046]]){
    api.glass.quad([pt(a,-.653,top),pt(b,-.653,top),pt(b,-.653,2.622),pt(a,-.653,2.622)],F.n,[.295,.361,.382,NINE_WEST]);
    band(a,b,top,top+.12,-.682,-.606,S.bronze);
  }
  band(3.824,3.982,1.472,1.738,-.647,-.64,S.concrete);
  face(3.841,3.967,1.487,1.513,-.632,S.color(0x27486a));
  api.addDoor({a:at(4.212,-.693),b:at(5.612,-.693),z0:pt(0,0,top+.026)[1],
    z1:pt(0,0,2.621)[1],kind:"bi",off:0,n:F.n.slice(0,2),motif:"bronzeEntry",pane:NINE_WEST});
  band(3.483,6.114,2.614,2.774,-.765,-.56,S.bronze);
  band(4.748,5.079,2.662,2.713,-.547,-.513,S.shadow);
  face(4.776,5.054,2.664,2.693,-.504,S.rim);
  // Three downlights follow the arch in i9ent1.jpg.
  for(const x of [4.091,4.824,5.539]){
    const z=3.18+crown((x-archStart)*14/(archEnd-archStart));
    line([x,-.119,z-.047],[x,-.119,z-.014],.079,S.dark,10);
    line([x,-.119,z-.053],[x,-.119,z-.046],.062,S.night>.18?S.lamp:S.joint,10);
  }
}

function archedWindow(mesh,F,S,i,glass){
  const {pt,band,face}=F;
  const base=i===0?threshold:4.246+(i-1)*3.812,head=i===0?3.18:6.97+(i-1)*3.8;
  const cap=i===0?4.125:head+.97,depth=i===0?-.66:-.031;
  const light=i===1&&S.night>.29;
  if(i){
    // Landing seen through the paired arches. Keep the return darker
    // than the glass, with the handrail receding to the upper landing.
    const dark=tintBy(S.frame,.565);
    band(archStart,archEnd,base-.061,base+.035,-.645,depth,S.frame);
    F.brace(3.476,base+.179,6.095,base+1.756,-.483,.202,.168,dark);
    F.brace(3.476,base+.93,6.095,base+2.481,-.372,.038,.045,S.trim);
    for(let p=0;p<7;p++){
      const s=3.519+.412*p,h=base+.245+.249*p;
      band(s,s+.022,h,h+.698,-.39,-.349,dark);
    }
    band(4.898,5.063,base+.106,head,-.509,-.432,tintBy(S.bronze,.484));
  }
  for(let j=0;j<14;j++){
    const a=xOf(j),b=xOf(j+1),z=head+crown(j),w=head+crown(j+1);
    const strip=(d,z0,z1,k,h,c,n=F.n)=>mesh.quad([pt(a,d,z0),pt(b,d,z1),pt(b,d,h),pt(a,d,k)],n,c);
    strip(.21,z,w,cap,cap,S.ivory);
    strip(.224,z,w,z+.061,w+.061,S.joint);
    mesh.quad([pt(a,depth,z),pt(b,depth,w),pt(b,.21,w),pt(a,.21,z)],down,S.bronze);
    strip(depth+.014,z-.067,w-.067,z,w,S.frame);
    const fill=light?tintBy(S.warm,.62):tintBy(S.glass,i?.621:.394);
    const bottom=i?base:2.772;
    if(i)strip(depth-.537,bottom,bottom,z-.052,w-.052,tintBy(fill,.96+.066*Math.floor(j/4)));
    glass.quad([pt(a,depth,bottom),pt(b,depth,bottom),pt(b,depth,w-.061),pt(a,depth,z-.061)],
      F.n,[.173,.192,.225,NINE_WEST]);
  }
  for(const x of [archStart,archEnd-.054])band(x,x+.054,base,head,depth,.21,S.joint);
  if(i===0){
    // The fixed light above the sliding doors is transparent from
    // inside. Close just its top rail, clear of the room ceiling.
    band(3.521,6.069,3.184,3.236,-.796,-.653,S.bronze);
    return;
  }
  for(const x of [3.45,3.89,4.794,5.70,6.13]){
    const z=head+crown((x-archStart)*14/(archEnd-archStart));
    band(x-.029,x+.029,base,z-.048,depth,.077,S.frame);
  }
  for(const z of [base,base+.818,base+1.954])band(archStart,archEnd,z,z+.065,depth,.076,S.frame);
  band(archStart-.04,archEnd+.04,base-.058,base,depth,.219,S.trim);
}

function opening(F,S,x,y,z,h,seed,panel){
  const {face,band}=F;
  const d=panel?-.168:.046;
  if(panel){
    for(const a of [x-.041,y-.003])band(a,a+.041,z,z+h,d,.052,S.frame);
    band(x,y,z+h-.034,z+h,d,.057,S.shadow);
    band(x,y,z-.045,z,d,.059,S.dark);
  }
  face(x-.04,y+.04,z-.046,z+h+.042,d,S.frame);
  const panes=y-x<1.34?1:3;
  const lit=S.night>.36 && seed%5===2;
  for(let i=0;i<panes;i++){
    const a=x+(y-x)*i/panes,b=x+(y-x)*(i+1)/panes;
    const glass=lit?S.warm:tintBy(S.pale,.59+.056*((i+seed)%4));
    face(a+.024,b-.024,z,z+h,d+.019,tintBy(glass,.71),glass);
    if(panel){
      const {pt}=F;
      panel.quad([pt(a,.065,z),pt(b,.065,z),pt(b,.065,z+h),pt(a,.065,z+h)],F.n,[.23,.27,.32,NINE_WEST]);
    }
    if(i!==0)band(a-.022,a+.022,z,z+h,.068,.117,S.frame,false);
    if(!panel && (seed+i)%3===1)face(a+.028,b-.028,z+h*.51,z+h,panel?-.123:.093,lit?S.warm:tintBy(S.concrete,.8));
  }
  if(panes===3 && (!panel||z<8.5))face(x+(y-x)/3,y-(y-x)/3,z+.751,z+.811,.101,S.frame);
  band(x-.047,y+.047,z-.068,z,.012,.213,S.trim);
  for(const a of [x-.053,y+.007])band(a,a+.047,z-.044,z+h+.036,.039,.189,S.joint);
  band(x-.054,y+.054,z+h-.006,z+h+.049,.048,.194,S.dark);
}

// Projecting hood with a rolled lip and an open, downward-facing
// throat. The row just south of the arch can be counted in i9ent1-2.
function hoods(mesh,F,S,mid,z,number){
  const {pt,face,n}=F;
  const paint=S.color(0xece8df),edge=S.color(0xada8a0),inlet=S.color(0x1e1b1a);
  for(let i=0;i<number;i++){
    const x=mid+.823*(i-(number-1)/2);
    const hood=(a,h,d,r)=>pt(x+r*Math.cos(a),d,h+z+r*Math.sin(a));
    const arch=(a,t)=>hood(a,.029+.012*t,.171+.213*t,.15+.014*t);
    // The end of the cowl rolls downward in front of a dark oval.
    const rim=(a,t)=>pt(x+.164*Math.cos(a),.384+.097*Math.sin(a)*Math.cos(t),
      z+.041+.164*Math.sin(a)*Math.sin(t));
    const lip=(a,d,r)=>pt(x+r*Math.cos(a),d+.064*Math.sin(a),z+.001+.082*Math.sin(a));
    face(x-.164,x+.164,z-.127,z+.038,.181,S.dark);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/8,b=a+Math.PI/8;
      const light=.83+.17*Math.sin(a+.197);
      mesh.quad([arch(a,0),arch(a,1),arch(b,1),arch(b,0)],null,tintBy(paint,light));
      for(let k=0;k<3;k++){
        const t=Math.PI/2-k*Math.PI/6,u=t-Math.PI/6;
        mesh.quad([rim(a,t),rim(a,u),rim(b,u),rim(b,t)],null,tintBy(paint,light+.118));
      }
      mesh.quad([rim(a,0),lip(a,.391,.163),lip(b,.391,.163),rim(b,0)],n,edge);
      for(const s of [-1,1]){
        const v=a*s,w=b*s;
        const P=lip(v,.389,.151),Q=lip(w,.389,.151);
        mesh.quad([P,Q,pt(x+.003,.389,z+.001),pt(x-.003,.389,z+.001)],n,inlet);
      }
    }
    mesh.quad([pt(x-.163,.17,z-.104),pt(x+.163,.17,z-.104),
      pt(x+.163,.384,z+.04),pt(x-.163,.384,z+.04)],down,inlet);
    for(const side of [-1,1]){
      const a=x+side*.15,b=x+side*.164;
      mesh.quad([pt(a,.172,z-.114),pt(b,.384,z-.023),pt(b,.384,z+.043),
        pt(a,.172,z+.033)],null,tintBy(paint,.824));
    }
  }
}

function westWall(mesh,F,S,h,glass) {
  const {face,band,length}=F;
  const cream=S.ivory;
  const openings=[9.0,12.99,16.96,20.94,24.11];
  band(-.622,length,-1,threshold,-.03,.172,S.joint);
  face(-.622,0,threshold,h,.162,cream);
  for(const a of [-.619,length-.076])band(a,a+.076,-.82,h+.04,-.074,.161,cream);
  band(-.625,.007,h-.158,h+.113,-.062,.201,S.concrete);
  band(-.628,.021,h+.085,h+.166,-.137,.238,S.trim);
  // Each field stops at its actual reveal, avoiding an opaque surface
  // across the doorway or overlapping a pair of coplanar windows.
  for(let i=0;i<3;i++){
    const floor=i===0?threshold:i===1?4.125:7.94,cap=i===0?4.125:i===1?7.94:h;
    const sill=1.341+3.806*i,head=sill+1.772;
    archedWindow(mesh,F,S,i,glass);
    if(i===0)face(0,archStart,floor,cap,.162,cream);
    else {
      // The two small northern windows share the arched landing
      // sills, ~0.9 m lower than the ordinary windows on this floor.
      const low=4.246+(i-1)*3.812;
      face(0,archStart,floor,low,.162,cream);
      face(0,archStart,low+1.154,cap,.162,cream);
      face(0,1.643,low,low+1.154,.162,cream);
      face(2.533,archStart,low,low+1.154,.162,cream);
      opening(F,S,1.643,2.533,low,1.154,i*4,glass);
      face(archStart,archEnd,floor,low,.167,S.joint);
      if(i===2)face(archStart,archEnd,11.739,h,.21,S.ivory);
    }
    face(archEnd,length,floor,sill,.162,cream);
    face(archEnd,length,head,cap,.162,cream);
    let from=archEnd;
    for(const [j,mid] of openings.entries()){
      const hw=j===4?.773:1.296;
      const first=mid-hw,last=mid+hw;
      face(from,first,sill,head,.162,cream);
      opening(F,S,first,last,sill,head-sill,i*6+j,glass);
      hoods(mesh,F,S,mid+(i===2&&j<4?.822:0),head+.365,j===4?1:i===2?1:3);
      from=last;
    }
    face(from,length,sill,head,.162,cream);
    if(i<2)face(0,length,cap-.019,cap+.016,.234,S.joint);
  }
  for(const x of [3.24,6.87,10.993,14.99,18.96,22.88]){
    face(x,x+.026,.59,h,.195,S.joint);
  }
  band(.007,length,h-.158,h+.113,-.062,.201,S.concrete);
  band(.021,length,h+.085,h+.166,-.137,.238,S.trim);
}

function returns(mesh,ring,S,g,h){
  for(let i=1;i<ring.length;i++){
    const F=wallFrame(mesh,ring[i],ring[(i+1)%ring.length],1,g);
    const {face,band,length:L}=F;
    const n=i===6?6:i===7?3:i===3?2:i===5?1:0;
    face(0,L,-1.1,h,.0,S.ivory);
    band(0,L,-1.2,i===6?.136:.45,-.021,.086,S.joint);
    for(let level=0;level<3;level++){
      const lo=1.175+3.803*level;
      if(level)face(.001,L,lo-.868,lo-.829,.024,S.joint);
      for(let k=0;k<n;k++){
        const x=L*(.5+k)/n;
        const w=Math.min(1.28,L/n*.294);
        if(i===7&&k===2&&level===0)continue;
        // The sill at the gate in iih-v1-11 is lower than the other bays.
        const gate=i===6 && k===0 && level===0;
        opening(F,S,x-w,x+w,gate?.933:lo,gate?1.934:1.695,level+k);
        if(i===6 && k%2===1)hoods(mesh,F,S,x,lo+2.03,2);
      }
    }
    band(.009,L,h-.15,h+.114,-.147,.086,S.concrete);
    band(.003,L,h+.082,h+.166,-.192,.112,S.trim);
  }
}

function roof(mesh,ring,h,g,S,solid,base) {
  const F=wallFrame(mesh,base.at(0,0),base.at(1,0),-1,g+h);
  const {at,pt}=F;
  const frame=(s,d)=>wallFrame(mesh,at(s,d),at(s+1,d),-1,g+h);
  const plant=[[6.43,1.08,2.24,5.56,1.84],[16.64,5.17,5.56,2.04,1.83],
    [9.34,1.49,3.81,3.45,.65],[13.78,1.27,6.07,2.84,.39]];
  if(mesh)mesh.polygon([ring],g+h,up,S.color(0xd0cfc8,ROOF));
  for(const [s,d,w,l,height] of plant){
    if(solid)solid([at(s,d),at(s+w,d),at(s+w,d+l),at(s,d+l)],g+h,g+h+height);
    if(mesh)serviceBox(mesh,frame(s,d),w,l,height,S.concrete,S.dark,S.trim);
  }
  if(!mesh)return;
  // Three dark fields match the orthophoto. The panel divisions are estimates.
  for(const [s,d,n,m] of [[1.158,1.087,2,5],[1.331,7.915,7,4],[12.947,9.318,6,3]]){
    F.band(s-.056,s+1.51*n+.04,.065,.32,d-.076,d+1.26*m+.042,S.trim);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const a=s+i*1.51,b=d+j*1.26;
      mesh.quad([pt(a,b,.524),pt(a+1.469,b,.362),pt(a+1.469,b+1.228,.362),pt(a,b+1.228,.524)],up,
        S.color((i+j)%3===0?0x31495c:0x3c5462,SOLAR));
      F.band(a,a+.044,.314,.518,b,b+1.22,S.dark,false);
    }
  }
}

function planting(mesh,F,S,{addBlob,seeded,ICO0},kit){
  const green=S.color(0x4c6e33);
  const random=seeded(92319);
  const leaves=(x,d,z,rx,rd,rz,c,small=false)=>{
    const [p,h]=F.pt(x,d,z);
    addBlob(mesh,[...p,h],[rd,rx,rz],c,random,{lump:.153,
      shade:height=>.72+.28*Math.min(1,Math.max(0,(height-h+rz)/(2*rz))),
      ...(small?{sphere:ICO0}:{})});
  };
  const stone=S.color(0xdcd8cb),soil=S.color(0x483526);
  F.band(6.504,7.079,.636,.709,1.065,3.058,stone);
  F.band(6.59,6.988,.688,.716,1.16,2.969,soil);
  F.band(6.943,11.461,-.05,.104,1.111,3.784,S.joint);
  F.band(6.985,11.453,.067,.11,1.148,3.741,soil);
  for(const [s,t,d] of [[11.436,15.293,4.461],[15.293,19.43,3.948]]){
    F.band(s,t,-.097,.119,1.84,d,stone);
    F.band(s+.023,t-.029,.113,.14,1.912,d-.052,soil);
  }
  clippedBed(mesh,F,S,random,6.937,11.479,1.142,3.747,.125,1.506);
  clippedBed(mesh,F,S,random,11.486,15.271,2.478,4.409,.171,.49);
  clippedBed(mesh,F,S,random,15.322,19.389,2.357,3.864,.139,1.539);
  // Drain grating between the flower bed and the first riser.
  F.band(6.504,6.924,.024,.053,3.075,3.911,S.shadow);
  for(let i=0;i<16;i++){
    const d=3.083+.05*i;
    F.band(6.502,6.926,.055,.065,d,d+.019,S.dark,false);
  }
  for(let j=0;j<9;j++){
    const d=1.062+j*.207;
    leaves(6.743,d+.154,.765,.161,.179,.088+random()*.092,green,true);
    const col=j%2?S.color(0xcd837b):S.concrete;
    leaves(6.641,d+.153,.883+random()*.053,.047,.048,.044,col,true);
  }
  fanPalm(mesh,F,S,kit.line,random,6.752,1.633,.713);
}

export function ishikawadaiNine(mesh,f,ring,g,night,api) {
  if(!originalShell(f,ring,outline,12.16))return false;
  const grid=wallFrame(mesh,ring[0],ring[1],1,g);
  const F=wallFrame(mesh,ring[0],grid.at(1,-.01061),1,g);
  const wall=wallFrame(mesh,F.at(0,westOffset),F.at(25.599,westOffset),1,g);
  const exterior=[[-.618,westOffset],[25.599,westOffset],[25.599,-1.57],[28.254,-1.57],
    [28.254,-8.513],[25.599,-8.513],[25.599,-14.251],[-.618,-14.251]].map(q=>F.at(...q));
  const S=exteriorPalette(night);
  S.ivory=S.color(0xe4ded5,SOUTH_BOND);
  S.bronze=S.color(0x34241f);
  const kit=approach(mesh,F,S,api);
  if(api.solid){
    // Leave a real opening back to the second screen, including headroom.
    const {at}=wall;
    const perimeter=[at(-.618,.162),at(archStart,.162),at(archStart,NINE_BACK),at(archEnd,NINE_BACK),
      at(archEnd,.162),at(25.599,.162),...exterior.slice(2)];
    api.solid(perimeter,g-1.4,g+f.height);
  }
  westLanding(mesh,F,S,api);
  nineCourt(mesh,F,S,api);
  nineShelter(mesh,S,api);
  portal(mesh,wall,S,api);
  roof(mesh,exterior,f.height,g,S,api.solid,F);
  if(!mesh)return true;
  westWall(mesh,wall,S,f.height,api.glass);
  returns(mesh,exterior,S,g,f.height);
  if(api.plantings!==false)planting(mesh,F,S,api,kit);
  return true;
}
