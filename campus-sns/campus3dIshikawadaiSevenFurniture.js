// Ground-floor exhibits, folding tables and mesh-backed chairs.
// Each chair uses the same footprint for the feet, body and sit ray.
import { approach } from "./campus3dEntrance.js";
import { wallFrame,tintBy } from "./campus3dEnvelope.js";
import { sevenChair,sevenChairs,sevenFloor as floor,displays,sevenDesks } from "./campus3dIshikawadaiSevenPlan.js";

function caster(mesh,seat,g,S,api){
  const {r,pos}=sevenChair(seat);
  const z=g+floor;
  if(!mesh){
    api.solid(r,z,z+.901);
    return;
  }
  const F=wallFrame(mesh,pos(0,0),pos(1,0),-1,z);
  const {band,pt}=F;
  const {line}=approach(mesh,F,S,api);
  const light=S.color(0xd6d6cd,.5),net=S.color(0x323435,.5),pad=S.color(0x212529,.5);
  const rod=S.color(0x888984,.5);
  line([0,0,.081],[0,0,.337],.037,rod,8);
  line([0,0,.269],[0,0,.392],.051,pad);
  for(let j=0;j<5;j++){
    const k=j*Math.PI*.4+.16,a=.271*Math.cos(k),b=.271*Math.sin(k);
    line([0,0,.146],[a,b,.081],.024,rod,4);
    line([a,b,.034],[a,b,.085],.018,net,4);
    line([a-.022,b,.036],[a+.022,b,.036],.034,pad,6);
  }
  band(-.198,.198,.339,.398,-.191,.136,net);
  band(-.237,.237,.391,.449,-.199,.224,pad);
  band(-.214,.214,.4,.436,.22,.237,net);
  for(const h of [-1,1]){
    line([h*.188,-.058,.354],[h*.251,-.046,.394],.016,light,5);
    line([h*.251,-.046,.393],[h*.251,-.071,.606],.015,rod);
    band(h*.25-.03,h*.25+.03,.581,.62,-.151,.101,net);
    line([h*.154,-.194,.365],[h*.216,-.225,.524],.021,light,5);
  }
  // Back bows away from the table. Pull the sides in at the waist.
  const rows=[[.356,.121,-.166],[.423,.169,-.201],[.523,.222,-.217],[.752,.224,-.272],[.874,.225,-.267]];
  const q=(t,j,d=0)=>{
    const [h,b,y]=rows[j];
    return pt(t*b,y+t*t*.048+d,h-.019*t*t);
  };
  const normal=F.n.map(v=>-v);
  for(let i=0;i<6;i++){
    const a=i/3-1,b=a+1/3;
    for(let j=1;j<rows.length;j++){
      const rim=i===0||i===5,shade=j===1?light:net;
      mesh.quadColors([q(a,j-1),q(b,j-1),q(b,j),q(a,j)],normal,
        [shade,shade,j===4?tintBy(net,1.47):shade,j===4?tintBy(net,1.47):shade]);
      if(rim){
        const s=i===0?-1:1;
        mesh.quad([q(s,j-1,-.008),q(.875*s,j-1,-.008),q(.875*s,j,-.008),q(s,j,-.008)],normal,light);
        mesh.quad([q(s,j-1,-.008),q(s,j-1,.017),q(s,j,.017),q(s,j,-.008)],null,light);
      }
    }
    for(const j of [1,4]){
      const [h,w,y]=rows[j];
      line([w*a,y+.048*a*a-.011,h-.019*a*a],[w*b,y+.048*b*b-.011,h-.019*b*b],j===4?.011:.019,light,5);
    }
  }
}

