// 11/4 11:56:49 の映像 25.49 s と 34.82 s の2方向。
// 下の文字線は注意札をこの縮尺で読めるように描き直したもの。
import { cones } from "./campus3dLibraryBankPlan.js";
import { paint } from "./campus3dLibraryFinish.js";

const black=paint(0x292929,188),band=paint(0xeeae47,188);
const red=paint(0xd30f15,188),shell=paint(0xe92126,188),core=paint(0x881214,188);
const card=paint(0xe9dfc9,188),print=paint(0xa22a1b,188);

const glyphs={
  "立":["4847","1666","2531","6551","0080"],
  "入":["2838","3836","3653","5380","3634","3422","2200"],
  "禁":["0737","2824","2705","2735","5787","6864","6745","6785","1363","0282","4240","4030","2100","6180"],
  "止":["4840","2520","4575","0080"],
  K:["0800","0278","2460"],E:["0800","0878","0464","0070"],
  P:["0008","0868","6877","7775","7564","6404"],
  O:["0110","1060","6071","7177","7768","6818","1807","0701"],
  U:["0801","0110","1060","6071","7178"],T:["0888","4840"],
};
function lettering(g,text,z0,s) {
  const dx=text.length===4?10.3:9.8;
  for(const [i,ch] of Array.from(text).entries()){
    const x0=(dx*(i-(text.length-1)*.5)-4)*s;
    for(const stroke of glyphs[ch] || []){
      const [x,y,u,v]=Array.from(stroke,Number);
      const w=.574*s/Math.hypot(u-x,v-y);
      const a=(v-y)*w,b=(x-u)*w;
      const pt=(x,z,sign)=>[x0+x*s+sign*a,-.012,z0+z*s+sign*b];
      g.face(pt(x,y,-1),pt(u,v,-1),pt(u,v,1),pt(x,y,1),[0,-1,0],print);
    }
  }
}
function notice(g){
  g.box(-.146,.146,-.009,.002,-.203,.008,card);
  lettering(g,"立入禁止",-.087,.00525);
  lettering(g,"KEEP OUT",-.155,.00319);
  for(const x of [-.109,.109])g.box(x-.011,x+.011,-.011,.015,-.026,.023,card);
}

export function looseBarrier(g) {
  for(const [i,[x,y]] of cones.entries()){
    const z=i===3?.069:i===0?.061:.036;
    const r=g.at(x,y,z,.38+i*.344);
    r.box(-.191,.191,-.191,.191,-.006,.018,core);
    r.box(-.182,.182,-.181,.181,.018,.032,black);
    r.box(-.167,.167,-.167,.167,.031,.04,shell);
    r.turn(0,0,[[.034,.137],[.059,.137,red],[.077,.122,shell],
      [.607,.032,shell],[.662,.026,red],[.678,.016,shell]],13,core);
    r.plane(-.039,.039,-.095,.211,.225,card);
    if(!i)continue;
    const [a,b]=cones[i-1],yaw=Math.atan2(y-b,x-a),len=Math.hypot(x-a,y-b);
    const start=i===1?.061:.036;
    const v=g.at(a,b,start+.579,yaw);
    for(let j=0;j<9;j++){
      const x0=len*j/9,x1=len*(j+1)/9;
      const p=s=>[s,0,(z-start)*s/len];
      v.tube(p(x0),p(x1),.017,j%2?band:black,null,7);
    }
    notice(v.at(len*(i===1?.466:.514),-.003,(z-start)*.5));
  }
}
