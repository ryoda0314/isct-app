// The stair behind the east return is seen through glass. The landings
// and flights beyond the low stringer are illustrative and inaccessible.
// No connection is inferred to an unmodelled research floor.
import { approach } from "./campus3dEntrance.js";
import { wallFrame, tintBy } from "./campus3dEnvelope.js";
import { SEVEN_CAST } from "./campus3dIshikawadaiSevenMaterials.js";
import { sevenFloor } from "./campus3dIshikawadaiSevenPlan.js";

function stair(mesh,F,S,g,api){
  const W=wallFrame(mesh,F.at(0,0),F.at(0,1),-1,g),{face,band,brace,pt,n}=W;
  const {line}=approach(mesh,W,S,api);
  const red=S.color(0x702b1e,.5),trim=S.color(0xccc9b8,.5);
  const concrete=S.color(0xd3cfc2,SEVEN_CAST),riser=S.color(0x716d61,.5);
  const guard=S.color(0xe7e4d6,.5);
  band(2.61,7.65,sevenFloor,4.812,-55.52,-53.66,concrete);
  band(2.61,6.399,.046,4.698,-53.69,-53.624,S.color(0x53392e,.5));
  band(6.313,6.984,.046,4.698,-53.69,-53.624,red);
  band(2.605,2.788,.05,4.81,-53.67,-50.51,concrete);
  band(7.294,7.64,.04,4.81,-53.67,-50.51,concrete);
  band(6.99,7.294,.049,4.814,-51.973,-50.502,concrete);
  band(2.798,3.358,2.52,2.757,-53.624,-50.57,concrete);
  band(6.414,7.291,.05,.591,-51.971,-50.569,concrete);
  band(6.139,7.294,.591,.729,-51.971,-50.54,guard);
  // The lower stair rises southwards in IMG_0729 119.22 and
  // 120.25. Through the return glazing the first thing seen is
  // the solid, inclined parapet hiding the outer ends of the treads.
  const glass=S.color(0x939482,.5);
  api.glass.quad([pt(2.791,-50.531,.052),pt(6.974,-50.531,.052),
    pt(6.974,-50.531,4.38),pt(2.791,-50.531,4.38)],n,glass);
  const count=16,going=(6.871-3.354)/count,rise=(5.42-sevenFloor)/(2*count);
  for(let side=0;side<2;side++){
    const h=sevenFloor+side*count*rise;
    const dir=side?1:-1,start=side?3.354:6.871;
    const d=side?-52.125:-50.68;
    for(let j=0;j<count;j++){
      const u=start+dir*j*going,v=u+dir*going,k=h+(j+1)*rise;
      if(k>4.795)break;
      band(Math.min(u,v),Math.max(u,v),k-.199,k,d-1.234,d-.072,riser);
      band(Math.min(u,v)-.003,Math.max(u,v)+.003,k-.023,k+.012,d-1.23,d-.048,trim);
    }
    const high=side?4.795:sevenFloor+count*rise;
    const finish=start+dir*going*(high-h)/rise;
    const wall=(depth,offset)=>[pt(start,depth,h+offset),pt(finish,depth,high+offset)];
    const base=side?-.204:-.206,cap=side?.057:1.173,hand=side?.966:1.31;
    const lo=wall(d+.004,base),hi=wall(d+.004,cap);
    const paint=side?concrete:guard;
    mesh.quad([lo[0],lo[1],hi[1],hi[0]],n,paint);
    const backLo=wall(d-.133,base),backHi=wall(d-.133,cap);
    mesh.quad([backLo[1],backLo[0],backHi[0],backHi[1]],n.map(v=>-v),paint);
    for(const i of [0,1])mesh.quad([lo[i],backLo[i],backHi[i],hi[i]],null,paint);
    brace(start,h+base,finish,high+base,d-.068,.089,.167,concrete);
    if(!side)brace(start,h+cap,finish,high+cap,d-.068,.076,.162,guard);
    const stop=Math.min(1,(4.785-h-hand)/(high-h));
    line([start,d+.013,h+hand],[start+(finish-start)*stop,d+.013,h+hand+(high-h)*stop],.026,trim);
    for(let j=0;j<=5*stop;j++){
      const u=start+(finish-start)*j/5,k=h+(high-h)*j/5;
      line([u,d+.013,k+cap],[u,d+.013,k+hand],.016,trim);
    }
  }
  band(6.052,6.992,4.318,4.758,-53.623,-50.526,red);
  for(const u of [2.798,4.906,6.997])band(u,u+.046,.065,4.353,-50.526,-50.479,trim);
  for(const h of [.081,2.112,4.246])band(2.792,7.047,h,h+.074,-50.526,-50.477,trim);
  // Both round lights at the foot of the return are visible through
  // the outer glazing in IMG_0729 128.95, 131.11 and 131.73.
  for(const [u,h] of [[5.415,.376],[4.268,3.085]]){
    line([u,-50.592,h],[u,-50.456,h],.147,S.dark,12);
    line([u,-50.456,h],[u,-50.423,h],.124,S.warm,12);
    line([u,-50.423,h],[u,-50.393,h],.109,S.lamp,12);
  }

  F.face(50.947,51.993,sevenFloor,2.82,7.649,red);
  F.face(50.958,51.749,sevenFloor,2.727,7.656,S.color(0xcdc6b5,.5));
  F.band(51.762,51.971,sevenFloor,2.733,7.624,7.71,concrete);
  approach(mesh,F,S,api).line([51.663,7.701,1.009],[51.663,7.701,1.337],.022,trim);
}

