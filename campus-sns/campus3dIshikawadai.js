// Ishikawadai 1, north entrance and laboratory wings. For survey control,
// visibility and estimated repetition see docs/ookayama-campus/ishikawadai.md.
import { wallFrame, tintBy, down } from "./campus3dEnvelope.js";
import { GLAZING, IVORY, WHITE_METAL } from "./campus3dSunMaterials.js";
import { I1_BLUE, I1_PANE, I1_INOX } from "./campus3dIshikawadaiOneMaterials.js";
import { i1xy, i1st, bay, i1Center as mid, i1Arc, archCap, i1Guide, sillLevels, i1RampPosts, drumRadius, drumT, doorArc, i1LandingT, i1MarkerS, markerT, directory, drumLintel } from "./campus3dIshikawadaiPlan.js";
import { toXY } from "./campus3dFeatures.js";

const axis=([x,y],[u,v])=>[u-x,v-y,0];
const east=axis(i1xy(0,0),i1xy(1,0)), north=axis(i1xy(0,0),i1xy(0,1));
const west=east.map(n=>-n);
function palette(night) {
  const k=(hex,tag=1)=>[(hex>>16)/255*(1-.70*night),((hex>>8)&255)/255*(1-.66*night),(hex&255)/255*(1-.57*night),tag];
  return {
    wall:k(0xf1dfcb,IVORY),course:k(0xc5a99d,IVORY),shade:k(0x988679,IVORY),red:k(0x884c42,IVORY),
    blue:k(0x2a7dc1,I1_BLUE),ice:k(0x94d4ff,I1_BLUE),smoke:k(0x213442,GLAZING),
    lab:k(0x8494a9,I1_BLUE),pane:k(0x849dad,I1_PANE),
    mirror:k(0xcbc8c2,I1_INOX),
    glass:k(0x708297,GLAZING),frame:k(0x2c3037),rim:k(0x555962),steel:k(0x999d9c,WHITE_METAL),
    inox:k(0xd1d1c8,WHITE_METAL),gold:k(0xc69a55,WHITE_METAL),ink:k(0x1b2125),wood:k(0x785444),
    warm:[.89,.76,.51,.5],lamp:[1,.93,.75,.5],night
  };
}

// A reveal and sill run across six panes. The paired vents and recessed
// opening stop at the piers. Blinds and light states are deterministic.
function sash(F,S,x,y,z,h,seed,front,panes=6) {
  const {face,band}=F;
  const pick=Math.abs(Math.sin(seed*689.54+1.27));
  const on=S.night>.36&&pick<.32;
  const width=(y-x)/panes;
  const lo=z+.057, hi=z+h-.05;
  face(x-.04,y+.04,z-.03,z+h+.01,.022,S.ink);
  for(let j=0;j<panes;j++){
    const a=x+width*j,b=a+width;
    const r=.5+.5*Math.sin(seed*12+j*31.87);
    const pane=on?tintBy(S.warm,.53+.22*r):tintBy(front?S.lab:S.glass,.45+.5*r+.21*pick);
    face(a+.026,b-.026,lo,hi,.038,tintBy(pane,.64),tintBy(pane,1.16));
    if(pick>.54&&r<.74){
      const stop=hi-(.23+.65*r)*h;
      face(a+.03,b-.03,stop,hi,.049,tintBy(front?S.lab:S.inox,1.16+.52*r));
      face(a+.03,b-.03,stop,stop+.035,.058,S.rim);
    } else if(front && (r>.83||on)){
      const c=on?S.lamp:tintBy(S.inox,1.13);
      F.brace(a+.24*width,hi-.24,a+.55*width,hi-.08,.056,.032,.016,c);
    }
  }
  for(let j=1;j<panes;j++){
    const at=x+j*width;
    face(at-.029,at+.029,lo,hi,.069,S.frame);
  }
  band(x-.046,y+.046,z-.098,z,.008,.246,S.shade);
  face(x-.046,y+.046,z-.036,z,.25,S.inox);
  band(x-.014,y+.014,z+h-.036,z+h,.07,.161,S.frame);
  for(const a of [x,y])band(a-.034,a+.034,z,z+h,.012,.174,S.frame);
}

// Folded hoods, dark open bottoms, undercut eye of the air intake.
function vents(F,S,center,top,pair=false){
  for(const dx of (pair?[-.41,.41]:[-1.40,-.70,.70,1.40])){
    const a=center+dx-.147,b=a+.294;
    F.face(a-.017,b+.017,top-.384,top-.04,.169,S.shade);
    F.lip(a,b,top-.29,top,.366,.162,S.steel);
    F.band(a,b,top-.321,top-.29,.156,.371,S.ink);
    for(const x of [a,b]){
      const p=F.pt(x,.158,top);
      F.mesh.quad([F.pt(x,.16,top-.29),F.pt(x,.366,top-.29),p,p],x===a?west:east,S.rim);
    }
  }
}
function labs(F,S,start,end,first,last,levels,front){
  const {face}=F;
  let bottom=7.6;
  for(let k=0;k<levels;k++){
    const z=sillLevels[k], h=1.78;
    face(start,end,bottom,z,.151,S.wall);
    if(k)face(start,end,z-.94,z-.723,.157,S.course);
    let from=start;
    for(let j=first;j<last;j++){
      const center=1.2+(j+.5)*bay;
      // I6 approach photograph: the last western bay breaks the pattern.
      // One three-light sash and a separate, narrow return, two vents.
      if(front && j===0){
        const a=1.93,b=2.77,l=4.83,r=7.93;
        face(from,a,z,z+h,.151,S.wall);
        face(b,l,z,z+h,.151,S.wall);
        sash(F,S,a,b,z,h,k+111,front,1);
        face(a,b,z+.74,z+.798,.104,S.ink);
        sash(F,S,l,r,z,h,k+146,front,3);
        vents(F,S,(l+r)/2,z-.29,true);
        from=r;
        continue;
      }
      const a=Math.max(start+.21,center-bay/2+.492), b=Math.min(end-.21,center+bay/2-.492);
      if(b-a<1.4)continue;
      face(from,a,z,z+h,.151,S.wall);
      sash(F,S,a,b,z,h,1+j*11+k+(front?0:117),front);
      if(front)vents(F,S,center,z-.29);
      from=b;
    }
    face(from,end,z,z+h,.151,S.wall);
    bottom=z+h;
  }
  const top=levels===6?30.59:23.045;
  face(start,end,bottom,top,.151,S.wall);
  face(start,end,bottom+1.06,bottom+1.25,.164,S.course);
  if(front)for(let j=first;j<last;j++)vents(F,S,j===0?6.38:1.2+(j+.5)*bay,bottom+.78,j===0);
  F.band(start,end,top-.042,top+.022,-.21,.19,S.steel);
  for(const x of [start,end])F.mesh.quad([F.pt(x,-.01,7.6),F.pt(x,.151,7.6),
    F.pt(x,.151,top),F.pt(x,-.01,top)],x===start?west:east,S.wall);
}

