// 事務局の通りと百年記念館の入口。外壁の既存の窓と室内側の
// 可動扉を残し、写真の奥行きが分かる部材を離して配置する。
import { CURTAIN,finish } from "./campus3dSunMaterials.js";
import { frontage } from "./campus3dDistrictFront.js";
import { tintBy } from "./campus3dEnvelope.js";

function casing(e,S,a,b,z,h,d=0) {
  const {band}=e;
  const top=z+h;
  for(const x of [a,b]){
    band(x-.061,x+.061,z-.028,top+.073,d-.075,d+.094,S.trim);
    band(x-.044,x+.044,z+.016,top+.065,d+.093,d+.132,S.metal);
  }
  band(a-.051,b+.051,top-.095,top+.076,d-.04,d+.111,S.metal);
  band(a,b,top-.106,top-.074,d+.052,d+.119,S.ink);
  band(a,b,z-.019,z+.005,d-.068,d+.201,S.trim);
  const c=(a+b)*.5;
  band(c-.155,c+.155,top-.086,top+.01,d+.112,d+.157,S.ink);
  band(c-.023,c+.023,top-.042,top-.021,d+.157,d+.16,S.lamp);
}
function board(e,S,x,z,d,w,h,stands=false) {
  const {band,face}=e,a=x-w*.5,b=x+w*.5;
  if(stands)for(const s of [a+.19,x,b-.19]){
    band(s-.046,s+.046,-.16,z+.18,d-.082,d+.004,S.chalk);
    band(s-.091,s+.091,-.017,.11,d-.153,d+.077,S.cast);
  }
  band(a,b,z,z+h,d-.09,d,S.metal);
  face(a+.032,b-.032,z+.043,z+h-.034,d+.004,S.frame,finish(S.chalk,S.frame[3]));
  band(a-.063,b+.063,z+h-.01,z+h+.061,d-.144,d+.121,S.chalk);
  band(a-.018,b+.018,z-.031,z+.031,d-.093,d+.037,S.trim);
  // Individual notices are geometrical marks, never a copy of a notice.
  const step=(w-.22)/7;
  for(let i=0;i<7;i++){
    const u=a+.112+i*step;
    for(let j=0;j<2;j++){
      if((i+4*j)%5===3)continue;
      const y=z+.094+j*h*.432+Math.sin(i*2.614+j)*.021;
      face(u,u+.901*step,y,y+h*.363,d+.011,tintBy(S.chalk,1+.064*((i+2*j)%3)));
      face(u+.012,u+step*.794,y+h*.296,y+h*.33,d+.015,[S.faint,S.sage,S.brick,S.stone][(i+j)%4]);
      for(let p=0;p<3;p++)face(u+.024,u+step*(.742-.063*p),y+h*(.233-.049*p),y+h*(.242-.049*p),d+.015,S.frame);
    }
  }
  for(const s of [a+.015,b-.015,x])band(s-.018,s+.018,z+.031,z+h-.024,d,d+.032,S.metal);
}
function fixture(e,S,x,z,d){
  e.band(x-.156,x+.156,z,z+.101,d-.03,d+.146,S.joint);
  e.band(x-.126,x+.126,z-.039,z+.045,d+.048,d+.137,S.lamp);
}
function first({make,S}) {
  const e=make(1),{band,face}=e;
  casing(e,S,1.942,5.17,.313,2.493);
  // The high strip over the two outer leaves is made of narrow glass channels.
  face(.287,7.453,4.122,6.343,.019,tintBy(S.faint,1.147),S.chalk);
  // The fourth channel selects a material. Interpolating between two
  // material codes draws unrelated shaders in stripes across the pane.
  for(let j=0;j<24;j++){
    const a=.303+.297*j;
    face(a,a+.239,4.142,6.336,.022,finish(tintBy(S.sky,.98+.036*(j%4)),S.frame[3]),S.frame);
    band(a-.009,a+.011,4.139,6.34,.022,.056,S.sill,false);
  }
  for(const h of [4.093,6.341])band(.259,7.476,h,h+.062,.003,.106,S.metal);
  for(const x of [.146,7.592]){
    band(x-.155,x+.155,-.119,6.691,.008,.316,S.cast);
    band(x-.098,x-.064,-.056,6.69,.278,.333,S.sill);
    band(x+.08,x+.108,-.056,6.69,.307,.338,S.trim);
  }
  band(.227,7.502,3.925,4.084,-.063,.216,S.cast);
  const r=make(3);
  for(let i=0;i<12;i++){
    const t=.281+i*.719;
    r.face(t,t+.013,2.704+.302*(i%3),4.083,.016,S.trim);
  }
  for(const a of [1.55,5.937]){
    for(const d of [1.32,3.63])band(a-.083,a+.083,6.604,6.69,d,d+.166,S.lamp);
  }
  fixture(e,S,3.553,3.008,.056);
}
function crown({make,S}){
  const e=make(7);
  // Recesses and board joints visible in the soffit behind the fins.
  for(let j=0;j<=11;j++){
    const s=.066+(e.L-.12)*j/11;
    e.band(s-.014,s+.014,6.677,6.694,-4.1,1.997,tintBy(S.stone,.773));
  }
  for(let d=-3.6;d<2;d+=1.07)e.band(.068,e.L-.091,6.673,6.697,d,d+.023,S.trim);
  for(let j=0;j<23;j++)e.face(.062+j*.8567,.79+j*.8567,6.739,6.799,2.003,S.trim);
}
function second({make,S}){
  const e=make(1);
  casing(e,S,.242,1.969,.304,2.244);
  e.band(.083,2.182,2.676,2.724,.218,.846,S.trim);
  e.band(.711,1.663,2.641,2.686,.483,.604,S.lamp);
  // Rail and two sockets on the side next to the approach.
  for(const d of [.187,1.032]) {
    e.band(.158,.206,.069,1.124,d-.025,d+.025,S.metal);
    e.band(.126,.237,.061,.158,d-.055,d+.055,S.trim);
  }
  e.rail(.184,.184,.079,1.132,1.119,.925,S.chalk,.046);
  e.rail(.184,.184,.101,1.115,.796,.602,S.chalk,.039);
  const side=make(2);
  for(let j=1;j<=4;j++)side.band(j*1.389-.51,j*1.389+.013,.809,.878,-.035,.155,S.sill);
}
function third({make,S}){
  const e=make(0),r=make(1);
  // A translucent corner projects beyond the two bands of strip windows.
  for(const [p,a,b,count] of [[e,14.849,18.753,2],[r,0,3.61,2]]){
    const y=[.237,1.197,2.595,3.712,5.351,6.959,8.329];
    for(let k=0;k<y.length;k++){
      p.band(a,b,y[k]-.038,y[k]+.038,.062,.185,S.metal);
      if(!k)continue;
      for(let i=0;i<count;i++){
        const l=a+(b-a)*i/count,H=a+(b-a)*(i+1)/count;
        const day=tintBy(S.sky,.904+.046*k-.019*i);
        p.face(l,H,y[k-1]+.024,y[k]-.029,.093,finish(k===1?S.faint:day,S.light[3]),tintBy(S.light,.949-.031*i));
        p.face(l+.048,H-.042,y[k]-.106,y[k]-.037,.099,S.frame);
      }
    }
    for(let k=0;k<=count;k++){
      const s=a+(b-a)*k/count;
      p.band(s-.044,s+.044,.221,8.347,-.018,.205,S.metal);
      p.band(s-.044,s-.019,.285,8.348,.204,.218,S.trim,false);
    }
    p.band(a,b,8.29,8.461,.034,.229,S.cast);
  }
  casing(e,S,12.419,14.064,.231,2.547,-2.177);
  board(e,S,16.57,.706,.88,2.525,1.405,true);
  for(let i=1;i<5;i++){
    const x=i*2.256;
    for(const [lo,hi] of [[.135,1.179],[2.019,5.095],[6.813,8.32]])e.face(x,x+.016,lo,hi,.034,S.trim);
  }
  for(const x of [11.683,14.516])fixture(e,S,x,2.562,-2.188);
  e.band(11.191,15.046,3.12,3.184,.576,.651,S.metal);
  e.band(11.323,11.486,1.209,1.836,-.036,.032,S.sage);
}
function fourth({make,S}){
  const e=make(5);
  for(const z of [.16,3.96]){
    casing(e,S,8.385,10.197,z,2.287);
    e.band(10.325,10.93,z+1.353,z+1.548,.015,.049,S.brick);
    e.ink(10.638,.055,z+1.387,"4",.122,S.light);
    fixture(e,S,9.312,z+2.52,.026);
  }
  for(const s of [.351,7.992,11.553])e.band(s-.048,s+.048,-.094,8.233,.043,.132,S.chalk);
}
function fifth({make,S}){
  const e=make(0),{band,brace}=e;
  casing(e,S,7.49,9.104,.16,2.301);
  casing(e,S,4.706,6.301,3.949,2.292);
  const supports=[3.886,7.506,11.103,14.702,18.296];
  for(const s of supports){
    // Deep I sections. The inside flange ends at the deck beam.
    for(const d of [2.188,2.403])band(s-.119,s+.119,-.12,7.486,d,d+.027,S.metal);
    band(s-.019,s+.019,-.063,7.482,2.2,2.408,S.trim);
    band(s-.17,s+.17,-.086,.206,2.097,2.509,S.cast);
    for(const h of [3.374,7.278]){
      band(s-.103,s+.103,h,h+.169,-.02,2.457,S.metal);
      band(s-.132,s+.132,h-.028,h,.012,2.451,S.frame);
    }
  }
  for(const [a,b] of [[11.103,14.702],[14.702,18.296]]){
    brace(a+.103,.286,b-.103,3.394,2.248,.049,.053,S.light);
    brace(b-.103,.286,a+.103,3.394,2.305,.049,.053,S.light);
  }
  band(2.175,19.736,3.501,3.648,2.253,2.463,S.joint);
  band(2.165,19.766,3.614,3.698,2.281,2.477,S.metal);
  band(3.63,18.122,7.239,7.431,2.279,2.414,S.trim);
  band(2.148,19.766,4.991,5.049,2.324,2.446,S.chalk);
  for(const s of [5.815,9.362,12.95,16.544]){
    for(const z of [3.524,7.423]){
      band(s-.657,s+.657,z-.078,z-.035,.988,1.211,S.trim);
      band(s-.546,s+.546,z-.102,z-.072,1.029,1.166,S.lamp);
    }
  }
  band(9.366,9.983,1.52,1.716,.009,.043,S.brick);
  e.ink(9.689,.05,1.555,"5",.127,S.chalk);
  for(const d of [2.441,3.803]){
    brace(2.116,3.746,8.461,-.061,d,.225,.078,S.trim);
    brace(2.116,3.871,8.461,.056,d,.045,.103,S.metal);
  }
}
function sixth({make,S}){
  const e=make(1),{band,face}=e;
  casing(e,S,11.722,13.772,.273,2.418,-3.343);
  for(const a of [10.77,13.833]){
    face(a,a+.873,.296,2.754,-3.331,S.glass,S.sky);
    for(const z of [.344,1.191,2.63])band(a,a+.892,z,z+.035,-3.345,-3.277,S.metal);
  }
  face(10.755,14.698,2.761,3.377,-3.338,S.glass,S.sky);
  for(const x of [10.791,11.691,13.807,14.659])band(x-.034,x+.034,.266,3.38,-3.334,-3.266,S.chalk);
  band(10.724,14.734,3.327,3.447,-3.415,-3.217,S.metal);
  fixture(e,S,12.781,2.927,-3.303);
  // Both mats sit inside the recessed opening, away from the ramp.
  for(const [j,d] of [-2.757,-.843].entries()){
    band(11.733,13.765,.263,.288,d,d+.718,j?S.faint:S.sage);
    for(let i=0;i<21;i++){
      const s=11.775+i*.094;
      band(s,s+.017,.288,.294,d+.014,d+.694,S.joint);
    }
  }
  for(const s of [10.498,14.961]){
    for(const d of [.083,.866,1.543])band(s-.023,s+.023,.257,1.182,d-.025,d+.024,S.chalk);
    band(s-.021,s+.021,1.173,1.221,.021,1.568,S.chalk);
  }
  for(const s of [10.493,14.013,14.968])band(s-.023,s+.023,.279,1.14,1.538,1.587,S.chalk);
  band(13.996,14.972,1.097,1.147,1.546,1.592,S.chalk);
  // The photograph from the side of the ginkgo walk shows two heights
  // of return pipe, freestanding pale rails and external wall lighting.
  for(const s of [2.391,7.564,8.373,9.019,17.1,18.095,22.712,23.017]){
    const hi=s>18?6.297:s>10?8.61:3.417;
    band(s-.036,s+.033,.113,hi,.195,.262,S.metal);
    for(let z=.652;z<hi;z+=1.763)band(s-.066,s+.067,z,z+.054,.019,.289,S.trim);
  }
  for(const h of [.458,.718,.986])band(3.56,10.621,h,h+.064,.162,.254,S.metal);
  for(const a of [2.861,7.202,15.261,19.277,23.603])fixture(e,S,a,3.406,.058);
  for(const i of [0,1,2,3,4,5]){
    const s=1.736+4*i;
    band(s-.264,s+.264,10.753,11.307,.046,.192,S.frame);
    face(s-.229,s+.229,10.806,11.269,.193,S.ink);
    for(let j=0;j<5;j++)band(s-.226,s+.226,10.843+j*.091,10.86+j*.091,.192,.217,S.trim,false);
  }
  const r=make(2);
  for(let i=0;i<17;i++){
    const u=i*3.065+.49;
    r.face(u,u+.022,9.399,13.039,.103,S.trim);
    if((i%4)===0)r.band(u-.057,u+.059,1.038,9.163,.071,.152,S.frame);
  }
}
function centennial({make,S}){
  const south=make(18),e=make(17);
  // Step of reflective glass beside the pale service door. No opaque
  // faces over either of the two public doors or the glazed corner.
  const l=[0,1.85,3.70,5.55,7.40,9.25,11.05,13.05,15.05,17.05,19];
  const strip=(a,b,N,first,last)=>{
    for(let k=0;k<N;k++){
      const s=a+(b-a)*k/N,t=a+(b-a)*(k+1)/N;
      for(let i=first;i<last;i++){
        const v=.031*Math.cos((k+a)*1.43+i*.673);
        const pane=(j,hi)=>{
          const k=.44+.56*j/10;
          const sky=.83+.15*hi;
          return finish(tintBy([.256*k,.421*k,.597*k,1],(sky+v)*(1-.51*S.night)),CURTAIN);
        };
        south.face(s+.033,t-.033,l[i]+.034,l[i+1]-.031,.052,pane(i,0),pane(i+1,1));
      }
      south.band(s-.028,s+.028,l[first],l[last],.033,.107,S.ink,false);
    }
    south.band(b-.026,b+.026,l[first],l[last],.033,.1,S.ink,false);
    for(let i=first;i<=last;i++)south.band(a,b,l[i]-.029,l[i]+.029,.043,.098,S.ink,false);
  };
  strip(15.65,20.35,2,0,6);strip(10.9,15.65,2,4,6);
  strip(5.053,10.9,3,0,6);strip(10.9,20.35,4,6,10);
  casing(e,S,.589,3.507,.022,2.786);
  e.band(.416,3.737,2.847,3.087,.049,.279,S.trim);
  for(const s of [.684,3.652])fixture(e,S,s,3.237,.077);
  for(const x of [.361,4.447]){
    for(let j=0;j<19;j++){
      const d=.183+j*.415;
      const z=.32+d*.486;
      e.band(x-.035,x+.035,z,4.167,d,d+.026,S.metal);
    }
  }
  e.band(.539,3.769,.013,.039,.423,1.425,S.trim);
  for(let i=0;i<13;i++)e.band(.558,3.743,.038,.045,.446+.074*i,.469+.074*i,S.reveal);
}
const additions={
  "jm1-w":first,"jm1-box":crown,"jm2-annex":second,
  "jm2-main":({make,S})=>board(make(2),S,1.776,.82,.144,2.124,1.374),
  "jm3-main":third,"jm4-main":fourth,"jm5-n":fifth,"joho-main":sixth,"hyaku-main":centennial
};
export function officeFront(mesh,f,ring,ground,colors,api){
  const fn=additions[f.eastOffice];
  if(fn)fn(frontage(mesh,ring,ground,colors,api));
}
