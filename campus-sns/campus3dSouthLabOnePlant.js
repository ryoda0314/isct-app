// Lab 1 rear equipment and street elevation. See amap_se1_sl1-1,
// sl1-v1, sl1-v1-2 and s9v2-1-1. The white vessel, vertical trunking,
// two door canopies, guard wall and access stair are separate silhouettes.
import { color,alloy,enamel,tiled,glass,nickel,steel,zinc,gun,rubber,snow } from "./campus3dSouthPorch.js";
const panel=enamel(0xc4bdb1),chalk=alloy(0xe1dfdc),putty=color(0xb5aa99);
const cement=tiled(0xbcb5a2),tray=alloy(0xd4d3cc),edge=alloy(0x928d86);
function door(F,x,z,width,h,paired){
  const P=F.at(x,0,z);
  const w=width/2;
  P.box(-w-.047,w+.047,-.059,.017,.004,h+.041,edge);
  P.plane(-w,w,-.067,.018,h,rubber);
  P.box(-w-.059,w+.059,-.222,-.038,-.011,.021,putty);
  for(let i=0;i<(paired?2:1);i++){
    const a=paired?(i?0:-w):-w,b=paired?(i?w:0):w;
    P.box(a+.012,b-.012,-.088,-.062,.022,h-.018,i?snow:tray);
    if(!paired||i===0){
      P.box(b-.134,b-.056,-.104,-.088,.841,.994,edge);
      P.tube([b-.094,-.089,.921],[b-.094,-.159,.921],.041,gun,nickel,7);
    }
  }
}
function grate(F,x,z,w,h){
  const a=x-w/2,b=x+w/2;
  F.box(a-.038,b+.038,-.057,-.011,z-.043,z+h+.043,putty);
  F.plane(a,b,-.06,z,z+h,rubber);
  for(let v=.042;v<h;v+=.075)F.box(a,b,-.111,-.061,z+v-.012,z+v+.022,edge);
}
function bars(F,a,b,z){
  const n=Math.ceil((b-a)/.127);
  F.box(a,b,-.029,.029,z+1.027,z+1.071,nickel);
  F.box(a,b,-.019,.019,z+.083,z+.129,edge);
  for(let i=0;i<=n;i++){
    const x=a+(b-a)*i/n,w=i%8===0||i===n?.022:.009;
    F.box(x-w,x+w,-w,w,z+(w>.012?0:.126),z+1.045,zinc);
  }
}
function balcony(F){
  const P=F.at(0,-215.511);
  const top=4.5;
  P.box(4.724,17.382,-1.206,.027,4.244,4.464,cement);
  P.box(4.689,17.419,-1.246,-1.184,4.271,top,cement);
  P.box(4.734,17.395,-1.201,.046,4.464,top,color(0x948a7a));
  P.box(4.789,7.273,-1.168,-.055,top,top+.898,cement);
  bars(P.at(0,-1.148),7.271,9.455,top);
  bars(P.at(0,-1.148),13.482,17.009,top);
  for(const x of [9.449,13.491,17.006])bars(P.at(x,-1.146,0,Math.PI/2),.002,1.099,top);
  door(P,6.357,.173,1.541,2.211,true);
  door(P,15.284,.178,1.176,2.225,true);
  P.box(9.464,10.158,-.061,.007,1.281,2.832,edge);
  P.plane(9.52,10.112,-.067,1.344,2.759,glass(0x404a47));
  P.box(9.704,9.929,-.142,.011,3.087,3.237,gun);
  grate(P,12.598,1.964,1.033,.981);
  for(const x of [6.862,15.016]){
    door(P,x,top,1.733,2.392,true);
    P.box(x-1.977,x+1.98,-1.182,.026,8.405,8.585,putty);
    P.box(x-2.008,x+2.013,-1.232,-1.151,8.421,8.619,cement);
    P.box(x-1.82,x+1.81,-1.092,-.19,8.392,8.409,panel);
    for(const dx of [-1.648,1.648]){
      P.box(x+dx-.064,x+dx+.064,-1.136,.018,8.302,8.406,edge);
      P.tube([x+dx,-.943,8.352],[x+dx,-.026,7.812],.044,zinc,zinc,6);
    }
  }
  grate(P,10.997,5.657,1.531,1.689);
  P.box(16.748,16.883,-.13,.039,.043,8.688,cement);
}
function vessel(F){
  const P=F.at(1.122,-205.985);
  const body=enamel(0xd2d6d6);
  P.turn(0,0,[[.616,.644,zinc],[.738,.82,body],[.964,.911,body],[4.927,.911,body],
    [5.199,.85,chalk],[5.375,.648,chalk],[5.458,.387,chalk],[5.494,.135,nickel]],18,nickel);
  for(const h of [1.41,4.78])P.tube([0,0,h],[0,0,h+.036],.925,tray,null,18);
  P.tube([0,0,5.411],[0,0,5.648],.102,edge,zinc,9);
  for(const dx of [-.493,.493])for(const t of [-.499,.497]){
    P.box(dx-.073,dx+.073,t-.068,t+.068,-.13,.825,edge);
    P.box(dx-.124,dx+.124,t-.118,t+.118,-.132,.106,putty);
  }
  for(const h of [.326,.482]){
    P.tube([0,-.529,h],[0,-1.297,h],.047,steel,zinc,7);
    P.tube([0,-1.299,h],[2.164,-1.299,h],.047,steel,zinc,7);
  }
  for(const t of [-208.667,-204.677]){
    bars(F.at(.047,t,.464),0,1.971,0);
    F.box(.021,2.063,t-.048,t+.048,.051,.531,putty);
  }
  const W=F.at(.065,-204.654,.387,-Math.PI/2);
  bars(W,0,3.997,.153);
  W.box(0,4.021,-.058,.062,-.492,.173,putty);
}
export function labOnePlant(F){
  balcony(F);
  vessel(F);
  const P=F.at(4.399,-197.604,0,-Math.PI/2);
  // West screen in front of the outdoor machinery. Keep its front well
  // behind the pavement and stop before the two flight returns.
  F.box(2.131,4.411,-215.163,-214.972,-.163,1.369,color(0xbcb9ac));
  F.box(2.108,2.262,-215.128,-204.552,-.136,1.363,color(0xbcb9ac));
  F.box(2.077,2.303,-215.143,-204.548,1.328,1.385,putty);
  for(const t of [-211.713,-209.934,-207.717])
    F.box(2.471,3.56,t-.57,t+.55,.221,1.479,edge);
  for(const z of [1.878,5.773])grate(P,15.285,z,1.472,1.428);
  for(const [i,x] of [8.496,8.96,9.424,9.888,10.35,10.832].entries()){
    const r=i===5?.147:.092;
    P.tube([x,-.274,.614],[x,-.274,9.327],r,i===3?zinc:chalk,nickel,8);
    P.tube([x,-.274,9.327],[x,-.135,9.481],r,chalk,nickel,8);
    P.tube([x,-.135,9.481],[x,.59,9.481],r,chalk,null,8);
    for(const h of [1.774,3.58,5.862,7.724])P.tube([x,-.274,h],[x,-.274,h+.058],r+.016,steel,zinc,7);
  }
  P.box(11.321,12.14,-.486,.052,1.437,9.614,tray);
  for(let h=1.57;h<9.362;h+=1.369)P.box(11.285,12.172,-.508,.02,h,h+.05,edge);
  for(const x of [2.03,6.421])P.box(x-.367,x+.367,-.127,.014,.978,2.04,edge);
}