function arch(F,S,a,b) {
  // Shallow arch, fluted ruddy posts in front of the two square supports.
  const {pt,band,mesh}=F;
  // i1-2 spans y=352..361 px below the rectangular tile course.
  // The arch springs below the top of the two projecting red posts.
  const z=i=>5.747+.431*(1-(i/8-1)**2);
  for(let j=0;j<16;j++){
    const x=a+(b-a)*j/16,y=x+(b-a)/16;
    const side=(d,r)=>[pt(x,d,z(j)+r),pt(y,d,z(j+1)+r)];
    mesh.quad([...side(.514,0),pt(y,.514,7.55),pt(x,.514,7.55)],north,S.wall);
    mesh.quad([...side(.531,.032),...side(.531,.117).reverse()],north,S.course);
    mesh.quad([...side(.52,0),...side(-.783,0).reverse()],down,tintBy(S.rim,.473));
  }
  for(const x of i1Arc){
    band(x-.231,x+.231,3.18,archCap-.01,3.81,4.26,S.red);
    band(x-.257,x+.257,3.19,3.39,3.79,4.28,S.rim);
    band(x-.256,x+.256,archCap-.055,archCap,3.79,4.28,S.rim);
    for(const dx of [-.14,.14]){
      band(x+dx-.021,x+dx+.021,3.38,archCap-.045,4.25,4.306,tintBy(S.gold,.698));
      for(const z of [4.19,5.391]){
        band(x+dx-.043,x+dx+.043,z-.024,z+.024,4.252,4.319,S.mirror);
      }
    }
    band(x-.067,x+.067,5.847,5.991,.224,3.86,S.rim);
    for(const d of [.296,3.786])band(x-.126,x+.126,5.771,6.052,d-.044,d+.048,S.red);
  }
}

function lobby(F,S) {
  const {face,band}=F;
  // Wall is inset behind tile returns. Three pairs of narrow dark frames
  // per opening. On the ramp side the lower half is tiled.
  face(1.2,65.9,1.81,3.248,.046,S.course);
  band(1.2,1.589,1.625,7.6,-1.179,.145,S.wall);
  band(65.508,65.90,1.625,7.6,-1.179,.145,S.wall);
  for(let j=0;j<9;j++){
    if(j===4)continue;
    const left=1.2+j*bay, right=left+bay;
    const a=left+.38,b=right-.38;
    if(j===0){
      band(a,b,1.96,7.6,-.039,.15,S.wall);
      for(const [x,y,n] of [[1.93,2.77,1],[4.83,7.93,3]]){
        face(x-.056,y+.056,3.698,6.227,.17,S.frame);
        for(let j=0;j<n;j++){
          const u=x+j*(y-x)/n;
          face(u+.03,u+(y-x)/n-.03,3.716,6.16,.189,tintBy(S.smoke,.49),S.smoke);
        }
        band(x-.06,y+.06,3.603,3.692,.13,.278,S.shade);
        face(x,y,4.72,4.756,.221,S.frame);
      }
      band(left,a,1.93,7.6,-.049,.15,S.wall);
      continue;
    }
    // The lower ribbons are set back underneath a dark metal soffit.
    // The split at j=3 is a glazed end bay beside the uphill landing.
    // Depth is estimated from i1ent2 and the sparse low LAS returns.
    const lo=j===3||j>=5?3.293:4.423,hi=j===6?7.106:6.20;
    const soffit=hi-.094, depth=j<3?-.483:j===3?-.894:-.748;
    const lit=(j===3||j===5)&&S.night>.35;
    const {pt,tube,mesh}=F;
    const lamp=S.night>.37?S.lamp:tintBy(S.steel,.578);
    const cap=(x,y,z,u,v,c)=>mesh.quad([pt(x,u,z),pt(y,u,z),pt(y,v,z),pt(x,v,z)],down,c);
    face(a,b,lo-.086,hi,depth-.026,S.ink);
    band(a,b,3.157,lo-.016,depth-.005,.145,S.wall);
    cap(a,b,soffit,depth-.017,.166,tintBy(S.ink,.792));
    band(a,b,soffit-.062,soffit+.016,depth-.076,depth+.091,S.frame);
    if(j!==6)band(a,b,soffit-.034,soffit+.009,.107,.165,S.ink);
    for(let k=0;k<6;k++){
      const x=a+(b-a)*k/6,y=x+(b-a)/6;
      const blinds=j===2||j===5||j===8;
      const gold=blinds?1.09:.793;
      const leaf=lit?tintBy(S.warm,.312+.068*(k%3)):
        tintBy(S.lab,(blinds?.582:.274)+.046*(k%3));
      const colour=[leaf[0]*gold,leaf[1]*(blinds?.844:.92),leaf[2]*(blinds?.582:1.009),leaf[3]];
      face(x+.028,y-.028,lo,soffit-.058,depth,tintBy(colour,.583),colour);
      if(k)band(x-.024,x+.024,lo,soffit,depth-.005,depth+.089,S.frame,false);
      if(blinds){
        const stop=lo+.083+(k===3?.124:.023)*(j%3+1);
        face(x+.037,y-.037,stop,soffit-.122,depth+.011,
          tintBy(colour,.921),tintBy(colour,1.284));
        face(x+.039,y-.039,stop,stop+.022,depth+.017,S.rim);
        for(let row=0;row<3;row++)face(x+.037,y-.037,stop+.03+row*.034,stop+.034+row*.034,
          depth+.023,tintBy(colour,.608));
      }
      if(j===3||j===5){
        const left=j===3?k===0:k===5;
        if(left){
          band(x+.031,y-.027,lo,soffit-.41,depth+.015,depth+.076,tintBy(S.wood,.736));
          face(x+.13,y-.122,4.304,5.583,depth+.081,tintBy(S.wood,1.168));
          face(x+.222,y-.315,4.897,5.092,depth+.086,tintBy(S.inox,.615));
          tube([x+.2,depth+.133,4.052],[x+.2,depth+.133,4.447],.016,S.inox,6);
        }
      }
    }
    if(j===3||j===5){
      band(a,b,5.544,5.604,depth,depth+.087,S.frame,false);
      face(a+.028,b-.028,5.615,soffit-.068,depth+.026,tintBy(S.smoke,.43));
    }
    band(a,b,lo-.066,lo+.022,depth-.03,.211,S.rim);
    face(a,b,lo-.024,lo+.015,.215,tintBy(S.inox,.689));
    // Both returns continue all the way to the glass. Darken the
    // tilework at the reveal instead of leaving a black slit at the sides.
    for(const x of [a,b]){
      const w=(x===a?-1:1)*.218;
      const shade=j===6?S.red:S.wall;
      band(Math.min(x,x+w),Math.max(x,x+w),3.216,hi,depth-.086,.139,shade);
      for(let i=0;i<5;i++){
        const d=depth+(.142-depth)*i/5,e=depth+(.142-depth)*(i+1)/5;
        const s=x+(x===a?.006:-.006);
        mesh.quad([pt(s,d,lo),pt(s,e,lo),pt(s,e,soffit),pt(s,d,soffit)],
          x===a?east:west,tintBy(shade,.542+.09*i));
      }
    }
    if(j!==6){
      band(a,b,soffit+.004,7.606,depth-.027,.151,S.wall);
      for(const u of [a+1.035,b-1.035]){
        cap(u-.134,u+.134,soffit-.018,depth*.61-.134,depth*.61+.134,S.rim);
        cap(u-.087,u+.087,soffit-.026,depth*.61-.087,depth*.61+.087,lamp);
      }
      if(j===2){
        for(const [x,y] of [[a+2.213,a+2.716],[a+3.644,a+4.147]]){
          cap(x,y,soffit-.011,depth+.076,.04,S.frame);
          cap(x+.035,y-.035,soffit-.016,depth+.128,-.012,lamp);
        }
      }
    }
    for(const i of [j,j+1]){
      if(i===j+1&&j!==3&&j!==8)continue;
      const x=1.2+i*bay;
      const rust=i===6||i===7;
      band(Math.max(1.2,x-.38),Math.min(65.9,x+.38),1.91,rust?6.021:7.6,-.025,.288,rust?S.red:S.wall);
      if(rust){
        band(x-.40,x+.4,6.016,7.6,-.018,.306,S.wall);
        band(x-.456,x+.456,5.975,6.063,.122,.424,S.shade);
      }
    }
  }
  arch(F,S,i1Arc[0]+.38,i1Arc[1]-.38);
  face(1.2,65.9,7.23,7.475,.173,S.course);
  for(const side of [-1,1]){
    const x=mid+side*3.339;
    // The original pier feature supplies the body and collision.
    band(x-.41,x+.41,6.172,7.58,.078,1.15,S.wall);
    band(x-.413,x+.413,3.192,3.276,.073,1.156,S.shade);
  }
}

