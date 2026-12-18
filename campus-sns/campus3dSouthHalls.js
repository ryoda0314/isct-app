// Public-side finishes only. Leave the laboratories, lecture rooms and
// back-of-house areas on their original plans. All returns are aligned to
// the actual 150 mm partitions and stop at corridor openings.
import { tiled,gun,alloy,steel,nickel,enamel,snow,flat,lit } from "./campus3dSouthPorch.js";
import { liftAisle } from "./campus3dSouthHallLifts.js";

const pi=Math.PI;
const maple=tiled(0xc6a984),clay=tiled(0xaf866e),grit=tiled(0xbeb8a9),ivory=tiled(0xe0dbcd);
const toe=enamel(0x71695e),brass=alloy(0xad9980),cream=enamel(0xd4cfc2);
function floor(F,a,b,c,d,tone,z=.008){
  flat(F,a,b,c,d,z,tone);
  for(const [x,u] of [[a+.014,a+.132],[b-.132,b-.014]])flat(F,x,u,c,d,z+.0015,toe);
}
function returnWall(F,x,y,dir,width,height,cor){
  const P=F.at(x,y,0,dir);
  P.box(0,width,-.019,.01,.005,height,cor);
  P.box(0,width,-.034,-.017,.005,.126,toe);
  P.box(0,width,-.048,-.015,height-.096,height-.012,brass);
}
function rail(F,x,y,h,width,depth=.079){
  F.box(x,x+width,y-depth,y+depth,h-.065,h,nickel);
  F.box(x,x+width,y-depth+.024,y+depth-.024,h-.074,h-.065,lit);
}
function overhead(P,lo,hi,t0,t1,h,rows,slot){
  // An inset tray. The lines do not continue over the stair voids.
  P.box(lo,hi,t0,t1,h-.029,h-.012,enamel(0xbebbb5));
  const n=Math.ceil((t1-t0)/.78);
  for(let i=0;i<=n;i++){
    const t=t0+(t1-t0)*i/n;
    P.box(lo,hi,t-.009,t+.009,h-.037,h-.028,steel);
  }
  for(const x of [lo+.054,hi-.084])P.box(x,x+.028,t0,t1,h-.112,h-.035,gun);
  for(const [x,y] of rows){
    if(slot)rail(P,x-.626,y,h-.043,1.252,.136);
    else{
      P.tube([x,y,h-.029],[x,y,h-.055],.116,steel,gun,10);
      P.tube([x,y,h-.052],[x,y,h-.059],.091,cream,lit,10);
    }
  }
}
// The S1 and S8 rooms have a second set of doors behind the storefront.
export function districtHall(F,f){
  const hall=f.southDistrict;
  if(!f.detailShell)return;
  if(f.southLiftPair)liftAisle(F,f.southLiftPair,hall==="s7");
  if(hall==="s1"){
    const R=F.at(0,0,.31);
    floor(R,35.087,41.919,-134.36,-127.13,clay);
    for(const x of [35.086,41.913])returnWall(R,x,x<38?-134.35:-127.13,x<38?pi/2:-pi/2,7.217,2.833,ivory);
    overhead(R,35.096,41.901,-134.353,-127.118,2.845,[[37,-133.2],[40,-133.2],[37,-129.5],[40,-129.5]]);
    floor(R,-2.288,-.385,-124.54,-116.61,grit);
    rail(R,-1.932,-118.615,2.81,1.129);
  }
  if(hall==="s7"){
    const R=F.at(0,0,.06);
    floor(R,-5.306,3.012,-164.215,-157.028,maple);
    returnWall(R,-5.306,-164.196,pi/2,7.121,2.986,tiled(0xd8c49d));
    returnWall(R,3.014,-157.092,-pi/2,7.118,2.986,tiled(0xd6cbb2));
    overhead(R,-5.301,3.002,-164.203,-157.097,2.998,[[-3,-162.49],[.5,-162.49],[-3,-159.49],[.5,-159.49]]);
  }
  if(hall==="s8"){
    const R=F.at(0,0,.03);
    floor(R,20.403,27.807,-174.631,-172.263,grit);
    floor(R,19.986,27.816,-183.629,-174.658,tiled(0xb0a293));
    floor(R,-5.409,43.709,-185.716,-183.785,grit);
    returnWall(R,27.806,-172.318,-pi/2,2.298,2.976,ivory);
    returnWall(R,20.397,-174.573,pi/2,2.251,2.972,ivory);
    returnWall(R,27.806,-174.714,-pi/2,8.904,2.973,enamel(0xccc2b1));
    returnWall(R,19.982,-183.591,pi/2,8.889,2.973,ivory);
    overhead(R,20.405,27.795,-174.612,-172.257,2.995,[[22.214,-173.473],[26.167,-173.473]]);
    overhead(R,19.991,27.787,-183.541,-174.722,2.995,[[21.503,-177.01],[26,-177.01],[21.503,-180],[26,-180]],true);
    for(let x=-4;x<43;x+=3)rail(R,x-.572,-184.75,2.993,1.144);
  }
  if(hall==="s8-bridge"){
    const R=F.at(0,0,16.35);
    floor(R,.261,2.881,-171.191,-165.568,grit);
    overhead(R,.256,2.872,-171.036,-165.761,2.595,[[1.55,-169.6],[1.55,-167.203]]);
    for(const x of [.222,2.873]){
      const panel=enamel(0xd6d1c4);
      R.box(x-.018,x+.018,-171.028,-165.754,.012,.978,panel);
      R.box(x-.018,x+.018,-171.028,-165.754,2.106,2.583,panel);
      for(const [a,b] of [[-171.028,-170.133],[-169.067,-167.73],[-166.673,-165.754]])
        R.box(x-.018,x+.018,a,b,.976,2.11,panel);
      R.box(x-.05,x+.05,-171.003,-165.774,.015,.139,toe);
      for(const y of [-170.162,-167.761]){
        R.box(x-.089,x+.094,y,y+1.15,.924,.986,brass);
        for(const a of [y+.019,y+1.07])
          R.box(x-.026,x+.026,a,a+.041,.979,2.137,brass);
      }
    }
  }
  if(hall==="s9"){
    const R=F.at(0,0,.32);
    floor(R,38.482,42.309,-215.373,-210.44,tiled(0xb39d80));
    returnWall(R,38.489,-215.312,pi/2,4.855,2.969,enamel(0xe8e6d9));
    returnWall(R,42.31,-211.622,-pi/2,3.692,2.971,enamel(0xe5e2d7));
    floor(R,33.624,46.209,-210.314,-208.049,tiled(0xb8ac99));
    for(const x of [34.92,37.068,39.484,41.798,44.19])rail(R,x-.55,-209.14,2.984,1.1);
    overhead(R,38.5,42.304,-215.282,-210.502,2.995,
      [[39.43,-214.379],[41.396,-214.379],[39.43,-212.509],[41.396,-212.509],[40.3,-211.2]],true);
  }
  if(hall==="se1")floor(F.at(0,0,.25),15.898,22.301,-215.231,-209.692,grit);
  if(hall==="se4")floor(F.at(0,0,.27),38.919,44.412,-156.452,-152.516,tiled(0x9f9e96));
  if(hall==="se5"){
    floor(F.at(0,0,.22),-9.09,-6.766,-107.31,-105.046,grit);
    rail(F,-8.512,-106.229,3.078,1.117);
  }
}
