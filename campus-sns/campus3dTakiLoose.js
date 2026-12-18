// The two low platforms in IMG_1063 (10.80) and IMG_1462 (00.53,
// 52.27, 54.23), and the row of white standing tables opposite.
import { plazaSpace, plazaAB, paint, ALLOY, BOARD, REED_A } from "./campus3dTakiSpace.js";
import { steel, white, rubber } from "./campus3dTakiJoinery.js";

const ply=paint(0xc39f70,BOARD),edge=paint(0xba9768,57),joint=paint(0x896748);
const wicker=paint(0xb7b684,REED_A),straw=paint(0xb5b685,REED_A);
const binding=paint(0xeddfb0,BOARD),inset=paint(0x3d3433),tag=paint(0xf4f0ea);
const foot=paint(0xbababa,ALLOY),satin=paint(0x9b9b98,ALLOY);
const top=paint(0xf3f3ef),grey=paint(0xc9c9c7);

function hallMat(g,h){
  const a=.873,d=.452;
  g.box(-a+.103,a-.103,-.817,.817,.007,.069,inset);
  for(const x of [-.713,.713])for(const y of [-.738,.738]){
    g.box(x-.037,x+.037,y-.038,y+.038,.001,.022,rubber);
  }
  for(const s of [-1,1]){
    const p=g.at(0,s*d),b=d-.003;
    p.box(-a,a,-b,b,.061,h-.018,ply);
    p.box(-a+.001,a-.001,-b+.001,b-.001,h-.018,h-.003,binding);
    // The grain turns at the four corners. Eight thin, darker
    // interfaces continue along both edges of each half.
    for(const k of [-1,1]){
      const q=p.at(k*a,0,0,k*Math.PI*.5);
      q.plane(-b,b,-.0009,.063,h-.018,edge);
      for(let j=1;j<=8;j++){
        const z=.061+j*(h-.079)/9;
        q.plane(-b,b,-.0018,z,z+.0029,joint);
        p.at(0,-k*b,0,k>0?0:Math.PI).plane(-a,a,-.001,z,z+.0029,joint);
      }
    }
    const x=a-.021,y=b-.018;
    p.box(-x,x,-y,y,h-.006,h,s>0?wicker:straw);
    if(s===1){
      const side=p.at(a,-b+.097,0,Math.PI*.5);
      side.plane(-.041,.041,-.0025,h-.069,h-.032,tag);
      side.plane(-.024,.033,-.0032,h-.059,h-.047,joint);
    }
  }
}

function highCross(g,h){
  // Cast feet taper from the hub to the black levelling screws.
  for(let j=0;j<4;j++){
    const p=g.at(0,0,0,j*Math.PI*.5),l=.382;
    p.tube([l-.015,0,.015],[l-.015,0,.001],.011,rubber,rubber,7);
    p.tube([l-.015,0,.014],[l-.015,0,.022],.006,steel,null,5);
    p.face([0,-.016,.075],[l,-.011,.036],[l,.011,.036],[0,.016,.075],[.102,0,.995],foot);
    for(const s of [-1,1]){
      p.face([0,.016*s,.029],[l,.011*s,.018],[l,.011*s,.036],[0,.016*s,.075],[.013,s,0],satin);
    }
    p.box(l-.01,l,-.011,.011,.018,.036,steel);
  }
  g.turn(0,0,[[.016,.031],[.028,.039,satin],[.073,.039,foot],[.079,.034,satin],
    [.08,.032,white],[h-.072,.032,foot],[h-.045,.074,steel],
    [h-.039,.109,satin],[h-.031,.109,foot],[h-.031,.432,grey],
    [h-.028,.437,grey],[h-.004,.437,white],[h,.434,top]],40,top);
}

export function passageFitting(M,it,r,z0,z1){
  if(it.style!=="highCross" || r.length!==20)return false;
  const a=plazaAB(r[0]),b=plazaAB(r[10]);
  highCross(plazaSpace(M.m,z0,[(a[0]+b[0])/2,(a[1]+b[1])/2],it.yaw),z1-z0);
  return true;
}
export const passageFittings={hallMat};