// Glazed gable and the sloping, 8 by 5 glazed roof. At the bottom the
// glazing is clear and has real, separately visible steelwork beneath it.
function lantern(F,S,glass) {
  const {pt,band,face,mesh,beam,tube}=F;
  const l=mid-3.75,r=mid+3.75;
  const top=x=>30.61-Math.abs(x-mid)*.315;
  const sideGlass=tintBy(S.blue,.63);
  for(const x of [l,r]){
    const n=x<mid?west:east;
    const side=(t,z)=>pt(x,t,z);
    mesh.quad([side(.04,6.08),side(1.17,6.08),side(1.17,top(x)),side(.04,top(x))],n,sideGlass);
    band(x-.047,x+.047,6.16,top(x),1.13,1.215,S.frame);
    mesh.quad([pt(mid,-.045,top(mid)),pt(x,-.045,top(x)),pt(x,1.19,top(x)),pt(mid,1.19,top(mid))],null,S.steel);
    beam([x,1.21,top(x)],[mid,1.21,top(mid)],.087,S.ink);
    for(let k=0;k<=24;k++){
      const z=10.35+k*.79;
      mesh.quad([side(.02,z-.024),side(1.168,z-.024),side(1.168,z+.024),side(.02,z+.024)],n,S.ink);
    }
  }
  for(let j=0;j<10;j++){
    const a=l+.75*j,b=a+.75;
    const t=tintBy(S.blue,.92+.076*Math.cos((j>>1)*13.7));
    mesh.quadColors([pt(a,1.167,10.23),pt(b,1.167,10.23),pt(b,1.167,top(b)),pt(a,1.167,top(a))],north,
      [S.ice,S.ice,t,t]);
  }
  for(let k=0;k<=24;k++){
    const z=10.35+k*.79;
    face(l,r,z-.024,z+.018,1.201,S.frame);
    if(k%5===0)band(l,r,z-.054,z+.05,1.19,1.245,S.frame,false);
  }
  for(let j=1;j<5;j++){
    const x=l+1.5*j;
    face(x-.018,x+.018,10.315,top(x),1.19,S.frame);
  }
  const L=29.60,R=37.50;
  const roof=d=>10.35-(d-1.17)*(4.75/3.33);
  const slope=[north[0]*.819,north[1]*.819,.574];
  const edge=[1.17,1.83,2.50,3.16,3.83,4.50];
  for(let j=0;j<8;j++){
    const a=L+j*(R-L)/8,b=L+(j+1)*(R-L)/8;
    for(let k=0;k<5;k++){
      const p=edge[k],q=edge[k+1];
      const sheet=tintBy(S.ice,.85+.09*Math.sin(36*j+k));
      glass.quad([pt(a,p,roof(p)),pt(b,p,roof(p)),pt(b,q,roof(q)),pt(a,q,roof(q))],slope,sheet);
    }
  }
  for(let j=0;j<=8;j++){
    const x=L+(R-L)*j/8;
    beam([x,1.16,10.354],[x,4.51,5.595],j%8===0?.087:.049,S.rim);
  }
  for(const d of edge)beam([L,d,roof(d)],[R,d,roof(d)],.057,S.rim);
  band(L-.047,R+.047,5.472,5.60,4.39,4.553,S.rim);
  tube([L-.09,4.55,5.51],[R+.09,4.55,5.51],.072,S.mirror,10);
  // Triangulated side trusses sitting on the existing tiled jambs.
  for(const x of [L,R]){
    const n=x===L?west:east;
    const tri=[pt(x,1.167,5.56),pt(x,4.50,5.56),pt(x,1.167,10.35)];
    glass.quad([...tri,tri[2]],n,sideGlass);
    for(const y of [1.2,2.49,3.81]){
      tube([x,y,5.55],[x,y,roof(y)],.041,S.rim);
    }
    for(let k=1;k<5;k++){
      const z=roof(edge[k]);
      beam([x,1.16,z],[x,edge[k],z],.045,S.frame);
    }
    const u=x===L?30.125:36.975;
    for(const dx of [-.19,.19])tube([u+dx,1.58,6.08],[x,4.42,5.51],.059,S.steel);
    tube([u,1.58,6.085],[u,1.58,9.75],.085,S.steel);
    for(let i=0;i<4;i++){
      const h=6.14+i*.897;
      const out=4.50-(h+.897-5.60)*3.33/4.75;
      tube([u,1.58,h],[x,out,h+.897],.041,S.steel);
      tube([u,1.58,h+.897],[x,out,h],.037,S.rim);
    }
  }
  // The lower W braces are visible through the slope, and through the
  // transom when standing below it. Each bay has a centre tie and plates.
  for(let k=0;k<=8;k++){
    const pitch=(R-L)/8,x=L+k*pitch;
    beam([x,1.069,5.855],[x,1.069,10.35],.044,S.frame);
    tube([x,1.063,6.41],[x,1.23,6.41],.062,S.rim,7);
    if(k===8)break;
    const c=x+pitch/2;
    tube([x,1.082,7.63],[c,1.082,6.408],.022,S.frame,6);
    tube([c,1.082,6.408],[x+pitch,1.082,7.63],.022,S.frame,6);
    tube([c,1.087,6.412],[c,1.087,7.607],.014,S.rim,5);
    for(const y of [x,x+pitch]){
      tube([y,1.119,5.884],[2*c-y,1.119,6.43],.021,S.frame,5);
    }
    tube([x,1.103,7.63],[x+pitch,1.103,8.924],.017,S.rim,5);
    tube([x+pitch,1.103,7.63],[x,1.103,8.924],.017,S.rim,5);
  }
  for(const z of [5.89,6.415,7.627,8.927,10.33]){
    beam([L,1.094,z],[R,1.094,z],z>9?.068:.043,S.frame);
  }
  // The last bay lands on the tiled reveal. The face of the pier
  // otherwise swallows the stile and leaves only bolt ends in sight.
  for(const x of [L+.9875,R-.9875]){
    band(x-.044,x+.044,5.593,10.352,1.031,1.185,S.frame);
    for(const z of [5.89,6.415,7.627,8.927]){
      band(x-.063,x+.063,z-.071,z+.071,1.15,1.189,S.rim);
    }
  }
  // A front lattice beneath the third support carries the pendants.
  for(const x of [30.18,31.232,32.38,33.55,34.72,35.868,36.92]){
    tube([x,1.134,7.61],[x,3.29,7.17],.021,S.steel,6);
  }
  for(const z of [7.074,7.40])tube([30.15,3.089,z],[36.95,3.089,z],.024,S.steel,7);
  for(let i=0;i<12;i++){
    const s=30.15+6.8*i/12;
    tube([s,3.089,i%2?7.4:7.074],[s+6.8/12,3.089,i%2?7.074:7.4],.018,S.steel,6);
  }
  for(const x of [30.12,36.98]){
    band(x-.155,x+.155,5.504,5.809,1.141,1.213,S.rim);
    for(const k of [-.101,.101])for(const z of [5.57,5.756]){
      tube([x+k,1.21,z],[x+k,1.247,z],.023,S.inox,6);
    }
    tube([x,1.2,5.644],[x,4.366,5.556],.059,S.steel,8);
    tube([x,1.225,5.65],[x,1.573,6.182],.046,S.steel,8);
  }
  // Separate spun metal rim, recessed lens and drop rods for three lights.
  beam([L,2.016,roof(2.016)-.04],[R,2.016,roof(2.016)-.04],.069,S.rim);
  for(const x of [mid-1.148,mid,mid+1.148]){
    tube([x,2.016,roof(2.016)-.04],[x,2.016,6.57],.018,S.mirror);
    tube([x,2.016,6.616],[x,2.016,6.645],.174,S.steel,12);
    tube([x,2.016,6.433],[x,2.016,6.623],.195,S.gold,16);
    tube([x,2.016,6.414],[x,2.016,6.458],.194,S.wood,16);
    tube([x,2.016,6.402],[x,2.016,6.417],.157,S.night>.27?S.lamp:tintBy(S.gold,.69),16);
  }
}

