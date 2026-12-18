// IMG_0729 138.76 / 138.86 and IMG_1139 77.51 / 77.61. The rack
// is on the visitor's left, the grey cabinet on the right of the
// inner doors. Preserve the clear width between the sliding leaves.
import { approach, exteriorPalette } from "./campus3dEntrance.js";
import { tintBy } from "./campus3dEnvelope.js";
import { THREE_LIGHTS, THREE_TILE } from "./campus3dIshikawadaiThreeMaterials.js";
import { threeShift } from "./campus3dIshikawadaiThreePlan.js";

// The 1F hall has an existing 3 m dropped ceiling. Keep the original
// lamp pattern and add only the trims around those fittings. All offsets
// below refer to the unshifted building, even after the door correction.
function threeFinishes(m,F,S,api,night){
  const {line}=approach(m,F,S,api);
  const at=(x,y,z)=>F.pt(x-threeShift,-y,z);
  const band=(x,X,y,Y,z,Z,col)=>F.band(x-threeShift,X-threeShift,z,Z,-Y,-y,col);
  const grey=S.color(0x696861,.5),seal=S.color(0x494944,.5);
  const cement=S.color(0xb6b3a9,.5),trim=S.color(0x96958e,.5);
  const black=S.color(0x444540,.5),aluminium=S.color(0x7a7972,.5);
  // The walking floor stays level. Keep mats and tracks above the tiles.
  const tile=[.24,.25,.245,THREE_TILE];
  const plan=(x,y)=>at(x,y,.097);
  m.quad([plan(.251,.246),plan(12.926,.246),plan(12.926,13.515),plan(.251,13.515)],[0,0,1],tile);
  if(api.addTube)for(const [s,y] of THREE_LIGHTS){
    const x=s-threeShift;
    line([x,-y,3.074],[x,-y,3.095],.096,aluminium,14);
    line([x,-y,3.061],[x,-y,3.076],.082,black,14);
    line([x,-y,3.056],[x,-y,3.07],.068,night>.1?[1,.909,.748,.5]:[1,.988,.933,.5],14);
  }
  // Perimeter reveal, skirting and liner on either side of the existing
  // 1 m door at the far end of the seating area. Leave the opening free.
  for(const [a,b] of [[.247,4.778],[5.823,10.802]]){
    band(12.885,12.942,a,b,.092,.198,grey);
    band(12.89,12.939,a,b,.191,.206,seal);
    const points=[at(12.91,a,.205),at(12.91,b,.205),at(12.91,b,3.064),at(12.91,a,3.064)];
    const c=tintBy(cement,a>5?.984:1.084);
    m.quadColors(points,[.119992,.992775,0],[tintBy(c,.794),tintBy(c,.752),c,tintBy(c,1.153)]);
    for(let d=a+1.2;d<b;d+=1.2)band(12.904,12.917,d,d+.006,.206,3.076,tintBy(c,.797));
  }
  for(const d of [4.753,5.806]){
    band(12.86,12.947,d,d+.038,.09,2.274,aluminium);
    band(12.856,12.88,d,d+.007,.09,2.269,seal);
  }
  band(12.857,12.957,4.752,5.844,2.228,2.274,aluminium);
  band(12.85,12.927,4.757,5.835,2.265,2.274,trim);
  band(12.843,12.958,.237,10.773,3.011,3.095,seal);
  band(12.721,12.861,.243,10.761,3.037,3.095,cement);
  band(.243,.348,.247,13.496,3.026,3.094,trim);
  band(.248,12.909,.247,.341,3.021,3.097,grey);
  for(const [a,b] of [[.248,3.246],[4.278,12.247]])band(a,b,13.465,13.552,.09,.198,grey);
  // Return the ceiling and both edges of the wind lobby to the high wall.
  band(1.921,5.299,.209,3.43,2.922,3.057,tintBy(cement,.674));
  for(const v of [.246,3.372])band(1.912,5.298,v,v+.076,2.829,2.989,grey);
  for(const u of [1.9,5.261])band(u,u+.062,.238,3.421,2.876,3.022,trim);
  // The corridor doors are centred on t=13.6. Keep the notices clear
  // of the apertures and add the small continuous return above them.
  band(.284,12.693,13.396,13.562,2.934,3.095,tintBy(cement,.822));
}