function desk(mesh,F,S,api,i){
  const {block,line}=approach(mesh,F,S,api);
  const [x,t,W,D]=sevenDesks[i],a=x-W/2,b=x+W/2,c=t-D/2,d=t+D/2;
  const wood=i===3||i===1;
  block(a,b,c,d,floor,floor+.752);
  if(!mesh)return;
  const {band}=F;
  const edge=S.color(wood?0xae8c6a:0x747879,.5);
  const legs=S.color(wood?0xbb9468:0x797c7d,.5);
  const top=S.color(i===3?0xdbd4bd:wood?0xcfba98:0xbcbdba,.5);
  // Two separate white-topped tables. At 120.25 s there is daylight
  // between the central pair of legs. Use one continuous walk contact.
  for(const [l,r] of i===3?[[c,t-.006],[t+.006,d]]:[[c,d]]){
    band(a+.037,b-.034,floor+.648,floor+.703,l+.033,r-.033,edge);
    band(a,b,floor+.703,floor+.751,l,r,top);
    for(const v of [a+.073,b-.076])for(const u of [l+.05,r-.05])
      band(v-.032,v+.032,floor,floor+.669,u-.032,u+.032,legs);
  }
  if(i===2){
    // Small samples on the meeting table and bin at the glazed edge.
    for(let j=0;j<6;j++){
      const u=x-.212+.102*j,v=t+(j%2)*.061;
      const c=S.color([0x475553,0x968572,0x63524f][j%3],.5);
      line([u,v,.807],[u+.016,v,.875+.064*(j%3)],.048,c,6);
    }
    line([31.46,12.076,floor],[31.46,12.076,.421],.126,top,10);
  }
}

function board(mesh,F,S,api,x,t,i=0){
  const {block}=approach(mesh,F,S,api);
  block(x-.201,x+.201,t-.177,t+.16,floor,1.61);
  if(!mesh)return;
  const {face,band}=F;
  const white=S.color(0xe5e4da,.5),leg=S.color(0xb8b8b2,.5),print=S.color(0x696653,.5);
  band(x-.193,x+.193,floor,.089,t-.162,t+.16,white);
  band(x-.016,x+.016,.076,1.147,t-.024,t+.017,leg);
  band(x-.234,x+.234,.974,1.622,t-.016,t+.014,white);
  face(x-.203,x+.203,1.541,1.596,t+.017,S.color(0xab7658,.5));
  face(x-.189,x+.181,1.561,1.569,t+.019,white);
  for(let j=0;j<7;j++){
    const v=x+.15-.088*((j*2+i)%3);
    face(x-.187,v,1.451-j*.022,1.457-j*.022,t+.018,print);
  }
  if(i%2)face(x+.034,x+.164,1.131,1.256,t+.019,S.trim);
}

function exhibit(mesh,F,S,api,i){
  const x=displays[i],a=x-.476,b=x+.476,t=11.629;
  const {block,line}=approach(mesh,F,S,api);
  block(a,b,t-.374,t+.374,floor,.83);
  if(!mesh)return;
  const {band,face}=F;
  const shade=S.color(0xcda744,.5),paper=S.color(0xe5e3da,.5);
  const dark=S.color(0x19191b,.5),light=S.color(0xe8c460,.5);
  for(const q of [a+.084,b-.084])for(const v of [t-.28,t+.28]){
    line([q,v,.068],[q,v,.172],.017,dark);
    line([q-.021,v,.101],[q+.021,v,.101],.041,dark,7);
  }
  band(a+.023,b-.023,.135,.178,t-.352,t+.352,dark);
  band(a,b,.166,.792,t-.37,t+.37,shade);
  face(a+.009,b-.009,.173,.786,t+.374,shade,light);
  band(a-.016,b+.016,.795,.837,t-.378,t+.378,paper);
  const rock=S.color([0x494337,0x675b47,0x878374,0x433f30][i],.5);
  line([x,t,.84],[x+.058,t+.016,.982],.124,rock,6);
  line([x+.039,t,.921],[x+.071,t,.999],.08,tintBy(rock,1.19));
  F.lip(a+.069,a+.278,.84,.934,t+.292,t+.142,paper);
}

function trestle(mesh,F,S,api,x,t,width){
  const {line,block}=approach(mesh,F,S,api);
  const a=x-width/2,b=x+width/2;
  block(a,b,t-.31,t+.31,floor,.809);
  if(!mesh)return;
  const steel=S.color(0x2e302e,.5),c=S.color(0x7b766d,.5);
  F.band(a,b,.773,.807,t-.316,t+.316,c);
  for(const u of [a+.199,b-.199]){
    for(const d of [-1,1]){
      line([u,t-.285*d,floor],[u,t+.262*d,.78],.017,steel,5);
      line([u-.075,t-.285*d,floor+.016],[u+.074,t-.285*d,floor+.016],.021,steel,5);
    }
  }
  line([a+.195,t,.364],[b-.195,t,.364],.015,steel);
}