function foyer(F,S,glass,api){
  const {addDoor}=api;
  const {mesh,face,band,pt,at,tube}=F;
  // Shallow glazed vestibule only. The rear of the drum remains the
  // boundary of the surveyed outdoor walk, not a fictitious route indoors.
  face(29.8,37.3,3.17,10.37,.04,tintBy(S.smoke,.524),tintBy(S.glass,.566));
  // A shallow reveal *behind* the inner glass, lit from the transom.
  // The inner leaf is separate from the rear wall so the side reveals,
  // overhead strip lights and sill move in parallax through the drum.
  const lower=3.248,lintel=5.49,leaf=.695;
  // Alpha stores a material ID. Both ends of a colour gradient must
  // use the same finish or it interpolates through unrelated shaders.
  const bright=S.night>.35?S.warm:tintBy(S.inox,.91);
  const glow=[bright[0],bright[1],bright[2],S.night>.35?S.warm[3]:GLAZING];
  const doorShade=tintBy(S.glass,.67);
  const panel=(a,b,z,h,d,c)=>glass.quad([pt(a,d,z),pt(b,d,z),pt(b,d,h),pt(a,d,h)],north,c);
  band(29.81,37.29,3.204,lower,.017,1.184,S.rim);
  band(29.81,37.29,lintel,lintel+.113,.025,1.18,S.frame);
  for(const offset of [-2.52,-1.36,-.52,.52,1.36,2.52]){
    const x=mid+offset;
    band(x-.122,x+.122,lintel-.044,lintel,.208,.58,S.steel);
    band(x-.094,x+.094,lintel-.05,lintel-.04,.225,.56,S.lamp);
  }
  for(let j=0;j<=8;j++){
    const x=29.8+j*.9375;
    band(x-.029,x+.029,3.21,10.36,.061,.131,S.frame,false);
    if(j<8){
      const c=S.night>.35?tintBy(S.warm,.61):tintBy(S.glass,.512+.106*(j%3));
      face(x+.043,x+.899,lower,5.23,.072,tintBy(c,.362),c);
      band(x+.046,x+.882,3.30,3.373,.087,.325,S.rim);
      band(x+.045,x+.892,5.181,5.231,.09,.221,S.rim);
      face(x+.045,x+.902,5.246,5.46,.118,tintBy(c,.92),glow);
      // Returns and a narrow inner frame are also visible at close range.
      const left=j%2===0;
      const u=left?x+.094:x+.839;
      band(u-.041,u+.041,lower,lintel,.084,.443,left?S.rim:S.steel);
      face(u-.015,u+.015,lower+.07,lintel-.036,.448,S.inox);
      if(j===1||j===6){
        band(x+.22,x+.712,4.343,4.988,.095,.149,S.wood);
        face(x+.237,x+.695,4.371,4.958,.155,S.inox);
        for(let n=0;n<5;n++)face(x+.285,x+.59+.05*(n%2),4.45+.086*n,4.476+.086*n,.161,S.rim);
      }
      if(j===2||j===5){
        band(x+.17,x+.724,lower,4.01,.1,.528,S.ink);
        band(x+.166,x+.732,4.004,4.038,.088,.559,S.steel);
      }
      if(j===3||j===4){
        const s=mid+(j===3?-.121:.121);
        panel(x+.009,x+.928,lower+.053,lintel,leaf,doorShade);
        for(const h of [lower,lintel-.099])band(x,x+.936,h,h+.095,leaf-.035,leaf+.051,S.steel);
        tube([s,leaf+.128,4.018],[s,leaf+.128,4.778],.019,S.inox);
        for(const h of [4.06,4.736])tube([s,leaf-.013,h],[s,leaf+.128,h],.021,S.steel);
        for(let n=0;n<7;n++) {
          const u=x+.084+n*.126;
          face(u,u+.031,4.43,4.461,leaf+.006,S.inox);
        }
        // Soft falloff from the overhead light on the jamb.
        face(x+.128,x+.808,5.03,5.139,.143,tintBy(c,.89),tintBy(glow,.76));
      }
    }
  }
  for(const q of [-1,1]){
    const x=mid+q*.951;
    band(x-.044,x+.044,lower,lintel,.055,leaf+.009,S.frame);
    face(x-.016,x+.016,lower,lintel,leaf+.018,S.steel);
  }
  band(mid-.015,mid+.015,lower,lintel,leaf-.012,leaf+.015,S.rim);
  band(mid-.78,mid+.78,3.215,3.264,.652,1.922,S.ink);
  for(let j=0;j<17;j++){
    const t=.68+j*.072;
    band(mid-.76,mid+.76,3.261,3.27,t,t+.04,S.rim,false);
  }
  for(const z of [5.53,6.43,7.42,8.35,9.27])band(29.8,37.3,z-.037,z+.042,.082,.218,S.ink);
  for(const q of [-1,1]){
    const x=mid+q*drumRadius;
    const p=mid+3.05*q;
    const a=Math.min(x,p),b=Math.max(x,p);
    const d=drumT-22.3;
    panel(a,b,3.23,drumLintel,d,S.pane);
    band(a,b,3.235,3.32,d-.04,d+.043,S.mirror);
    band(a,b,drumLintel-.07,drumLintel+.014,d-.052,d+.064,S.frame);
    for(const t of [a,(a+b)/2,b])band(t-.034,t+.034,3.25,drumLintel,d-.039,d+.033,S.mirror);
    for(let j=0;j<14;j++){
      const x=a+.068+j*(b-a)/14;
      face(x,x+.031,4.43,4.461,d+.01,S.inox);
    }
    const u=(a+b)/2-q*.108;
    tube([u,d+.13,3.96],[u,d+.13,4.67],.023,S.inox);
    for(const h of [3.99,4.64])tube([u,d+.027,h],[u,d+.13,h],.019,S.inox);
  }
  glass.quad([pt(29.8,1.16,5.59),pt(37.3,1.16,5.59),pt(37.3,1.16,10.34),pt(29.8,1.16,10.34)],north,S.blue);
  const cy=drumT-22.3;
  const head=drumLintel, r=drumRadius, drumTop=head+.377;
  const arc=(t,r,z)=>pt(mid+r*Math.sin(t),cy+r*Math.cos(t),z);
  for(let j=0;j<48;j++){
    const a=-Math.PI/2+j*Math.PI/48,b=a+Math.PI/48;
    const n=north.map((v,k)=>v*Math.cos((a+b)/2)+east[k]*Math.sin((a+b)/2));
    const strip=(m,r,h,k,c)=>m.quad([arc(a,r,h),arc(b,r,h),arc(b,r,k),arc(a,r,k)],n,c);
    strip(mesh,r+.025,head,drumTop,S.mirror);
    if(j%6===0){
      const v=r+.03;
      mesh.quad([arc(a,v,head),arc(a+.005,v,head),arc(a+.005,v,drumTop),arc(a,v,drumTop)],n,S.rim);
    }
    for(const z of [head-.017,drumTop-.012]){
      strip(mesh,r+.034,z,z+.026,S.frame);
      strip(mesh,r+.04,z+.024,z+.041,S.mirror);
    }
    const p=pt(mid,cy,head-.016);
    mesh.quad([p,arc(a,r+.035,head-.016),arc(b,r+.035,head-.016),p],down,tintBy(S.rim,.67));
    const q=pt(mid,cy,drumTop+.024);
    mesh.quad([q,arc(a,r+.035,drumTop+.024),arc(b,r+.035,drumTop+.024),q],[0,0,1],S.rim);
    if(Math.abs((a+b)/2)>doorArc){
      strip(glass,r,3.235,head-.012,S.pane);
      if(j%12===5)strip(mesh,r+.001,3.343,head-.014,S.mirror);
      strip(mesh,r+.01,3.227,3.332,S.mirror);
      strip(mesh,r+.012,3.321,3.337,S.rim);
    }
  }
  for(const q of [-1,1]){
    const [p]=arc(q*doorArc,r,0);
    const [x,y]=i1st(p);
    tube([x,y-22.3,3.21],[x,y-22.3,head],.034,S.inox);
    for(const z of [3.317,5.731])tube([x,y-22.3,z],[x,y-22.3,z+.063],.046,S.steel);
  }
  band(mid-.138,mid+.138,head+.138,head+.195,cy+r+.026,cy+r+.052,S.ink);
  face(mid-.098,mid+.093,head+.146,head+.157,cy+r+.055,S.rim);
  addDoor({kind:"curved",a:at(mid-r,cy),b:at(mid+r,cy),n:north.slice(0,2),
    z0:pt(0,0,3.23)[1],z1:pt(0,0,head-.014)[1]});
  entrancePlates(F,S,api);
}