export function threeFixtures(mesh,west,night,api){
  const S=exteriorPalette(night*.419);
  const {block,box,line,label}=approach(mesh,west,S,api);
  const {band,face}=west;
  const floor=.09;
  if(mesh)threeFinishes(mesh,west,S,api,night);
  const pale=S.color(0xd4d2cb,.5),metal=S.color(0x87867f,.5),dark=S.color(0x333435,.5);
  const black=S.color(0x202322,.5),blue=S.color(0x1b4265,.5);
  const red=S.color(0xd34432,.5),wood=S.color(0xb1906f,.5);
  const ivory=S.color(0xf2f0e8,.5);
  // Front mat, inner mat and twin sill tracks. All four objects sit
  // below the stationary and moving panes. No contact bump on entry.
  if(mesh){
    for(const [a,b,d,e,c] of [[3.322,5.081,-1.353,-.396,blue],[3.289,5.114,-4.269,-3.53,dark]]){
      band(a-.027,b+.027,.091,.1,d-.026,e+.031,black,false);
      band(a,b,.098,.104,d,e,c,false);
      for(let i=1;i<=16;i++){
        const x=d+(e-d)*i/17;
        band(a,b,.104,.105,x,x+.01,tintBy(c,.891),false);
      }
    }
    for(const t of [-.302,-3.4]){
      band(3.34,5.06,.075,.103,t-.069,t+.058,metal);
      for(const u of [t-.037,t+.031])band(3.34,5.06,.103,.108,u-.009,u+.009,dark,false);
    }
  }

  // AED, its dark glazed inspection window and the slightly sloped top.
  box(5.191,5.635,-3.157,-2.765,floor,.716,pale);
  block(5.185,5.644,-3.177,-2.761,.708,1.03);
  if(mesh){
    band(5.185,5.642,.706,.807,-3.16,-2.761,black);
    band(5.18,5.651,.795,1.038,-3.173,-3.121,pale);
    face(5.199,5.628,.814,1.019,-3.117,red);
    label(5.439,-3.113,.866,"AED",.099,ivory,{gap:.015,stroke:.125});
    const heart=(x,z)=>line([x,-3.116,z],[x,-3.104,z],.029,ivory,8);
    heart(5.249,.946);heart(5.286,.946);
    for(const x of [5.225,5.311])line([x,-3.106,.937],[5.269,-3.106,.876],.015,ivory);
    face(5.252,5.575,.295,.653,-2.76,black);
    face(5.271,5.557,.314,.637,-2.755,S.color(0x363037,.5));
    face(5.361,5.461,.532,.591,-2.751,red);
    line([5.347,-2.751,.691],[5.488,-2.751,.691],.014,ivory);
    band(5.214,5.616,.093,.135,-3.151,-2.758,metal);
  }
  // The two old white and red primitives should not turn into a
  // second cabinet. The narrow upright left of the clear path is white.
  box(2.981,3.181,-3.079,-2.861,floor,1.122,ivory);
  if(mesh){
    band(2.935,3.212,.093,.132,-3.127,-2.813,metal);
    band(2.958,3.204,1.095,1.171,-3.104,-2.824,black);
    band(3.049,3.116,1.171,1.354,-3.042,-2.943,dark);
    band(2.992,3.171,1.229,1.533,-3.057,-2.934,dark);
    face(3.007,3.155,1.287,1.484,-2.931,S.color(0x435461,.5));
    face(3.028,3.139,1.245,1.262,-2.926,S.trim);
  }

  // Open umbrella slots, short handles and a shallow drip tray.
  box(2.603,2.934,-2.343,-.661,floor,.461,metal);
  if(mesh){
    band(2.598,2.946,.095,.152,-2.37,-.64,dark);
    for(const t of [-2.317,-.704])band(2.593,2.949,.136,.644,t-.037,t+.038,metal);
    for(const x of [2.619,2.903])band(x,x+.026,.473,.516,-2.335,-.653,black);
    for(let j=0;j<11;j++){
      const d=-2.284+j*.155;
      band(2.661,2.909,.245,.471,d,d+.121,j%2?pale:tintBy(pale,.884));
      band(2.614,2.917,.474,.514,d-.005,d+.009,dark);
    }
    const umbrellas=[[-1.083,.941,metal],[-1.523,1.014,dark],[-1.775,.893,red],[-2.076,1.067,pale]];
    for(const [t,h,coat] of umbrellas){
      line([2.762,t,.476],[2.759,t,h-.119],.038,coat);
      line([2.762,t,h-.125],[2.762,t,h],.009,dark);
      for(let i=0;i<5;i++){
        const pt=k=>[2.762,t+.041-.041*Math.cos(.628*k),h+.041*Math.sin(.628*k)];
        line(pt(i),pt(i+1),.008,coat,5);
      }
    }
  }
  // Two surfaces can be separated in the archived frontal photograph.
  // Keep each pump and label on its own tabletop.
  for(const [i,t] of [-1.034,-1.949].entries()){
    block(5.337,5.788,t-.412,t+.412,floor,.838);
    if(!mesh)continue;
    band(5.331,5.791,.782,.832,t-.411,t+.412,wood);
    for(const x of [5.372,5.748]){
      for(const v of [t-.368,t+.368])band(x-.016,x+.015,floor,.785,v-.015,v+.015,dark);
      band(x-.015,x+.014,.139,.173,t-.378,t+.383,dark);
    }
    band(5.382,5.733,.834,.842,t-.243,t+.199,pale,false);
    const x=5.594,d=t+.121;
    band(x-.059,x+.059,.841,1.005,d-.051,d+.051,ivory);
    face(x-.047,x+.047,.884,.963,d+.052,S.color(i?0x68b0b7:0xae5854,.5));
    line([x,d,1.004],[x,d,1.088],.015,metal);
    line([x-.026,d,1.088],[x+.066,d,1.088],.012,ivory);
  }
}