function lift(mesh,F,S,x,api){
  const {label,line}=approach(mesh,F,S,api);
  const {face,band}=F;
  const t=7.656;
  const dark=S.color(0x474748,.5),steel=S.color(0x96948c,.5);
  const leaf=S.color(0xb2afa6,.5),light=S.color(0xd7d4ce,.5);
  const red=S.color(0xb44132,.5);
  for(const v of [x-.844,x+.761])band(v,v+.079,sevenFloor,2.557,t,t+.089,steel);
  band(x-.83,x+.837,2.368,2.558,t,t+.082,steel);
  band(x-.766,x+.766,sevenFloor,2.368,t-.012,t+.02,dark);
  for(const v of [x-.751,x+.011]){
    const stops=[[sevenFloor,steel],[.214,leaf],[.76,steel],[1.413,light],[1.87,leaf],[2.362,light]];
    for(let i=1;i<stops.length;i++){
      const [h,a]=stops[i-1],[k,b]=stops[i];
      face(v,v+.742,h,k,t+.029,a,b);
    }
  }
  face(x-.153,x+.153,2.394,2.461,t+.086,dark);
  label(x,t+.088,2.404,"1",.043,[.945,.492,.131,.5]);
  face(x-1.074,x-.908,.742,1.882,t+.032,leaf);
  face(x-1.039,x-.943,1.532,1.832,t+.037,dark);
  for(const h of [1.009,1.111])line([x-.985,t+.032,h],[x-.985,t+.05,h],.031,dark,9);
  face(x-1.484,x-1.104,.997,1.765,t+.032,light);
  face(x-1.445,x-1.138,1.651,1.704,t+.036,red);
  face(x+1.085,x+1.492,1.041,1.506,t+.021,light);
  face(x+1.121,x+1.441,1.331,1.399,t+.032,red);
  for(let j=0;j<5;j++)face(x-1.43,x-1.211-.027*(j%2),1.243+.073*j,1.253+.073*j,t+.038,steel);
}

function ducts(mesh,F,S,side,api){
  const {line}=approach(mesh,F,S,api);
  const {band,face}=F;
  const w=side==="west",a=w?11.188:55.99,b=w?33.91:64.816,grey=S.color(0x8f8d81,.5);
  const white=S.color(0xd2cfc5,.5);
  const pipe=w?9.41:8.361;
  line([a,pipe,3.357],[b,pipe,3.357],.224,white,12);
  line([a-.021,pipe,3.357],[a+.019,pipe,3.357],.203,grey,12);
  for(let x=a+.778;x<b-.12;x+=1.858){
    line([x-.021,pipe,3.357],[x+.021,pipe,3.357],.237,grey,10);
    line([x,pipe,3.563],[x,pipe,4.428],.012,grey,5);
    line([x,pipe,3.357],[x,pipe+.421,3.267],.123,white,9);
    line([x,pipe+.401,3.27],[x,pipe+.439,3.259],.117,grey,9);
  }
  for(let x=a+1.13;x<b-.761;x+=3.704){
    band(x-.683,x+.683,4.253,4.34,10.171,10.304,grey);
    band(x-.646,x+.646,4.236,4.254,10.173,10.301,[.949,.924,.808,.5]);
  }
  if(!w){
    // Vertical timber screen beyond the table in IMG_0729 119.22.
    const screen=wallFrame(mesh,F.at(0,0),F.at(0,1),-1,F.pt(0,0,0)[1]);
    for(let i=0;i<27;i++){
      const t=7.939+i*.136;
      screen.face(t,t+.131,sevenFloor,2.409,-59.279,S.color(i%4===0?0x9c815c:0xb5996b,.5));
      screen.band(t,t+.017,sevenFloor,2.408,-59.286,-59.247,S.color(0xd3ba89,.5));
    }
    screen.face(9.519,9.558,.69,1.996,-59.241,S.shadow);
    band(59.301,59.511,sevenFloor,2.412,7.922,11.612,grey);
    face(59.316,59.495,sevenFloor,2.416,11.616,white);
  }
}

export function sevenCore(mesh,F,S,g,side,api){
  const west=side==="west";
  const x=west?5.5:50.51;
  const {block}=approach(mesh,F,S,api);
  block(x,x+5,2.6,7.685,-.583,4.812);
  if(!west)block(59.249,59.52,7.919,11.644,sevenFloor,2.411);
  if(!mesh)return;
  const concrete=S.color(0xbfb9aa,SEVEN_CAST);
  if(west){
    F.band(x,x+5,sevenFloor,4.815,2.6,7.65,concrete);
    F.face(x+.037,x+.783,sevenFloor,2.544,7.661,S.color(0x89857c,.5));
    F.face(x+.072,x+.739,sevenFloor,2.512,7.669,tintBy(concrete,.94));
  }else stair(mesh,F,S,g,api);
  if(west)lift(mesh,F,S,x+2.657,api);
  ducts(mesh,F,S,side,api);
}