// Sign positions from the near photograph. Its seven directory rails can
// be counted. Small individual department names are not reliably legible.
function entrancePlates(F,S,{textWidth,planeText}){
  const {face,band,tube,pt,mesh}=F;
  const label=(x,y,z,string,size,color,stroke=.071,gap=.013)=>{
    const plane={P:(u,v,d)=>pt(x-u,y+d,z+v),N:north,U:west,V:[0,0,1]};
    const opt={stroke,gap,d0:.0018,d1:.0058};
    planeText(mesh,plane,string,-textWidth(string,size,opt)/2,-size/2,size,opt,color,S.rim);
  };
  const {s,t,width:w,z,height:h}=directory,d=t-22.3;
  for(const x of [s-.476,s+.476]){
    tube([x,d-.033,3.22],[x,d-.033,z+h+.017],.022,S.inox);
    tube([x,d-.033,3.221],[x,d-.033,3.258],.063,S.steel);
  }
  band(s-w/2,s+w/2,z,z+h,d-.058,d,S.rim);
  for(let k=0;k<7;k++){
    const lo=z+.008+k*h/7;
    face(s-.432,s+.432,lo,lo+.106,d+.006,tintBy(S.inox,1.013+.737*S.night));
    for(let i=0;i<14;i++){
      const u=s-.355+i*.052;
      const width=.017+.012*Math.sin(i*151.24+k*714.38);
      face(u,u+width,lo+.034,lo+.072,d+.009,tintBy(S.rim,1.469));
      if((i+3*k)%7>1)face(u+.03,u+.043,lo+.042,lo+.069,d+.009,S.rim);
    }
  }
  const a=mid+3.162;
  band(a-.096,a+.096,4.596,5.135,1.148,1.18,S.wood);
  face(a-.089,a+.089,4.603,5.128,1.184,tintBy(S.wood,.405));
  for(const [k,ch] of [..."石川台1号館"].entries()){
    label(a,1.185,5.062-k*.079,ch,.066,tintBy(S.gold,1.28));
  }
  const x=mid-3.234;
  band(x-.261,x+.261,4.684,4.944,1.146,1.18,S.inox);
  face(x-.253,x+.253,4.691,4.937,1.184,tintBy(S.red,1.34));
  label(x,1.185,4.867,"建物内禁煙",.074,S.inox,.082,.018);
  label(x,1.185,4.782,"NO SMOKING",.044,S.inox,.132,.009);
  label(x,1.185,4.728,"IN THIS BUILDING",.032,S.inox,.124,.008);
  const m=markerT-22.3;
  const blue=tintBy([.124,.241,.636,1],1-.746*S.night);
  tube([i1MarkerS,m,3.218],[i1MarkerS,m,3.402],.204,blue,16);
  tube([i1MarkerS,m,3.388],[i1MarkerS,m,3.436],.167,tintBy(blue,1.134),16);
  tube([i1MarkerS,m,3.432],[i1MarkerS,m,4.195],.133,S.steel,16);
  tube([i1MarkerS,m,4.19],[i1MarkerS,m,4.217],.141,S.rim,16);
  face(i1MarkerS-.103,i1MarkerS+.103,3.475,4.184,m+.135,tintBy(S.inox,1.217+S.night*.822));
  face(i1MarkerS-.095,i1MarkerS+.095,4.118,4.182,m+.137,S.gold);
  for(const [k,ch] of [..."遺失物センター"].entries()){
    label(i1MarkerS,m+.14,4.064-k*.086,ch,.073,S.ink,.086);
  }
}