export function threeHall(mesh,west,night,api){
  const S=exteriorPalette(night*.462);
  const {block,box,line}=approach(mesh,west,S,api);
  const {band,face}=west;
  const birch=S.color(0xc9a478,.5),dark=S.color(0x3c4246,.5),edge=S.color(0x8a725d,.5);
  const metal=S.color(0xb4b8b2,.5);
  // A small shared table between the low lounge seats. Leave the
  // existing corridor and access to the internal stair unmodified.
  block(3.627,4.737,-7.891,-5.652,.09,.835);
  if(mesh){
    band(3.627,4.737,.782,.821,-7.891,-5.652,edge);
    band(3.631,4.734,.821,.835,-7.886,-5.655,birch);
    for(const t of [-7.591,-5.965]){
      line([4.186,t,.131],[4.186,t,.784],.054,metal);
      band(3.757,4.622,.094,.145,t-.106,t+.107,dark);
    }
  }
  // Monitor behind the left jamb and two back-wall notice strips.
  box(.943,1.903,-5.089,-4.741,.092,.821,metal);
  if(!mesh)return;
  band(.904,1.937,.805,.854,-5.158,-4.65,birch);
  band(1.383,1.493,.821,1.327,-4.997,-4.887,dark);
  band(.899,1.946,1.046,1.704,-5.038,-4.962,dark);
  face(.923,1.918,1.081,1.678,-4.959,S.color(0x203851,.5),S.color(0x506378,.5));
  for(const u of [4.984,8.031]){
    band(u,u+2.661,.885,2.154,-13.547,-13.49,metal);
    face(u+.042,u+2.608,.924,2.121,-13.488,dark);
    for(let j=0;j<4;j++){
      const v=u+.237+j*.539;
      face(v,v+.425,1.426,1.997,-13.48,S.rim);
      for(let i=0;i<4;i++)face(v+.034,v+.349,1.715+i*.049,1.721+i*.049,-13.474,metal);
    }
  }
}