function conference(mesh,F,S,g,api){
  const {block,line}=approach(mesh,F,S,api);
  // Meetings behind a translucent white curtain. The exhibition
  // stands occupy the strip in front, with an opening at each end.
  block(10.901,30.065,10.508,10.618,floor,2.456);
  for(const [i,x] of [19.668,22.513,24.773,26.143,30.163].entries())
    board(mesh,F,S,api,x,12.711,i);
  trestle(mesh,F,S,api,22.993,12.123,1.272);
  trestle(mesh,F,S,api,28.669,12.092,1.958);
  // Low mineral specimen on a white plinth and a two-level pushcart.
  block(30.49,31.3,12.359,12.907,floor,.456);
  block(33.284,33.886,12.048,12.548,floor,.888);
  block(3.41,3.937,12.081,12.571,floor,.807);
  if(!mesh)return;
  const {band,face,pt}=F;
  const grey=S.color(0x8a8982,.5),white=S.color(0xe1ded3,.5);
  band(10.825,30.143,2.366,2.404,10.53,10.61,grey);
  for(let i=0;i<154;i++){
    const a=10.901+.1244*i,b=a+.1244,c=i%2?10.494:10.637,d=i%2?10.637:10.494;
    const shadow=tintBy(white,.773+(i%5)*.016);
    const v=.111+.016*Math.sin(i*2.9);
    mesh.quadColors([pt(a,c,v),pt(b,d,v+.003),pt(b,d,2.381),pt(a,c,2.381)],F.n,
      i%2?[white,shadow,shadow,white]:[shadow,white,white,shadow]);
  }
  const stem=S.color(0xaf8356,.5);
  for(const x of [10.923,19.367,27.335,30.047]){
    band(x-.027,x+.027,floor,2.413,10.481,10.719,stem);
    band(x-.04,x+.04,floor,.124,10.27,10.806,grey);
  }
  band(30.49,31.30,floor,.147,12.359,12.907,white);
  const rock=S.color(0xb4aa8d,.5);
  line([30.661,12.594,.284],[31.115,12.636,.335],.163,rock,6);
  line([30.678,12.68,.302],[30.948,12.759,.302],.136,tintBy(rock,1.127),5);
  for(const h of [.138,.415,.852])band(33.284,33.876,h,h+.027,12.048,12.55,white);
  for(const x of [33.303,33.867])for(const t of [12.068,12.529])
    line([x,t,floor],[x,t,.905],.015,grey,5);
  line([33.642,12.256,.874],[33.642,12.256,1.042],.044,white,8);
  line([33.642,12.256,1.042],[33.642,12.256,1.112],.013,grey);
  line([33.642,12.256,1.112],[33.719,12.256,1.112],.012,white);
  // Laptop stand by the logo pane.
  band(3.415,3.932,.811,.857,12.08,12.571,grey);
  line([3.656,12.334,.101],[3.656,12.334,.821],.05,white,8);
  for(let j=0;j<4;j++)
    line([3.65,12.334,.121],[3.65+.24*Math.cos(j*1.571),12.334+.24*Math.sin(j*1.571),.071],.031,white);
  band(3.492,3.877,.872,1.093,12.442,12.464,grey);
  face(3.512,3.853,.884,1.085,12.467,S.shadow);
}

export function sevenFurniture(mesh,F,S,g,k,side,api){
  if(k.startsWith("table-"))desk(mesh,F,S,api,Number(k.at(-1))-1);
  else if(k.startsWith("exhibit-"))exhibit(mesh,F,S,api,Number(k.at(-1))-1);
  else{
    for(const chair of sevenChairs[side])caster(mesh,chair,g,S,api);
    if(side==="west")conference(mesh,wallFrame(mesh,F.at(0,-.48),F.at(1,-.48),-1,g),S,g,api);
  }
}