// Put the tiles just above a continuous bed of mortar. The same profile
// defines the walking height, including the small fall on the return.
function rampTiles(mesh,F,S,length,half,rise,tint=x=>x) {
  const p=(s,t,d=0)=>F.pt(s,t,s/length*rise+d);
  const bed=tint(tintBy(S.shade,.737)),cap=tint(tintBy(S.inox,1.321));
  const rows=Math.round(length/.179),cols=Math.round(2*half/.179);
  const a=p(0,-half),b=p(length,-half),c=p(length,half),d=p(0,half);
  mesh.quad([a,b,c,d],null,bed);
  for(const [u,v] of [[a,b],[b,c],[c,d],[d,a]]){
    const floor=F.pt(0,0,0)[1]-1.18;
    mesh.quad([[u[0],floor],[v[0],floor],v,u],null,S.wall);
  }
  for(let j=0;j<rows;j++)for(let k=0;k<cols;k++) {
    const x=length*j/rows+.002,y=length*(j+1)/rows-.002;
    const l=half*(2*k/cols-1)+.002,r=half*(2*(k+1)/cols-1)-.002;
    const shade=.961+.029*Math.sin(51*j+95*k);
    mesh.quad([p(x,l,.004),p(y,l,.004),p(y,r,.004),p(x,r,.004)],null,tintBy(cap,shade));
  }
}
export function ishikawadaiRamp(mesh,sl,night,tint){
  const [a,b]=sl.xy,[z0,z1]=sl.prof.e;
  const F=wallFrame(mesh,a,b,-1,z0+.011);
  rampTiles(mesh,F,palette(night),F.length,sl.hw+.014,z1-z0,tint);
}

// The east plinths do not have enough evidence to label them as seats.
// The rims, three pale caps and greenery remain visible in the approach shot.
function apron(F,S) {
  const {mesh,band,face,tube,pt}=F;
  for(const [a,b,z,posts] of [[40.70,43.4,3.60,[42.2]],[45.90,49.9,3.76,[47.2,48.9]]]){
    band(a-.074,b+.074,z-.04,z+.054,.038,2.576,S.shade);
    band(a-.061,b+.061,z+.043,z+.109,.039,2.566,S.wall);
    for(const x of posts){
      tube([x,1.96,z+.1],[x,1.96,4.439],.025,S.rim);
      tube([x,1.96,4.409],[x,1.96,4.594],.089,S.night>.27?S.lamp:[.921,.936,.937,.5],8);
      tube([x,1.96,4.594],[x,1.96,4.646],.077,S.inox,8);
    }
  }
  // Sloping tile cheeks are continuous below both handrail runs. Keep
  // their bottom edges below the lower driveway rather than following DEM.
  const strip=(a,b,t,h,k,w)=>{
    const A=pt(a,t,h),B=pt(b,t,k),C=pt(b,t-w,k),D=pt(a,t-w,h);
    mesh.quad([pt(a,t,2.15),pt(b,t,2.15),B,A],north,S.wall);
    mesh.quad([pt(a,t-w,2.15),pt(b,t-w,2.15),C,D],north.map(v=>-v),S.shade);
    mesh.quad([A,B,C,D],null,S.wall);
    mesh.quad([pt(b,t,2.15),pt(b,t-w,2.15),C,B],east,S.wall);
    mesh.quad([pt(a,t,2.15),pt(a,t-w,2.15),D,A],west,S.wall);
  };
  strip(17.39,28.02,1.97,2.933,3.487,.24);
  strip(15.60,17.4,3.968,3.102,3.102,.235);
  strip(17.4,25.415,3.968,3.102,2.671,.235);
  band(39.412,53.01,2.204,3.25,4.512,4.584,S.wall);
  band(39.386,53.05,3.244,3.30,4.494,4.608,S.course);
  // Four pale squares can be located, but their markings are unresolved.
  for(const x of [42.62,46.77,48.65,51.65]){
    face(x-.159,x+.159,2.914,3.147,4.597,S.shade);
    face(x-.151,x+.151,2.932,3.147,4.601,tintBy(S.inox,1.237));
    face(x-.016,x+.033,2.962,3.105,4.604,S.steel);
  }
  for(let j=0;j<7;j++){
    const x=39.454+j*2.251;
    face(x-.016,x+.016,2.274,3.241,4.59,tintBy(S.shade,.943));
  }
  const lower=wallFrame(mesh,F.at(25.521,3.328),F.at(28.01,3.328),-1,pt(0,0,2.263)[1]);
  rampTiles(mesh,lower,S,lower.length,1.393,0);
  // A short tiled return closes each cheek at the roadside. The first
  // bracket runs around the corner, below the stair rail, in i1ent4.
  const tile=tintBy(S.wall,1.117);
  band(25.525,25.743,2.18,2.664,3.731,4.894,tile);
  band(25.52,25.748,2.656,2.683,3.728,4.897,tile);
  band(27.772,28.001,2.18,2.67,4.392,4.894,tile);
  band(27.767,28.006,2.661,2.684,4.39,4.898,tile);
  for(const side of [27.772,27.992]){
    const A=pt(side,2.006,3.535),B=pt(side,4.512,2.669);
    mesh.quad([pt(side,2.006,2.18),pt(side,4.512,2.18),B,A],side<27.9?west:east,tile);
  }
  mesh.quad([pt(27.772,2.006,3.535),pt(27.992,2.006,3.535),pt(27.992,4.512,2.669),
    pt(27.772,4.512,2.669)],null,tile);
  band(25.33,25.695,2.18,2.674,3.727,3.978,tile);
  // Two bars at the top. The lower wall has one at arm height, on
  // short, L-shaped brackets (runs on the west and south of the landing).
  const steel=S.mirror;
  const rod=(a,b,r=.022)=>tube(a,b,r,steel,8);
  const line=(a,b,y,h,k,r)=>rod([a,y,h],[b,y,k],r);
  line(17.4,27.89,.43,3.52,4.146);
  line(17.4,27.89,.43,3.196,3.822,.017);
  for(let j=0;j<=6;j++){
    const x=17.4+j*1.747,z=3.52+j*.1043;
    rod([x,.43,z-.93],[x,.43,z],.021);
    tube([x,.43,z-.912],[x,.43,z-.881],.047,S.rim);
  }
  line(17.45,25.65,2.13,3.344,2.902);
  line(25.65,27.597,2.13,2.902,2.902);
  const elbow=(cx,cy,r,start,z)=>{
    const at=j=>[cx+Math.cos(start+j*Math.PI/12)*r,cy+Math.sin(start+j*Math.PI/12)*r,z];
    for(let j=0;j<6;j++)rod(at(j),at(j+1));
  };
  elbow(27.597,2.183,.053,-Math.PI/2,2.902);
  rod([27.65,2.182,2.902],[27.65,4.546,2.902]);
  rod([27.65,4.546,2.902],[27.65,4.546,2.599]);
  rod([27.65,4.546,2.599],[27.811,4.546,2.599]);
  for(let j=0;j<8;j++){
    const x=17.63+j*1.379,z=Math.max(2.902,3.344-(x-17.45)*.442/8.2);
    rod([x,2.13,z],[x,2.13,z-.128],.012);
    rod([x,2.13,z-.128],[x,1.917,z-.128],.012);
    tube([x,1.969,z-.128],[x,1.987,z-.128],.038,S.steel);
  }
  for(const y of [2.89,4.237]){
    rod([27.65,y,2.907],[27.65,y,2.729],.012);
    rod([27.65,y,2.729],[27.821,y,2.729],.012);
    tube([27.761,y,2.729],[27.779,y,2.729],.038,S.steel);
  }
  // Turn down and tie into the outer wall. There are two tubes on
  // the return and a small mounting plate below the top tube.
  for(const [x,h] of [[25.635,3.061],[25.816,2.906]]){
    const k=x<25.7?3.85:3.632;
    const end=x<25.7?4.714:4.58;
    if(x>25.7){
      // Short return is bracketed to the inside of the wall.
      rod([25.29,k,h],[25.29,k,2.589]);
      rod([25.29,k,2.589],[25.29,3.796,2.589],.016);
      tube([25.29,3.712,2.589],[25.29,3.754,2.589],.041,S.steel,8);
    }
    line(25.29,x-.055,k,h,h);
    elbow(x-.055,k+.055,.055,-Math.PI/2,h);
    rod([x,k+.055,h],[x,end,h]);
    rod([x,end,h],[x,end,2.644]);
    if(x>25.7){
      rod([x,end,2.644],[25.725,end,2.644],.016);
      rod([x,k+.32,h],[x,k+.32,2.58],.013);
      rod([x,k+.32,2.58],[25.725,k+.32,2.58],.014);
    }else tube([x,end,2.678],[x,end,2.703],.053,S.steel,10);
  }
  // Inset drain with a perimeter rim, two tie bars and narrow slots.
  band(25.746,27.757,2.252,2.279,4.68,4.837,S.ink);
  const rim=tintBy(S.rim,1.231);
  for(const t of [4.681,4.707,4.81,4.826])band(25.744,27.758,2.273,2.283,t,t+.01,rim,false);
  for(let j=0;j<68;j++){
    const x=25.754+j*.02965;
    band(x,x+.009,2.275,2.286,4.685,4.829,rim,false);
  }
  // The paired orange lines are on the north road, clear of the ramp.
  // Dimensions from rays through i1ent2. Three lids run past the drain
  // in i1ent4. The small covers further west are only visible side-on.
  const paint=tintBy([.97,.63,.25,1],1-.64*S.night);
  for(const [a,b,c,d] of [[14.28,24.96,6.93,7.05],[14.26,19.94,4.75,4.86],
      [21.12,24.21,4.75,4.86],[14.28,14.38,4.81,7],[19.83,19.95,4.59,7],[24.17,24.27,4.93,7]]){
    mesh.quad([pt(a,c,2.282),pt(b,c,2.282),pt(b,d,2.282),pt(a,d,2.282)],[0,0,1],paint);
  }
  for(const [x,t,r] of [[25.01,5.41,.33],[26.205,5.43,.33],[27.206,5.42,.33],[17.13,5.11,.29],[15.09,5.11,.29]]){
    const q=(u,v,z)=>pt(x+r*u,t+r*v,z);
    const rim=tintBy(S.rim,.89),iron=tintBy(S.shade,.923);
    const disk=(k,h,c)=>{
      for(let j=0;j<20;j++){
        const a=j*Math.PI/10,b=(j+1)*Math.PI/10;
        const p=theta=>q(k*Math.cos(theta),k*Math.sin(theta),h);
        mesh.quad([p(a),p(b),q(0,0,h),q(0,0,h)],[0,0,1],c);
      }
    };
    disk(1,2.272,rim);
    disk(.92,2.283,iron);
    disk(.856,2.287,rim);
    const a=x*.197,cs=Math.cos(a),sn=Math.sin(a);
    const grate=(u,v)=>q(cs*u+sn*v,-sn*u+cs*v,2.294);
    // Alternate the direction of the short cast ribs in each block.
    for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
      if(i*i+j*j>25)continue;
      const mark=(a,b)=>(i+j)%2?grate(i*.144+b,j*.144+a):grate(i*.144+a,j*.144+b);
      for(const off of [-.037,.016]){
        mesh.quad([mark(-.055,off),mark(.061,off),mark(.061,off+.033),
          mark(-.055,off+.033)],[0,0,1],iron);
      }
    }
    disk(.215,2.298,tintBy(S.shade,.98));
    disk(.172,2.302,tintBy(S.shade,.704));
    for(const j of [-1,1])mesh.quad([q(j*.53,-.061,2.298),q(j*.645,-.061,2.298),
      q(j*.645,.063,2.298),q(j*.53,.063,2.298)],[0,0,1],S.ink);
  }
}


// The pale enclosure in IMG_0729 121.99 and IMG_1139 76.81 is on the
// lower road. Only the silhouette, dark foot and shallow pitched cap
// are reconstructed. Its purpose is not identified.
function eastCabinet(F,S){
  const {mesh,pt,band,face}=F;
  const x=40.596,y=41.488,d=5.822;
  band(x-.053,y+.053,2.205,2.33,5.216,d+.046,S.shade);
  band(x,y,2.296,2.674,5.254,d,S.rim);
  band(x+.015,y-.015,2.652,3.563,5.27,d-.008,S.inox);
  band(x+.029,y-.029,3.562,3.772,5.292,5.346,S.steel);
  for(const s of [x+.011,y-.011]){
    const p=pt(s,d,3.568);
    mesh.quad([p,pt(s,5.278,3.573),pt(s,5.278,3.778),p],s<x+.1?west:east,S.steel);
  }
  mesh.quad([pt(x-.011,d+.037,3.574),pt(y+.011,d+.037,3.574),pt(y+.011,5.243,3.797),
    pt(x-.011,5.243,3.797)],null,S.inox);
  band(x-.014,y+.014,3.537,3.578,d-.018,d+.039,S.steel);
  face(x-.017,y+.017,3.43,3.58,d+.042,[.152,.375,.534,1]);
  face(x+.129,y-.13,3.388,3.429,d+.01,S.ink);
  face(x+.049,y-.049,2.732,3.453,d,S.steel);
  face(x+.055,y-.055,2.745,3.446,d+.004,S.inox);
  face(x+.038,y-.038,2.585,2.608,d+.008,S.ink);

  // Separate grey post, blue cap and stacked blades in i1-2. Point
  // clusters at 4.6–4.77 m and on the north arm at 3.68–3.95 m.
  // The lettering isn't legible at this distance.
  const {s,t}=i1Guide, v=t-22.3;
  F.tube([s,v,2.214],[s,v,4.618],.042,S.steel,10);
  F.tube([s,v,2.235],[s,v,2.421],.067,S.rim,10);
  const frame=angle=>wallFrame(mesh,F.at(s,v),F.at(s+Math.cos(angle),v+Math.sin(angle)),-1,pt(0,0,0)[1]);
  const navy=tintBy([.138,.328,.439,1],1-.71*S.night);
  frame(.147).band(-.254,.254,4.548,4.763,-.191,.191,navy);
  for(let j=0;j<4;j++){
    const f=frame(.147+j*Math.PI/2);
    const scale=j%2?.123:.192;
    f.face(-scale,scale,4.643,4.676,j%2?.255:.192,S.inox);
    f.face(-scale*.64,scale*.64,4.604,4.616,j%2?.255:.192,S.inox);
  }
  for(const [angle,top,count] of [[.147,4.535,4],[Math.PI+.147,4.535,3],[Math.PI/2+.147,4.021,3]]){
    for(let i=0;i<count;i++){
      const z=top-i*.137,w=.634;
      const arrow=frame(angle);
      arrow.band(.018,w,z-.123,z,-.022,.022,S.frame);
      for(const sign of [-1,1]){
        const f=sign>0?arrow:frame(angle+Math.PI);
        f.face(sign*.105,sign*(i%2?.409:.453),z-.052,z-.034,.024,S.steel);
        f.face(sign*.107,sign*.325,z-.091,z-.08,.024,S.steel);
        for(const u of [-1,1])f.brace(sign*.534,z-.061+u*.038,sign*.588,z-.061,.026,.012,.005,S.inox);
      }
    }
  }
}

function entrance(F,S,glass,api){
  lantern(F,S,glass);
  foyer(F,S,glass,api);
  for(const x of i1RampPosts){
    // The front handrail climbs with the steps. The upper return does not
    // extend across the path leading to the switchback.
    const {pt,mesh,tube}=F;
    const head=i1LandingT-22.30;
    F.band(x-.122,x+.122,2.2,3.562,2.2,head,S.wall);
    for(const dx of [-.122,.122]){
      const edge=(d,z)=>pt(x+dx,d,z);
      mesh.quad([edge(head,2.2),edge(4.50,2.2),edge(4.50,2.585),edge(head,3.562)],dx<0?west:east,S.wall);
    }
    const side=x<mid?1:-1;
    F.band(x-.122,x+.122,2.2,2.585,4.46,4.5,S.wall);
    mesh.quad([pt(x-.122,4.50,2.585),pt(x+.122,4.50,2.585),pt(x+.122,head,3.562),pt(x-.122,head,3.562)],null,S.wall);
    for(const h of [0,.34]){
      const s=x+.05*side;
      tube([s,head,4.14-h],[s,4.48,3.16-h],.026,S.inox);
      tube([s,head,4.14-h],[s,2.20,4.14-h],.026,S.inox);
    }
    for(const d of [head,(head+4.48)/2,4.48]){
      const z=4.14-(d-head)*.98/(4.48-head);
      tube([x+.05*side,d,z-.62],[x+.05*side,d,z],.023,S.inox);
    }
    tube([x+.05*side,2.20,4.14],[x+.05*side,2.20,3.8],.026,S.inox);
  }
}

export function ishikawadaiOne(mesh,f,g0,night,glassy,api){
  const {addBeam,addTube}=api;
  const S=palette(night);
  const F=wallFrame(mesh,i1xy(0,22.3),i1xy(1,22.3),-1,g0);
  F.mesh=mesh;
  F.beam=(a,b,w,col)=>addBeam(mesh,F.pt(...a),F.pt(...b),w,col);
  F.tube=(a,b,w,col,n)=>addTube(mesh,F.pt(...a),F.pt(...b),w,col,n);
  if(f.id==="i1-bay"){
    entrance(F,S,glassy,api);
    return null;
  }
  if(f.id==="i1-base"){
    // Only contract the temporary opaque core. Sills, piers and both
    // ends close this strip. Keep the source footprint and walk boundary.
    api.ring[2]=i1xy(65.90,21.141);
    api.ring[3]=i1xy(1.20,21.141);
    lobby(F,S);
    apron(F,S);
    if(f.i1LowBed){
      // The soil and roadside edge are below the narrow strip of shrubs,
      // outside the tilework and clear of the two yellow parking bays.
      F.band(14.572,25.19,2.211,2.306,3.984,4.568,tintBy(S.wood,.55));
      for(let j=0;j<17;j++){
        const x=14.524+j*.634;
        F.band(x,x+.629,2.203,2.322,4.541,4.64,tintBy(S.shade,.849+.091*Math.cos(14*j)));
      }
    }
    if(f.i1Cabinet)eastCabinet(F,S);
    return {...f,joints:null,panels:null,windows:f.windows.filter(w=>i1st(toXY(w.coords[0]))[1]<22)};
  }
  const back=wallFrame(mesh,i1xy(0,.35),i1xy(1,.35),1,g0);
  back.mesh=mesh;
  if(f.id==="i1-e"){
    labs(F,S,37.29,65.90,5,9,6,true);
    labs(back,S,29.5,65.9,4,9,6,false);
  } else {
    labs(F,S,1.20,29.80,0,4,4,true);
    labs(back,S,1.20,29.5,0,4,4,false);
  }
  // Keep the existing pair of openings on the upper west return. The
  // southern end of this wall is inside the stepped roof extension.
  const windows=f.windows?.filter(w=>{
    const [a,b]=w.coords.map(p=>i1st(toXY(p)));
    return Math.abs(a[0]-b[0])<.05 && (a[0]>30||a[1]>11);
  });
  return {...f,windows,joints:null};
}

// Railing and base remain separate authored objects. The two top bars
// start on the high run. Profiles use the same TP heights as i1PavedRamp.
export function i1RampRail(mesh,f,night,addTube){
  const upper=f.id==="i1-ramp-div-rail";
  if((!upper&&f.id!=="i1-ramp-n-rail")||f.kind!=="rail"||f.coords?.length!==2||
     f.thickness!==.05||f.height!==.85||!f.rim||f.base||f.style||f.bars)return false;
  const [a,b,d]=upper?[17.5,27.90,1.85]:[15.70,25.30,3.85];
  if(!f.coords.every((p,i)=>{
    const [s,t]=i1st(toXY(p));
    return Math.hypot(s-(i?b:a),t-22.3-d)<.024;
  }))return false;
  const S=palette(night);
  const at=(x,z)=>[i1xy(x,22.30+d),27.70+z];
  const height=x=>upper?3.592+.548*(x-17.4)/10.6:3.496-.435*Math.max(0,x-17.4)/7.9;
  const row=upper?[a,19.225,20.945,22.683,24.425,26.157,b]:[a,17.4,19.04,20.64,22.16,23.74,b];
  for(const x of row){
    const z=height(x),bottom=z-(upper?.726:.51);
    addTube(mesh,at(x,bottom-.056),at(x,z),.021,S.mirror,8);
    addTube(mesh,at(x,bottom),at(x,bottom+.025),.046,S.steel,8);
  }
  for(const h of [0,.288])for(let j=1;j<row.length;j++){
    const x=row[j-1],y=row[j];
    addTube(mesh,at(x,height(x)-h),at(y,height(y)-h),h?.018:.023,S.mirror,8);
  }
  return true;
}
